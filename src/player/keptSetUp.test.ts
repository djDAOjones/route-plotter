// CORE-15, stage 2 (wish CORE-04.12): the markers and labels set up what no moment changes once for a timeline the core
// keeps (routeTimeline), and keep it while that timeline, the shape they read and their settings stay the same; each
// frame works out only the moment's part. What is kept gives the frames a fresh set-up gives; a change to the timeline,
// the points, the lines or a setting is never served stale; a timeline or shape not frozen through is set up each call.
// The set-ups are counted: `timingSetUp` (markers) and `fadesSetUp` (labels) each run once a set-up.
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import { composeTimeline, leadAt, routeTimeline, type Timeline } from '../core/timing/timeline';
import { CATALOGUE } from '../features/catalogue';
import { compose, type FrameRequest } from './compose';

// Only the catalogues import a feature (.dependency-cruiser.cjs): the set-ups are counted through the module mocks, and
// the modules are read from the catalogue.
type SetUp = (...args: never[]) => unknown;
const setUps = vi.hoisted(() => ({ markers: vi.fn(), labels: vi.fn() }));
vi.mock('../features/markers/model/timing', async (original) => {
  const actual = await original<{ timingSetUp: SetUp }>();
  return { ...actual, timingSetUp: (...args: never[]) => (setUps.markers(), actual.timingSetUp(...args)) };
});
vi.mock('../features/labels/model/timing', async (original) => {
  const actual = await original<{ fadesSetUp: SetUp }>();
  return { ...actual, fadesSetUp: (...args: never[]) => (setUps.labels(), actual.fadesSetUp(...args)) };
});
const markersSetUp = setUps.markers;
const labelsSetUp = setUps.labels;
beforeEach(() => {
  markersSetUp.mockClear();
  labelsSetUp.mockClear();
});

const moduleOf = (id: string) => {
  const feature = CATALOGUE.route.find((each) => each.id === id);
  if (feature === undefined) throw new Error(`the catalogue has ${id}`);
  return feature;
};
const MARKERS = moduleOf('markers');
const LABELS = moduleOf('labels');

const counter = () => {
  let n = 0;
  return () => `id${++n}`;
};

type Markers = Route['settings']['markers']['appearance'];
type Labels = Route['settings']['labels']['appearance'];

/**
 * A route of `stops` stops across the picture, a bend between each two, each stop labelled, and a branch of two stops
 * off its third stop: so the set-up's passes meet bends, a fork and a branch's end.
 */
function routeOf(nextId: () => string, stops: number, y: number, markers: Markers, labels: Labels): Route {
  const points = Array.from({ length: stops * 2 - 1 }, (_, i) =>
    ({ ...newPoint(nextId, { x: (i + 1) / (stops * 2 + 1), y: i % 2 === 0 ? y : y + 0.03, kind: i % 2 === 0 ? 'stop' : 'bend' }), label: i % 2 === 0 ? `Stop ${i / 2 + 1}` : '' }),
  );
  const branch = [{ ...newPoint(nextId, { x: 0.3, y: y + 0.2, kind: 'stop' }), label: 'Branch 1' }, { ...newPoint(nextId, { x: 0.4, y: y + 0.25, kind: 'stop' }), label: 'Branch 2' }];
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const fork = points[4]?.id ?? '';
  lines.push(newLine(nextId, fork, branch[0]?.id ?? ''), newLine(nextId, branch[0]?.id ?? '', branch[1]?.id ?? ''));
  const route = { ...newRoute(nextId), points: [...points, ...branch], lines, leadStart: points[0]?.id ?? null };
  return { ...route, settings: { ...route.settings, markers: { ...route.settings.markers, appearance: markers }, labels: { ...route.settings.labels, appearance: labels } } };
}

/** A scene of two routes, the first with markers only at arrival and labels fading in and out, the second until arrival and fading in. */
function sceneOf(): Scene {
  const nextId = counter();
  return { ...newScene(nextId), routes: [routeOf(nextId, 8, 0.2, 'at arrival', 'fade in and out'), routeOf(nextId, 6, 0.5, 'until arrival', 'fade in')] };
}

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

const image = { width: 400, height: 300, close() {} };
const request = (scene: Scene, sceneMs: number): FrameRequest => ({
  scene, sceneMs, seed: 7, size: { width: 640, height: 480 }, image: { width: 400, height: 300 },
  surface: () => { const recorder = new Recorder(); return { context: recorder, image }; },
});
const frame = (scene: Scene, sceneMs: number) => {
  const recorder = new Recorder();
  compose(recorder, request(scene, sceneMs), CATALOGUE);
  return recorder.take();
};

