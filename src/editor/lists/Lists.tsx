// CORE-12 stage 1: the route list and the points list, in the frame's Points region (the route list at its top until
// CORE-07's outline: sub-chat 244's plan, "Orchestrator's choice" 2). Each is a listbox of options whose decisions are
// listLogic.ts's. Carbon has no sortable list and no multi-select listbox (its StructuredList selects one row by radio;
// ContainedList has no selection), so these are the house's own on Carbon's tokens and its Button, for the reason D325
// records. The help for each list is a visible line under it, never a title (UI-06 B-07); words in sentence case
// (B-15).
import { Button, TextArea } from '@carbon/react';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import type { Announce } from '../kit/announce';
import { addPoint } from '../canvas/commands';
import { addRoute } from '../store/command';
import type { Project } from '../../adapters/io/format';
import type { Store } from '../store/store';
import { moveRoute, renameStop } from './commands';
import { LIMITS } from '../../core/config/limits';
import {
  anchorAfter,
  anchorFor,
  chooseRoute,
  clickSelect,
  dropPlace,
  heldSaid,
  labelProblem,
  listChanged,
  moveOff,
  movedWords,
  owe,
  pointKey,
  pointName,
  pressOwns,
  pressStands,
  renameKey,
  renameStands,
  clickPointer,
  routeClick,
  routeKey,
  flatBreaks,
  renameCheck,
  routeName,
  watchPress,
  type Anchor,
  type Owed,
  type Press,
  type RenameOn,
} from './listLogic';
import './listLook.css';

/** What the lists are given: the editor's store, its subscription (the shell's, so the lists read the same moments as
 *  the rest of the page), the announcer that speaks into the shell's one status region, and whether the platform's
 *  command key is Command (a Mac) or Ctrl, for the points list's help and keys. */
export interface ListsProps {
  readonly store: Store;
  readonly subscribe: (listener: () => void) => () => void;
  readonly announce: Announce;
  readonly mac: boolean;
}

interface Held {
  readonly key?: string;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
}

const pressOf = (event: Held, mac: boolean): Press => ({
  key: event.key ?? '',
  alt: event.altKey,
  shift: event.shiftKey,
  command: mac ? event.metaKey : event.ctrlKey,
});

/** Where a dragged route would land (dropPlace), null outside the list. */
type Drop = ReturnType<typeof dropPlace>;

/** A press held on a route's row: its pointer and row, the route and its place, where the press began (`y`), the list
 *  it began in (`found`, the project the store held: pressStands), whether it is a drag yet and where it would land. */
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

/** The routes' ids in the store's order now. */
const orderOf = (store: Store): string[] => store.getState().project.scene.routes.map((route) => route.id);

/** A refusal's words for the announcer. */
const refused = (what: string): string => `Could not ${what}: try again, or press Undo if something changed.`;

