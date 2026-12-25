// FEAT-06 stage 1: the camera's view at a moment. v3's camera tests (v3/tests/cameraDomain.test.js) pin a view that
// depends on the last frame, the frame rate and the wall clock (DEF-07, TST-09.1, UI-06.11, UI-06.13); here each of
// those pins stands inverted: one instant, one view. Through the module alone, with a stand-in for the composer's
// inputs made from the core's own lead, since a feature's tests may reach neither the lead's module nor the player.
import { describe, expect, test } from 'vitest';
import type { AddedSceneInput, TravellerRef } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { settingsOn } from '../../../core/model/added';
import { newLine, newPoint, newRoute, type Route } from '../../../core/model/scene';
import { check } from '../../../core/schema/check';
import { defaultsOf, holdsValues, type Values } from '../../../core/schema/field';
import { leadAt, routeTimeline } from '../../../core/timing/timeline';
import { CAMERA } from './camera';

type Settings = Values<(typeof CAMERA)['settings']['of']>;
function keptOnAPoint() {
  if (CAMERA.pointSettings === undefined) throw new Error('what the camera keeps on a stop');
  return CAMERA.pointSettings;
}
const ON_A_POINT = keptOnAPoint();
type StopSettings = Values<(typeof ON_A_POINT)['of']>;
type Input = AddedSceneInput<(typeof CAMERA)['settings']['of'], (typeof ON_A_POINT)['of']>;

/** How long the smoothing looks back, as the module says it (the plan's §5). */
const WINDOW_MS = 600;
const WHOLE = { centre: { x: 0.5, y: 0.5 }, zoom: 1 };

interface Stop {
  readonly at: ImagePoint;
  readonly pauseMs?: number;
  readonly kind?: 'stop' | 'bend';
  /** What the camera keeps there: with none, nothing is set. */
  readonly camera?: Partial<StopSettings>;
}

/** Frozen through, as the editor's store holds a route, so what is kept of it is under test as well. */
function frozen<T>(value: T): T {
  if (typeof value === 'object' && value !== null) Object.values(Object.freeze(value)).forEach(frozen);
  return value;
}

/**
 * A route through `stops`, each joined to the one before it, or to the one `from` names; 0.2 widths a second unless
 * `timed` says otherwise. `joins` adds lines after those, each from one stop to another, by their places in the list.
 */
function routeOf(
  stops: readonly (Stop & { readonly from?: number })[],
  timed: Partial<Route['settings']['lead']> = {},
  joins: readonly (readonly [number, number])[] = [],
): Route {
  let n = 0;
  const id = () => `id${++n}`;
  const points = stops.map(({ at, pauseMs = 0, kind = 'stop', camera }) => ({
    ...newPoint(id, { ...at, kind }),
    pauseMs,
    ...(camera === undefined ? {} : { features: { camera: { zoom: null, transition: 'gradual', ...camera } } }),
  }));
  const idOf = (index: number) => points[index]?.id ?? '';
  const lines = [
    ...points.slice(1).map((point, i) => newLine(id, idOf(stops[i + 1]?.from ?? i), point.id)),
    ...joins.map(([from, to]) => newLine(id, idOf(from), idOf(to))),
  ];
  const plain = newRoute(id);
  const lead = { ...plain.settings.lead, timing: 'speed' as const, speed: 0.2, ...timed };
  return frozen({ ...plain, points, lines, leadStart: points[0]?.id ?? null, settings: { ...plain.settings, lead } });
}

const timelineOf = (route: Route, aspect = 1) => routeTimeline(route, aspect);

/** What the composer hands the camera: the lead's place at any time, for a traveller the camera names and no other. */
function inputOf(routes: readonly Route[], settings: Settings, timeMs = 0, lessMotion = false, aspect = 1): Input {
  const owner = (ref: TravellerRef) => {
    const named = CAMERA.refersTo(settings).some((r) => r.routeId === ref.routeId && r.featureId === ref.featureId);
    return ref.featureId === 'lead' && named ? routes.find((route) => route.id === ref.routeId) : undefined;
  };
  const placeOf = (route: Route, ms: number) => leadAt(timelineOf(route, aspect), ms).main?.at ?? null;
  return {
    settings,
    aspect,
    seed: 1,
    scale: 1,
    timeMs,
    lessMotion,
    contentEndMs: 0,
    travellerAt: (ref, ms) => {
      const route = owner(ref);
      return route === undefined ? null : placeOf(route, ms);
    },
    followed: (ref) => {
      const route = owner(ref);
      if (route === undefined || placeOf(route, 0) === null) return null;
      const timeline = timelineOf(route, aspect);
      const point = (id: string) => {
        const held = route.points.find((one) => one.id === id);
        const settings = settingsOn(held, 'camera', ON_A_POINT);
        if (!holdsValues(ON_A_POINT.of, settings)) throw new Error('settings the camera declares');
        return settings;
      };
      return { route: { shape: route, timeline }, point, endMs: timeline.endMs };
    },
  };
}

