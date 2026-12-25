// CORE-07 stage 5: a point moved along its run by its route's id, on a real store, whatever route is chosen: what is
// said when it moves and when it cannot, and the row it comes to. The run's own rules are the core's tests.
import { describe, expect, it, vi } from 'vitest';
import { newLine, newPoint, newRoute, newScene, type Route } from '../../core/model/scene';
import { travelOrder } from '../../core/model/commands/order';
import { createStore } from '../store/store';
import { pointMovedWords } from './listLogic';
import { stepPoint } from './stepPoint';

function twoRoutes() {
  let n = 0;
  const ids = () => `n${String((n += 1))}`;
  const routeOf = (id: string, ...names: string[]): Route => {
    const points = names.map((name) => ({ ...newPoint(ids, { x: 0.5, y: 0.5, kind: 'stop' }), id: name }));
    const lines = names.slice(1).map((to, i) => newLine(ids, names[i] ?? '', to));
    return { ...newRoute(ids), id, points, lines, leadStart: names[0] ?? null };
  };
  const routes = [routeOf('1', 'a', 'b'), routeOf('2', 'c', 'd', 'e')];
  const store = createStore({ project: { scene: { ...newScene(ids), routes }, images: [] }, nextId: ids });
  store.select({ route: '1', points: ['a'] });
  const order = (at: number) => {
    const route = store.getState().project.scene.routes[at];
    return route === undefined ? [] : travelOrder(route);
  };
  return { store, order };
}

describe('stepPoint', () => {
  it('moves a point of a route that is not the chosen one, says it, and gives its row; the choice stands', () => {
    const { store, order } = twoRoutes();
    const say = vi.fn();
    expect(stepPoint(store, say, '2', 'c', 1)).toBe(1);
    expect(order(1)).toEqual(['d', 'c', 'e']);
    expect(order(0)).toEqual(['a', 'b']);
    expect(say.mock.calls).toEqual([[pointMovedWords('Stop 1', 1, 'Stop 2')]]);
    expect(store.getState().selection).toEqual({ route: '1', points: ['a'] });
    store.undo();
    expect(order(1)).toEqual(['c', 'd', 'e']);
  });

  it('at the end of its run says why it does not move, and changes nothing', () => {
    const { store } = twoRoutes();
    const before = store.getState();
    const say = vi.fn();
    expect(stepPoint(store, say, '2', 'e', 1)).toBe(-1);
    expect(say).toHaveBeenCalledTimes(1);
    expect(say.mock.calls[0]?.[0]).toMatch(/^Stop 3 not moved: .+\.$/);
    expect(store.getState()).toBe(before);
    expect(stepPoint(store, say, 'gone', 'e', 1)).toBe(-1);
    expect(say).toHaveBeenCalledTimes(1);
  });
});
