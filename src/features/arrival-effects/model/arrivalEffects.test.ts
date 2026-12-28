// FEAT-10 stage 1: when a stop's effect starts and settles, whose settings it takes, and that nothing but the moment
// and the route decides it. v3's cases: v3/tests/sceneEnd.test.js:257–270 (which stops count) and :272 (the scene
// waits), v3/tests/goldenFrames.test.js:81–125 and :168 (no order of visits changes a frame). Settings are opened from
// JSON by the scene's own check, as a file is.
import { describe, expect, test } from 'vitest';
import type { AddedRouteInput, NoSettings } from '../../../core/feature/contract';
import { settingsOn, type Added } from '../../../core/model/added';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { holdsValues, type Fields, type GroupField, type Values } from '../../../core/schema/field';
import { contentEndMs } from '../../../core/timing/sceneLength';
import { leadAt, routeTimeline } from '../../../core/timing/timeline';
import { ARRIVAL_EFFECTS, rippleWaits } from './arrivalEffects';
import { SETTINGS, STOP_SETTINGS } from './settings';

type OnRoute = Values<typeof SETTINGS>;
type OnStop = Values<typeof STOP_SETTINGS>;
type Point = Route['points'][number];

const { id } = ARRIVAL_EFFECTS;
const ADDED: Added = { route: { [id]: ARRIVAL_EFFECTS }, scene: {} };
const ASPECT = 0.75;
const PLAIN: OnRoute = { effect: 'none', rippleThickness: 2, rippleSize: 1000, rippleWait: true };
const UNSET: OnStop = { effect: null, rippleThickness: null, rippleSize: null, rippleWait: null };

interface Made {
  /** The route's own settings, of any kind, as a file may hold any: the check at Open refuses a wrong one. */
  readonly route?: object;
  /** What each stop sets, by its place in the list: the walk is 0, 1, 2 and a branch 1, 3; 4 is on no line. */
  readonly stops?: Readonly<Record<number, object>>;
  readonly points?: Readonly<Record<number, Partial<Point>>>;
  readonly markers?: Partial<Route['settings']['markers']>;
  /** Whether the walk and its branch meet again: lines on from 2 and from 3 to 4, which is then the last stop. */
  readonly joined?: boolean;
}

/** A scene of one route, as a file holds it: read back only through the check at Open. */
function saved({ route: own, stops = {}, points: over = {}, markers, joined = false }: Made): unknown {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const places = [[0.1, 0.5], [0.4, 0.5], [0.9, 0.5], [0.4, 0.8], [0.8, 0.1]] as const;
  const points = places.map(([x, y], i) => ({
    ...newPoint(nextId, { x, y, kind: 'stop' }),
    ...over[i],
    ...(stops[i] && { features: { [id]: { ...UNSET, ...stops[i] } } }),
  }));
  const at = (i: number) => points[i]?.id ?? '';
  const ways = [[0, 1], [1, 2], [1, 3], ...(joined ? [[2, 4], [3, 4]] : [])];
  const lines = ways.map(([from = 0, to = 0]) => newLine(nextId, at(from), at(to)));
  const plain = newRoute(nextId);
  const settings = { ...plain.settings, markers: { ...plain.settings.markers, ...markers } };
  const route = { ...plain, points, lines, leadStart: at(0), settings, features: { [id]: { ...PLAIN, ...own } } };
  return JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] }));
}

function opened(made: Made): Route {
  const verdict = checkScene(saved(made), [], ADDED);
  if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
  const [route] = verdict.value.routes;
  if (route === undefined) throw new Error('no route opened');
  return route;
}

type Input = AddedRouteInput<typeof SETTINGS, typeof STOP_SETTINGS, NoSettings>;

/** A feature's settings as they are held on a route or a stop, proved to be what the feature declares. */
function heldOn<G extends Fields>(holder: Route | Point | undefined, declared: GroupField<G>): Values<G> {
  const held = settingsOn(holder, id, declared);
  if (!holdsValues(declared.of, held)) throw new Error('settings the check at Open let through');
  return held;
}

