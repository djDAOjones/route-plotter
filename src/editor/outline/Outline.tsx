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
import type { Store } from '../store/store';
import { outlineRows, type OutlineRow } from './outlineRows';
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

/** What the outline is given: the editor's store and its subscription, the shell's, as the lists are. */
export interface OutlineProps {
  readonly store: Store;
  readonly subscribe: (listener: () => void) => () => void;
}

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
export function Outline({ store, subscribe }: OutlineProps) {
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
  // Whether focus is in the tree, which of the two buttons has it, and whether it is owed to the tab stop's row once
  // that row is drawn.
  const inside = useRef(false);
  const button = useRef<HTMLButtonElement | null>(null);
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
  const enter = (row: OutlineRow) => {
    const { selection: before } = store.getState();
    const next = choiceOf(before, row);
    const opens = opensTo(before, row);
    if (next !== null) store.select(next);
    if (opens !== null) setRowOpen(row.key, opens);
  };
  // Each button's own, so the effect above knows which of them had focus once it is gone.
  const keeps = {
    onFocus: ({ currentTarget }: FocusEvent<HTMLButtonElement>) => {
      button.current = currentTarget;
    },
    onBlur: ({ currentTarget: held, relatedTarget }: FocusEvent<HTMLButtonElement>) => {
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
                else enter(row);
              }}
              onKeyDown={(event) => {
                // An input method composing owns the key (STACK-06), as in the shell's dispatcher.
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                const { key, altKey: alt, shiftKey: shift } = event;
                const act = outlineKeyAct({ key, alt, shift, command: event.ctrlKey || event.metaKey }, rows, index);
                if (act === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (act.act === 'focus') focusRow(act.to);
                else if (act.act === 'open') setRowOpen(row.key, act.open);
                // A held key acts once, as the editor's own do.
                else if (act.act === 'enter' && !event.repeat) enter(row);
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
          <div className="rp-outline-more">
            {/* Each goes to the nearest row it brings, so what was asked for is where reading goes on, and a button
                turned off at an end by its own press never keeps focus. Gone or turned off by anything else, it gives
                focus to the tab stop's row (the effect above). */}
            <Button
              {...keeps}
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
              {...keeps}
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
    </div>
  );
}
