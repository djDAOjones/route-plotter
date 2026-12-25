// FEAT-02 stage 1: the module on a real route, with a list of added features made here that holds this one alone, so no
// other feature's settings can change what opens: what a stop may hold, what opens and what is refused, which areas a
// frame has, and how long they make the scene. Its line in the real catalogue is proved by its recorded scenes.
import { expect, test } from 'vitest';
import { settingsOn } from '../../../core/model/added';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { defaultsOf, holdsValues, type Values } from '../../../core/schema/field';
import { sceneLength } from '../../../core/timing/sceneLength';
import { composeTimeline, leadAt, routeTimeline, type Timeline } from '../../../core/timing/timeline';
import { HIGHLIGHTED_AREAS } from './areas';
import { AREA_SETTINGS } from './settings';

type Area = Values<typeof AREA_SETTINGS>;

const ID = HIGHLIGHTED_AREAS.id;
const KNOWN = { route: { [ID]: HIGHLIGHTED_AREAS }, scene: {} };
const DEFAULTS: Area = defaultsOf(AREA_SETTINGS);
const CIRCLE: Area = { ...DEFAULTS, shape: 'circle' };

/** Stops A, B and C in a row, with a pause of 1 s at B, on a route that has the feature; each holds its area given. */
function routeOf(areas: Readonly<Record<string, Area>>): Route {
  const points = ['A', 'B', 'C'].map((letter, i) => ({
    ...newPoint(() => letter, { x: (i + 1) / 5, y: 0.25, kind: 'stop' as const }),
    pauseMs: letter === 'B' ? 1_000 : 0,
    ...(areas[letter] === undefined ? {} : { features: { [ID]: areas[letter] } }),
  }));
  const lines = [newLine(() => 'ab', 'A', 'B'), newLine(() => 'bc', 'B', 'C')];
  return { ...newRoute(() => 'route'), points, lines, leadStart: 'A', features: { [ID]: {} } };
}

/** What the composer hands the module for this route, all but the moment. */
function basisOf(route: Route, timeline: Timeline = composeTimeline(route, 1)) {
  const byId = new Map(route.points.map((point) => [point.id, point]));
  const point = (pointId: string) => {
    const held = settingsOn(byId.get(pointId), ID, HIGHLIGHTED_AREAS.pointSettings);
    if (!holdsValues(AREA_SETTINGS, held)) throw new Error('an area');
    return held;
  };
  const own = { point, line: () => ({}) };
  return { settings: {}, core: route.settings, route: { shape: route, timeline }, own, aspect: 1, seed: 1, scale: 1 };
}

type Points = ReturnType<typeof composeTimeline>['points'];

function areasAt(route: Route, when: (points: Points) => number) {
  const basis = basisOf(route);
  const timeMs = when(basis.route.timeline.points);
  const lead = leadAt(basis.route.timeline, timeMs);
  const result = HIGHLIGHTED_AREAS.evaluate({ ...basis, timeMs, lead, lessMotion: false });
  if (!result.ok) throw new Error(result.reason);
  return result.value.areas;
}

const arrivalAt = (id: string) => (points: Points) => points.get(id)?.arriveMs ?? NaN;

const sceneWith = (route: Route) => ({ ...newScene(() => 'scene'), routes: [route] });

const problemsOf = (area: unknown) => {
  const route = routeOf({});
  const points = route.points.map((point) => (point.id === 'B' ? { ...point, features: { [ID]: area } } : point));
  const verdict = checkScene({ ...sceneWith(route), routes: [{ ...route, points }] }, [], KNOWN);
  return verdict.ok ? [] : verdict.problems.map(({ path }) => path.replace(/^.*highlighted-areas\]?\.?/, ''));
};

