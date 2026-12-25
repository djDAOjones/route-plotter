// CORE-12 stage 1: the route list's moves and the points list's selection, through the store as the page runs them.
// Stage 6 (D324): the points list's travel order and its moves of a point along its run.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newLine, newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { runSpan, travelOrder } from '../../core/model/commands/order';
import { createStore } from '../store/store';
import { addRoute } from '../store/command';
import { addPoint } from '../canvas/commands';
import { stopsShown } from '../panels/StopPanel';
import { moveRoute, renameStop, reorderPoint, withStopLabel } from './commands';
import { saveProject } from '../../adapters/io/save';
import { decodeHeader } from '../../adapters/io/fixtures';
import {
  inRename,
  anchorAfter,
  anchorFor,
  chooseRoute,
  clickSelect,
  dropPlace,
  dropSteps,
  heldSaid,
  labelProblem,
  listChanged,
  moveOff,
  movedWords,
  notMovedWords,
  offRunWords,
  owe,
  pointHeldSaid,
  pointKey,
  pointMoveKey,
  pointMoveOff,
  pointMovedWords,
  pointName,
  pointsChanged,
  pointTabStop,
  pressOrphaned,
  pressOwns,
  pressStands,
  sameDrop,
  OWED_FOR,
  clickPointer,
  watchPress,
  renameKey,
  renameStands,
  flatBreaks,
  renameCheck,
  restoreBreaks,
  routeClick,
  routeKey,
  routeName,
  renameRoom,
  roomProblem,
  saveRoom,
  ADD_POINT,
  ADD_ROUTE,
  NO_POINTS,
  NO_ROUTES,
  type Owed,
} from './listLogic';

// Node reads the component's source itself, as choiceControls.test.ts does (no Node types here).
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readText(url: URL): string {
  if (
    typeof fsModule !== 'object' ||
    fsModule === null ||
    !('readFileSync' in fsModule) ||
    typeof fsModule.readFileSync !== 'function'
  ) {
    return '';
  }
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}

const counter = (prefix: string): IdSource => {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
};

const stop = (x: number) => ({ x, y: 0.5, kind: 'stop' as const });

function threeRoutes() {
  const ids = counter('r');
  const scene = newScene(ids);
  const [a, b, c] = [newPoint(ids, stop(0.1)), newPoint(ids, stop(0.5)), newPoint(ids, stop(0.9))];
  const first = { ...newRoute(ids), points: [a, b, c], leadStart: a.id };
  const [second, third] = [newRoute(ids), newRoute(ids)];
  const project: Project = { scene: { ...scene, routes: [first, second, third] }, images: [] };
  const store = createStore({ project, nextId: counter('new') });
  return { store, ids: [first.id, second.id, third.id] as const, points: [a.id, b.id, c.id] as const };
}

const press = { key: '', alt: false, shift: false, command: false };
const order = (store: ReturnType<typeof threeRoutes>['store']) =>
  store.getState().project.scene.routes.map((r) => r.id);

describe('moving a route', () => {
  it('moves it to the place asked, the others in their order, as one undo step', () => {
    const { store, ids } = threeRoutes();
    expect(store.dispatch(moveRoute(ids[2], 0))).toEqual({ ok: true, changed: true });
    expect(order(store)).toEqual([ids[2], ids[0], ids[1]]);
    store.undo();
    expect(order(store)).toEqual(ids);
  });
  it('keeps the selection', () => {
    const { store, ids, points } = threeRoutes();
    store.select({ route: ids[0], points: [points[1]] });
    store.dispatch(moveRoute(ids[0], 2));
    expect(store.getState().selection).toEqual({ route: ids[0], points: [points[1]] });
  });
  it('makes no step for a move to its own place, and refuses a place outside the list', () => {
    const { store, ids } = threeRoutes();
    expect(store.dispatch(moveRoute(ids[1], 1))).toEqual({ ok: true, changed: false });
    expect(store.dispatch(moveRoute(ids[1], 3)).ok).toBe(false);
    expect(store.dispatch(moveRoute('gone', 0)).ok).toBe(false);
    expect(order(store)).toEqual(ids);
  });
});

describe('renaming a stop', () => {
  it('sets its label as one step, and makes none for the same label', () => {
    const { store, ids, points } = threeRoutes();
    expect(store.dispatch(renameStop(ids[0], points[0], 'Market'))).toEqual({ ok: true, changed: true });
    expect(store.getState().project.scene.routes[0]?.points[0]?.label).toBe('Market');
    expect(store.dispatch(renameStop(ids[0], points[0], 'Market'))).toEqual({ ok: true, changed: false });
    expect(store.dispatch(renameStop(ids[0], 'gone', 'x')).ok).toBe(false);
  });
  it('keeps a label\'s own line endings where the edit left them (Codex round 3 of the count begun again, ' +
    'finding 3)', () => {
    // The text area gives every ending back as LF.
    expect(restoreBreaks('Gate\r\nNorth', 'Gate\nNorth')).toBe('Gate\r\nNorth');
    expect(restoreBreaks('Gate\r\nNorth', 'Gate\nNorth side')).toBe('Gate\r\nNorth side');
    expect(restoreBreaks('Gate\rNorth', 'Old gate\nNorth')).toBe('Old gate\rNorth');
    // Mixed endings stay each in its place; a break typed anew takes the label's first.
    expect(restoreBreaks('a\r\nb\rc\nd', 'a\nb\nc\nd')).toBe('a\r\nb\rc\nd');
    expect(restoreBreaks('a\r\nb\rc\nd', 'a\nb\nX\nc\nd')).toBe('a\r\nb\rX\r\nc\nd');
    expect(restoreBreaks('Gate\r\nNorth', 'Gate\nNorth\nQuay')).toBe('Gate\r\nNorth\r\nQuay');
    // Round 4 of the count begun again, finding 1: a break next to a lone CR never merges with it, so a blank line
    // typed beside one is kept, and the label reads back as the draft.
    const merged = restoreBreaks('A\rB\nC', 'A\nX\n\nC');
    expect(merged.replace(/\r\n?/g, '\n')).toBe('A\nX\n\nC');
    expect(merged).toBe('A\rX\r\r\nC');
    expect(restoreBreaks('A\rB', 'A\n\nB').replace(/\r\n?/g, '\n')).toBe('A\n\nB');
    // Round 5 of the count begun again, finding 1: the draft is the label with LF endings, as the field shows it, so a
    // caret's offset is the draft's own. New line after "Gate" in "North\r\nGate", and before "B" in "A\rB".
    const newLine = (label: string, at: (text: string) => number) => {
      const text = flatBreaks(label);
      const caret = at(text);
      return restoreBreaks(label, `${text.slice(0, caret)}\n${text.slice(caret)}`);
    };
    expect(flatBreaks('North\r\nGate')).toBe('North\nGate');
    expect(newLine('North\r\nGate', (text) => text.length)).toBe('North\r\nGate\r\n');
    expect(newLine('A\rB', () => 2)).toBe('A\r\rB');
    expect(flatBreaks(newLine('A\rB', () => 2))).toBe('A\n\nB');
    // Its named limit: edits at both ends leave the endings of the lines between them as they were.
    expect(restoreBreaks('a\r\nb\nc\r\nd', 'Za\nb\nc\ndZ')).toBe('Za\r\nb\nc\r\ndZ');
    expect(restoreBreaks('a\rb\r\nc\nd', 'X\nb\nc\nY')).toBe('X\rb\r\nc\nY');
    // A label with only LF, or none, is the draft as it stands.
    expect(restoreBreaks('Gate\nNorth', 'Gate\nNorth\nQuay')).toBe('Gate\nNorth\nQuay');
    expect(restoreBreaks('Gate', 'Gate\nNorth')).toBe('Gate\nNorth');
    // Through the store: the label saved unchanged is no step.
    const { store, ids, points } = threeRoutes();
    expect(store.dispatch(renameStop(ids[0], points[0], 'Gate\r\nNorth')).ok).toBe(true);
    const label = store.getState().project.scene.routes[0]?.points[0]?.label ?? '';
    expect(store.dispatch(renameStop(ids[0], points[0], restoreBreaks(label, 'Gate\nNorth')))).toEqual({
      ok: true,
      changed: false,
    });
    expect(store.getState().project.scene.routes[0]?.points[0]?.label).toBe('Gate\r\nNorth');
  });
});

