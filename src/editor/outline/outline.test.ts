// CORE-07 stage 1: the outline's keys and rows, proved in Node before anything is on the page. The keys port v3's
// encoding and its tests (v3/tests/sceneOutline.test.js 167, 210, 250, 266); the rows are named and ordered by the
// lists' own words (../lists/listLogic.ts) and the points list's order (travelOrder). The property: a key never clashes
// for any ids, and a row keeps its key through a route moved, a stop renamed and a point moved along its run.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { travelOrder } from '../../core/model/commands/order';
import { newLine, newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { moveRoute, renameStop, reorderPoint } from '../lists/commands';
import { pointName, routeName } from '../lists/listLogic';
import { NOTHING_SELECTED } from '../store/selection';
import { createStore } from '../store/store';
import { encodeKeyPart, outlineKey } from './outlineKeys';
import { outlineFocus, outlineRows, SCENE_KEY, type OutlineRow } from './outlineRows';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

/** Two routes: the first forked (A to B, B to C and B to E, D saved before C, X never reached), the second empty. */
function twoRoutes(): Project {
  const ids = counter('n');
  const scene = newScene(ids);
  const named = (id: string, x: number, kind: 'stop' | 'bend' = 'stop') =>
    ({ ...newPoint(ids, { x, y: 0.25, kind }), id });
  const market = { ...named('D', 0.4), label: ' Market ', pauseMs: 1500 };
  const [e, c] = [named('E', 0.123456), named('C', 0.3, 'bend')];
  const points = [named('X', 0.9), e, market, c, named('B', 0.2), named('A', 0.1)];
  const lines = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['B', 'E']].map(([from = '', to = '']) => newLine(ids, from, to));
  const first = { ...newRoute(ids), id: 'R1', points, lines, leadStart: 'A' };
  const second = { ...newRoute(ids), id: 'R2' };
  return { scene: { ...scene, routes: [first, second] }, images: [] };
}

const allOpen = (project: Project) =>
  new Set([SCENE_KEY, ...project.scene.routes.map((r) => outlineKey('route', r.id))]);
const keysOf = (rows: readonly OutlineRow[]) => rows.map((row) => row.key);

describe('the keys (v3 sceneSemantics.js 44 to 66)', () => {
  // v3/tests/sceneOutline.test.js 167.
  it('keeps colon, percent-like and tuple-boundary ids apart', () => {
    const keys = [
      outlineKey('point', 'a:b', 'c'),
      outlineKey('point', 'a', 'b:c'),
      outlineKey('point', 'a%3Ab', 'c'),
      outlineKey('route', 'a:b', 'c'),
      outlineKey('route', 'a', 'b:c'),
      outlineKey('feature', 'a:b', 'c'),
      outlineKey('feature', 'a', 'b:c'),
    ];
    expect(keys.slice(0, 3)).toEqual(['point:a%3Ab:c', 'point:a:b%3Ac', 'point:a%253Ab:c']);
    expect(new Set(keys).size).toBe(7);
  });

  // v3/tests/sceneOutline.test.js 210.
  it('keeps lone surrogates in an id distinct, and never throws on them', () => {
    const keys = ['bad\uD800id', 'bad�id', 'bad%uD800id'].map((id) => outlineKey('route', id));
    expect(keys).toEqual(['route:bad%uD800id', 'route:bad%EF%BF%BDid', 'route:bad%25uD800id']);
    expect(encodeKeyPart('\uDC00')).toBe('%uDC00');
    expect(encodeKeyPart('😀')).toBe('%F0%9F%98%80');
    expect(encodeKeyPart(3)).toBe('3');
  });

  // v3/tests/sceneOutline.test.js 250: at the longest id a project may hold, 256 characters in v3 and v4 alike.
  it('keeps the keys of 2,000 points distinct and bounded at the longest route id', () => {
    const ids = counter('p');
    const routeId = 'r'.repeat(LIMITS.idLength);
    const points = Array.from({ length: 2000 }, (_, i) => (
      { ...newPoint(ids, { x: i / 1999, y: 0.5, kind: 'bend' }), id: `point-${String(i)}` }
    ));
    const route = { ...newRoute(ids), id: routeId, points };
    const project: Project = { scene: { ...newScene(ids), routes: [route] }, images: [] };
    const keys = keysOf(outlineRows(project, NOTHING_SELECTED, allOpen(project))).slice(2);
    expect(new Set(keys).size).toBe(2000);
    expect(keys.at(-1)).toBe(outlineKey('point', routeId, 'point-1999'));
    expect(keys.reduce((total, key) => total + key.length, 0)).toBeLessThan(600000);
  });

  // v3/tests/sceneOutline.test.js 266.
  it('drops a stale focus and changes nothing it is given', () => {
    const project = twoRoutes();
    const before = JSON.stringify(project);
    expect(outlineFocus(project, allOpen(project), outlineKey('point', 'R1', 'missing'))).toBeNull();
    expect(outlineFocus(project, allOpen(project), 'point:R1:A:extra')).toBeNull();
    outlineRows(project, { route: 'R1', points: ['A'] }, allOpen(project));
    expect(JSON.stringify(project)).toBe(before);
  });
});

