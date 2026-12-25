// FEAT-08: the composer with added features: run only where a route or the scene holds them, after the core's modules,
// each given what its contract says. The features here are made for the test and are in no catalogue.
import { describe, expect, test } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import type {
  AddedRouteBasis,
  AddedRouteInput,
  AddedRouteUntimed,
  AddedSceneBasis,
  AddedSceneInput,
  Evaluation,
  Followed,
  TravellerRef,
  View,
} from '../core/feature/contract';
import { sceneTime } from '../core/clock/clock';
import { defaultsOf, group, number } from '../core/schema/field';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import type { Part } from '../core/timing/sceneLength';
import { routeTimeline, type Timeline } from '../core/timing/timeline';
import { CATALOGUE, type AddedRouteFeature, type AddedSceneFeature, type Catalogue } from '../features/catalogue';
import { compose, contentEnd, type FrameRequest } from './compose';

const share = number({ default: 100, min: 0, max: 100, unit: 'percent', description: 'share' });
const FIELDS = { share };
const kept = group({ of: FIELDS, description: 'settings made for the test' });
type F = typeof FIELDS;

type RouteFake = AddedRouteFeature<F, F, F, unknown>;
type SceneFake = AddedSceneFeature<F, F, unknown>;

const words = { title: 'made for the test', description: 'made for the test', settings: kept };
const routeFake = (id: string, extra: Partial<RouteFake> = {}): RouteFake => ({
  ...words, id, group: 'at stops', pointSettings: kept, lineSettings: kept,
  evaluate: () => ({ ok: true, value: id }), end: () => null, layers: {}, ...extra,
});
const sceneFake = (id: string, extra: Partial<SceneFake> = {}): SceneFake => ({
  ...words, id, group: 'view', pointSettings: kept,
  evaluate: () => ({ ok: true, value: id }), end: () => null, refersTo: () => [], ...extra,
});
const adding = (
  route: readonly RouteFake[],
  scene: readonly SceneFake[] = [],
  core: Partial<Catalogue> = {},
): Catalogue => ({ ...CATALOGUE, ...core, added: { route, scene } });

const held = (value: number) => ({ share: value });

/** A value frozen through, as the editor's store holds a scene: what a timeline and a set-up are kept for. */
const freeze = <T,>(value: T): T => {
  if (typeof value === 'object' && value !== null) Object.values(value).forEach(freeze);
  return Object.freeze(value);
};

/** Two routes of two stops, across and lower down, with nothing added. */
function plain(): Scene {
  let n = 0;
  const nextId = () => `id${(n += 1)}`;
  const routeAt = (y: number): Route => {
    const a = newPoint(nextId, { x: 0.2, y, kind: 'stop' });
    const b = newPoint(nextId, { x: 0.8, y, kind: 'stop' });
    return { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  };
  return { ...newScene(nextId), routes: [routeAt(0.3), routeAt(0.6)] };
}

/** `plain`, its first route holding the features named, and the scene those named second. */
function scene(route: readonly string[] = [], onScene: readonly string[] = []): Scene {
  const made = plain();
  const settings = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, held(50)]));
  if (route.length > 0 && made.routes[0]) made.routes[0].features = settings(route);
  if (onScene.length > 0) made.features = settings(onScene);
  return made;
}

/** The first route, its two stops and its line. */
function first(of: Scene) {
  const [route] = of.routes;
  const [a, b] = route?.points ?? [];
  const [line] = route?.lines ?? [];
  if (!route || !a || !b || !line) throw new Error('a route of two stops');
  return { route, a, b, line };
}

const image = { width: 400, height: 200, close() {} };
const SIZE = { width: 1000, height: 500 };

function request(of: Scene, extra: Partial<FrameRequest> = {}): FrameRequest {
  const surface = () => ({ context: new Recorder(), image });
  return { scene: of, sceneMs: 1000, seed: 7, size: SIZE, image: { width: 400, height: 200 }, surface, ...extra };
}

function draw(catalogue: Catalogue, ask: FrameRequest) {
  const recorder = new Recorder();
  const reports = compose(recorder, ask, catalogue);
  return { lines: recorder.take(), reports };
}

