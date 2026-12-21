// CORE-20: the undo history's bound on pictures. Each undo step may hold a picture of its own, up to 16 MB, and the
// store keeps 150 steps, so Choose image over and over could keep gigabytes alive in a tab. The store drops its oldest
// steps while the pictures only the history holds (none the project holds now) come to more than its bound.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { IMAGE_LIMITS } from '../../adapters/io/limits';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { choosePicture, movePoint } from './command';
import { HISTORY_PICTURE_BYTES, createStore, type Store } from './store';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

function oneStop(): { project: Project; route: string; a: string } {
  const nextId = counter('seed');
  const a = newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' });
  const route = { ...newRoute(nextId), points: [a], leadStart: a.id };
  return { project: { scene: { ...newScene(nextId), routes: [route] }, images: [] }, route: route.id, a: a.id };
}

/** A picture of `size` bytes: the store neither reads nor judges its bytes (admission is io's, before dispatch). */
const picture = (size: number) => ({ type: 'image/png' as const, bytes: new Uint8Array(size) });

/** How many steps Undo can take back now, counted by taking them; the store is spent after. */
function depth(store: Store): number {
  let steps = 0;
  while (store.undo().ok) steps += 1;
  return steps;
}

describe('the undo history’s bound on pictures (CORE-20)', () => {
  it('is twice what a project’s pictures may come to in all', () => {
    expect(HISTORY_PICTURE_BYTES).toBe(2 * IMAGE_LIMITS.totalBytes);
  });

  it('drops the oldest steps while the pictures only the history holds come to more than the bound', () => {
    const { project, route, a } = oneStop();
    const store = createStore({ project, nextId: counter('new'), historyPictureBytes: 10 });
    store.dispatch(movePoint(route, a, { x: 0.1, y: 0.1 }));
    store.dispatch(choosePicture(picture(6)));
    store.dispatch(choosePicture(picture(6)));
    expect(store.getState().undo).toBe('Choose image');
    store.dispatch(choosePicture(picture(6)));
    // The first two pictures, 12 bytes, are the history's alone: the steps holding the first go, the move with them.
    const chosen = store.getState().project.images[0]?.id;
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project.images.map((image) => image.id)).not.toContain(chosen);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
  });

  it('never counts a picture the project still holds, and keeps every step while the history’s own are within it', () => {
    const { project, route, a } = oneStop();
    const store = createStore({ project, nextId: counter('new'), historyPictureBytes: 10 });
    store.dispatch(choosePicture(picture(6)));
    for (const x of [0.1, 0.2, 0.3, 0.4, 0.5]) store.dispatch(movePoint(route, a, { x, y: 0.5 }));
    store.dispatch(choosePicture(picture(6)));
    expect(depth(store)).toBe(7);
    expect(store.getState().project.images).toEqual([]);
  });
});