/** What the composer gives the feature on a route at a moment; its timeline is the route's own unless one is given. */
function inputOf(route: Route, timeMs: number, lessMotion = false, timeline = routeTimeline(route, ASPECT)): Input {
  const { pointSettings } = ARRIVAL_EFFECTS;
  if (pointSettings === undefined) throw new Error('the effects keep settings on a stop');
  return {
    settings: heldOn(route, ARRIVAL_EFFECTS.settings),
    core: route.settings,
    route: { shape: route, timeline },
    own: {
      point: (pointId) => heldOn(route.points.find((each) => each.id === pointId), pointSettings),
      line: () => ({}),
    },
    aspect: ASPECT, seed: 1, scale: 1, timeMs, lead: leadAt(timeline, timeMs), lessMotion,
  };
}

function drawn(route: Route, timeMs: number, lessMotion = false) {
  const result = ARRIVAL_EFFECTS.evaluate(inputOf(route, timeMs, lessMotion));
  if (!result.ok) throw new Error(result.reason);
  return result.value.effects;
}

function endOf(route: Route): number | null {
  const part = ARRIVAL_EFFECTS.end(inputOf(route, 0));
  if (part === null) return null;
  if (!('endsAtMs' in part)) throw new Error('an arrival effect settles; it never cycles');
  return part.endsAtMs;
}

function arrivalAt(route: Route, stop: number): number {
  const time = routeTimeline(route, ASPECT).points.get(route.points[stop]?.id ?? '');
  if (time === undefined) throw new Error(`the lead never reaches stop ${String(stop)}`);
  return time.arriveMs;
}

const frozen = <T>(value: T): T => {
  if (typeof value === 'object' && value !== null) Object.values(Object.freeze(value)).forEach(frozen);
  return value;
};

test('its id is its folder’s name, which saved files hold and its recorded scenes are found by', () => {
  expect(ARRIVAL_EFFECTS.id).toBe('arrival-effects');
});

describe('an effect starts when the lead arrives at its stop', () => {
  test.each([['on the walk', 2], ['on a branch (DEF-57)', 3], ['where the lead starts', 0]])('%s', (_, stop) => {
    const route = opened({ stops: { [stop]: { effect: 'ripple' } } });
    const arrives = arrivalAt(route, stop);
    const { x, y } = route.points[stop] ?? {};
    expect(drawn(route, arrives - 1)).toEqual([]);
    expect(drawn(route, arrives + 250)).toMatchObject([{ kind: 'ring', at: { x, y }, radius: 15, opacity: 1 }]);
    expect(drawn(route, arrives + 3250)).toHaveLength(1);
    expect(drawn(route, arrives + 4000)).toEqual([]);
  });

  test('a stop the lead never reaches has none, nor has a bend', () => {
    const route = opened({ stops: { 1: { effect: 'glow' }, 4: { effect: 'glow' } }, points: { 1: { kind: 'bend' } } });
    expect(endOf(route)).toBeNull();
    for (let ms = 0; ms < 60_000; ms += 250) expect(drawn(route, ms)).toEqual([]);
  });

  test('its timing is there the first time an opened project is asked, with nothing played first (DEF-56)', () => {
    const made = { stops: { 2: { effect: 'glow' } } } as const;
    const played = opened(made);
    const late = arrivalAt(played, 2) + 1500;
    for (let ms = 0; ms < late; ms += 40) drawn(played, ms);
    expect(drawn(opened(made), late)).toEqual(drawn(played, late));
    expect(drawn(opened(made), late)).toHaveLength(1);
  });
});

