// CORE-12 stage 6: a press and drag on a list's row, the route list's own from stage 1 and every Codex round after it,
// moved here so the points list's drag (D324) is the same in every way, then changed for both lists by 4ed1bbf: a press
// is given up when what the rows belong to changes (`within`) or its row goes (`pressOrphaned`), a move landing where
// the last did draws nothing (`sameDrop`), and `pressed()` asks whether the row still holds the pointer. One pointer
// holds a press, a drag is a move of 4 px or more, a release over the list drops there and anywhere else changes
// nothing, any change to the project while a press is held abandons it, and a click the press owes nothing chooses
// nothing. The decisions are listLogic.ts's; this holds the press between a row's events and tells the list where a
// drag was released.
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import type { Project } from '../../adapters/io/format';
import type { Announce } from '../kit/announce';
import type { Store } from '../store/store';
import {
  clickPointer,
  dropPlace,
  owe,
  pressOrphaned,
  pressOwns,
  pressStands,
  routeClick,
  sameDrop,
  watchPress,
  type Owed,
} from './listLogic';

/** Where a dragged row would land (dropPlace), null outside the list. */
type Drop = ReturnType<typeof dropPlace>;

/** A press held on a row: its pointer and row, the row's id and place, where the press began (`y`), the list it began
 *  in (`found`, the project the store held: pressStands), whether it is a drag yet and where it would land. */
interface Hold {
  readonly pointer: number;
  readonly row: HTMLElement;
  readonly id: string;
  readonly from: number;
  readonly y: number;
  readonly found: Project;
  readonly moved: boolean;
  readonly at: Drop;
}

/** What a list hands the press: the store, the announcer, the list's element and its move buttons, the words for a
 *  drag the list changed under, a row's place now, and what a drag released on the list it began in does. */
export interface RowPressOptions {
  readonly store: Store;
  readonly announce: Announce;
  readonly list: RefObject<HTMLDivElement | null>;
  /** The list's move buttons: they turn off while a press is held, so one with focus gives it to the pressed row. */
  readonly buttons: readonly RefObject<HTMLButtonElement | null>[];
  /** What the status region says when a drag abandoned because the list changed under it is released. */
  readonly changed: string;
  /** Row `id`'s place in the list now, read from the store as a press on it begins. */
  readonly placeOf: (id: string) => number;
  /** A drag of row `id` from place `from` released over place `to` of the list, or outside it (null). */
  readonly dropped: (id: string, from: number, to: number | null) => void;
  /** What the rows belong to, where it is not the project alone (the points list's route): a change to it takes the
   *  rows away under a held press, so the press is given up then, as at a change to the project. The route list gives
   *  none, and its press stays held through Escape. */
  readonly within?: unknown;
}

/** What the list draws of a held press: the row pressed, where it would land, and whether it is a drag yet. */
export interface Dragging {
  readonly id: string;
  readonly at: Drop;
  readonly moved: boolean;
}

/** A row's pointer handlers, for its element. */
export interface RowHandlers {
  readonly onDragStart: (event: { preventDefault: () => void }) => void;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
  readonly onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void;
}

/**
 * A list's row press: what it draws of the press held (`drag`), whether one is held now (`pressed`, read at the
 * moment, never as the last drawing left it, and only while its row holds the pointer), whether a click on a row
 * chooses (`chooses`, which spends the click a press owed), and each row's pointer handlers (`rowHandlers`). Its
 * effects watch the store for a change under a held press, what the rows belong to (`within`), and the document for
 * the presses and releases that settle owed clicks.
 */