describe('the route list', () => {
  it('names routes by place and says where a moved route is drawn', () => {
    expect(routeName(1)).toBe('Route 2');
    expect(movedWords(0, 3)).toBe(
      'Route moved to place 1 of 3, now Route 1, drawn first in each layer, under the others',
    );
    expect(movedWords(2, 3)).toMatch(/drawn last in each layer, over the others$/);
    expect(movedWords(1, 3)).toMatch(/drawn between the others in each layer$/);
  });
  it('moves by Alt with an arrow, never past either end, and focuses by the arrows, Home and End', () => {
    expect(routeKey({ ...press, key: 'ArrowUp', alt: true }, 1, 3)).toEqual({ act: 'move', to: 0 });
    expect(routeKey({ ...press, key: 'ArrowUp', alt: true }, 0, 3)).toBeNull();
    expect(routeKey({ ...press, key: 'ArrowDown', alt: true }, 2, 3)).toBeNull();
    expect(routeKey({ ...press, key: 'ArrowDown' }, 2, 3)).toEqual({ act: 'focus', to: 2 });
    expect(routeKey({ ...press, key: 'End' }, 0, 3)).toEqual({ act: 'focus', to: 2 });
    expect(routeKey({ ...press, key: 'Home' }, 2, 3)).toEqual({ act: 'focus', to: 0 });
    expect(routeKey({ ...press, key: ' ' }, 1, 3)).toEqual({ act: 'select', to: 1 });
    expect(routeKey({ ...press, key: 'Enter' }, 2, 3)).toEqual({ act: 'select', to: 2 });
    expect(routeKey({ ...press, key: 'Enter', command: true }, 2, 3)).toBeNull();
  });
  it('turns "Move route up" off at the top and "Move route down" at the bottom, both with none chosen or one route, ' +
    'and says why', () => {
    expect(moveOff(1, 3)).toEqual({ up: false, down: false, why: null });
    expect(moveOff(0, 3)).toEqual({ up: true, down: false, why: 'Route 1 is drawn first, so it cannot move up.' });
    expect(moveOff(2, 3)).toEqual({ up: false, down: true, why: 'Route 3 is drawn last, so it cannot move down.' });
    expect(moveOff(-1, 3)).toEqual({ up: true, down: true, why: 'Select a route to move it.' });
    expect(moveOff(0, 1)).toEqual({ up: true, down: true, why: 'With one route, there is no order to change.' });
    expect(moveOff(-1, 1)).toEqual({ up: true, down: true, why: 'With one route, there is no order to change.' });
  });
  it('keeps the chosen points when a key or a click lands on the route already chosen (Codex round 3, finding ' +
    '4)', () => {
    const { store, ids, points } = threeRoutes();
    store.select({ route: ids[0], points: [points[1], points[2]] });
    // Up on the first row clamps to it, as Down on the last does: the choice is the route already chosen.
    const up = routeKey({ ...press, key: 'ArrowUp' }, 0, 3);
    expect(up).toEqual({ act: 'focus', to: 0 });
    expect(chooseRoute(store.getState().selection, ids[up?.to ?? -1] ?? '')).toBeNull();
    expect(chooseRoute(store.getState().selection, ids[0])).toBeNull();
    expect(chooseRoute(store.getState().selection, ids[1])).toEqual({ route: ids[1], points: [] });
    expect(chooseRoute({ route: null, points: [] }, ids[0])).toEqual({ route: ids[0], points: [] });
  });
  it('lets only the pointer that holds a press move, finish or abandon it (Codex round 3, finding 1)', () => {
    // None held: a down starts a press; nothing else belongs to one.
    expect(pressOwns(null, 1, 'down')).toBe(true);
    for (const kind of ['move', 'up', 'cancel'] as const) expect(pressOwns(null, 1, kind)).toBe(false);
    // Pointer 1 holds it: a second pointer's down cannot take it over, nor its move, release or cancel touch it.
    for (const kind of ['down', 'move', 'up', 'cancel'] as const) expect(pressOwns(1, 2, kind)).toBe(false);
    // The holder's own move, release and cancel do; its own second down (none is sent) starts nothing.
    for (const kind of ['move', 'up', 'cancel'] as const) expect(pressOwns(1, 1, kind)).toBe(true);
    expect(pressOwns(1, 1, 'down')).toBe(false);
  });
  it('drops on the row under the pointer, and nowhere outside the list', () => {
    const rows = [{ top: 0, bottom: 44 }, { top: 44, bottom: 88 }, { top: 88, bottom: 132 }];
    expect(dropPlace(rows, true, 50, 0)?.to).toBe(1);
    expect(dropPlace(rows, true, 200, 0)?.to).toBe(2);
    expect(dropPlace(rows, false, 50, 0)).toBeNull();
  });
  it('draws the drop line on the edge the moved route will stand against, from the move\'s own place (Codex round 5, ' +
    'finding 4)', () => {
    const rows = [{ top: 0, bottom: 44 }, { top: 44, bottom: 88 }, { top: 88, bottom: 132 }];
    // Down: Route 1 onto Route 2 lands after it, so the line is under Route 2; up: Route 3 onto Route 2, over it.
    expect(dropPlace(rows, true, 70, 0)).toEqual({ to: 1, edge: 'bottom' });
    expect(dropPlace(rows, true, 50, 2)).toEqual({ to: 1, edge: 'top' });
    expect(dropPlace(rows, true, 20, 0)).toEqual({ to: 0, edge: null });
    // The place is the one moveRoute is given: the route then stands on that side of the row the line was drawn on.
    for (const [from, y] of [[0, 70], [0, 120], [2, 50], [2, 10], [1, 120], [1, 10]] as const) {
      const { store, ids } = threeRoutes();
      const at = dropPlace(rows, true, y, from);
      if (at === null || at.edge === null) throw new Error('no drop');
      const target = ids[at.to];
      store.dispatch(moveRoute(ids[from], at.to));
      const now = order(store);
      expect(now.indexOf(ids[from]) - now.indexOf(target ?? '')).toBe(at.edge === 'top' ? -1 : 1);
    }
  });
  it('owes a click only for an up, tied to its pointer and its row, spent by the first click there (Codex round 6, ' +
    'finding 3)', () => {
    const [one, two] = [{ name: 'Route 1' }, { name: 'Route 2' }];
    const none: readonly Owed<typeof one>[] = [];
    expect(routeClick(1, one, null, none, 0)).toEqual({ choose: true, spend: null });
    // Another pointer's click while one holds the press chooses nothing.
    expect(routeClick(3, two, 2, none, 0)).toEqual({ choose: false, spend: null });
    // An up owes its click on the row it pressed; a later up of the same pointer replaces it, another's stands beside.
    const owed = owe(owe(owe(none, 2, one, 100), 3, two, 150), 2, two, 200);
    expect(owed).toEqual([{ pointer: 3, row: two, at: 150 }, { pointer: 2, row: two, at: 200 }]);
    // Its own pointer's click on its own row spends it and chooses nothing; on another row it spends nothing and
    // chooses (no press held), and so does a click owed nothing.
    expect(routeClick(3, two, null, owed, 300)).toEqual({ choose: false, spend: { pointer: 3, row: two, at: 150 } });
    expect(routeClick(3, one, null, owed, 300)).toEqual({ choose: true, spend: null });
    expect(routeClick(1, two, null, owed, 300)).toEqual({ choose: true, spend: null });
    // Its own pointer spends one owed within OWED_FOR after its up, never once it lapsed.
    const pen = owe(none, 3, two, 200);
    expect(routeClick(3, two, null, pen, 200 + OWED_FOR)).toEqual({ choose: false, spend: pen[0] });
    expect(routeClick(3, two, null, pen, 201 + OWED_FOR)).toEqual({ choose: true, spend: null });
    // Codex round 7, finding 2: a click no pointer made (an assistive technology's, a key's, a script's) is owed
    // nothing, so it spends none and chooses, on the very row and at the very moment a pointer owes, and even while
    // another pointer holds a press.
    expect(routeClick(null, two, null, pen, 200)).toEqual({ choose: true, spend: null });
    expect(routeClick(null, one, null, pen, 210)).toEqual({ choose: true, spend: null });
    expect(routeClick(null, two, 4, pen, 210)).toEqual({ choose: true, spend: null });
    // The list forgets every one at the next pointerdown or keydown, and a cancel owes none: with nothing owed, the
    // click an assistive technology sends just after a cancelled press chooses, on any row.
    expect(routeClick(null, one, null, none, 210)).toEqual({ choose: true, spend: null });
    expect(routeClick(null, two, null, none, 210)).toEqual({ choose: true, spend: null });
  });
  it('turns both move buttons off while a press is held, and says why (Codex round 6, finding 2)', () => {
    const why = 'A route is pressed or dragged, so these buttons are off until it is released.';
    for (const at of [0, 1, 2]) expect(moveOff(at, 3, true)).toEqual({ up: true, down: true, why });
    // With none chosen or one route, the reason that already holds stands.
    expect(moveOff(-1, 3, true).why).toBe('Select a route to move it.');
    expect(moveOff(0, 1, true).why).toBe('With one route, there is no order to change.');
    expect(moveOff(1, 3, false)).toEqual({ up: false, down: false, why: null });
    expect(heldSaid).toBe('Route not moved: a route is pressed or dragged. Release it first.');
  });
  it('tells a click no pointer made from a pointer\'s own, by its pointerId and type (Codex round 7, finding ' +
    '2)', () => {
    // A pointer's click carries its pointerId and type: Chromium's mouse is 1, Firefox's 0, a touch or pen its own.
    expect(clickPointer({ pointerId: 1, pointerType: 'mouse' })).toBe(1);
    expect(clickPointer({ pointerId: 0, pointerType: 'mouse' })).toBe(0);
    expect(clickPointer({ pointerId: 7, pointerType: 'touch' })).toBe(7);
    expect(clickPointer({ pointerId: 3, pointerType: 'pen' })).toBe(3);
    // A key's, a script's click() or an assistive technology's: -1 and no type; an older MouseEvent: neither.
    expect(clickPointer({ pointerId: -1, pointerType: '' })).toBeNull();
    expect(clickPointer({ pointerId: 0, pointerType: '' })).toBeNull();
    expect(clickPointer({})).toBeNull();
  });
  it('keeps a press only while the store holds the project it found, through the store (Codex round 6, finding 1; ' +
    'round 7, finding 1)', () => {
    const { store, ids, points } = threeRoutes();
    let found: Project | null = null;
    let lost = 0;
    const stop = watchPress(store, () => found, () => {
      lost += 1;
      found = null;
    });
    const press = () => {
      found = store.getState().project;
    };
    // With no press held, a change abandons nothing.
    expect(store.dispatch(renameStop(ids[0], points[0], 'Gate')).ok).toBe(true);
    expect(lost).toBe(0);
    // A selection keeps the project, so it keeps the press; so does a gesture opened and cancelled with no move.
    press();
    store.select({ route: ids[1], points: [] });
    const still = store.begin('Nothing');
    if (!still.ok) throw new Error('begin refused');
    still.gesture.cancel();
    expect(lost).toBe(0);
    expect(pressStands(found ?? store.getState().project, store.getState().project)).toBe(true);
    // CORE-07 stage 2: a save to file (Cmd or Ctrl+S mid-drag) changes no project, so it keeps the press.
    expect(store.saved(store.getState().project)).toBe(true);
    expect(lost).toBe(0);
    // A stop renamed then undone: the routes keep their order, and the press is lost at the rename.
    expect(store.dispatch(renameStop(ids[0], points[1], 'Market')).ok).toBe(true);
    expect(lost).toBe(1);
    // An Undo alone, an Undo that leaves the route order as it was.
    press();
    expect(store.undo().ok).toBe(true);
    expect(order(store)).toEqual([...ids]);
    expect(lost).toBe(2);
    // A Redo.
    press();
    expect(store.redo().ok).toBe(true);
    expect(lost).toBe(3);
    // A gesture's move, before any commit.
    press();
    const moving = store.begin('Move point');
    if (!moving.ok) throw new Error('begin refused');
    expect(moving.gesture.apply(renameStop(ids[0], points[2], 'Quay')).ok).toBe(true);
    expect(lost).toBe(4);
    moving.gesture.cancel();
    // Another opening of the very project held: the same object back, so heard, not compared.
    press();
    expect(store.open(store.getState().project).ok).toBe(true);
    expect(order(store)).toEqual([...ids]);
    expect(lost).toBe(5);
    // A move by keys or a button, and a route added.
    press();
    expect(store.dispatch(moveRoute(ids[2], 0)).ok).toBe(true);
    press();
    expect(store.dispatch(addRoute()).ok).toBe(true);
    expect(lost).toBe(7);
    // Once stopped, it watches nothing.
    stop();
    press();
    expect(store.undo().ok).toBe(true);
    expect(lost).toBe(7);
    expect(listChanged).toBe('Route not moved: the route list changed during the drag');
  });
});