const writes = (text: string) => ({
  lines: (context: { fillText(text: string, x: number, y: number): void }) => context.fillText(text, 0, 0),
});
const written = (lines: readonly string[]) =>
  lines
    .filter((line) => line.startsWith('fillText'))
    .map((line) => (line.split(' | ')[0] ?? '').replace(/^fillText "(.*)" 0 0$/, '$1'));

describe('where an added feature runs', () => {
  test('a scene holding none draws, lasts and reports exactly as with a catalogue that adds none', () => {
    let ran = 0;
    const count = (): Evaluation<unknown> => ((ran += 1), { ok: true, value: null });
    const catalogue = adding([routeFake('crowd', { evaluate: count, end: () => ((ran += 1), { endsAtMs: 1e6 }) })],
      [sceneFake('camera', { evaluate: count })]);
    expect(draw(catalogue, request(plain()))).toEqual(draw(CATALOGUE, request(plain())));
    expect(contentEnd(request(plain()), catalogue)).toBe(contentEnd(request(plain())));
    expect(ran).toBe(0);
  });

  test('it is evaluated, ended and drawn only on the route that holds it, and on the scene only when that does', () => {
    const seen: string[] = [];
    const route = routeFake('crowd', {
      evaluate: ({ route: { shape } }) => (seen.push(`evaluate ${shape.leadStart}`), { ok: true, value: null }),
      end: ({ route: { shape } }) => (seen.push(`end ${shape.leadStart}`), null),
      layers: writes('crowd'),
    });
    const other = sceneFake('camera', { evaluate: () => (seen.push('camera'), { ok: true, value: null }) });
    const of = scene(['crowd']);
    const { lines, reports } = draw(adding([route], [other]), request(of));
    expect(reports).toEqual([]);
    expect(seen).toEqual([`end ${first(of).a.id}`, `evaluate ${first(of).a.id}`]);
    expect(written(lines)).toEqual(['crowd']);
    draw(adding([route], [other]), request(scene([], ['camera'])));
    expect(seen.slice(2)).toEqual(['camera']);
  });

  test('in a layer the core’s modules draw first, then the added in catalogue order, however they were added', () => {
    const line = CATALOGUE.route.find((each) => each.id === 'line');
    if (line === undefined) throw new Error('no line module');
    const fakes = [routeFake('edge', { layers: writes('edge') }), routeFake('glow', { layers: writes('glow') })];
    const catalogue = adding(fakes, [], { route: [{ ...line, layers: writes('line') }], scene: [] });
    expect(written(draw(catalogue, request(scene(['glow', 'edge']))).lines)).toEqual(['line', 'edge', 'glow', 'line']);
  });

  test('its end lengthens the content, and its failures are reported and draw nothing', () => {
    const of = scene(['crowd']);
    const ends = (end: () => Part | null) => adding([routeFake('crowd', { end, layers: writes('crowd') })]);
    const alone = contentEnd(request(of), CATALOGUE);
    expect(contentEnd(request(of), ends(() => ({ endsAtMs: alone + 700 })))).toBe(alone + 700);
    const throwing = draw(ends(() => { throw new Error('no end'); }), request(of));
    expect(throwing.reports).toEqual([{ routeId: first(of).route.id, featureId: 'crowd', reason: 'no end' }]);
    expect(written(throwing.lines)).toEqual([]);
    const failing = adding([routeFake('crowd', { evaluate: () => ({ ok: false, reason: 'no dots' }) })]);
    const report = { routeId: first(of).route.id, featureId: 'crowd', reason: 'no dots' };
    expect(draw(failing, request(of)).reports).toEqual([report]);
  });
});

