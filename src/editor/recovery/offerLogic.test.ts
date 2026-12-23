// CORE-09 stage 3: the recovery offer's rule (offerLogic.ts) on the editor's real store, autosave and the player's
// real transport, over stage 1's recovery with its database and locks as stand-ins and a timer moved by hand. What
// focus, Escape and a press really do is the page's to prove once the offer is mounted.
import { describe, expect, it, vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { decodeHeader } from '../../adapters/io/fixtures';
import { openDatabase } from '../../adapters/storage/indexeddb';
import type { Store as Database } from '../../adapters/storage/indexeddb';
import { lockName, STORES } from '../../adapters/storage/names';
import { createRecovery, RECOVERY_WORDS, type Recovery } from '../../adapters/storage/recovery';
import { fakeIndexedDb, memoryLocks } from '../../adapters/storage/standins';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createTransport } from '../../player/transport/transport';
import { setSceneSetting } from '../store/command';
import { createStore } from '../store/store';
import { createOpener } from '../shell/openLogic';
import { sceneSetting, WORDS } from '../shell/settings';
import { AUTOSAVE_DELAY, AUTOSAVE_WORDS, startAutosave } from './autosave';
import { createOffer, LOOKING_SAID_AFTER, OFFER_WORDS, takeInto } from './offerLogic';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A project told from the others by its hold at the end. */
function projectOf(holdMs: number): Project {
  const seed = counter(`seed${String(holdMs)}`);
  const store = createStore({
    project: { scene: { ...newScene(seed), routes: [newRoute(seed)] }, images: [] },
    nextId: counter('n'),
  });
  store.dispatch(setSceneSetting('clock', 'holdAtEndMs', holdMs));
  return store.getState().project;
}
const holdOf = (project: Project) => project.scene.settings.clock.holdAtEndMs;

function playerOf(store: ReturnType<typeof createStore>) {
  return createTransport({
    frames: { request: () => 0, cancel: () => undefined },
    holder: store,
    inputs: () => ({
      scene: store.getState().project.scene,
      seed: 1,
      size: { width: 1920, height: 1080 },
      image: null,
    }),
    report: (error) => {
      throw error;
    },
  });
}

/**
 * One browser with sessions earlier tabs left (`left`: id to its hold, saved at 1000, 2000, …), and this tab's
 * editor.
 */
