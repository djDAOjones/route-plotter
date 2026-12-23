// CORE-12 stage 1: the route list and the points list, in the frame's Points region (the route list at its top until
// CORE-07's outline: sub-chat 244's plan, "Orchestrator's choice" 2). Each is a listbox of options whose decisions are
// listLogic.ts's. Carbon has no sortable list and no multi-select listbox (its StructuredList selects one row by radio;
// ContainedList has no selection), so these are the house's own on Carbon's tokens and its Button, for the reason D325
// records. The help for each list is a visible line under it, never a title (UI-06 B-07); words in sentence case
// (B-15).
import { Button, TextArea } from '@carbon/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Announce, Withdraw } from '../kit/announce';
import { holdRefused } from '../kit/draft';
import { addPoint } from '../canvas/commands';
import { addRoute } from '../store/command';
import type { Store } from '../store/store';
import { moveRoute, reorderPoint } from './commands';
import { runSpan, travelOrder, type Span } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import {
  ADD_POINT,
  ADD_ROUTE,
  NO_POINTS,
  NO_ROUTES,
  anchorAfter,
  anchorFor,
  chooseRoute,
  clickSelect,
  dropSteps,
  heldSaid,
  listChanged,
  moveOff,
  movedWords,
  notMovedWords,
  offRunWords,
  pointHeldSaid,
  pointKey,
  pointMoveKey,
  pointMoveOff,
  pointMovedWords,
  pointName,
  pointsChanged,
  pointTabStop,
  enterRename,
  renameKey,
  renameStands,
  retypeRename,
  routeKey,
  flatBreaks,
  routeName,
  type Anchor,
  type Press,
  type OpenRename,
} from './listLogic';
import { createRenameTeller } from './renameSaid';
import { useRowPress } from './rowPress';
import './listLook.css';

/** What the lists are given: the editor's store, its subscription (the shell's, so the lists read the same moments as
 *  the rest of the page), the announcer that speaks into the shell's one status region, with its withdrawal of what
 *  still waits there (the rename's results: renameSaid.ts), and whether the platform's
 *  command key is Command (a Mac) or Ctrl, for the points list's help and keys. */
