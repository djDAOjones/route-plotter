// FEAT-04 stage 1: a route's points and lines as a crowd may walk them (the plan's §3): where dots start, where their
// journeys end, and the ways on from each point. It reads no position and no length, so moving a stop changes nothing
// here. Ported from v3's SwarmEngine.js (:117, :684, :713, :923, :944) and graphRouting.js, with three changes:
// - ways on are held by point, where v3 went through every line at every step (CROWD-05.2);
// - the way back along a two-way line is no choice for a dot that came by it, in the shares shown as in the walk
//   (DEF-77.3), and is taken only where there is no other way on;
// - whether an end can be reached is worked out for each way, not each point, so it is exact.
import { item } from '../../../core/geometry/item';
import type { Route } from '../../../core/model/scene';
import { waysOut } from '../../../core/timing/walk';
import { choiceOf, percentsOf, sharesOf, type Choice } from './shares';

/** What a crowd reads of a route's shape. */
type Shape = Pick<Route, 'points' | 'lines' | 'leadStart' | 'marks'>;

/** The author's weights, by id: a start's for how many dots set off there, a line's for how many take it at a fork. */
export interface Weights {
  readonly starts: ReadonlyMap<string, number>;
  readonly lines: ReadonlyMap<string, number>;
}

/** One line taken one way; a two-way line is two of these. */
interface Way {
  readonly lineId: string;
  readonly from: string;
  readonly to: string;
  /** Whether it goes from the line's saved start to its saved end. */
  readonly saved: boolean;
  /** The same line the other way, by its number in `Network.ways`, or -1 for a one-way line. */
  readonly back: number;
}

/** The ways on from a point, by their numbers, in the lines' saved order. */
export interface WaysOn {
  readonly ways: readonly number[];
  readonly weights: readonly number[];
  readonly choice: Choice;
}

/** A route as a crowd sees it: where dots set off, the ways on from each point, and where journeys end. */
export interface Network {
  readonly ways: readonly Way[];
  /** The ways on from each point that has any. */
  readonly on: ReadonlyMap<string, WaysOn>;
  readonly starts: readonly string[];
  readonly startWeights: readonly number[];
  readonly startChoice: Choice;
  /** The points a dot's journey ends at once it has walked a line to one. */
  readonly ends: ReadonlySet<string>;
  /** For each way, whether a dot that takes it can still come to an end; one that cannot walks for ever. */
  readonly reachesEnd: readonly boolean[];
}

const weightIn = (weights: ReadonlyMap<string, number>, id: string) => weights.get(id) ?? 1;

const marked = ({ marks }: Shape, end: 'start' | 'end') =>
  new Set(marks.filter((mark) => mark.end === end).map((mark) => mark.point));

/**
 * Where dots set off: with any point marked as a start, the marked ones alone, one no line leaves included, as in v3
 * (the owner's card of 24 December 2026: "Marking a start gives you full control"). With none, each point with a way on
 * that no line enters. Where lines that run both ways or go round leave no such point, the lead's start, or failing a
 * way on from there, the first point that has one. v3, which had no lead's start on a network, let dots out at every
 * point with a way on (SwarmEngine.js:1212).
 */
function startsOf(shape: Shape, ways: readonly Way[], on: ReadonlyMap<string, WaysOn>): string[] {
  const marks = marked(shape, 'start');
  const ids = shape.points.map((point) => point.id);
  const chosen = ids.filter((id) => marks.has(id));
  if (chosen.length > 0) return chosen;
  const entered = new Set(ways.map((way) => way.to));
  const starts = ids.filter((id) => on.has(id) && !entered.has(id));
  if (starts.length > 0) return starts;
  const { leadStart } = shape;
  const only = leadStart !== null && on.has(leadStart) ? leadStart : ids.find((id) => on.has(id));
  return only === undefined ? [] : [only];
}

/**
 * Where journeys end: each point the author marks as an end, and each no line leaves. With none marked, a point at the
 * end of a single line ends them too, or dots on lines that run both ways would turn back there for ever (DEF-77).
 */
function endsOf(shape: Shape, on: ReadonlyMap<string, WaysOn>): Set<string> {
  const ends = marked(shape, 'end');
  const lines = new Map<string, number>();
  for (const { from, to } of shape.lines) for (const id of [from, to]) lines.set(id, (lines.get(id) ?? 0) + 1);
  const single = ends.size === 0;
  for (const [id, count] of lines) if (!on.has(id) || (single && count === 1)) ends.add(id);
  return ends;
}

