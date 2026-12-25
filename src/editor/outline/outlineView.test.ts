// CORE-07 stage 4: what the outline on the page decides, proved in Node on rows of a real project: the tab stop held by
// key, the rows drawn round it, each key on each kind of row, what choosing one selects, and the words after a name.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { NOTHING_SELECTED, type Selection } from '../store/selection';
import { createStore } from '../store/store';
import { outlineKey } from './outlineKeys';
import { outlineRows, SCENE_KEY } from './outlineRows';
import {
  choiceOf,
  drawnRows,
  drawnWords,
  focusLost,
  opensTo,
  outlineKeyAct,
  ROW_LIMIT,
  rowWords,
  tabStop,
} from './outlineView';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

/** Route `a:1` (a colon in its id) of a stop and a bend, and route `b`, empty. */
function project(): Project {
  const ids = counter('n');
  const stop = { ...newPoint(ids, { x: 0.25, y: 0.5, kind: 'stop' }), id: 'S', label: 'Market', pauseMs: 1500 };
  const bend = { ...newPoint(ids, { x: 0.123456, y: 0, kind: 'bend' }), id: 'B' };
  const first = { ...newRoute(ids), id: 'a:1', points: [stop, bend], leadStart: 'S' };
  return { scene: { ...newScene(ids), routes: [first, { ...newRoute(ids), id: 'b', points: [] }] }, images: [] };
}
const A = outlineKey('route', 'a:1');
const B = outlineKey('route', 'b');
const S = outlineKey('point', 'a:1', 'S');
const PLAIN = { alt: false, shift: false, command: false, repeat: false };
const rowsOf = (...open: string[]) => outlineRows(project(), NOTHING_SELECTED, new Set(open));

describe('the tab stop', () => {
  const rows = rowsOf(SCENE_KEY, A);
  it('is the scene until a row has had focus, then that row by its key', () => {
    expect(tabStop(rows, null)).toBe(0);
    expect(rows.map((row) => tabStop(rows, row.key))).toEqual([0, 1, 2, 3, 4]);
  });

  it('with the row gone or hidden, is its route’s; with no route’s shown, the scene’s', () => {
    expect(tabStop(rows, outlineKey('point', 'a:1', 'gone'))).toBe(1);
    expect(tabStop(rowsOf(SCENE_KEY), S)).toBe(1);
    expect(tabStop(rowsOf(), S)).toBe(0);
    expect(tabStop(rows, outlineKey('point', 'gone', 'S'))).toBe(0);
    expect(tabStop(rows, outlineKey('route', 'gone'))).toBe(0);
  });
});

describe('focus lost from the outline', () => {
  const on = { isConnected: true, disabled: false };
  const off = { isConnected: true, disabled: true };
  const gone = { isConnected: false, disabled: false };

  it('is a row’s, once the page’s body has it', () => {
    expect(focusLost({ row: true, button: null }, 'nothing')).toBe(true);
    expect(focusLost({ row: true, button: null }, 'other')).toBe(false);
  });

  it('is a button’s taken away or turned off, though the browser may still name the one turned off', () => {
    expect(focusLost({ row: false, button: gone }, 'nothing')).toBe(true);
    expect(focusLost({ row: false, button: off }, 'nothing')).toBe(true);
    expect(focusLost({ row: false, button: off }, 'button')).toBe(true);
  });

  it('is never a button’s that stands, nor focus the user has moved elsewhere, nor focus that was not here', () => {
    expect(focusLost({ row: false, button: on }, 'button')).toBe(false);
    expect(focusLost({ row: false, button: on }, 'nothing')).toBe(false);
    for (const button of [off, gone]) expect(focusLost({ row: false, button }, 'other')).toBe(false);
    expect(focusLost({ row: false, button: null }, 'nothing')).toBe(false);
  });
});