describe('the points list', () => {
  it('names a stop with its label and a bend by its place', () => {
    expect(pointName('stop', 2, ' Market ')).toBe('Stop 3, Market');
    expect(pointName('bend', 3, 'kept')).toBe('Bend 4');
  });
  it('selects one by a click, adds or takes away one with Ctrl, and a run with Shift from the last picked', () => {
    const ids = ['a', 'b', 'c', 'd'];
    const none = { route: null, points: [] };
    const one = clickSelect(none, 'r', ids, 'b', { shift: false, command: false });
    expect(one).toEqual({ route: 'r', points: ['b'] });
    const two = clickSelect(one, 'r', ids, 'd', { shift: false, command: true });
    expect(two.points).toEqual(['b', 'd']);
    expect(clickSelect(two, 'r', ids, 'b', { shift: false, command: true }).points).toEqual(['d']);
    expect(clickSelect(one, 'r', ids, 'd', { shift: true, command: false }).points).toEqual(['b', 'c', 'd']);
    const other = { route: 'other', points: ['x'] };
    expect(clickSelect(other, 'r', ids, 'a', { shift: true, command: false }).points).toEqual(['a']);
  });
  it('runs Shift from a fixed anchor, so the other way shrinks the run, and keeps what was chosen beside the anchor ' +
    '(Codex round 8 and the check after it)', () => {
    const ids = ['a', 'b', 'c', 'd'];
    type Now = { sel: { route: string | null; points: readonly string[] }; anchor: ReturnType<typeof anchorAfter> };
    const plain = { shift: false, command: false };
    const shift = { shift: true, command: false };
    const command = { shift: false, command: true };
    const step = (now: Now, id: string, press: typeof plain, opening = 0): Now => {
      const held = anchorFor(now.anchor, now.sel, 'r', opening, press.shift);
      const sel = clickSelect(now.sel, 'r', ids, id, press, held);
      return { sel, anchor: anchorAfter(held, sel, 'r', opening, id, press.shift) };
    };
    const a = step({ sel: { route: null, points: [] }, anchor: null }, 'a', plain);
    expect(a.anchor).toEqual({ route: 'r', point: 'a', base: [], made: a.sel, opening: 0 });
    const toC = step(a, 'c', shift);
    expect(toC.sel.points).toEqual(['a', 'b', 'c']);
    expect(step(toC, 'b', shift).sel.points).toEqual(['a', 'b']);
    expect(step(step(toC, 'b', shift), 'a', shift).sel.points).toEqual(['a']);
    // Ctrl adds d and makes it the anchor, keeping the run beside it; a Shift run from d keeps that base.
    const d = step(toC, 'd', command);
    expect(d.sel.points).toEqual(['a', 'b', 'c', 'd']);
    expect(step(d, 'c', shift).sel.points).toEqual(['a', 'b', 'd', 'c']);
    // Ctrl taking c away still makes c the anchor: Shift to d runs c to d beside what stayed.
    const off = step(toC, 'c', command);
    expect(off.sel.points).toEqual(['a', 'b']);
    expect(step(off, 'd', shift).sel.points).toEqual(['a', 'b', 'c', 'd']);
    // A selection the list did not make (the preview's b): the first Shift runs from b, and Shift back shrinks to b.
    const preview: Now = { sel: { route: 'r', points: ['b'] }, anchor: a.anchor };
    const up = step(preview, 'a', shift);
    expect(up.sel.points).toEqual(['b', 'a']);
    expect(step(up, 'b', shift).sel.points).toEqual(['b']);
    // A selection made elsewhere sets the old base aside (astra's case: a, then c by Ctrl, then c alone on the
    // preview).
    const ac = step(step({ sel: { route: null, points: [] }, anchor: null }, 'a', plain), 'c', command);
    expect(step({ sel: { route: 'r', points: ['c'] }, anchor: ac.anchor }, 'd', shift).sel.points).toEqual(['c', 'd']);
    // Round 9, finding 2: b, then a run to c, in the list; then b and c picked again elsewhere, in that order (the
    // preview), the same ids in a new selection: a Shift run to a starts at c, the last pick, not the list's b.
    const toCfromB = step(step({ sel: { route: null, points: [] }, anchor: null }, 'b', plain), 'c', shift);
    expect(toCfromB.sel.points).toEqual(['b', 'c']);
    const again: Now = { sel: { route: 'r', points: ['b', 'c'] }, anchor: toCfromB.anchor };
    expect(step(again, 'a', shift).sel.points).toEqual(['c', 'b', 'a']);
    // The list's own selection, the very object it left, keeps its anchor: Shift to a from there runs from b.
    expect(step(toCfromB, 'a', shift).sel.points).toEqual(['b', 'a']);
    // A project opened again, even with the same ids, sets the anchor aside.
    expect(anchorFor(a.anchor, a.sel, 'r', 1, true)).toEqual({
      route: 'r',
      point: 'a',
      base: [],
      made: a.sel,
      opening: 1,
    });
    expect(anchorFor(a.anchor, a.sel, 'r', 1, false)).toBeNull();
  });
  it('moves with the arrows, extends with Shift, toggles with Ctrl and Space, renames by F2', () => {
    expect(pointKey({ ...press, key: 'ArrowDown' }, 0, 3)).toEqual({ act: 'focus', to: 1, select: 'one' });
    expect(pointKey({ ...press, key: 'ArrowDown', shift: true }, 0, 3)).toEqual({
      act: 'focus',
      to: 1,
      select: 'extend',
    });
    expect(pointKey({ ...press, key: 'ArrowUp', command: true }, 1, 3)).toEqual({
      act: 'focus',
      to: 0,
      select: 'none',
    });
    expect(pointKey({ ...press, key: ' ', command: true }, 1, 3)).toEqual({ act: 'select', select: 'toggle' });
    expect(pointKey({ ...press, key: 'F2' }, 1, 3)).toEqual({ act: 'rename' });
    expect(pointKey({ ...press, key: 'ArrowUp', alt: true }, 1, 3)).toBeNull();
  });
  it('says what is wrong with a label too long, and nothing for one within the limit (Codex round 3, finding ' +
    '3)', () => {
    expect(labelProblem(100_001, 100_000)).toBe(
      'That label is too long: a label holds at most 100,000 characters. Shorten it and press Enter again.',
    );
    expect(labelProblem(100_000, 100_000)).toBeNull();
    expect(labelProblem(0, 100_000)).toBeNull();
  });
  it('saves a rename by Enter and cancels it by Escape, neither while an input method composes', () => {
    expect(renameKey('Enter', false)).toBe('save');
    // Round 2 of the count begun again, finding 2: Shift+Enter is the text area's, a new line in the label.
    expect(renameKey('Enter', false, true)).toBeNull();
    expect(renameKey('Escape', false, true)).toBe('cancel');
    expect(renameKey('Escape', false)).toBe('cancel');
    expect(renameKey('a', false)).toBeNull();
    // Composing: the event's isComposing, or key code 229 (a key the input method took), as the field reads them.
    expect(renameKey('Enter', true)).toBeNull();
    expect(renameKey('Escape', true)).toBeNull();
  });

  it('keeps a rename only for its own opening, route and stop, through the store (Codex round 5, finding 1)', () => {
    const { store, ids, points } = threeRoutes();
    const route = () =>
      store.getState().project.scene.routes.find((each) => each.id === store.getState().selection.route);
    store.select({ route: ids[0], points: [] });
    const on = { opening: 0, route: ids[0], point: points[1] };
    expect(renameStands(on, 0, route())).toBe(true);
    expect(renameStands(null, 0, route())).toBe(false);
    // Another opening of the same project (a copy: the same ids), with the same route then chosen: closed.
    const copy = store.getState().project;
    expect(store.open(copy).ok).toBe(true);
    expect(renameStands(on, 0, route())).toBe(false);
    store.select({ route: ids[0], points: [] });
    expect(renameStands(on, 1, route())).toBe(false);
    expect(renameStands({ ...on, opening: 1 }, 1, route())).toBe(true);
    // Another route chosen.
    store.select({ route: ids[1], points: [] });
    expect(renameStands({ ...on, opening: 1 }, 1, route())).toBe(false);
    // Its stop taken away by an Undo, and not brought back by the Redo after it.
    store.select({ route: ids[0], points: [] });
    const added = store.dispatch(addPoint(ids[0], { x: 0.3, y: 0.3, kind: 'stop' }));
    expect(added.ok).toBe(true);
    const fresh = route()?.points.at(-1)?.id ?? '';
    const onFresh = { opening: 1, route: ids[0], point: fresh };
    expect(renameStands(onFresh, 1, route())).toBe(true);
    expect(store.undo().ok).toBe(true);
    expect(renameStands(onFresh, 1, route())).toBe(false);
    // A bend has no label: a stop made a bend no longer stands.
    const bend = { id: ids[0], points: [{ id: points[1], kind: 'bend' as const }] };
    expect(renameStands({ ...onFresh, point: points[1] }, 1, bend)).toBe(false);
  });
});