describe('what an added route feature is given', () => {
  function given(of: Scene, extra: Partial<FrameRequest> = {}) {
    const inputs: AddedRouteInput<F, F, F>[] = [];
    const bases: AddedRouteBasis<F, F, F>[] = [];
    const feature = routeFake('crowd', {
      evaluate: (input) => (inputs.push(input), { ok: true, value: null }),
      end: (basis) => (bases.push(basis), null),
    });
    const { reports } = draw(adding([feature]), request(of, extra));
    expect(reports).toEqual([]);
    const [input] = inputs;
    const [basis] = bases;
    if (input === undefined || basis === undefined) throw new Error('not evaluated');
    return { input, basis };
  }

  test('its members, and no end is told the moment or the viewer’s wish for less motion', () => {
    const { input, basis } = given(scene(['crowd']), { lessMotion: true });
    const always = ['aspect', 'core', 'own', 'route', 'scale', 'seed', 'settings'];
    expect(Object.keys(basis).sort()).toEqual(always);
    expect(Object.keys(input).sort()).toEqual([...always, 'lead', 'lessMotion', 'timeMs'].sort());
    expect([input.lessMotion, input.timeMs, input.aspect]).toEqual([true, 1000, 0.5]);
    expect(given(scene(['crowd'])).input.lessMotion).toBe(false);
  });

  test('the scene’s own objects, not copies, so that a set-up can be kept by them', () => {
    const of = scene(['crowd']);
    const { route } = first(of);
    const { input } = given(of);
    expect(input.settings).toBe(route.features?.crowd);
    expect(input.core).toBe(route.settings);
    expect(input.route.shape.points).toBe(route.points);
    expect(input.route.shape.lines).toBe(route.lines);
  });

  test('its settings on each point and line, itself where held, the defaults where not, an unknown id included', () => {
    const of = scene(['crowd']);
    const { a, b, line } = first(of);
    a.features = { crowd: held(20) };
    line.features = { crowd: held(30), edge: held(1) };
    const { input } = given(of);
    expect(input.own.point(a.id)).toBe(a.features.crowd);
    expect(input.own.line(line.id)).toBe(line.features.crowd);
    const unset = input.own.point(b.id);
    expect(unset).toEqual(defaultsOf(FIELDS));
    expect(input.own.point('nobody')).toBe(unset);
  });

  test('an edited point is read afresh, though the route’s index is kept while it is the same frozen route', () => {
    const of = scene(['crowd']);
    const { route, a, b } = first(of);
    a.features = { crowd: held(20) };
    freeze(of);
    expect(given(of).input.own.point(a.id)).toEqual(held(20));
    expect(given(of).input.own.point(a.id)).toBe(a.features.crowd);
    const edited = freeze({ ...of, routes: [{ ...route, points: [{ ...a, features: { crowd: held(60) } }, b] }] });
    expect(given(edited).input.own.point(a.id)).toEqual(held(60));
  });
});

