// CORE-09 stage 3: the mount's wiring (pageRecovery.ts), proved without a page: one recovery, id and autosave handed to
// autosave, the offer and the saying, in that order, once a page, seen through the stand-in recovery's calls and the
// offer and autosave the page draws; the offer looking once; the page's count of restores; and the player's seek
// through the editor's transport. A stand-in recovery notes each
// call in turn. What the page draws and where focus goes is the page's journeys' to prove.
import { describe, expect, it, vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { RECOVERY_WORDS, type Recovery } from '../../adapters/storage/recovery';
import type { Announce } from '../kit/announce';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createTransport } from '../../player/transport/transport';
import { setSceneSetting } from '../store/command';
import { createStore } from '../store/store';
import { createEditorTransport } from '../transport/transport';
import { AUTOSAVE_DELAY, AUTOSAVE_WORDS } from './autosave';
import { OFFER_WORDS, takeInto } from './offerLogic';
import { pageOffer, pageRecovery, seekThrough, startPageRecovery } from './pageRecovery';

type Answer = Awaited<ReturnType<Recovery['write']>>;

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

/**
 * A page's parts over a stand-in recovery: `start` answers `started`; `offers` lists `offered` (the tab's own id
 * included, as recovery would not, so leaving it out is the offer's); each write waits for `land` and answers the next
 * of `answers`, ok once none is left. `calls` notes each call to recovery in turn.
 */
function parts({ started = { ok: true } }: { readonly started?: Answer } = {}) {
  const calls: string[] = [];
  const answers: (Answer | 'rejects')[] = [];
  const waiting: (() => void)[] = [];
  const recovery: Recovery = {
    start: (id) => {
      calls.push(`start ${id}`);
      return Promise.resolve(started);
    },
    write: async () => {
      calls.push('write');
      await new Promise<void>((resolve) => waiting.push(resolve));
      const answer = answers.shift() ?? { ok: true };
      if (answer === 'rejects') throw new Error('QuotaExceededError');
      return answer;
    },
    offers: () => {
      calls.push('offers');
      return Promise.resolve([
        { id: 'tab', savedAt: 3000, kind: 'restorable' as const },
        { id: 'a', savedAt: 1000, kind: 'restorable' as const },
      ]);
    },
    restore: (id) => {
      calls.push(`restore ${id}`);
      return Promise.resolve({ ok: true, project: projectOf(1_000) });
    },
    discard: () => Promise.resolve({ ok: true }),
    stop: () => {
      calls.push('stop');
      return Promise.resolve();
    },
  };
  const store = createStore({ project: projectOf(4_000), nextId: counter('new') });
  const due = new Map<number, { readonly call: () => void; readonly ms: number }>();
  let next = 0;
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
  /** Lets the oldest write waiting land. */
  const land = () => waiting.shift()?.();
  const announce = vi.fn<Announce>();
  const take = vi.fn(() => ({ ok: true }));
  const options = { store, recovery: Promise.resolve(recovery), id: 'tab', take, announce, now: () => 1, timer };
  return { calls, answers, store, run, land, waiting, announce, take, options };
}

const MUST_HEAR = ['assertive', { essential: true }];

