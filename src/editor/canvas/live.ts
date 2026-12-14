// The bindings on the page now and the page-wide questions asked of them, moved whole out of ./dom.ts (a move only: no
// line of the code changed, but `silent`, `live` and `tellMove` are exported now, for `bindCanvas` in ./dom.ts and the
// Editing keys in ./editKeys.ts). The "points" its comments cite are the numbered points of ./dom.ts's header, kept
// whole there because other files cite them as "dom.ts point N". The registry and the watchers are one instance each,
// here only: `bindCanvas` registers into `live` and removes itself. It stands apart from ./dom.ts so that
// ./editKeys.ts can read `zoomNow` while ./dom.ts calls its `endNudge`, with no import cycle. ./dom.ts still exports
// everything it exported from here.
import type { PointerBinding } from './gesture';
import type { MoveRequest } from './menu';

/** Where a line for the page's one status area goes (points 7 and 10); by default, nowhere. */
export type Say = (words: string) => void;
/** A `Say` that goes nowhere: the default where none is handed. */
export const silent: Say = () => undefined;

/**
 * The bindings on the page now, each with what ends its press as a blur does, so that keydown.ts can ask whether a drag
 * is open (point 4) and cancel it (point 5), with the zoom of the frame its canvas last drew (point 8), and with its
 * "Move" wait (point 10).
 */
export const live = new Map<
  PointerBinding,
  {
    readonly blur: () => void;
    readonly zoom: () => number | undefined;
    readonly menu: () => boolean;
    readonly startMove: (move: MoveRequest, say: Say) => boolean;
    readonly endMove: (said: boolean) => boolean;
    readonly moving: () => boolean;
  }
>();

/** Who is told when a "Move" wait starts (true) and ends (false) (point 10): the page's crosshair. */
const moveWatchers = new Set<(waiting: boolean) => void>();
/** Tells every watcher that a "Move" wait started (true) or ended (false) (point 10). */
export const tellMove = (waiting: boolean): void => {
  for (const call of [...moveWatchers]) call(waiting);
};

/** Starts "Move"'s wait on a bound canvas (point 10), `say` told its prompt; true when one started it. */
export function startMove(move: MoveRequest, say: Say = silent): boolean {
  return [...live.values()].some((each) => each.startMove(move, say));
}

/** Whether a "Move" wait is open on any bound canvas now (point 10). */
export const moveWaiting = (): boolean => [...live.values()].some((each) => each.moving());

/** Cancels every "Move" wait (point 10), saying "Move cancelled"; true when one was open, and Escape is then taken. */
export function cancelMove(): boolean {
  let cancelled = false;
  for (const each of [...live.values()]) if (each.endMove(true)) cancelled = true;
  return cancelled;
}

/** Tells `call` each time a "Move" wait starts or ends (point 10); gives back what stops telling it. */
export function watchMove(call: (waiting: boolean) => void): () => void {
  moveWatchers.add(call);
  return () => {
    moveWatchers.delete(call);
  };
}

/** The zoom of the frame the first bound canvas last drew, the nudge's divisor (point 8); 1 with none drawn or bound. */
export const zoomNow = (): number => [...live.values()][0]?.zoom() ?? 1;

/** Whether a drag is open on any bound canvas now. */
export const dragOpen = (): boolean => [...live.keys()].some((binding) => binding.state().phase === 'dragging');

/** Whether a key press is the menu's key (point 9): the ContextMenu key, or Shift+F10 with no other modifier. */
export function isMenuKey(press: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey'>): boolean {
  if (press.key === 'ContextMenu') return true;
  return press.key === 'F10' && press.shiftKey && !press.altKey && !press.ctrlKey && !press.metaKey;
}

/** Opens the point's menu on the last-selected point from the keyboard (point 9); true when a bound canvas opened it. */
export function openMenuByKey(): boolean {
  return [...live.values()].some(({ menu }) => menu());
}

/** Cancels every drag open on a bound canvas (point 5); true when one was open, and Escape is then taken. */
export function cancelDrag(): boolean {
  let cancelled = false;
  for (const [binding, { blur }] of [...live]) {
    if (binding.state().phase !== 'dragging') continue;
    blur();
    cancelled = true;
  }
  return cancelled;
}
