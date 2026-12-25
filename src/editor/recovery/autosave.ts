// CORE-09 stage 2: autosave (the plan's §11 and §16: DEF-66). Every step the editor's store makes, undoes or redoes
// (each saved setting is a command, so each is one) marks the project changed and schedules one write of the tab's
// session through recovery (src/adapters/storage/), debounced: several steps inside the delay make one write, of the
// project the last of them left. A command that changes nothing, a selection, the transport's slice, a gesture's moves
// and a cancel are never steps, so they schedule nothing. A project saved to file clears the mark, and the next step
// sets it again; a project opened clears it and drops a write not yet made, since the opened project is a file already.
// A write that fails, whether recovery answers why or the browser's storage rejects it, is said in words a user can
// read (`problem`), and the mark stays: only a save to file clears it. Stopping ends the timer, hears no more steps and
// lets the session go, still saved, once any write in hand has landed. Nothing here is drawn yet: stage 3 and the
// shell read `read()` and `subscribe`. The time a write is saved at is read from `now`, and the delay runs on `timer`,
// both handed in, so the tests run with neither a clock nor a real timer.
//
// CORE-09 stage 3 (sub-chat 265) adds two things. A listener is called in its own `try`, as the opener's are: `change`
// runs inside the chain of writes and inside `ready`, so one listener that threw rejected the chain, and no later step
// was written and `stop()` rejected (sub-chat 261's review). And `still(work)`, for the offer's Restore, which changes
// the session the tab writes: what waits is written first, into the session the tab still has; `work` then runs with
// no write made or timed (a step meanwhile waits, marked); then autosave goes on, writing what waits, if anything does.
//
// Sub-chat 267 (CORE-09.A7): a project opened as changed (a restore: store.ts) sets the mark instead of clearing it, and
// still drops the write not yet made and schedules none: the restored session's record holds that project already.
//
// CORE-07 stage 2: the store's save is heard as its Open is, so the mark is the store's `changed()` after the save: a
// save made while an edit came in leaves it set. `saved()` stays for a caller with no store to hear.
import { openDatabase } from '../../adapters/storage/indexeddb';
import { createRecovery, type Recovery } from '../../adapters/storage/recovery';
import type { Decode } from '../../adapters/io/images';
import type { Project } from '../../adapters/io/format';
import { DECLARED } from '../../features/catalogue';
import type { Store } from '../store/store';

/** How long after the last step the write is made, in milliseconds: long enough that a run of edits is one write. */
export const AUTOSAVE_DELAY = 1000;

export const AUTOSAVE_WORDS = {
  /** CORE-07 stage 2: names Save project, the one way left to keep the work. */
  notKept: (why: string) =>
    `Changes in this tab are not being kept in the browser: ${why} To keep your work, use Save project.`,
  storageClosed: 'The browser would not open its storage for this page.',
  failed: (why: string) => `Your last change could not be kept in the browser: ${why} It will be tried again at your next change.`,
  writeRefused: 'The browser’s storage refused to keep it.',
} as const;

/** What the shell and stage 3 read: whether the project changed since it was opened or saved, and any problem. */
interface AutosaveState {
  /** Changed since the project was opened from a file or last saved to file (DEF-66); a restored project reads changed. */
  readonly changed: boolean;
  /** Why changes are not being kept in the browser, in words a user can read; null while they are. */
  readonly problem: string | null;
}

export interface Autosave {
  read(): AutosaveState;
  /** Calls `listener` after the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
  /** The project was saved to file: the mark is cleared until the next step. */
  saved(): void;
  /**
   * Runs `work` with autosave still: what waits is written first, then no write is made or timed until `work` settles
   * (a step meanwhile waits). Settles as `work` does.
   */
  still<T>(work: () => Promise<T>): Promise<T>;
  /** Ends the timer, hears no more steps, and lets the session go once any write in hand has landed. */
  stop(): Promise<void>;
}

/** The part of the browser's timers autosave and the offer use. */
export interface Timer<Handle> {
  set(call: () => void, ms: number): Handle;
  clear(handle: Handle): void;
}