describe('a rename Save could not write (round 9, finding 4)', () => {
  // save.test.ts's boundary: an emoji is four bytes as text and in project.json; 62 labels of 50,000 come to 12,400,000
  // bytes of text and save, while a 63rd passes Open's 12 MB of texts in all.
  function stops(count: number): Project {
    const ids = counter('s');
    const scene = newScene(ids);
    const points = Array.from({ length: count }, (_, i) => ({
      ...newPoint(ids, stop(0.5)),
      label: i < 62 ? '\u{1F642}'.repeat(50_000) : '',
    }));
    const route = { ...newRoute(ids), points, leadStart: points[0]?.id ?? null };
    return { scene: { ...scene, routes: [route] }, images: [] };
  }
  it('measures as Save does: 62 full labels fit, and a 63rd, by a rename of an empty stop, does not', async () => {
    const project = stops(63);
    expect(saveRoom(project)).toBeNull();
    expect((await saveProject(project, decodeHeader)).ok).toBe(true);
    const route = project.scene.routes[0];
    const last = route?.points[62];
    if (route === undefined || last === undefined) throw new Error('no 63rd stop');
    const next = withStopLabel(project, route.id, last.id, '\u{1F642}'.repeat(50_000));
    if ('why' in next) throw new Error(next.why);
    expect(saveRoom(next)).toBe('its texts come to more than 12 MB');
    expect((await saveProject(next, decodeHeader)).ok).toBe(false);
    expect(roomProblem('its texts come to more than 12 MB')).toBe(
      'That label would make the project too large to save: its texts come to more than 12 MB. Shorten it and press ' +
        'Enter again.',
    );
  }, 60_000);
});

