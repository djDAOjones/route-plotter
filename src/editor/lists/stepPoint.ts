// CORE-07 stage 5: a point moved along its run and what happened said, moved out of ./Lists.tsx so the outline's Alt with
// an arrow key moves a point by the same way and in the same words as the points list's drag, key and buttons do. It
// takes the route's id, as the outline moves a point of a route that need not be the one chosen.
import { travelOrder } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import type { Announce } from '../kit/announce';
import type { Store } from '../store/store';
import { reorderPoint } from './commands';
import { notMovedWords, pointMovedWords, pointName } from './listLogic';

/** A refusal's words for the announcer. */
export const refused = (what: string): string => `Could not ${what}: try again, or press Undo if something changed.`;

/** Point `id`'s name in the points list, at its row in the travel order `rows` of `route`; "Point" for none. */
export function rowName(route: Route, rows: readonly string[], id: string | undefined): string {
  const point = route.points.find((each) => each.id === id);
  return point === undefined ? 'Point' : pointName(point.kind, rows.indexOf(point.id), point.label);
}

/**
 * Point `pointId` on route `routeId` moved `steps` places along its run (D324), through the store, and what happened
 * said: its name before and after, or why it did not move. Gives back its row now, or -1 when it did not move.
 */
export function stepPoint(store: Store, announce: Announce, routeId: string, pointId: string, steps: number): number {
  const routeNow = () => store.getState().project.scene.routes.find((each) => each.id === routeId);
  const route = routeNow();
  if (route === undefined) return -1;
  const name = rowName(route, travelOrder(route), pointId);
  const outcome = store.dispatch(reorderPoint(route.id, pointId, steps));
  if (!outcome.ok) {
    const refusal = outcome.refusal;
    announce(refusal.why === 'refused-order' ? notMovedWords(name, refusal.refusal) : refused('move the point'));
    return -1;
  }
  const now = routeNow();
  if (!outcome.changed || now === undefined) return -1;
  const rows = travelOrder(now);
  const to = rows.indexOf(pointId);
  const point = now.points.find((each) => each.id === pointId);
  announce(pointMovedWords(name, steps, point === undefined ? 'Point' : pointName(point.kind, to, '')));
  return to;
}