/**
 * Which ways lead to an end, worked back from the ends. A way leads on through its far point when any way on from there
 * but its own way back does; so a point is gone back through at most twice, however many lines meet there.
 */
function reachingEnd(ways: readonly Way[], on: ReadonlyMap<string, WaysOn>, ends: ReadonlySet<string>): boolean[] {
  const into = new Map<string, number[]>();
  ways.forEach((way, index) => {
    const list = into.get(way.to);
    if (list) list.push(index);
    else into.set(way.to, [index]);
  });
  const reaches = ways.map((way) => ends.has(way.to));
  const found = new Map<string, number[]>();
  const next = ways.flatMap((_, index) => (item(reaches, index) ? [index] : []));
  for (let way = next.pop(); way !== undefined; way = next.pop()) {
    const { from } = item(ways, way);
    const known = found.get(from) ?? [];
    if (known.length === 2) continue;
    found.set(from, [...known, way]);
    for (const each of into.get(from) ?? []) {
      const turnsBack = item(ways, each).back === way && on.get(from)?.ways.length !== 1;
      if (item(reaches, each) || turnsBack) continue;
      reaches[each] = true;
      next.push(each);
    }
  }
  return reaches;
}

/** A route as a network a crowd can walk. A route with no lines has no starts, so lets no dot out. */
export function networkOf(shape: Shape, weights: Weights): Network {
  const steps = waysOut(shape.lines);
  const ways: { lineId: string; from: string; to: string; saved: boolean; back: number }[] = [];
  const first = new Map<string, number>();
  const on = new Map<string, WaysOn>();
  for (const [from, out] of steps) {
    const numbers = out.map((step) => {
      const number = ways.length;
      const back = first.get(step.lineId) ?? -1;
      if (back >= 0) item(ways, back).back = number;
      else first.set(step.lineId, number);
      ways.push({ lineId: step.lineId, from, to: step.to, saved: step.forward, back });
      return number;
    });
    const own = out.map((step) => weightIn(weights.lines, step.lineId));
    on.set(from, { ways: numbers, weights: own, choice: choiceOf(own) });
  }
  const starts = ways.length > 0 ? startsOf(shape, ways, on) : [];
  const startWeights = starts.map((id) => weightIn(weights.starts, id));
  const ends = endsOf(shape, on);
  const reachesEnd = reachingEnd(ways, on, ends);
  return { ways, on, starts, startWeights, startChoice: choiceOf(startWeights), ends, reachesEnd };
}

/** Whether any dot's journey can end: false only where no start leads to an end (DEF-93's one true condition). */
export function anyJourneyEnds({ starts, on, reachesEnd }: Network): boolean {
  return starts.some((id) => on.get(id)?.ways.some((way) => item(reachesEnd, way)) ?? true);
}

interface Share {
  /** Its exact share, 0 to 1, and the whole percentage to show, which add up to 100. */
  readonly share: number;
  readonly percent: number;
}

/** What share of the dots sets off at each start. */
export function startShares({ starts, startWeights }: Network): (Share & { readonly pointId: string })[] {
  const shares = sharesOf(startWeights);
  const percents = percentsOf(shares);
  return starts.map((pointId, i) => ({ pointId, share: item(shares, i), percent: item(percents, i) }));
}

/**
 * What share of the dots that came to a point by a line takes each way on: of those that set off there, when `cameBy`
 * is null. The way back is left out unless it is the only one, as the walk leaves it out (DEF-77.3: v3 showed 34, 33
 * and 33 where dots split evenly between two). None at an end, unless the dots set off from it.
 */
export function sharesOn(
  { ways, on, ends }: Network,
  pointId: string,
  cameBy: string | null,
): (Share & { readonly lineId: string; readonly to: string })[] {
  const out = on.get(pointId);
  if (out === undefined || (cameBy !== null && ends.has(pointId))) return [];
  const all = out.ways.map((way, i) => ({ way: item(ways, way), weight: item(out.weights, i) }));
  const onward = all.filter(({ way }) => way.lineId !== cameBy);
  const taken = onward.length > 0 ? onward : all;
  const shares = sharesOf(taken.map(({ weight }) => weight));
  const percents = percentsOf(shares);
  return taken.map(({ way }, i) => {
    return { lineId: way.lineId, to: way.to, share: item(shares, i), percent: item(percents, i) };
  });
}