function RouteList({ store, subscribe, announce, mac }: ListsProps) {
  // Astra's check after round 8, finding 1: the project and the selection alone, each kept by the store from one change
  // to the next, so a playback frame, which changes neither, draws no list again.
  const state = {
    project: useSyncExternalStore(subscribe, () => store.getState().project),
    selection: useSyncExternalStore(subscribe, () => store.getState().selection),
  };
  const routes = state.project.scene.routes;
  const list = useRef<HTMLDivElement>(null);
  const up = useRef<HTMLButtonElement>(null);
  const down = useRef<HTMLButtonElement>(null);
  // What the list draws of a held press: the route pressed, where it would land, and whether it is a drag yet. The
  // press itself (Hold) is kept in a ref, so each handler reads it as it is now, never as the last drawing left it.
  const [drag, setDrag] = useState<{ readonly id: string; readonly at: Drop; readonly moved: boolean } | null>(null);
  // Round 2 of the count begun again, finding 3: while a row has focus it is the list's one tab stop, so Tab leaves
  // the list from it, even where another row is the chosen one (a drag of a route not chosen focuses the moved row).
  // With focus outside the list, the tab stop is the chosen route's row, or the first, as the listbox pattern has it.
  const [focusedRoute, setFocusedRoute] = useState<string | null>(null);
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
          abandon(hold.current?.moved === true ? listChanged : null);
        },
      ),
    [store, abandon],
  );
  useEffect(() => {
    const forget = () => {
      owed.current = [];
    };
    const rise = (event: globalThis.PointerEvent) => {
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
    return () => {
      document.removeEventListener('pointerdown', forget, true);
      document.removeEventListener('keydown', forget, true);
      document.removeEventListener('pointerup', rise, true);
      document.removeEventListener('pointercancel', rise, true);
    };
  }, [announce]);
  const choose = (id: string) => {
    const next = chooseRoute(state.selection, id);
    if (next !== null) store.select(next);
  };
  // Codex round 5, finding 5 (the app opinion: one shortcut dispatcher): a held drag takes no key of its own. The
  // shell's Escape does what it does anywhere (clears the selection), and the drag stays held: a release outside the
  // list abandons it (2.5.2), and only a release on the list moves the route (CORE-12.A5).
  const focusRow = (index: number) => {
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[index]?.focus();
  };
  // A drag or Alt with an arrow leaves focus on the moved route's row. A button keeps it, unless the move turned that
  // button off (the route now at that end): a disabled button cannot hold focus, so it goes to the moved route's row.
  const move = (id: string, to: number, pressed?: { readonly current: HTMLButtonElement | null }) => {
    const outcome = store.dispatch(moveRoute(id, to));
    if (!outcome.ok) announce(refused('move the route'));
    else if (outcome.changed) {
      announce(movedWords(to, routes.length));
      requestAnimationFrame(() => {
        if (pressed === undefined || pressed.current?.disabled !== false) focusRow(to);
      });
    }
  };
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
  if (routes.length === 0) {
    return (
      <div className="rp-list-empty">
        <p>No routes yet. Press Add route to start one, then add its points.</p>
        <Button
          kind="tertiary"
          size="lg"
          onClick={() => {
            // Codex round 4, finding 2: the button gives way to the list, so focus goes to the new route's row, chosen,
            // as Add point's does to its stop's, rather than to the page.
            const outcome = store.dispatch(addRoute());
            if (!outcome.ok) {
              announce(refused('add the route'));
              return;
            }
            requestAnimationFrame(() => {
              list.current?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')?.focus();
            });
          }}
        >
          Add route
        </Button>
      </div>
    );
  }
  const at = routes.findIndex((route) => route.id === state.selection.route);
  // Codex round 6, finding 2: while a pointer holds a route's press, the buttons are off and say why, and neither they
  // nor Alt with an arrow key change the order.
  const off = moveOff(at, routes.length, drag !== null);
  const moveBy = (step: -1 | 1, pressed: { readonly current: HTMLButtonElement | null }) => {
    const route = routes[at];
    if (route !== undefined && hold.current === null) move(route.id, at + step, pressed);
  };
  return (
    <>
      <div
        ref={list}
        id="route-list"
        role="listbox"
        aria-labelledby="route-list-heading"
        aria-describedby="route-list-help"
        className="rp-list"
        onBlur={(event) => {
          if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
            setFocusedRoute(null);
          }
        }}
      >
        {routes.map((route, index) => {
          const selected = state.selection.route === route.id;
          // Codex round 5, finding 4: the line is drawn on the edge the route will stand against, from the same answer
          // as the move's place (dropPlace), so it is above the row on a move up and below it on a move down.
          const lands = drag?.moved === true && drag.at?.to === index ? drag.at.edge : null;
          return (
            <div
              key={route.id}
              role="option"
              aria-selected={selected}
              tabIndex={
                (
                  focusedRoute !== null && routes.some((each) => each.id === focusedRoute)
                    ? route.id === focusedRoute
                    : selected || (state.selection.route === null && index === 0)
                )
                  ? 0
                  : -1
              }
              onFocus={() => {
                setFocusedRoute(route.id);
              }}
              className={`rp-list-row${lands !== null ? ` rp-list-row--lands rp-list-row--lands-${lands}` : ''}${
                drag?.id === route.id && drag.moved ? ' rp-list-row--dragged' : ''
              }`}
              onClick={(event) => {
                // A click owed nothing on this row (an abandoned press, a drag, an ignored pointer) and one while
                // another
                // pointer holds a press choose nothing (routeClick). A click no pointer made (pointerId -1 and no type,
                // or
                // an older MouseEvent: a key's, a script's, an assistive technology's) owes nothing and always chooses
                // (Codex round 7, finding 2: clickPointer).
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
                if (click.choose) choose(route.id);
              }}
              onKeyDown={(event) => {
                // Round 9, finding 3: an input method composing owns the key (STACK-06), as in the shell's dispatcher.
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                const key = routeKey(pressOf(event, mac), index, routes.length);
                if (key === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (key.act === 'move') {
                  if (hold.current === null) move(route.id, key.to);
                  else announce(heldSaid);
                }
                else if (key.act === 'select') choose(route.id);
                else {
                  const next = routes[key.to];
                  if (next !== undefined) choose(next.id);
                  focusRow(key.to);
                }
              }}
              onDragStart={(event) => {
                // The row is the route drag's own handle: the browser's drag of a text selection that reaches it would
                // cancel the pointer two moves in and lose the drag (CI's Linux run, a move down after a drag up).
                event.preventDefault();
              }}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                // A press whose end was never heard (its pointer down again, or its row no longer holding it) is given
                // up before this one is weighed, so a lost release cannot refuse every later press (Codex round 6).
                const stale = hold.current;
                if (stale !== null && (stale.pointer === event.pointerId || holding() === null)) abandon(null);
                if (!pressOwns(holding(), event.pointerId, 'down')) {
                  loose.current.set(event.pointerId, { row: event.currentTarget, says: null });
                  return;
                }
                const row = event.currentTarget;
                row.setPointerCapture(event.pointerId);
                loose.current.delete(event.pointerId);
                // The buttons turn off while the press is held (Codex round 6, finding 2): one that had focus gives it
                // to the pressed row, as a mouse's press does, rather than to the page.
                const active = document.activeElement;
                if (active !== null && (active === up.current || active === down.current)) row.focus();
                const order = orderOf(store);
                const from = order.indexOf(route.id);
                const at = { to: from, edge: null };
                hold.current = {
                  pointer: event.pointerId,
                  row,
                  id: route.id,
                  from,
                  y: event.clientY,
                  found: store.getState().project,
                  moved: false,
                  at,
                };
                setDrag({ id: route.id, at, moved: false });
              }}
              onPointerMove={(event) => {
                const press = hold.current;
                if (press?.id !== route.id || !pressOwns(press.pointer, event.pointerId, 'move')) return;
                // A hand's tremor in a click (under 4 px) is not a drag.
                if (!press.moved && Math.abs(event.clientY - press.y) < 4) return;
                const next = { ...press, at: placeAt(event, press.from), moved: true };
                hold.current = next;
                setDrag({ id: next.id, at: next.at, moved: true });
              }}
              onPointerUp={(event) => {
                const press = hold.current;
                if (press?.id !== route.id || !pressOwns(press.pointer, event.pointerId, 'up')) return;
                const to = placeAt(event, press.from);
                const box = press.row.getBoundingClientRect();
                // The extra check after round 8, finding 1: off the row too where something else is over it (Help,
                // opened during the press), so a still press released on the dialog chooses nothing behind it.
                const over =
                  typeof document.elementFromPoint === 'function'
                    ? document.elementFromPoint(event.clientX, event.clientY)
                    : null;
                const outside =
                  event.clientX < box.left ||
                  event.clientX > box.right ||
                  event.clientY < box.top ||
                  event.clientY > box.bottom;
                const off = outside || over === null || !press.row.contains(over);
                hold.current = null;
                setDrag(null);
                if (press.moved || off) owed.current = owe(owed.current, event.pointerId, press.row, event.timeStamp);
                if (!press.moved) return;
                if (!pressStands(press.found, store.getState().project)) announce(listChanged);
                else if (to === null) announce('Route not moved: dropped outside the list');
                else move(press.id, to.to);
              }}
              onPointerCancel={(event) => {
                // A cancel brings no click, so it owes none (Codex round 6, finding 3).
                const press = hold.current;
                if (press === null || !pressOwns(press.pointer, event.pointerId, 'cancel')) return;
                hold.current = null;
                setDrag(null);
              }}
              onLostPointerCapture={(event) => {
                // The capture lost with no release or cancel heard (the browser took the pointer, the row left the
                // page): the press is given up, not left to refuse every later one.
                const press = hold.current;
                if (press !== null && press.pointer === event.pointerId && press.row === event.currentTarget) {
                  abandon(null);
                }
              }}
            >
              <span className="rp-list-grip" aria-hidden="true">
                ⋮⋮
              </span>
              <span className="rp-list-name">{routeName(index)}</span>
              {/* The count in words, shown and in brackets so its number is not heard run into the route's: a visually
                  hidden
                  span clipped its own text under text spacing (1.4.12). */}
              <span className="rp-list-count">
                {route.points.length === 1 ? '(1 point)' : `(${String(route.points.length)} points)`}
              </span>
            </div>
          );
        })}
      </div>
      <p id="route-list-help" className="rp-list-help">
        In each layer, the lines or the labels for example, the first route is drawn first, under the rest. Drag a
        route, press Alt with an arrow key, or use Move route up and Move route down, to change the order.
      </p>
      {/* 2.5.7: the single-pointer way to reorder, acting on the selected route, each move as a drag's or a key's. A
          button that is off keeps its name and is described by the line under the two, as Play is (UI-06 J-21). */}
      <div className="rp-list-moves">
        <Button
          ref={up}
          id="move-route-up"
          kind="secondary"
          disabled={off.up}
          aria-describedby={off.up ? 'route-move-reason' : undefined}
          onClick={() => {
            moveBy(-1, up);
          }}
        >
          Move route up
        </Button>
        <Button
          ref={down}
          id="move-route-down"
          kind="secondary"
          disabled={off.down}
          aria-describedby={off.down ? 'route-move-reason' : undefined}
          onClick={() => {
            moveBy(1, down);
          }}
        >
          Move route down
        </Button>
      </div>
      {off.why !== null && (
        <p id="route-move-reason" className="rp-list-help">
          {off.why}
        </p>
      )}
    </>
  );
}

