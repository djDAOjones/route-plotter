// CORE-12 stage 6: a point moved along its own run, the points list's reorder (D324, the owner's "Move along its
// route", option A of the plan), keeping the held lines DEF-54, DEF-55 and DEF-73. It is not v3's meaning in two ways
// the owner accepted (CORE-12.A96, A97): a bend is a place of its own, and a line's look and speed stay with the place
// on the run, where v3 moved a stop with the bends after it and kept the look on the stop. A route is a graph, so a
// point's place in the list is its place in the lead's travel, never its place in `points`. A run is a stretch of the
// lead's walk with no fork or join inside it; a point on one swaps places with its neighbour there, and a fork or a
// join stays where it is, as does every run that leaves or meets it, the lead reaching it or not. The swap relabels the
// two points in every line, in the lead's start and in the marks, so each line keeps its id, place in `lines`,
// direction and speed, and each point its own place on the picture and its settings: the route is drawn through the
// moved point's place one stop sooner or later. A relabelling keeps the graph's shape, so the walk is the same walk
// with the two names swapped. Pure, as graph.ts's edits are: a move the route cannot take gives back an `OrderRefusal`,
// and a move of no places gives back the same route.
import { leadWalk } from '../../timing/walk';
import type { Route } from '../scene';

/** A point where the route splits (a fork) or where lines meet (a join), or the lead's start that a line from a point
 *  the lead never reaches comes into (`from-unreached`): one line in and one out, so no join, yet it keeps its place so
 *  that line keeps its end (the review of #266, finding 1; the owner's "Reword in stage 7 (Recommended)"). */
export type Branch = 'fork' | 'join' | 'from-unreached';

/** Which way along a run: `before` is towards the lead's start (up the list), `after` away from it (down). */
type Side = 'before' | 'after';

/** Why a point did not move; the route given back is the one given. Each carries what the list needs to say why. */
export type OrderRefusal =
  /** The route holds no point with this id. */
  | { readonly refused: 'no-such-point'; readonly id: string }
  /** The lead never reaches the point (or the route has no lead start), so it stands on no run. */
  | { readonly refused: 'not-reached'; readonly id: string }
  /** The point is a fork or a join itself, or the start a line from an unreached point comes into: it stays put. */
  | { readonly refused: 'branch'; readonly id: string; readonly branch: Branch }
  /** The point next to it on that side, `id`, is a fork or a join, which keeps its place. */
  | { readonly refused: 'next-to-branch'; readonly id: string; readonly side: Side; readonly branch: Branch }
  /** The point is first (`before`) or last (`after`) on its run: the lead's start, a loop's closing end, a dead end. */
  | { readonly refused: 'end-of-run'; readonly id: string; readonly side: Side }
  /** The number of places asked is not a whole number. */
  | { readonly refused: 'not-whole-steps'; readonly steps: number };

/** Whether a move gave back a refusal rather than a route: the test a caller makes before it uses the result. */
export const isOrderRefusal = (result: Route | OrderRefusal): result is OrderRefusal => 'refused' in result;

type WalkedLine = ReturnType<typeof leadWalk>['walked'][number];

/** What a move reads of a route once: the walked lines into and out of each point, and how many of all the route's
 *  lines come into and go out of each. */
interface Runs {
  readonly route: Route;
  readonly into: ReadonlyMap<string, readonly WalkedLine[]>;
  readonly outOf: ReadonlyMap<string, readonly WalkedLine[]>;
  readonly entering: ReadonlyMap<string, number>;
  readonly leaving: ReadonlyMap<string, number>;
  /** The lead's start, when a line from a point the lead never reaches comes into it; else null. */
  readonly metFromUnreached: string | null;
}

