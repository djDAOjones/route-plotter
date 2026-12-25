// CORE-07 stage 6: a stop's rename, moved whole from Lists.tsx (CORE-12) so the points list and the outline each open
// one from the same code: its state, its field and its two buttons, what it says (renameSaid.ts) and its hold on Save
// (kit/draft.ts, point 4). What a rename decides is listLogic.ts's, as before. Each user gives it an id for its field
// (`prefix`: "stop-rename" in the list, "outline-rename" in the outline; the buttons' ids start with it), the routes a
// rename may stand on there, and where focus goes once it is over.
import { Button, TextArea } from '@carbon/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { travelOrder } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import type { Announce, Withdraw } from '../kit/announce';
import { countTyping, holdRefused, type ValueDraft } from '../kit/draft';
import type { Store } from '../store/store';
import { focusLater } from './lateFocus';
import {
  enterRename,
  flatBreaks,
  inRename,
  openRename,
  pointName,
  renameDraft,
  renameKey,
  renameStands,
  retypeRename,
  type OpenRename,
  type RenameOn,
} from './listLogic';
import { createRenameTeller } from './renameSaid';

/** The store's Opens, counted (Codex round 5 on CORE-12, finding 1), so a rename, and the points list's anchor, belong
 *  to one opening of one project; a copy opened with the same ids is another opening. */
export function useOpenings(store: Store): number {
  const [opening, setOpening] = useState(0);
  useEffect(
    () =>
      store.heed((heard) => {
        if (heard.kind === 'open') setOpening((count) => count + 1);
      }),
    [store],
  );
  return opening;
}

/** What a rename is given by the list or the outline that opens it. */
interface RenameOptions {
  readonly store: Store;
  readonly announce: Announce;
  /** Takes back what still waits to be heard (renameSaid.ts); without it a refusal waits its turn. */
  readonly withdraw?: Withdraw;
  /** The field's id; "Cancel rename" and "New line" are `prefix`-cancel and `prefix`-line. */
  readonly prefix: string;
  /** The opening of the project now (`useOpenings`). */
  readonly opening: number;
  /** Route `id` where a rename may stand on it here now, else undefined: the list's stands on the chosen route alone,
   *  the outline's on any route the project holds. */
  readonly routeOf: (id: string) => Route | undefined;
  /** Words after the stop's name in the field's label, where the route must be told: " of Route 2". */
  readonly where?: (routeId: string) => string;
  /** The rename is over, entered or given up, with focus in it: the stop's row is to have focus. */
  readonly back: (on: RenameOn) => void;
}

/** An open rename's way in, and what it draws. */
interface Renaming {
  /** F2, a double-click or "Rename stop" on point `pointId` of route `routeId`: opens its rename, or says why not. */
  readonly start: (routeId: string, pointId: string) => void;
  /** The field and its two buttons while a rename is open, else null. */
  readonly view: ReactElement | null;
}