describe('the rows drawn', () => {
  it('are all of them up to the limit, and past it the run that holds the tab stop', () => {
    expect(ROW_LIMIT).toBe(200);
    expect(drawnRows(200, 199)).toEqual({ start: 0, end: 200 });
    expect(drawnRows(450, 0)).toEqual({ start: 0, end: 200 });
    expect(drawnRows(450, 199)).toEqual({ start: 0, end: 200 });
    expect(drawnRows(450, 200)).toEqual({ start: 200, end: 400 });
    expect(drawnRows(450, 449)).toEqual({ start: 400, end: 450 });
  });

  it('are said, with why a button is off', () => {
    expect(drawnWords({ start: 0, end: 200 }, 10002)).toBe('Showing rows 1 to 200 of 10,002. There are no earlier rows.');
    expect(drawnWords({ start: 200, end: 400 }, 10002)).toBe('Showing rows 201 to 400 of 10,002.');
    expect(drawnWords({ start: 10000, end: 10002 }, 10002)).toBe(
      'Showing rows 10,001 to 10,002 of 10,002. There are no later rows.',
    );
  });
});

describe('a key on a row', () => {
  const rows = rowsOf(SCENE_KEY, A);
  const act = (key: string, at: number, on = rows) => outlineKeyAct({ ...PLAIN, key }, on, at);

  it('Up and Down go to the next row and stop at the ends; Home and End go to them', () => {
    expect(act('ArrowDown', 1)).toEqual({ act: 'focus', to: 2 });
    expect(act('ArrowDown', 4)).toEqual({ act: 'focus', to: 4 });
    expect(act('ArrowUp', 1)).toEqual({ act: 'focus', to: 0 });
    expect(act('ArrowUp', 0)).toEqual({ act: 'focus', to: 0 });
    expect(act('Home', 3)).toEqual({ act: 'focus', to: 0 });
    expect(act('End', 1)).toEqual({ act: 'focus', to: 4 });
  });

  it('Right opens a closed row, then enters it; on a row with none under it, nothing', () => {
    expect(act('ArrowRight', 0, rowsOf())).toEqual({ act: 'open', open: true });
    expect(act('ArrowRight', 0)).toEqual({ act: 'focus', to: 1 });
    expect(act('ArrowRight', 2)).toEqual({ act: 'keep' });
    // Route b is empty: there is nothing to open.
    expect(rows[4]?.key).toBe(B);
    expect(act('ArrowRight', 4)).toEqual({ act: 'keep' });
  });

  it('Left closes an open row, then goes to the row it stands under; on the closed scene, nothing', () => {
    expect(act('ArrowLeft', 1)).toEqual({ act: 'open', open: false });
    expect(act('ArrowLeft', 3)).toEqual({ act: 'focus', to: 1 });
    expect(act('ArrowLeft', 4)).toEqual({ act: 'focus', to: 0 });
    expect(act('ArrowLeft', 0, rowsOf())).toEqual({ act: 'keep' });
  });

  it('Space and Enter act on the row; any other key, or one with a modifier, is not the outline’s', () => {
    expect(act(' ', 0)).toEqual({ act: 'enter' });
    expect(act('Enter', 2)).toEqual({ act: 'enter' });
    for (const key of ['Escape', 'Tab', 'a', 'PageDown', '?']) expect(act(key, 1)).toBeNull();
    for (const key of ['ArrowDown', 'ArrowRight', ' ', 'Enter', 's']) {
      for (const held of ['alt', 'shift', 'command']) {
        if (held === 'alt' && key === 'ArrowDown') continue; // moves the row's route or point, below
        expect(outlineKeyAct({ ...PLAIN, key, [held]: true }, rows, 1)).toBeNull();
      }
    }
  });

  it('Alt with Up or Down moves the route or the point that has focus; on the scene, nothing (CORE-07 stage 5)', () => {
    const alt = (key: string, at: number, more = {}) => outlineKeyAct({ ...PLAIN, key, alt: true, ...more }, rows, at);
    for (const at of [1, 2, 3, 4]) {
      expect(alt('ArrowUp', at)).toEqual({ act: 'move', step: -1 });
      expect(alt('ArrowDown', at)).toEqual({ act: 'move', step: 1 });
    }
    // Taken on the scene too, so the browser does nothing else with it; with another modifier, not the outline's.
    expect(alt('ArrowUp', 0)).toEqual({ act: 'keep' });
    for (const more of [{ shift: true }, { command: true }]) expect(alt('ArrowUp', 1, more)).toBeNull();
  });

  it('a held Space or Enter acts once: its repeats do nothing, and are taken; a held arrow goes on', () => {
    for (const key of [' ', 'Enter']) {
      for (const at of [0, 1, 2]) {
        expect(outlineKeyAct({ ...PLAIN, key, repeat: true }, rows, at)).toEqual({ act: 'keep' });
      }
    }
    expect(outlineKeyAct({ ...PLAIN, key: 'ArrowDown', repeat: true }, rows, 1)).toEqual({ act: 'focus', to: 2 });
  });

  it('Delete, Backspace and Cmd or Ctrl+D do nothing on any row, and are taken so nothing else acts on them', () => {
    for (const at of [0, 1, 2]) {
      for (const key of ['Delete', 'Backspace']) {
        expect(act(key, at)).toEqual({ act: 'keep' });
        // Shift with either deletes too, elsewhere on the page.
        expect(outlineKeyAct({ ...PLAIN, key, shift: true }, rows, at)).toEqual({ act: 'keep' });
      }
      for (const key of ['d', 'D']) {
        expect(outlineKeyAct({ ...PLAIN, key, command: true }, rows, at)).toEqual({ act: 'keep' });
      }
    }
    expect(act('d', 1)).toBeNull();
    expect(outlineKeyAct({ ...PLAIN, key: 'd', command: true, shift: true }, rows, 1)).toBeNull();
  });
});

