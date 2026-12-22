// CORE-07 stage 1: the outline's rows, apart from the page, so they are proved in Node. A pure list of the rows shown:
// the scene; under it each route, by its place in the drawing order; under an open route its points, stops and bends,
// in the points list's order (travelOrder, the lead's travel) and by the lists' own names (../lists/listLogic.ts), so
// the outline and the lists never call a thing two ways (J-02). A row under a closed row is not listed: whether a row
// is open is held by its key, which the caller keeps, so a route of 10,000 points costs one row until it is opened.
// Each row carries what a tree row says: its level, its place in its set, open or closed, selected or not; a point its
// place, exact and as a percentage to two places (W-02), and a stop its pause. Features' rows (CORE-07's "later, each
// added feature") will stand as more kinds under a route or the scene; nothing here assumes the kinds are closed.
import type { Project } from '../../adapters/io/format';
import { travelOrder } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import { pointName, routeName } from '../lists/listLogic';
import type { Selection } from '../store/selection';
import { outlineKey } from './outlineKeys';

/** The scene's one row's key. */
export const SCENE_KEY = outlineKey('scene');

/** A point's place: the saved fractions, exact, and each as a percentage of the picture to two places. */
interface OutlinePlace {
  readonly x: number;
  readonly y: number;
  readonly xShown: number;
  readonly yShown: number;
}

/** One row of the outline as shown. */
export interface OutlineRow {
  readonly key: string;
  readonly kind: 'scene' | 'route' | 'stop' | 'bend';
  readonly name: string;
  /** 1 for the scene, 2 for a route, 3 for a point: a tree row's level. */
  readonly level: number;
  /** The key of the row it stands under; null for the scene. */
  readonly parent: string | null;
  /** Its place among the rows under the same parent, from 1, and how many there are. */
  readonly posInSet: number;
  readonly setSize: number;
  /** Open or closed for a row with rows under it; null for one that has none. */
  readonly open: boolean | null;
  /** The chosen route's row, and each selected point's. */
  readonly selected: boolean;
  readonly routeId: string | null;
  readonly pointId: string | null;
  /** How many routes the scene has, or points a route has; null for a point. */
  readonly holds: number | null;
  /** A point's place; null for the scene and a route. */
  readonly place: OutlinePlace | null;
  /** A stop's pause in milliseconds; null for a bend (its pause is not used), the scene and a route. */
  readonly pauseMs: number | null;
}

/** A fraction of the picture as a percentage to two places (W-02, v3's `percentLabel`). */
const shown = (fraction: number): number => Math.round(fraction * 100 * 100) / 100;

const routeKeyOf = (route: Pick<Route, 'id'>) => outlineKey('route', route.id);

/** Each route's point rows, none selected, kept while the store keeps the route object, which a change to it replaces
 *  (as the points list keeps its travel order): a key pressed or a choice made on 10,000 points walks no route again. */
const pointRowsOf = new WeakMap<Route, readonly OutlineRow[]>();

function plainRows(route: Route): readonly OutlineRow[] {
  const known = pointRowsOf.get(route);
  if (known !== undefined) return known;
  const byId = new Map(route.points.map((point) => [point.id, point]));
  const order = travelOrder(route);
  const rows = order.flatMap((id, index) => {
    const point = byId.get(id);
    if (point === undefined) return [];
    const row: OutlineRow = {
      key: outlineKey('point', route.id, point.id),
      kind: point.kind,
      name: pointName(point.kind, index, point.label),
      level: 3,
      parent: routeKeyOf(route),
      posInSet: index + 1,
      setSize: order.length,
      open: null,
      selected: false,
      routeId: route.id,
      pointId: point.id,
      holds: null,
      place: { x: point.x, y: point.y, xShown: shown(point.x), yShown: shown(point.y) },
      pauseMs: point.kind === 'stop' ? point.pauseMs : null,
    };
    return [row];
  });
  pointRowsOf.set(route, rows);
  return rows;
}

function pointRows(route: Route, selection: Selection): readonly OutlineRow[] {
  const rows = plainRows(route);
  if (selection.route !== route.id || selection.points.length === 0) return rows;
  const picked = new Set(selection.points);
  return rows.map((row) => (row.pointId !== null && picked.has(row.pointId) ? { ...row, selected: true } : row));
}

/** The rows shown of `project` with `selection`, each row open whose key `open` holds. Nothing given changes. */
export function outlineRows(project: Project, selection: Selection, open: ReadonlySet<string>): OutlineRow[] {
  const { routes } = project.scene;
  const sceneOpen = open.has(SCENE_KEY);
  const rows: OutlineRow[] = [
    {
      key: SCENE_KEY,
      kind: 'scene',
      name: 'Scene',
      level: 1,
      parent: null,
      posInSet: 1,
      setSize: 1,
      open: routes.length === 0 ? null : sceneOpen,
      selected: false,
      routeId: null,
      pointId: null,
      holds: routes.length,
      place: null,
      pauseMs: null,
    },
  ];
  if (!sceneOpen) return rows;
  routes.forEach((route, index) => {
    const key = routeKeyOf(route);
    const routeOpen = open.has(key);
    rows.push({
      key,
      kind: 'route',
      name: routeName(index),
      level: 2,
      parent: SCENE_KEY,
      posInSet: index + 1,
      setSize: routes.length,
      open: route.points.length === 0 ? null : routeOpen,
      selected: selection.route === route.id,
      routeId: route.id,
      pointId: null,
      holds: route.points.length,
      place: null,
      pauseMs: null,
    });
    if (routeOpen) for (const row of pointRows(route, selection)) rows.push(row);
  });
  return rows;
}

/**
 * Where focus stands for `key` with the rows open that `open` holds: the key itself when its row is shown; the nearest
 * row shown above it when a closed row hides it (its route's, else the scene's); null when the project holds no such
 * row any more (a stale key: v3's outline dropped it too) or none was given.
 */
export function outlineFocus(project: Project, open: ReadonlySet<string>, key: string | null): string | null {
  if (key === null) return null;
  if (key === SCENE_KEY) return key;
  for (const route of project.scene.routes) {
    const routeKey = routeKeyOf(route);
    const atRoute = key === routeKey;
    const atPoint = !atRoute && route.points.some((point) => outlineKey('point', route.id, point.id) === key);
    if (!atRoute && !atPoint) continue;
    if (!open.has(SCENE_KEY)) return SCENE_KEY;
    return atPoint && !open.has(routeKey) ? routeKey : key;
  }
  return null;
}