const ASPECT = 300 / 400;

/** Both modules' evaluations of a route at `timeMs`, from the given timeline, or the one the core keeps. */
function evaluate(route: Route, timeMs: number, timeline: Timeline = routeTimeline(route, ASPECT)) {
  const shape = { points: route.points, lines: route.lines, leadStart: route.leadStart, marks: route.marks };
  const view = { shape, timeline };
  const lead = leadAt(timeline, timeMs);
  const markers = MARKERS.evaluate({ settings: MARKERS.select(route.settings), route: view, seed: 1, scale: 1, timeMs, lead });
  const labels = LABELS.evaluate({ settings: LABELS.select(route.settings), route: view, seed: 1, scale: 1, timeMs, lead });
  if (!markers.ok || !labels.ok) throw new Error('the markers and labels evaluate');
  return { markers: markers.value, labels: labels.value };
}
const firstOf = (scene: Scene): Route => {
  const route = scene.routes[0];
  if (route === undefined) throw new Error('the scene has two routes');
  return route;
};

/** Every moment worth a look: each stop's arrival and departure, either side, and between, in a shuffled order. */
function momentsOf(route: Route): number[] {
  const times = composeTimeline(route, ASPECT);
  const each = [...times.points.values()].flatMap(({ arriveMs, departMs }) => [arriveMs - 120, arriveMs - 1, arriveMs, departMs, departMs + 1, departMs + 90, departMs + 400]);
  const all = [0, ...each, times.endMs, times.endMs + 500];
  return all.map((ms, i) => all[(i * 7) % all.length] ?? ms);
}

