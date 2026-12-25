// CORE-06: the store's commands for drawing a route (the plan's §8, A19). Each wraps one of the graph's edits
// (src/core/model/commands/graph.ts) as a `Command`: the words of its undo step, the route it works on, and the
// selection after it. A point the pen adds or reaches becomes the selection, alone, so the pen's point is always the
// selection's last point; every other edit keeps the selection. An edit the route cannot take is the store's
// `refused-edit`, carrying the core's refusal; a route the project does not hold is `missing`. An edit that changes
// nothing gives back what it found, so the store makes no step; the limits are the store's check, never these.
import { LIMITS } from '../../core/config/limits';
import * as editing from '../../core/model/commands/editing';
import * as graph from '../../core/model/commands/graph';
import type { EditRefusal, PenTarget, Place } from '../../core/model/commands/graph';
import type { Route } from '../../core/model/scene';
import { leadWalk } from '../../core/timing/walk';
import type { Command, Current, Refusal } from '../store/command';

type Line = Route['lines'][number];
type Mark = Route['marks'][number];
type Point = Route['points'][number];

const refusedEdit = (refusal: EditRefusal): Refusal => ({ why: 'refused-edit', refusal });

/**
 * `current` with route `routeId` changed by `edit`, which gives the new route and the point to select (or none, to
 * keep the selection). The same `current` when the edit gave back the same route and selects nothing.
 */
function onRoute(
  current: Current,
  routeId: string,
  edit: (route: Route) => { route: Route; select: readonly string[] | null } | EditRefusal,
): Current | Refusal {
  const scene = current.project.scene;
  const route = scene.routes.find((each) => each.id === routeId);
  if (route === undefined) return { why: 'missing', what: `route ${routeId}` };
  const result = edit(route);
  if (graph.isRefusal(result)) return refusedEdit(result);
  const selection = result.select === null ? current.selection : { route: routeId, points: result.select };
  if (result.route === route && selection === current.selection) return current;
  const routes = result.route === route ? scene.routes : scene.routes.map((each) => (each === route ? result.route : each));
  const project = routes === scene.routes ? current.project : { ...current.project, scene: { ...scene, routes } };
  return { project, selection };
}

/** An edit that keeps the selection. */
const keeping = (result: Route | EditRefusal) => (graph.isRefusal(result) ? result : { route: result, select: null });

/** A new point at `place`, after the route's others, and selected; a route's first point becomes the lead's start. */
export function addPoint(routeId: string, place: Place): Command {
  return {
    label: 'Add point',
    apply: (current, { nextId }) =>
      onRoute(current, routeId, (route) => {
        const added = graph.addPoint(route, nextId, place);
        return { route: added.route, select: [added.point] };
      }),
  };
}

/** How far from the last point of a run a new one stands, each way, in image fractions (CORE-07 stage 5). */
const NEXT_POINT_STEP = 0.05;

/** The ways a new point may stand from the last, the first that is free taken: right and down, then the way that
 *  turns back from the picture's right edge, its foot or its corner, then straight across or down. */
const WAYS = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [0, 1], [-1, 0], [0, -1]] as const;

/**
 * The place NEXT_POINT_STEP from `from` that is on the picture and holds none of `points`, so however many are added in
 * a row each is seen by itself; further out by whole steps where all round it is taken, and `from` itself where every
 * place is. From a point off the picture, anywhere a point may stand will do.
 */
function placeAside(points: Route['points'], from: { readonly x: number; readonly y: number }) {
  const onPicture = (at: number) => at >= 0 && at <= 1;
  const [least, most] =
    onPicture(from.x) && onPicture(from.y) ? [0, 1] : [LIMITS.coordinateMin, LIMITS.coordinateMax];
  const allowed = (at: number) => at >= least && at <= most;
  for (let far = NEXT_POINT_STEP; far <= 1; far += NEXT_POINT_STEP) {
    for (const [across, down] of WAYS) {
      const x = from.x + across * far;
      const y = from.y + down * far;
      const taken = (each: { readonly x: number; readonly y: number }) =>
        Math.max(Math.abs(each.x - x), Math.abs(each.y - y)) < NEXT_POINT_STEP / 2;
      if (allowed(x) && allowed(y) && !points.some(taken)) return { x, y };
    }
  }
  return { x: from.x, y: from.y };
}