function viewOf(input: Input) {
  const result = CAMERA.evaluate(input);
  const view = result.ok ? CAMERA.view?.(result.value) : undefined;
  if (view === undefined) throw new Error('a view');
  return view;
}

const LEVEL = routeOf([{ at: { x: 0.2, y: 0.5 } }, { at: { x: 0.8, y: 0.5 } }]);
/** Up, along with a pause at the corner, and down again: a view that moves, rests and turns. */
const TURNS = routeOf([
  { at: { x: 0.2, y: 0.8 } },
  { at: { x: 0.4, y: 0.2 }, pauseMs: 1500 },
  { at: { x: 0.8, y: 0.6 } },
]);
const following = (route: Route, zoom = 4): Settings => ({ routeId: route.id, zoom, movement: true });
const viewAt = (route: Route, timeMs: number, zoom = 4) => viewOf(inputOf([route], following(route, zoom), timeMs));
/** A fork whose first way is short and second long, meeting again at the stop third in the list, then going on. */
const REJOINED = routeOf(
  [
    { at: { x: 0.2, y: 0.5 } },
    { at: { x: 0.4, y: 0.5 } },
    { at: { x: 0.5, y: 0.5 } },
    { at: { x: 0.8, y: 0.5 } },
    { at: { x: 0.4, y: 0.1 }, from: 1 },
  ],
  {},
  [[4, 2]],
);
const placeAt = (route: Route, ms: number, aspect = 1) => {
  const place = leadAt(timelineOf(route, aspect), ms).main?.at;
  if (place === undefined) throw new Error('a lead');
  return place;
};
const arrivalOf = (route: Route, index: number) => {
  const time = timelineOf(route).points.get(route.points[index]?.id ?? '');
  if (time === undefined) throw new Error('a point the lead reaches');
  return time;
};
const apart = (a: ImagePoint, b: ImagePoint) => Math.hypot(a.x - b.x, a.y - b.y);

describe('the settings', () => {
  test('a new camera follows nothing yet, and its zoom keeps v3’s range, 1 to 16 times', () => {
    expect(defaultsOf(CAMERA.settings.of)).toEqual({ routeId: '', zoom: 2, movement: true });
    const zoomed = (zoom: unknown) => check(CAMERA.settings, { routeId: 'r', zoom, movement: true }, 'camera').ok;
    expect([1, 1.5, 16].map(zoomed)).toEqual([true, true, true]);
    // v3 loaded up to 64 (v3/tests/rangeConstants.test.js:843); v4 opens only what its control can show.
    expect([0.99, 16.01, 64, '2'].map(zoomed)).toEqual([false, false, false, false]);
  });

  test('it names the lead it follows, so a removal can name the camera first; with no route, nothing', () => {
    const lead = [{ routeId: 'r1', featureId: 'lead' }];
    expect(CAMERA.refersTo({ routeId: 'r1', zoom: 1, movement: false })).toEqual(lead);
    expect(CAMERA.refersTo({ routeId: '', zoom: 4, movement: true })).toEqual([]);
  });
});

describe('what it keeps on a stop', () => {
  test('nothing set at first, and a zoom in the camera’s own range, 1 to 16 times', () => {
    expect(defaultsOf(ON_A_POINT.of)).toEqual({ zoom: null, transition: 'gradual' });
    const kept = (zoom: unknown, transition: unknown = 'quick') => check(ON_A_POINT, { zoom, transition }, 'camera').ok;
    expect([null, 1, 7.5, 16].map((zoom) => kept(zoom))).toEqual([true, true, true, true]);
    expect([0.99, 64, '2'].map((zoom) => kept(zoom))).toEqual([false, false, false]);
    expect(kept(2, 'immediate')).toBe(false); // v3's name for Quick
  });
});