async function page(
  left: Record<string, number> = {},
  options: {
    take?: 'refuses' | 'throws' | 'store-refuses' | ((project: Project) => { readonly ok: boolean });
    slow?: boolean;
    slowRestore?: boolean;
  } = {},
) {
  const database = await openDatabase(fakeIndexedDb().factory);
  const state = { puts: false, deletes: false, keys: false };
  const faulty: Database = {
    ...database,
    put: async (store, key, value) => {
      if (state.puts) throw new Error('QuotaExceededError');
      await database.put(store, key, value);
    },
    delete: async (store, key) => {
      if (state.deletes && store === STORES.sessions) throw new Error('the delete failed');
      await database.delete(store, key);
    },
    keys: async (store) => {
      if (state.keys) throw new Error('the keys could not be read');
      return database.keys(store);
    },
  };
  const locks = memoryLocks();
  const tab = () => createRecovery({ store: faulty, locks, decode: decodeHeader });
  let savedAt = 0;
  for (const [id, holdMs] of Object.entries(left)) {
    const earlier = tab();
    await earlier.start(id);
    await earlier.write(projectOf(holdMs), (savedAt += 1000));
    await earlier.stop();
  }
  const store = createStore({ project: projectOf(4_000), nextId: counter('new') });
  let next = 0;
  const due = new Map<number, { readonly call: () => void; readonly ms: number }>();
  const timer = {
    set: (call: () => void, ms: number) => {
      due.set((next += 1), { call, ms });
      return next;
    },
    clear: (handle: number) => {
      due.delete(handle);
    },
  };
  /** Runs every timed call of `ms` that still waits. */
  const run = (ms: number) => {
    for (const [handle, timed] of [...due]) if (timed.ms === ms && due.delete(handle)) timed.call();
  };
  const real = tab();
  let release = () => undefined as void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  /** `slowRestore`: recovery's restore is asked (`restoring` true), then waits for `release` before it runs. */
  let restoring = false;
  const recovery: Recovery =
    options.slow === true
      ? { ...real, offers: async () => { await gate; return real.offers(); } }
      : options.slowRestore === true
        ? { ...real, restore: async (id) => { restoring = true; await gate; return real.restore(id); } }
        : real;
  let clock = 9_000;
  const autosave = startAutosave({ store, recovery, id: 'tab', now: () => (clock += 1), timer });
  const said: { readonly message: string; readonly priority: string | undefined; readonly essential: boolean }[] = [];
  const player = playerOf(store);
  const into = takeInto({ store, player });
  /**
   * `takeInto` over the real store, given the restored project with its routes doubled: one its declarations refuse.
   */
  const refusedByStore = takeInto({
    store: {
      open: (project, as) =>
        store.open(
          { ...project, scene: { ...project.scene, routes: [...project.scene.routes, ...project.scene.routes] } },
          as,
        ),
    },
    player,
  });
  const offer = createOffer({
    recovery,
    store,
    autosave,
    take:
      typeof options.take === 'function'
        ? options.take
        : options.take === 'refuses'
        ? () => ({ ok: false })
        : options.take === 'throws'
          ? () => {
              throw new Error('the store threw');
            }
          : options.take === 'store-refuses'
            ? refusedByStore
            : into,
    id: 'tab',
    announce: (message, priority, opts) => {
      said.push({ message, priority, essential: opts?.essential === true });
    },
    timer,
  });
  /** What another tab, opened once this one has let everything go, restores `id` as: its hold, or the words. */
  const stored = async (id: string) => {
    const other = tab();
    const restored = await other.restore(id);
    await other.stop();
    return restored.ok ? holdOf(restored.project) : restored.message;
  };
  const ids = () => offer.read().sessions.map((session) => session.id);
  const restoreAsked = () => restoring;
  return {
    database,
    state,
    locks,
    tab,
    store,
    run,
    due,
    autosave,
    offer,
    said,
    player,
    stored,
    ids,
    release,
    restoreAsked,
  };
}

const told = (message: string, failure = false) => ({
  message,
  priority: failure ? 'assertive' : 'polite',
  essential: true,
});

