// CORE-07 stage 4: what the outline on the page decides, apart from the page, so it is proved in Node: which row takes
// Tab, which rows are drawn, what a key does on a row, what choosing one selects, and a row's words after its name.
// Outline.tsx draws it.
import { clickSelect, type Press } from '../lists/listLogic';
import type { Selection } from '../store/selection';
import type { OutlineRow } from './outlineRows';

/** The most rows drawn at once (CORE-07.A19): a route may hold 10,000 points, each a focusable row. */
export const ROW_LIMIT = 200;

/** The buttons under a tree of more rows than are drawn. */
export const EARLIER = 'Show earlier rows';
/** As EARLIER, the other way. */
export const LATER = 'Show later rows';
/** The line under the tree while the scene's row is open: the pointer's way and the keyboard's. */
export const OUTLINE_HELP =
  'Click a route or a point, or press Space or Enter on it, to choose it; do so again on a route to close it. The ' +
  'arrow on a row opens and closes it, as the Right and Left arrow keys do. Alt with the Up or Down arrow key ' +
  'moves the route or the point. F2 renames a stop. Ctrl or Command with a click, Space or Enter adds a point to ' +
  'those chosen, or takes it away.';

/**
 * The place in `rows` of the outline's one tab stop: the row `key` last had focus on, held by its key, so it stands
 * through an Undo, a rename and a move. With that row gone or hidden, its route's row; with no route's row shown, or no
 * key yet, the scene's. A point's key holds its route's id as its second part (outlineKeys.ts), so the route is known
 * even once the point is gone.
 */
export function tabStop(rows: readonly OutlineRow[], key: string | null): number {
  if (key === null) return 0;
  const at = rows.findIndex((row) => row.key === key);
  if (at >= 0) return at;
  const route = `route:${key.split(':')[1] ?? ''}`;
  return Math.max(0, rows.findIndex((row) => row.key === route));
}

/** What of the outline last had focus: a row, or one of the buttons or fields under it, as it stands on the page. */
export interface Held {
  readonly row: boolean;
  readonly button: { readonly isConnected: boolean; readonly disabled: boolean } | null;
}

/**
 * Whether the outline has lost the focus it held, so that the tab stop's row is to have it (2.4.3), `now` being what
 * has focus: nothing (the page's body), the button held, or something else, where the user moved it and it stays. A row
 * is lost when taken away or moved by a new order; a button when taken away or turned off, by whatever did it, and then
 * the browser may name it as having focus until it next draws.
 */
export function focusLost({ row, button }: Held, now: 'nothing' | 'button' | 'other'): boolean {
  if (now === 'other') return false;
  if (button !== null) return !button.isConnected || button.disabled;
  return row && now === 'nothing';
}

/** The run of rows drawn, from `start` up to but not including `end`. */
export interface Drawn {
  readonly start: number;
  readonly end: number;
}

/** The rows drawn of `count` with the tab stop at `at`: the run of ROW_LIMIT that holds it, so the row that takes Tab is
 *  always on the page and there is no second thing to keep. */
export function drawnRows(count: number, at: number): Drawn {
  const start = Math.floor(at / ROW_LIMIT) * ROW_LIMIT;
  return { start, end: Math.min(count, start + ROW_LIMIT) };
}

const inWords = (n: number) => n.toLocaleString('en-GB');

/** The line beside the two buttons: which rows are drawn, and why a button is off, which it describes. */
export function drawnWords({ start, end }: Drawn, count: number): string {
  const rows = `Showing rows ${inWords(start + 1)} to ${inWords(end)} of ${inWords(count)}.`;
  if (start === 0) return `${rows} There are no earlier rows.`;
  return end === count ? `${rows} There are no later rows.` : rows;
}

/** A row's words after its name: how many points a route has; a point's place on the picture from its top left corner,
 *  and a stop's pause, in seconds as the Pause setting has it. The scene says only that it has no routes, so a row that
 *  cannot be opened says why. */
export function rowWords(row: OutlineRow): string | null {
  if (row.kind === 'scene') return row.holds === 0 ? 'no routes' : null;
  if (row.kind === 'route') return row.holds === 1 ? '1 point' : `${String(row.holds ?? 0)} points`;
  const place = row.place === null ? '' : `${String(row.place.xShown)}% across, ${String(row.place.yShown)}% down`;
  if (row.pauseMs === null) return place;
  const seconds = row.pauseMs / 1000;
  const pause = seconds === 0 ? 'no pause' : `pause ${String(seconds)} second${seconds === 1 ? '' : 's'}`;
  return `${place}, ${pause}`;
}

/** What a key does on a row: focus another, open or close this one, act on it (Space, Enter), nothing though the key is
 *  the outline's (`keep`), or null for a key that is not. `move` takes the row's route one place in the drawing order,
 *  or its point one place along its run, up or down (CORE-07 stage 5), as the lists' rows do. */