describe('whose settings a stop takes', () => {
  test('nothing is set at first, on a route or a stop, so a feature just added draws nothing', () => {
    expect(SETTINGS.effect.default).toBe('none');
    const route = opened({});
    expect(endOf(route)).toBeNull();
    expect(drawn(route, arrivalAt(route, 1) + 250)).toEqual([]);
  });

  test('a stop’s own where it sets one, the route’s for each it leaves empty', () => {
    const route = opened({
      route: { effect: 'ripple', rippleThickness: 5, rippleSize: 2000 },
      stops: { 1: { rippleSize: 1000 }, 2: { rippleThickness: 3 }, 3: { effect: 'none' } },
    });
    // Another stop's ripple may still be playing, so each stop's own is picked out by its place.
    const round = (stop: number, ms: number) => {
      const { x, y } = route.points[stop] ?? {};
      return drawn(route, arrivalAt(route, stop) + ms).filter(({ at }) => at.x === x && at.y === y);
    };
    expect(round(1, 250)).toMatchObject([{ radius: 15, thickness: 5 }]);
    expect(round(2, 500)).toMatchObject([{ radius: 30, thickness: 3 }]);
    expect(round(0, 500)).toMatchObject([{ radius: 30, thickness: 5 }]);
    expect(round(3, 500)).toEqual([]);
  });

  test('its marker’s size and colour: the stop’s own, else the markers’, or the line’s where markers follow it', () => {
    const effect = { stops: { 2: { effect: 'glow' } } } as const;
    const look = (made: Made) => {
      const route = opened({ ...effect, ...made });
      return drawn(route, arrivalAt(route, 2) + 1000);
    };
    expect(look({ markers: { size: 10, colour: '#0072b2' } })).toMatchObject([{ size: 10, colour: '#0072b2' }]);
    const line = opened({}).settings.line.colour;
    expect(look({ markers: { colour: '#0072b2', colourFrom: 'line' } })).toMatchObject([{ colour: line }]);
    const own = { points: { 2: { markerSize: 5, markerColour: '#009e73' } }, markers: { colourFrom: 'line' } } as const;
    expect(look(own)).toMatchObject([{ size: 5, colour: '#009e73' }]);
  });

  test.each([
    ['ripple size', { rippleSize: 400 }], ['ripple size', { rippleSize: 4100 }],
    ['thickness', { rippleThickness: 0.5 }], ['thickness', { rippleThickness: 10.5 }],
    ['effect', { effect: 'sparkle' }], ['wait', { rippleWait: 'yes' }],
  ])('a %s its control could not show is refused at Open, on the route and on a stop: %o', (_, bad) => {
    const [field = ''] = Object.keys(bad);
    for (const made of [{ route: bad }, { stops: { 1: bad } }]) {
      const verdict = checkScene(saved(made), [], ADDED);
      expect(verdict.ok ? [] : verdict.problems.map(({ path }) => path)).toEqual([expect.stringContaining(field)]);
    }
  });

  // v3's own limits (v3/tests/rangeConstants.test.js:131–132), as numbers: read from the settings, a wrong one would
  // pass.
  test.each([{ rippleThickness: 1 }, { rippleThickness: 10 }, { rippleSize: 500 }, { rippleSize: 4000 }])(
    'each number opens at its least and its most, on the route and on a stop: %o',
    (limit) => {
      for (const made of [{ route: limit }, { stops: { 1: limit } }]) {
        const route = opened(made);
        const holder = made.route ? route : route.points[1];
        expect(holder?.features?.[id]).toMatchObject(limit);
      }
    },
  );
});