/** Out from a close start to the whole picture, resting there, and in again quickly at the last stop. */
const ZOOMED = routeOf([
  { at: { x: 0.2, y: 0.8 }, camera: { zoom: 8 } },
  { at: { x: 0.5, y: 0.3 }, pauseMs: 1500, camera: { zoom: 1 } },
  { at: { x: 0.6, y: 0.4 }, kind: 'bend' },
  { at: { x: 0.8, y: 0.6 }, camera: { zoom: 16, transition: 'quick' } },
]);

describe('zoom at the stops', () => {
  test('each stop’s zoom is reached there, over the camera’s own, which holds where a stop sets none', () => {
    const { arriveMs, departMs } = arrivalOf(ZOOMED, 1);
    expect(viewAt(ZOOMED, 0).zoom).toBe(8);
    expect(viewAt(ZOOMED, arriveMs)).toEqual(WHOLE);
    expect(viewAt(ZOOMED, departMs)).toEqual(WHOLE);
    expect(viewAt(ZOOMED, 60_000)).toEqual({ centre: { x: 0.8, y: 0.6 }, zoom: 16 });
    const one = routeOf([{ at: { x: 0.2, y: 0.5 } }, { at: { x: 0.8, y: 0.5 }, camera: { zoom: 8 } }]);
    expect(viewAt(one, 0, 3).zoom).toBe(3);
    expect(viewAt(one, 60_000, 3).zoom).toBe(8);
  });

  test('a stop made a bend keeps its zoom and shows none of it', () => {
    const bent = routeOf([
      { at: { x: 0.2, y: 0.5 }, camera: { zoom: 4 } },
      { at: { x: 0.5, y: 0.5 }, kind: 'bend', camera: { zoom: 16 } },
      { at: { x: 0.8, y: 0.5 }, camera: { zoom: 4 } },
    ]);
    const { arriveMs } = arrivalOf(bent, 1);
    expect([0, arriveMs, arriveMs + 700, 60_000].map((ms) => viewAt(bent, ms).zoom)).toEqual([4, 4, 4, 4]);
  });

  test('a stop’s zoom moves a camera whose own is 1', () => {
    expect(viewAt(ZOOMED, 0, 1).zoom).toBe(8);
    expect(viewAt(ZOOMED, 60_000, 1).zoom).toBe(16);
  });

  test('DEF-05, inverted: at a fork it heads for the main head’s own next stop, never the other branch’s', () => {
    const forked = routeOf([
      { at: { x: 0.2, y: 0.5 }, camera: { zoom: 4 } },
      { at: { x: 0.5, y: 0.5 }, camera: { zoom: 4 } },
      { at: { x: 0.9, y: 0.4 }, camera: { zoom: 2 } },
      { at: { x: 0.6, y: 0.1 }, from: 1, camera: { zoom: 16 } },
    ]);
    const { departMs } = arrivalOf(forked, 1);
    const { arriveMs } = arrivalOf(forked, 2);
    let before = 4;
    for (let ms = departMs; ms <= arriveMs; ms += 20) {
      const { zoom } = viewAt(forked, ms);
      expect(zoom).toBeLessThanOrEqual(before);
      before = zoom;
    }
    expect(viewAt(forked, 60_000).zoom).toBe(2);
  });

  test('the lead stays in view while the zoom changes under it', () => {
    const { endMs } = timelineOf(ZOOMED);
    for (let ms = 0; ms < endMs + 2000; ms += 10) {
      const { centre, zoom } = viewAt(ZOOMED, ms);
      const lead = placeAt(ZOOMED, ms);
      // At 1 the whole picture shows, the lead in it wherever it is.
      if (zoom > 1) expect(Math.max(Math.abs(centre.x - lead.x), Math.abs(centre.y - lead.y))).toBeLessThan(0.5 / zoom);
    }
  });
});