describe('a feature that asks the lead to wait at stops', () => {
  type Untimed = AddedRouteUntimed<F, F, F>;
  type Waits = (input: Untimed) => ReadonlyMap<string, number>;

  /** One route from its start through a bend to stops pausing as long as `pauses` say, holding the features named. */
  function walk(pauses: readonly number[], holding: readonly string[] = ['ripple']) {
    let n = 0;
    const nextId = () => `id${(n += 1)}`;
    const start = newPoint(nextId, { x: 0.1, y: 0.5, kind: 'stop' });
    const bend = newPoint(nextId, { x: 0.2, y: 0.4, kind: 'bend' });
    const stopAt = (pauseMs: number, i: number) =>
      ({ ...newPoint(nextId, { x: 0.3 + i / 10, y: 0.5, kind: 'stop' }), pauseMs });
    const stops = pauses.map(stopAt);
    const points = [start, bend, ...stops];
    const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
    const features = Object.fromEntries(holding.map((id) => [id, held(50)]));
    const route: Route = { ...newRoute(nextId), points, lines, leadStart: start.id, features };
    return { of: { ...newScene(nextId), routes: [route] }, route, start, bend, stops };
  }

  /** A stand-in that asks `waits`, and the timeline and lead each frame then hands it. */
  function asking(waits: Waits, id = 'ripple') {
    const inputs: AddedRouteInput<F, F, F>[] = [];
    const evaluate = (input: AddedRouteInput<F, F, F>): Evaluation<unknown> =>
      (inputs.push(input), { ok: true, value: id });
    const feature = routeFake(id, { pauses: waits, evaluate });
    return { feature, inputs };
  }

  /** How long the lead rests at a point by a timeline, to the millisecond: the sums of its legs are not whole. */
  const restsAt = (timeline: Timeline | undefined, { id }: { readonly id: string }) => {
    const at = timeline?.points.get(id);
    return at === undefined ? undefined : Math.round(at.departMs - at.arriveMs);
  };
  const everywhere = (waitMs: number): Waits =>
    ({ shape }) => new Map(shape.points.map((point) => [point.id, waitMs]));

  test('a stop takes the longer of its pause and the wait, a bend and the start none; the content is longer', () => {
    const { of, start, bend, stops } = walk([0, 1500, 6000]);
    const { feature, inputs } = asking(everywhere(4000));
    const catalogue = adding([feature]);
    expect(draw(catalogue, request(of)).reports).toEqual([]);
    const timeline = inputs[0]?.route.timeline;
    expect(stops.map((stop) => restsAt(timeline, stop))).toEqual([4000, 4000, 6000]);
    expect([restsAt(timeline, start), restsAt(timeline, bend)]).toEqual([0, 0]);
    const endMs = contentEnd(request(of), catalogue);
    expect(endMs - contentEnd(request(of))).toBeCloseTo(4000 + 2500, 6);
    // Inside the wait the lead rests at the stop, 4 seconds in all, which the core's own modules are told too.
    const [first] = stops;
    const arriveMs = timeline?.points.get(first?.id ?? '')?.arriveMs ?? Number.NaN;
    draw(catalogue, request(of, { sceneMs: sceneTime(of.settings.clock, endMs, arriveMs + 1000) }));
    const { main } = inputs[1]?.lead ?? {};
    expect([main?.pointId, main?.pause?.totalMs]).toEqual([first?.id, 4000]);
    expect(main?.pause?.elapsedMs).toBeCloseTo(1000, 6);
  });

  test('it is asked with the scene’s own objects and no timeline; the scene’s stops keep their own pauses', () => {
    const { of, route, stops } = walk([0, 1500]);
    const [first, second] = stops;
    if (!first || !second) throw new Error('two stops');
    first.features = { ripple: held(20) };
    const asked: Untimed[] = [];
    const { feature, inputs } = asking((input) => (asked.push(input), new Map([[first.id, 4000]])));
    expect(draw(adding([feature]), request(of)).reports).toEqual([]);
    const [untimed] = asked;
    if (untimed === undefined) throw new Error('not asked');
    expect(Object.keys(untimed).sort()).toEqual(['core', 'own', 'settings', 'shape']);
    expect(untimed.settings).toBe(route.features?.ripple);
    expect(untimed.core).toBe(route.settings);
    expect([untimed.shape.points, untimed.shape.lines]).toEqual([route.points, route.lines]);
    expect(untimed.shape.points).toBe(route.points);
    expect([untimed.own.point(first.id), untimed.own.point(second.id)]).toEqual([held(20), defaultsOf(FIELDS)]);
    // Only the timing reads the longer pause: the shape every module is given, and the scene, hold the stop's own.
    expect(inputs[0]?.route.shape.points).toBe(route.points);
    expect([first.pauseMs, restsAt(inputs[0]?.route.timeline, first)]).toEqual([0, 4000]);
  });

  test('of several features asking, the longest wait is taken', () => {
    const { of, stops } = walk([0, 1500], ['pulse', 'ripple']);
    const [first, second] = stops;
    const short = asking(() => new Map([[first?.id ?? '', 3000], [second?.id ?? '', 2000]]), 'pulse');
    const long = asking(() => new Map([[first?.id ?? '', 5000]]));
    expect(draw(adding([short.feature, long.feature]), request(of)).reports).toEqual([]);
    const timeline = long.inputs[0]?.route.timeline;
    expect(stops.map((stop) => restsAt(timeline, stop))).toEqual([5000, 2000]);
    expect(short.inputs[0]?.route.timeline).toBe(timeline);
  });

  test('a wait that is no time, no longer than the stop’s pause, at a bend or at no point changes no time', () => {
    const { of, route, bend, stops } = walk([0, 1500, 6000]);
    freeze(of);
    const [none, shorter, same] = stops.map(({ id }) => id);
    const waits = new Map([
      [none ?? '', Number.NaN], [shorter ?? '', 1000], [same ?? '', 6000], [bend.id, 4000], ['nobody', 4000],
    ]);
    const endless = new Map([[none ?? '', Infinity]]);
    const before = new Map([[none ?? '', -4000]]);
    for (const idle of [waits, endless, before, new Map<string, number>()]) {
      const { feature, inputs } = asking(() => idle);
      expect(draw(adding([feature]), request(of)).reports).toEqual([]);
      expect(inputs[0]?.route.timeline).toBe(routeTimeline(route, 0.5));
    }
  });

  test('a throw is reported at every frame, lengthens nothing, and the feature is still evaluated', () => {
    // Once as built, when every frame asks, and once frozen through, when the failure is kept and told again.
    for (const frozen of [false, true]) {
      const { of, route } = walk([0, 1500]);
      if (frozen) freeze(of);
      let asked = 0;
      const { feature, inputs } = asking(() => {
        asked += 1;
        throw new Error('no waits');
      });
      const catalogue = adding([feature]);
      const report = { routeId: route.id, featureId: 'ripple', reason: 'no waits' };
      expect(draw(catalogue, request(of)).reports).toEqual([report]);
      expect(draw(catalogue, request(of)).reports).toEqual([report]);
      expect([inputs.length, asked]).toEqual([2, frozen ? 1 : 2]);
      expect(contentEnd(request(of), catalogue)).toBe(contentEnd(request(of)));
    }
  });

  test('a frozen scene is asked once for all its frames and its length; an edited route is asked again', () => {
    const { of, route, stops } = walk([0, 1500, 6000]);
    freeze(of);
    let asked = 0;
    const { feature, inputs } = asking((input) => ((asked += 1), everywhere(4000)(input)));
    const catalogue = adding([feature]);
    draw(catalogue, request(of));
    draw(catalogue, request(of, { sceneMs: 5000 }));
    contentEnd(request(of), catalogue);
    expect(asked).toBe(1);
    expect(inputs[1]?.route.timeline).toBe(inputs[0]?.route.timeline);
    const [first] = stops;
    const points = route.points.map((point) => (point === first ? { ...point, pauseMs: 5000 } : point));
    const edited = freeze({ ...of, routes: [{ ...route, points }] });
    draw(catalogue, request(edited));
    expect(asked).toBe(2);
    expect(stops.map((stop) => restsAt(inputs[2]?.route.timeline, stop))).toEqual([5000, 4000, 6000]);
  });
});

