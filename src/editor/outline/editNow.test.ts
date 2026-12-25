// CORE-07 stage 5: what the outline's buttons act on and say, and which row has focus after a delete, on real projects.
// v3's tests of its outline's add and delete, carried by meaning (v3/tests/sceneOutline.test.js: the point added after
// the one chosen, else at the end; after a delete the next, else the one before).
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Route } from '../../core/model/scene';
import { NOTHING_SELECTED } from '../store/selection';
import { editNow, rowAfterPoints, rowAfterRoute } from './editNow';
import { outlineKey } from './outlineKeys';
import { SCENE_KEY } from './outlineRows';

const ids = ((): IdSource => {
  let n = 0;
  return () => `n${String((n += 1))}`;
})();

/** Route `id` of a stop A, a bend B and a stop C, joined A, B, C; the points saved in another order. */
function abc(id: string): Route {
  const point = (name: string, kind: 'stop' | 'bend') => ({ ...newPoint(ids, { x: 0.5, y: 0.5, kind }), id: name });
  const points = [point('C', 'stop'), { ...point('A', 'stop'), label: 'Market' }, point('B', 'bend')];
  return { ...newRoute(ids), id, points, lines: [newLine(ids, 'A', 'B'), newLine(ids, 'B', 'C')], leadStart: 'A' };
}
const empty = (id: string): Route => ({ ...newRoute(ids), id });
const projectOf = (...routes: Route[]) => ({ scene: { ...newScene(ids), routes }, images: [] });

describe('what the buttons act on', () => {
  it('nothing chosen: only Add route is on, and the line says how to start or what to choose', () => {
    const off = { canAddRoute: true, canAddPoint: false, deleteWords: 'Delete point' };
    const none = { route: null, points: [], after: null, ...off };
    const start = 'No routes yet. Add a route, then its points.';
    expect(editNow(projectOf(), NOTHING_SELECTED)).toEqual({ ...none, words: start });
    expect(editNow(projectOf(abc('R')), NOTHING_SELECTED)).toEqual({
      ...none,
      words: 'No route is chosen. Choose a route or a point above to add to it or delete it.',
    });
  });

  it('a route chosen: a point goes after its last in the lead’s travel, or in the middle of the picture', () => {
    const project = projectOf(abc('R'), empty('E'));
    expect(editNow(project, { route: 'R', points: [] })).toMatchObject({
      after: 'C',
      canAddPoint: true,
      words: 'Route 1 is chosen. Add point puts a stop after Stop 3. Choose a point to delete it.',
    });
    expect(editNow(project, { route: 'E', points: [] })).toMatchObject({
      after: null,
      canAddPoint: true,
      words: 'Route 2 is chosen and has no points. Add point puts a stop in the middle of the picture.',
    });
  });

  it('points chosen: one goes after the last chosen, and the delete counts them', () => {
    const project = projectOf(abc('R'));
    expect(editNow(project, { route: 'R', points: ['B'] })).toMatchObject({
      after: 'B',
      deleteWords: 'Delete point',
      words: 'Bend 2 of Route 1 is chosen. Add point puts a stop after it.',
    });
    // A label is left out: it may be very long, and the row above shows it.
    expect(editNow(project, { route: 'R', points: ['C', 'A'] })).toMatchObject({
      after: 'A',
      deleteWords: 'Delete 2 points',
      words: '2 points of Route 1 are chosen. Add point puts a stop after Stop 1.',
    });
  });

  it('at the model’s limits an add is off, and the line says why', () => {
    const routes = Array.from({ length: LIMITS.routes }, (_, i) => empty(`R${String(i)}`));
    expect(editNow(projectOf(...routes), NOTHING_SELECTED).canAddRoute).toBe(false);
    expect(editNow(projectOf(...routes), NOTHING_SELECTED).words).toMatch(/ A project holds at most 32 routes\.$/);
    expect(editNow(projectOf(...routes), { route: 'R0', points: [] }).words).toMatch(/ at most 32 routes\.$/);
    expect(editNow(projectOf(...routes.slice(1)), NOTHING_SELECTED).canAddRoute).toBe(true);
    const point = newPoint(ids, { x: 0, y: 0, kind: 'stop' });
    const points = Array.from({ length: LIMITS.points }, (_, i) => ({ ...point, id: `p${String(i)}` }));
    const full = { ...empty('F'), points };
    // The limit is the project's, all its routes together.
    const now = editNow(projectOf(full, empty('E')), { route: 'E', points: [] });
    expect(now.canAddPoint).toBe(false);
    expect(now.words).toBe('Route 2 is chosen and has no points. A project holds at most 10,000 points.');
  });
});

describe('the row that takes focus after a delete', () => {
  const key = (id: string) => outlineKey('point', 'R', id);
  it('of points: the next left, else the one before, else the route’s', () => {
    const route = abc('R');
    expect(rowAfterPoints(route, ['A'])).toBe(key('B'));
    expect(rowAfterPoints(route, ['B', 'A'])).toBe(key('C'));
    expect(rowAfterPoints(route, ['C'])).toBe(key('B'));
    expect(rowAfterPoints(route, ['A', 'C'])).toBe(key('B'));
    expect(rowAfterPoints(route, ['A', 'B', 'C'])).toBe(outlineKey('route', 'R'));
  });

  it('of a route: the next, else the one before, else the scene’s', () => {
    const routes = [empty('1'), empty('2'), empty('3')];
    expect(rowAfterRoute(routes, '2')).toBe(outlineKey('route', '3'));
    expect(rowAfterRoute(routes, '3')).toBe(outlineKey('route', '2'));
    expect(rowAfterRoute([empty('1')], '1')).toBe(SCENE_KEY);
  });
});