describe('a rename measured as it is written (round 1 of the count begun again)', () => {
  // A quote is one byte of text and two of project.json (written \"). Stop 1 holds 100,000 A's; quotes fill the
  // file to within 50,000 bytes of Save's 15 MB, its texts far inside Open's 12 MB. Renaming Stop 1 to 100,000 quotes
  // keeps its text bytes and adds 100,000 to the file: Save would refuse it, so the rename is refused.
  it('refuses a label that grows only by its escapes, and lets one that grows neither through unmeasured', async () => {
    const most = 15 * 1024 * 1024;
    const ids = counter('q');
    const scene = newScene(ids);
    const named = (label: string) => ({ ...newPoint(ids, stop(0.5)), label });
    const first = named('A'.repeat(100_000));
    const project = (filler: readonly string[]): Project => {
      const points = [first, ...filler.map(named)];
      return { scene: { ...scene, routes: [{ ...newRoute(ids), points, leadStart: first.id }] }, images: [] };
    };
    const size = (p: Project) =>
      new TextEncoder().encode(
        JSON.stringify({ app: 'route-plotter', format: 'v4', version: 2, scene: p.scene, images: [] }),
      ).byteLength;
    const filler: string[] = [];
    for (let left = most - 50_000 - size(project(filler)); left > 1_000; left = most - 50_000 - size(project(filler))) {
      filler.push('"'.repeat(Math.min(100_000, Math.floor(left / 2) - 500)));
    }
    const near = project(filler);
    expect(most - size(near)).toBeGreaterThan(0);
    expect(most - size(near)).toBeLessThan(100_000);
    expect(saveRoom(near)).toBeNull();
    expect((await saveProject(near, decodeHeader)).ok).toBe(true);
    const route = near.scene.routes[0];
    if (route === undefined) throw new Error('no route');
    const quotes = '"'.repeat(100_000);
    expect(renameRoom(near, route.id, first.id, quotes)).toBe('its routes and settings would need more than 15 MB');
    const next = withStopLabel(near, route.id, first.id, quotes);
    if ('why' in next) throw new Error(next.why);
    expect((await saveProject(next, decodeHeader)).ok).toBe(false);
    // A label no longer as text or as written is not measured: B's for A's.
    expect(renameRoom(near, route.id, first.id, 'B'.repeat(100_000))).toBeNull();
    // Round 4 of the count begun again, finding 3: the check the field asks at each change while it shows a problem.
    // A shorter draft still too large keeps the problem; one that fits clears it; one too long says so.
    const tooLarge = roomProblem('its routes and settings would need more than 15 MB');
    expect(renameCheck(near, route.id, first, quotes, 100_000)).toEqual({ label: quotes, problem: tooLarge });
    expect(renameCheck(near, route.id, first, '"'.repeat(99_000), 100_000).problem).toBe(tooLarge);
    expect(renameCheck(near, route.id, first, 'B'.repeat(100_000), 100_000).problem).toBeNull();
    expect(renameCheck(near, route.id, first, 'B'.repeat(100_001), 100_000).problem).toBe(
      labelProblem(100_001, 100_000),
    );
  }, 60_000);
});

