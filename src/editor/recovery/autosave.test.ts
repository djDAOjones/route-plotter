// CORE-09 stage 2: autosave on the editor's real store, over stage 1's recovery with its database and locks as
// stand-ins, and a timer the test moves by hand: no clock, no real timer.
import { describe, expect, it, vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { decodeHeader } from '../../adapters/io/fixtures';
import { openDatabase } from '../../adapters/storage/indexeddb';
import type { Store as Database } from '../../adapters/storage/indexeddb';
import { lockName, STORES } from '../../adapters/storage/names';
import { createRecovery, RECOVERY_WORDS } from '../../adapters/storage/recovery';
import { fakeIndexedDb, memoryLocks } from '../../adapters/storage/standins';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { setSceneSetting } from '../store/command';
import { createStore } from '../store/store';
import { AUTOSAVE_DELAY, AUTOSAVE_WORDS, startAutosave } from './autosave';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A timer the test moves: `advance` runs, in order, each call that falls due. */
function handTimer() {
  let time = 0;
  let next = 0;
  const due = new Map<number, { at: number; call: () => void }>();
  return {
    timer: {
      set: (call: () => void, ms: number) => {
        next += 1;
        due.set(next, { at: time + ms, call });
        return next;
      },
      clear: (handle: number) => {
        due.delete(handle);
      },
    },
    waiting: () => due.size,
    advance(ms: number) {
      const until = time + ms;
      for (;;) {
        const first = [...due.entries()].sort(([, a], [, b]) => a.at - b.at)[0];
        if (first === undefined || first[1].at > until) break;
        due.delete(first[0]);
        time = first[1].at;
        first[1].call();
      }
      time = until;
    },
  };
}

const hold = (store: ReturnType<typeof createStore>) => store.getState().project.scene.settings.clock.holdAtEndMs;

/** One browser: the database (each put noted, and failing while `failing` is set), its locks, and a tab's editor. */
async function editor({ failing = false, id = 'tab-a' } = {}) {
  const database = await openDatabase(fakeIndexedDb().factory);
  const puts: unknown[] = [];
  const state = { failing };
  const noted: Database = {
    ...database,
    put: async (store, key, value) => {
      if (state.failing) throw new Error('QuotaExceededError');
      puts.push(value);
      await database.put(store, key, value);
    },
  };
  const locks = memoryLocks();
  const recovery = createRecovery({ store: noted, locks, decode: decodeHeader });
  const seed = counter('seed');
  const project: Project = { scene: { ...newScene(seed), routes: [newRoute(seed)] }, images: [] };
  const store = createStore({ project, nextId: counter('new') });
  const hand = handTimer();
  let clock = 100;
  const autosave = startAutosave({ store, recovery, id, now: () => (clock += 1), timer: hand.timer });
  /** Another tab of the same browser: its recovery restores what this tab saved, once this tab lets it go. */
  const otherTab = () => createRecovery({ store: database, locks, decode: decodeHeader });
  const landed = (count: number) => vi.waitFor(() => { expect(puts).toHaveLength(count); });
  return { store, autosave, hand, puts, state, locks, otherTab, landed, database, id };
}

describe('CORE-07 stage 2: autosave’s words name Save project as the way to keep work', () => {
  it('notKept says what happened, why, and then Save project', () => {
    expect(AUTOSAVE_WORDS.notKept('The browser would not open its storage for this page.')).toBe(
      'Changes in this tab are not being kept in the browser: The browser would not open its storage for this page. ' +
        'To keep your work, use Save project.',
    );
  });
});

describe('autosave (CORE-09 stage 2, DEF-66)', () => {
  it('a command that changes nothing, a selection, and a gesture that ends as it began or is cancelled schedule no write', async () => {
    const { store, autosave, hand, puts } = await editor();
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', hold(store)));
    const route = store.getState().project.scene.routes[0]?.id ?? null;
    expect(store.select({ route, points: [] })).toEqual({ ok: true, changed: true });
    const begun = store.begin('Hold at end');
    if (!begun.ok) throw new Error('the gesture did not open');
    const before = hold(store);
    begun.gesture.apply(setSceneSetting('clock', 'holdAtEndMs', before + 500));
    begun.gesture.apply(setSceneSetting('clock', 'holdAtEndMs', before));
    begun.gesture.commit();
    const second = store.begin('Hold at end');
    if (!second.ok) throw new Error('the gesture did not open');
    second.gesture.apply(setSceneSetting('clock', 'holdAtEndMs', before + 500));
    second.gesture.cancel();
    expect(hand.waiting()).toBe(0);
    hand.advance(AUTOSAVE_DELAY * 3);
    await autosave.stop();
    expect(puts).toHaveLength(0);
    expect(autosave.read()).toEqual({ changed: false, problem: null });
  });

  it('several steps, each inside the delay of the last, make one write of what the last left, the delay after it', async () => {
    const { store, autosave, hand, landed, otherTab } = await editor();
    for (const ms of [3_000, 4_000, 5_000]) {
      store.dispatch(setSceneSetting('clock', 'holdAtEndMs', ms));
      hand.advance(AUTOSAVE_DELAY * 0.6);
    }
    expect(autosave.read().changed).toBe(true);
    hand.advance(AUTOSAVE_DELAY * 0.4 - 1);
    await landed(0);
    hand.advance(1);
    await landed(1);
    await autosave.stop();
    const restored = await otherTab().restore('tab-a');
    expect(restored.ok && restored.project.scene.settings.clock.holdAtEndMs).toBe(5_000);
  });

  it('Undo and Redo autosave too, each its own write', async () => {
    const { store, autosave, hand, landed, otherTab } = await editor();
    const first = hold(store);
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', first + 1_000));
    hand.advance(AUTOSAVE_DELAY);
    await landed(1);
    store.undo();
    expect(hand.waiting()).toBe(1);
    hand.advance(AUTOSAVE_DELAY);
    await landed(2);
    store.redo();
    hand.advance(AUTOSAVE_DELAY);
    await landed(3);
    store.undo();
    hand.advance(AUTOSAVE_DELAY);
    await landed(4);
    await autosave.stop();
    const restored = await otherTab().restore('tab-a');
    expect(restored.ok && restored.project.scene.settings.clock.holdAtEndMs).toBe(first);
  });

  it('a save to file clears the mark and the next step sets it again; Open clears it and drops a write not yet made', async () => {
    const { store, autosave, hand, puts } = await editor();
    const told = vi.fn();
    autosave.subscribe(told);
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
    expect(autosave.read().changed).toBe(true);
    autosave.saved();
    expect(autosave.read().changed).toBe(false);
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 8_000));
    expect(autosave.read().changed).toBe(true);
    expect(told).toHaveBeenCalledTimes(3);
    store.open({ scene: newScene(counter('opened')), images: [] });
    expect(autosave.read().changed).toBe(false);
    expect(hand.waiting()).toBe(0);
    await autosave.stop();
    expect(puts).toHaveLength(0);
  });

  it('hears the store’s save (CORE-07 stage 2): the mark clears, stays set for an edit made during the save, and the write goes on', async () => {
    const { store, autosave, hand, puts } = await editor();
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
    const pressed = store.getState().project;
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 8_000));
    expect(store.saved(pressed)).toBe(true);
    expect(autosave.read().changed).toBe(true);
    expect(store.saved(store.getState().project)).toBe(true);
    expect(autosave.read().changed).toBe(false);
    expect(hand.waiting()).toBe(1);
    hand.advance(AUTOSAVE_DELAY);
    await autosave.stop();
    expect(puts).toHaveLength(1);
  });

  it('a write the browser’s storage refuses is said in words, the mark stays, and the next write that lands clears the words', async () => {
    const { store, autosave, hand, state, landed } = await editor({ failing: true });
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 6_000));
    hand.advance(AUTOSAVE_DELAY);
    await vi.waitFor(() => { expect(autosave.read().problem).toBe(AUTOSAVE_WORDS.failed(AUTOSAVE_WORDS.writeRefused)); });
    expect(autosave.read().changed).toBe(true);
    state.failing = false;
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 6_500));
    hand.advance(AUTOSAVE_DELAY);
    await landed(1);
    await vi.waitFor(() => { expect(autosave.read().problem).toBeNull(); });
    expect(autosave.read().changed).toBe(true);
    await autosave.stop();
  });

  it('a session another tab holds, or storage that will not open, is said in words and nothing is written', async () => {
    const { store, autosave, hand, otherTab, id, database } = await editor();
    const other = otherTab();
    await autosave.stop();
    expect(await other.start(id)).toEqual({ ok: true });
    const second = startAutosave({ store, recovery: createRecovery({ store: database, locks: memoryLocks([lockName(id)]), decode: decodeHeader }), id, now: () => 1, timer: hand.timer });
    await vi.waitFor(() => { expect(second.read().problem).toBe(AUTOSAVE_WORDS.notKept(RECOVERY_WORDS.sessionTaken)); });
    const closed = startAutosave({ store, recovery: Promise.reject(new Error('no IndexedDB')), id: 'tab-c', now: () => 1, timer: hand.timer });
    await vi.waitFor(() => { expect(closed.read().problem).toBe(AUTOSAVE_WORDS.notKept(AUTOSAVE_WORDS.storageClosed)); });
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 9_000));
    hand.advance(AUTOSAVE_DELAY);
    await second.stop();
    await closed.stop();
    await other.stop();
  });

  it('stopping ends the timer, hears no more steps, and lets the session go for another tab', async () => {
    const { store, autosave, hand, puts, otherTab, database } = await editor();
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 4_000));
    hand.advance(AUTOSAVE_DELAY);
    await vi.waitFor(() => { expect(puts).toHaveLength(1); });
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 4_500));
    expect(hand.waiting()).toBe(1);
    await autosave.stop();
    expect(hand.waiting()).toBe(0);
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 5_000));
    expect(hand.waiting()).toBe(0);
    hand.advance(AUTOSAVE_DELAY * 3);
    expect(puts).toHaveLength(1);
    expect(await database.keys(STORES.sessions)).toEqual(['tab-a']);
    const restored = await otherTab().restore('tab-a');
    expect(restored.ok && restored.project.scene.settings.clock.holdAtEndMs).toBe(4_000);
  });

  it('a listener that throws stops nothing: the others are told, later steps are still written, and stop settles (stage 3)', async () => {
    const { store, autosave, hand, landed, state } = await editor({ failing: true });
    let told = 0;
    autosave.subscribe(() => {
      throw new Error('a listener of the page broke');
    });
    autosave.subscribe(() => {
      told += 1;
    });
    // The step tells from the store's telling, the refused write from inside the chain of writes.
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 1_000));
    hand.advance(AUTOSAVE_DELAY);
    await vi.waitFor(() => { expect(autosave.read().problem).toBe(AUTOSAVE_WORDS.failed(AUTOSAVE_WORDS.writeRefused)); });
    expect(told).toBe(2);
    state.failing = false;
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 2_000));
    hand.advance(AUTOSAVE_DELAY);
    await landed(1);
    await vi.waitFor(() => { expect(autosave.read().problem).toBeNull(); });
    await expect(autosave.stop()).resolves.toBeUndefined();
  });

  it('still: what waits is written first, a step meanwhile is neither timed nor written, and it is written afterwards (stage 3)', async () => {
    const { store, autosave, hand, puts, landed } = await editor();
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 1_000));
    let during: { puts: number; waiting: number } | null = null;
    const answer = await autosave.still(async () => {
      const before = puts.length;
      store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 2_000));
      hand.advance(AUTOSAVE_DELAY * 3);
      await Promise.resolve();
      during = { puts: puts.length - before, waiting: hand.waiting() };
      return 'done';
    });
    expect(answer).toBe('done');
    // The step before it had landed by the time the work began; the step inside it waited, untimed.
    expect(during).toEqual({ puts: 0, waiting: 0 });
    expect(puts).toHaveLength(1);
    expect(hand.waiting()).toBe(1);
    hand.advance(AUTOSAVE_DELAY);
    await landed(2);
    // A work that throws still lets autosave go on.
    await expect(autosave.still(() => Promise.reject(new Error('no')))).rejects.toThrow('no');
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 3_000));
    expect(hand.waiting()).toBe(1);
    await autosave.stop();
  });
});