describe('the rows', () => {
  it('lists the scene, then each route by its place, then its points in the lists’ travel order and names', () => {
    const project = twoRoutes();
    const rows = outlineRows(project, NOTHING_SELECTED, allOpen(project));
    const route = project.scene.routes[0];
    if (route === undefined) throw new Error('a route');
    const order = travelOrder(route);
    expect(rows.map((row) => row.name)).toEqual([
      'Scene',
      routeName(0),
      ...order.map((id, i) => {
        const point = route.points.find((p) => p.id === id);
        return pointName(point?.kind ?? 'stop', i, point?.label ?? '');
      }),
      routeName(1),
    ]);
    expect(rows.map((row) => row.name).slice(2, 5)).toEqual(['Stop 1', 'Stop 2', 'Bend 3']);
    expect(rows.find((row) => row.pointId === 'D')?.name).toBe('Stop 4, Market');
    expect(rows.map((row) => row.level)).toEqual([1, 2, 3, 3, 3, 3, 3, 3, 2]);
    const underR1 = Array<string>(6).fill(outlineKey('route', 'R1'));
    expect(rows.map((row) => row.parent)).toEqual([null, SCENE_KEY, ...underR1, SCENE_KEY]);
  });

  it('gives each row its place in its set, for the tree to say "3 of 6"', () => {
    const project = twoRoutes();
    const rows = outlineRows(project, NOTHING_SELECTED, allOpen(project));
    expect(rows.map((row) => `${String(row.posInSet)}/${String(row.setSize)}`)).toEqual(
      ['1/1', '1/2', '1/6', '2/6', '3/6', '4/6', '5/6', '6/6', '2/2'],
    );
  });

  it('shows a closed row’s children not at all, and says which rows can open', () => {
    const project = twoRoutes();
    expect(keysOf(outlineRows(project, NOTHING_SELECTED, new Set()))).toEqual([SCENE_KEY]);
    expect(keysOf(outlineRows(project, NOTHING_SELECTED, new Set([SCENE_KEY])))).toEqual([
      SCENE_KEY,
      outlineKey('route', 'R1'),
      outlineKey('route', 'R2'),
    ]);
    // A route open under a closed scene stays hidden.
    expect(keysOf(outlineRows(project, NOTHING_SELECTED, new Set([outlineKey('route', 'R1')])))).toEqual([SCENE_KEY]);
    const rows = outlineRows(project, NOTHING_SELECTED, new Set([SCENE_KEY]));
    expect(rows.map((row) => row.open)).toEqual([true, false, null]);
  });

  it('gives a point its place as an exact fraction and as a percentage to two places (W-02), a stop its pause', () => {
    const project = twoRoutes();
    const rows = outlineRows(project, NOTHING_SELECTED, allOpen(project));
    const e = rows.find((row) => row.pointId === 'E');
    expect(e?.place).toEqual({ x: 0.123456, y: 0.25, xShown: 12.35, yShown: 25 });
    expect(rows.find((row) => row.pointId === 'D')?.pauseMs).toBe(1500);
    expect(rows.find((row) => row.pointId === 'C')?.pauseMs).toBeNull();
    expect(rows[0]?.place).toBeNull();
    expect(rows[1]?.pauseMs).toBeNull();
  });

  it('marks the chosen route and the selected points of it, and no other', () => {
    const project = twoRoutes();
    const rows = outlineRows(project, { route: 'R1', points: ['B', 'D'] }, allOpen(project));
    expect(rows.filter((row) => row.selected).map((row) => row.key)).toEqual([
      outlineKey('route', 'R1'),
      outlineKey('point', 'R1', 'B'),
      outlineKey('point', 'R1', 'D'),
    ]);
    const other = outlineRows(project, { route: 'R2', points: [] }, allOpen(project));
    expect(other.filter((row) => row.selected).map((row) => row.key)).toEqual([outlineKey('route', 'R2')]);
    // A point id another route holds marks nothing on that route.
    const stray = outlineRows(project, { route: 'R2', points: ['B'] }, allOpen(project));
    expect(stray.filter((row) => row.selected).map((row) => row.key)).toEqual([outlineKey('route', 'R2')]);
  });

  it('keeps a point’s key when it turns from stop to bend', () => {
    const project = twoRoutes();
    const [first, second] = project.scene.routes;
    if (first === undefined || second === undefined) throw new Error('two routes');
    const bent = { ...first, points: first.points.map((p) => (p.id === 'A' ? { ...p, kind: 'bend' as const } : p)) };
    const after: Project = { ...project, scene: { ...project.scene, routes: [bent, second] } };
    const row = outlineRows(after, NOTHING_SELECTED, allOpen(after)).find((each) => each.pointId === 'A');
    expect(row?.key).toBe(outlineKey('point', 'R1', 'A'));
    expect(row?.kind).toBe('bend');
  });

  it('moves focus from a row a closed parent hides to that parent', () => {
    const project = twoRoutes();
    const pointKey = outlineKey('point', 'R1', 'D');
    expect(outlineFocus(project, allOpen(project), pointKey)).toBe(pointKey);
    expect(outlineFocus(project, new Set([SCENE_KEY]), pointKey)).toBe(outlineKey('route', 'R1'));
    expect(outlineFocus(project, new Set(), pointKey)).toBe(SCENE_KEY);
    expect(outlineFocus(project, new Set(), null)).toBeNull();
  });
});

