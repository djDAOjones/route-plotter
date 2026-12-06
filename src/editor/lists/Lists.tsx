// CORE-12 stage 1: the route list and the points list, in the frame's Points region (the route list at its top until
// CORE-07's outline: sub-chat 244's plan, "Orchestrator's choice" 2). Each is a listbox of options whose decisions are
// listLogic.ts's. Carbon has no sortable list and no multi-select listbox (its StructuredList selects one row by radio;
// ContainedList has no selection), so these are the house's own on Carbon's tokens and its Button, for the reason D325
// records. The help for each list is a visible line under it, never a title (UI-06 B-07); words in sentence case (B-15).
import { Button, TextInput } from '@carbon/react';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import type { Announce } from '../kit/announce';
import { addPoint } from '../canvas/commands';
import { addRoute } from '../store/command';
import type { Store } from '../store/store';
import { moveRoute, renameStop } from './commands';
import { LIMITS } from '../../core/config/limits';
import { chooseRoute, clickSelect, dragTakesEscape, dropPlace, labelProblem, moveOff, movedWords, pointKey, pointName, pressOwns, renameKey, routeKey, routeName, type Press } from './listLogic';
import './listLook.css';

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

/** Input types that take no typed text, and the roles that do, as shell/keydown.ts reads a field that types. */
const UNTYPED = new Set(['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit']);
const TYPING = 'textarea, select, [role="textbox"], [role="searchbox"], [role="combobox"]';

/** Where an Escape fell, for a held route drag (Codex round 4, finding 1): whether the key's target or the focused
 *  element takes typed text, as shell/keydown.ts's placeOf reads it, and whether either stands in an open dialog (a
 *  native one with `open`, or Carbon's Modal while its outer box `is-visible`). */
function escapePlace(...where: readonly (EventTarget | null)[]): { readonly typing: boolean; readonly dialog: boolean } {
  const els = where.filter((each): each is Element => each instanceof Element);
  const typing = els.some(
    (el) => (el instanceof HTMLInputElement && !UNTYPED.has(el.type)) || (el instanceof HTMLElement && el.isContentEditable) || el.closest(TYPING) !== null,
  );
  const dialog = els.some((el) => {
    const native = el.closest('dialog');
    if (native instanceof HTMLDialogElement && native.open) return true;
    const modal = el.closest('[aria-modal="true"]');
    if (modal === null) return false;
    const carbon = modal.closest('.cds--modal');
    return carbon === null || carbon.classList.contains('is-visible');
  });
  return { typing, dialog };
}

/** A refusal's words for the announcer. */
const refused = (what: string): string => `Could not ${what}: try again, or press Undo if something changed.`;