describe('marker scales', () => {
  function scalesWith(...maps: (() => ReadonlyMap<string, number>)[]) {
    const seen: unknown[] = [];
    const looks = routeFake('looks', {
      layers: { labels: (_context, _value, frame) => seen.push('markerScales' in frame ? frame.markerScales : 'none') },
    });
    const givers = maps.map((markerScales, i) => routeFake(`giver${i}`, { markerScales }));
    const ids = givers.map((each) => each.id);
    const { reports } = draw(adding([...givers, looks]), request(scene([...ids, 'looks'])));
    return { seen, reports };
  }

  test('the frame carries them by point id, the first feature to name a stop kept, and none when none is given', () => {
    const one = () => new Map([['a', 2], ['b', 0]]);
    const two = () => new Map([['a', 9], ['c', 1.5]]);
    expect(scalesWith(one, two).seen).toEqual([new Map([['a', 2], ['b', 0], ['c', 1.5]])]);
    expect(scalesWith().seen).toEqual(['none']);
  });

  test('a scale that is no size is left out, and a throw is reported', () => {
    expect(scalesWith(() => new Map([['a', -1], ['b', Number.NaN], ['c', 3]])).seen).toEqual([new Map([['c', 3]])]);
    const throwing = scalesWith(() => { throw new Error('no scales'); });
    expect(throwing.seen).toEqual(['none']);
    expect(throwing.reports.map(({ reason }) => reason)).toEqual(['no scales']);
  });
});

