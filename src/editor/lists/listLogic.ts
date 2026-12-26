// CORE-12 stage 1: what the route list and the points list decide, apart from the page, so it is proved in Node.
// Routes hold no name yet, so a route is called by its place ("Route 2"); a point by its kind and place, and a stop's
// label after it. The route list moves a route by Alt with an arrow key, by dragging its row, or by the buttons "Move
// route up" and "Move route down" under it (the single-pointer way, 2.5.7); a drop outside the list changes nothing.
// The points list selects: a click or an arrow key selects one point, Shift makes a run from the anchor, Ctrl
// (Command on a Mac) with a click or Space adds or takes away one. Stage 6 (D324, the owner's "Move along its route"):
// it shows a route's points in the lead's travel order, a point called by its row, and moves the one chosen along its
// own run (../../core/model/commands/order.ts) as the route list moves a route: by Alt with an arrow key, by dragging
// its row onto another of its run's, or by "Move point up" and "Move point down" under it. A fork or a join, and a run
// next to one towards it, stays where it is, and the list says why.
import { FORMAT_VERSION, type Project } from '../../adapters/io/format';
import { treeProblem } from '../../adapters/io/json';
import { ARCHIVE_LIMITS } from '../../adapters/io/limits';
import { LIMITS } from '../../core/config/limits';
import type { Branch, OrderRefusal, Span } from '../../core/model/commands/order';
import { countTyping, type ValueDraft } from '../kit/draft';
import { renameStop, withStopLabel } from './commands';
import type { Selection } from '../store/selection';
import type { Store } from '../store/store';

/** The route list's add button, as it reads; the empty list names it (UI-06 J-06). */
export const ADD_ROUTE = 'Add route';
/** The points list's add button, as it reads; the empty list names it (UI-06 J-06). */
export const ADD_POINT = 'Add point';
/** What an empty route list says (UI-06 J-06): what belongs there, its button and what comes next. */
export const NO_ROUTES = 'No routes yet. Press Add route to start one, then add its points.';
/** What an empty points list says (UI-06 J-06): the pointer's way, its button, and the keyboard's way on from there. */
export const NO_POINTS =
  'No points yet. Click the preview to add one, or press Add point to put a stop in the middle of the picture, ' +
  'then move it with the arrow keys on the preview.';

/** A route's name in the lists: its place in the drawing order, from 1. */
export const routeName = (index: number): string => `Route ${String(index + 1)}`;

/** A point's name in the list: "Stop 3" or "Bend 4", a stop's label after it ("Stop 3, Market"). */
export function pointName(kind: 'stop' | 'bend', index: number, label: string): string {
  const own = `${kind === 'stop' ? 'Stop' : 'Bend'} ${String(index + 1)}`;
  return kind === 'stop' && label.trim() !== '' ? `${own}, ${label.trim()}` : own;
}

/** What the announcer says after a route moved: its new name and where it is drawn. */
export function movedWords(to: number, count: number): string {
  const where =
    to === 0
      ? 'drawn first in each layer, under the others'
      : to === count - 1
        ? 'drawn last in each layer, over the others'
        : 'drawn between the others in each layer';
  return `Route moved to place ${String(to + 1)} of ${String(count)}, now ${routeName(to)}, ${where}`;
}

/** A key or a click as the lists read it: the key's name (`KeyboardEvent.key`; empty for a click) and the modifiers
 *  held, the platform's command key folded into `command`. */
export interface Press {
  readonly key: string;
  readonly alt: boolean;
  readonly shift: boolean;
  /** Ctrl, or Command on a Mac. */
  readonly command: boolean;
}

/** What a key does on the route list's row `at` of `count`: focus (and select) another row, select this one (Space,
 *  Enter, as in the points list), move this route there, or nothing. */
export type RouteKey = { readonly act: 'focus' | 'move' | 'select'; readonly to: number } | null;

/** The route list's answer to `press` on row `at` of `count`. */
export function routeKey(press: Press, at: number, count: number): RouteKey {
  const step = press.key === 'ArrowUp' ? -1 : press.key === 'ArrowDown' ? 1 : 0;
  if (press.alt && step !== 0) {
    const to = at + step;
    return to < 0 || to >= count ? null : { act: 'move', to };
  }
  if (press.alt || press.command) return null;
  if (step !== 0) return { act: 'focus', to: Math.min(count - 1, Math.max(0, at + step)) };
  if (press.key === 'Home') return { act: 'focus', to: 0 };
  if (press.key === 'End') return { act: 'focus', to: count - 1 };
  if (press.key === ' ' || press.key === 'Enter') return { act: 'select', to: at };
  return null;
}

