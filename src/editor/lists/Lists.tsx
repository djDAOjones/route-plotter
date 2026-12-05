// CORE-12 stage 1: the route list and the points list, in the frame's Points region (the route list at its top until
// CORE-07's outline: sub-chat 244's plan, "Orchestrator's choice" 2). Each is a listbox of options whose decisions are
// listLogic.ts's. Carbon has no sortable list and no multi-select listbox (its StructuredList selects one row by radio;
// ContainedList has no selection), so these are the house's own on Carbon's tokens and its Button, for the reason D325
// records. The help for each list is a visible line under it, never a title (UI-06 B-07); words in sentence case (B-15).
import { Button, TextInput } from '@carbon/react';
import { useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import type { Announce } from '../kit/announce';
import { addPoint } from '../canvas/commands';
import { addRoute } from '../store/command';
import type { Store } from '../store/store';
import { moveRoute, renameStop } from './commands';
import { clickSelect, dropPlace, movedWords, pointKey, pointName, routeKey, routeName, type Press } from './listLogic';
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

/** A refusal's words for the announcer. */
const refused = (what: string): string => `Could not ${what}: try again, or press Undo if something changed.`;

function RouteList({ store, subscribe, announce, mac }: ListsProps) {
  const state = useSyncExternalStore(subscribe, () => store.getState());
  const routes = state.project.scene.routes;
  const list = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: string; from: number; at: number | null; moved: boolean; y: number } | null>(null);
  // 2.5.2: the row holds the pointer while pressed (for the drag), so the browser sends the click to the row even when
  // the press was moved off it or dragged; such a press is abandoned or a move, never a selection.
  const abandoned = useRef(false);
  const focusRow = (index: number) => {
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[index]?.focus();
  };
  const move = (id: string, to: number) => {
    const outcome = store.dispatch(moveRoute(id, to));
    if (!outcome.ok) announce(refused('move the route'));
    else if (outcome.changed) {
      announce(movedWords(to, routes.length));
      requestAnimationFrame(() => {
        focusRow(to);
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
        <Button kind="tertiary" size="md" onClick={() => store.dispatch(addRoute())}>
          Add route
        </Button>
      </div>
    );
  }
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
                if (!selected) store.select({ route: route.id, points: [] });
              }}
              onKeyDown={(event) => {
                const key = routeKey(pressOf(event, mac), index, routes.length);
                if (key === null) {
                  if (event.key === 'Escape' && drag !== null) setDrag(null);
                  return;
                }
                event.preventDefault();
                event.stopPropagation();
                if (key.act === 'move') move(route.id, key.to);
                else if (key.act === 'select') {
                  if (!selected) store.select({ route: route.id, points: [] });
                } else {
                  const next = routes[key.to];
                  if (next !== undefined) store.select({ route: next.id, points: [] });
                  focusRow(key.to);
                }
              }}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                abandoned.current = false;
                setDrag({ id: route.id, from: index, at: index, moved: false, y: event.clientY });
              }}
              onPointerMove={(event) => {
                if (drag?.id !== route.id) return;
                // A hand's tremor in a click (under 4 px) is not a drag.
                if (!drag.moved && Math.abs(event.clientY - drag.y) < 4) return;
                setDrag({ ...drag, at: placeAt(event), moved: true });
              }}
              onPointerUp={(event) => {
                if (drag?.id !== route.id) return;
                const to = placeAt(event);
                const row = event.currentTarget.getBoundingClientRect();
                const off = event.clientX < row.left || event.clientX > row.right || event.clientY < row.top || event.clientY > row.bottom;
                setDrag(null);
                abandoned.current = drag.moved || off;
                if (!drag.moved) return;
                if (to === null) announce('Route not moved: dropped outside the list');
                else move(route.id, to);
              }}
              onPointerCancel={() => {
                abandoned.current = true;
                setDrag(null);
              }}
            >
              <span className="rp-list-grip" aria-hidden="true">
                ⋮⋮
              </span>
              {routeName(index)}
              {/* The count in words, shown and in brackets so its number is not heard run into the route's: a visually hidden
                  span clipped its own text under text spacing (1.4.12). */}
              <span className="rp-list-count">{route.points.length === 1 ? '(1 point)' : `(${String(route.points.length)} points)`}</span>
            </div>
          );
        })}
      </div>
      <p id="route-list-help" className="rp-list-help">
        The first route is drawn first, under the rest. Drag a route, or press Alt with an arrow key, to change the order.
      </p>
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
    setRenaming(point.id);
  };
  if (route.points.length === 0) {
    return (
      <div className="rp-list-empty">
        <p>
          No points yet. Click the preview to add one, or press Add point to put a stop in the middle of the picture, then
          move it with the arrow keys.
        </p>
        <Button kind="tertiary" size="md" onClick={() => store.dispatch(addPoint(route.id, { x: 0.5, y: 0.5, kind: 'stop' }))}>
          Add point
        </Button>
      </div>
    );
  }
  const at = Math.min(focused, route.points.length - 1);
  return (
    <>
      <div ref={list} id="points-list" role="listbox" aria-labelledby="points-list-heading" aria-multiselectable="true" aria-describedby="points-list-help" className="rp-list">
        {route.points.map((point, index) => {
          const selected = state.selection.route === route.id && state.selection.points.includes(point.id);
          const name = pointName(point.kind, index, point.label);
          if (renaming === point.id) {
            return (
              <div key={point.id} className="rp-list-row rp-list-row--renaming">
                <TextInput
                  id={`rename-${point.id}`}
                  labelText={`Label for ${pointName(point.kind, index, '')}`}
                  size="sm"
                  ref={(input: HTMLInputElement | null) => {
                    input?.focus();
                  }}
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      const outcome = store.dispatch(renameStop(route.id, point.id, draft));
                      if (!outcome.ok) {
                        announce('That label is too long. Shorten it and press Enter again.');
                        return;
                      }
                      if (outcome.changed) announce('Stop renamed');
                    } else if (event.key !== 'Escape') return;
                    event.preventDefault();
                    event.stopPropagation();
                    setRenaming(null);
                    requestAnimationFrame(() => {
                      focusRow(index);
                    });
                  }}
                />
              </div>
            );
          }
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
              {name}
            </div>
          );
        })}
      </div>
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
