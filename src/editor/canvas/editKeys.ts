// Escape's branch for the selection, the Editing keys and the nudge, moved whole out of ./dom.ts (a move only: no line
// of the code changed). The "points" its comments cite are the numbered points of ./dom.ts's header, kept whole there
// because other files cite them as "dom.ts point N": this is the code of points 4, 7 and 8. The nudge stays with the
// keys: `editKey` calls `nudgeSelected`, which needs the keys' `selectedOnRoute`; and the burst (`burst`, one instance,
// here only) is read and written by `endNudge`, `nudgeSelected` and `quietFromNow` alone. ./dom.ts still exports
// every value exported here; not the types `EscapePlace` and `EditAction`, which no file imports (the dead-code
// check refuses an export that nothing reads).
import { DUPLICATE_OFFSET } from '../../core/model/commands/editing';
import type { Store } from '../store/store';
import { routeName } from '../lists/listLogic';
import { deletePoints, duplicatePoints, movePoints } from './commands';
import { silent, zoomNow, type Say } from './live';
import { holdOnPicture, workedRoute } from './pen';
import { allSelected } from './words';

/** Where an Escape was pressed, as keydown.ts reads it. */
export interface EscapePlace {
  readonly typing: boolean;
  readonly dialogOpen: boolean;
}

/**
 * Escape's branch for the selection (point 4): true when it let go of the selected points and the key is taken. The
 * route stays chosen (CORE-07 stage 5, the owner's answer of 2026-12-24), so what comes next still works on it.
 * Nothing for a key already taken, typed text, an open dialog or an open drag, or with no point selected.
 */
export function escapeClears(
  press: { readonly key: string; readonly defaultPrevented: boolean },
  place: EscapePlace,
  drag: boolean,
  store: Pick<Store, 'getState' | 'select'>,
): boolean {
  if (press.key !== 'Escape' || press.defaultPrevented || drag || place.typing || place.dialogOpen) return false;
  const { selection } = store.getState();
  if (selection.points.length === 0) return false;
  store.select({ route: selection.route, points: [] });
  return true;
}

/** The Editing keys' actions (points 7 and 8), as the key table names them. */
export type EditAction = 'deleteSelection' | 'duplicate' | 'selectAll' | 'nudge' | 'nudgeFurther';

/** What the Editing keys read and change of the store. */
type EditStore = Pick<Store, 'getState' | 'dispatch' | 'begin' | 'select'>;

/**
 * The route the canvas works on (./pen.ts `workedRoute`: the chosen route, else the scene's first) and the points of
 * it selected now (none when nothing is selected).
 */
function selectedOnRoute(store: EditStore) {
  const { selection } = store.getState();
  const route = workedRoute(store.getState());
  const points = route !== undefined && selection.route === route.id ? selection.points : [];
  return { route, points };
}

/** Delete or Backspace (point 7): the selected points of the route deleted as one step; true when there were some. */
export function deleteSelected(store: EditStore, drag: boolean, repeat = false): boolean {
  const { route, points } = selectedOnRoute(store);
  if (drag || route === undefined || points.length === 0) return false;
  if (!repeat) store.dispatch(deletePoints(route.id, points));
  return true;
}

/**
 * Cmd or Ctrl+D (point 7): the selected points of the route copied, held on the picture as a group, in one gesture,
 * one step; true when there were some, a refusal included.
 */
export function duplicateSelected(store: EditStore, drag: boolean, repeat = false): boolean {
  const { route, points } = selectedOnRoute(store);
  if (drag || route === undefined || points.length === 0) return false;
  if (repeat) return true;
  const begun = store.begin('Duplicate');
  if (!begun.ok) return true;
  const { gesture } = begun;
  if (!gesture.apply(duplicatePoints(route.id, points)).ok) {
    gesture.cancel();
    return true;
  }
  const originals = route.points.filter((point) => points.includes(point.id));
  const held = holdOnPicture(originals, DUPLICATE_OFFSET, DUPLICATE_OFFSET);
  if (held.dx !== DUPLICATE_OFFSET || held.dy !== DUPLICATE_OFFSET) {
    const copies = store.getState().selection.points;
    if (!gesture.apply(movePoints(route.id, copies, held.dx - DUPLICATE_OFFSET, held.dy - DUPLICATE_OFFSET)).ok) {
      gesture.cancel();
      return true;
    }
  }
  gesture.commit();
  return true;
}

/**
 * Cmd or Ctrl+A (point 7): every point of the route selected, in the route's order, never a step; true when it has one.
 * When the press changes the selection, `say` is handed its one line (./words.ts `allSelected`); a repeat says nothing.
 */
