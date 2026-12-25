// CORE-07 stage 4: the outline in the frame's Outline region, above the lists: one closed row, "Scene", that opens to
// every route, and each route to its points (outlineRows.ts). A tree of the house's own on Carbon's tokens, as the
// lists are, since Carbon's TreeView stops every key pressed in it, Save project's among them, and gives a row no place
// in its set. The rows stand flat in the page, each saying its level, its place in its set and whether it is open. What
// a key does and which rows are drawn are outlineView.ts's; this holds what is open and which row takes Tab, both by
// key, so both stand through an Undo.
import { Button } from '@carbon/react';
import { ChevronDown, ChevronRight } from '@carbon/react/icons';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import type { Announce, Withdraw } from '../kit/announce';
import { moveRoute } from '../lists/commands';
import { movedWords, routeName } from '../lists/listLogic';
import { useOpenings, useRename } from '../lists/Rename';
import { refused, stepPoint } from '../lists/stepPoint';
import type { Store } from '../store/store';
import { OutlineEdit } from './OutlineEdit';
import { outlineKey } from './outlineKeys';
import { outlineRows, SCENE_KEY, type OutlineRow } from './outlineRows';
import {
  choiceOf,
  drawnRows,
  drawnWords,
  EARLIER,
  focusLost,
  LATER,
  opensTo,
  OUTLINE_HELP,
  outlineKeyAct,
  ROW_LIMIT,
  rowWords,
  tabStop,
} from './outlineView';
import './outlineLook.css';

/** What the outline is given: the editor's store, its subscription, the shell's, as the lists are, and the announcer
 *  that speaks into the shell's one status region: a move and a refusal are said through it (CORE-07 stage 5). */
export interface OutlineProps {
  readonly store: Store;
  readonly subscribe: (listener: () => void) => () => void;
  readonly announce: Announce;
  /** Takes back what still waits to be heard: a rename's refusal, once that rename has gone (CORE-07 stage 6). */
  readonly withdraw?: Withdraw;
}

/** A button, a field, a text area or a select under the tree, which `keeps` holds while it has focus. */
type Control = HTMLButtonElement | HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const controlOf = (target: EventTarget): Control | null =>
  target instanceof HTMLButtonElement ||
  target instanceof HTMLInputElement ||
  target instanceof HTMLTextAreaElement ||
  target instanceof HTMLSelectElement
    ? target
    : null;

/** Nothing open: the outline at rest, and after a project is opened (CORE-07.A17). */
const CLOSED: ReadonlySet<string> = new Set();

interface TreeRowProps {
  readonly row: OutlineRow;
  /** Whether it is the tree's one tab stop. */
  readonly tab: boolean;
  readonly onFocus: () => void;
  readonly onClick: (event: MouseEvent) => void;
  readonly onKeyDown: (event: KeyboardEvent) => void;
}

/** One row of the tree, named by the words it shows; apart from the tree so what it says is proved in Node. */
export function TreeRow({ row, tab, onFocus, onClick, onKeyDown }: TreeRowProps) {
  const words = rowWords(row);
  const Arrow = row.open === true ? ChevronDown : ChevronRight;
  return (
    <div
      role="treeitem"
      aria-level={row.level}
      aria-posinset={row.posInSet}
      aria-setsize={row.setSize}
      aria-expanded={row.open ?? undefined}
      aria-selected={row.kind === 'scene' ? undefined : row.selected}
      tabIndex={tab ? 0 : -1}
      className="rp-outline-row"
      onFocus={onFocus}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {row.level < 3 && (
        <span className="rp-outline-arrow" aria-hidden="true">
          {row.open !== null && <Arrow size={16} />}
        </span>
      )}
      <span className="rp-outline-words">
        <span className="rp-outline-name">{row.name}</span>
        {/* In brackets, so its number is not heard run into the name's, as the route list's count is. */}
        {words !== null && <span className="rp-outline-detail">({words})</span>}
      </span>
    </div>
  );
}