describe('the markers’ and labels’ set-up kept for an unchanged timeline (CORE-15, stage 2)', () => {
  test('the frames drawn from what is kept are the frames a fresh set-up draws, frozen or not, in any order of times', () => {
    const plain = sceneOf();
    const frozen = frozenCopy(plain);
    const times = [5200, 0, 1800, 9000, 1800, 3333, 0, 12000];
    const kept = times.map((sceneMs) => frame(frozen, sceneMs));
    const fresh = times.map((sceneMs) => frame(structuredClone(plain), sceneMs));
    expect(kept).toEqual(fresh);
    expect(kept[2]).toEqual(kept[4]);
    expect(kept[0]).not.toEqual(kept[1]);
  });

  test('each module’s evaluation from what is kept equals a fresh one at every moment, at arrivals, pauses and departures', () => {
    const plain = sceneOf();
    const frozen = frozenCopy(plain);
    for (const [r, route] of frozen.routes.entries()) {
      const fresh = plain.routes[r];
      if (fresh === undefined) throw new Error('the scenes match');
      const drawn = momentsOf(route).map((ms) => [ms, evaluate(route, ms)]);
      const again = momentsOf(route).map((ms) => [ms, evaluate(structuredClone(fresh), ms)]);
      expect(drawn).toEqual(again);
    }
  });

  test('a frozen scene sets the markers and labels up once a route while it stays the same; a scene not frozen, once a frame', () => {
    const frozen = frozenCopy(sceneOf());
    for (const sceneMs of [0, 1000, 2500, 4000, 2500]) frame(frozen, sceneMs);
    expect(markersSetUp).toHaveBeenCalledTimes(2);
    expect(labelsSetUp).toHaveBeenCalledTimes(2);
    // An edit gives a new frozen route; only that route is set up again.
    const [first, ...rest] = frozen.routes;
    if (first === undefined) throw new Error('the scene has two routes');
    const moved = frozenCopy({ ...first, points: first.points.map((point, i) => (i === 0 ? { ...point, x: 0.01 } : point)) });
    const edited = { ...frozen, routes: [moved, ...rest] };
    Object.freeze(edited.routes);
    frame(Object.freeze(edited), 1000);
    expect(markersSetUp).toHaveBeenCalledTimes(3);
    expect(labelsSetUp).toHaveBeenCalledTimes(3);
    markersSetUp.mockClear();
    labelsSetUp.mockClear();
    const plain = sceneOf();
    for (const sceneMs of [0, 1000, 2500]) frame(plain, sceneMs);
    expect(markersSetUp).toHaveBeenCalledTimes(6);
    expect(labelsSetUp).toHaveBeenCalledTimes(6);
  });

  test('a changed look is never served stale: each setting the markers and labels read, on the same kept timeline', () => {
    const route = firstOf(frozenCopy(sceneOf()));
    const timeline = routeTimeline(route, ASPECT);
    // A moment at which a marker and a label show, so each change of their look is seen.
    const shows = (drawing: unknown): boolean =>
      typeof drawing === 'object' && drawing !== null && Object.values(drawing).some((list: unknown) => Array.isArray(list) && list.length > 0);
    const ms = momentsOf(route).find((at) => {
      const { markers, labels } = evaluate(route, at, timeline);
      return shows(markers) && shows(labels);
    }) ?? 0;
    const changes: readonly Route['settings'][] = [
      { ...route.settings, markers: { ...route.settings.markers, colour: '#123456' } },
      { ...route.settings, markers: { ...route.settings.markers, style: 'square', size: 21 } },
      { ...route.settings, markers: { ...route.settings.markers, colourFrom: 'line' }, line: { ...route.settings.line, colour: '#abcdef' } },
      { ...route.settings, markers: { ...route.settings.markers, appearance: 'until arrival' } },
      { ...route.settings, labels: { ...route.settings.labels, textColour: '#fedcba', offsetX: 7 } },
      { ...route.settings, labels: { ...route.settings.labels, appearance: 'on' } },
    ];
    const unchanged = evaluate(route, ms, timeline);
    for (const settings of changes) {
      // The same kept timeline, points and lines handed in: only the settings differ, so the keeper sees them alone.
      const changed = Object.freeze({ ...route, settings: frozenCopy(settings) });
      const kept = evaluate(changed, ms, timeline);
      expect(kept).toEqual(evaluate(structuredClone(changed), ms));
      // Each change shows at this moment, so a set-up served stale would be seen.
      expect(kept).not.toEqual(unchanged);
    }
  });

  test('a changed timeline, points or lines are never served stale', () => {
    // Markers and labels always shown, so a change to any stop is seen at any moment.
    const first = firstOf(sceneOf());
    const settings = { ...first.settings, markers: { ...first.settings.markers, appearance: 'always' as const }, labels: { ...first.settings.labels, appearance: 'on' as const } };
    const route = frozenCopy({ ...first, settings });
    const timeline = routeTimeline(route, ASPECT);
    const ms = momentsOf(route)[5] ?? 0;
    const unchanged = evaluate(route, ms, timeline);
    // New points on the same kept timeline and settings: a stop's place and label changed.
    const points = frozenCopy(route.points.map((point, i) => (i === 2 ? { ...point, x: 0.9, label: 'Moved' } : point)));
    const moved = Object.freeze({ ...route, points });
    // New lines on the same kept timeline, points and settings: the first stop's first line out goes to the next stop
    // past the bend, so its course turns.
    const lines = frozenCopy(route.lines.map((line, i) => (i === 0 ? { ...line, to: route.points[2]?.id ?? '' } : line)));
    const rejoined = Object.freeze({ ...route, lines });
    for (const changed of [moved, rejoined]) {
      const kept = evaluate(changed, ms, timeline);
      expect(kept).toEqual(evaluate(structuredClone(changed), ms, composeTimeline(route, ASPECT)));
      expect(kept).not.toEqual(unchanged);
    }
    // Another aspect gives another kept timeline, and its own set-up.
    expect(evaluate(route, ms, routeTimeline(route, 2))).toEqual(evaluate(structuredClone(route), ms, composeTimeline(route, 2)));
  });

  test('a timeline or shape not frozen through is set up each call, so a change to what it holds is seen', () => {
    const route = firstOf(sceneOf());
    const ms = momentsOf(route)[4] ?? 0;
    // A timeline built apart is not one the core keeps: changed where it stands, it is read again.
    const built = composeTimeline(route, ASPECT);
    evaluate(route, ms, built);
    const late = new Map([...built.points].map(([id, time]) => [id, { arriveMs: time.arriveMs + 900, departMs: time.departMs + 900 }]));
    Object.assign(built, { points: late });
    expect(evaluate(route, ms, built)).toEqual(evaluate(route, ms, { ...built }));
    // A kept timeline with points not frozen: a label changed where it stands is read again.
    const frozen = frozenCopy(route);
    const timeline = routeTimeline(frozen, ASPECT);
    const points = structuredClone(frozen.points);
    const open = { ...frozen, points };
    // At the start the route's first stop's label shows whole, so its text is drawn.
    const before = evaluate(open, 0, timeline);
    const stop = points[0];
    if (stop === undefined) throw new Error('the route has points');
    stop.label = 'Renamed';
    const after = evaluate(open, 0, timeline);
    expect(after).toEqual(evaluate(structuredClone(open), 0, timeline));
    expect(after).not.toEqual(before);
  });
});