/**
 * A stop put in after point `afterId`, and selected, with no place asked for (CORE-07 stage 5, the outline's "Add
 * point"; v3's outline put one after the waypoint chosen). On the line the lead walks first from that point, else the
 * first saved line from it, it goes halfway between the line's two ends, so the run goes on through it and never
 * forks, as the pen would from a point in the middle; with no line onward it is joined from the point and stands
 * NEXT_POINT_STEP right and down of it, or the nearest way that is free (`placeAside`). With `afterId` null, the route
 * having no points, it stands in the middle of the picture.
 */
export function addPointAfter(routeId: string, afterId: string | null): Command {
  return {
    label: 'Add point',
    apply: (current, { nextId }) =>
      onRoute(current, routeId, (route) => {
        if (afterId === null) {
          const added = graph.addPoint(route, nextId, { x: 0.5, y: 0.5, kind: 'stop' });
          return { route: added.route, select: [added.point] };
        }
        const placeOf = (id: string) => route.points.find((point) => point.id === id);
        const after = placeOf(afterId);
        if (after === undefined) return { refused: 'no-such-point', id: afterId };
        const onward = leadWalk(route).walked.find((line) => line.from === afterId)?.lineId;
        const line = route.lines.find((each) => (onward === undefined ? each.from === afterId : each.id === onward));
        const far = line === undefined ? undefined : placeOf(line.from === afterId ? line.to : line.from);
        if (line !== undefined && far !== undefined) {
          const middle = { x: (after.x + far.x) / 2, y: (after.y + far.y) / 2, kind: 'stop' } as const;
          const split = editing.splitLine(route, nextId, line.id, middle);
          return graph.isRefusal(split) ? split : { route: split.route, select: [split.point] };
        }
        const place = { ...placeAside(route.points, after), kind: 'stop' } as const;
        const step = graph.penStep(route, nextId, afterId, { place });
        return graph.isRefusal(step) ? step : { route: step.route, select: [step.pen] };
      }),
  };
}

/** A one-way line from `from` to `to`; two points joined already, either way, are refused. */
export function joinPoints(routeId: string, from: string, to: string): Command {
  return {
    label: 'Join points',
    apply: (current, { nextId }) => onRoute(current, routeId, (route) => keeping(graph.joinPoints(route, nextId, from, to))),
  };
}

/**
 * One step of the pen standing on `pen` (or on nothing): a new point at a place, chained from the pen point, or a
 * point of the route, joined from it. The point the pen moves to becomes the selection, even when nothing is added.
 */
export function penStep(routeId: string, pen: string | null, target: PenTarget): Command {
  return {
    label: 'place' in target ? 'Add point' : 'Join points',
    apply: (current, { nextId }) =>
      onRoute(current, routeId, (route) => {
        const step = graph.penStep(route, nextId, pen, target);
        return graph.isRefusal(step) ? step : { route: step.route, select: [step.pen] };
      }),
  };
}

/** A line set to run one way, from its first point to its second, or both ways. */
export function setDirection(routeId: string, lineId: string, direction: Line['direction']): Command {
  return {
    label: direction === 'one way' ? 'Make line one way' : 'Make line two-way',
    apply: (current) => onRoute(current, routeId, (route) => keeping(graph.setDirection(route, lineId, direction))),
  };
}

/** A line's ends swapped, one way or both ways; its id, place, direction and speed kept. */
export function reverseLine(routeId: string, lineId: string): Command {
  return {
    label: 'Reverse line',
    apply: (current) => onRoute(current, routeId, (route) => keeping(graph.reverseLine(route, lineId))),
  };
}

/**
 * Lines hidden or shown as one step (CORE-13.8): the line's menu names one, the stop panel's switch every line of a
 * way out; a line already so is left as it is, and a line the route does not hold refuses the whole.
 */
export function setLinesHidden(routeId: string, lineIds: readonly string[], hidden: boolean): Command {
  return {
    label: hidden ? 'Hide line' : 'Show line',
    apply: (current) =>
      onRoute(current, routeId, (route) =>
        keeping(
          lineIds.reduce<Route | EditRefusal>(
            (edited, lineId) => (graph.isRefusal(edited) ? edited : graph.setLineHidden(edited, lineId, hidden)),
            route,
          ),
        ),
      ),
  };
}