describe('the scene waits for the last effect to settle', () => {
  test.each([['glow', {}, 3000], ['ripple', { rippleSize: 1500 }, 6000]] as const)(
    'a %s at the last stop (%o) ends %i ms after arrival, when it stops changing',
    (effect, own, afterMs) => {
      const route = opened({ stops: { 2: { effect, ...own } }, points: { 2: { pauseMs: 0 } } });
      const end = arrivalAt(route, 2) + afterMs;
      expect(endOf(route)).toBe(end);
      expect(drawn(route, end - 100)).not.toEqual([]);
      for (const ms of [end, end + 1000]) expect(drawn(route, ms)).toEqual([]);
      const scene = { routes: [route] };
      expect(contentEndMs(scene, ASPECT, [{ endsAtMs: end }], [routeTimeline(route, ASPECT)])).toBe(end);
    },
  );

  test.each([['glow', {}, 3000], ['ripple', {}, 4000], ['ripple', { rippleSize: 4000 }, 16_000]] as const)(
    'a %s (%o) past 24 hours plays whole, its lead starting as late as a file allows (Codex)',
    (effect, own, afterMs) => {
      const stop = { effect, ...own, rippleWait: false };
      const { settings, ...rest } = opened({ stops: { 2: stop }, points: { 2: { pauseMs: 0 } } });
      const route = { ...rest, settings: { ...settings, lead: { ...settings.lead, startsAtMs: 86_400_000 } } };
      const end = arrivalAt(route, 2) + afterMs;
      expect(end).toBeGreaterThan(86_400_000 + afterMs);
      expect(endOf(route)).toBe(end);
      const timelines = [routeTimeline(route, ASPECT)];
      expect(contentEndMs({ routes: [route] }, ASPECT, [{ endsAtMs: end }], timelines)).toBe(end);
    },
  );

  test('every stop counts, not only the last: the latest to settle is the end', () => {
    const route = opened({ stops: { 1: { effect: 'ripple', rippleSize: 4000 }, 2: { effect: 'glow' } } });
    expect(endOf(route)).toBe(Math.max(arrivalAt(route, 1) + 16_000, arrivalAt(route, 2) + 3000));
  });

  test('markers never shown have no effects, and add no time', () => {
    const route = opened({ route: { effect: 'glow' }, markers: { appearance: 'never' } });
    expect(endOf(route)).toBeNull();
    expect(drawn(route, arrivalAt(route, 1) + 500)).toEqual([]);
  });
});

