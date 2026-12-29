// CORE-07 stage 5: what the outline's own editing decides, apart from the page, so it is proved in Node: what its four
// buttons act on, which are off and the line that says so, and the row that takes focus once a route or points are
// deleted. OutlineEdit.tsx draws it.
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { travelOrder } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import { pointName, routeName } from '../lists/listLogic';
import type { Selection } from '../store/selection';
import { outlineKey } from './outlineKeys';
import { SCENE_KEY } from './outlineRows';

/** What the buttons act on now, and which of them are on. */
export interface EditNow {
  /** The line over the buttons: what is chosen, what Add point does, and why a button is off. */
  readonly words: string;
  /** The chosen route, and its chosen points; null with none chosen. */
  readonly route: Route | null;
  readonly points: readonly string[];
  /** The point Add point puts one after: the point chosen last, else the route's last; null in an empty route. */
  readonly after: string | null;
  readonly canAddRoute: boolean;
  readonly canAddPoint: boolean;
  /** The delete button's name: it counts the points where it would take more than one. */
  readonly deleteWords: string;
}

const inWords = (n: number) => n.toLocaleString('en-GB');

const orders = new WeakMap<Route, readonly string[]>();

/** Route `route`'s travel order, kept while the store keeps the route object, as outlineRows.ts keeps its rows: a
 *  choice made on 10,000 points walks no route again. */
function orderOf(route: Route): readonly string[] {
  const known = orders.get(route);
  if (known !== undefined) return known;
  const order = travelOrder(route);
  orders.set(route, order);
  return order;
}

const rowNames = new WeakMap<Route, ReadonlyMap<string, string>>();

/** Every point's name on `route`, kept as its order is: a point may have a line to every other, each named by its far
 *  end (lineNow.ts), and a search of the route for each would take 100 million looks at 10,000 points. */
function rowNamesOf(route: Route): ReadonlyMap<string, string> {
  const known = rowNames.get(route);
  if (known !== undefined) return known;
  const places = new Map(orderOf(route).map((id, index) => [id, index]));
  const names = new Map(route.points.map(({ id, kind }) => [id, pointName(kind, places.get(id) ?? -1, '')]));
  rowNames.set(route, names);
  return names;
}

/** Point `id` of `route` as its row names it, without a stop's label, which may be long: the row above shows it. */
export function rowNameOf(route: Route, id: string): string {
  return rowNamesOf(route).get(id) ?? pointName('stop', -1, '');
}

/** What is chosen in `project`, for the buttons and their line. */
export function editNow(project: Project, selection: Selection): EditNow {
  const { routes } = project.scene;
  const canAddRoute = routes.length < LIMITS.routes;
  const routesFull = canAddRoute ? '' : ` A project holds at most ${String(LIMITS.routes)} routes.`;
  const at = routes.findIndex((each) => each.id === selection.route);
  const route = routes[at] ?? null;
  if (route === null) {
    const words =
      routes.length === 0
        ? 'No routes yet. Add a route, then its points.'
        : `No route is chosen. Choose a route or a point above to add to it or delete it.${routesFull}`;
    return { words, route, points: [], after: null, canAddRoute, canAddPoint: false, deleteWords: 'Delete point' };
  }
  const { points } = selection;
  const order = orderOf(route);
  const after = points.at(-1) ?? order.at(-1) ?? null;
  const canAddPoint = routes.reduce((n, each) => n + each.points.length, 0) < LIMITS.points;
  const nameOf = (id: string | null) => rowNameOf(route, id ?? '');
  const named = routeName(at);
  const chosen =
    points.length > 1
      ? `${inWords(points.length)} points of ${named} are chosen.`
      : points.length === 1
        ? `${nameOf(after)} of ${named} is chosen.`
        : `${named} is chosen${after === null ? ' and has no points' : ''}.`;
  const where = after === null ? 'in the middle of the picture' : `after ${points.length === 1 ? 'it' : nameOf(after)}`;
  const adds = canAddPoint
    ? ` Add point puts a stop ${where}.`
    : ` A project holds at most ${inWords(LIMITS.points)} points.`;
  const choose = points.length === 0 && after !== null ? ' Choose a point to delete it.' : '';
  return {
    words: `${chosen}${adds}${choose}${routesFull}`,
    route,
    points,
    after,
    canAddRoute,
    canAddPoint,
    deleteWords: points.length > 1 ? `Delete ${inWords(points.length)} points` : 'Delete point',
  };
}

/** The key of the row that takes focus once points `gone` of `route` are deleted: the next left after them in the
 *  outline's order, else the one before, else the route's (v3's outline went the same way). */
export function rowAfterPoints(route: Route, gone: readonly string[]): string {
  const order = orderOf(route);
  const lost = new Set(gone);
  const last = order.reduce((at, id, index) => (lost.has(id) ? index : at), -1);
  const next = order[last + 1] ?? order.filter((id) => !lost.has(id)).at(-1);
  return next === undefined ? outlineKey('route', route.id) : outlineKey('point', route.id, next);
}

/** As `rowAfterPoints`, for route `id` deleted: the route after it, else the one before, else the scene's row. It is
 *  the route `removeRoute` then chooses, where the one deleted was chosen. */
export function rowAfterRoute(routes: readonly Pick<Route, 'id'>[], id: string): string {
  const at = routes.findIndex((each) => each.id === id);
  const next = routes[at + 1] ?? routes[at - 1];
  return next === undefined ? SCENE_KEY : outlineKey('route', next.id);
}