describe('the view, following a lead', () => {
  test('at the zoom set, centred on the lead’s place averaged over the last 600 ms', () => {
    const timeMs = 1500;
    const view = viewAt(LEVEL, timeMs, 4);
    expect(view.zoom).toBe(4);
    // Worked out apart from the module, far more finely: the integral of the lead's place over the window.
    const fine = Array.from({ length: 6000 }, (_, i) => placeAt(LEVEL, timeMs - ((i + 0.5) * WINDOW_MS) / 6000));
    expect(view.centre.x).toBeCloseTo(fine.reduce((sum, at) => sum + at.x, 0) / fine.length, 3);
    expect(view.centre.y).toBeCloseTo(0.5, 6);
    expect(view.centre.x).toBeLessThan(placeAt(LEVEL, timeMs).x);
    expect(view.centre.x).toBeGreaterThan(placeAt(LEVEL, timeMs - WINDOW_MS).x);
  });

  test('before the lead sets off, and once it has rested for the window, exactly on the lead', () => {
    const late = routeOf([{ at: { x: 0.2, y: 0.3 } }, { at: { x: 0.8, y: 0.7 } }], { startsAtMs: 2000 });
    expect(viewAt(late, 0).centre).toEqual({ x: 0.2, y: 0.3 });
    expect(viewAt(late, 2000).centre).toEqual({ x: 0.2, y: 0.3 });
    const { arriveMs, departMs } = arrivalOf(TURNS, 1);
    expect(viewAt(TURNS, arriveMs).centre).not.toEqual({ x: 0.4, y: 0.2 });
    expect(viewAt(TURNS, arriveMs + WINDOW_MS + 1).centre).toEqual({ x: 0.4, y: 0.2 });
    expect(viewAt(TURNS, departMs).centre).toEqual({ x: 0.4, y: 0.2 });
  });

  test('it never jumps: in a 60th of a second it moves no further than the lead can', () => {
    const { endMs } = timelineOf(TURNS);
    const frame = 1000 / 60;
    const furthest = (at: (ms: number) => ImagePoint) => {
      let most = 0;
      for (let ms = 0; ms < endMs + 1000; ms += frame) most = Math.max(most, apart(at(ms), at(ms + frame)));
      return most;
    };
    const lead = furthest((ms) => placeAt(TURNS, ms));
    const camera = furthest((ms) => viewAt(TURNS, ms).centre);
    expect(camera).toBeGreaterThan(0);
    expect(camera).toBeLessThanOrEqual(lead + 1e-9);
  });

  // The review's blocker: the mean trails a steady lead by 300 ms of its travel, while half the view is only 0.5/zoom.
  test('the lead stays in view, at the closest zoom and the fastest speed the settings allow, across and up', () => {
    const wide = 0.5625;
    for (const zoom of [1.01, 2, 5, 9, 16]) {
      for (const speed of [0.001, 0.2, 0.9, 4]) {
        for (const to of [{ x: 0.95, y: 0.05 }, { x: 0.05, y: 0.95 }, { x: 0.95, y: 0.95 }]) {
          const route = routeOf([{ at: { x: 0.05, y: 0.05 } }, { at: to }], { speed });
          const { endMs } = timelineOf(route, wide);
          for (let step = 0; step <= 100; step += 1) {
            const timeMs = ((endMs + 700) * step) / 100;
            const { centre } = viewOf(inputOf([route], following(route, zoom), timeMs, false, wide));
            const lead = placeAt(route, timeMs, wide);
            const off = Math.max(Math.abs(centre.x - lead.x), Math.abs(centre.y - lead.y));
            expect(off, `zoom ${zoom}, speed ${speed}, ${timeMs} ms`).toBeLessThan(0.5 / zoom);
          }
        }
      }
    }
  });

  test('a very fast leg is crossed smoothly, not in steps: 0.15 widths at speed 4', () => {
    const fast = routeOf([{ at: { x: 0.4, y: 0.5 } }, { at: { x: 0.55, y: 0.5 } }], { speed: 4 });
    const frame = 1000 / 60;
    for (let ms = 0; ms < timelineOf(fast).endMs + WINDOW_MS; ms += 5) {
      const moved = apart(viewAt(fast, ms, 1.5).centre, viewAt(fast, ms + frame, 1.5).centre);
      expect(moved).toBeLessThan(0.005);
    }
  });

  test('where ways rejoin, it stays with the main head: through its wait there, and on from it', () => {
    const { arriveMs, departMs } = arrivalOf(REJOINED, 2);
    const main = timelineOf(REJOINED).lines.find((line) => line.to === REJOINED.points[2]?.id);
    // The main head is at the join long before the other way's, whose arrival is the point's.
    expect(main?.arriveMs).toBeLessThan(arriveMs - 2 * WINDOW_MS);
    expect(viewAt(REJOINED, (main?.arriveMs ?? 0) + WINDOW_MS + 1).centre).toEqual({ x: 0.5, y: 0.5 });
    expect(viewAt(REJOINED, departMs).centre).toEqual({ x: 0.5, y: 0.5 });
    expect(viewAt(REJOINED, departMs + WINDOW_MS).centre.x).toBeGreaterThan(0.5);
    expect(viewAt(REJOINED, 60_000).centre).toEqual({ x: 0.8, y: 0.5 });
  });

  test('where the lead forks, it follows the main head, on the branch first in the lines’ order', () => {
    const forked = routeOf([
      { at: { x: 0.5, y: 0.9 } },
      { at: { x: 0.5, y: 0.5 } },
      { at: { x: 0.2, y: 0.2 } },
      { at: { x: 0.8, y: 0.2 }, from: 1 },
    ]);
    expect(viewAt(forked, 60_000).centre).toEqual({ x: 0.2, y: 0.2 });
  });
});

