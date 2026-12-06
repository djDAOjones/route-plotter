// CORE-12 stage 1: the route list's moves and the points list's selection, through the store as the page runs them.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createStore } from '../store/store';
import { moveRoute, renameStop } from './commands';
import { chooseRoute, clickSelect, dragTakesEscape, dropPlace, labelProblem, moveOff, movedWords, pointKey, pointName, pressOwns, renameKey, routeKey, routeName } from './listLogic';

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
const order = (store: ReturnType<typeof threeRoutes>['store']) => store.getState().project.scene.routes.map((r) => r.id);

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
});

describe('the route list', () => {
  it('names routes by place and says where a moved route is drawn', () => {
    expect(routeName(1)).toBe('Route 2');
    expect(movedWords(0, 3)).toBe('Route moved to place 1 of 3, now Route 1, drawn first, under the others');
    expect(movedWords(2, 3)).toMatch(/drawn last, over the others$/);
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
  it('turns "Move route up" off at the top and "Move route down" at the bottom, both with none chosen or one route, and says why', () => {
    expect(moveOff(1, 3)).toEqual({ up: false, down: false, why: null });
    expect(moveOff(0, 3)).toEqual({ up: true, down: false, why: 'Route 1 is drawn first, so it cannot move up.' });
    expect(moveOff(2, 3)).toEqual({ up: false, down: true, why: 'Route 3 is drawn last, so it cannot move down.' });
    expect(moveOff(-1, 3)).toEqual({ up: true, down: true, why: 'Select a route to move it.' });
    expect(moveOff(0, 1)).toEqual({ up: true, down: true, why: 'With one route, there is no order to change.' });
    expect(moveOff(-1, 1)).toEqual({ up: true, down: true, why: 'With one route, there is no order to change.' });
  });
  it('keeps the chosen points when a key or a click lands on the route already chosen (Codex round 3, finding 4)', () => {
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
    expect(dropPlace(rows, true, 50)).toBe(1);
    expect(dropPlace(rows, true, 200)).toBe(2);
    expect(dropPlace(rows, false, 50)).toBeNull();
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
    expect(clickSelect({ route: 'other', points: ['x'] }, 'r', ids, 'a', { shift: true, command: false }).points).toEqual(['a']);
  });
  it('moves with the arrows, extends with Shift, toggles with Ctrl and Space, renames by F2', () => {
    expect(pointKey({ ...press, key: 'ArrowDown' }, 0, 3)).toEqual({ act: 'focus', to: 1, select: 'one' });
    expect(pointKey({ ...press, key: 'ArrowDown', shift: true }, 0, 3)).toEqual({ act: 'focus', to: 1, select: 'extend' });
    expect(pointKey({ ...press, key: 'ArrowUp', command: true }, 1, 3)).toEqual({ act: 'focus', to: 0, select: 'none' });
    expect(pointKey({ ...press, key: ' ', command: true }, 1, 3)).toEqual({ act: 'select', select: 'toggle' });
    expect(pointKey({ ...press, key: 'F2' }, 1, 3)).toEqual({ act: 'rename' });
    expect(pointKey({ ...press, key: 'ArrowUp', alt: true }, 1, 3)).toBeNull();
  });
  it('says what is wrong with a label too long, and nothing for one within the limit (Codex round 3, finding 3)', () => {
    expect(labelProblem(100_001, 100_000)).toBe('That label is too long: a label holds at most 100,000 characters. Shorten it and press Enter again.');
    expect(labelProblem(100_000, 100_000)).toBeNull();
    expect(labelProblem(0, 100_000)).toBeNull();
  });
  it('saves a rename by Enter and cancels it by Escape, neither while an input method composes', () => {
    expect(renameKey('Enter', false)).toBe('save');
    expect(renameKey('Escape', false)).toBe('cancel');
    expect(renameKey('a', false)).toBeNull();
    // Composing: the event's isComposing, or key code 229 (a key the input method took), as the field reads them.
    expect(renameKey('Enter', true)).toBeNull();
    expect(renameKey('Escape', true)).toBeNull();
  });

  it('a held route drag takes Escape only when no text entry, composition or dialog has it (Codex round 4)', () => {
    const free = { typing: false, dialog: false };
    expect(dragTakesEscape('Escape', false, free)).toBe(true);
    expect(dragTakesEscape('Enter', false, free)).toBe(false);
    // Composing (isComposing, or key code 229), a field that takes typed text, and an open dialog each keep the key.
    expect(dragTakesEscape('Escape', true, free)).toBe(false);
    expect(dragTakesEscape('Escape', false, { typing: true, dialog: false })).toBe(false);
    expect(dragTakesEscape('Escape', false, { typing: false, dialog: true })).toBe(false);
  });
});