describe('what an added scene feature is given', () => {
  function given(of: Scene, refs: readonly TravellerRef[], route: readonly RouteFake[] = []) {
    const inputs: AddedSceneInput<F, F>[] = [];
    const bases: AddedSceneBasis<F, F>[] = [];
    const camera = sceneFake('camera', {
      refersTo: () => refs,
      evaluate: (input) => (inputs.push(input), { ok: true, value: null }),
      end: (basis) => (bases.push(basis), null),
    });
    const { reports } = draw(adding(route, [camera]), request(of));
    expect(reports).toEqual([]);
    const [input] = inputs;
    const [basis] = bases;
    if (input === undefined || basis === undefined) throw new Error('not evaluated');
    return { input, basis };
  }
  const stands = { positionAt: () => ({ x: 0.5, y: 0.5 }) };
  const leadOf = (of: Scene) => ({ routeId: first(of).route.id, featureId: 'lead' });

  test('its members, its end told no moment', () => {
    const { input, basis } = given(scene([], ['camera']), []);
    const always = ['aspect', 'followed', 'scale', 'seed', 'settings'];
    expect(Object.keys(basis).sort()).toEqual(always);
    const atAMoment = ['contentEndMs', 'lessMotion', 'timeMs', 'travellerAt'];
    expect(Object.keys(input).sort()).toEqual([...always, ...atAMoment].sort());
  });

  test('the lead it follows: its route and timeline, its own settings on the stops, and the lead’s end', () => {
    const of = scene([], ['camera']);
    const { route, a, b } = first(of);
    a.features = { camera: held(20) };
    const { input, basis } = given(of, [leadOf(of)]);
    const followed: Followed<F> | null = input.followed(leadOf(of));
    if (followed === null) throw new Error('nothing followed');
    expect(followed.route.shape.points).toBe(route.points);
    expect(followed.route.timeline.points.has(b.id)).toBe(true);
    expect([followed.point(a.id), followed.point(b.id)]).toEqual([held(20), defaultsOf(FIELDS)]);
    expect(followed.endMs).toBe(followed.route.timeline.endMs);
    expect(basis.followed(leadOf(of))?.endMs).toBe(followed.endMs);
  });

  test('an added traveller’s own end, before the lead’s or after, a cycling one’s with its allowance', () => {
    const of = scene(['crowd'], ['camera']);
    const crowd = { routeId: first(of).route.id, featureId: 'crowd' };
    const endWith = (end: Part | null) => {
      const fake = routeFake('crowd', { traveller: stands, end: () => end });
      const followed = given(of, [crowd], [fake]).input.followed(crowd);
      return followed === null ? null : { endMs: followed.endMs, leadMs: followed.route.timeline.endMs };
    };
    expect(endWith({ endsAtMs: 5 })?.endMs).toBe(5);
    expect(endWith({ endsAtMs: 9e5 })?.endMs).toBe(9e5);
    expect(endWith({ cycles: { releaseEndMs: 1000, allowanceMs: 250 } })?.endMs).toBe(1250);
    const none = endWith(null);
    expect(none?.endMs).toBe(none?.leadMs);
  });

  test('nothing for what it does not name, and nothing wherever there is no such traveller', () => {
    const of = scene(['crowd'], ['camera']);
    const { route } = first(of);
    const gone = { routeId: 'gone', featureId: 'lead' };
    const still = { routeId: route.id, featureId: 'crowd' };
    const line = { routeId: route.id, featureId: 'line' };
    const elsewhere = { routeId: of.routes[1]?.id ?? '', featureId: 'crowd' };
    const refs = [gone, still, line, elsewhere];
    const { input } = given(of, refs, [routeFake('crowd')]);
    for (const ref of [...refs, leadOf(of)]) {
      expect(input.followed(ref), JSON.stringify(ref)).toBeNull();
      expect(input.travellerAt(ref, 0), JSON.stringify(ref)).toBeNull();
    }
    const moving = given(of, refs, [routeFake('crowd', { traveller: stands })]).input;
    expect(moving.travellerAt(still, 0)).toEqual({ x: 0.5, y: 0.5 });
    expect(moving.followed(still)).not.toBeNull();
    expect(moving.followed(elsewhere)).toBeNull();
  });
});