export function selectAll(store: EditStore, drag: boolean, repeat = false, say: Say = silent): boolean {
  const route = workedRoute(store.getState());
  if (drag || route === undefined || route.points.length === 0) return false;
  if (repeat) return true;
  const done = store.select({ route: route.id, points: route.points.map((point) => point.id) });
  if (done.ok && done.changed) {
    const { project, selection } = store.getState();
    const { routes } = project.scene;
    const name = routes.length > 1 ? routeName(routes.findIndex((each) => each.id === route.id)) : null;
    say(allSelected(selection.points.length, name));
  }
  return true;
}

/** A nudge's step, 0.5% of the picture, and the further nudge's, 2% (v3's; point 8), before the zoom divides them. */
export const NUDGE = 0.005;
export const NUDGE_FURTHER = 0.02;
/** How long after the last nudge a burst stays open, in ms (v3's debounce; point 8). */
export const NUDGE_QUIET_MS = 400;
/** The label of a burst's gesture, and so of its undo step. */
const NUDGE_LABEL = 'Nudge';

/** Each arrow's direction in image fractions: up is minus y. */
const DIRECTIONS: Readonly<Record<string, { readonly x: number; readonly y: number }>> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

type Begun = Extract<ReturnType<Store['begin']>, { readonly ok: true }>;

/** The burst open now (point 8): its store, its gesture and the timer that closes it. */
let burst: { readonly store: EditStore; readonly gesture: Begun['gesture']; timer: ReturnType<typeof setTimeout> } | null = null;

/** Ends the open nudge burst at once, one step if it moved anything (point 8); true when one was open. */
export function endNudge(): boolean {
  if (burst === null) return false;
  const { gesture, timer } = burst;
  burst = null;
  clearTimeout(timer);
  gesture.commit();
  return true;
}

/**
 * An arrow (point 8): the selected points of the route moved by the step along it, divided by `zoom`, held on the
 * picture as a group, within the open burst or a new one; true when there were some to move and the store let it.
 */
function nudgeSelected(store: EditStore, drag: boolean, key: string, further: boolean, zoom: number): boolean {
  const direction = DIRECTIONS[key];
  const { route, points } = selectedOnRoute(store);
  if (direction === undefined || drag || route === undefined || points.length === 0) return false;
  // A burst whose gesture the store no longer holds (an opened project closed it), or another store's, is over: it
  // is committed, and the gesture's own commit tells a live one (one step there) from one already closed (refused,
  // so the other store's gesture open now is left alone).
  if (burst !== null && (burst.store !== store || store.getState().gesture !== NUDGE_LABEL)) endNudge();
  // With no burst of ours open, another gesture owning the store leaves the key untaken, at the edge too.
  if (burst === null && store.getState().gesture !== null) return false;
  const step = (further ? NUDGE_FURTHER : NUDGE) / zoom;
  const starts = route.points.filter((point) => points.includes(point.id));
  const held = holdOnPicture(starts, direction.x * step, direction.y * step);
  if (held.dx === 0 && held.dy === 0) {
    // Held at the edge: nothing applied, no gesture begun, but an open burst stays open 400 ms more.
    if (burst !== null) quietFromNow(burst);
    return true;
  }
  if (burst === null) {
    const begun = store.begin(NUDGE_LABEL);
    if (!begun.ok) return false;
    burst = { store, gesture: begun.gesture, timer: setTimeout(endNudge, NUDGE_QUIET_MS) };
  }
  burst.gesture.apply(movePoints(route.id, points, held.dx, held.dy));
  quietFromNow(burst);
  return true;
}

/** Restarts a burst's timer: it closes `NUDGE_QUIET_MS` from now. */
function quietFromNow(open: NonNullable<typeof burst>): void {
  clearTimeout(open.timer);
  open.timer = setTimeout(endNudge, NUDGE_QUIET_MS);
}

/**
 * The Editing keys' one path (points 7 and 8), as keydown.ts hands it to the dispatch: true when the key is taken.
 * `say` is select all's (point 7).
 */
export function editKey(action: EditAction, repeat: boolean, store: EditStore, drag: boolean, key = '', zoom = zoomNow(), say: Say = silent): boolean {
  if (action === 'nudge' || action === 'nudgeFurther') return nudgeSelected(store, drag, key, action === 'nudgeFurther', zoom);
  if (action === 'deleteSelection') return deleteSelected(store, drag, repeat);
  if (action === 'duplicate') return duplicateSelected(store, drag, repeat);
  return selectAll(store, drag, repeat, say);
}