test('its id is its folder’s name, and a stop’s defaults are v3’s and set nothing', () => {
  expect(ID).toBe('highlighted-areas');
  // v3/src/config/constants.js:206–248, sizes in percent as v3's controls showed them.
  expect(DEFAULTS).toEqual({
    shape: 'none',
    centreX: null,
    centreY: null,
    radius: 5,
    width: 10,
    height: 10,
    fillColour: '#56b4e9',
    fillOpacity: 0.3,
    edgeColour: '#0072b2',
    edgeWidth: 2,
    edgeStyle: 'solid',
    appearance: 'from arrival',
    fadeInMs: 500,
    fadeOutMs: 500,
  });
  expect(areasAt(routeOf({}), arrivalAt('C'))).toEqual([]);
});

test('a stop’s area survives a save and an open, off the picture too (v3: units and authorableLoadable)', () => {
  const area: Area = { ...CIRCLE, radius: 12, centreX: 1.35, centreY: -0.2, fillColour: 'none' };
  const scene = sceneWith(routeOf({ B: area }));
  const opened = checkScene(JSON.parse(JSON.stringify(scene)), [], KNOWN);
  expect(opened).toEqual({ ok: true, value: scene });
});

test('what opens is what a control can show: a value past its range, or of no known word, is refused by name', () => {
  expect(problemsOf(CIRCLE)).toEqual([]);
  const refused: readonly (readonly [keyof Area, readonly unknown[]])[] = [
    ['shape', ['polygon']],
    ['centreX', [-10.1, 11.1]],
    ['centreY', [-10.1, 11.1]],
    ['radius', [0.9, 50.1]],
    ['width', [0.9, 80.1]],
    ['height', [0.9, 80.1]],
    ['fillColour', ['transparent']],
    ['fillOpacity', [-0.1, 1.1]],
    ['edgeColour', ['none']],
    ['edgeWidth', [0, 11]],
    ['edgeStyle', ['wavy']],
    ['appearance', ['hide-before']],
    ['fadeInMs', [-1, 0.5, 10_001]],
    ['fadeOutMs', [-1, 0.5, 10_001]],
  ];
  expect(refused.map(([name]) => name).sort()).toEqual(Object.keys(AREA_SETTINGS).sort());
  for (const [name, values] of refused) {
    for (const value of values) {
      expect(problemsOf({ ...CIRCLE, [name]: value }), `${name} ${String(value)}`).toEqual([name]);
    }
  }
});

test('every number opens at its least and at its most, and every word a control offers opens', () => {
  // Written out, not read from the fields, so a limit narrowed by mistake is caught.
  const limits = {
    centreX: [-10, 11],
    centreY: [-10, 11],
    radius: [1, 50],
    width: [1, 80],
    height: [1, 80],
    fillOpacity: [0, 1],
    edgeWidth: [1, 10],
    fadeInMs: [0, 10_000],
    fadeOutMs: [0, 10_000],
  } as const;
  const words = {
    shape: ['none', 'circle', 'rectangle'],
    edgeStyle: ['solid', 'dashed', 'dotted', 'none'],
    appearance: ['always', 'from arrival', 'until arrival', 'at arrival', 'never'],
  } as const;
  const colours = ['fillColour', 'edgeColour'];
  expect([...Object.keys(limits), ...Object.keys(words), ...colours].sort()).toEqual(Object.keys(AREA_SETTINGS).sort());
  for (const [name, values] of Object.entries({ ...limits, ...words })) {
    for (const value of values) expect(problemsOf({ ...CIRCLE, [name]: value }), `${name} ${value}`).toEqual([]);
  }
});

test('an area is centred on its stop until it is placed, each way by itself, and then stays where it was put', () => {
  const [onStop] = areasAt(routeOf({ B: CIRCLE }), arrivalAt('B'));
  const shape = { kind: 'circle', at: { x: 0.4, y: 0.25 }, radius: 5 };
  expect(onStop).toMatchObject({ pointId: 'B', shape, opacity: 1 });
  const [placed] = areasAt(routeOf({ B: { ...CIRCLE, centreX: 0.9 } }), arrivalAt('B'));
  expect(placed?.shape.at).toEqual({ x: 0.9, y: 0.25 });
});