describe('the recovery offer: looking (points 1, 2)', () => {
  it('no sessions: nothing is held and nothing is said; the tab’s own session is never offered', async () => {
    const { offer, said, store, run, autosave } = await page();
    const rest = offer.read();
    await offer.look();
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 5_000));
    run(AUTOSAVE_DELAY);
    await autosave.still(() => Promise.resolve());
    await offer.look();
    expect(offer.read()).toBe(rest);
    expect(said).toEqual([]);
  });

  it(
    'one and many: newest first, a session that cannot be restored kept with recovery’s words, said once, ' +
      'focus not taken',
    async () => {
      const one = await page({ a: 1_000 });
      await one.offer.look();
      expect(one.said).toEqual([told('1 saved session was found.')]);
      const { offer, said, database } = await page({ a: 1_000, b: 2_000, c: 3_000 });
      await database.put(STORES.sessions, 'b', { savedAt: 2000, file: 'not a project' });
      await offer.look();
      expect(offer.read().sessions).toEqual([
        { id: 'c', savedAt: 3000, restorable: true, message: null },
        { id: 'b', savedAt: 2000, restorable: false, message: RECOVERY_WORDS.unreadable },
        { id: 'a', savedAt: 1000, restorable: true, message: null },
      ]);
      expect(offer.read().focus).toBeNull();
      expect(said).toEqual([told('3 saved sessions were found.')]);
      // Restore is not offered for the kept one: asked anyway, nothing happens.
      await offer.restore('b');
      expect(offer.read().busy).toBeNull();
      expect(said).toHaveLength(1);
    },
  );

  it(
    'a slow listing says it is looking only after a while, and the editor is used and autosaved meanwhile',
    async () => {
      const { offer, store, run, autosave, release, stored, said } = await page({ a: 1_000 }, { slow: true });
      const looked = offer.look();
      expect(offer.read().looking).toBe(false);
      store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 5_000));
      run(AUTOSAVE_DELAY);
      await autosave.still(() => Promise.resolve());
      run(LOOKING_SAID_AFTER);
      expect(offer.read().looking).toBe(true);
      expect(offer.read().sessions).toEqual([]);
      // An answer while the listing runs is ignored (point 3).
      offer.keep('a');
      release();
      await looked;
      expect(offer.read().looking).toBe(false);
      expect(offer.read().sessions.map((session) => session.id)).toEqual(['a']);
      expect(said).toEqual([told(OFFER_WORDS.found(1))]);
      await autosave.stop();
      expect(await stored('tab')).toBe(5_000);
    },
  );

  it('a listing that rejects is said in words that say what next, and Look again finds the sessions', async () => {
    const { offer, state, said, due } = await page({ a: 1_000 });
    state.keys = true;
    await expect(offer.look()).resolves.toBeUndefined();
    expect(offer.read()).toMatchObject({ looking: false, failed: OFFER_WORDS.listFailed, sessions: [] });
    expect(OFFER_WORDS.listFailed).toMatch(/Look again, or reload the page\.$/);
    expect(said).toEqual([told(OFFER_WORDS.listFailed, true)]);
    expect(due.size).toBe(0);
    state.keys = false;
    await offer.look();
    expect(offer.read()).toMatchObject({ failed: null, focus: { session: 'a' } });
  });

  it('Look again that finds none says so, holds nothing, and sends focus to the page’s own place', async () => {
    const { offer, state, said } = await page();
    state.keys = true;
    await offer.look();
    state.keys = false;
    await offer.look();
    expect(offer.read()).toMatchObject({ failed: null, sessions: [], focus: { session: null } });
    expect(said).toEqual([told(OFFER_WORDS.listFailed, true), told('No saved sessions were found.')]);
  });
});