describe('a ripple holds the lead at its stop until its last ring has gone (the owner, 24 Dec 2026, Q6)', () => {
  /** The pauses the ripples ask for, by the stop's place in the list. */
  function waitsOf(route: Route): Record<number, number> {
    const { settings, core, own, route: { shape } } = inputOf(route, 0);
    const waits = rippleWaits({ settings, core, own, shape });
    return Object.fromEntries(route.points.flatMap((point, i) => {
      const ms = waits.get(point.id);
      return ms === undefined ? [] : [[i, ms]];
    }));
  }

  /** The route with those pauses in place, as its timeline is to be built. */
  function held(route: Route): Route {
    const waits = waitsOf(route);
    return { ...route, points: route.points.map((point, i) => ({ ...point, pauseMs: waits[i] ?? point.pauseMs })) };
  }

  test('through the contract’s one member for it, which every timeline of the player and the page is built by', () => {
    expect(ARRIVAL_EFFECTS.pauses).toBe(rippleWaits);
  });

  const pauses = (ms: number) => Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, { pauseMs: ms }]));

  test('for as long as its three rings take, at the stops that ripple; a glow asks for nothing', () => {
    const stops = { 1: { effect: 'ripple' }, 2: { effect: 'ripple', rippleSize: 2500 }, 3: { effect: 'glow' } };
    expect(waitsOf(opened({ stops, points: pauses(1500) }))).toEqual({ 1: 4000, 2: 10_000 });
  });

  test('never cutting a longer pause short: a stop whose own pause is as long or longer is left out', () => {
    const stops = { 1: { effect: 'ripple' }, 2: { effect: 'ripple' }, 3: { effect: 'ripple' } };
    const points = { 1: { pauseMs: 3999 }, 2: { pauseMs: 4000 }, 3: { pauseMs: 9000 } };
    expect(waitsOf(opened({ stops, points }))).toEqual({ 1: 4000 });
  });

  test.each([[0, 'the ripple’s last ring'], [1500, 'the ripple’s last ring'], [6000, 'the pause']])(
    'so the lead leaves a stop with a pause of %i ms at the end of %s',
    (pauseMs) => {
      const route = held(opened({ stops: { 1: { effect: 'ripple' } }, points: pauses(pauseMs) }));
      const { id: stop } = route.points[1] ?? { id: '' };
      const { arriveMs = 0, departMs } = routeTimeline(route, ASPECT).points.get(stop) ?? {};
      expect(departMs).toBe(arriveMs + Math.max(pauseMs, 4000));
      expect(drawn(route, arriveMs + 3900)).toHaveLength(1);
      expect(drawn(route, arriveMs + Math.max(pauseMs, 4000))).toEqual([]);
    },
  );

  test('but not where the lead starts, where no pause is taken: the ripple plays and the lead '
    + 'sets off (FEAT-10.A4)', () => {
    const route = opened({ route: { effect: 'ripple' }, points: pauses(0) });
    expect(waitsOf(route)).toEqual({ 1: 4000, 2: 4000, 3: 4000, 4: 4000 });
    const { arriveMs, departMs } = routeTimeline(held(route), ASPECT).points.get(route.leadStart ?? '') ?? {};
    expect(departMs).toBe(arriveMs);
    expect(drawn(route, arrivalAt(route, 0) + 250)).toHaveLength(1);
  });

  test('at a join, from its latest arrival, and at the walk’s last stop, which the lead’s end then counts', () => {
    const made = { route: { effect: 'ripple' }, points: pauses(0), joined: true } as const;
    const route = held(opened(made));
    const timeline = routeTimeline(route, ASPECT);
    const { id: stop } = route.points[4] ?? { id: '' };
    const { arriveMs = 0, departMs } = timeline.points.get(stop) ?? {};
    const ins = timeline.lines.filter(({ to }) => to === stop).map((line) => line.arriveMs);
    expect(ins).toHaveLength(2);
    expect(new Set(ins).size).toBe(2);
    expect(arriveMs).toBe(Math.max(...ins));
    expect([departMs, timeline.endMs, endOf(route)]).toEqual([arriveMs + 4000, arriveMs + 4000, arriveMs + 4000]);
    const last = (ms: number) => drawn(route, ms).filter(({ at }) => at.x === route.points[4]?.x);
    expect([last(arriveMs - 1).length, last(arriveMs + 250).length, last(arriveMs + 3900).length]).toEqual([0, 1, 1]);
  });

  test('by its switch, on at first; a stop’s own wins over the route’s, either way', () => {
    const points = pauses(0);
    expect(SETTINGS.rippleWait.default).toBe(true);
    const off = { effect: 'ripple', rippleWait: false };
    expect(waitsOf(opened({ route: off, points }))).toEqual({});
    expect(waitsOf(opened({ route: off, stops: { 2: { rippleWait: true } }, points }))).toEqual({ 2: 4000 });
    const on = opened({ route: { effect: 'ripple' }, stops: { 1: { rippleWait: false } }, points });
    expect(waitsOf(on)).not.toHaveProperty('1');
    expect(waitsOf(on)).toHaveProperty('2', 4000);
  });

  test('switched off, the ripple still plays, and the scene still waits for it', () => {
    const made = { points: pauses(0) };
    const on = opened({ ...made, stops: { 2: { effect: 'ripple' } } });
    const off = opened({ ...made, stops: { 2: { effect: 'ripple', rippleWait: false } } });
    expect(endOf(off)).toBe(endOf(on));
    expect(drawn(off, arrivalAt(off, 2) + 250)).toEqual(drawn(on, arrivalAt(on, 2) + 250));
  });

  test('no ripple is drawn at a bend, or while markers are set never to show, so neither holds the lead', () => {
    const route = { effect: 'ripple' };
    const bend = opened({ route, points: { ...pauses(0), 1: { kind: 'bend', pauseMs: 0 } } });
    expect(waitsOf(bend)).not.toHaveProperty('1');
    expect(waitsOf(opened({ route, points: pauses(0), markers: { appearance: 'never' } }))).toEqual({});
  });
});

