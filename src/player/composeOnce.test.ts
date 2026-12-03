// CORE-15, stage 1: a frame builds each route's timeline once, and a frozen route's (the editor's store holds nothing
// else) is built once while it stays the same, so a playing frame builds none; the frames drawn are the same either way.
// The timeline's shaping (src/core/timing/shape.ts, routeShape) is counted: every build of a timeline shapes once.
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import * as shape from '../core/timing/shape';
import { CATALOGUE, type Catalogue } from '../features/catalogue';
import { compose, contentEnd, type FrameRequest } from './compose';

vi.mock('../core/timing/shape', async (original) => {
  const actual = await original<typeof shape>();
  return { ...actual, routeShape: vi.fn(actual.routeShape) };
});
const shaped = vi.mocked(shape.routeShape);
beforeEach(() => {
  shaped.mockClear();
});

const counter = () => {
  let n = 0;
  return () => `id${++n}`;
};

/** A scene of `routes` routes, each a walk of `stops` stops across the picture. */
function sceneOf(routes: number, stops: number): Scene {
  const nextId = counter();
  const routeAt = (r: number): Route => {
    const points = Array.from({ length: stops }, (_, i) => newPoint(nextId, { x: (i + 1) / (stops + 1), y: (r + 1) / (routes + 1), kind: 'stop' }));
    const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
    return { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  };
  return { ...newScene(nextId), routes: Array.from({ length: routes }, (_, r) => routeAt(r)) };
}

/** A copy with everything it holds frozen, as the editor's store holds a project (src/editor/store/own.ts). */
function frozenCopy<T>(value: T): T {
  const copy = structuredClone(value);
  const freeze = (each: unknown): void => {
    if (typeof each !== 'object' || each === null) return;
    Object.values(each).forEach(freeze);
    Object.freeze(each);
  };
  freeze(copy);
  return copy;
}

const image = { width: 400, height: 300, close() {} };
const request = (scene: Scene, sceneMs: number): FrameRequest => ({
  scene, sceneMs, seed: 7, size: { width: 640, height: 480 }, image: { width: 400, height: 300 },
  surface: () => { const recorder = new Recorder(); return { context: recorder, image }; },
});
const NOTHING: Catalogue = { route: [], scene: [] };
const frame = (scene: Scene, sceneMs: number, catalogue: Catalogue = CATALOGUE) => {
  const recorder = new Recorder();
  compose(recorder, request(scene, sceneMs), catalogue);
  return recorder.take();
};

describe('each route’s timeline built once (CORE-15, stage 1)', () => {
  test('a frame of a scene not frozen builds each route’s timeline once, its content’s end included', () => {
    frame(sceneOf(3, 5), 1000, NOTHING);
    expect(shaped).toHaveBeenCalledTimes(3);
  });

  test('a scene frozen through builds each route’s timeline once while it stays the same: playing builds none', () => {
    const scene = frozenCopy(sceneOf(3, 5));
    for (const sceneMs of [0, 1000, 2500, 4000]) frame(scene, sceneMs, NOTHING);
    contentEnd({ scene, seed: 7, size: { width: 640, height: 480 }, image: { width: 400, height: 300 } }, NOTHING);
    expect(shaped).toHaveBeenCalledTimes(3);
    // An edit gives a new frozen route; only that route is built again.
    const [first, ...rest] = scene.routes;
    if (first === undefined) throw new Error('the scene has three routes');
    const moved = frozenCopy({ ...first, points: first.points.map((point, i) => (i === 0 ? { ...point, x: 0.05 } : point)) });
    const edited = { ...scene, routes: [moved, ...rest] };
    Object.freeze(edited.routes);
    frame(Object.freeze(edited), 1000, NOTHING);
    expect(shaped).toHaveBeenCalledTimes(4);
  });

  test('the frames drawn are the same, frozen or not, in any order of times', () => {
    const plain = sceneOf(2, 12);
    const frozen = frozenCopy(plain);
    const times = [3000, 0, 1500, 6000, 1500];
    const kept = times.map((sceneMs) => frame(frozen, sceneMs));
    const fresh = times.map((sceneMs) => frame(structuredClone(plain), sceneMs));
    expect(kept).toEqual(fresh);
    expect(kept[2]).toEqual(kept[4]);
    expect(kept[0]).not.toEqual(kept[1]);
  });
});
