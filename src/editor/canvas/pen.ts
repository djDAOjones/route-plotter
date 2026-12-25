// What a tap means, and the hold on the picture, moved whole out of ./dom.ts (a move only: no line of the code
// changed). The "points" its comments cite are the numbered points of ./dom.ts's header, kept whole there because
// other files cite them as "dom.ts point N": this is point 2's code (`penTap`, `toggleTap`) and point 5's
// `holdOnPicture`, which a drag, "Move", Duplicate and the nudge share. ./dom.ts still exports everything exported
// here.
import type { Start } from '../../core/model/commands/editing';
import type { Route } from '../../core/model/scene';
import type { Command } from '../store/command';
import type { Selection } from '../store/selection';
import type { Store } from '../store/store';
import { penStep, splitLine } from './commands';
import type { Tap } from './gesture';

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

type Now = Pick<ReturnType<Store['getState']>, 'project' | 'selection'>;

/**
 * The route the canvas works on (point 2, CORE-07 stage 3): the chosen route, the one the selection is on; with none
 * chosen, or one the project no longer holds, the scene's first, as before; undefined with no route.
 */
export function workedRoute({ project, selection }: Now): Route | undefined {
  const { routes } = project.scene;
  return routes.find((each) => each.id === selection.route) ?? routes[0];
}

/**
 * A plain tap on a point of a route other than the worked one (point 2, CORE-07 stage 3): that route chosen, with that
 * point alone selected, so the pen then stands on it; never a step. Null for any other tap.
 */
export function chooseTap(now: Now, tap: Tap): Selection | null {
  const route = workedRoute(now);
  const { alt, shift, meta } = tap.modifiers;
  const { under } = tap;
  if (route === undefined || alt || shift || meta || under?.kind !== 'point' || under.route === route.id) return null;
  return { route: under.route, points: [under.id] };
}

/** The pen's command for `tap` on the store as it is now (point 2), or null for none. */
export function penTap(now: Now, tap: Tap): Command | null {
  const { selection } = now;
  const route = workedRoute(now);
  if (route === undefined) return null;
  const { alt, shift, meta } = tap.modifiers;
  if (alt || shift || meta) return null;
  const pen = selection.route === route.id && selection.points.length === 1 ? (selection.points[0] ?? null) : null;
  const { under } = tap;
  if (under === null) return penStep(route.id, pen, { place: { x: clamp(tap.place.x), y: clamp(tap.place.y), kind: 'stop' } });
  if (under.kind === 'point' && under.route === route.id) return penStep(route.id, pen, { point: under.id });
  if (under.kind === 'line' && under.route === route.id && under.plus !== undefined && selection.route === route.id) {
    return splitLine(route.id, under.id, { x: under.plus.x, y: under.plus.y, kind: 'bend' });
  }
  return null;
}

/** The selection a tap with the platform's command key held leaves (point 2), or null where it means nothing. */
export function toggleTap({ selection }: Now, tap: Tap): Selection | null {
  const { alt, shift, meta } = tap.modifiers;
  const { under } = tap;
  if (!meta || alt || shift || under?.kind !== 'point') return null;
  // CORE-07 stage 3: any route's point, its route chosen; on another route than the chosen one, that point alone.
  const route = under.route;
  if (selection.route !== route) return { route, points: [under.id] };
  if (!selection.points.includes(under.id)) return { route, points: [...selection.points, under.id] };
  // The last one taken out leaves the route chosen, as Escape does (CORE-07 stage 5).
  return { route, points: selection.points.filter((id) => id !== under.id) };
}

/**
 * A drag's whole movement `dx`, `dy` (image fractions) held so that every point it moves, from `starts`, stays on the
 * picture, each axis on its own, as the tap's place is held to its edge (point 5, D237); the group keeps its shape.
 */
export function holdOnPicture(starts: readonly Start[], dx: number, dy: number): { readonly dx: number; readonly dy: number } {
  if (starts.length === 0) return { dx, dy };
  const held = (move: number, places: readonly number[]): number =>
    Math.min(Math.max(move, -Math.min(...places)), 1 - Math.max(...places));
  return { dx: held(dx, starts.map((start) => start.x)), dy: held(dy, starts.map((start) => start.y)) };
}
