// CORE-12, stage 5a: the pause set on several stops as one command (`setStopPauses`): one undo step named as the stop
// fields' are, a plain field never emptied, a missing route or stop refused as the stop fields' are, and the route's
// pauses together held to 24 hours by the model's own rule after the command, so a breach changes nothing.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { setStopPauses } from './command';
import { createStore, type Store } from './store';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A store on one route of `count` stops, each at the default pause. */
function stopsOf(count: number): { store: Store; route: string; ids: string[] } {
  const nextId = counter('seed');
  const points = Array.from({ length: count }, (_, n) => newPoint(nextId, { x: n / count, y: 0.5, kind: 'stop' }));
  const route = { ...newRoute(nextId), points, leadStart: points[0]?.id ?? null };
  const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
  return {
    store: createStore({ project, nextId: counter('new') }),
    route: route.id,
    ids: points.map((each) => each.id),
  };
}

const pauses = (store: Store) => store.getState().project.scene.routes[0]?.points.map((point) => point.pauseMs);

describe('the pause on several stops (CORE-12 stage 5a)', () => {
  it('sets every selected stop as one undo step, named as the stop fields’ steps, the others kept', () => {
    const { store, route, ids } = stopsOf(3);
    const first = store.getState().project;
    const outer = [ids[0] ?? '', ids[2] ?? ''];
    expect(store.dispatch(setStopPauses(route, outer, 4_250))).toEqual({ ok: true, changed: true });
    expect(pauses(store)).toEqual([4_250, 1_500, 4_250]);
    expect(store.getState().undo).toBe('Change the selected stops');
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(store.getState().project).toBe(first);
  });

  it('names one stop’s step as one stop, and setting the value held makes no step', () => {
    const { store, route, ids } = stopsOf(2);
    store.dispatch(setStopPauses(route, [ids[1] ?? ''], 0));
    expect(pauses(store)).toEqual([1_500, 0]);
    expect(store.getState().undo).toBe('Change the stop');
    expect(store.dispatch(setStopPauses(route, [ids[1] ?? ''], 0))).toEqual({ ok: true, changed: false });
  });

  it('refuses a missing route or stop and an empty selection, as the stop fields do, changing nothing', () => {
    const { store, route, ids } = stopsOf(2);
    const before = store.getState();
    expect(store.dispatch(setStopPauses(route, [ids[0] ?? '', 'gone'], 2_000))).toEqual({
      ok: false,
      refusal: { why: 'missing', what: 'point gone' },
    });
    expect(store.dispatch(setStopPauses('nowhere', ids, 2_000))).toEqual({
      ok: false,
      refusal: { why: 'missing', what: 'route nowhere' },
    });
    expect(store.dispatch(setStopPauses(route, [], 2_000))).toEqual({
      ok: false,
      refusal: { why: 'missing', what: 'a selected stop' },
    });
    expect(store.getState()).toBe(before);
  });

  it('refuses one stop’s pause past 10 minutes by the declaration’s range, changing nothing', () => {
    const { store, route, ids } = stopsOf(2);
    const before = store.getState();
    expect(store.dispatch(setStopPauses(route, ids, LIMITS.pauseMs + 1))).toMatchObject({
      ok: false,
      refusal: {
        why: 'invalid',
        problems: [0, 1].map((n) => ({ path: `routes[0].points[${String(n)}].pauseMs`, rule: 'range' })),
      },
    });
    expect(store.getState()).toBe(before);
  });

  it('refuses pauses on several stops that together pass 24 hours (the model’s `total` rule), changing nothing', () => {
    // 151 stops at 10 minutes each is 25 h 10 min, past LIMITS.routePausesMs; each stop's own pause is in range.
    const { store, route, ids } = stopsOf(151);
    const before = store.getState();
    expect(store.dispatch(setStopPauses(route, ids, LIMITS.pauseMs))).toEqual({
      ok: false,
      refusal: {
        why: 'invalid',
        problems: [
          {
            path: 'routes[0].points',
            rule: 'total',
            expected: `stops’ pauses of at most ${String(LIMITS.routePausesMs)} milliseconds in all`,
            received: String(151 * LIMITS.pauseMs),
          },
        ],
      },
    });
    expect(store.getState()).toBe(before);
    expect(store.getState().undo).toBeNull();
  });
});
