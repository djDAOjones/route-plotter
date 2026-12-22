// CORE-07 stage 4: what the outline on the page decides, proved in Node on rows of a real project: the tab stop held by
// key, the rows drawn round it, each key on each kind of row, and the words after a name.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { NOTHING_SELECTED } from '../store/selection';
import { outlineKey } from './outlineKeys';
import { outlineRows, SCENE_KEY } from './outlineRows';
import { drawnRows, drawnWords, outlineKeyAct, ROW_LIMIT, rowWords, tabStop } from './outlineView';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

/** Route `a:1` (a colon in its id) of a stop and a bend, and route `b`, empty. */
function project(): Project {
  const ids = counter('n');
  const stop = { ...newPoint(ids, { x: 0.25, y: 0.5, kind: 'stop' }), id: 'S', label: 'Market', pauseMs: 1500 };
  const bend = { ...newPoint(ids, { x: 0.123456, y: 0, kind: 'bend' }), id: 'B' };
  const first = { ...newRoute(ids), id: 'a:1', points: [stop, bend], lines: [] };
  return { scene: { ...newScene(ids), routes: [first, { ...newRoute(ids), id: 'b', points: [] }] }, images: [] };
}
const A = outlineKey('route', 'a:1');
const B = outlineKey('route', 'b');
const S = outlineKey('point', 'a:1', 'S');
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
  const act = (key: string, at: number, on = rows) => outlineKeyAct({ key, modified: false }, on, at);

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
      expect(outlineKeyAct({ key, modified: true }, rows, 1)).toBeNull();
    }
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
