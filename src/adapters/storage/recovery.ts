// CORE-09: browser recovery's sessions (the plan's §11 and §16: DEF-28.1, INTAKE.13). Each tab writes one session,
// its own, and holds that session's Web Lock while it is open, so two tabs never write one record, and no tab offers or
// restores a session another tab still has open (DEF-28.1). A session's record is the project file Save writes, read
// back through Open, so recovery holds only what the schema names, and a crafted field is refused, never carried
// (INTAKE.13). A record Open refuses, or that cannot be read at all, is kept and offered with the reason; only Discard
// deletes one. The time a session was saved is passed in: the adapter reads no clock.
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
export type Offer =
  | { readonly kind: 'restorable'; readonly id: string; readonly savedAt: number }
  | { readonly kind: 'kept'; readonly id: string; readonly savedAt: number | null; readonly message: string };

export type Answer = { readonly ok: true } | { readonly ok: false; readonly message: string };
export type Restored = { readonly ok: true; readonly project: Project } | { readonly ok: false; readonly message: string };

export const RECOVERY_WORDS = {
  noSession: 'This tab has no session to save into yet, so nothing was saved.',
  sessionTaken: 'Another tab already has this session open, so this tab cannot use it.',
  unreadable: 'This saved session could not be read. It is kept until you discard it.',
  notRestorable: (why: string) => `This saved session could not be restored: ${why} It is kept until you discard it.`,
  missing: 'This saved session is no longer there: another tab may have discarded it.',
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
  /** Makes `id` this tab's session, held until `stop`; false, and nothing changes, if another tab holds it. */
  start(id: string): Promise<boolean>;
  /** Writes `project` as this tab's session; a project Save refuses writes nothing and keeps the last record. */
  write(project: Project, savedAt: number): Promise<Answer>;
  /** Every session no tab holds, each restorable or kept with the reason, oldest first. */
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
   * Takes the lock on `id` if no one holds it, and keeps it until the release it gives is called; the release settles
   * once the lock is let go, so a tab that waits for it is followed by no write of its own.
   */
  const hold = (id: string): Promise<Release | null> =>
    new Promise((answer, fail) => {
      let letGo = () => {};
      const asked = locks.request(lockName(id), { ifAvailable: true }, (lock) => {
        if (lock === null) {
          answer(null);
          return Promise.resolve();
        }
        const kept = new Promise<void>((resolve) => { letGo = resolve; });
        answer(async () => {
          letGo();
          await asked;
        });
        return kept;
      });
      asked.catch(fail);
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
    async start(id) {
      if (own?.id === id) return true;
      const release = await hold(id);
      if (release === null) return false;
      await adopt(id, release);
      return true;
    },

    async write(project, savedAt) {
      if (own === null) return { ok: false, message: RECOVERY_WORDS.noSession };
      const saved = await saveProject(project, decode);
      if (!saved.ok) return { ok: false, message: saved.refusal.message };
      const record: SessionRecord = { savedAt, bytes: saved.bytes };
      await store.put(STORES.sessions, own.id, record);
      return { ok: true };
    },

    async offers() {
      const found: Offer[] = [];
      for (const id of await store.keys(STORES.sessions)) {
        if (id === own?.id) continue;
        const release = await hold(id);
        if (release === null) continue;
        try {
          const value = await store.get(STORES.sessions, id);
          if (value === undefined) continue;
          const opened = await read(id);
          found.push(opened.ok
            ? { kind: 'restorable', id, savedAt: savedAtOf(value) ?? 0 }
            : { kind: 'kept', id, savedAt: savedAtOf(value), message: opened.message });
        } finally {
          await release();
        }
      }
      return found.sort((a, b) => (a.savedAt ?? 0) - (b.savedAt ?? 0));
    },

    async restore(id) {
      if (own?.id === id) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      const release = await hold(id);
      if (release === null) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      const opened = await read(id).catch((): Restored => ({ ok: false, message: RECOVERY_WORDS.unreadable }));
      if (!opened.ok) {
        await release();
        return opened;
      }
      await adopt(id, release);
      return opened;
    },

    async discard(id) {
      if (own?.id === id) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      const release = await hold(id);
      if (release === null) return { ok: false, message: RECOVERY_WORDS.sessionTaken };
      try {
        await store.delete(STORES.sessions, id);
        return { ok: true };
      } finally {
        await release();
      }
    },

    async stop() {
      const before = own;
      own = null;
      await before?.release();
    },
  };
}