describe('DEF-07, TST-09.1, UI-06.11, UI-06.13, inverted: one instant, one view', () => {
  const { endMs } = timelineOf(TURNS);
  const instants = [0, 700, endMs / 2, endMs - 40, endMs + 300];

  test('with zooms at the stops too: any order, or edited between, draws each moment alike', () => {
    const times = Array.from({ length: 40 }, (_, i) => i * 250);
    const forwards = times.map((ms) => viewAt(ZOOMED, ms));
    expect([...times].reverse().map((ms) => viewAt(ZOOMED, ms)).reverse()).toEqual(forwards);
    // The camera's own zoom is edited and put back, on the same route: what is kept for one is not used for the other.
    const plain = routeOf([{ at: { x: 0.2, y: 0.5 } }, { at: { x: 0.8, y: 0.5 }, camera: { zoom: 8 } }]);
    expect([3, 5, 3].map((zoom) => viewAt(plain, 0, zoom).zoom)).toEqual([3, 5, 3]);
  });

  test('whatever was drawn before it: after a far seek, a near one, a seek to 1×, or nothing', () => {
    const alone = instants.map((ms) => viewAt(TURNS, ms));
    const priors = [
      () => viewAt(TURNS, 0),
      () => viewAt(TURNS, endMs),
      () => viewAt(TURNS, 900, 1),
      () => viewAt(LEVEL, 1200, 16),
      // UI-06.11's canvas refit: the same moment drawn first at another size, then on another shape of picture.
      () => viewOf({ ...inputOf([TURNS], following(TURNS), 700), scale: 0.25 }),
      () => viewOf(inputOf([TURNS], following(TURNS), 700, false, 0.5625)),
    ];
    for (const prior of priors) {
      expect(instants.map((ms) => (prior(), viewAt(TURNS, ms)))).toEqual(alone);
    }
  });

  test('played at 25 or 50 frames a second, or exported at 30, as a seek shows it', () => {
    for (const rate of [25, 30, 50]) {
      const { settings, ...input } = inputOf([TURNS], following(TURNS));
      let playedTo = 0;
      for (const ms of instants) {
        for (; playedTo < ms; playedTo += 1000 / rate) viewOf({ ...input, settings, timeMs: playedTo });
        expect(viewOf({ ...input, settings, timeMs: ms })).toEqual(viewAt(TURNS, ms));
      }
    }
  });
});

describe('the whole picture', () => {
  test('at 1×, v3’s flat view: the zoom that shows everything has nowhere to move', () => {
    expect([0, 1000, 2000].map((ms) => viewAt(LEVEL, ms, 1))).toEqual([WHOLE, WHOLE, WHOLE]);
  });

  test('with no route chosen, one no longer there, or one with no points: never a report', () => {
    const empty = newRoute(() => 'empty');
    expect(viewOf(inputOf([LEVEL], { routeId: '', zoom: 4, movement: true }, 1000))).toEqual(WHOLE);
    expect(viewOf(inputOf([LEVEL], { routeId: 'gone', zoom: 4, movement: true }, 1000))).toEqual(WHOLE);
    expect(viewOf(inputOf([empty], following(empty), 1000))).toEqual(WHOLE);
  });

  test('with camera movement off, v3’s flat video, its zoom kept: the owner’s R8', () => {
    const off = { ...following(LEVEL), movement: false };
    expect([0, 1000, 2000].map((ms) => viewOf(inputOf([LEVEL], off, ms)))).toEqual([WHOLE, WHOLE, WHOLE]);
    expect(CAMERA.end(inputOf([LEVEL], off))).toBeNull();
    // The route is named all the same, so a removal still asks.
    expect(CAMERA.refersTo(off)).toEqual([{ routeId: LEVEL.id, featureId: 'lead' }]);
  });

  test('for a viewer who asked for less motion, at every moment', () => {
    const at = (ms: number) => viewOf(inputOf([LEVEL], following(LEVEL), ms, true));
    expect([0, 1000, 2000].map(at)).toEqual([WHOLE, WHOLE, WHOLE]);
  });
});