describe('a viewer who asks for less motion sees each effect settled', () => {
  test.each(['ripple', 'glow'] as const)('a %s is never seen moving, and the scene is as long', (effect) => {
    const route = opened({ route: { effect } });
    const end = endOf(route) ?? 0;
    expect(end).toBeGreaterThan(0);
    for (let ms = 0; ms <= end; ms += 100) expect(drawn(route, ms, true)).toEqual([]);
    expect(drawn(route, arrivalAt(route, 1) + 250)).not.toEqual([]);
  });
});

describe('a frame is its moment’s alone', () => {
  const made: Made = { route: { effect: 'ripple' }, stops: { 1: { effect: 'glow' }, 3: { rippleSize: 700 } } };
  const moments = Array.from({ length: 200 }, (_, i) => (i * 48_271) % 20_000);

  test('whatever was drawn before it: forwards, backwards, or on its own, from what is kept or afresh', () => {
    const kept = frozen(opened(made));
    const forwards = moments.map((ms) => drawn(kept, ms));
    const backwards = [...moments].reverse().map((ms) => drawn(kept, ms)).reverse();
    expect(backwards).toEqual(forwards);
    expect(moments.map((ms) => drawn(opened(made), ms))).toEqual(forwards);
    expect(forwards.filter((effects) => effects.length > 0).length).toBeGreaterThan(20);
  });

  test('and never a stale set-up’s: each thing it was set up from, changed alone on one kept timeline', () => {
    const route = frozen(opened({ route: { effect: 'ripple' }, markers: { colourFrom: 'line' } }));
    const { settings, points } = route;
    const reset = opened({ route: { effect: 'ripple', rippleThickness: 7 }, markers: { colourFrom: 'line' } });
    const own = opened({ route: { effect: 'ripple' }, stops: { 1: { effect: 'glow' } } });
    const changes: Readonly<Record<string, Partial<Route>>> = {
      'its own settings': { features: reset.features },
      'the markers’': { settings: { ...settings, markers: { ...settings.markers, size: 13 } } },
      'the line’s, whose colour the markers take': {
        settings: { ...settings, line: { ...settings.line, colour: '#123456' } },
      },
      'the points, which hold what a stop sets': {
        points: points.map((point, i) => (i === 1 ? own.points[1] ?? point : point)),
      },
    };
    const timeline = routeTimeline(route, ASPECT);
    const ms = arrivalAt(route, 1) + 250;
    const seen = (of: Route) => ARRIVAL_EFFECTS.evaluate(inputOf(of, ms, false, timeline));
    for (const [what, change] of Object.entries(changes)) {
      const before = seen(route);
      const changed = frozen({ ...route, ...change });
      const after = seen(changed);
      expect(after, what).toEqual(ARRIVAL_EFFECTS.evaluate(inputOf(structuredClone(changed), ms)));
      expect(after, what).not.toEqual(before);
    }
  });

  test('after an edit, its timing is a reopened project’s, and undone it is the first again (DEF-42.2)', () => {
    const seen = (route: Route) => [endOf(route), moments.map((ms) => drawn(route, ms))];
    const before = frozen(opened(made));
    const first = seen(before);
    // The edit as the store makes it: a new route that shares every part it did not change.
    const reopened = opened({ ...made, stops: { 1: { effect: 'ripple', rippleSize: 3000 }, 3: { rippleSize: 700 } } });
    const points = before.points.map((point, i) => (i === 1 ? reopened.points[i] ?? point : point));
    const after = frozen({ ...before, points });
    expect(seen(after)).toEqual(seen(reopened));
    expect(endOf(after)).not.toBe(endOf(before));
    expect(seen(before)).toEqual(first);
  });
});