export function useRowPress(options: RowPressOptions): {
  readonly drag: Dragging | null;
  readonly pressed: () => boolean;
  readonly chooses: (event: MouseEvent<HTMLElement>) => boolean;
  readonly rowHandlers: (id: string) => RowHandlers;
} {
  const { store, announce, list, buttons, changed, placeOf, dropped, within } = options;
  // What the list draws of a held press. The press itself (Hold) is kept in a ref, so each handler reads it as it is
  // now, never as the last drawing left it.
  const [drag, setDrag] = useState<Dragging | null>(null);
  const hold = useRef<Hold | null>(null);
  // 2.5.2: the row holds the pointer while pressed (for the drag), so the browser sends the click to the row even when
  // the press was moved off it or dragged; such a press is abandoned or a move, never a selection. Codex round 6,
  // finding 3: each such click is owed nothing by its own pointer and row (Owed; routeClick), forgotten at the next
  // pointerdown or keydown anywhere or once it lapses; a cancel owes none. `loose`: the pointers down whose press
  // counts for nothing (one ignored while another held the press, from its down; one whose press was abandoned), each
  // with the row it pressed and what its release says, so its up owes that row's click wherever it rises.
  const owed = useRef<readonly Owed<HTMLElement>[]>([]);
  const loose = useRef(new Map<number, { readonly row: HTMLElement; readonly says: string | null }>());
  // Codex round 3, finding 1: the pointer that holds the press, while its row still holds it (a row taken out of the
  // page, or a capture lost with no release heard, holds nothing, so the next press is not refused for ever).
  const holding = (): number | null => {
    const press = hold.current;
    return press !== null && press.row.isConnected && press.row.hasPointerCapture(press.pointer) ? press.pointer : null;
  };
  // A held press given up: drawn no more, its pointer's capture let go, and the pointer loose until it rises (its
  // click then owed nothing; `says`, if any, said then: a drag's, never a still press's). Codex round 6: another
  // project opened or the list changed
  // under it (watchPress, below), its capture lost with no release heard, or its pointer pressing again with its up
  // unheard.
  const abandon = useCallback((says: string | null) => {
    const press = hold.current;
    if (press === null) return;
    hold.current = null;
    setDrag(null);
    loose.current.set(press.pointer, { row: press.row, says });
    if (press.row.hasPointerCapture(press.pointer)) press.row.releasePointerCapture(press.pointer);
  }, []);
  // Codex round 7, finding 1: any change to the project while a press is held, whatever it touches, abandons the press
  // at once (watchPress).
  useEffect(
    () =>
      watchPress(
        store,
        () => hold.current?.found ?? null,
        () => {
          abandon(hold.current?.moved === true ? changed : null);
        },
      ),
    [store, abandon, changed],
  );
  // The cold review of stage 6, finding 1: what the rows belong to changed (the points list's route, by an Open or
  // another route chosen), or the list gone, takes the pressed row out of the page with its release and lost capture
  // unheard, so the press is given up then, never left to turn the buttons off until the next press.
  useEffect(
    () => () => {
      abandon(hold.current?.moved === true ? changed : null);
    },
    [abandon, changed, within],
  );
  useEffect(() => {
    const forget = () => {
      owed.current = [];
    };
    // The cold review of stage 6, finding 1: a held pointer's release or lost capture heard by the document alone, its
    // row gone from the page, gives the press up (pressOrphaned) before its release is weighed as a loose pointer's.
    const orphan = (event: globalThis.PointerEvent) => {
      if (pressOrphaned(hold.current, event.pointerId)) abandon(hold.current?.moved === true ? changed : null);
    };
    const rise = (event: globalThis.PointerEvent) => {
      orphan(event);
      const was = loose.current.get(event.pointerId);
      if (was === undefined) return;
      loose.current.delete(event.pointerId);
      if (event.type !== 'pointerup') return;
      owed.current = owe(owed.current, event.pointerId, was.row, event.timeStamp);
      if (was.says !== null) announce(was.says);
    };
    document.addEventListener('pointerdown', forget, true);
    document.addEventListener('keydown', forget, true);
    document.addEventListener('pointerup', rise, true);
    document.addEventListener('pointercancel', rise, true);
    document.addEventListener('lostpointercapture', orphan, true);
    return () => {
      document.removeEventListener('pointerdown', forget, true);
      document.removeEventListener('keydown', forget, true);
      document.removeEventListener('pointerup', rise, true);
      document.removeEventListener('pointercancel', rise, true);
      document.removeEventListener('lostpointercapture', orphan, true);
    };
  }, [announce, abandon, changed]);
  const rows = () =>
    [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])].map((row) =>
      row.getBoundingClientRect(),
    );
  const placeAt = (event: PointerEvent, from: number) => {
    const box = list.current?.getBoundingClientRect();
    // Codex round 8, finding 1: inside the list's box and over the list itself, not a dialog over it (Help, opened by
    // its key while the press is held): the captured row hears the release wherever it is, so the page is asked
    // what the pointer is over.
    const over =
      typeof document.elementFromPoint === 'function' ? document.elementFromPoint(event.clientX, event.clientY) : null;
    const inBox =
      box !== undefined &&
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    const inside = inBox && over !== null && list.current?.contains(over) === true;
    return dropPlace(rows(), inside, event.clientY, from);
  };
  const chooses = (event: MouseEvent<HTMLElement>): boolean => {
    // A click owed nothing on this row (an abandoned press, a drag, an ignored pointer) and one while another pointer
    // holds a press choose nothing (routeClick). A click no pointer made (pointerId -1 and no type, or an older
    // MouseEvent: a key's, a script's, an assistive technology's) owes nothing and always chooses (Codex round 7,
    // finding 2: clickPointer).
    const native: Event = event.nativeEvent;
    const click = routeClick(
      native instanceof globalThis.PointerEvent ? clickPointer(native) : null,
      event.currentTarget,
      holding(),
      owed.current,
      event.timeStamp,
    );
    const spend = click.spend;
    if (spend !== null) owed.current = owed.current.filter((each) => each !== spend);
    return click.choose;
  };
  const rowHandlers = (id: string): RowHandlers => ({
    onDragStart: (event) => {
      // The row is the drag's own handle: the browser's drag of a text selection that reaches it would cancel the
      // pointer two moves in and lose the drag (CI's Linux run, a move down after a drag up).
      event.preventDefault();
    },
    onPointerDown: (event) => {
      if (event.button !== 0) return;
      // A press whose end was never heard (its pointer down again, or its row no longer holding it) is given up before
      // this one is weighed, so a lost release cannot refuse every later press (Codex round 6).
      const stale = hold.current;
      if (stale !== null && (stale.pointer === event.pointerId || holding() === null)) abandon(null);
      if (!pressOwns(holding(), event.pointerId, 'down')) {
        loose.current.set(event.pointerId, { row: event.currentTarget, says: null });
        return;
      }
      const row = event.currentTarget;
      row.setPointerCapture(event.pointerId);
      loose.current.delete(event.pointerId);
      // The buttons turn off while the press is held (Codex round 6, finding 2): one that had focus gives it to the
      // pressed row, as a mouse's press does, rather than to the page.
      const active = document.activeElement;
      if (active !== null && buttons.some((button) => button.current === active)) row.focus();
      const from = placeOf(id);
      const at = { to: from, edge: null };
      hold.current = { pointer: event.pointerId, row, id, from, y: event.clientY, found: store.getState().project,
        moved: false, at };
      setDrag({ id, at, moved: false });
    },
    onPointerMove: (event) => {
      const press = hold.current;
      if (press?.id !== id || !pressOwns(press.pointer, event.pointerId, 'move')) return;
      // A hand's tremor in a click (under 4 px) is not a drag.
      if (!press.moved && Math.abs(event.clientY - press.y) < 4) return;
      // The cold review of stage 6, finding 3: a move that lands where the last did draws nothing again.
      const at = placeAt(event, press.from);
      if (press.moved && sameDrop(press.at, at)) return;
      const next = { ...press, at, moved: true };
      hold.current = next;
      setDrag({ id: next.id, at: next.at, moved: true });
    },
    onPointerUp: (event) => {
      const press = hold.current;
      if (press?.id !== id || !pressOwns(press.pointer, event.pointerId, 'up')) return;
      const to = placeAt(event, press.from);
      const box = press.row.getBoundingClientRect();
      // The extra check after round 8, finding 1: off the row too where something else is over it (Help, opened
      // during the press), so a still press released on the dialog chooses nothing behind it.
      const over =
        typeof document.elementFromPoint === 'function'
          ? document.elementFromPoint(event.clientX, event.clientY)
          : null;
      const outside =
        event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
      const off = outside || over === null || !press.row.contains(over);
      hold.current = null;
      setDrag(null);
      if (press.moved || off) owed.current = owe(owed.current, event.pointerId, press.row, event.timeStamp);
      if (!press.moved) return;
      if (!pressStands(press.found, store.getState().project)) announce(changed);
      else dropped(press.id, press.from, to === null ? null : to.to);
    },
    onPointerCancel: (event) => {
      // A cancel brings no click, so it owes none (Codex round 6, finding 3).
      const press = hold.current;
      if (press === null || !pressOwns(press.pointer, event.pointerId, 'cancel')) return;
      hold.current = null;
      setDrag(null);
    },
    onLostPointerCapture: (event) => {
      // The capture lost with no release or cancel heard (the browser took the pointer, the row left the page): the
      // press is given up, not left to refuse every later one.
      const press = hold.current;
      if (press !== null && press.pointer === event.pointerId && press.row === event.currentTarget) abandon(null);
    },
  });
  // The cold review of stage 6, finding 1: held only while its row still holds the pointer (`holding`), so a press
  // whose row left the page with its end unheard turns nothing off.
  return { drag, pressed: () => holding() !== null, chooses, rowHandlers };
}