function PointsList({ store, subscribe, announce, mac }: ListsProps) {
  // Astra's check after round 8, finding 1: the project and the selection alone, each kept by the store from one change
  // to the next, so a playback frame, which changes neither, draws no list again.
  const state = {
    project: useSyncExternalStore(subscribe, () => store.getState().project),
    selection: useSyncExternalStore(subscribe, () => store.getState().selection),
  };
  const route = state.project.scene.routes.find((each) => each.id === state.selection.route);
  const list = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(0);
  // Codex round 5, finding 1: the store's Opens, counted, so a rename belongs to one opening of one project; a copy
  // opened with the same ids is another opening.
  const [opening, setOpening] = useState(0);
  useEffect(
    () =>
      store.heed((heard) => {
        if (heard.kind === 'open') setOpening((count) => count + 1);
      }),
    [store],
  );
  // The open rename: its stop (RenameOn), the text typed, and (Codex round 3, finding 3) a refused label's error, shown
  // under the field by Carbon's own invalid state (tied to it by aria-describedby, aria-invalid set) until the text is
  // short enough again or the field closes. One value, so closing it drops the draft and the error with it.
  const [rename, setRename] = useState<{
    readonly on: RenameOn;
    readonly draft: string;
    readonly problem: string | null;
  } | null>(null);
  // Codex round 5, finding 1: a rename that no longer stands (another project opened, another route chosen, its stop
  // gone, by an Undo or a Redo too) is closed as the list is drawn (React's state adjusted while rendering), never
  // kept to come back with its old draft.
  const stands = renameStands(rename?.on ?? null, opening, route);
  if (rename !== null && !stands) setRename(null);
  // Focus moves into the rename field once, as it opens; a stable callback, so a redraw while it is open never pulls
  // focus back from wherever the user has moved it.
  const field = useRef<HTMLTextAreaElement | null>(null);
  const focusOnOpen = useCallback((input: HTMLTextAreaElement | null) => {
    field.current = input;
    input?.focus();
  }, []);
  // Where a Shift run starts (Codex round 8, finding 2): set by a choice without Shift, kept by one with it.
  const anchor = useRef<Anchor | null>(null);
  // Round 2 of the count begun again, finding 1, and round 3, finding 1: focus or a press anywhere outside the lists
  // (the preview, whose Select all may make the very selection the list left, the same object) sets the list's anchor
  // aside, whatever way it left them, from a row, the rename field or the route list; a Shift run then starts at the
  // selection's last point. Within the lists it stands.
  useEffect(() => {
    const away = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.rp-lists') === null) anchor.current = null;
    };
    // Round 4 of that count, finding 2: focus that goes to nothing (a blur, a row taken away) moves no focusin; once
    // the move is over, focus not in the lists sets the anchor aside. The window losing focus leaves the active
    // element where it was, so that keeps it.
    const gone = () => {
      setTimeout(() => {
        const now = document.activeElement;
        if (now === null || now.closest('.rp-lists') === null) anchor.current = null;
      }, 0);
    };
    document.addEventListener('focusin', away);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusout', gone);
    return () => {
      document.removeEventListener('focusin', away);
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusout', gone);
    };
  }, []);
  if (route === undefined) {
    return <p className="rp-list-help">Select a route to see its points.</p>;
  }
  const order = route.points.map((point) => point.id);
  const focusRow = (index: number) => {
    setFocused(index);
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[index]?.focus();
  };
  const startRename = (index: number) => {
    const point = route.points[index];
    if (point === undefined) return;
    if (point.kind !== 'stop') {
      announce('A bend has no label. Make it a stop to give it one.');
      return;
    }
    // Codex round 8, finding 3: F2 again on the stop being renamed goes back to its field, the draft kept; the field is
    // the same one, so its focus-on-open does not run again.
    if (rename !== null && stands && rename.on.point === point.id) {
      field.current?.focus();
      return;
    }
    // The extra check after round 8, finding 3: another stop's rename with an unsaved draft is not dropped; focus goes
    // back to its field, and the words say how to finish it.
    const open = rename !== null && stands ? route.points.findIndex((each) => each.id === rename.on.point) : -1;
    if (rename !== null && open >= 0 && rename.draft !== flatBreaks(route.points[open]?.label ?? '')) {
      field.current?.focus();
      const name = pointName('stop', open, '');
      announce(`Finish renaming ${name} first: Enter saves it; Escape or Cancel rename leaves it as it was.`);
      return;
    }
    // Round 5 of the count begun again, finding 1: the draft holds LF endings only, as the text area does, so a caret's
    // offsets are the draft's own; the label's own endings are put back on save (restoreBreaks).
    setRename({ on: { opening, route: route.id, point: point.id }, draft: flatBreaks(point.label), problem: null });
  };
  const choose = (id: string, press: Pick<Press, 'shift' | 'command'>) => {
    const held = anchorFor(anchor.current, state.selection, route.id, opening, press.shift);
    store.select(clickSelect(state.selection, route.id, order, id, press, held));
    anchor.current = anchorAfter(held, store.getState().selection, route.id, opening, id, press.shift);
  };
  if (route.points.length === 0) {
    return (
      <div className="rp-list-empty">
        <p>
          No points yet. Click the preview to add one, or press Add point to put a stop in the middle of the picture,
          then
          move it with the arrow keys on the preview.
        </p>
        <Button
          kind="tertiary"
          size="lg"
          onClick={() => {
            // The button gives way to the list: focus goes to the new stop's row, selected, rather than to the page.
            const outcome = store.dispatch(addPoint(route.id, { x: 0.5, y: 0.5, kind: 'stop' }));
            if (!outcome.ok) {
              announce(refused('add the point'));
              return;
            }
            requestAnimationFrame(() => {
              focusRow(0);
            });
          }}
        >
          Add point
        </Button>
      </div>
    );
  }
  const at = Math.min(focused, route.points.length - 1);
  // One look-up a row, not a search of the selection each (astra's finding 1: 10,000 points chosen).
  const picked = new Set(state.selection.route === route.id ? state.selection.points : []);
  const renamed = stands && rename !== null ? route.points.findIndex((point) => point.id === rename.on.point) : -1;
  // Round 4 of the count begun again, finding 3: while the field shows a problem, each change asks again, so the
  // problem shown is always the draft's own (a shorter draft may still be too large to save; New line may cure one).
  const recheck = (problem: string | null, draft: string) => {
    const point = route.points[renamed];
    if (problem === null || point === undefined) return null;
    return renameCheck(store.getState().project, route.id, point, draft, LIMITS.textLength).problem;
  };
  const finishRename = (index: number) => {
    setRename(null);
    requestAnimationFrame(() => {
      focusRow(index);
    });
  };
  return (
    <>
      <div
        ref={list}
        id="points-list"
        role="listbox"
        aria-labelledby="points-list-heading"
        aria-multiselectable="true"
        aria-describedby="points-list-help"
        className="rp-list"
      >
        {route.points.map((point, index) => {
          const selected = picked.has(point.id);
          const name = pointName(point.kind, index, point.label);
          return (
            <div
              key={point.id}
              role="option"
              aria-selected={selected}
              tabIndex={index === at ? 0 : -1}
              className="rp-list-row"
              onFocus={() => {
                setFocused(index);
              }}
              onClick={(event) => {
                choose(point.id, pressOf(event, mac));
                setFocused(index);
              }}
              onDoubleClick={() => {
                startRename(index);
              }}
              onKeyDown={(event) => {
                // Round 9, finding 3: an input method composing owns the key (STACK-06), as in the shell's dispatcher.
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                const key = pointKey(pressOf(event, mac), index, route.points.length);
                if (key === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (key.act === 'rename') startRename(index);
                else if (key.act === 'select') {
                  choose(point.id, { shift: false, command: key.select === 'toggle' });
                } else {
                  const id = order[key.to];
                  if (key.select !== 'none' && id !== undefined) {
                    choose(id, { shift: key.select === 'extend', command: false });
                  }
                  focusRow(key.to);
                }
              }}
            >
              <span className="rp-list-name">{name}</span>
            </div>
          );
        })}
      </div>
      {/* 4.1.2: the rename field stands under the list, never inside it, so the listbox holds options only. Round 2 of
          the count begun again, finding 2: a text area, as a label may hold line breaks (the scene allows them, and a
          one-line field would drop them from a label opened with them); Enter saves, Shift+Enter starts a line. */}
      {renamed >= 0 && rename !== null && (
        <TextArea
          key={`${String(rename.on.opening)} ${rename.on.point}`}
          ref={focusOnOpen}
          id="stop-rename"
          labelText={`Rename ${pointName('stop', renamed, '')}`}
          helperText="Enter saves the label; Shift+Enter or New line starts a new line; Escape leaves it as it was."
          rows={2}
          value={rename.draft}
          invalid={rename.problem !== null}
          invalidText={rename.problem ?? undefined}
          onChange={(event) => {
            const draft = event.target.value;
            setRename((now) => (now === null ? now : { ...now, draft, problem: recheck(now.problem, draft) }));
          }}
          onKeyDown={(event) => {
            const point = route.points[renamed];
            const act = renameKey(event.key, event.nativeEvent.isComposing || event.keyCode === 229, event.shiftKey);
            if (act === null || point === undefined) return;
            event.preventDefault();
            event.stopPropagation();
            if (act === 'save') {
              // Round 3 of the count begun again, finding 3: the text area shows every line ending as LF; the label's
              // own endings are put back where the edit left them (restoreBreaks).
              // Round 9, finding 4: a label past the length limit (labelProblem), or one that would take the project
              // past what Save writes (renameRoom), is refused here, with why, rather than leaving a project Save
              // refuses (renameCheck).
              const { label, problem } = renameCheck(
                store.getState().project,
                route.id,
                point,
                rename.draft,
                LIMITS.textLength,
              );
              if (problem !== null) {
                setRename({ ...rename, problem });
                announce(problem);
                return;
              }
              const outcome = store.dispatch(renameStop(route.id, point.id, label));
              if (!outcome.ok) {
                const words = labelProblem(label.length, LIMITS.textLength);
                setRename({ ...rename, problem: words });
                announce(words ?? refused('rename the stop'));
                return;
              }
              if (outcome.changed) announce('Stop renamed');
            }
            finishRename(renamed);
          }}
        />
      )}
      {/* The extra check after round 8, finding 3: a way to cancel that needs no Escape key, for an on-screen keyboard
          with none. It is under the field, so the field's help, Enter and Escape, still comes first. */}
      {renamed >= 0 && rename !== null && (
        <Button
          id="stop-rename-cancel"
          kind="ghost"
          size="lg"
          onClick={() => {
            finishRename(renamed);
          }}
        >
          Cancel rename
        </Button>
      )}
      {/* Round 3 of the count begun again, finding 2: a line break without Shift+Enter, which an on-screen keyboard's
          Return cannot give. It puts one at the field's caret, and focus goes back to the field just after it. */}
      {renamed >= 0 && rename !== null && (
        <Button
          id="stop-rename-line"
          kind="ghost"
          size="lg"
          onClick={() => {
            const at = field.current;
            const start = at?.selectionStart ?? rename.draft.length;
            const end = at?.selectionEnd ?? start;
            const draft = `${rename.draft.slice(0, start)}\n${rename.draft.slice(end)}`;
            setRename({ ...rename, draft, problem: recheck(rename.problem, draft) });
            requestAnimationFrame(() => {
              field.current?.focus();
              field.current?.setSelectionRange(start + 1, start + 1);
            });
          }}
        >
          New line
        </Button>
      )}
      <p id="points-list-help" className="rp-list-help">
        Shift with a click or an arrow key selects a run; {mac ? 'Command' : 'Ctrl'} with a click or Space adds or takes
        away one. F2 or a double-click renames a stop.
      </p>
    </>
  );
}