describe('keys as a property', () => {
  const anId = fc.string({ unit: 'binary', minLength: 1, maxLength: 12 });
  const aTuple = fc.tuple(fc.constantFrom('scene', 'route', 'point', 'feature'), fc.array(anId, { maxLength: 3 }));

  it('never clash for different kinds or ids', () => {
    fc.assert(
      fc.property(aTuple, aTuple, ([kindA, partsA], [kindB, partsB]) => {
        const same = kindA === kindB && partsA.length === partsB.length && partsA.every((p, i) => p === partsB[i]);
        expect(outlineKey(kindA, ...partsA) === outlineKey(kindB, ...partsB)).toBe(same);
      }),
      { numRuns: 500 },
    );
  });

  it('give every row its own key, and survive a route moved, a stop renamed and a point moved along its run', () => {
    const aProject = fc.uniqueArray(anId, { minLength: 4, maxLength: 9 }).map((ids): Project => {
      const [r1 = '', r2 = '', ...pointIds] = ids;
      const source = counter('k');
      const points = pointIds.map((id, i) => ({ ...newPoint(source, { x: i / 10, y: 0.5, kind: 'stop' }), id }));
      const lines = pointIds.slice(1).map((id, i) => newLine(source, pointIds[i] ?? '', id));
      const first = { ...newRoute(source), id: r1, points, lines, leadStart: pointIds[0] ?? null };
      return { scene: { ...newScene(source), routes: [first, { ...newRoute(source), id: r2 }] }, images: [] };
    });
    fc.assert(
      fc.property(aProject, fc.nat(), fc.string({ maxLength: 8 }), (project, pick, label) => {
        const said = (row: OutlineRow) => `${row.kind}/${row.routeId ?? ''}/${row.pointId ?? ''}`;
        const byKey = (p: Project) =>
          new Map(outlineRows(p, NOTHING_SELECTED, allOpen(p)).map((row) => [row.key, said(row)]));
        const before = byKey(project);
        expect(before.size).toBe(outlineRows(project, NOTHING_SELECTED, allOpen(project)).length);
        const store = createStore({ project, nextId: counter('new') });
        const [first, second] = project.scene.routes;
        if (first === undefined || second === undefined) throw new Error('two routes');
        const point = first.points[pick % first.points.length]?.id ?? '';
        store.dispatch(moveRoute(second.id, 0));
        store.dispatch(renameStop(first.id, point, label));
        store.dispatch(reorderPoint(first.id, point, pick % 2 === 0 ? 1 : -1));
        expect(byKey(store.getState().project)).toEqual(before);
      }),
      { numRuns: 200 },
    );
  });
});