describe('when it has settled', () => {
  const endOf = (route: Route, settings = following(route)) => CAMERA.end(inputOf([route], settings));

  test('600 ms after the lead’s last arrival, when the view rests on it: Hold at end shows it settled', () => {
    const { arriveMs } = arrivalOf(LEVEL, 1);
    expect(endOf(LEVEL)).toEqual({ endsAtMs: arriveMs + WINDOW_MS });
    expect(viewAt(LEVEL, arriveMs + WINDOW_MS).centre).toEqual({ x: 0.8, y: 0.5 });
  });

  test('a last pause as long as the window already holds the settling, so the scene grows no longer', () => {
    const paused = routeOf([{ at: { x: 0.2, y: 0.5 } }, { at: { x: 0.8, y: 0.5 }, pauseMs: 2000 }]);
    expect(endOf(paused)).toEqual({ endsAtMs: timelineOf(paused).endMs });
  });

  test('where the main head’s branch ends early, the scene waits for the lead and no longer', () => {
    const forked = routeOf([
      { at: { x: 0.5, y: 0.6 } },
      { at: { x: 0.5, y: 0.5 } },
      { at: { x: 0.45, y: 0.45 } },
      { at: { x: 0.9, y: 0.1 }, from: 1 },
    ]);
    expect(endOf(forked)).toEqual({ endsAtMs: timelineOf(forked).endMs });
  });

  test('where it ends at a join, the settling counts from the main head’s own arrival, not the last way’s in', () => {
    const joined = routeOf(
      [
        { at: { x: 0.2, y: 0.5 } },
        { at: { x: 0.5, y: 0.5 }, pauseMs: 300 },
        { at: { x: 0.4, y: 0.1 }, from: 0 },
      ],
      {},
      [[2, 1]],
    );
    const { endMs } = timelineOf(joined);
    expect(arrivalOf(joined, 1).arriveMs).toBeGreaterThan((timelineOf(joined).lines[0]?.arriveMs ?? 0) + WINDOW_MS);
    expect(endOf(joined)).toEqual({ endsAtMs: endMs });
    expect(viewAt(joined, endMs).centre).toEqual({ x: 0.5, y: 0.5 });
  });

  test('a last zoom it cannot reach in time is waited for, so Hold at end shows it', () => {
    const late = routeOf([{ at: { x: 0.4, y: 0.5 } }, { at: { x: 0.5, y: 0.5 }, camera: { zoom: 16 } }]);
    const { arriveMs } = arrivalOf(late, 1); // half a second, for four doublings
    const settled = endOf(late, following(late, 1));
    if (settled === null || !('endsAtMs' in settled)) throw new Error('a time it settles');
    const { endsAtMs } = settled;
    expect(endsAtMs).toBeGreaterThan(arriveMs + 1000);
    expect(viewAt(late, endsAtMs - 20, 1).zoom).toBeLessThan(16);
    expect(viewAt(late, endsAtMs + 1e-6, 1)).toEqual({ centre: { x: 0.5, y: 0.5 }, zoom: 16 });
  });

  test('no time of its own when the view never moves: 1×, nothing to follow, or a lead with nowhere to go', () => {
    const still = routeOf([{ at: { x: 0.3, y: 0.3 } }]);
    expect(viewAt(still, 1000).centre).toEqual({ x: 0.3, y: 0.3 });
    expect(endOf(still)).toBeNull();
    expect(endOf(LEVEL, following(LEVEL, 1))).toBeNull();
    expect(endOf(LEVEL, { routeId: '', zoom: 4, movement: true })).toBeNull();
    expect(endOf(LEVEL, { routeId: 'gone', zoom: 4, movement: true })).toBeNull();
  });
});