/** The selection a choice of route `id` makes: that route, none of its points chosen; or null when it is the route
 *  already chosen, so a click, Space, Enter or an arrow key that lands on it (Up on the first row, Down on the last)
 *  keeps the points chosen on it (Codex round 3, finding 4). */
export function chooseRoute(selection: Selection, id: string): Selection | null {
  return selection.route === id ? null : { route: id, points: [] };
}

/** Whether a pointer event on the route list's rows belongs to the press (Codex round 3, finding 1). While one
 *  pointer holds a press (`held`, its pointerId), only that pointer's moves, release and cancel do, and another
 *  pointer's down, move, release or cancel is ignored, so a second finger can neither take the drag over nor finish
 *  or abandon it (its click is swallowed: routeClick); with none held, only a down does, and starts one. */
export function pressOwns(held: number | null, pointer: number, kind: 'down' | 'move' | 'up' | 'cancel'): boolean {
  return kind === 'down' ? held === null : held === pointer;
}

/** Whether a held press on a route's row still stands (Codex round 7, finding 1): the store holds the very project
 *  object the press found. A step, an Undo, a Redo or a gesture's move makes a new object, whatever it touches; a
 *  selection or the transport keeps it. An Open may hand back the object it was given, so it is heard, not compared
 *  (watchPress). */
export const pressStands = (found: Project, now: Project): boolean => found === now;

/** Watches `store` for the press `found` gives (the project it found, or null with none held) and calls `lost` at the
 *  first change to the project while one is held (Codex round 7, finding 1): at each change the store reports whose
 *  project is not the one the press found, and at every step made, undone or redone and every Open heeded, so neither
 *  an Open of the same project nor a change undone within one report slips by. The drag's own move comes after its
 *  press has ended, and its drawing is the list's, never the store's. Gives back the call that stops watching. */
export function watchPress(
  store: Pick<Store, 'getState' | 'subscribe' | 'heed'>,
  found: () => Project | null,
  lost: () => void,
): () => void {
  const check = (always: boolean) => {
    const press = found();
    if (press !== null && (always || !pressStands(press, store.getState().project))) lost();
  };
  const quit = store.subscribe(() => {
    check(false);
  });
  // A save to file (CORE-07 stage 2) changes no project, so it leaves a press standing.
  const deaf = store.heed((heard) => {
    if (heard.kind !== 'saved') check(true);
  });
  return () => {
    quit();
    deaf();
  };
}

/** What the status region says when a drag abandoned because the list changed under it is released. */
export const listChanged = 'Route not moved: the route list changed during the drag';

/** What the status region says when Alt with an arrow key would move a route while a press is held (Codex round 6,
 *  finding 2): nothing else changes the order until the press ends. */
export const heldSaid = 'Route not moved: a route is pressed or dragged. Release it first.';

/** Whether "Move route up" and "Move route down" are off for the selected route at `at` (-1 for none) of `count`,
 *  `held` while a pointer holds a route's press, and the words that say why while either is (2.5.7's single-pointer way
 * to reorder; the reason describes the button that
 *  is off, as Play's does). */
export function moveOff(
  at: number,
  count: number,
  held = false,
): { readonly up: boolean; readonly down: boolean; readonly why: string | null } {
  if (count <= 1) return { up: true, down: true, why: 'With one route, there is no order to change.' };
  if (at < 0 || at >= count) return { up: true, down: true, why: 'Select a route to move it.' };
  // Codex round 6, finding 2: while a pointer holds a route's press, nothing else changes the order, so both are off
  // and say why; another pointer's press on either does nothing.
  if (held) {
    const why = 'A route is pressed or dragged, so these buttons are off until it is released.';
    return { up: true, down: true, why };
  }
  if (at === 0) return { up: true, down: false, why: `${routeName(at)} is drawn first, so it cannot move up.` };
  if (at === count - 1) {
    return { up: false, down: true, why: `${routeName(at)} is drawn last, so it cannot move down.` };
  }
  return { up: false, down: false, why: null };
}

/** The visible error under the rename field for a label of `length` characters the store refused, or null when the
 *  label is within `max` (Codex round 3, finding 3: what happened and what to do next, tied to the field). */
export function labelProblem(length: number, max: number): string | null {
  if (length <= max) return null;
  const most = max.toLocaleString('en-GB');
  return `That label is too long: a label holds at most ${most} characters. Shorten it and press Enter again.`;
}

/** Why Save could not write `project`, by its own measures of what it writes (save.ts): project.json's bytes, and
 *  Open's limits on its texts in all and its values; null where it could. Only the file Save writes is measured: the
 *  scene, and each picture by its id and type, never its bytes. Round 9, finding 4: a rename that would pass them is
 *  refused in its field, rather than leaving a project Save refuses. */