/** Where focus goes when the element that held it in the lists is taken away (an Undo of Add point or Add route, a
 *  rename's stop gone) or turned off (a Move button, the selection cleared by Escape): in the part it was in, the row
 *  that takes Tab, else that part's first row, else its first button on; the points' part falls back to the routes'.
 *  `points` is whether the lost element followed the Points heading. */
function keepFocus(root: HTMLElement, points: boolean): void {
  const heading = root.querySelector('#points-list-heading');
  const inPart = (each: Element, mine: boolean) =>
    heading === null || mine === Boolean(heading.compareDocumentPosition(each) & Node.DOCUMENT_POSITION_FOLLOWING);
  const first = (selector: string, mine: boolean) =>
    [...root.querySelectorAll<HTMLElement>(selector)].find(
      (each) => inPart(each, mine) && !each.hasAttribute('disabled'),
    );
  const find = (mine: boolean) =>
    first('[role="option"][tabindex="0"]', mine) ?? first('[role="option"]', mine) ?? first('button', mine);
  (points ? (find(true) ?? find(false)) : find(false))?.focus();
}

/** The Points region's content: the route list over the selected route's points. */
export function Lists(props: ListsProps) {
  const root = useRef<HTMLDivElement>(null);
  // The extra check after round 8, finding 4 (2.4.3): an element of the lists that held focus and is taken away leaves
  // focus on the page; it is put back in the lists, in the part it was in. Focus moved away by the user is never
  // pulled back: only a lost element no longer in the page, with focus on the page's body, is acted on.
  useEffect(() => {
    const at = root.current;
    if (at === null) return;
    let held: { readonly element: Element; readonly points: boolean } | null = null;
    const heading = () => at.querySelector('#points-list-heading');
    const onIn = (event: FocusEvent) => {
      const element = event.target;
      if (!(element instanceof Element)) return;
      const h = heading();
      const after = h !== null && Boolean(h.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
      held = { element, points: after };
    };
    const onOut = (event: FocusEvent) => {
      const element = event.target;
      if (!(element instanceof Element)) return;
      if (event.relatedTarget instanceof Node && !at.contains(event.relatedTarget)) held = null;
      else queueMicrotask(() => {
        // Round 9, finding 1: a button turned off under focus (Escape clearing the selection under "Move route up") is
        // lost, not left, so it is kept.
        const gone = !element.isConnected || element.hasAttribute('disabled');
        if (held?.element === element && !gone && !at.contains(document.activeElement)) held = null;
      });
    };
    // A frame later, after the lists' own moves (Add point's and Add route's, each a frame on): acting at once let a
    // Tab land between this and theirs, which then pulled focus back (add-point-focus in CI's Linux run).
    const lost = () =>
      held !== null &&
      (!held.element.isConnected || held.element.hasAttribute('disabled')) &&
      (document.activeElement === null || document.activeElement === document.body);
    const watch = new MutationObserver(() => {
      if (!lost()) return;
      requestAnimationFrame(() => {
        if (held !== null && lost()) keepFocus(at, held.points);
      });
    });
    at.addEventListener('focusin', onIn);
    at.addEventListener('focusout', onOut);
    watch.observe(at, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    return () => {
      at.removeEventListener('focusin', onIn);
      at.removeEventListener('focusout', onOut);
      watch.disconnect();
    };
  }, []);
  return (
    <div ref={root} className="rp-lists">
      {/* Each list is named by its visible heading, so the label read is the one seen (3.3.2). */}
      <h3 id="route-list-heading" className="rp-list-heading">
        Routes
      </h3>
      <RouteList {...props} />
      <h3 id="points-list-heading" className="rp-list-heading">
        Points
      </h3>
      <PointsList {...props} />
    </div>
  );
}
