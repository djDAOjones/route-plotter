// FEAT-08 stage 2: the store holds a project with added features when it is given their declarations, refuses one
// otherwise, and undoes a core command with the features' settings whole. The features are io's fixtures', made for tests.
import { describe, expect, it } from 'vitest';
import { KNOWN, png, sceneHolding } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { choosePicture, picturesKept, setStopPauses } from './command';
import { createStore } from './store';

const map = { id: 'map', type: 'image/png' as const, bytes: png(4, 3) };
const project = (): Project => ({ scene: sceneHolding(), images: [map] });

function counter() {
  let n = 0;
  return () => `new-${String((n += 1))}`;
}

describe('a project holding added features', () => {
  it('is refused by a store given no declarations, and taken by one given them', () => {
    expect(() => createStore({ project: project(), nextId: counter() })).toThrow(RangeError);
    const store = createStore({ project: project(), nextId: counter(), known: KNOWN });
    expect(store.getState().project.scene).toEqual(sceneHolding());
    expect(store.open(project()).ok).toBe(true);
  });

  it('keeps every feature’s settings through a core command, its undo and its redo', () => {
    const store = createStore({ project: project(), nextId: counter(), known: KNOWN });
    const [route] = sceneHolding().routes;
    const [stop] = route?.points ?? [];
    if (!route || !stop) throw new Error('a stop');
    expect(store.dispatch(setStopPauses(route.id, [stop.id], 2000)).ok).toBe(true);
    const paused = store.getState().project.scene;
    expect(paused.routes[0]?.points[0]).toEqual({ ...stop, pauseMs: 2000 });
    expect([paused.features, paused.routes[0]?.features]).toEqual([sceneHolding().features, route.features]);
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project.scene).toEqual(sceneHolding());
    expect(store.redo().ok).toBe(true);
    expect(store.getState().project.scene).toEqual(paused);
  });

  it('drops the old background on Choose image, as no feature names it', () => {
    expect(picturesKept(project(), KNOWN)).toEqual([]);
    const store = createStore({ project: project(), nextId: counter(), known: KNOWN });
    expect(store.dispatch(choosePicture({ type: 'image/png', bytes: png(8, 6) })).ok).toBe(true);
    expect(store.getState().project.images.map(({ id }) => id)).toEqual(['new-1']);
  });
});