export type OutlineAct =
  | { readonly act: 'focus'; readonly to: number }
  | { readonly act: 'open'; readonly open: boolean }
  | { readonly act: 'enter' }
  | { readonly act: 'move'; readonly step: -1 | 1 }
  | { readonly act: 'rename' }
  | { readonly act: 'toggle' }
  | { readonly act: 'keep' }
  | null;

/** The outline's answer to `press` (its `command` either of Ctrl and Command, its `repeat` a held key's) on the row at
 *  `at` of `rows`: the tree pattern's keys, each without a modifier; Alt with Up or Down, which moves what has focus,
 *  as in the lists, and does nothing on the scene; and the three that would delete or duplicate the points chosen,
 *  which do nothing here (CORE-07.A20): the row with focus need not be a chosen one, so they could act on
 *  a point not looked at. Space and Enter act once however long they are held, as the editor's own keys do: a held Enter
 *  would open and close a row over and over. */
export function outlineKeyAct(
  press: Press & { readonly repeat: boolean },
  rows: readonly OutlineRow[],
  at: number,
): OutlineAct {
  const row = rows[at];
  if (row === undefined) return null;
  if (press.key === 'Delete' || press.key === 'Backspace') return { act: 'keep' };
  if (press.command && !press.alt && !press.shift && press.key.toLowerCase() === 'd') return { act: 'keep' };
  if (press.alt && !press.shift && !press.command && (press.key === 'ArrowUp' || press.key === 'ArrowDown')) {
    return row.kind === 'scene' ? { act: 'keep' } : { act: 'move', step: press.key === 'ArrowUp' ? -1 : 1 };
  }
  // CORE-07 stage 6: Cmd or Ctrl with Space or Enter adds a point's row to those chosen, or takes it away, as in the
  // points list, so two points can be chosen and joined; on a route's row or the scene's it is not the outline's.
  const acts = press.key === ' ' || press.key === 'Enter';
  if (press.command && !press.alt && !press.shift && acts && row.pointId !== null) {
    return { act: press.repeat ? 'keep' : 'toggle' };
  }
  if (press.alt || press.shift || press.command) return null;
  switch (press.key) {
    // CORE-07 stage 6: F2 renames the stop, as in the points list; a bend's row takes it too, to say it has no label.
    case 'F2':
      if (row.pointId === null) return null;
      return { act: press.repeat ? 'keep' : 'rename' };
    case 'ArrowUp':
      return { act: 'focus', to: Math.max(0, at - 1) };
    case 'ArrowDown':
      return { act: 'focus', to: Math.min(rows.length - 1, at + 1) };
    case 'Home':
      return { act: 'focus', to: 0 };
    case 'End':
      return { act: 'focus', to: rows.length - 1 };
    case 'ArrowRight':
      if (row.open === false) return { act: 'open', open: true };
      return row.open === true ? { act: 'focus', to: at + 1 } : { act: 'keep' };
    case 'ArrowLeft': {
      if (row.open === true) return { act: 'open', open: false };
      const parent = rows.findIndex((each) => each.key === row.parent);
      return parent >= 0 ? { act: 'focus', to: parent } : { act: 'keep' };
    }
    case ' ':
    case 'Enter':
      return { act: press.repeat ? 'keep' : 'enter' };
    default:
      return null;
  }
}

/** The selection choosing `row` makes: a route with none of its points, or one point alone, as its row in the points
 *  list would choose it. Null for the scene, which is never chosen, and for a route that is all that is chosen. With
 *  points of the route chosen, its row lets go of them, where the route list's keeps them: the route is then what is
 *  chosen, and the next press closes it (`opensTo`, CORE-07.A22). */
export function choiceOf(selection: Selection, row: OutlineRow, command = false): Selection | null {
  if (row.routeId === null) return null;
  if (row.pointId === null) return chosenAlone(selection, row.routeId) ? null : { route: row.routeId, points: [] };
  // The route's order matters to a run chosen with Shift alone, which the outline has not.
  return clickSelect(selection, row.routeId, [], row.pointId, { shift: false, command });
}

/** Whether route `id` is chosen, and none of its points. */
const chosenAlone = ({ route, points }: Selection, id: string) => route === id && points.length === 0;

/**
 * Whether acting on `row` (Space, Enter, a click) also opens it (true) or closes it (false), `selection` being what is
 * chosen before; null where it does neither. The scene does the one or the other. A closed route opens (CORE-07.A18);
 * an open one closes when it is all that is chosen, so choosing it would change nothing (CORE-07.A22): a person using a
 * touch screen reader has no arrow keys, and is not told of the arrow.
 */
export function opensTo(selection: Selection, row: OutlineRow): boolean | null {
  if (row.open === null) return null;
  if (row.routeId === null || !row.open) return !row.open;
  return chosenAlone(selection, row.routeId) ? false : null;
}