/**
 * A route whose saved order is not its travel order: A > B, then B forks to C > D and to E; X stands apart. Saved as
 * X E D C B A, the lead reaches them A, B, C, D, E, then X.
 */
function forked() {
  const ids = counter('f');
  const scene = newScene(ids);
  const named = (id: string, x: number) => ({ ...newPoint(ids, stop(x)), id });
  const points = ['X', 'E', 'D', 'C', 'B', 'A'].map((id, i) => named(id, i / 10));
  const lines = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['B', 'E']].map(([from = '', to = '']) => newLine(ids, from, to));
  const route = { ...newRoute(ids), points, lines, leadStart: 'A' };
  const project: Project = { scene: { ...scene, routes: [route] }, images: [] };
  return { store: createStore({ project, nextId: counter('new') }), route: route.id };
}

const routeIn = (store: ReturnType<typeof forked>['store']) => {
  const [route] = store.getState().project.scene.routes;
  if (route === undefined) throw new Error('the project holds a route');
  return route;
};

describe('moving a point along its route (stage 6, D324)', () => {
  it('lists the points in travel order, named by row, and the stop panel names a point as the list does', () => {
    const { store, route } = forked();
    expect(travelOrder(routeIn(store))).toEqual(['A', 'B', 'C', 'D', 'E', 'X']);
    // D is saved third but reached fourth: Stop 4 in the list and in the stop panel's heading alike.
    expect(pointName('stop', travelOrder(routeIn(store)).indexOf('D'), '')).toBe('Stop 4');
    store.select({ route, points: ['D'] });
    expect(stopsShown(store.getState())?.heading).toBe('Stop 4');
    // A Shift run follows the rows: from B to D takes in C, not the saved order's E.
    const rows = travelOrder(routeIn(store));
    expect(clickSelect({ route, points: ['B'] }, route, rows, 'D', { shift: true, command: false }).points).toEqual([
      'B',
      'C',
      'D',
    ]);
  });

  it('moves a point as one undo step, keeping the selection, and makes no step for no places', () => {
    const { store, route } = forked();
    store.select({ route, points: ['C'] });
    const before = store.getState().project;
    expect(store.dispatch(reorderPoint(route, 'C', 1))).toEqual({ ok: true, changed: true });
    expect(travelOrder(routeIn(store))).toEqual(['A', 'B', 'D', 'C', 'E', 'X']);
    expect(store.getState().selection).toEqual({ route, points: ['C'] });
    expect(store.getState().undo).toBe('Move point along its route');
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toBe(before);
    expect(store.dispatch(reorderPoint(route, 'C', 0))).toEqual({ ok: true, changed: false });
    expect(store.getState().undo).toBeNull();
  });

  it('refuses a move the run cannot take, with the core’s refusal, and makes no step', () => {
    const { store, route } = forked();
    const before = store.getState().project;
    expect(store.dispatch(reorderPoint(route, 'B', 1))).toEqual({
      ok: false,
      refusal: { why: 'refused-order', refusal: { refused: 'branch', id: 'B', branch: 'fork' } },
    });
    expect(store.dispatch(reorderPoint(route, 'C', -1))).toEqual({
      ok: false,
      refusal: {
        why: 'refused-order',
        refusal: { refused: 'next-to-branch', id: 'B', side: 'before', branch: 'fork' },
      },
    });
    expect(store.dispatch(reorderPoint(route, 'X', 1)).ok).toBe(false);
    expect(store.dispatch(reorderPoint('gone', 'C', 1))).toEqual({
      ok: false,
      refusal: { why: 'missing', what: 'route gone' },
    });
    expect(store.getState().project).toBe(before);
    expect(store.getState().undo).toBeNull();
  });

  it('says why a point did not move, and where a moved one is now, in the route list’s pattern', () => {
    expect(notMovedWords('Stop 2', { refused: 'branch', id: 'B', branch: 'fork' })).toBe(
      'Stop 2 not moved: it is a fork, where the route splits.',
    );
    expect(notMovedWords('Stop 3', { refused: 'next-to-branch', id: 'B', side: 'before', branch: 'join' })).toBe(
      'Stop 3 not moved: the point before it is a join, where lines meet.',
    );
    // The review of #266, finding 1, and the owner's "Reword in stage 7 (Recommended)": no "join" where one line
    // comes in.
    expect(notMovedWords('Stop 1', { refused: 'branch', id: 'B', branch: 'from-unreached' })).toBe(
      'Stop 1 not moved: a line from a point the lead does not reach comes into it.',
    );
    expect(
      notMovedWords('Stop 2', { refused: 'next-to-branch', id: 'B', side: 'before', branch: 'from-unreached' }),
    ).toBe('Stop 2 not moved: a line from a point the lead does not reach comes into the point before it.');
    expect(notMovedWords('Stop 1', { refused: 'end-of-run', id: 'A', side: 'before' })).toBe(
      'Stop 1 not moved: it is the first point on its run.',
    );
    expect(notMovedWords('Bend 4', { refused: 'end-of-run', id: 'D', side: 'after' })).toBe(
      'Bend 4 not moved: it is the last point on its run.',
    );
    expect(notMovedWords('Stop 6', { refused: 'not-reached', id: 'X' })).toBe(
      'Stop 6 not moved: the lead does not reach it.',
    );
    expect(pointMovedWords('Stop 3, Market', -1, 'Stop 2')).toBe('Stop 3, Market moved up: now Stop 2.');
    expect(pointMovedWords('Stop 1', 3, 'Stop 4')).toBe('Stop 1 moved down: now Stop 4.');
    expect(pointsChanged).toBe('Point not moved: the points list changed during the drag');
    expect(pointHeldSaid).toBe('Point not moved: a point is pressed or dragged. Release it first.');
  });

  it('moves by Alt with an arrow key, apart from the keys that focus and select', () => {
    expect(pointMoveKey({ ...press, key: 'ArrowUp', alt: true })).toBe(-1);
    expect(pointMoveKey({ ...press, key: 'ArrowDown', alt: true, shift: true })).toBe(1);
    expect(pointMoveKey({ ...press, key: 'ArrowDown' })).toBeNull();
    expect(pointMoveKey({ ...press, key: 'Home', alt: true })).toBeNull();
    // pointKey still never moves a point: Alt is pointMoveKey's alone.
    expect(pointKey({ ...press, key: 'ArrowUp', alt: true }, 1, 3)).toBeNull();
  });

  it('drops a point on a row of its own run, and nowhere else, which changes nothing', () => {
    const { store, route } = forked();
    const span = runSpan(routeIn(store), 'D');
    expect(span.up).toEqual(['C']);
    expect(dropSteps(span, 'D', 'C')).toBe(-1);
    expect(dropSteps(span, 'D', 'D')).toBe(0);
    for (const target of ['A', 'B', 'E', 'X']) expect(dropSteps(span, 'D', target)).toBeNull();
    // A drop on its run moves it there in one step, as the drag's release does.
    expect(store.dispatch(reorderPoint(route, 'D', dropSteps(span, 'D', 'C') ?? 0)).ok).toBe(true);
    expect(travelOrder(routeIn(store))).toEqual(['A', 'B', 'D', 'C', 'E', 'X']);
    expect(store.undo().ok).toBe(true);
    // Off its run the list dispatches nothing and says why, or the rows it may take.
    expect(offRunWords('Stop 4', span, 'Stop 3', 'Stop 4')).toBe(
      'Stop 4 not moved: it moves only along its own run, from Stop 3 to Stop 4.',
    );
    expect(offRunWords('Stop 2', runSpan(routeIn(store), 'B'), 'Stop 2', 'Stop 2')).toBe(
      'Stop 2 not moved: it is a fork, where the route splits.',
    );
    expect(offRunWords('Stop 5', runSpan(routeIn(store), 'E'), 'Stop 5', 'Stop 5')).toBe(
      'Stop 5 not moved: the point before it is a fork, where the route splits, and it is the last point on its run.',
    );
    expect(store.getState().undo).toBeNull();
  });

  it('turns "Move point up" and "Move point down" off where the point cannot go, with none or several chosen, and ' +
    'while a press is held, and says why', () => {
    const { store } = forked();
    const at = (id: string) => runSpan(routeIn(store), id);
    expect(pointMoveOff(at('C'), 'Stop 3', 1)).toEqual({
      up: true, down: false, why: 'Stop 3 cannot move up: the point before it is a fork, where the route splits.',
    });
    expect(pointMoveOff(at('D'), 'Stop 4', 1)).toEqual({
      up: false, down: true, why: 'Stop 4 cannot move down: it is the last point on its run.',
    });
    expect(pointMoveOff(at('B'), 'Stop 2', 1)).toEqual({
      up: true, down: true, why: 'Stop 2 cannot move: it is a fork, where the route splits.',
    });
    expect(pointMoveOff(at('X'), 'Stop 6', 1)).toEqual({
      up: true, down: true, why: 'Stop 6 cannot move: the lead does not reach it.',
    });
    expect(pointMoveOff(at('E'), 'Stop 5', 1).why).toBe(
      'Stop 5 cannot move up: the point before it is a fork, where the route splits; nor down: it is the last point ' +
        'on its run.',
    );
    expect(pointMoveOff(null, 'Point', 0)).toEqual({ up: true, down: true, why: 'Select a point to move it.' });
    expect(pointMoveOff(null, 'Point', 2)).toEqual({
      up: true, down: true, why: 'Select one point to move it: these buttons move one at a time.',
    });
    expect(pointMoveOff(at('C'), 'Stop 3', 1, true)).toEqual({
      up: true, down: true, why: 'A point is pressed or dragged, so these buttons are off until it is released.',
    });
    // A point in the middle of a run moves either way.
    const chain = threeRoutes();
    const first = chain.store.getState().project.scene.routes[0];
    if (first === undefined) throw new Error('a route');
    const joined = { ...first, lines: [newLine(counter('l'), chain.points[0], chain.points[1]),
      newLine(counter('m'), chain.points[1], chain.points[2])] };
    expect(pointMoveOff(runSpan(joined, chain.points[1]), 'Stop 2', 1)).toEqual({ up: false, down: false, why: null });
    // Codex round 1 on stage 6: A > B < C, the lead never reaching C; B is a join all the same, and the list says so.
    const met = { ...first, lines: [newLine(counter('n'), chain.points[0], chain.points[1]),
      newLine(counter('o'), chain.points[2], chain.points[1])] };
    expect(pointMoveOff(runSpan(met, chain.points[1]), 'Stop 2', 1)).toEqual({
      up: true, down: true, why: 'Stop 2 cannot move: it is a join, where lines meet.',
    });
  });
});