describe('a reveal over the core’s own background', () => {
  test('its mask cuts the picture and its Darken tint together, and a colour behind the frame is laid after both', () => {
    const made = scene([], ['reveal']);
    made.settings.background.tint = -40;
    const mask = new Recorder();
    const reveal = sceneFake('reveal', { layers: { backgroundMask: (context) => context.fillText('uncovered', 0, 0) } });
    const ask = request(made, {
      image: { width: 400, height: 200, source: image },
      behind: '#ffff00',
      surface: () => ({ context: mask, image }),
    });
    const { lines, reports } = draw(adding([], [reveal]), ask);
    expect(reports).toEqual([]);
    expect(written(mask.take())).toEqual(['uncovered']);
    const at = (pattern: RegExp) => {
      const found = lines.flatMap((line, index) => (pattern.test(line) ? [index] : []));
      expect(found).toHaveLength(1);
      return found[0] ?? -1;
    };
    const picture = at(/^drawImage (?!.*destination-in)/);
    const tint = at(/^fillRect (?=.*fillStyle=#000\b).*globalAlpha=0\.4\b/);
    const cut = at(/^drawImage .*globalCompositeOperation=destination-in/);
    const behind = at(/^fillRect .*globalCompositeOperation=destination-over/);
    const order = [picture, tint, cut, behind];
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
});

describe('the view is kept inside the frame', () => {
  /** The transform drawn under and the view the frame carries, for a camera's view of a picture so placed. */
  function shown(view: View, picture: { width: number; height: number }, placement = 1) {
    const seen: (View | null)[] = [];
    const camera = sceneFake('camera', {
      view: () => view,
      layers: { labels: (_context, _value, frame) => seen.push(frame.view) },
    });
    const background = CATALOGUE.scene.find((each) => each.id === 'background');
    if (background === undefined) throw new Error('no background module');
    const core = { route: [], scene: [{ ...background, layers: {}, placement: () => placement }] };
    const { lines } = draw(adding([], [camera], core), request(scene([], ['camera']), { image: picture }));
    const matrix = (lines.find((line) => line.startsWith('setTransform')) ?? '').split(' ').slice(1).map(Number);
    const [zoom = 0, , , , dx = 0, dy = 0] = matrix;
    // The part of the frame, as drawn at zoom 1, that the view shows: left, top, right, bottom.
    const edges = [-dx / zoom, -dy / zoom, (SIZE.width - dx) / zoom, (SIZE.height - dy) / zoom];
    const box = edges.map((each) => Math.round(each) + 0);
    return { zoom, box, view: seen[0] ?? null };
  }
  const wide = { width: 400, height: 200 };
  const tall = { width: 200, height: 400 };

  test('a centre near an edge is moved in until the view meets the frame’s edge, and the frame says so', () => {
    expect(shown({ centre: { x: 0.5, y: 0.5 }, zoom: 2 }, wide).box).toEqual([250, 125, 750, 375]);
    const { box, view } = shown({ centre: { x: 0, y: 1 }, zoom: 2 }, wide);
    expect(box).toEqual([0, 250, 500, 500]);
    expect(view).toEqual({ centre: { x: 0.25, y: 0.75 }, zoom: 2 });
  });

  test('a tall picture, narrower than the view, is followed across the frame, not centred on itself', () => {
    // 200 × 400 in 1000 × 500 is drawn 250 wide, from 375 to 625; at zoom 2 the view is 500 wide.
    expect(shown({ centre: { x: 0, y: 0.5 }, zoom: 2 }, tall).box).toEqual([125, 125, 625, 375]);
    expect(shown({ centre: { x: 0, y: 0.5 }, zoom: 1.25 }, tall).box).toEqual([0, 50, 800, 450]);
  });

  test('at zoom 1 nothing moves, however large the background’s zoom draws the picture', () => {
    const { box, view } = shown({ centre: { x: 0.1, y: 0.1 }, zoom: 1 }, wide, 2);
    expect(box).toEqual([0, 0, 1000, 500]);
    expect(view).toEqual({ centre: { x: 0.5, y: 0.5 }, zoom: 1 });
    expect(shown({ centre: { x: 0, y: 0 }, zoom: 2 }, wide, 2).box).toEqual([0, 0, 500, 250]);
  });

  test('a view wider than the frame is centred, and one that is no view is not used', () => {
    expect(shown({ centre: { x: 0, y: 0 }, zoom: 0.5 }, wide).box).toEqual([-500, -250, 1500, 750]);
    const unused = shown({ centre: { x: 0.2, y: 0.2 }, zoom: Number.NaN }, wide);
    expect(unused).toEqual({ zoom: 1, box: [0, 0, 1000, 500], view: null });
  });
});