function RouteList({ store, subscribe, announce, mac }: ListsProps) {
  const state = useSyncExternalStore(subscribe, () => store.getState());
  const routes = state.project.scene.routes;
  const list = useRef<HTMLDivElement>(null);
  const up = useRef<HTMLButtonElement>(null);
  const down = useRef<HTMLButtonElement>(null);
  const [drag, setDrag] = useState<{ id: string; from: number; at: number | null; moved: boolean; y: number } | null>(null);
  // 2.5.2: the row holds the pointer while pressed (for the drag), so the browser sends the click to the row even when
  // the press was moved off it or dragged; such a press is abandoned or a move, never a selection.
  const abandoned = useRef(false);
  const held = useRef<{ readonly row: HTMLElement; readonly pointer: number } | null>(null);
  // Codex round 3, finding 1: the pointer that holds the press, while its row still holds it (a row taken out of the
  // page, or a capture lost with no release heard, holds nothing, so the next press is not refused for ever).
  const holding = (): number | null => {
    const press = held.current;
    return press !== null && press.row.isConnected && press.row.hasPointerCapture(press.pointer) ? press.pointer : null;
  };
  const choose = (id: string) => {
    const next = chooseRoute(state.selection, id);
    if (next !== null) store.select(next);
  };
  // 2.5.2 (Codex round 2): Escape while a route is pressed abandons the press, wherever focus is (a touch press moves
  // none): the row lets the pointer go, and the click that may follow selects nothing and moves nothing. An open drag
  // owns Escape before the selection (shell/keydown.ts), so the page's listener never hears it. Codex round 4, finding
  // 1: text entry, composition and a dialog own it first (dragTakesEscape), so a touch drag held while the rename
  // field has focus leaves that field its Escape and its input method the key; the drag stays held.
  useEffect(() => {
    if (drag === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (!dragTakesEscape(event.key, event.isComposing || event.keyCode === 229, escapePlace(event.target, document.activeElement))) return;
      event.preventDefault();
      event.stopPropagation();
      const press = held.current;
      if (press?.row.hasPointerCapture(press.pointer) === true) press.row.releasePointerCapture(press.pointer);
      held.current = null;
      abandoned.current = true;
      if (drag.moved) announce('Route not moved: the drag was cancelled');
      setDrag(null);
    };
    addEventListener('keydown', onKey, true);
    return () => {
      removeEventListener('keydown', onKey, true);
    };
  }, [drag, announce]);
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
    [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])].map((row) => row.getBoundingClientRect());
  const placeAt = (event: PointerEvent) => {
    const box = list.current?.getBoundingClientRect();
    const inside = box !== undefined && event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    return dropPlace(rows(), inside, event.clientY);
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
  const off = moveOff(at, routes.length);
  const moveBy = (step: -1 | 1, pressed: { readonly current: HTMLButtonElement | null }) => {
    const route = routes[at];
    if (route !== undefined) move(route.id, at + step, pressed);
  };
  return (
    <>
      <div ref={list} id="route-list" role="listbox" aria-labelledby="route-list-heading" aria-describedby="route-list-help" className="rp-list">
        {routes.map((route, index) => {
          const selected = state.selection.route === route.id;
          const lands = drag !== null && drag.moved && drag.at === index && drag.from !== index;
          return (
            <div
              key={route.id}
              role="option"
              aria-selected={selected}
              tabIndex={selected || (state.selection.route === null && index === 0) ? 0 : -1}
              className={`rp-list-row${lands ? ' rp-list-row--lands' : ''}${drag?.id === route.id && drag.moved ? ' rp-list-row--dragged' : ''}`}
              onClick={() => {
                if (abandoned.current) {
                  abandoned.current = false;
                  return;
                }
                // A click while a press is held is another pointer's (a second finger's): it chooses nothing.
                if (holding() !== null) return;
                choose(route.id);
              }}
              onKeyDown={(event) => {
                const key = routeKey(pressOf(event, mac), index, routes.length);
                if (key === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (key.act === 'move') move(route.id, key.to);
                else if (key.act === 'select') choose(route.id);
                else {
                  const next = routes[key.to];
                  if (next !== undefined) choose(next.id);
                  focusRow(key.to);
                }
              }}
              onPointerDown={(event) => {
                if (event.button !== 0 || !pressOwns(holding(), event.pointerId, 'down')) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                held.current = { row: event.currentTarget, pointer: event.pointerId };
                abandoned.current = false;
                setDrag({ id: route.id, from: index, at: index, moved: false, y: event.clientY });
              }}
              onPointerMove={(event) => {
                if (drag?.id !== route.id || !pressOwns(held.current?.pointer ?? null, event.pointerId, 'move')) return;
                // A hand's tremor in a click (under 4 px) is not a drag.
                if (!drag.moved && Math.abs(event.clientY - drag.y) < 4) return;
                setDrag({ ...drag, at: placeAt(event), moved: true });
              }}
              onPointerUp={(event) => {
                if (drag?.id !== route.id || !pressOwns(held.current?.pointer ?? null, event.pointerId, 'up')) return;
                const to = placeAt(event);
                const row = event.currentTarget.getBoundingClientRect();
                const off = event.clientX < row.left || event.clientX > row.right || event.clientY < row.top || event.clientY > row.bottom;
                setDrag(null);
                held.current = null;
                abandoned.current = drag.moved || off;
                if (!drag.moved) return;
                if (to === null) announce('Route not moved: dropped outside the list');
                else move(route.id, to);
              }}
              onPointerCancel={(event) => {
                if (!pressOwns(held.current?.pointer ?? null, event.pointerId, 'cancel')) return;
                abandoned.current = true;
                held.current = null;
                setDrag(null);
              }}
            >
              <span className="rp-list-grip" aria-hidden="true">
                ⋮⋮
              </span>
              <span className="rp-list-name">{routeName(index)}</span>
              {/* The count in words, shown and in brackets so its number is not heard run into the route's: a visually hidden
                  span clipped its own text under text spacing (1.4.12). */}
              <span className="rp-list-count">{route.points.length === 1 ? '(1 point)' : `(${String(route.points.length)} points)`}</span>
            </div>
          );
        })}
      </div>
      <p id="route-list-help" className="rp-list-help">
        The first route is drawn first, under the rest. Drag a route, press Alt with an arrow key, or use Move route up
        and Move route down, to change the order.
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
  const state = useSyncExternalStore(subscribe, () => store.getState());
  const route = state.project.scene.routes.find((each) => each.id === state.selection.route);
  const list = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(0);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  // Codex round 3, finding 3: a refused label's error, shown under the field by Carbon's own invalid state (tied to it
  // by aria-describedby, aria-invalid set) until the text is short enough again or the field closes.
  const [problem, setProblem] = useState<string | null>(null);
  // Focus moves into the rename field once, as it opens; a stable callback, so a redraw while it is open never pulls
  // focus back from wherever the user has moved it.
  const focusOnOpen = useCallback((input: HTMLInputElement | null) => {
    input?.focus();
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
    setDraft(point.label);
    setProblem(null);
    setRenaming(point.id);
  };
  if (route.points.length === 0) {
    return (
      <div className="rp-list-empty">
        <p>
          No points yet. Click the preview to add one, or press Add point to put a stop in the middle of the picture, then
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
  const renamed = route.points.findIndex((point) => point.id === renaming);
  const finishRename = (index: number) => {
    setRenaming(null);
    setProblem(null);
    requestAnimationFrame(() => {
      focusRow(index);
    });
  };
  return (
    <>
      <div ref={list} id="points-list" role="listbox" aria-labelledby="points-list-heading" aria-multiselectable="true" aria-describedby="points-list-help" className="rp-list">
        {route.points.map((point, index) => {
          const selected = state.selection.route === route.id && state.selection.points.includes(point.id);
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
                store.select(clickSelect(state.selection, route.id, order, point.id, pressOf(event, mac)));
                setFocused(index);
              }}
              onDoubleClick={() => {
                startRename(index);
              }}
              onKeyDown={(event) => {
                const key = pointKey(pressOf(event, mac), index, route.points.length);
                if (key === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (key.act === 'rename') startRename(index);
                else if (key.act === 'select') {
                  store.select(clickSelect(state.selection, route.id, order, point.id, { shift: false, command: key.select === 'toggle' }));
                } else {
                  const id = order[key.to];
                  if (key.select !== 'none' && id !== undefined) {
                    store.select(clickSelect(state.selection, route.id, order, id, { shift: key.select === 'extend', command: false }));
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
      {/* 4.1.2: the rename field stands under the list, never inside it, so the listbox holds options only. */}
      {renamed >= 0 && (
        <TextInput
          key={renaming}
          ref={focusOnOpen}
          id="stop-rename"
          labelText={`Rename ${pointName('stop', renamed, '')}`}
          helperText="Enter saves the label; Escape leaves it as it was."
          size="lg"
          value={draft}
          invalid={problem !== null}
          invalidText={problem ?? undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            if (problem !== null && labelProblem(event.target.value.length, LIMITS.textLength) === null) setProblem(null);
          }}
          onKeyDown={(event) => {
            const point = route.points[renamed];
            const act = renameKey(event.key, event.nativeEvent.isComposing || event.keyCode === 229);
            if (act === null || point === undefined) return;
            event.preventDefault();
            event.stopPropagation();
            if (act === 'save') {
              const outcome = store.dispatch(renameStop(route.id, point.id, draft));
              if (!outcome.ok) {
                const words = labelProblem(draft.length, LIMITS.textLength);
                setProblem(words);
                announce(words ?? refused('rename the stop'));
                return;
              }
              if (outcome.changed) announce('Stop renamed');
            }
            finishRename(renamed);
          }}
        />
      )}
      <p id="points-list-help" className="rp-list-help">
        Shift with a click or an arrow key selects a run; {mac ? 'Command' : 'Ctrl'} with a click or Space adds or takes
        away one. F2 or a double-click renames a stop.
      </p>
    </>
  );
}

/** The Points region's content: the route list over the selected route's points. */
export function Lists(props: ListsProps) {
  return (
    <div className="rp-lists">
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
