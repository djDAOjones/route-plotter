// CORE-12 stage 1: what the route list and the points list decide, apart from the page, so it is proved in Node.
// Routes hold no name yet, so a route is called by its place ("Route 2"); a point by its kind and place, and a stop's
// label after it. The route list moves a route by Alt with an arrow key, by dragging its row, or by the buttons "Move
// route up" and "Move route down" under it (the single-pointer way, 2.5.7); a drop outside the list changes nothing.
// The points list selects: a click or an arrow key selects one point, Shift extends a run from the anchor, Ctrl
// (Command on a Mac) with a click or Space adds or takes away one. Points are not reordered here (stage 6, after the
// owner's answer D324).
import type { Selection } from '../store/selection';

/** A route's name in the lists: its place in the drawing order, from 1. */
export const routeName = (index: number): string => `Route ${String(index + 1)}`;

/** A point's name in the list: "Stop 3" or "Bend 4", a stop's label after it ("Stop 3, Market"). */
export function pointName(kind: 'stop' | 'bend', index: number, label: string): string {
  const own = `${kind === 'stop' ? 'Stop' : 'Bend'} ${String(index + 1)}`;
  return kind === 'stop' && label.trim() !== '' ? `${own}, ${label.trim()}` : own;
}

/** What the announcer says after a route moved: its new name and where it is drawn. */
export function movedWords(to: number, count: number): string {
  const where = to === 0 ? 'drawn first, under the others' : to === count - 1 ? 'drawn last, over the others' : 'drawn between the others';
  return `Route moved to place ${String(to + 1)} of ${String(count)}, now ${routeName(to)}, ${where}`;
}

export interface Press {
  readonly key: string;
  readonly alt: boolean;
  readonly shift: boolean;
  /** Ctrl, or Command on a Mac. */
  readonly command: boolean;
}

/** What a key does on the route list's row `at` of `count`: focus (and select) another row, select this one (Space,
 *  Enter, as in the points list), move this route there, or nothing. */
export type RouteKey = { readonly act: 'focus' | 'move' | 'select'; readonly to: number } | null;

/** The route list's answer to `press` on row `at` of `count`. */
export function routeKey(press: Press, at: number, count: number): RouteKey {
  const step = press.key === 'ArrowUp' ? -1 : press.key === 'ArrowDown' ? 1 : 0;
  if (press.alt && step !== 0) {
    const to = at + step;
    return to < 0 || to >= count ? null : { act: 'move', to };
  }
  if (press.alt || press.command) return null;
  if (step !== 0) return { act: 'focus', to: Math.min(count - 1, Math.max(0, at + step)) };
  if (press.key === 'Home') return { act: 'focus', to: 0 };
  if (press.key === 'End') return { act: 'focus', to: count - 1 };
  if (press.key === ' ' || press.key === 'Enter') return { act: 'select', to: at };
  return null;
}

/** The selection a choice of route `id` makes: that route, none of its points chosen; or null when it is the route
 *  already chosen, so a click, Space, Enter or an arrow key that lands on it (Up on the first row, Down on the last)
 *  keeps the points chosen on it (Codex round 3, finding 4). */
export function chooseRoute(selection: Selection, id: string): Selection | null {
  return selection.route === id ? null : { route: id, points: [] };
}

/** Whether a pointer event on the route list's rows belongs to the press (Codex round 3, finding 1). While one
 *  pointer holds a press (`held`, its pointerId), only that pointer's moves, release and cancel do, and another
 *  pointer's down, move, release or cancel is ignored, so a second finger can neither take the drag over nor finish
 *  or abandon it; with none held, only a down does, and starts one. */
export function pressOwns(held: number | null, pointer: number, kind: 'down' | 'move' | 'up' | 'cancel'): boolean {
  return kind === 'down' ? held === null : held === pointer;
}

/** Whether "Move route up" and "Move route down" are off for the selected route at `at` (-1 for none) of `count`, and
 *  the words that say why while either is (2.5.7's single-pointer way to reorder; the reason describes the button that
 *  is off, as Play's does). */
export function moveOff(at: number, count: number): { readonly up: boolean; readonly down: boolean; readonly why: string | null } {
  if (count <= 1) return { up: true, down: true, why: 'With one route, there is no order to change.' };
  if (at < 0 || at >= count) return { up: true, down: true, why: 'Select a route to move it.' };
  if (at === 0) return { up: true, down: false, why: `${routeName(at)} is drawn first, so it cannot move up.` };
  if (at === count - 1) return { up: false, down: true, why: `${routeName(at)} is drawn last, so it cannot move down.` };
  return { up: false, down: false, why: null };
}

