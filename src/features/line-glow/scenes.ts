// FEAT-09: the scenes the edge is recorded in (FEAT-08.A5): src/player/featureScenes.test.ts draws each through the
// real catalogue and composer and compares it with ./goldens/<name>.txt. Between them they hold what the feature
// promises: the edge follows the line as it grows and as a trail, it is clean or soft, it keeps each line's own width,
// and it lies under every line of the scene, another route's included; ./scenes.test.ts reads that out of the
// recordings. Labels and markers are off, since they would only lengthen the recordings.
import type { FeatureScene } from '../../core/feature/contract';
import { newLine, newPoint, newRoute, newScene, type Route } from '../../core/model/scene';
import { defaultsOf } from '../../core/schema/field';
import { LINE_GLOW } from './model/lineGlow';

type Place = Parameters<typeof newPoint>[1];
type LineSettings = Route['settings']['line'];

const EDGE = defaultsOf(LINE_GLOW.settings.of);

const START: Place = { x: 0.2, y: 0.7, kind: 'stop' };
const BEND: Place = { x: 0.35, y: 0.3, kind: 'bend' };
const MIDDLE: Place = { x: 0.55, y: 0.5, kind: 'stop' };
const END: Place = { x: 0.8, y: 0.35, kind: 'stop' };
const FAR: Place = { x: 0.8, y: 0.75, kind: 'stop' };

const counter = () => {
  let n = 0;
  return () => `id${String((n += 1))}`;
};

/** A route through `places`, a line for each pair `joins` names, its markers off; no edge until it is given one. */
function routeOf(
  nextId: () => string,
  places: readonly Place[],
  joins: readonly (readonly [number, number])[],
  line: Partial<LineSettings>,
): Route {
  const plain = newRoute(nextId);
  const points = places.map((place) => newPoint(nextId, place));
  const id = (at: number) => points[at]?.id ?? '';
  const { settings } = plain;
  return {
    ...plain,
    points,
    leadStart: id(0),
    lines: joins.map(([from, to]) => newLine(nextId, id(from), id(to))),
    settings: {
      ...settings,
      line: { ...settings.line, ...line },
      markers: { ...settings.markers, appearance: 'never' },
    },
  };
}

/** The route with an edge, a new one's but for what `edge` changes. */
const edged = (route: Route, edge: Partial<typeof EDGE> = {}): Route => ({
  ...route,
  features: { [LINE_GLOW.id]: { ...EDGE, ...edge } },
});

/** A new edge, v3's white casing, on a line that grows round a bend behind its lead. */
function cleanAsItGrows(): FeatureScene {
  const nextId = counter();
  const scene = newScene(nextId);
  const route = routeOf(nextId, [START, BEND, MIDDLE, END], [[0, 1], [1, 2], [2, 3]], { appearance: 'grows' });
  return { name: 'clean-as-it-grows', scene: { ...scene, routes: [edged(route)] } };
}

/** An edge soft all the way out, on a dashed line that shows as a trail: it is solid, and goes where the trail goes. */
function softOnATrail(): FeatureScene {
  const nextId = counter();
  const scene = newScene(nextId);
  const joins = [[0, 1], [1, 2], [2, 3]] as const;
  const route = routeOf(nextId, [START, BEND, MIDDLE, END], joins, { appearance: 'trail', dash: 'dashed' });
  return {
    name: 'soft-on-a-trail',
    scene: { ...scene, routes: [edged(route, { beyond: 10, softness: 100 })] },
  };
}

/**
 * A fork with one branch four times as wide, its edge half soft and of a colour of its own, crossing a plain route
 * listed before it: the edge is drawn before that route's line too, so it covers no line of the scene.
 */
function forkOverAnother(): FeatureScene {
  const nextId = counter();
  const scene = newScene(nextId);
  const plain = routeOf(nextId, [{ ...START, y: 0.4 }, { ...END, y: 0.6 }], [[0, 1]], { appearance: 'grows' });
  const forked = routeOf(nextId, [START, MIDDLE, END, FAR], [[0, 1], [1, 2], [1, 3]], { appearance: 'grows' });
  const wide = forked.lines[2]?.id;
  const lines = forked.lines.map((line) => (line.id === wide ? { ...line, width: 12 } : line));
  return {
    name: 'fork-over-another',
    scene: {
      ...scene,
      routes: [plain, edged({ ...forked, lines }, { colour: '#f0e442', beyond: 6, softness: 50 })],
    },
  };
}

export const SCENES: readonly FeatureScene[] = [cleanAsItGrows(), softOnATrail(), forkOverAnother()];