test('moving a stop takes along an area not placed, and leaves one that is placed where it was put', () => {
  const movedAt = (area: Area) => {
    const route = routeOf({ B: area });
    const points = route.points.map((point) => (point.id === 'B' ? { ...point, x: 0.5, y: 0.7 } : point));
    return areasAt({ ...route, points }, arrivalAt('B'))[0]?.shape.at;
  };
  expect(movedAt(CIRCLE)).toEqual({ x: 0.5, y: 0.7 });
  expect(movedAt({ ...CIRCLE, centreX: 0.9 })).toEqual({ x: 0.9, y: 0.7 });
  expect(movedAt({ ...CIRCLE, centreX: 0.9, centreY: 0.1 })).toEqual({ x: 0.9, y: 0.1 });
});

test('a fade runs on through another stop’s pause, and a line’s own speed makes it no longer or shorter (A3)', () => {
  const slow = { ...CIRCLE, fadeInMs: 2_000, fadeOutMs: 4_000 };
  const usual = routeOf({ A: { ...slow, appearance: 'until arrival' }, C: { ...slow, appearance: 'from arrival' } });
  // Half the speed to B and twice it from there, where version 3 drew the one fade out and shortened the other.
  const uneven = { ...usual, lines: usual.lines.map((line, i) => ({ ...line, speedFactor: i === 0 ? 0.5 : 2 })) };
  const solidAt = (route: Route, id: string, when: (points: Points) => number) =>
    areasAt(route, when).find(({ pointId }) => pointId === id)?.opacity ?? 0;
  for (const route of [usual, uneven]) {
    // Out from A, from when the lead leaves it at 0; in at C, by when the lead arrives there.
    const out = [1_000, 2_000, 3_000, 4_000].map((ms) => solidAt(route, 'A', () => ms));
    expect(out).toEqual([0.5625, 0.25, 0.0625, 0]);
    const before = (ms: number) => (points: Points) => arrivalAt('C')(points) - ms;
    const into = [2_000, 1_000, 500, 0].map((ms) => solidAt(route, 'C', before(ms)));
    expect(into).toEqual([0, 0.875, 0.984375, 1]);
  }
  // Both fades above are under way during B's pause, so a fade that waited there would not have passed.
  const paused = (points: Points) => arrivalAt('B')(points) + 500;
  for (const id of ['A', 'C']) expect(solidAt(usual, id, paused)).toBeGreaterThan(0);
});

test('a rectangle has its two sides, and the look is the stop’s own', () => {
  const edge = { edgeColour: '#000000', edgeWidth: 4, edgeStyle: 'dashed' } as const;
  const look = { fillColour: 'none', fillOpacity: 1, ...edge };
  const area: Area = { ...DEFAULTS, ...look, shape: 'rectangle', width: 20, height: 30 };
  expect(areasAt(routeOf({ A: area }), arrivalAt('A'))).toEqual([
    { pointId: 'A', shape: { kind: 'rectangle', at: { x: 0.2, y: 0.25 }, width: 20, height: 30 }, look, opacity: 1 },
  ]);
});

test('areas appear in sequence as the lead reaches their stops, the first stop’s from the start', () => {
  const route = routeOf({ A: CIRCLE, B: CIRCLE, C: CIRCLE });
  const shown = (when: Parameters<typeof areasAt>[1]) => areasAt(route, when).map(({ pointId }) => pointId);
  expect(shown(() => 0)).toEqual(['A']);
  expect(shown(arrivalAt('B'))).toEqual(['A', 'B']);
  expect(shown(arrivalAt('C'))).toEqual(['A', 'B', 'C']);
});