export interface AutosaveOptions<Handle> {
  readonly store: Pick<Store, 'heed'>;
  /** This tab's recovery, or a promise of it: one that rejects keeps nothing and says so. */
  readonly recovery: Recovery | Promise<Recovery>;
  /** This tab's session's id: a new one for each page. */
  readonly id: string;
  /** The time a write is saved at, in milliseconds. */
  readonly now: () => number;
  readonly timer: Timer<Handle>;
  readonly delay?: number;
}

/** Starts autosave on `store`: this tab's session `id` is taken at once, and every step after it is kept. */
export function startAutosave<Handle>({ store, recovery, id, now, timer, delay = AUTOSAVE_DELAY }: AutosaveOptions<Handle>): Autosave {
  let state: AutosaveState = Object.freeze({ changed: false, problem: null });
  const listeners = new Set<{ readonly call: () => void }>();
  let stopped = false;
  let handle: Handle | null = null;
  /** The project the last step left, not yet written; null when there is nothing to write. */
  let pending: Project | null = null;

  const change = (next: Partial<AutosaveState>) => {
    const made = { ...state, ...next };
    if (made.changed === state.changed && made.problem === state.problem) return;
    state = Object.freeze(made);
    for (const listener of [...listeners]) {
      // A listener's throw is dropped: the state is written already, the others must still be told, and a throw here
      // would reject the chain of writes (or `ready`) and so stop every later autosave.
      try {
        listener.call();
      } catch {
        // dropped
      }
    }
  };

  /** Recovery with this tab's session taken, or null (and the problem said) when it cannot be. */
  const ready: Promise<Recovery | null> = Promise.resolve(recovery).then(
    async (opened) => {
      const answer = await opened.start(id);
      if (answer.ok) return opened;
      change({ problem: AUTOSAVE_WORDS.notKept(answer.message) });
      return null;
    },
    () => {
      change({ problem: AUTOSAVE_WORDS.notKept(AUTOSAVE_WORDS.storageClosed) });
      return null;
    },
  );

  /** Every write made, chained, so `stop` lets the session go only after the last has landed. */
  let written: Promise<void> = Promise.resolve();

  const cancel = () => {
    if (handle !== null) timer.clear(handle);
    handle = null;
  };

  /** How many `still` calls are running: while any is, no write is timed. */
  let stilled = 0;

  const flush = () => {
    handle = null;
    const project = pending;
    pending = null;
    if (project === null || stopped) return;
    written = written.then(async () => {
      const kept = await ready;
      if (kept === null) return;
      let answer: Awaited<ReturnType<Recovery['write']>>;
      try {
        answer = await kept.write(project, now());
      } catch {
        // Recovery's write rejects when the browser's storage refuses the put (stage 1's notes): said, never thrown.
        answer = { ok: false, message: AUTOSAVE_WORDS.writeRefused };
      }
      change({ problem: answer.ok ? null : AUTOSAVE_WORDS.failed(answer.message) });
    });
  };

  const unheed = store.heed((heard) => {
    if (stopped) return;
    // CORE-07 stage 2: a save to file sets the mark as the store reads it after the save: clear, or still set when
    // an edit came while the file was being made. A write in hand or timed goes on: the tab's session still keeps it.
    if (heard.kind === 'saved') {
      change({ changed: heard.changed });
      return;
    }
    if (heard.kind === 'open') {
      cancel();
      pending = null;
      change({ changed: heard.changed });
      return;
    }
    pending = heard.after.project;
    cancel();
    if (stilled === 0) handle = timer.set(flush, delay);
    change({ changed: true });
  });

  return {
    read: () => state,
    subscribe: (call) => {
      const listener = { call };
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    saved: () => {
      change({ changed: false });
    },
    still: async (work) => {
      stilled += 1;
      cancel();
      flush();
      try {
        await written;
        return await work();
      } finally {
        stilled -= 1;
        if (stilled === 0 && pending !== null && !stopped && handle === null) handle = timer.set(flush, delay);
      }
    },
    stop: async () => {
      if (stopped) return written;
      stopped = true;
      unheed();
      cancel();
      pending = null;
      await written;
      const kept = await ready;
      await kept?.stop();
    },
  };
}

/** This tab's recovery in the browser: v4's own database, the browser's locks, images decoded as the page decodes them. */
export async function browserRecovery(decode: Decode): Promise<Recovery> {
  const store = await openDatabase(indexedDB);
  return createRecovery({ store, locks: navigator.locks, decode, known: DECLARED });
}
