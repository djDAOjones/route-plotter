// FEAT-04, stages 1 and 2: for the crowd's tests alone, crowds, and routes written as text. `A>B` is a line one way,
// `A-B` one both ways, each line's id its text; a mark on a point no line names is left out. Points stand where `places`
// says, or in a row a tenth of the picture apart.
import { newLine, newPoint, newRoute, type Route } from '../../../core/model/scene';
import { composeTimeline } from '../../../core/timing/timeline';
import { courseOf } from './course';
import { legsOf } from './legs';
import { networkOf, type Weights } from './network';
import type { Release } from './release';
import { crowdOf, placeDots, roomFor, type Crowd, type Walking } from './walk';

interface Options {
  readonly places?: Readonly<Record<string, readonly [number, number]>>;
  readonly bends?: readonly string[];
  readonly starts?: readonly string[];
  readonly ends?: readonly string[];
  readonly leadStart?: string;
}

/** The route the text describes, every setting at its default; the lead starts at the first point named. */
export function routeOf(specs: string, options: Options = {}): Route {
  const { places = {}, bends = [], starts = [], ends = [] } = options;
  const lines = specs.split(' ').map((id): Route['lines'][number] => {
    const [from = '', to = ''] = id.split(/[>-]/);
    return { ...newLine(() => id, from, to), direction: id.includes('>') ? 'one way' : 'both ways' };
  });
  const ids = [...new Set(lines.flatMap((line) => [line.from, line.to]))];
  const points = ids.map((id, i) => {
    const [x, y] = places[id] ?? [i / 10, 0.5];
    return newPoint(() => id, { x, y, kind: bends.includes(id) ? 'bend' : 'stop' });
  });
  const marks = [
    ...starts.map((point) => ({ point, end: 'start' as const })),
    ...ends.map((point) => ({ point, end: 'end' as const })),
  ].filter((mark) => ids.includes(mark.point));
  return { ...newRoute(() => 'route'), points, lines, marks, leadStart: options.leadStart ?? ids[0] ?? null };
}

/** One dot with nothing of its own, which stays where its journey ends. */
export const CALM: Walking = { count: 1, seed: 42, speed: 0.1, paceVariation: 0, sway: 0, journeyEnd: 'collect' };
/** Every dot out at once, at 0. */
export const AT_ONCE: Release = { startsAtMs: 0, startsWith: null, lastsMs: 0, unevenness: 0, bias: 0, busyness: [] };
/** Dots out over a second, unevenly. */
export const OVER_1_S = { ...AT_ONCE, lastsMs: 1000, unevenness: 0.2 };
/** No weight set. */
export const EVEN: Weights = { starts: new Map(), lines: new Map() };

interface More {
  readonly release?: Release;
  readonly weights?: Weights;
  readonly aspect?: number;
}
/** A crowd on a route: `CALM`, out at once, on a square picture, but for what is given. */
export function crowd(route: Route, walking: Partial<Walking> = {}, more: More = {}): Crowd {
  const { release = AT_ONCE, weights = EVEN, aspect = 1 } = more;
  const timeline = composeTimeline(route, aspect);
  const course = courseOf(legsOf(networkOf(route, weights)), timeline, aspect);
  return crowdOf({ ...CALM, ...walking }, release, course, timeline);
}
/** A dot's number and place. */
export type Dot = readonly [dot: number, x: number, y: number];
/** The dots out at a moment, each with its number and place. */
export function seen(of: Crowd, atMs: number, room = roomFor(of)): Dot[] {
  placeDots(of, atMs, room);
  return Array.from({ length: room.count }, (_, i) => [room.dots[i] ?? -1, room.x[i] ?? NaN, room.y[i] ?? NaN]);
}