export function saveRoom(project: Project): string | null {
  const file = {
    app: 'route-plotter',
    format: 'v4',
    version: FORMAT_VERSION,
    scene: project.scene,
    images: project.images.map(({ id, type }) => ({ id, type })),
  };
  const text = JSON.stringify(file);
  const most = ARCHIVE_LIMITS.projectJsonBytes;
  if (new TextEncoder().encode(text).byteLength > most) {
    return `its routes and settings would need more than ${String(most / 1024 / 1024)} MB`;
  }
  const problem = treeProblem(JSON.parse(text));
  return problem?.reason === 'too-large' ? problem.why : null;
}

/** Why renaming stop `pointId` on route `routeId` to `label` would leave `project` too large for Save, or null. The
 *  project is measured (saveRoom) whenever the label grows, as text, which Open's limit on texts in all counts, or as
 *  it is written in project.json, its escapes included, which the file's bytes count: round 1 of the count begun
 *  again, a label of quotes, each written \", grows the file at the same text bytes. A label within both is measured
 *  not at all, as it cannot take the project past either. */
export function renameRoom(project: Project, routeId: string, pointId: string, label: string): string | null {
  const before = project.scene.routes.find((each) => each.id === routeId)?.points.find((each) => each.id === pointId);
  if (before === undefined) return null;
  const bytes = (text: string) => new TextEncoder().encode(text).byteLength;
  const grows =
    bytes(label) > bytes(before.label) || bytes(JSON.stringify(label)) > bytes(JSON.stringify(before.label));
  if (!grows) return null;
  const next = withStopLabel(project, routeId, pointId, label);
  return 'why' in next ? null : saveRoom(next);
}

/** The visible error under the rename field for a label that would leave the project too large to save (`why`,
 *  saveRoom's), with what to do next. */
export function roomProblem(why: string): string {
  return `That label would make the project too large to save: ${why}. Shorten it and press Enter again.`;
}

/** What a key does in the rename field: save, cancel, or nothing. While an input method composes text (`composing`:
 *  the event's isComposing, or its key code 229), Enter picks a candidate and Escape drops the composition, so neither
 *  is the field's (the app opinion: editor keys stand down during composition). Enter with Shift (`shift`) is
 *  the text area's own, a new line in the label (round 2 of the count begun again, finding 2). */
export function renameKey(key: string, composing: boolean, shift = false): 'save' | 'cancel' | null {
  if (composing) return null;
  return key === 'Enter' && !shift ? 'save' : key === 'Escape' ? 'cancel' : null;
}

/** A text's line endings as a text area holds them, every one LF (Codex round 5 of the count begun again, finding 1):
 *  the rename's draft is this from the moment the field opens, so a caret's offsets, New line's included, are the
 *  draft's own. */
export const flatBreaks = (text: string): string => text.replace(/\r\n?/g, '\n');

/** The longest run of lines two texts share, as the line of `now` each line of `was` it matches (-1 for none); past
 *  a million pairs, none are matched, which only gives a long middle's breaks the label's first ending. */