describe('the page’s recovery, wired once (pageRecovery.ts)', () => {
  it(
    'once a page: made once however often App draws, one start and one listing on the one recovery; ' +
      'the page’s count of restores follows the offer',
    async () => {
      const page = parts();
      const make = vi.fn(() => startPageRecovery(page.options));
      expect(pageOffer.restored()).toBe(0);
      const first = pageRecovery(make);
      const second = pageRecovery(make);
      const third = pageRecovery(() => startPageRecovery(parts().options));
      expect(make).toHaveBeenCalledTimes(1);
      expect(second).toBe(first);
      expect(third).toBe(first);
      await vi.waitFor(() => { expect(first.offer.read().sessions).toHaveLength(1); });
      // One start, of the one id, and one listing, both on the one recovery: nothing started or looked for twice.
      expect(page.calls).toEqual(['start tab', 'offers']);
      expect(pageOffer.restored()).toBe(0);
      await first.offer.restore('a');
      expect(page.take).toHaveBeenCalledTimes(1);
      expect(pageOffer.restored()).toBe(1);
      expect(pageOffer.restored()).toBe(first.offer.restored());
      await first.autosave.stop();
    },
  );

  it(
    'autosave starts first, then the offer looks once, not awaited, and never lists the tab’s own session',
    async () => {
      const page = parts();
      const { offer } = startPageRecovery(page.options);
      // Not awaited: nothing is listed yet when it gives back.
      expect(offer.read().sessions).toEqual([]);
      await vi.waitFor(() => { expect(offer.read().sessions).toHaveLength(1); });
      // First means asked of the one recovery first: autosave's `then` on the one promise is registered before the
      // listing's `await`, so recovery hears `start` before `offers`.
      expect(page.calls).toEqual(['start tab', 'offers']);
      // The offer leaves out the id autosave started with: the two were handed the same one.
      expect(offer.read().sessions.map(({ id }) => id)).toEqual(['a']);
      expect(page.announce.mock.calls).toEqual([
        [OFFER_WORDS.found(1), 'polite', { essential: true, key: OFFER_WORDS.found(1) }],
      ]);
    },
  );

  it(
    'the offer’s Restore runs on the same autosave: a change it could not keep refuses the Restore; ' +
      'the problem is said, then the refusal, which repeats its words (item 7, open)',
    async () => {
      const page = parts();
      const { offer, autosave } = startPageRecovery(page.options);
      await vi.waitFor(() => { expect(offer.read().sessions).toHaveLength(1); });
      page.answers.push('rejects');
      page.store.dispatch(setSceneSetting('clock', 'holdAtEndMs', 7_000));
      page.run(AUTOSAVE_DELAY);
      await vi.waitFor(() => { expect(page.waiting).toHaveLength(1); });
      page.land();
      const refused = AUTOSAVE_WORDS.failed(AUTOSAVE_WORDS.writeRefused);
      await vi.waitFor(() => { expect(autosave.read().problem).toBe(refused); });
      await offer.restore('a');
      expect(page.take).not.toHaveBeenCalled();
      expect(page.calls).not.toContain('restore a');
      expect(offer.read().sessions[0]?.message).toBe(OFFER_WORDS.unkept(refused));
      // The problem said by the saying, then the Restore's refusal, which holds the problem's words again after its
      // own: what is pinned here is the behaviour today, not an answer to the handover's item 7.
      expect(page.announce.mock.calls.slice(1)).toEqual([
        [refused, ...MUST_HEAR],
        [OFFER_WORDS.unkept(refused), 'assertive', { essential: true, key: OFFER_WORDS.unkept(refused) }],
      ]);
      await autosave.stop();
    },
  );

  it(
    'a problem that arrives as autosave starts (the tab’s session refused) is said once, ' +
      'through the one autosave the page draws',
    async () => {
      const taken = parts({ started: { ok: false, message: RECOVERY_WORDS.sessionTaken } });
      const { autosave } = startPageRecovery(taken.options);
      const notKept = AUTOSAVE_WORDS.notKept(RECOVERY_WORDS.sessionTaken);
      await vi.waitFor(() => { expect(autosave.read().problem).toBe(notKept); });
      await vi.waitFor(() => { expect(taken.calls).toContain('offers'); });
      expect(taken.announce.mock.calls.filter(([words]) => words === notKept)).toEqual([[notKept, ...MUST_HEAR]]);
      await autosave.stop();
    },
  );
});

describe('the player sought through the editor’s transport (seekThrough)', () => {
  it(
    'a restored project leaves the transport at its end, paused, ' +
      'as the player’s own seek to its length does (TST-05.1)',
    () => {
      const playerOf = (store: ReturnType<typeof createStore>) =>
        createTransport({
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
      const store = createStore({ project: projectOf(4_000), nextId: counter('new') });
      const said = vi.fn();
      const transport = createEditorTransport({
        transport: playerOf(store),
        playback: () => store.playback(),
        announce: said,
        canPlay: () => true,
      });
      expect(takeInto({ store, player: seekThrough(transport) })(projectOf(1_500))).toEqual({ ok: true });
      expect(holdOf(store.getState().project)).toBe(1_500);
      const reference = createStore({ project: store.getState().project, nextId: counter('r') });
      const end = playerOf(reference);
      end.seek(end.length());
      expect(end.length()).toBeGreaterThan(0);
      expect(store.playback()).toEqual(reference.playback());
      expect(store.playback().playing).toBe(false);
      // The scrub says nothing, as the opener's seek says nothing.
      expect(said).not.toHaveBeenCalled();
    },
  );
});
