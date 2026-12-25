// CORE-09: browser recovery's sessions (the plan's §11 and §16: DEF-28.1, INTAKE.13). Each tab writes one session,
// its own, and holds that session's Web Lock while it is open, so two tabs never write one record, and no tab offers or
// restores a session another tab still has open (DEF-28.1). A session's record is the project file Save writes, read
// back through Open, so recovery holds only what the schema names, and a crafted field is refused, never carried
// (INTAKE.13). A record Open refuses, or that cannot be read at all, is kept and offered with the reason; only Discard
// deletes one. The time a session was saved is passed in: the adapter reads no clock. A lock the browser refuses to
// grant or check changes nothing and is answered with words a user can read, never with a rejected promise.
//
// Pictures (D331, stage 2b). Save compresses a project's pictures, which for one 16 MB photo takes about 0.9 s
// (FINDING-257), so a session's record holds project.json alone, with each picture's content hash and file name, and
// each picture is written to the `images` store, under its session, only when the session does not hold it already.
// Restore and offers rebuild the project file from the two and read it back through Open, so recovery still holds only
// what the schema names, and a picture that is missing or no longer matches its hash keeps the session, with words.
import JSZip from 'jszip/dist/jszip.min.js';
import { NO_ADDED, type Added } from '../../core/model/added';
import { check } from '../../core/schema/check';
import { FORMAT_VERSION, PROJECT_FILE_NAME, imageEntryName, projectFileOf } from '../io/format';
import type { Project } from '../io/format';
import { admitImages, sizeOf } from '../io/images';
import type { Admission, Decode } from '../io/images';
import { treeProblem } from '../io/json';
import { ARCHIVE_LIMITS } from '../io/limits';
import { openProject } from '../io/open';
import { WORDS } from '../io/words';
import type { Store } from './indexeddb';
import { lockName, STORES } from './names';

/** The part of the browser's `navigator.locks` recovery uses: a lock taken only if no one holds it, else `null`. */
export interface Locks {
  request(name: string, options: { ifAvailable: true }, callback: (lock: unknown) => Promise<void>): Promise<void>;
}

/** What a tab may do with a session no live tab holds. */
type Offer =
  | { readonly kind: 'restorable'; readonly id: string; readonly savedAt: number }
  | { readonly kind: 'kept'; readonly id: string; readonly savedAt: number | null; readonly message: string };

type Answer = { readonly ok: true } | { readonly ok: false; readonly message: string };
type Restored = { readonly ok: true; readonly project: Project } | { readonly ok: false; readonly message: string };

export const RECOVERY_WORDS = {
  noSession: 'This tab has no session to save into yet, so nothing was saved.',
  sessionTaken: 'Another tab already has this session open, so this tab cannot use it.',
  unreadable: 'This saved session could not be read. It is kept until you discard it.',
  notRestorable: (why: string) => `This saved session could not be restored: ${why} It is kept until you discard it.`,
  missing: 'This saved session is no longer there: another tab may have discarded it.',
  locksRefused: 'The browser would not let this tab lock this saved session, so nothing was changed. Reloading the page may help.',
  picturesUnreadable: 'Some of this saved session’s pictures are missing or could not be read, so it could not be restored. It is kept until you discard it.',
} as const;

/** Lets a held lock go; settles once it is gone. */
type Release = () => Promise<void>;

/** One picture of a record: its content hash, the key of its bytes in `images`, and its file name in the project file. */
interface Picture {
  readonly hash: string;
  readonly name: string;
}

/**
 * A session's record: project.json as Save would write it and the pictures it declares, in order (D331); or, as
 * stage 1 wrote it, a whole project file. Both are read back through Open.
 */
type SessionRecord =
  | { readonly savedAt: number; readonly json: Uint8Array; readonly pictures: readonly Picture[] }
  | { readonly savedAt: number; readonly bytes: Uint8Array };

const isPicture = (value: unknown): value is Picture =>
  typeof value === 'object' && value !== null &&
  typeof (value as Partial<Picture>).hash === 'string' && typeof (value as Partial<Picture>).name === 'string';

function asRecord(value: unknown): SessionRecord | null {
  if (typeof value !== 'object' || value === null) return null;
  const { savedAt, bytes, json, pictures } = value as { savedAt?: unknown; bytes?: unknown; json?: unknown; pictures?: unknown };
  if (typeof savedAt !== 'number' || !Number.isFinite(savedAt)) return null;
  if (json instanceof Uint8Array && Array.isArray(pictures) && pictures.every(isPicture)) return { savedAt, json, pictures };
  return bytes instanceof Uint8Array ? { savedAt, bytes } : null;
}