export interface ListsProps {
  readonly store: Store;
  readonly subscribe: (listener: () => void) => () => void;
  readonly announce: Announce;
  readonly withdraw?: Withdraw;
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

/** The routes' ids in the store's order now. */
const orderOf = (store: Store): string[] => store.getState().project.scene.routes.map((route) => route.id);

/** A refusal's words for the announcer. */
const refused = (what: string): string => `Could not ${what}: try again, or press Undo if something changed.`;

/** The route the selection is on now, as the store holds it. */
const chosenRoute = (store: Store): Route | undefined => {
  const { project, selection } = store.getState();
  return project.scene.routes.find((each) => each.id === selection.route);
};

/** Point `id`'s name in the points list, at its row in the travel order `rows` of `route`; "Point" for none. */
function rowName(route: Route, rows: readonly string[], id: string | undefined): string {
  const point = route.points.find((each) => each.id === id);
  return point === undefined ? 'Point' : pointName(point.kind, rows.indexOf(point.id), point.label);
}

/**
 * Point `pointId` on the chosen route moved `steps` places along its run (D324), through the store, and what happened
 * said: its name before and after, or why it did not move. Gives back its row now, or -1 when it did not move. Apart
 * from the list, so a drop, a key and a button each move by the same way.
 */
function stepPoint(store: Store, announce: Announce, pointId: string, steps: number): number {
  const route = chosenRoute(store);
  if (route === undefined) return -1;
  const name = rowName(route, travelOrder(route), pointId);
  const outcome = store.dispatch(reorderPoint(route.id, pointId, steps));
  if (!outcome.ok) {
    const refusal = outcome.refusal;
    announce(refusal.why === 'refused-order' ? notMovedWords(name, refusal.refusal) : refused('move the point'));
    return -1;
  }
  const now = chosenRoute(store);
  if (!outcome.changed || now === undefined) return -1;
  const rows = travelOrder(now);
  const to = rows.indexOf(pointId);
  const point = now.points.find((each) => each.id === pointId);
  announce(pointMovedWords(name, steps, point === undefined ? 'Point' : pointName(point.kind, to, '')));
  return to;
}

/** A route's points in travel order, by id and in their rows, and each point's run (runSpan) as it is asked for. */
interface Travel {
  readonly order: readonly string[];
  readonly byId: ReadonlyMap<string, Route['points'][number]>;
  readonly ordered: readonly Route['points'][number][];
  readonly spanOf: (id: string) => Span;
}

/** The cold review of stage 6, finding 3: each route's Travel, kept while the store keeps the route object, which a
 *  change to it replaces; a drag's move draws the points list again, and need not walk the route again. */
const travels = new WeakMap<Route, Travel>();

/** Route `route`'s Travel, worked out once for each route object (travels). */
function travelOf(route: Route): Travel {
  const known = travels.get(route);
  if (known !== undefined) return known;
  const order = travelOrder(route);
  const byId = new Map(route.points.map((point) => [point.id, point]));
  const spans = new Map<string, Span>();
  const spanOf = (id: string): Span => {
    const span = spans.get(id) ?? runSpan(route, id);
    spans.set(id, span);
    return span;
  };
  const travel = { order, byId, ordered: order.flatMap((id) => byId.get(id) ?? []), spanOf };
  travels.set(route, travel);
  return travel;
}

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
  // Round 2 of the count begun again, finding 3: while a row has focus it is the list's one tab stop, so Tab leaves
  // the list from it, even where another row is the chosen one (a drag of a route not chosen focuses the moved row).
  // With focus outside the list, the tab stop is the chosen route's row, or the first, as the listbox pattern has it.
  const [focusedRoute, setFocusedRoute] = useState<string | null>(null);
  // A press and drag on a route's row, and the clicks it owes nothing (rowPress.ts, stage 1's own, moved there in
  // stage 6 for the points list's drag): a drag released on the list moves the route to the place under the pointer.
  const { drag, pressed, chooses, rowHandlers } = useRowPress({
    store,
    announce,
    list,
    buttons: [up, down],
    changed: listChanged,
    placeOf: (id) => orderOf(store).indexOf(id),
    dropped: (id, _from, to) => {
      if (to === null) announce('Route not moved: dropped outside the list');
      else move(id, to);
    },
  });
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
  const move = (id: string, to: number, button?: { readonly current: HTMLButtonElement | null }) => {
    const outcome = store.dispatch(moveRoute(id, to));
    if (!outcome.ok) announce(refused('move the route'));
    else if (outcome.changed) {
      announce(movedWords(to, routes.length));
      requestAnimationFrame(() => {
        if (button === undefined || button.current?.disabled !== false) focusRow(to);
      });
    }
  };
  if (routes.length === 0) {
    return (
      <div className="rp-list-empty">
        <p>{NO_ROUTES}</p>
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
          {ADD_ROUTE}
        </Button>
      </div>
    );
  }
  const at = routes.findIndex((route) => route.id === state.selection.route);
  // Codex round 6, finding 2: while a pointer holds a route's press, the buttons are off and say why, and neither they
  // nor Alt with an arrow key change the order.
  const off = moveOff(at, routes.length, drag !== null);
  const moveBy = (step: -1 | 1, button: { readonly current: HTMLButtonElement | null }) => {
    const route = routes[at];
    if (route !== undefined && !pressed()) move(route.id, at + step, button);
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
                // A click a press owes nothing, or one while another pointer holds a press, chooses nothing; a click no
                // pointer made always chooses (rowPress.ts, `chooses`).
                if (chooses(event)) choose(route.id);
              }}
              onKeyDown={(event) => {
                // Round 9, finding 3: an input method composing owns the key (STACK-06), as in the shell's dispatcher.
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                const key = routeKey(pressOf(event, mac), index, routes.length);
                if (key === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (key.act === 'move') {
                  if (!pressed()) move(route.id, key.to);
                  else announce(heldSaid);
                }
                else if (key.act === 'select') choose(route.id);
                else {
                  const next = routes[key.to];
                  if (next !== undefined) choose(next.id);
                  focusRow(key.to);
                }
              }}
              {...rowHandlers(route.id)}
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

function PointsList({ store, subscribe, announce, withdraw, mac }: ListsProps) {
  // Astra's check after round 8, finding 1: the project and the selection alone, each kept by the store from one change
  // to the next, so a playback frame, which changes neither, draws no list again.
  const state = {
    project: useSyncExternalStore(subscribe, () => store.getState().project),
    selection: useSyncExternalStore(subscribe, () => store.getState().selection),
  };
  const route = state.project.scene.routes.find((each) => each.id === state.selection.route);
  const list = useRef<HTMLDivElement>(null);
  const up = useRef<HTMLButtonElement>(null);
  const down = useRef<HTMLButtonElement>(null);
  // The cold review of stage 6, finding 2: the tab stop follows the point that last had focus, by its id, as the route
  // list's follows a route (pointTabStop), so a point moved by a button while the button keeps focus still takes Tab.
  const [focused, setFocused] = useState<{ readonly id: string; readonly index: number } | null>(null);
  const focusRow = (index: number) => {
    // Read from the store, not this drawing: a move's focus comes a frame after it, in the order it made.
    const now = chosenRoute(store);
    const id = now === undefined ? undefined : travelOrder(now)[index];
    if (id !== undefined) setFocused({ id, index });
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[index]?.focus();
  };
  // Stage 6 (D324): a press and drag on a point's row, the route list's own (rowPress.ts). A drag released on a row of
  // the point's own run moves it there in one step; on a row off its run, or outside the list, it changes nothing and
  // says so. The route and its rows are read from the store at the release: the press stands only while it is the
  // project the press found.
  const { drag, pressed, chooses, rowHandlers } = useRowPress({
    store,
    announce,
    list,
    buttons: [up, down],
    changed: pointsChanged,
    placeOf: (id) => {
      const now = chosenRoute(store);
      return now === undefined ? -1 : travelOrder(now).indexOf(id);
    },
    dropped: (id, _from, to) => {
      const now = chosenRoute(store);
      if (now === undefined) return;
      const rows = travelOrder(now);
      const name = rowName(now, rows, id);
      if (to === null) {
        announce(`${name} not moved: dropped outside the list.`);
        return;
      }
      const span = runSpan(now, id);
      const target = rows[to];
      const steps = target === undefined ? null : dropSteps(span, id, target);
      if (steps === null) {
        const [first, last] = [span.up.at(-1) ?? id, span.down.at(-1) ?? id];
        announce(offRunWords(name, span, rowName(now, rows, first), rowName(now, rows, last)));
        return;
      }
      if (steps === 0) return;
      const at = stepPoint(store, announce, id, steps);
      if (at >= 0) {
        requestAnimationFrame(() => {
          focusRow(at);
        });
      }
    },
    // The cold review of stage 6, finding 1: another route chosen, or none (Escape), takes the rows away under a held
    // press, which is given up then.
    within: state.selection.route,
  });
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
  // The open rename (OpenRename): its stop, the text typed, and (Codex round 3, finding 3) a refused label's error,
  // shown under the field by Carbon's own invalid state (tied to it by aria-describedby, aria-invalid set) until the
  // text is short enough again or the field closes. One value, so closing it drops the draft and the error with it.
  const [rename, setRename] = useState<OpenRename | null>(null);
  // Codex round 5, finding 1: a rename that no longer stands (another project opened, another route chosen, its stop
  // gone, by an Undo or a Redo too) is closed as the list is drawn (React's state adjusted while rendering), never
  // kept to come back with its old draft.
  const stands = renameStands(rename?.on ?? null, opening, route);
  if (rename !== null && !stands) setRename(null);
  // CORE-08 (wish CORE-08.5): what renaming a stop came to, said by one rule (renameSaid.ts); as the open rename goes,
  // by whatever way, a refusal of it still waiting to be heard is taken back.
  const renameSaid = useMemo(() => createRenameTeller(announce, withdraw), [announce, withdraw]);
  const renameOn = stands && rename !== null ? rename.on : null;
  useLayoutEffect(() => {
    if (renameOn === null) return undefined;
    return () => {
      renameSaid.closed();
    };
  }, [renameOn, renameSaid]);
  // Focus moves into the rename field once, as it opens; a stable callback, so a redraw while it is open never pulls
  // focus back from wherever the user has moved it.
  const field = useRef<HTMLTextAreaElement | null>(null);
  const focusOnOpen = useCallback((input: HTMLTextAreaElement | null) => {
    field.current = input;
    input?.focus();
  }, []);
  const focusRowNextFrame = (index: number) => {
    requestAnimationFrame(() => {
      focusRow(index);
    });
  };
  const finishRename = (index: number) => {
    setRename(null);
    focusRowNextFrame(index);
  };
  // Enters the open rename, as Enter does; false when it is refused, the field kept with why. The refusal is said each
  // time at Enter; at a save (`again`) only when it is not the one already shown, as a number field says its own.
  const commitRename = (again: boolean): boolean => {
    if (rename === null || !stands) return true;
    const entered = enterRename(store, rename);
    renameSaid.entered(entered, rename, again);
    if (!entered.ok) setRename(entered.rename);
    return entered.ok;
  };
  // CORE-07: a rename once refused is held (kit/draft.ts, point 4) until it is entered or closed, its text corrected or
  // not, so Save's chord and button enter it first, or stop with focus back in it. A label typed and never refused is
  // not held. Entered so, the field closes: focus in it, or on its buttons, goes to the stop's row, as at Enter, unless
  // another field still refuses its text and takes it (point 5, so the move is given back, not made here); focus
  // elsewhere ("Save project") stays. The ref keeps one hold for the whole refusal, always entering the latest text.
  const enterHeld = useRef<() => boolean | (() => void)>(() => true);
  useLayoutEffect(() => {
    enterHeld.current = () => {
      if (!commitRename(true)) return false;
      const inside = document.activeElement?.id.startsWith('stop-rename') === true;
      setRename(null);
      if (!inside || route === undefined || rename === null) return true;
      const index = travelOrder(route).indexOf(rename.on.point);
      return () => {
        focusRowNextFrame(index);
      };
    };
  });
  const renameHeld = rename !== null && stands && rename.refused;
  useLayoutEffect(
    () => (renameHeld ? holdRefused({ enter: () => enterHeld.current(), input: () => field.current }) : undefined),
    [renameHeld],
  );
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
  // Stage 6: the points in the lead's travel order (travelOrder), each called by its row, so a run stands together and
  // the stop panel names a point as this list does; worked out once a route (travelOf).
  const { order, byId, ordered, spanOf } = travelOf(route);
  const startRename = (index: number) => {
    const point = ordered[index];
    if (point === undefined) return;
    if (point.kind !== 'stop') {
      renameSaid.noLabel();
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
    const open = rename !== null && stands ? ordered.findIndex((each) => each.id === rename.on.point) : -1;
    if (rename !== null && open >= 0 && rename.draft !== flatBreaks(ordered[open]?.label ?? '')) {
      field.current?.focus();
      renameSaid.unfinished(pointName('stop', open, ''));
      return;
    }
    // Round 5 of the count begun again, finding 1: the draft holds LF endings only, as the text area does, so a caret's
    // offsets are the draft's own; the label's own endings are put back on save (restoreBreaks).
    setRename({
      on: { opening, route: route.id, point: point.id },
      draft: flatBreaks(point.label),
      problem: null,
      refused: false,
    });
  };
  const choose = (id: string, press: Pick<Press, 'shift' | 'command'>) => {
    const held = anchorFor(anchor.current, state.selection, route.id, opening, press.shift);
    store.select(clickSelect(state.selection, route.id, order, id, press, held));
    anchor.current = anchorAfter(held, store.getState().selection, route.id, opening, id, press.shift);
  };
  if (route.points.length === 0) {
    return (
      <div className="rp-list-empty">
        <p>{NO_POINTS}</p>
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
          {ADD_POINT}
        </Button>
      </div>
    );
  }
  const at = pointTabStop(order, focused);
  // One look-up a row, not a search of the selection each (astra's finding 1: 10,000 points chosen).
  const picked = new Set(state.selection.route === route.id ? state.selection.points : []);
  const renamed = stands && rename !== null ? ordered.findIndex((point) => point.id === rename.on.point) : -1;
  // Stage 6: the one point chosen, how far it may move each way along its run, and whether the Move buttons are off
  // and why: with none or several chosen, or while a point's press is held, as the route list's are. The cold review's
  // finding 1: held only while its row still holds the pointer (`pressed`), never a press drawn last on a row since
  // taken away.
  const chosen = state.selection.route === route.id ? state.selection.points : [];
  const only = chosen.length === 1 ? chosen[0] : undefined;
  const span = only === undefined || !byId.has(only) ? null : spanOf(only);
  const off = pointMoveOff(span, rowName(route, order, only), chosen.length, drag !== null && pressed());
  // A key leaves focus on the moved point's row. A button keeps it, unless the move turned that button off (the point
  // now at that end of its run): a disabled button cannot hold focus, so it goes to the moved point's row.
  const stepBy = (id: string, step: -1 | 1, button?: { readonly current: HTMLButtonElement | null }) => {
    if (pressed()) {
      announce(pointHeldSaid);
      return;
    }
    const to = stepPoint(store, announce, id, step);
    if (to < 0) return;
    requestAnimationFrame(() => {
      if (button === undefined || button.current?.disabled !== false) focusRow(to);
    });
  };
  // The drop line, only on a row of the dragged point's own run, where a release would move it.
  const dragSpan = drag?.moved === true ? spanOf(drag.id) : null;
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
        {ordered.map((point, index) => {
          const selected = picked.has(point.id);
          const name = pointName(point.kind, index, point.label);
          const lands =
            drag?.moved === true &&
            dragSpan !== null &&
            drag.at?.to === index &&
            (dropSteps(dragSpan, drag.id, point.id) ?? 0) !== 0
              ? drag.at.edge
              : null;
          return (
            <div
              key={point.id}
              role="option"
              aria-selected={selected}
              tabIndex={index === at ? 0 : -1}
              className={`rp-list-row${lands !== null ? ` rp-list-row--lands rp-list-row--lands-${lands}` : ''}${
                drag?.id === point.id && drag.moved ? ' rp-list-row--dragged' : ''
              }`}
              onFocus={() => {
                setFocused({ id: point.id, index });
              }}
              onClick={(event) => {
                // As a route's row: a click a press owes nothing (a drag, an abandoned press) chooses nothing.
                if (!chooses(event)) return;
                choose(point.id, pressOf(event, mac));
                setFocused({ id: point.id, index });
              }}
              onDoubleClick={() => {
                startRename(index);
              }}
              onKeyDown={(event) => {
                // Round 9, finding 3: an input method composing owns the key (STACK-06), as in the shell's dispatcher.
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                // Stage 6: Alt with an arrow key moves the point along its run, as it moves a route.
                const step = pointMoveKey(pressOf(event, mac));
                if (step !== null) {
                  event.preventDefault();
                  event.stopPropagation();
                  stepBy(point.id, step);
                  return;
                }
                const key = pointKey(pressOf(event, mac), index, ordered.length);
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
              {...rowHandlers(point.id)}
            >
              <span className="rp-list-grip" aria-hidden="true">
                ⋮⋮
              </span>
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
            setRename((now) => (now === null ? now : retypeRename(store.getState().project, now, draft)));
          }}
          onKeyDown={(event) => {
            const act = renameKey(event.key, event.nativeEvent.isComposing || event.keyCode === 229, event.shiftKey);
            if (act === null) return;
            event.preventDefault();
            event.stopPropagation();
            if (act === 'save' && !commitRename(false)) return;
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
            setRename(retypeRename(store.getState().project, rename, draft));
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
        away one. F2 or a double-click renames a stop. Points are listed in the order the lead reaches them. Drag a
        point, press Alt with an arrow key, or use Move point up and Move point down, to move it along its own run; a
        fork or a join stays where it is.
      </p>
      {/* 2.5.7: the single-pointer way to move a point, acting on the one selected point, each move as a drag's or a
          key's. A button that is off keeps its name and is described by the line under the two, as the route list's
          are. */}
      <div className="rp-list-moves">
        <Button
          ref={up}
          id="move-point-up"
          kind="secondary"
          disabled={off.up}
          aria-describedby={off.up ? 'point-move-reason' : undefined}
          onClick={() => {
            if (only !== undefined) stepBy(only, -1, up);
          }}
        >
          Move point up
        </Button>
        <Button
          ref={down}
          id="move-point-down"
          kind="secondary"
          disabled={off.down}
          aria-describedby={off.down ? 'point-move-reason' : undefined}
          onClick={() => {
            if (only !== undefined) stepBy(only, 1, down);
          }}
        >
          Move point down
        </Button>
      </div>
      {off.why !== null && (
        <p id="point-move-reason" className="rp-list-help">
          {off.why}
        </p>
      )}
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