test('a bend shows none, and keeps what it holds for when it is a stop again', () => {
  const route = routeOf({ B: CIRCLE });
  const points = route.points.map((point) => (point.id === 'B' ? { ...point, kind: 'bend' as const } : point));
  const bent: Route = { ...route, points };
  expect(areasAt(bent, arrivalAt('C'))).toEqual([]);
  expect(checkScene(sceneWith(bent), [], KNOWN)).toEqual({ ok: true, value: sceneWith(bent) });
});

test('it ends when its last fade out is over, even past the lead, and adds no time where nothing fades out', () => {
  const endOf = (areas: Readonly<Record<string, Area>>) => HIGHLIGHTED_AREAS.end(basisOf(routeOf(areas)));
  const leftB = composeTimeline(routeOf({}), 1).points.get('B')?.departMs ?? NaN;
  const out: Area = { ...CIRCLE, appearance: 'at arrival', fadeOutMs: 10_000 };
  expect(endOf({ A: { ...out, fadeOutMs: 0 }, B: out })).toEqual({ endsAtMs: leftB + 10_000 });
  expect(endOf({ B: CIRCLE, C: out })).toBeNull();
  expect(endOf({})).toBeNull();
  // Nothing to see is nothing to wait for.
  expect(endOf({ B: { ...out, fillColour: 'none', edgeStyle: 'none' } })).toBeNull();
});

test('a late fade out makes the scene longer, and a scene of fixed length cuts it part way (A3)', () => {
  const out: Area = { ...CIRCLE, appearance: 'until arrival', fadeOutMs: 10_000 };
  const route = routeOf({ B: out });
  const scene = sceneWith(route);
  const end = HIGHLIGHTED_AREAS.end(basisOf(route));
  const leftB = composeTimeline(route, 1).points.get('B')?.departMs ?? NaN;
  const { clock } = scene.settings;
  const holds = clock.holdAtStartMs + clock.holdAtEndMs;
  expect(sceneLength(scene, 1, end === null ? [] : [end])).toBe(holds + leftB + 10_000);
  const fixed = { ...clock, length: 'fixed' as const, holdAtStartMs: 0, fixedLengthMs: Math.round(leftB) + 5_000 };
  const cut = { ...scene, settings: { ...scene.settings, clock: fixed } };
  expect(sceneLength(cut, 1, end === null ? [] : [end])).toBe(fixed.fixedLengthMs);
  expect(areasAt(route, () => fixed.fixedLengthMs)[0]?.opacity).toBeCloseTo(0.25, 3);
});

/** A copy with everything it holds frozen, as the editor's store holds a project (src/editor/store/own.ts). */
function frozenCopy<T>(value: T): T {
  const copy = structuredClone(value);
  const freeze = (each: unknown): void => {
    if (typeof each !== 'object' || each === null) return;
    Object.values(each).forEach(freeze);
    Object.freeze(each);
  };
  freeze(copy);
  return copy;
}

test('the set-up is kept between the frames of a frozen route, and never served stale after an edit', () => {
  const shapeAt = (route: Route, timeline: Timeline) => {
    const lead = leadAt(timeline, 0);
    const result = HIGHLIGHTED_AREAS.evaluate({ ...basisOf(route, timeline), timeMs: 0, lead, lessMotion: false });
    return result.ok ? result.value.areas[0]?.shape : undefined;
  };
  const route = frozenCopy(routeOf({ A: CIRCLE }));
  const timeline = routeTimeline(route, 1);
  const first = shapeAt(route, timeline);
  expect(first).toMatchObject({ radius: 5 });
  // The same object, not one made again: nothing was set up for the second frame.
  expect(shapeAt(route, routeTimeline(route, 1))).toBe(first);
  // An edited radius moves no time, so even the timeline kept from before must not bring the old area back.
  const edited = frozenCopy(routeOf({ A: { ...CIRCLE, radius: 6 } }));
  expect(shapeAt(edited, timeline)).toMatchObject({ radius: 6 });
  expect(shapeAt(edited, routeTimeline(edited, 1))).toMatchObject({ radius: 6 });
});
