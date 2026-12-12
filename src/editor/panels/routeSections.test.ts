// CORE-12, stage 4: the route panel's fitter on the real store, beside the scene's (ScenePanel.test.ts): one set of
// settings for each route of a store, the same at every ask and another for another route; each says which opening of
// a project it is read from, an Open raising it and no edit, Undo or Redo, and its listener is told once more after
// the count has risen (FINDING-269); and one heeder a store counts the Opens for the scene's settings and the route's.
import { describe, expect, it, vi } from 'vitest';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createNumberField, editOfOne, type Setting } from '../kit/controls';
import { createStore, type Store } from '../store/store';
import { routeFittedOf, type RouteFitted } from './routeSections';
import { fittedOf } from './sections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}
/** A store holding a scene of two routes, `route-1` and `route-2`. */
function storeOf(): Store {
  const ids = counter('route');
  const scene = newScene(ids);
  const two = { ...scene, routes: [...scene.routes, newRoute(ids)] };
  expect(two.routes.map((route) => route.id)).toEqual(['route-1', 'route-2']);
  return createStore({ project: { scene: two, images: [] }, nextId: counter('new') });
}
const all = (fitted: RouteFitted): Setting<unknown>[] => [...Object.values(fitted.line), ...Object.values(fitted.lead)];

describe('the route panel’s settings', () => {
  it('are one set for a route of a store, the same at every ask, so a control never gets a new setting', () => {
    const store = storeOf();
    const fitted = routeFittedOf(store, 'route-1');
    expect(routeFittedOf(store, 'route-1')).toBe(fitted);
    expect(routeFittedOf(store, 'route-1').line.thickness).toBe(fitted.line.thickness);
    expect(routeFittedOf(store, 'route-1').lead.headColour).toBe(fitted.lead.headColour);
  });

  it('are another set for another route, and for another store', () => {
    const store = storeOf();
    const one = routeFittedOf(store, 'route-1');
    const two = routeFittedOf(store, 'route-2');
    expect(two).not.toBe(one);
    expect(two.line.thickness).not.toBe(one.line.thickness);
    expect(editOfOne(two.line.thickness, 12).ok).toBe(true);
    expect([one.line.thickness.read(), two.line.thickness.read()]).toEqual([3, 12]);
    expect(routeFittedOf(storeOf(), 'route-1')).not.toBe(one);
  });

  it('hold one setting for each field of the route’s line and lead, reading the store’s value now', () => {
    const store = storeOf();
    const fitted = routeFittedOf(store, 'route-1');
    const route = store.getState().project.scene.routes[0];
    if (route === undefined) throw new Error('no route');
    for (const module of ['line', 'lead'] as const) {
      const held: Record<string, unknown> = route.settings[module];
      const settings: Record<string, Setting<unknown>> = fitted[module];
      expect(Object.keys(settings).sort(), module).toEqual(Object.keys(held).sort());
      for (const [key, setting] of Object.entries(settings)) expect(setting.read(), `${module}.${key}`).toBe(held[key]);
    }
  });

  it('read nothing once their route is gone', () => {
    const store = storeOf();
    expect(routeFittedOf(store, 'route-9').line.colour.read()).toBeUndefined();
    expect(routeFittedOf(store, 'route-9').line.colour.begin().ok).toBe(false);
  });

  it('say which opening of a project they are read from: an Open raises it, and no edit, Undo or Redo does', () => {
    const store = storeOf();
    const settings = [...all(routeFittedOf(store, 'route-1')), ...all(routeFittedOf(store, 'route-2'))];
    const openings = () => settings.map((setting) => setting.opening?.());
    const atFirst = openings();
    expect(new Set(atFirst).size).toBe(1);
    expect(atFirst[0]).toBeTypeOf('number');
    expect(editOfOne(routeFittedOf(store, 'route-1').line.thickness, 9)).toEqual({ ok: true, changed: true });
    expect(store.undo().ok).toBe(true);
    expect(store.redo().ok).toBe(true);
    expect(openings()).toEqual(atFirst);
    expect(store.open(store.getState().project).ok).toBe(true);
    const after = openings();
    expect(new Set(after).size).toBe(1);
    expect(after[0]).not.toBe(atFirst[0]);
  });

  it(
    'tell a listener of an Open once the opening has risen, though the value is the same, until it stops listening',
    () => {
      const store = storeOf();
      const { thickness } = routeFittedOf(store, 'route-1').line;
      const read: (number | undefined)[] = [];
      const stop = thickness.subscribe(() => read.push(thickness.opening?.()));
      const before = thickness.opening?.();
      expect(store.open(store.getState().project).ok).toBe(true);
      const after = thickness.opening?.();
      expect(after).not.toBe(before);
      expect(read.at(-1)).toBe(after);
      stop();
      const stopped = read.length;
      expect(store.open(store.getState().project).ok).toBe(true);
      expect(editOfOne(thickness, 20).ok).toBe(true);
      expect(read).toHaveLength(stopped);
    },
  );

  it('a number field over one gives up text typed for a project since replaced, and enters none of it', () => {
    const store = storeOf();
    const { startsAtMs } = routeFittedOf(store, 'route-1').lead;
    const field = createNumberField(startsAtMs);
    field.type('1500');
    expect(store.open(store.getState().project).ok).toBe(true);
    expect(field.shown()).toEqual({ text: '0', typing: false, problem: null });
    expect(field.commit()).toEqual({ ok: true, changed: false });
    expect(startsAtMs.read()).toBe(0);
    expect(store.getState().undo).toBeNull();
  });

  it(
    'count a store’s Opens with the scene’s settings by one heeder, so the two panels say the same opening',
    () => {
      const store = storeOf();
      const heed = vi.spyOn(store, 'heed');
      const scene = fittedOf(store);
      expect(heed).toHaveBeenCalledTimes(1);
      const route = routeFittedOf(store, 'route-1');
      routeFittedOf(store, 'route-2');
      expect(heed).toHaveBeenCalledTimes(1);
      expect(store.open(store.getState().project).ok).toBe(true);
      expect(route.line.colour.opening?.()).toBe(scene.clock.length.opening?.());
      // The route's settings asked for first count with the same one heeder.
      const other = storeOf();
      const heard = vi.spyOn(other, 'heed');
      const first = routeFittedOf(other, 'route-1');
      fittedOf(other);
      expect(heard).toHaveBeenCalledTimes(1);
      expect(other.open(other.getState().project).ok).toBe(true);
      expect(first.lead.speed.opening?.()).toBe(fittedOf(other).export.width.opening?.());
    },
  );
});