/**
 * A picture's key in `images`: its session and its content hash. Each session keeps its own pictures, so two sessions
 * never share one, and Discard deletes a session's pictures knowing no other session refers to them; a picture in two
 * projects is stored twice, as two saved files would hold it twice.
 */
const pictureKey = (session: string, hash: string) => JSON.stringify([session, hash]);

/** The session and hash a key in `images` names, or `null` for a key recovery never wrote. */
function pictureOf(key: string): { readonly session: string; readonly hash: string } | null {
  try {
    const parsed: unknown = JSON.parse(key);
    if (Array.isArray(parsed) && parsed.length === 2 && typeof parsed[0] === 'string' && typeof parsed[1] === 'string') {
      return { session: parsed[0], hash: parsed[1] };
    }
  } catch {
    // Not a key recovery wrote: left alone.
  }
  return null;
}

/**
 * A picture's SHA-256, in hex. Pictures are known by content, not by identity: a hash names the same bytes in every
 * tab and every visit, so a restored session's pictures are not written again, a picture changed in place is never
 * taken for the old one, and restore can tell a picture that no longer matches what was written.
 */
async function hashOf(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Admission's answer in Save's words, or `null` when it admitted every picture. */
const admissionWords = (admitted: Admission): string | null =>
  admitted.ok ? null : 'tooLarge' in admitted ? WORDS.savedTooLarge(admitted.tooLarge) : WORDS.savedInvalid(admitted.problems);

/**
 * project.json for `project` as Save writes it (save.ts), or Save's words for why it would refuse: the same file, its
 * check, its size and Open's limits on its values. Only the pictures' compression is left out. Restore checks it all
 * again, through Open.
 */
function projectJson(
  project: Project,
  known: Added,
): { readonly ok: true; readonly json: Uint8Array } | { readonly ok: false; readonly message: string } {
  const file = {
    app: 'route-plotter',
    format: 'v4',
    version: FORMAT_VERSION,
    scene: project.scene,
    images: project.images.map(({ id, type }) => ({ id, type })),
  };
  const checked = check(projectFileOf(known), file);
  if (!checked.ok) return { ok: false, message: WORDS.savedInvalid(checked.problems) };
  const text = JSON.stringify(checked.value);
  const json = new TextEncoder().encode(text);
  if (json.byteLength > ARCHIVE_LIMITS.projectJsonBytes) {
    const MB = (bytes: number) => `${Math.ceil(bytes / (1024 * 1024))} MB`;
    return { ok: false, message: WORDS.savedTooLarge(`its routes and settings need ${MB(json.byteLength)}, and a file holds at most ${MB(ARCHIVE_LIMITS.projectJsonBytes)}`) };
  }
  const problem = treeProblem(JSON.parse(text));
  if (problem !== null) {
    return { ok: false, message: problem.reason === 'too-large' ? WORDS.savedTooLarge(problem.why) : WORDS.savedUnsafe(problem.why) };
  }
  return { ok: true, json };
}

/** Reads a picture's header only, so admission's limits and totals are checked for every picture, decoding none. */
const headerOnly: Decode = (bytes, type) => Promise.resolve(sizeOf(bytes, type));

function savedAtOf(value: unknown): number | null {
  if (typeof value !== 'object' || value === null) return null;
  const { savedAt } = value as { savedAt?: unknown };
  return typeof savedAt === 'number' && Number.isFinite(savedAt) ? savedAt : null;
}

export interface Recovery {
  /** Makes `id` this tab's session, held until `stop`; if another tab holds it, or the lock is refused, nothing changes. */
  start(id: string): Promise<Answer>;
  /** Writes `project` as this tab's session; a project Save refuses writes nothing and keeps the last record. */
  write(project: Project, savedAt: number): Promise<Answer>;
  /**
   * Every session no tab holds, each restorable or kept with the reason, oldest first; a record that cannot be read, or
   * whose lock the browser refuses, is listed as kept, and the listing goes on.
   */
  offers(): Promise<Offer[]>;
  /** Opens a session no tab holds and makes it this tab's; one that cannot be restored is kept, never deleted. */
  restore(id: string): Promise<Restored>;
  /** Deletes a session no tab holds: the only way a record leaves. */
  discard(id: string): Promise<Answer>;
  /** Lets this tab's session go, still saved, for another tab or a later visit to offer; settles once it is let go. */
  stop(): Promise<void>;
}

interface RecoveryParts {
  readonly store: Store;
  readonly locks: Locks;
  readonly decode: Decode;
  /** The added features the caller has (FEAT-08): a session holding any other is kept, never restored without it. */
  readonly known?: Added;
}

/** Recovery over v4's database `store` and the browser's `locks`; `decode` decodes images as the page will. */
export function createRecovery({ store, locks, decode, known = NO_ADDED }: RecoveryParts): Recovery {
  let own: { readonly id: string; readonly release: Release } | null = null;

  /**
   * The pictures of one session this tab has itself written to `images`, or read back and found to have their hash.
   * A key alone is not trusted: a picture found under a session the tab has only just taken is read once, and written
   * again if its bytes are not what its hash says, so a write never answers ok for a session that cannot be restored.
   */
  let sure: { readonly session: string; readonly hashes: Set<string> } = { session: '', hashes: new Set() };

  /**
   * Everything that reads or changes `own` (start, write, restore, stop) takes its turn here, one at a time, so a write
   * finishes in the session it began in, whatever start, restore or stop is asked meanwhile: a session is let go only
   * once the writes before it have landed, and never in the middle of one. A queue rather than a session captured per
   * write, because it also keeps a tab's writes in the order asked: a slow Save never lands over a later one. offers and
   * discard only ask whether `id` is the tab's own, and take no turn, so a long listing never holds up a save.
   */
  let turn: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const done = turn.then(work);
    turn = done.catch(() => undefined);
    return done;
  };

  /**
   * Takes the lock on `id` if no one holds it, and keeps it until the release it gives is called; the release settles
   * once the lock is let go, so a tab that waits for it is followed by no write of its own. `null` if another tab holds
   * it; 'refused' if the browser rejects the request (a page without the right to lock, say), so each caller answers in
   * words and changes nothing.
   */
  const hold = (id: string): Promise<Release | null | 'refused'> =>
    new Promise((answer) => {
      let letGo = () => {};
      let asked: Promise<void> = Promise.resolve();
      try {
        asked = locks.request(lockName(id), { ifAvailable: true }, (lock) => {
          if (lock === null) {
            answer(null);
            return Promise.resolve();
          }
          const kept = new Promise<void>((resolve) => { letGo = resolve; });
          answer(async () => {
            letGo();
            await asked.catch(() => undefined);
          });
          return kept;
        });
      } catch {
        answer('refused');
        return;
      }
      asked.catch(() => answer('refused'));
    });

  const adopt = async (id: string, release: Release) => {
    const before = own;
    own = { id, release };
    await before?.release();
  };

  /**
   * The project file `id`'s record stands for: project.json and each picture from `images`, as Save lays them out, or
   * `null` if a picture is missing or its bytes no longer have the hash written. Pictures are stored, not compressed,
   * unless the file would then be over the size Open takes.
   */
  const rebuild = async (id: string, json: Uint8Array, pictures: readonly Picture[]): Promise<Uint8Array | null> => {
    const zip = new JSZip();
    zip.file(PROJECT_FILE_NAME, json, { binary: true, createFolders: false });
    // A record's file names are read from storage: one that would replace project.json, or another picture, is refused
    // here, since the ZIP would take it silently and Open would see only the file that won.
    const names = new Set<string>([PROJECT_FILE_NAME]);
    for (const { hash, name } of pictures) {
      if (names.has(name)) return null;
      names.add(name);
      const bytes = await store.get(STORES.images, pictureKey(id, hash));
      if (!(bytes instanceof Uint8Array) || (await hashOf(new Uint8Array(bytes))) !== hash) return null;
      zip.file(name, bytes, { binary: true, createFolders: false });
    }
    const stored = await zip.generateAsync({ type: 'uint8array' });
    return stored.byteLength <= ARCHIVE_LIMITS.zipBytes ? stored : zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  };

  /** Opens `id`'s record under a lock already held: the project, or the words a kept session shows. */
  const read = async (id: string): Promise<Restored> => {
    const value = await store.get(STORES.sessions, id);
    if (value === undefined) return { ok: false, message: RECOVERY_WORDS.missing };
    const record = asRecord(value);
    if (record === null) return { ok: false, message: RECOVERY_WORDS.unreadable };
    const bytes = 'bytes' in record ? record.bytes : await rebuild(id, record.json, record.pictures);
    if (bytes === null) return { ok: false, message: RECOVERY_WORDS.picturesUnreadable };
    const opened = await openProject(bytes, decode, known);
    return opened.ok ? { ok: true, project: opened.project } : { ok: false, message: RECOVERY_WORDS.notRestorable(opened.refusal.message) };
  };

  /** The hashes of the pictures `images` holds for `session`. */
  const picturesOf = async (session: string): Promise<Set<string>> => {
    const hashes = new Set<string>();
    for (const key of await store.keys(STORES.images)) {
      const picture = pictureOf(key);
      if (picture?.session === session) hashes.add(picture.hash);
    }
    return hashes;
  };

  /**
   * Deletes the pictures of sessions that have no record and that no tab holds: what a tab closed during its first
   * write leaves. A session a tab holds is left alone, since its record may be on its way.
   */
  const sweepUnclaimed = async () => {
    const recorded = new Set(await store.keys(STORES.sessions));
    const unclaimed = new Set<string>();
    for (const key of await store.keys(STORES.images)) {
      const picture = pictureOf(key);
      if (picture !== null && !recorded.has(picture.session) && picture.session !== own?.id) unclaimed.add(picture.session);
    }
    for (const session of unclaimed) {
      const release = await hold(session);
      if (release === null || release === 'refused') continue;
      try {
        if ((await store.get(STORES.sessions, session)) === undefined) await sweep(session, new Set());
      } catch {
        // Left for a later listing: a picture that cannot be deleted now harms nothing.
      } finally {
        await release();
      }
    }
  };

  /**
   * Deletes those of `session`'s pictures that are not in `keep`. Called only under the session's lock. Clearing is
   * housekeeping: each caller has already done what it was asked (the record is in, gone or read), so a sweep the
   * browser refuses is left to `tidy` and to a later write or listing, and never turns that answer into a failure.
   */
  const sweep = async (session: string, keep: ReadonlySet<string>) => {
    for (const hash of await picturesOf(session)) {
      if (!keep.has(hash)) await store.delete(STORES.images, pictureKey(session, hash));
    }
  };

  /** Housekeeping that failed changes no answer: what it left is cleared by a later write or listing. */
  const tidy = (clearing: Promise<void>): Promise<void> => clearing.catch(() => undefined);

  /** The hashes `value`, a session's record, refers to; `null` for a record that cannot be read, whose pictures stay. */
  const referred = (value: unknown): ReadonlySet<string> | null => {
    const record = asRecord(value);
    if (record === null) return null;
    return new Set('pictures' in record ? record.pictures.map(({ hash }) => hash) : []);
  };

  return {
    start: (id) => inTurn(async (): Promise<Answer> => {
      if (own?.id === id) return { ok: true };
      const release = await hold(id);
      if (release === 'refused') return { ok: false, message: RECOVERY_WORDS.locksRefused };
      if (release === null) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      await adopt(id, release);
      return { ok: true };
    }),

    write: (project, savedAt) => inTurn(async (): Promise<Answer> => {
      const session = own;
      if (session === null) return { ok: false, message: RECOVERY_WORDS.noSession };
      // The write's own copy of the pictures, as Save takes one: the bytes hashed, checked and stored are one set.
      const images = project.images.map(({ id, type, bytes }) => ({ id, type, bytes: new Uint8Array(bytes) }));
      const file = projectJson(project, known);
      if (!file.ok) return file;
      const refused = admissionWords(await admitImages(images, headerOnly));
      if (refused !== null) return { ok: false, message: refused };
      const hashes = await Promise.all(images.map(({ bytes }) => hashOf(bytes)));
      const held = await picturesOf(session.id);
      if (sure.session !== session.id) sure = { session: session.id, hashes: new Set() };
      const trusted = sure.hashes;
      for (const hash of new Set(hashes)) {
        if (held.has(hash) && !trusted.has(hash)) {
          const stored = await store.get(STORES.images, pictureKey(session.id, hash)).catch(() => undefined);
          if (stored instanceof Uint8Array && (await hashOf(new Uint8Array(stored))) === hash) trusted.add(hash);
          else held.delete(hash);
        }
      }
      // Only a picture the session does not hold yet is decoded, as Save decodes each, and written.
      const fresh = images.flatMap((image, index) => {
        const hash = hashes[index] ?? '';
        if (held.has(hash)) return [];
        held.add(hash);
        return [{ ...image, hash, index }];
      });
      const decoded = await admitImages(fresh, decode);
      if (!decoded.ok) {
        // Admission numbered the fresh pictures alone; each problem is named by the picture's place in the project.
        const place = (path: string) => path.replace(/^images\[(\d+)\]/, (whole, at: string) => {
          const index = fresh[Number(at)]?.index;
          return index === undefined ? whole : `images[${index}]`;
        });
        const placed: Admission = 'problems' in decoded
          ? { ok: false, problems: decoded.problems.map((problem) => ({ ...problem, path: place(problem.path) })) }
          : decoded;
        return { ok: false, message: admissionWords(placed) ?? '' };
      }
      const pictures = images.map(({ type }, index) => ({ hash: hashes[index] ?? '', name: imageEntryName(index, type) }));
      const record: SessionRecord = { savedAt, json: file.json, pictures };
      try {
        for (const { hash, bytes } of fresh) {
          await store.put(STORES.images, pictureKey(session.id, hash), bytes);
          trusted.add(hash);
        }
        await store.put(STORES.sessions, session.id, record);
      } catch (error) {
        // A write the browser refuses part-way (no room, say) keeps the last record. The pictures it had already put
        // would hold their room against every retry while this tab stays open, so they go now; the failure stands.
        const keep = await store.get(STORES.sessions, session.id)
          .then((value) => (value === undefined ? new Set<string>() : referred(value)), () => null);
        if (keep !== null) await tidy(sweep(session.id, keep));
        throw error;
      }
      // Pictures the session no longer refers to (and any a write that failed halfway left) go once the record is in.
      // The record is saved by now, so a clearing the browser refuses still answers ok; the next write clears them.
      await tidy(sweep(session.id, new Set(hashes)));
      return { ok: true };
    }),

    async offers() {
      const found: Offer[] = [];
      for (const id of await store.keys(STORES.sessions)) {
        // The tab's own lock already hides its session (the request below finds it held); kept as a plain guard.
        if (id === own?.id) continue;
        const release = await hold(id);
        if (release === null) continue;
        if (release === 'refused') {
          found.push({ kind: 'kept', id, savedAt: null, message: RECOVERY_WORDS.locksRefused });
          continue;
        }
        let value: unknown;
        try {
          value = await store.get(STORES.sessions, id);
          if (value === undefined) continue;
          const opened = await read(id);
          found.push(opened.ok
            ? { kind: 'restorable', id, savedAt: savedAtOf(value) ?? 0 }
            : { kind: 'kept', id, savedAt: savedAtOf(value), message: opened.message });
          // Pictures the record does not refer to (a tab closed between a write's pictures and its record leaves
          // them) go here, under the session's lock; those of a record that cannot be read stay until Discard.
          const keep = referred(value);
          if (keep !== null) await tidy(sweep(id, keep));
        } catch {
          // One record that cannot be read is kept and offered with words, as restore does, and the listing goes on.
          found.push({ kind: 'kept', id, savedAt: savedAtOf(value), message: RECOVERY_WORDS.unreadable });
        } finally {
          await release();
        }
      }
      // A listing is its sessions: clearing that the browser refuses never loses it.
      await tidy(sweepUnclaimed());
      return found.sort((a, b) => (a.savedAt ?? 0) - (b.savedAt ?? 0));
    },

    restore: (id) => inTurn(async (): Promise<Restored> => {
      if (own?.id === id) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      const release = await hold(id);
      if (release === 'refused') return { ok: false, message: RECOVERY_WORDS.locksRefused };
      if (release === null) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      const opened = await read(id).catch((): Restored => ({ ok: false, message: RECOVERY_WORDS.unreadable }));
      if (!opened.ok) {
        await release();
        return opened;
      }
      await adopt(id, release);
      return opened;
    }),

    async discard(id) {
      if (own?.id === id) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      const release = await hold(id);
      if (release === 'refused') return { ok: false, message: RECOVERY_WORDS.locksRefused };
      if (release === null) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      try {
        await store.delete(STORES.sessions, id);
        // The session is gone once its record is; pictures a refused delete leaves are cleared by the next listing.
        await tidy(sweep(id, new Set()));
        return { ok: true };
      } finally {
        await release();
      }
    },

    stop: () => inTurn(async () => {
      const before = own;
      own = null;
      await before?.release();
    }),
  };
}