function sharedLines(was: readonly string[], now: readonly string[]): number[] {
  const width = now.length + 1;
  const into = was.map(() => -1);
  if (was.length * now.length > 1_000_000) return into;
  const runs = new Uint32Array((was.length + 1) * width);
  for (let i = was.length - 1; i >= 0; i -= 1) {
    for (let j = now.length - 1; j >= 0; j -= 1) {
      runs[i * width + j] =
        was[i] === now[j]
          ? (runs[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(runs[(i + 1) * width + j] ?? 0, runs[i * width + j + 1] ?? 0);
    }
  }
  for (let i = 0, j = 0; i < was.length && j < now.length; ) {
    if (was[i] === now[j]) {
      into[i] = j;
      i += 1;
      j += 1;
    } else if ((runs[(i + 1) * width + j] ?? 0) >= (runs[i * width + j + 1] ?? 0)) i += 1;
    else j += 1;
  }
  return into;
}

/** A label as saved from the rename field (Codex round 3 of the count begun again, finding 3). A text area shows and
 *  gives back every line ending as LF; a label read from a file may hold CRLF or a lone CR. The runs the draft shares
 *  with the label's start and with its end keep the label's own endings, in order; in the edited middle, a line the
 *  draft keeps from the label (the longest run of lines the two share) keeps the ending after it, so endings in lines
 *  the edit did not touch stand even when both ends were edited (round 5, its named limit), and a line break typed
 *  anew takes the label's first ending. A label with only LF endings, or none, is the draft as it stands. Round 4,
 *  finding 1: a break next to a lone CR is written CRLF, so the two never merge into one on reading; and a result
 *  that would not read back as the draft is the draft. */
export function restoreBreaks(original: string, draft: string): string {
  const ends = original.match(/\r\n|\r|\n/g) ?? [];
  if (ends.every((end) => end === '\n')) return draft;
  const flat = flatBreaks(original);
  if (draft === flat) return original;
  const most = Math.min(flat.length, draft.length);
  let head = 0;
  while (head < most && flat[head] === draft[head]) head += 1;
  let tail = 0;
  while (tail < most - head && flat[flat.length - 1 - tail] === draft[draft.length - 1 - tail]) tail += 1;
  const breaksIn = (text: string) => (text.match(/\n/g) ?? []).length;
  const first = ends[0] ?? '\n';
  const before = breaksIn(flat.slice(0, head));
  const was = flat.slice(head, flat.length - tail).split('\n');
  const now = draft.slice(head, draft.length - tail).split('\n');
  const middle: string[] = now.slice(1).map(() => first);
  sharedLines(was, now).forEach((j, i) => {
    if (j >= 0 && i < was.length - 1 && j < now.length - 1) middle[j] = ends[before + i] ?? first;
  });
  let out = '';
  let made = 0;
  let inside = 0;
  let kept = breaksIn(flat.slice(0, flat.length - tail));
  for (let at = 0; at < draft.length; at += 1) {
    const char = draft[at];
    if (char !== '\n') {
      out += char;
    } else {
      let end: string;
      if (at < head) {
        end = ends[made] ?? '\n';
        made += 1;
      } else if (at >= draft.length - tail) {
        end = ends[kept] ?? '\n';
        kept += 1;
      } else {
        end = middle[inside] ?? first;
        inside += 1;
      }
      out += end === '\n' && out.endsWith('\r') ? '\r\n' : end;
    }
  }
  return flatBreaks(out) === draft ? out : draft;
}

/** A rename's label and what is wrong with it, if anything (Codex round 4 of the count begun again, finding 3): the
 *  draft with the label's own endings put back (restoreBreaks), then its length (labelProblem), then the room Save has
 *  for it (renameRoom). The field asks it on Enter, and again at each change while it shows a problem, so the problem
 *  shown is always the draft's own. */
export function renameCheck(
  project: Project,
  routeId: string,
  point: { readonly id: string; readonly label: string },
  draft: string,
  limit: number,
): { label: string; problem: string | null } {
  const label = restoreBreaks(point.label, draft);
  const long = labelProblem(label.length, limit);
  if (long !== null) return { label, problem: long };
  const room = renameRoom(project, routeId, point.id, label);
  return { label, problem: room === null ? null : roomProblem(room) };
}

/** How long after its up a pointer's owed click is waited for, in ms: a tap's click follows its touchend within about
 *  300 ms, a mouse's or a pen's at once. */
export const OWED_FOR = 1000;

/** A click owed nothing (Codex round 5, finding 2; round 6, finding 3): the pointer whose up put it there, the row its
 *  click can land on (the one it pressed: the click goes to what its down and up share), and the time of that up. Only
 *  an up puts one there (owe): a cancel brings no click, so it owes none. The list forgets every one at the next
 *  pointerdown or keydown anywhere, and each lapses OWED_FOR after its up. */
export interface Owed<Row> {
  readonly pointer: number;
  readonly row: Row;
  readonly at: number;
}

/** The clicks owed after pointer `pointer` rose at `at` from a press on `row` that must choose nothing (abandoned,
 *  dragged, moved off its row, or ignored while another held the press): any it owed before replaced. */
export function owe<Row>(owed: readonly Owed<Row>[], pointer: number, row: Row, at: number): Owed<Row>[] {
  return [...owed.filter((each) => each.pointer !== pointer), { pointer, row, at }];
}

/** The pointer behind a click, from its pointerId and pointerType (Codex round 7, finding 2), or null for a click no
 *  pointer made. Chromium, Firefox (from 129) and WebKit (from 18.2) send clicks as PointerEvents: a pointer's carries
 *  its own pointerId and type (Firefox's mouse is pointer 0), while a click from a key, a script's click() or an
 *  assistive technology carries -1 and an empty type, and an older MouseEvent carries neither. */
export function clickPointer(click: { readonly pointerId?: number; readonly pointerType?: string }): number | null {
  const { pointerId, pointerType } = click;
  const made = pointerId !== undefined && pointerId >= 0 && pointerType !== undefined && pointerType !== '';
  return made ? pointerId : null;
}

/** What a click on route row `row` does: `pointer` is the pointer behind it (clickPointer), null for none; `held`, the
 *  pointer holding a press; `owed`, the clicks owed nothing. A click spends the one owed for this very row within
 *  OWED_FOR by its own pointer, and chooses nothing; a click on another row, after the debt lapsed, or by another
 *  pointer spends none. Otherwise a pointer's click while a press is held is another pointer's and chooses nothing.
 *  A click no pointer made (a key's, a script's, an assistive technology's) is never owed, so it always chooses. */
export function routeClick<Row>(
  pointer: number | null,
  row: Row,
  held: number | null,
  owed: readonly Owed<Row>[],
  at: number,
): { readonly choose: boolean; readonly spend: Owed<Row> | null } {
  if (pointer === null) return { choose: true, spend: null };
  const spend = owed.find((each) => each.row === row && at - each.at <= OWED_FOR && each.pointer === pointer) ?? null;
  if (spend !== null) return { choose: false, spend };
  return { choose: held === null, spend: null };
}

/** Where a route dragged from row `from` lands (Codex round 5, finding 4), from the rows' top and bottom edges and the
 *  pointer: the place `to` it takes (the row under the pointer, the last below them; moveRoute's `to`) and the edge of
 *  that row where the drop's line is drawn, the one the route will stand against: its top when the route moves up,
 *  its bottom when it moves down, none on its own row. Null outside the list. One answer for both, so the line and
 *  the move cannot disagree. */
export function dropPlace(
  rows: readonly { readonly top: number; readonly bottom: number }[],
  inside: boolean,
  y: number,
  from: number,
): { readonly to: number; readonly edge: 'top' | 'bottom' | null } | null {
  if (!inside || rows.length === 0) return null;
  const found = rows.findIndex((row) => y < row.bottom);
  const to = found < 0 ? rows.length - 1 : found;
  return { to, edge: to < from ? 'top' : to > from ? 'bottom' : null };
}

/** Whether two of dropPlace's answers are the same place, so a drag's move that lands where the last one did draws
 *  nothing again (the cold review of stage 6, finding 3: a move a pixel at a time drew the whole list each time). */
export function sameDrop(a: ReturnType<typeof dropPlace>, b: ReturnType<typeof dropPlace>): boolean {
  return a === null || b === null ? a === b : a.to === b.to && a.edge === b.edge;
}

/** Whether a held press is orphaned at a pointer event of the document's (the cold review of stage 6, finding 1): the
 *  event is the held pointer's and the row it pressed has left the page (the points list's rows, gone with the route
 *  chosen, by an Open or by another route chosen), so neither its release nor its lost capture can reach the row, and
 *  the press is given up rather than left to turn the buttons off until the next press. */
export function pressOrphaned(
  held: { readonly pointer: number; readonly row: { readonly isConnected: boolean } } | null,
  pointer: number,
): boolean {
  return held !== null && held.pointer === pointer && !held.row.isConnected;
}

/** The points list's one tab stop (the cold review of stage 6, finding 2): the row of the point that last had focus
 *  (`focused`, its id and the row it was on), wherever it has moved to since, as the route list keeps its tab stop
 *  on a route's id; where that point is gone, the row it was on, or the last; with none, the first. */
export function pointTabStop(
  order: readonly string[],
  focused: { readonly id: string; readonly index: number } | null,
): number {
  if (focused === null) return 0;
  const at = order.indexOf(focused.id);
  return at >= 0 ? at : Math.max(0, Math.min(focused.index, order.length - 1));
}

/** Whether the element with `id` is a part of the rename whose field's id is `prefix`: the field, "Cancel rename"
 *  (`prefix`-cancel) or "New line" (`prefix`-line). CORE-07 stage 6: the list's rename and the outline's may both be
 *  open, so a save that enters one moves focus only when focus is in that one, never when it is in the other's. */
export function inRename(prefix: string, id: string | undefined): boolean {
  return id === prefix || id === `${prefix}-cancel` || id === `${prefix}-line`;
}

/** The stop a rename is open on (Codex round 5, finding 1): the project's opening it began in (the store's Opens
 *  counted
 *  by the list), its route and its stop. */
export interface RenameOn {
  readonly opening: number;
  readonly route: string;
  readonly point: string;
}

/** Whether an open rename still stands: begun in this opening of the project (`opening`), on the route chosen now
 *  (`route`, undefined with none), whose points still hold its stop as a stop. Otherwise it is closed, its draft and
 *  error with it: another project opened (even a copy with the same ids), another route chosen, or the stop taken
 *  away or made a bend (an Undo or a Redo among them). */
export function renameStands(
  on: RenameOn | null,
  opening: number,
  route:
    | { readonly id: string; readonly points: readonly { readonly id: string; readonly kind: 'stop' | 'bend' }[] }
    | undefined,
): boolean {
  if (on === null || route === undefined || on.opening !== opening || on.route !== route.id) return false;
  return route.points.some((point) => point.id === on.point && point.kind === 'stop');
}

/** The open rename: its stop, the text typed, the error shown under the field (null while none is), and whether it has
 *  been refused since it opened: `refused` stays true while the text is corrected, the error clearing as it is typed
 *  right, and tells which field was refused first (kit/draft.ts, point 4). `typedAt` is when its text was last typed,
 *  by `countTyping`, or 0 while it holds none of the person's own: not typed in, or its stop's label has read as it
 *  does since, typed back or changed to it (`renameInStep`). What a save enters is `settleDrafts`' to say
 *  (CORE-07.A38). */
export interface OpenRename {
  readonly on: RenameOn;
  readonly draft: string;
  readonly problem: string | null;
  readonly refused: boolean;
  readonly typedAt: number;
}

/** `on`'s rename as it opens on a stop labelled `label`: nothing typed, nothing refused. The draft holds LF endings
 *  only, as the text area does, so a caret's offsets are the draft's own; the label's own endings are put back on save
 *  (restoreBreaks; round 5 of the count begun again, finding 1). */
export function openRename(on: RenameOn, label: string): OpenRename {
  return { on, draft: flatBreaks(label), problem: null, refused: false, typedAt: 0 };
}

/** The stop `on` names in `project`, or undefined once it is gone. */
const stopOf = (project: Project, on: RenameOn) =>
  project.scene.routes.find((each) => each.id === on.route)?.points.find((each) => each.id === on.point);

/** `rename` as the project now leaves it: once its text reads as its stop's label does, it holds none of the person's
 *  own, whatever the label becomes after (CORE-07.A38). The same rename while nothing changes. */
export function renameInStep(project: Project, rename: OpenRename): OpenRename {
  const point = stopOf(project, rename.on);
  const reads = point !== undefined && rename.draft === flatBreaks(point.label);
  return reads && rename.typedAt > 0 ? { ...rename, typedAt: 0 } : rename;
}

/** `rename` with its text now `draft`, typed at `typedAt`. Round 4 of the count begun again, finding 3: while the field
 *  shows a problem, each change asks again, so the problem shown is always the draft's own (a shorter draft may still
 *  be too large to save; New line may cure one). */
export function retypeRename(
  project: Project,
  rename: OpenRename,
  draft: string,
  typedAt: number = countTyping(),
): OpenRename {
  const point = stopOf(project, rename.on);
  const problem =
    rename.problem === null || point === undefined
      ? null
      : renameCheck(project, rename.on.route, point, draft, LIMITS.textLength).problem;
  return renameInStep(project, { ...rename, draft, problem, typedAt });
}

/** The stop `on` names, told apart from every other: an id may hold any character, a space too. */
export const stopKey = (on: RenameOn) => JSON.stringify([on.route, on.point]);

/** `rename` as the draft a save or an export settles with any other open on its stop (`settleDrafts`, kit/draft.ts), or
 *  null once its stop is gone. */
export function renameDraft(project: Project, rename: OpenRename): ValueDraft | null {
  const { on, draft: text, typedAt } = rename;
  const point = stopOf(project, on);
  if (point === undefined) return null;
  const refused = () => renameCheck(project, on.route, point, text, LIMITS.textLength).problem !== null;
  return { of: stopKey(on), value: flatBreaks(point.label), text, typedAt, refused };
}

/** Enters `rename`'s text as its stop's label, in one undo step, as Enter does and as a save does for one the rule
 *  enters (`settleDrafts`): whether the label changed, or the rename as refused, with why. Round 3 of the count begun
 *  again, finding 3: the label's own line endings are put back where the edit left them (restoreBreaks). Round 9,
 *  finding 4: a label past the length limit, or one that would take the project past what Save writes, is refused here,
 *  rather than leaving a project Save refuses (renameCheck). A stop gone has nothing to enter, so it stops nothing. */
export function enterRename(
  store: Pick<Store, 'getState' | 'dispatch'>,
  rename: OpenRename,
): { readonly ok: true; readonly changed: boolean } | { readonly ok: false; readonly rename: OpenRename } {
  const { project } = store.getState();
  const point = stopOf(project, rename.on);
  if (point === undefined) return { ok: true, changed: false };
  const { label, problem } = renameCheck(project, rename.on.route, point, rename.draft, LIMITS.textLength);
  const outcome = problem === null ? store.dispatch(renameStop(rename.on.route, point.id, label)) : null;
  return outcome?.ok === true ? outcome : { ok: false, rename: { ...rename, problem, refused: true } };
}

/** Where a Shift run starts: the point last chosen without Shift on route `route`, and the points selected beside it
 *  then (`base`), which every run from it keeps. A run is always the anchor's to the point now chosen, never the last
 *  run's end to it, so Shift with the other arrow shrinks it again (Codex round 8, finding 2). It stands only in the
 *  opening it was set in and while the selection is the one the list last left (`after`): a selection made elsewhere
 *  (the preview, an Undo) or a project opened again, even with the same ids, sets it aside. */
export interface Anchor {
  readonly route: string;
  readonly point: string;
  readonly base: readonly string[];
  /** The store's selection the list left: the anchor stands only while the store holds this very object, which it
   *  keeps while the selection's value is unchanged. Round 9, finding 2: the same points picked again elsewhere (the
   *  preview) are a new selection, whose last pick, not the list's old anchor, starts a Shift run. */
  readonly made: Selection;
  readonly opening: number;
}

/** The anchor a choice works from: the list's own where it still stands; else, for Shift, the point picked last, beside
 *  the rest of the selection (the extra check after round 8: a selection the preview made, or one after Ctrl). */
export function anchorFor(
  anchor: Anchor | null,
  selection: Selection,
  routeId: string,
  opening: number,
  shift: boolean,
): Anchor | null {
  const mine = selection.route === routeId ? selection.points : [];
  const stands = anchor !== null && anchor.opening === opening && anchor.route === routeId;
  if (stands && anchor.made === selection) return anchor;
  const last = mine.at(-1);
  if (!shift || last === undefined) return null;
  return { route: routeId, point: last, base: mine.filter((each) => each !== last), made: selection, opening };
}

/** The anchor a choice leaves: Shift keeps the one it ran from; any other choice sets it at the point chosen, beside
 *  what it left selected, even where Ctrl took that point away. `selection` is what the store holds after it. */
export function anchorAfter(
  held: Anchor | null,
  selection: Selection,
  routeId: string,
  opening: number,
  id: string,
  shift: boolean,
): Anchor | null {
  const after = selection.route === routeId ? selection.points : [];
  if (shift) return held === null ? null : { ...held, made: selection };
  return { route: routeId, point: id, base: after.filter((each) => each !== id), made: selection, opening };
}

/** The points selected after a click on `id` (the route's points in order `order`), with the keys held. `anchor`
 *  (anchorFor's), where it is on this route, is where a Shift run starts; else the point picked last. */
export function clickSelect(
  selection: Selection,
  routeId: string,
  order: readonly string[],
  id: string,
  press: Pick<Press, 'shift' | 'command'>,
  anchor: Anchor | null = null,
): Selection {
  const mine = selection.route === routeId ? selection.points : [];
  if (press.command) {
    const points = mine.includes(id) ? mine.filter((each) => each !== id) : [...mine, id];
    return { route: routeId, points };
  }
  const held = anchor !== null && anchor.route === routeId && order.includes(anchor.point) ? anchor : null;
  const start = held?.point ?? mine.at(-1);
  if (press.shift && start !== undefined) {
    const from = order.indexOf(start);
    const to = order.indexOf(id);
    if (from >= 0 && to >= 0) {
      const run = from <= to ? order.slice(from, to + 1) : order.slice(to, from + 1).reverse();
      const kept = held === null ? mine : held.base.filter((each) => order.includes(each));
      const others = kept.filter((each) => !run.includes(each));
      return { route: routeId, points: [...others, ...run.filter((each) => each !== id), id] };
    }
  }
  return { route: routeId, points: [id] };
}

/** What a key does on the points list's row `at`: focus (and maybe select) another row, select this one, or nothing. */
export type PointKey =
  | { readonly act: 'focus'; readonly to: number; readonly select: 'one' | 'extend' | 'none' }
  | { readonly act: 'select'; readonly select: 'one' | 'toggle' }
  | { readonly act: 'rename' }
  | null;

/** The points list's answer to `press` on row `at` of `count`. */
export function pointKey(press: Press, at: number, count: number): PointKey {
  if (press.alt || count === 0) return null;
  const step = press.key === 'ArrowUp' ? -1 : press.key === 'ArrowDown' ? 1 : 0;
  const select = press.shift ? 'extend' : press.command ? 'none' : 'one';
  if (step !== 0) return { act: 'focus', to: Math.min(count - 1, Math.max(0, at + step)), select };
  if (press.key === 'Home') return { act: 'focus', to: 0, select };
  if (press.key === 'End') return { act: 'focus', to: count - 1, select };
  if (press.key === ' ' || press.key === 'Enter') return { act: 'select', select: press.command ? 'toggle' : 'one' };
  if (press.key === 'F2' && !press.shift && !press.command) return { act: 'rename' };
  return null;
}

/** What Alt with an arrow key does on a points list row: move its point one place up (-1) or down (1), or nothing.
 *  Apart from pointKey, which never moves a point, as routeKey's move is apart from its focus. */
export function pointMoveKey(press: Press): -1 | 1 | null {
  if (!press.alt) return null;
  return press.key === 'ArrowUp' ? -1 : press.key === 'ArrowDown' ? 1 : null;
}

/** Why `point` (it, or the point next to it) keeps its place: a fork, a join, or the lead's start that a line from a
 *  point the lead does not reach comes into, which is no join (the review of #266, finding 1). */
function branchWords(branch: Branch, point: string): string {
  if (branch === 'from-unreached') return `a line from a point the lead does not reach comes into ${point}`;
  return `${point} is ${branch === 'fork' ? 'a fork, where the route splits' : 'a join, where lines meet'}`;
}

/** Why a point cannot move, in plain words, as a clause the list's sentences below end with. */
function orderClause(refusal: OrderRefusal): string {
  switch (refusal.refused) {
    case 'branch':
      return branchWords(refusal.branch, 'it');
    case 'next-to-branch':
      return branchWords(refusal.branch, `the point ${refusal.side} it`);
    case 'end-of-run':
      return `it is the ${refusal.side === 'before' ? 'first' : 'last'} point on its run`;
    case 'not-reached':
      return 'the lead does not reach it';
    case 'no-such-point':
      return 'it is no longer on the route';
    case 'not-whole-steps':
      return 'a point moves by whole places';
  }
}

/** What the announcer says when point `name` (its name in the list) was not moved, and why. */
export const notMovedWords = (name: string, refusal: OrderRefusal): string =>
  `${name} not moved: ${orderClause(refusal)}.`;

/** What the announcer says after a point moved: its name before, which way, and its name now (`now`, its new row's). */
export const pointMovedWords = (name: string, steps: number, now: string): string =>
  `${name} moved ${steps < 0 ? 'up' : 'down'}: now ${now}.`;

/** What the status region says when a point's drag abandoned because the list changed under it is released. */
export const pointsChanged = 'Point not moved: the points list changed during the drag';

/** What the status region says when Alt with an arrow key would move a point while a point's press is held. */
export const pointHeldSaid = 'Point not moved: a point is pressed or dragged. Release it first.';

/** The refusal that keeps a point from moving either way, where it is its own (missing, unreached, a branch). */
const ownStop = (span: Span): OrderRefusal | null =>
  ['no-such-point', 'not-reached', 'branch'].includes(span.upStop.refused) ? span.upStop : null;

/** How many places a point dragged onto the row of point `target` moves along its run (its `span`, runSpan's): 0 on
 *  its own row, null for a row off its run, where the drop changes nothing. */
export function dropSteps(span: Span, id: string, target: string): number | null {
  if (target === id) return 0;
  const up = span.up.indexOf(target);
  if (up >= 0) return -(up + 1);
  const down = span.down.indexOf(target);
  return down >= 0 ? down + 1 : null;
}

/** What the announcer says when point `name` is dropped on a row off its run: why it cannot move at all, or the run's
 *  rows it may take (`first` and `last`, the names of the rows at its run's two ends). */
export function offRunWords(name: string, span: Span, first: string, last: string): string {
  const own = ownStop(span);
  if (own !== null) return notMovedWords(name, own);
  if (span.up.length === 0 && span.down.length === 0) {
    return `${name} not moved: ${orderClause(span.upStop)}, and ${orderClause(span.downStop)}.`;
  }
  return `${name} not moved: it moves only along its own run, from ${first} to ${last}.`;
}

/** Whether "Move point up" and "Move point down" are off for the chosen points (`chosen`, how many; `span`, the one
 *  chosen's, null with none or several), `held` while a pointer holds a point's press, and the words that say why
 *  while either is: the reason describes the button that is off, as the route list's moveOff's does. */
export function pointMoveOff(
  span: Span | null,
  name: string,
  chosen: number,
  held = false,
): { readonly up: boolean; readonly down: boolean; readonly why: string | null } {
  if (chosen > 1) {
    return { up: true, down: true, why: 'Select one point to move it: these buttons move one at a time.' };
  }
  if (chosen === 0 || span === null) return { up: true, down: true, why: 'Select a point to move it.' };
  if (held) {
    const why = 'A point is pressed or dragged, so these buttons are off until it is released.';
    return { up: true, down: true, why };
  }
  const up = span.up.length === 0;
  const down = span.down.length === 0;
  const own = ownStop(span);
  if (own !== null) return { up, down, why: `${name} cannot move: ${orderClause(own)}.` };
  if (up && down) {
    const why = `${name} cannot move up: ${orderClause(span.upStop)}; nor down: ${orderClause(span.downStop)}.`;
    return { up, down, why };
  }
  if (up) return { up, down, why: `${name} cannot move up: ${orderClause(span.upStop)}.` };
  if (down) return { up, down, why: `${name} cannot move down: ${orderClause(span.downStop)}.` };
  return { up, down, why: null };
}