/** One rename, open on at most one stop at a time. */
export function useRename(options: RenameOptions): Renaming {
  const { store, announce, withdraw, prefix, opening, routeOf, where, back } = options;
  // The open rename (OpenRename): its stop, the text typed, and (Codex round 3, finding 3) a refused label's error,
  // shown under the field by Carbon's own invalid state (tied to it by aria-describedby, aria-invalid set) until the
  // text is short enough again or the field closes. One value, so closing it drops the draft and the error with it.
  const [rename, setRename] = useState<OpenRename | null>(null);
  // Codex round 5, finding 1: a rename that no longer stands (another project opened, its route no longer one it may
  // stand on, its stop gone, by an Undo or a Redo too) is closed as its user is drawn (React's state adjusted while
  // rendering), never kept to come back with its old draft.
  const route = rename === null ? undefined : routeOf(rename.on.route);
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
  const finishRename = (on: RenameOn) => {
    setRename(null);
    back(on);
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
  // CORE-07: an open rename is held (kit/draft.ts, point 4) until it is entered or closed, so Save's chord and button
  // and the exports settle it with any other open on its stop, by the one rule (`settleDrafts`, CORE-07.A38), before
  // they read the project. Entered so, the field closes: focus in it, or on its buttons, goes to the stop's row, as at
  // Enter, unless another field still refuses its text and takes it (point 5, so the move is given back, not made
  // here); focus elsewhere ("Save project") stays. The ref lets one hold always give the latest text. The hold is
  // taken anew as its text is first typed, and as it is first refused, so that a field refused before it still comes
  // before it. `typedAt` is when its text was last typed.
  const typedAt = useRef(0);
  const enterHeld = useRef<() => boolean | (() => void)>(() => true);
  const draftHeld = useRef<() => ValueDraft | null>(() => null);
  useLayoutEffect(() => {
    enterHeld.current = () => {
      if (!commitRename(true)) return false;
      const inside = inRename(prefix, document.activeElement?.id);
      setRename(null);
      if (!inside || rename === null || !stands) return true;
      return () => {
        back(rename.on);
      };
    };
    draftHeld.current = () =>
      rename === null || !stands ? null : renameDraft(store.getState().project, rename, typedAt.current);
  });
  const renameHeld = rename !== null && stands;
  const refused = renameHeld && rename.refused;
  const begun = refused || (renameHeld && rename.typed);
  useLayoutEffect(
    () =>
      renameHeld
        ? holdRefused({
            enter: () => enterHeld.current(),
            input: () => field.current,
            draft: () => draftHeld.current(),
            passed: () => {
              setRename((now) => (now === null ? now : { ...now, typed: false }));
            },
          })
        : undefined,
    [renameHeld, begun, refused],
  );
  // The open rename's stop, by the row it stands on in its route's travel order, as the lists and the outline name it.
  const order = useMemo(() => (route === undefined || !stands ? [] : travelOrder(route)), [route, stands]);
  const nameOf = (pointId: string) => pointName('stop', order.indexOf(pointId), '');
  const start = (routeId: string, pointId: string) => {
    const point = routeOf(routeId)?.points.find((each) => each.id === pointId);
    if (point === undefined) return;
    if (point.kind !== 'stop') {
      renameSaid.noLabel();
      return;
    }
    // Codex round 8, finding 3: F2 again on the stop being renamed goes back to its field, the draft kept; the field is
    // the same one, so its focus-on-open does not run again.
    if (rename !== null && stands && rename.on.route === routeId && rename.on.point === pointId) {
      field.current?.focus();
      return;
    }
    // The extra check after round 8, finding 3: another stop's rename with an unsaved draft is not dropped; focus goes
    // back to its field, and the words say how to finish it.
    const open = rename !== null && stands ? route?.points.find((each) => each.id === rename.on.point) : undefined;
    if (rename !== null && open !== undefined && rename.draft !== flatBreaks(open.label)) {
      field.current?.focus();
      renameSaid.unfinished(nameOf(rename.on.point));
      return;
    }
    setRename(openRename({ opening, route: routeId, point: pointId }, point.label));
  };
  if (rename === null || !stands) return { start, view: null };
  const { on } = rename;
  const view = (
    <>
      {/* 4.1.2: the rename field stands under the list or the tree, never inside it, so each holds its own rows only.
          Round 2 of the count begun again, finding 2: a text area, as a label may hold line breaks (the scene allows
          them, and a one-line field would drop them from a label opened with them); Enter saves, Shift+Enter starts a
          line. 3.1.2: the label is the author's words, in a language the page does not know, so the text area alone is
          marked so (`lang=""`); its name, help and error are the page's English, and stay outside it. */}
      <TextArea
        key={`${String(on.opening)} ${on.route} ${on.point}`}
        ref={focusOnOpen}
        id={prefix}
        lang=""
        labelText={`Rename ${nameOf(on.point)}${where?.(on.route) ?? ''}`}
        helperText="Enter saves the label; Shift+Enter or New line starts a new line; Escape leaves it as it was."
        rows={2}
        value={rename.draft}
        invalid={rename.problem !== null}
        invalidText={rename.problem ?? undefined}
        onChange={(event) => {
          const draft = event.target.value;
          typedAt.current = countTyping();
          setRename((now) => (now === null ? now : retypeRename(store.getState().project, now, draft)));
        }}
        onKeyDown={(event) => {
          const act = renameKey(event.key, event.nativeEvent.isComposing || event.keyCode === 229, event.shiftKey);
          if (act === null) return;
          event.preventDefault();
          event.stopPropagation();
          if (act === 'save' && !commitRename(false)) return;
          finishRename(on);
        }}
      />
      {/* The extra check after round 8, finding 3: a way to cancel that needs no Escape key, for an on-screen keyboard
          with none. It is under the field, so the field's help, Enter and Escape, still comes first. */}
      <Button
        // Its id and New line's are `inRename`'s (listLogic.ts).
        id={`${prefix}-cancel`}
        kind="ghost"
        size="lg"
        onClick={() => {
          finishRename(on);
        }}
      >
        Cancel rename
      </Button>
      {/* Round 3 of the count begun again, finding 2: a line break without Shift+Enter, which an on-screen keyboard's
          Return cannot give. It puts one at the field's caret, and focus goes back to the field just after it,
          unless it has moved meanwhile (lateFocus.ts). */}
      <Button
        id={`${prefix}-line`}
        kind="ghost"
        size="lg"
        onClick={() => {
          const at = field.current;
          const from = at?.selectionStart ?? rename.draft.length;
          const to = at?.selectionEnd ?? from;
          const draft = `${rename.draft.slice(0, from)}\n${rename.draft.slice(to)}`;
          typedAt.current = countTyping();
          setRename(retypeRename(store.getState().project, rename, draft));
          focusLater(document, () => {
            field.current?.focus();
            field.current?.setSelectionRange(from + 1, from + 1);
          });
        }}
      >
        New line
      </Button>
    </>
  );
  return { start, view };
}