describe('the recovery offer: Restore (points 3 to 6)', () => {
  it(
    'restores into the editor, ' +
      'with the tab’s own changes written first and the transport where Open leaves it (TST-05.1)',
    async () => {
      const { offer, store, player, said, locks, stored, autosave, ids } = await page({ a: 1_000, b: 2_000 });
      await offer.look();
      // A step not yet written when Restore is pressed: it belongs to the tab's session, not the one restored.
      store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
      await offer.restore('a');
      expect(holdOf(store.getState().project)).toBe(1_000);
      expect(offer.restored()).toBe(1);
      expect(ids()).toEqual(['b']);
      expect(offer.read()).toMatchObject({ busy: null, focus: { session: 'b' } });
      expect(said.at(-1)).toEqual(told(OFFER_WORDS.restored));
      expect([...locks.held]).toEqual([lockName('a')]);
      // TST-05.1: the transport stands at the end, where the route is drawn in full, paused, as after Open.
      const reference = createStore({ project: store.getState().project, nextId: counter('r') });
      const end = playerOf(reference);
      end.seek(end.length());
      expect(player.length()).toBeGreaterThan(0);
      expect(store.playback()).toEqual(reference.playback());
      expect(store.playback().playing).toBe(false);
      // A step after the restore is written to the session restored.
      store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 1_500));
      await autosave.stop();
      expect(await stored('tab')).toBe(7_000);
      expect(await stored('a')).toBe(1_000);
    },
  );

  it('changes the browser could not keep are not replaced: nothing is restored, and the words say why', async () => {
    const { offer, store, state, run, autosave, said, locks } = await page({ a: 1_000 });
    await offer.look();
    state.puts = true;
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
    run(AUTOSAVE_DELAY);
    await vi.waitFor(() => { expect(autosave.read().problem).not.toBeNull(); });
    await offer.restore('a');
    const words = OFFER_WORDS.unkept(AUTOSAVE_WORDS.failed(AUTOSAVE_WORDS.writeRefused));
    // CORE-07 stage 2: the refusal names Save project as the next step, after why.
    expect(OFFER_WORDS.unkept('Why.')).toBe(
      'Not restored: that would replace changes here that the browser has not kept. Why. ' +
        'Save project first, then Restore.',
    );
    expect(offer.read().sessions).toEqual([{ id: 'a', savedAt: 1000, restorable: true, message: words }]);
    expect(said.at(-1)).toEqual(told(words, true));
    expect(holdOf(store.getState().project)).toBe(7_000);
    expect([...locks.held]).toEqual([lockName('tab')]);
  });

  it(
    'a session another tab takes while the offer is open leaves the list, with recovery’s words, ' +
      'on Restore and on Discard',
    async () => {
      const { offer, tab, said, ids, store } = await page({ a: 1_000, b: 2_000, c: 3_000 });
      await offer.look();
      const other = tab();
      await other.restore('c');
      await other.stop();
      const second = tab();
      await second.restore('c');
      await offer.restore('c');
      expect(ids()).toEqual(['b', 'a']);
      expect(offer.read().focus).toEqual({ session: 'b' });
      expect(said.at(-1)).toEqual(told(RECOVERY_WORDS.sessionTaken, true));
      expect(holdOf(store.getState().project)).toBe(4_000);
      const third = tab();
      await third.restore('a');
      offer.askDiscard('a');
      await offer.answerDiscard(true);
      expect(ids()).toEqual(['b']);
      expect(said.at(-1)).toEqual(told(RECOVERY_WORDS.sessionTaken, true));
    },
  );

  it(
    'a record Open refuses stays, kept, with recovery’s words and no Restore; a refused lock leaves Restore offered',
    async () => {
      const { offer, database, said, locks, stored, store } = await page({ a: 1_000 });
      await offer.look();
      const record = await database.get(STORES.sessions, 'a');
      await database.put(STORES.sessions, 'a', { savedAt: 1000, file: 'not a project' });
      await offer.restore('a');
      expect(offer.read().sessions).toEqual([
        { id: 'a', savedAt: 1000, restorable: false, message: RECOVERY_WORDS.unreadable },
      ]);
      expect(offer.read().focus).toEqual({ session: 'a' });
      expect(said.at(-1)).toEqual(told(RECOVERY_WORDS.unreadable, true));
      expect([...locks.held]).toEqual([lockName('tab')]);
      expect(holdOf(store.getState().project)).toBe(4_000);
      expect(await stored('a')).toBe(RECOVERY_WORDS.unreadable);
      await database.put(STORES.sessions, 'a', record);
      const refusing = await page({ a: 1_000 });
      await refusing.offer.look();
      const request = refusing.locks.request.bind(refusing.locks);
      refusing.locks.request = (name, o, callback) =>
        (name === lockName('a') ? Promise.reject(new Error('SecurityError')) : request(name, o, callback));
      await refusing.offer.restore('a');
      expect(refusing.offer.read().sessions).toEqual([
        { id: 'a', savedAt: 1000, restorable: true, message: RECOVERY_WORDS.locksRefused },
      ]);
    },
  );

  it.each(['refuses', 'throws'] as const)(
    'a restore that fails half-way (the editor %s the project) gives the session back: no later write lands over it',
    async (take) => {
      const { offer, store, run, autosave, locks, said, stored } = await page({ a: 1_000 }, { take });
      await offer.look();
      await offer.restore('a');
      expect(offer.read().sessions).toEqual([
        { id: 'a', savedAt: 1000, restorable: false, message: OFFER_WORDS.notTaken },
      ]);
      expect(said.at(-1)).toEqual(told(OFFER_WORDS.notTaken, true));
      expect(offer.restored()).toBe(0);
      expect([...locks.held]).toEqual([lockName('tab')]);
      store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
      run(AUTOSAVE_DELAY);
      await autosave.stop();
      expect(await stored('a')).toBe(1_000);
      expect(await stored('tab')).toBe(7_000);
    },
  );

  it(
    'two offers answered quickly make one answer: the second, and Keep for later and Discard meanwhile, are ignored',
    async () => {
      const { offer, store, ids, said } = await page({ a: 1_000, b: 2_000 });
      await offer.look();
      const first = offer.restore('a');
      expect(offer.read().busy).toEqual({ id: 'a', doing: 'restoring' });
      const second = offer.restore('b');
      offer.keep('b');
      offer.askDiscard('b');
      await Promise.all([first, second]);
      expect(holdOf(store.getState().project)).toBe(1_000);
      expect(ids()).toEqual(['b']);
      expect(offer.read().asking).toBeNull();
      expect(said.map((one) => one.message)).toEqual([OFFER_WORDS.found(2), OFFER_WORDS.restored]);
    },
  );

  // Codex round 1's blocking finding, and the owner's "Lock editing during Restore (Recommended)", 2026-12-10.
  it(
    'Restore holds the editor while it runs: “Hold at end” changed from 7 s to 8 s meanwhile is refused in the ' +
      'held edit’s words, and no change is lost',
    async () => {
      const p = await page({ a: 1_000 }, { slowRestore: true });
      await p.offer.look();
      const holdAtEnd = sceneSetting(p.store, 'clock', 'holdAtEndMs');
      const seven = holdAtEnd.begin();
      if (!seven.ok) throw new Error(seven.why);
      seven.edit.set(7_000);
      seven.edit.commit();
      const restoring = p.offer.restore('a');
      await vi.waitFor(() => { expect(p.restoreAsked()).toBe(true); });
      // The case Codex reproduced: the scene panel's field begins an edit while the Restore is pending.
      expect(holdAtEnd.begin()).toEqual({ ok: false, why: WORDS.gestureOpen });
      expect(p.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 8_000))).toEqual({
        ok: false,
        refusal: { why: 'gesture-open' },
      });
      expect(p.store.undo()).toEqual({ ok: false, refusal: { why: 'gesture-open' } });
      expect(p.store.redo()).toEqual({ ok: false, refusal: { why: 'gesture-open' } });
      expect(holdOf(p.store.getState().project)).toBe(7_000);
      p.release();
      await restoring;
      expect(holdOf(p.store.getState().project)).toBe(1_000);
      expect(p.said.at(-1)).toEqual(told(OFFER_WORDS.restored));
      // Ended, the hold is gone: the restored project takes an edit, and Undo answers for it, not for anything lost.
      expect(p.store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
      const eight = holdAtEnd.begin();
      if (!eight.ok) throw new Error(eight.why);
      expect(eight.edit.set(8_000)).toEqual({ ok: true, changed: true });
      expect(eight.edit.commit()).toEqual({ ok: true, changed: true });
      expect(p.store.undo().ok).toBe(true);
      expect(holdOf(p.store.getState().project)).toBe(1_000);
      expect(p.store.redo().ok).toBe(true);
      p.run(AUTOSAVE_DELAY);
      await p.autosave.stop();
      // Both saved sessions hold what was made: the tab's its 7 s, the one restored the 8 s made after it.
      expect(await p.stored('tab')).toBe(7_000);
      expect(await p.stored('a')).toBe(8_000);
    },
  );

  it(
    'a Restore that fails lets the hold go, whether it fails before recovery restores or after: ' +
      'the editor takes an edit again',
    async () => {
      // Before: changes the browser could not keep refuse the Restore inside autosave's `still`.
      const unkept = await page({ a: 1_000 });
      await unkept.offer.look();
      unkept.state.puts = true;
      unkept.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
      unkept.run(AUTOSAVE_DELAY);
      await vi.waitFor(() => { expect(unkept.autosave.read().problem).not.toBeNull(); });
      await unkept.offer.restore('a');
      expect(unkept.offer.read().sessions[0]?.message).toBe(
        OFFER_WORDS.unkept(AUTOSAVE_WORDS.failed(AUTOSAVE_WORDS.writeRefused)),
      );
      expect(unkept.store.getState().gesture).toBeNull();
      expect(unkept.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 8_000))).toEqual({
        ok: true,
        changed: true,
      });
      // After: recovery restored the session, then the editor refused its project; the session is given back.
      const refused = await page({ a: 1_000 }, { take: 'refuses' });
      await refused.offer.look();
      await refused.offer.restore('a');
      expect(refused.offer.read().sessions[0]?.message).toBe(OFFER_WORDS.notTaken);
      expect(refused.store.getState().gesture).toBeNull();
      expect(refused.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 8_000))).toEqual({
        ok: true,
        changed: true,
      });
      refused.run(AUTOSAVE_DELAY);
      await refused.autosave.stop();
      expect(await refused.stored('tab')).toBe(8_000);
    },
  );

  it('a take that fails holds the editor again while the session is given back: an edit then is refused', async () => {
    const tries: ReturnType<ReturnType<typeof createStore>['dispatch']>[] = [];
    let editor: ReturnType<typeof createStore> | null = null;
    const p = await page({ a: 1_000 }, {
      take: () => {
        // An edit tried once the take has failed, while recovery gives the tab its session back.
        queueMicrotask(() => {
          if (editor !== null) tries.push(editor.dispatch(setSceneSetting('clock', 'holdAtEndMs', 8_000)));
        });
        return { ok: false };
      },
    });
    editor = p.store;
    await p.offer.look();
    await p.offer.restore('a');
    expect(tries).toEqual([{ ok: false, refusal: { why: 'gesture-open' } }]);
    expect(holdOf(p.store.getState().project)).toBe(4_000);
    expect(p.store.getState().gesture).toBeNull();
    expect([...p.locks.held]).toEqual([lockName('tab')]);
  });

  it(
    'a change held elsewhere refuses the Restore in its words: nothing is restored or let go, and the change goes on',
    async () => {
      const p = await page({ a: 1_000 });
      await p.offer.look();
      const begun = p.store.begin('Move point');
      if (!begun.ok) throw new Error('not begun');
      await p.offer.restore('a');
      expect(p.restoreAsked()).toBe(false);
      expect(p.offer.read()).toMatchObject({ busy: null, focus: { session: 'a' } });
      expect(p.offer.read().sessions).toEqual([
        { id: 'a', savedAt: 1000, restorable: true, message: OFFER_WORDS.held },
      ]);
      expect(OFFER_WORDS.held).toBe(
        'This saved session was not restored. Another change is in progress. Finish it, then try again.',
      );
      expect(p.said.at(-1)).toEqual(told(OFFER_WORDS.held, true));
      expect(holdOf(p.store.getState().project)).toBe(4_000);
      expect([...p.locks.held]).toEqual([lockName('tab')]);
      expect(begun.gesture.apply(setSceneSetting('clock', 'holdAtEndMs', 5_000))).toEqual({ ok: true, changed: true });
      expect(begun.gesture.commit()).toEqual({ ok: true, changed: true });
      expect(holdOf(p.store.getState().project)).toBe(5_000);
    },
  );

  it(
    'an Open while Restore runs ends the hold, so the Restore restores nothing: the file opened stays, ' +
      'the session is kept and given back',
    async () => {
      const p = await page({ a: 1_000 }, { slowRestore: true });
      await p.offer.look();
      const restoring = p.offer.restore('a');
      await vi.waitFor(() => { expect(p.restoreAsked()).toBe(true); });
      const opener = createOpener({
        store: p.store,
        announce: () => undefined,
        player: p.player,
        decode: decodeHeader,
        openProject: () => Promise.resolve({ ok: true, project: projectOf(3_000) }),
        confirmReplace: () => Promise.resolve(true),
      });
      const file = { name: 'walk.zip', size: 4, arrayBuffer: () => Promise.resolve(new ArrayBuffer(4)) };
      expect(await opener.openFile(file)).toEqual({ kind: 'opened' });
      p.release();
      await restoring;
      expect(holdOf(p.store.getState().project)).toBe(3_000);
      expect(p.offer.restored()).toBe(0);
      expect(p.offer.read().sessions).toEqual([
        { id: 'a', savedAt: 1000, restorable: true, message: OFFER_WORDS.openedMeanwhile },
      ]);
      expect(p.said.at(-1)).toEqual(told(OFFER_WORDS.openedMeanwhile, true));
      expect([...p.locks.held]).toEqual([lockName('tab')]);
      expect(p.store.getState().gesture).toBeNull();
      await p.autosave.stop();
      expect(await p.stored('a')).toBe(1_000);
    },
  );
});