function readRuns(route: Route): Runs {
  const walk = leadWalk(route);
  const into = new Map<string, WalkedLine[]>();
  const outOf = new Map<string, WalkedLine[]>();
  const push = (map: Map<string, WalkedLine[]>, at: string, line: WalkedLine) => {
    const list = map.get(at);
    if (list) list.push(line);
    else map.set(at, [line]);
  };
  for (const line of walk.walked) {
    push(outOf, line.from, line);
    push(into, line.to, line);
  }
  // Every line has a way it runs, whether or not the lead walks it (Codex round 1 on stage 6: a join one of whose arms
  // the lead never reaches is a join still): a walked line the way the lead walks it; a one-way line its own way; a
  // two-way line the lead leaves out closes a loop, so it runs back from the point the lead reached later to the one
  // it reached sooner, as a one-way loop's closing line does. A two-way line with an end the lead never reaches has
  // neither end reached (the lead would walk it from the one it reached), so its way changes no move.
  const reachedAt = new Map<string, number>();
  if (route.leadStart !== null) reachedAt.set(route.leadStart, 0);
  for (const line of walk.walked) if (!reachedAt.has(line.to)) reachedAt.set(line.to, reachedAt.size);
  const walkedIds = new Set(walk.walked.map((line) => line.lineId));
  const entering = new Map<string, number>();
  const leaving = new Map<string, number>();
  const runs = (from: string, to: string) => {
    leaving.set(from, (leaving.get(from) ?? 0) + 1);
    entering.set(to, (entering.get(to) ?? 0) + 1);
  };
  for (const line of walk.walked) runs(line.from, line.to);
  for (const line of route.lines) {
    if (walkedIds.has(line.id)) continue;
    const later = (reachedAt.get(line.from) ?? -1) > (reachedAt.get(line.to) ?? -1);
    if (line.direction === 'both ways' && !later) runs(line.to, line.from);
    else runs(line.from, line.to);
  }
  // A line from a point the lead never reaches into its start would move with the start: the start keeps its place,
  // for a reason of its own, as only a line comes in. A loop's closing line into the start, from a point the lead
  // reaches, closes the run on itself.
  const start = route.leadStart;
  const outsider = (line: Route['lines'][number]) => line.to === start && !reachedAt.has(line.from);
  const metFromUnreached = start !== null && route.lines.some(outsider) ? start : null;
  return { route, into, outOf, entering, leaving, metFromUnreached };
}

/**
 * Whether a point is a fork or a join, or neither, by the route's shape, whatever the lead reaches: two of the route's
 * lines going out of it make a fork, else two coming into it a join (each line running the way Runs says). So a point
 * a loop's closing line meets, or a line from a point the lead never reaches, is a branch, though the lead walks one
 * line into it and one out. Else the lead's start such a line comes into keeps its place too, as `from-unreached`.
 */
function branchOf(runs: Runs, id: string): Branch | null {
  if ((runs.leaving.get(id) ?? 0) >= 2) return 'fork';
  if ((runs.entering.get(id) ?? 0) >= 2) return 'join';
  if (id === runs.metFromUnreached) return 'from-unreached';
  return null;
}

/** The point next to `id` on its run on `side`: the one walked line's other end, if there is one. */
function neighbour(runs: Runs, id: string, side: Side): string | undefined {
  const line = (side === 'before' ? runs.into.get(id) : runs.outOf.get(id))?.[0];
  return line === undefined ? undefined : side === 'before' ? line.from : line.to;
}

/** Why `id` cannot move at all, or null: it is missing, the lead never reaches it, or it is a branch. */
function ownRefusal(runs: Runs, id: string): OrderRefusal | null {
  const { route } = runs;
  if (!route.points.some((point) => point.id === id)) return { refused: 'no-such-point', id };
  const reached = route.leadStart !== null && (id === route.leadStart || runs.into.has(id));
  if (!reached) return { refused: 'not-reached', id };
  const branch = branchOf(runs, id);
  return branch === null ? null : { refused: 'branch', id, branch };
}

/** How far a point may move along its run, each way, for the list (a drag's drop, the Move buttons). */
export interface Span {
  /** The points it may take the place of going up, nearest first: a move of n places up lands at `up[n - 1]`'s. */
  readonly up: readonly string[];
  /** The same going down. */
  readonly down: readonly string[];
  /** Why it can go no further up than `up` allows: the refusal of the next step up. */
  readonly upStop: OrderRefusal;
  /** Why it can go no further down. */
  readonly downStop: OrderRefusal;
}

