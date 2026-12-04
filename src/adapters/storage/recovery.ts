// CORE-09: browser recovery's sessions (the plan's §11 and §16: DEF-28.1, INTAKE.13). Each tab writes one session,
// its own, and holds that session's Web Lock while it is open, so two tabs never write one record, and no tab offers or
// restores a session another tab still has open (DEF-28.1). A session's record is the project file Save writes, read
// back through Open, so recovery holds only what the schema names, and a crafted field is refused, never carried
// (INTAKE.13). A record Open refuses, or that cannot be read at all, is kept and offered with the reason; only Discard
// deletes one. The time a session was saved is passed in: the adapter reads no clock. A lock the browser refuses to
// grant or check changes nothing and is answered with words a user can read, never with a rejected promise.
import type { Project } from '../io/format';
import type { Decode } from '../io/images';
import { openProject } from '../io/open';
import { saveProject } from '../io/save';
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
} as const;

/** Lets a held lock go; settles once it is gone. */
type Release = () => Promise<void>;

interface SessionRecord {
  readonly savedAt: number;
  readonly bytes: Uint8Array;
}

function asRecord(value: unknown): SessionRecord | null {
  if (typeof value !== 'object' || value === null) return null;
  const { savedAt, bytes } = value as Partial<SessionRecord>;
  if (typeof savedAt !== 'number' || !Number.isFinite(savedAt) || !(bytes instanceof Uint8Array)) return null;
  return { savedAt, bytes };
}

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

/** Recovery over v4's database `store` and the browser's `locks`; `decode` decodes images as the page will. */
export function createRecovery({ store, locks, decode }: { store: Store; locks: Locks; decode: Decode }): Recovery {
  let own: { readonly id: string; readonly release: Release } | null = null;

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

  /** Opens `id`'s record under a lock already held: the project, or the words a kept session shows. */
  const read = async (id: string): Promise<Restored> => {
    const value = await store.get(STORES.sessions, id);
    if (value === undefined) return { ok: false, message: RECOVERY_WORDS.missing };
    const record = asRecord(value);
    if (record === null) return { ok: false, message: RECOVERY_WORDS.unreadable };
    const opened = await openProject(record.bytes, decode);
    return opened.ok ? { ok: true, project: opened.project } : { ok: false, message: RECOVERY_WORDS.notRestorable(opened.refusal.message) };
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
      const saved = await saveProject(project, decode);
      if (!saved.ok) return { ok: false, message: saved.refusal.message };
      const record: SessionRecord = { savedAt, bytes: saved.bytes };
      await store.put(STORES.sessions, session.id, record);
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
        } catch {
          // One record that cannot be read is kept and offered with words, as restore does, and the listing goes on.
          found.push({ kind: 'kept', id, savedAt: savedAtOf(value), message: RECOVERY_WORDS.unreadable });
        } finally {
          await release();
        }
      }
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