describe('the recovery offer: Keep for later and Discard (points 7 to 11)', () => {
  it('Keep for later takes the row out, changes nothing in storage, and names where focus goes', async () => {
    const { offer, ids, said, stored } = await page({ a: 1_000, b: 2_000 });
    await offer.look();
    offer.keep('a');
    expect(ids()).toEqual(['b']);
    expect(offer.read().focus).toEqual({ session: 'b' });
    expect(said.at(-1)).toEqual(told(OFFER_WORDS.kept));
    offer.keep('b');
    expect(offer.read().focus).toEqual({ session: null });
    expect(await stored('a')).toBe(1_000);
    expect(await stored('b')).toBe(2_000);
  });

  it('Discard asks first: cancelled changes nothing; confirmed deletes the session and says so', async () => {
    const { offer, ids, said, database } = await page({ a: 1_000, b: 2_000 });
    await offer.look();
    await offer.answerDiscard(true);
    offer.askDiscard('b');
    expect(offer.read().asking).toBe('b');
    await offer.answerDiscard(false);
    expect(offer.read().asking).toBeNull();
    expect(said.at(-1)).toEqual(told(OFFER_WORDS.discardCancelled));
    expect(await database.keys(STORES.sessions)).toEqual(['a', 'b']);
    offer.askDiscard('b');
    const discarding = offer.answerDiscard(true);
    expect(offer.read()).toMatchObject({ asking: null, busy: { id: 'b', doing: 'discarding' } });
    await discarding;
    expect(await database.keys(STORES.sessions)).toEqual(['a']);
    expect(ids()).toEqual(['a']);
    expect(offer.read()).toMatchObject({ busy: null, focus: { session: 'a' } });
    expect(said.at(-1)).toEqual(told(OFFER_WORDS.discarded));
  });

  it(
    'a Discard the browser refuses is said in words that say what next; the session stays, still offered',
    async () => {
      const { offer, state, said, database } = await page({ a: 1_000 });
      await offer.look();
      state.deletes = true;
      offer.askDiscard('a');
      await expect(offer.answerDiscard(true)).resolves.toBeUndefined();
      expect(offer.read().sessions).toEqual([
        { id: 'a', savedAt: 1000, restorable: true, message: OFFER_WORDS.discardFailed },
      ]);
      expect(offer.read()).toMatchObject({ busy: null, focus: { session: 'a' } });
      expect(OFFER_WORDS.discardFailed).toMatch(/Try again, or reload the page\.$/);
      expect(said.at(-1)).toEqual(told(OFFER_WORDS.discardFailed, true));
      expect(await database.keys(STORES.sessions)).toEqual(['a']);
    },
  );

  it('a listener that throws, and a queue that throws, stop nothing', async () => {
    const { offer, ids } = await page({ a: 1_000, b: 2_000 });
    let heard = 0;
    offer.subscribe(() => {
      throw new Error('a listener of the page broke');
    });
    const stop = offer.subscribe(() => {
      heard += 1;
    });
    await offer.look();
    offer.keep('a');
    expect(heard).toBe(2);
    stop();
    offer.keep('b');
    expect(heard).toBe(2);
    expect(ids()).toEqual([]);
  });
});