/** The run's points on `side` of `id` it may pass, nearest first, and why it can pass no more. */
function reach(runs: Runs, id: string, side: Side): { places: string[]; stop: OrderRefusal } {
  const places: string[] = [];
  // Each neighbour is a non-branch point first reached from the last (the walk is a depth-first search with no cycle),
  // so the chain ends; the bound only guards a route the model would refuse.
  for (let at = id; places.length < runs.route.points.length; ) {
    const next = neighbour(runs, at, side);
    if (next === undefined) return { places, stop: { refused: 'end-of-run', id, side } };
    const branch = branchOf(runs, next);
    if (branch !== null) return { places, stop: { refused: 'next-to-branch', id: next, side, branch } };
    places.push(next);
    at = next;
  }
  return { places, stop: { refused: 'end-of-run', id, side } };
}

function spanOf(runs: Runs, id: string): Span {
  const own = ownRefusal(runs, id);
  if (own !== null) return { up: [], down: [], upStop: own, downStop: own };
  const up = reach(runs, id, 'before');
  const down = reach(runs, id, 'after');
  return { up: up.places, down: down.places, upStop: up.stop, downStop: down.stop };
}

/** How far point `pointId` may move up and down its run, and why no further; none either way for a point that cannot
 *  move, each way's stop then saying why. */
export const runSpan = (route: Route, pointId: string): Span => spanOf(readRuns(route), pointId);

/**
 * The route's point ids in the order the lead first reaches them: its start, then each walked line's far end as the
 * walk first reaches it, so each run stands together, a fork's runs one after the other; then the points the lead
 * never reaches, in their saved order. The points list shows a route's points in this order.
 */
export function travelOrder(
  route: Pick<Route, 'lines' | 'leadStart'> & { readonly points: readonly { readonly id: string }[] },
): string[] {
  const held = new Set(route.points.map((point) => point.id));
  const order = new Set<string>();
  if (route.leadStart !== null && held.has(route.leadStart)) order.add(route.leadStart);
  for (const line of leadWalk(route).walked) if (held.has(line.to)) order.add(line.to);
  for (const point of route.points) order.add(point.id);
  return [...order];
}

/** `route` with each id `rename` names relabelled in every line, the lead's start and the marks; the rest the same. */
function relabelled(route: Route, rename: ReadonlyMap<string, string>): Route {
  const to = (id: string) => rename.get(id) ?? id;
  const lines = route.lines.map((line) =>
    rename.has(line.from) || rename.has(line.to) ? { ...line, from: to(line.from), to: to(line.to) } : line,
  );
  const marks = route.marks.map((mark) => (rename.has(mark.point) ? { ...mark, point: to(mark.point) } : mark));
  const leadStart = route.leadStart === null ? null : to(route.leadStart);
  return { ...route, lines, marks, leadStart };
}

/**
 * Point `pointId` moved `steps` places along its run: negative up (towards the lead's start), positive down. It is the
 * same as that many single swaps with the neighbour, done at once: the points it passes each move one place back
 * towards where it was. A move any step of which would be refused is refused whole, by that step's refusal, and the
 * route is left as it was; a move of no places gives back the same route.
 */
export function movePointAlong(route: Route, pointId: string, steps: number): Route | OrderRefusal {
  if (!Number.isInteger(steps)) return { refused: 'not-whole-steps', steps };
  if (steps === 0) return route;
  const span = runSpan(route, pointId);
  const passed = steps < 0 ? span.up : span.down;
  const count = Math.abs(steps);
  if (count > passed.length) return steps < 0 ? span.upStop : span.downStop;
  // The names along the run, the point's own first, by the place each stands at: the single swaps leave the point's
  // name at the last place and each passed point's name at the place one nearer where the point was, so each place's
  // name becomes the next one's along the chain, and the last place's the point's.
  const chain = [pointId, ...passed.slice(0, count)];
  const rename = new Map<string, string>();
  chain.forEach((id, i) => {
    rename.set(id, chain[i + 1] ?? pointId);
  });
  return relabelled(route, rename);
}