describe('choosing a row', () => {
  const chosen = (store: ReturnType<typeof createStore>, key: string) => {
    const { project: now, selection } = store.getState();
    const row = outlineRows(now, selection, new Set([SCENE_KEY, A])).find((each) => each.key === key);
    if (row === undefined) throw new Error(`no row ${key}`);
    const next = choiceOf(selection, row);
    if (next !== null) expect(store.select(next).ok).toBe(true);
    return store.getState().selection;
  };

  it('chooses a route, or one point alone, in the store’s one selection, and never makes an undo step', () => {
    const store = createStore({ project: project(), nextId: counter('new') });
    const before = store.getState();
    let steps = 0;
    store.heed(() => {
      steps += 1;
    });
    expect(chosen(store, A)).toEqual({ route: 'a:1', points: [] });
    expect(chosen(store, S)).toEqual({ route: 'a:1', points: ['S'] });
    expect(chosen(store, outlineKey('point', 'a:1', 'B'))).toEqual({ route: 'a:1', points: ['B'] });
    expect(chosen(store, B)).toEqual({ route: 'b', points: [] });
    expect(store.getState().project).toBe(before.project);
    expect(steps).toBe(0);
  });

  it('chooses nothing for the scene; with points of a route chosen, its row chooses the route alone', () => {
    const store = createStore({ project: project(), nextId: counter('new') });
    store.select({ route: 'a:1', points: ['S', 'B'] });
    expect(chosen(store, SCENE_KEY)).toEqual({ route: 'a:1', points: ['S', 'B'] });
    expect(chosen(store, A)).toEqual({ route: 'a:1', points: [] });
    expect(chosen(store, A)).toEqual({ route: 'a:1', points: [] });
  });

  it('opens a closed route; closes an open one only when it is all that is chosen', () => {
    const opens = (key: string, selection: Selection, ...open: string[]) => {
      const row = outlineRows(project(), selection, new Set([SCENE_KEY, ...open])).find((each) => each.key === key);
      if (row === undefined) throw new Error(`no row ${key}`);
      return opensTo(selection, row);
    };
    const route = { route: 'a:1', points: [] };
    for (const now of [NOTHING_SELECTED, route, { route: 'a:1', points: ['S'] }, { route: 'b', points: [] }]) {
      expect(opens(A, now)).toBe(true);
      expect(opens(A, now, A)).toBe(now === route ? false : null);
    }
    // A point's row, and an empty route's, have nothing to open.
    expect(opens(S, { route: 'a:1', points: ['S'] }, A)).toBeNull();
    expect(opens(B, { route: 'b', points: [] })).toBeNull();
  });

  it('opens and closes the scene, whatever is chosen', () => {
    const [closed] = rowsOf(), [open] = rowsOf(SCENE_KEY);
    if (closed === undefined || open === undefined) throw new Error('two rows');
    expect(opensTo(NOTHING_SELECTED, closed)).toBe(true);
    expect(opensTo({ route: 'a:1', points: ['S'] }, open)).toBe(false);
    expect(opensTo(NOTHING_SELECTED, { ...closed, open: null })).toBeNull();
  });

  it('marks what was chosen elsewhere: the route’s row and each chosen point’s', () => {
    const rows = outlineRows(project(), { route: 'a:1', points: ['S'] }, new Set([SCENE_KEY, A]));
    expect(rows.map((row) => row.selected)).toEqual([false, true, true, false, false]);
  });
});