/** The Outline region's content: the tree, and under it, once it is open, its help and the way to rows not drawn. */
export function Outline({ store, subscribe, announce, withdraw }: OutlineProps) {
  // The project and the selection alone, as the lists read them, so a playback frame draws nothing here.
  const projectNow = () => store.getState().project;
  const selectionNow = () => store.getState().selection;
  const project = useSyncExternalStore(subscribe, projectNow, projectNow);
  const selection = useSyncExternalStore(subscribe, selectionNow, selectionNow);
  const [open, setOpen] = useState(CLOSED);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  useEffect(
    () =>
      store.heed((heard) => {
        if (heard.kind !== 'open') return;
        setOpen(CLOSED);
        setFocusKey(null);
      }),
    [store],
  );
  const rows = useMemo(() => outlineRows(project, selection, open), [project, selection, open]);
  const at = tabStop(rows, focusKey);
  const drawn = drawnRows(rows.length, at);
  const tree = useRef<HTMLDivElement>(null);
  // Whether focus is in the tree, which button or field under it has it, and whether it is owed to the tab stop's row
  // once that row is drawn.
  const inside = useRef(false);
  const button = useRef<Control | null>(null);
  const owed = useRef(false);
  const rowAt = (index: number) => tree.current?.children[index - drawn.start];
  const focusRow = (index: number) => {
    const row = rowAt(index);
    if (row instanceof HTMLElement) {
      row.focus();
      return;
    }
    // A row not drawn: made the tab stop, which draws the rows round it, and focused then.
    owed.current = true;
    setFocusKey(rows[index]?.key ?? null);
  };
  // 2.4.3: focus goes to a row just drawn (above), and back into the tree when the row that held it was taken away by an
  // Undo or moved by a new order, either of which leaves it on the page's body; so too when the button that held it was
  // taken away or turned off, by an Undo, a Delete or an Open. Never when the user moved it.
  useLayoutEffect(() => {
    const now = document.activeElement;
    const where = now === null || now === document.body ? 'nothing' : now === button.current ? 'button' : 'other';
    if (!owed.current && !focusLost({ row: inside.current, button: button.current }, where)) return;
    owed.current = false;
    button.current = null;
    const row = rowAt(at);
    if (row instanceof HTMLElement) row.focus();
  });
  const setRowOpen = (key: string, value: boolean) => {
    const next = new Set(open);
    if (value) next.add(key);
    else next.delete(key);
    setOpen(next);
  };
  // Space, Enter or a click: the scene opens or closes; a route or a point is chosen in the store's one selection, which
  // the lists and the preview read too, never an undo step. A closed route opens as well (CORE-07.A18), and an open one
  // that is all that is chosen closes (CORE-07.A22).
  // CORE-07 stage 6: with Cmd or Ctrl (`command`) a point is added to those chosen, or taken away, and nothing opens.
  const enter = (row: OutlineRow, command = false) => {
    const { selection: before } = store.getState();
    const next = choiceOf(before, row, command);
    const opens = command && row.pointId !== null ? null : opensTo(before, row);
    if (next !== null) store.select(next);
    if (opens !== null) setRowOpen(row.key, opens);
  };
  // Alt with an arrow key: the row's route one place on in the drawing order, or its point along its run, in the lists'
  // words; the row keeps focus, by its key, wherever it goes. A route at the end it is moved towards stays, as there.
  const move = (row: OutlineRow, step: -1 | 1) => {
    if (row.routeId === null) return;
    if (row.pointId !== null) {
      stepPoint(store, announce, row.routeId, row.pointId, step);
      return;
    }
    const to = row.posInSet - 1 + step;
    if (to < 0 || to >= row.setSize) return;
    const outcome = store.dispatch(moveRoute(row.routeId, to));
    if (!outcome.ok) announce(refused('move the route'));
    else if (outcome.changed) announce(movedWords(to, row.setSize));
  };
  // What was just added is what is chosen: its row is shown, the scene and its route opened, and takes Tab.
  const showAdded = () => {
    const { route, points } = store.getState().selection;
    if (route === null) return;
    const key = outlineKey('route', route);
    const [point] = points;
    setOpen(new Set([...open, SCENE_KEY, key]));
    setFocusKey(point === undefined ? key : outlineKey('point', route, point));
  };
  const focusKeyed = (key: string) => {
    owed.current = true;
    setFocusKey(key);
  };
  // CORE-07 stage 6: a stop's rename, the points list's own (lists/Rename.tsx), on any route the project holds: F2
  // acts on the row with focus, whose route need not be the chosen one. Once it is over, its stop's row takes focus.
  const opening = useOpenings(store);
  const rename = useRename({
    store,
    announce,
    withdraw,
    prefix: 'outline-rename',
    opening,
    routeOf: (id) => project.scene.routes.find((each) => each.id === id),
    where: (id) => ` of ${routeName(project.scene.routes.findIndex((each) => each.id === id))}`,
    back: (on) => {
      focusKeyed(outlineKey('point', on.route, on.point));
    },
  });
  // Round the buttons and the fields, so the effect above knows which of them had focus once it is gone.
  const keeps = {
    onFocus: ({ target }: FocusEvent) => {
      const control = controlOf(target);
      if (control !== null) button.current = control;
    },
    onBlur: ({ target, relatedTarget }: FocusEvent) => {
      const held = controlOf(target);
      if (held === null) return;
      if (relatedTarget !== null) {
        button.current = null;
        return;
      }
      // As for the tree below; a button turned off under focus was not left by the user, so it is still held.
      queueMicrotask(() => {
        const left = !focusLost({ row: false, button: held }, 'nothing') && document.activeElement !== held;
        if (left && button.current === held) button.current = null;
      });
    },
  };
  return (
    <div className="rp-outline">
      <div
        ref={tree}
        id="outline-tree"
        role="tree"
        aria-labelledby="outline-heading"
        aria-describedby={rows[0]?.open === true ? 'outline-help' : undefined}
        aria-multiselectable="true"
        className="rp-outline-tree"
        onFocus={() => {
          inside.current = true;
        }}
        onBlur={(event) => {
          const { target, relatedTarget } = event;
          if (relatedTarget instanceof Node) inside.current = event.currentTarget.contains(relatedTarget);
          // Focus gone to nothing: a press on the page's own ground left the tree, the window losing focus did not.
          else {
            queueMicrotask(() => {
              if (target.isConnected && document.activeElement !== target) inside.current = false;
            });
          }
        }}
      >
        {rows.slice(drawn.start, drawn.end).map((row, offset) => {
          const index = drawn.start + offset;
          return (
            <TreeRow
              key={row.key}
              row={row}
              tab={index === at}
              onFocus={() => {
                setFocusKey(row.key);
              }}
              onClick={(event) => {
                // Also for a click that brought no focus (an assistive technology's): the rows drawn follow the tab stop.
                setFocusKey(row.key);
                const arrow = event.target instanceof Element && event.target.closest('.rp-outline-arrow') !== null;
                if (arrow && row.open !== null) setRowOpen(row.key, !row.open);
                else enter(row, event.metaKey || event.ctrlKey);
              }}
              onKeyDown={(event) => {
                // An input method composing owns the key (STACK-06), as in the shell's dispatcher.
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                const { key, altKey: alt, shiftKey: shift, repeat } = event;
                const command = event.ctrlKey || event.metaKey;
                const act = outlineKeyAct({ key, alt, shift, command, repeat }, rows, index);
                if (act === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (act.act === 'focus') focusRow(act.to);
                else if (act.act === 'open') setRowOpen(row.key, act.open);
                else if (act.act === 'enter') enter(row);
                else if (act.act === 'move') move(row, act.step);
                else if (act.act === 'toggle') enter(row, true);
                else if (act.act === 'rename' && row.routeId !== null && row.pointId !== null) {
                  rename.start(row.routeId, row.pointId);
                }
              }}
            />
          );
        })}
      </div>
      {rows.length > ROW_LIMIT && (
        <>
          {/* Above its buttons, so it stands apart from the help under them: two blocks of text, not one (1.4.8). */}
          <p id="outline-drawn" className="rp-outline-help">
            {drawnWords(drawn, rows.length)}
          </p>
          <div className="rp-outline-more" {...keeps}>
            {/* Each goes to the nearest row it brings, so what was asked for is where reading goes on, and a button
                turned off at an end by its own press never keeps focus. Gone or turned off by anything else, it gives
                focus to the tab stop's row (the effect above). */}
            <Button
              kind="secondary"
              disabled={drawn.start === 0}
              aria-describedby="outline-drawn"
              onClick={() => {
                focusRow(drawn.start - 1);
              }}
            >
              {EARLIER}
            </Button>
            <Button
              kind="secondary"
              disabled={drawn.end === rows.length}
              aria-describedby="outline-drawn"
              onClick={() => {
                focusRow(drawn.end);
              }}
            >
              {LATER}
            </Button>
          </div>
        </>
      )}
      {rows[0]?.open === true && (
        <p id="outline-help" className="rp-outline-help">
          {OUTLINE_HELP}
        </p>
      )}
      {/* CORE-07 stage 6: "Add route" is always in sight (the owner's change to CORE-07.A23); the rest of the editing
          while "Scene" is open, or while there are no routes. */}
      <div className="rp-outline-edit" {...keeps}>
        <OutlineEdit
          store={store}
          project={project}
          selection={selection}
          announce={announce}
          whole={rows[0]?.open === true || project.scene.routes.length === 0}
          added={showAdded}
          gone={focusKeyed}
          rename={rename.start}
          renaming={rename.view}
        />
      </div>
    </div>
  );
}