describe(
  'a restored project counts as changed (CORE-09.A7, sub-chat 267: the owner’s “Restored counts as changed”)',
  () => {
    /** What was asked of the page's question, and an opener over this tab's store whose file holds a hold of 3,000. */
    function openerOf(p: Awaited<ReturnType<typeof page>>, answer: boolean) {
      const asked: string[] = [];
      const opener = createOpener({
        store: p.store,
        announce: () => undefined,
        player: p.player,
        decode: decodeHeader,
        openProject: () => Promise.resolve({ ok: true, project: projectOf(3_000) }),
        confirmReplace: (name) => {
          asked.push(name);
          return Promise.resolve(answer);
        },
      });
      const file = { name: 'walk.zip', size: 4, arrayBuffer: () => Promise.resolve(new ArrayBuffer(4)) };
      return { asked, open: () => opener.openFile(file) };
    }
    const timed = (p: Awaited<ReturnType<typeof page>>) =>
      [...p.due.values()].filter((call) => call.ms === AUTOSAVE_DELAY).length;

    it(
      'Restore: the store and autosave read changed, there is no step to undo, and nothing is written twice or lost',
      async () => {
        const p = await page({ a: 1_000 });
        await p.offer.look();
        p.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
        expect(p.store.getState().undo).not.toBeNull();
        await p.offer.restore('a');
        expect(holdOf(p.store.getState().project)).toBe(1_000);
        expect(p.store.changed()).toBe(true);
        expect(p.autosave.read().changed).toBe(true);
        // A restore is not a step: the step before it went with the tab's own project, as at any Open.
        expect(p.store.getState().undo).toBeNull();
        expect(p.store.undo().ok).toBe(false);
        expect(p.store.changed()).toBe(true);
        expect(p.autosave.read().changed).toBe(true);
        // The restored session's record holds the project already: no write is timed for it.
        expect(timed(p)).toBe(0);
        await p.autosave.stop();
        expect(await p.stored('a')).toBe(1_000);
        expect(await p.stored('tab')).toBe(7_000);
      },
    );

    it(
      'Restore then a save to file: `saved()` clears autosave’s mark as before, and the next step sets it again',
      async () => {
        const p = await page({ a: 1_000 });
        await p.offer.look();
        await p.offer.restore('a');
        expect(p.autosave.read().changed).toBe(true);
        p.autosave.saved();
        expect(p.autosave.read().changed).toBe(false);
        p.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 1_500));
        expect(p.autosave.read().changed).toBe(true);
      },
    );

    it(
      'Restore then Open answered “Cancel”: the question is asked, and the restored route stays, still changed',
      async () => {
        const p = await page({ a: 1_000 });
        await p.offer.look();
        await p.offer.restore('a');
        const { asked, open } = openerOf(p, false);
        expect(await open()).toEqual({ kind: 'cancelled' });
        expect(asked).toEqual(['walk.zip']);
        expect(holdOf(p.store.getState().project)).toBe(1_000);
        expect(p.store.changed()).toBe(true);
        expect(p.autosave.read().changed).toBe(true);
        await p.autosave.stop();
        expect(await p.stored('a')).toBe(1_000);
      },
    );

    it(
      'Restore then Open answered yes: replaced, unchanged in the store and in autosave, ' +
        'and the record restored is not written over',
      async () => {
        const p = await page({ a: 1_000 });
        await p.offer.look();
        await p.offer.restore('a');
        const { asked, open } = openerOf(p, true);
        expect(await open()).toEqual({ kind: 'opened' });
        expect(asked).toEqual(['walk.zip']);
        expect(holdOf(p.store.getState().project)).toBe(3_000);
        expect(p.store.changed()).toBe(false);
        expect(p.autosave.read().changed).toBe(false);
        expect(timed(p)).toBe(0);
        await p.autosave.stop();
        expect(await p.stored('a')).toBe(1_000);
      },
    );

    it(
      'a restore that fails half-way (the store refuses the project) leaves the store and autosave unchanged',
      async () => {
        const p = await page({ a: 1_000 }, { take: 'store-refuses' });
        await p.offer.look();
        await p.offer.restore('a');
        expect(p.offer.read().sessions).toEqual([
          { id: 'a', savedAt: 1000, restorable: false, message: OFFER_WORDS.notTaken },
        ]);
        expect(holdOf(p.store.getState().project)).toBe(4_000);
        expect(p.store.changed()).toBe(false);
        expect(p.autosave.read().changed).toBe(false);
        expect([...p.locks.held]).toEqual([lockName('tab')]);
      },
    );
  },
);