describe('the words after a name', () => {
  it('a route’s count, a stop’s place and pause, a bend’s place; the scene’s only with no routes', () => {
    expect(rowsOf(SCENE_KEY, A).map(rowWords)).toEqual([
      null,
      '2 points',
      '25% across, 50% down, pause 1.5 seconds',
      '12.35% across, 0% down',
      '0 points',
    ]);
    const [scene, route, stop] = rowsOf(SCENE_KEY, A);
    if (scene === undefined || route === undefined || stop === undefined) throw new Error('three rows');
    expect(rowWords({ ...scene, holds: 0 })).toBe('no routes');
    expect(rowWords({ ...route, holds: 1 })).toBe('1 point');
    expect(rowWords({ ...stop, pauseMs: 1000 })).toBe('25% across, 50% down, pause 1 second');
    expect(rowWords({ ...stop, pauseMs: 0 })).toBe('25% across, 50% down, no pause');
  });
});

// CORE-07 stage 6: F2 renames the stop that has focus; Cmd or Ctrl with Space or Enter adds a point to those chosen
// or takes it away, so two can be chosen and joined. v3's outline named a waypoint in a form under its row
// (v3/tests/sceneOutline.test.js:438); v4's key is the points list's own, F2.
describe('the keys of stage 6', () => {
  const rows = rowsOf(SCENE_KEY, A);
  const press = (key: string, at: number, more = {}) => outlineKeyAct({ ...PLAIN, key, ...more }, rows, at);

  it('F2 asks for a rename on a stop’s row and a bend’s, which says it has no label; not on a route’s or the scene’s', () => {
    expect(rows.map((row) => row.kind)).toEqual(['scene', 'route', 'stop', 'bend', 'route']);
    expect(press('F2', 2)).toEqual({ act: 'rename' });
    expect(press('F2', 3)).toEqual({ act: 'rename' });
    for (const at of [0, 1, 4]) expect(press('F2', at)).toBeNull();
    // With a modifier it is not the outline's, and held it acts once.
    for (const held of ['alt', 'shift', 'command']) expect(press('F2', 2, { [held]: true })).toBeNull();
    expect(press('F2', 2, { repeat: true })).toEqual({ act: 'keep' });
  });

  it('Cmd or Ctrl with Space or Enter adds or takes away a point’s row; on a route’s or the scene’s, nothing', () => {
    for (const key of [' ', 'Enter']) {
      for (const at of [2, 3]) {
        expect(press(key, at, { command: true })).toEqual({ act: 'toggle' });
        expect(press(key, at, { command: true, repeat: true })).toEqual({ act: 'keep' });
        expect(press(key, at, { command: true, shift: true })).toBeNull();
        expect(press(key, at, { command: true, alt: true })).toBeNull();
      }
      for (const at of [0, 1, 4]) expect(press(key, at, { command: true })).toBeNull();
    }
  });

  it('a point so added stands after those chosen before it, in the order chosen; chosen again, it is let go', () => {
    const [, , stop, bend] = rows;
    if (stop === undefined || bend === undefined) throw new Error('no rows');
    const one = choiceOf(NOTHING_SELECTED, stop, true);
    expect(one).toEqual({ route: 'a:1', points: ['S'] });
    const two = choiceOf(one ?? NOTHING_SELECTED, bend, true);
    expect(two).toEqual({ route: 'a:1', points: ['S', 'B'] });
    expect(choiceOf(two ?? NOTHING_SELECTED, stop, true)).toEqual({ route: 'a:1', points: ['B'] });
    // Without the key the row is chosen alone, as before.
    expect(choiceOf(two ?? NOTHING_SELECTED, stop)).toEqual({ route: 'a:1', points: ['S'] });
    // A point of another route starts again there.
    expect(choiceOf({ route: 'b', points: [] }, stop, true)).toEqual({ route: 'a:1', points: ['S'] });
  });
});