describe('the cold review of stage 6', () => {
  it('gives up a press whose row left the page, at its own pointer\'s event only (finding 1)', () => {
    // Escape, or another route chosen, takes the points list's rows away under a held press: the row's own release
    // and lost capture never come, so the document's are weighed.
    const row = { isConnected: true };
    expect(pressOrphaned({ pointer: 1, row }, 1)).toBe(false);
    row.isConnected = false;
    expect(pressOrphaned({ pointer: 1, row }, 1)).toBe(true);
    expect(pressOrphaned({ pointer: 1, row }, 2)).toBe(false);
    expect(pressOrphaned(null, 1)).toBe(false);
  });

  it('keeps the points list\'s tab stop on the point, not its row (finding 2)', () => {
    // C focused on row 3, then moved down by "Move point down" with focus on the button: Shift+Tab comes back to C.
    const moved = ['A', 'B', 'D', 'C'];
    expect(pointTabStop(moved, { id: 'C', index: 2 })).toBe(3);
    expect(pointTabStop(['A', 'B', 'C', 'D'], { id: 'C', index: 2 })).toBe(2);
    // The point gone (an Undo of Add point, a delete): the row it was on, or the last; none focused yet, the first.
    expect(pointTabStop(['A', 'B', 'D'], { id: 'C', index: 2 })).toBe(2);
    expect(pointTabStop(['A', 'B'], { id: 'C', index: 2 })).toBe(1);
    expect(pointTabStop([], { id: 'C', index: 2 })).toBe(0);
    expect(pointTabStop(moved, null)).toBe(0);
  });

  it('knows a drag\'s move that lands where the last did, so it draws nothing again (finding 3)', () => {
    expect(sameDrop({ to: 1, edge: 'bottom' }, { to: 1, edge: 'bottom' })).toBe(true);
    expect(sameDrop({ to: 1, edge: 'bottom' }, { to: 2, edge: 'bottom' })).toBe(false);
    expect(sameDrop({ to: 1, edge: null }, { to: 1, edge: 'top' })).toBe(false);
    expect(sameDrop(null, null)).toBe(true);
    expect(sameDrop(null, { to: 0, edge: null })).toBe(false);
    expect(sameDrop({ to: 0, edge: null }, null)).toBe(false);
  });
});