/** The visible error under the rename field for a label of `length` characters the store refused, or null when the
 *  label is within `max` (Codex round 3, finding 3: what happened and what to do next, tied to the field). */
export function labelProblem(length: number, max: number): string | null {
  return length > max ? `That label is too long: a label holds at most ${max.toLocaleString('en-GB')} characters. Shorten it and press Enter again.` : null;
}

/** What a key does in the rename field: save, cancel, or nothing. While an input method composes text (`composing`:
 *  the event's isComposing, or its key code 229), Enter picks a candidate and Escape drops the composition, so neither
 *  is the field's (the app opinion: editor keys stand down during composition). */
export function renameKey(key: string, composing: boolean): 'save' | 'cancel' | null {
  if (composing) return null;
  return key === 'Enter' ? 'save' : key === 'Escape' ? 'cancel' : null;
}

/** Whether a held route drag takes an Escape (Codex round 4, finding 1). Text entry, composition and a dialog come
 *  first (the app opinion, as shell/keydown.ts's dispatch has it): while an input method composes (`composing`: the
 *  event's isComposing, or its key code 229), while the key's target or the focused element is a field that takes
 *  typed text (`typing`), or while either stands in an open dialog (`dialog`), the Escape is theirs and the drag stays
 *  held; a release outside the list still abandons it. */
export function dragTakesEscape(key: string, composing: boolean, place: { readonly typing: boolean; readonly dialog: boolean }): boolean {
  return key === 'Escape' && !composing && !place.typing && !place.dialog;
}

/** The row the dragged route lands on, from the rows' top and bottom edges and the pointer; null outside the list. */
export function dropPlace(rows: readonly { readonly top: number; readonly bottom: number }[], inside: boolean, y: number): number | null {
  if (!inside || rows.length === 0) return null;
  const found = rows.findIndex((row) => y < row.bottom);
  return found < 0 ? rows.length - 1 : found;
}

/** The points selected after a click on `id` (the route's points in order `order`), with the keys held. */
export function clickSelect(selection: Selection, routeId: string, order: readonly string[], id: string, press: Pick<Press, 'shift' | 'command'>): Selection {
  const mine = selection.route === routeId ? selection.points : [];
  if (press.command) {
    const points = mine.includes(id) ? mine.filter((each) => each !== id) : [...mine, id];
    return { route: routeId, points };
  }
  const anchor = mine.at(-1);
  if (press.shift && anchor !== undefined) {
    const from = order.indexOf(anchor);
    const to = order.indexOf(id);
    if (from >= 0 && to >= 0) {
      const run = from <= to ? order.slice(from, to + 1) : order.slice(to, from + 1).reverse();
      return { route: routeId, points: [...mine.filter((each) => !run.includes(each)), ...run.filter((each) => each !== id), id] };
    }
  }
  return { route: routeId, points: [id] };
}

/** What a key does on the points list's row `at`: focus (and maybe select) another row, select this one, or nothing. */
export type PointKey =
  | { readonly act: 'focus'; readonly to: number; readonly select: 'one' | 'extend' | 'none' }
  | { readonly act: 'select'; readonly select: 'one' | 'toggle' }
  | { readonly act: 'rename' }
  | null;

/** The points list's answer to `press` on row `at` of `count`. */
export function pointKey(press: Press, at: number, count: number): PointKey {
  if (press.alt || count === 0) return null;
  const step = press.key === 'ArrowUp' ? -1 : press.key === 'ArrowDown' ? 1 : 0;
  const select = press.shift ? 'extend' : press.command ? 'none' : 'one';
  if (step !== 0) return { act: 'focus', to: Math.min(count - 1, Math.max(0, at + step)), select };
  if (press.key === 'Home') return { act: 'focus', to: 0, select };
  if (press.key === 'End') return { act: 'focus', to: count - 1, select };
  if (press.key === ' ' || press.key === 'Enter') return { act: 'select', select: press.command ? 'toggle' : 'one' };
  if (press.key === 'F2' && !press.shift && !press.command) return { act: 'rename' };
  return null;
}