/** The point the lead walks from. */
export function setLeadStart(routeId: string, pointId: string): Command {
  return {
    label: 'Set lead start',
    apply: (current) => onRoute(current, routeId, (route) => keeping(graph.setLeadStart(route, pointId))),
  };
}

/** A point marked as a start or an end. */
export function markPoint(routeId: string, pointId: string, end: Mark['end']): Command {
  return {
    label: end === 'start' ? 'Mark as start' : 'Mark as end',
    apply: (current) => onRoute(current, routeId, (route) => keeping(graph.markPoint(route, pointId, end))),
  };
}

/** A point's start or end mark taken off. */
export function unmarkPoint(routeId: string, pointId: string, end: Mark['end']): Command {
  return {
    label: end === 'start' ? 'Remove start mark' : 'Remove end mark',
    apply: (current) => onRoute(current, routeId, (route) => keeping(graph.unmarkPoint(route, pointId, end))),
  };
}

/** A point made a stop or a bend, its label and pause kept. */
export function setKind(routeId: string, pointId: string, kind: Point['kind']): Command {
  return {
    label: kind === 'stop' ? 'Make stop' : 'Make bend',
    apply: (current) => onRoute(current, routeId, (route) => keeping(graph.setKind(route, pointId, kind))),
  };
}

/** "Delete point" or "Delete points", by how many are named. */
const byCount = (ids: readonly string[], one: string, many: string) => (new Set(ids).size === 1 ? one : many);

/**
 * Points deleted one at a time, in the order given: a point between one line in and one line out closes up, otherwise
 * its lines go with it. The selection is kept; the store drops what went.
 */
export function deletePoints(routeId: string, ids: readonly string[]): Command {
  return {
    label: byCount(ids, 'Delete point', 'Delete points'),
    apply: (current) => onRoute(current, routeId, (route) => keeping(editing.deletePoints(route, ids))),
  };
}

/** A line deleted; its points stay. */
export function deleteLine(routeId: string, lineId: string): Command {
  return {
    label: 'Delete line',
    apply: (current) => onRoute(current, routeId, (route) => keeping(editing.deleteLine(route, lineId))),
  };
}

/** A point inserted on a line at `place`, and selected alone; the line's second half goes straight after it. */
export function splitLine(routeId: string, lineId: string, place: Place): Command {
  return {
    label: 'Insert point',
    apply: (current, { nextId }) =>
      onRoute(current, routeId, (route) => {
        const split = editing.splitLine(route, nextId, lineId, place);
        return graph.isRefusal(split) ? split : { route: split.route, select: [split.point] };
      }),
  };
}

/**
 * Points moved by `dx` and `dy` in image fractions, unclamped: the page works out the amounts (v3's nudge sizes and
 * its clamp). The selection is kept. A drag moves through `store.begin`, one undo step a gesture.
 */
export function movePoints(routeId: string, ids: readonly string[], dx: number, dy: number): Command {
  return {
    label: byCount(ids, 'Move point', 'Move points'),
    apply: (current) => onRoute(current, routeId, (route) => keeping(editing.movePoints(route, ids, dx, dy))),
  };
}

/**
 * A drag's points placed: each at its place when the drag began plus one offset in image fractions, unclamped
 * (editing.placePoints). The pointer's binding (gesture.ts) applies it in its gesture at every move, under movePoints'
 * words. The selection is kept.
 */
export function placePoints(routeId: string, starts: readonly editing.Start[], dx: number, dy: number): Command {
  return {
    label: byCount(
      starts.map((start) => start.id),
      'Move point',
      'Move points',
    ),
    apply: (current) => onRoute(current, routeId, (route) => keeping(editing.placePoints(route, starts, dx, dy))),
  };
}

/** The named points copied, with the lines between them; the copies become the selection, the last copy last. */
export function duplicatePoints(routeId: string, ids: readonly string[]): Command {
  return {
    label: 'Duplicate',
    apply: (current, { nextId }) =>
      onRoute(current, routeId, (route) => {
        const copied = editing.duplicatePoints(route, nextId, ids);
        if (graph.isRefusal(copied)) return copied;
        return { route: copied.route, select: copied.points.length === 0 ? null : copied.points };
      }),
  };
}