// CORE-12 stage 7, UI-06 J-06: an empty list says what belongs there and what to do next. v3's empty waypoint list
// named only the click on the map, and left out its own add button. Each of v4's names its button as the button reads,
// and the points list names the pointer's way and the keyboard's; Lists.tsx draws these words and these labels.
describe('the empty lists’ words (UI-06 J-06)', () => {
  it('name the add button as it reads, and the pointer’s and the keyboard’s ways on', () => {
    expect([ADD_ROUTE, ADD_POINT]).toEqual(['Add route', 'Add point']);
    expect(NO_ROUTES).toBe('No routes yet. Press Add route to start one, then add its points.');
    expect(NO_POINTS).toBe(
      'No points yet. Click the preview to add one, or press Add point to put a stop in the middle of the picture, ' +
        'then move it with the arrow keys on the preview.',
    );
    expect(NO_ROUTES).toContain(`Press ${ADD_ROUTE}`);
    expect(NO_POINTS).toContain(`press ${ADD_POINT}`);
    expect(NO_POINTS).toContain('Click the preview');
    expect(NO_POINTS).toContain('arrow keys');
  });

  it('are the words and labels Lists.tsx draws, not a copy of them', () => {
    const text = readText(new URL('Lists.tsx', import.meta.url));
    for (const drawn of ['<p>{NO_ROUTES}</p>', '<p>{NO_POINTS}</p>', '{ADD_ROUTE}', '{ADD_POINT}']) {
      expect(text, drawn).toContain(drawn);
    }
    expect(text).not.toContain('No points yet');
    expect(text).not.toContain('No routes yet');
  });
});

// CORE-07 stage 6: the rename is one piece of code with two users (Rename.tsx), each with its own ids, so a save that
// enters one never takes focus that is in the other's field.
describe('a rename’s own ids', () => {
  it('are its field’s, Cancel rename’s and New line’s, as the page’s journeys find the list’s', () => {
    for (const id of ['stop-rename', 'stop-rename-cancel', 'stop-rename-line']) {
      expect(inRename('stop-rename', id), id).toBe(true);
    }
    for (const id of ['outline-rename', 'outline-rename-cancel', 'outline-rename-line']) {
      expect(inRename('outline-rename', id), id).toBe(true);
      expect(inRename('stop-rename', id), id).toBe(false);
    }
  });

  it('are no other element’s: one with no id, or one whose id only starts the same', () => {
    for (const id of [undefined, '', 'stop-rename-other', 'stop-renamed', 'save-project', 'points-list']) {
      expect(inRename('stop-rename', id), String(id)).toBe(false);
    }
    const drawn = readText(new URL('Rename.tsx', import.meta.url));
    for (const id of ['id={prefix}', 'id={`${prefix}-cancel`}', 'id={`${prefix}-line`}']) expect(drawn, id).toContain(id);
  });
});
