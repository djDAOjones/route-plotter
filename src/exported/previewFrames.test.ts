// CORE-10 stage 1b: the exported page's frames are the ones the editor's preview draws while it plays. Each side runs
// its own code from the same project: the preview's store, inputs, picture, drawer and paint, wired as the page session
// wires them (src/editor/shell/session.ts), and the page's data, written out, read back, checked and played. A frame is
// compared as its draw calls, in order, each with the styles, the transform and the clip it is made under (the
// recorder's text, to a thousandth of a pixel): the same calls on a canvas of the same size are the same pixels.
// The preview draws a moment one animation frame after the page does, since it books a frame where the page draws at
// once, so frames are matched by the moment they show. Two things are the preview's alone. Its editing marks, drawn
// last: none while it plays with nothing chosen, and the guide over the last frame, where it has stopped. And its least
// line width (FINDING-272), which the owner kept from the page and the video: the last test holds it the only one.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import { renderScale } from '../adapters/render/scale';
import { sceneTime } from '../core/clock/clock';
import type { Size } from '../core/geometry/transform';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import { routeTimeline } from '../core/timing/timeline';
import {
  canvasSize, createDrawer, createFrameInputs, createPictures, recordingPaint,
} from '../editor/shell/previewLogic';
import { createStore } from '../editor/store/store';
import { compose, contentEnd, type Surface } from '../player/compose';
import { handMade } from '../player/transport/standins';
import { createTransport, type Transport } from '../player/transport/transport';
import { checkPage, createPlayer, PAGE_SHAPE, SEED } from './frame';

const BACKGROUND = { width: 1600, height: 900 };
const PICTURE: CanvasImageSource = { ...BACKGROUND, close: () => undefined };
const BOX = { width: 960, height: 540 };
const RATIO = 2;

beforeEach(() => { vi.stubGlobal('devicePixelRatio', RATIO); });
afterEach(() => { vi.unstubAllGlobals(); });

/** The first bytes of a PNG, all that is read of one for its size: its signature, then the chunk that gives it. */
function png({ width, height }: Size): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  const data = new DataView(bytes.buffer);
  data.setUint32(8, 13);
  data.setUint32(16, width);
  data.setUint32(20, height);
  return bytes;
}

/**
 * Two routes over a picture, held at the start and the end: the first through a bend, a stop it waits at and a last
 * stop, all labelled; the second, dashed and randomised, sets off later and is still going when the first is complete.
 */
function sceneOf(): Scene {
  let n = 0;
  const nextId = () => `id${++n}`;
  type Place = readonly [x: number, y: number, kind: 'stop' | 'bend', label: string];
  type Settings = Route['settings'];
  const routeOf = (places: readonly Place[], change: (settings: Settings) => Partial<Settings>): Route => {
    const plain = newRoute(nextId);
    const points = places.map(([x, y, kind, label]) => ({ ...newPoint(nextId, { x, y, kind }), label }));
    const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
    const settings = { ...plain.settings, ...change(plain.settings) };
    return { ...plain, points, lines, leadStart: points[0]?.id ?? null, settings };
  };
  const scene = newScene(nextId);
  const first = routeOf([
    [0.2, 0.7, 'stop', 'Start'], [0.35, 0.3, 'bend', ''], [0.5, 0.5, 'stop', 'Middle'], [0.6, 0.4, 'stop', 'End'],
  ], () => ({}));
  const second = routeOf([[0.1, 0.1, 'stop', 'West'], [0.9, 0.2, 'stop', 'East']], ({ line, lead }) => ({
    line: { ...line, shape: 'randomised', dash: 'dashed', colour: '#0072b2' }, lead: { ...lead, startsAtMs: 3000 },
  }));
  const clock = { ...scene.settings.clock, holdAtStartMs: 500, holdAtEndMs: 1000 };
  return { ...scene, routes: [first, second], settings: { ...scene.settings, clock } };
}

/** A frame drawn: the moment it shows, whether it was drawn playing, and its draw calls. */
interface Drawn {
  readonly atMs: number;
  readonly playing: boolean;
  readonly calls: readonly string[];
}

const surface = (): Surface => ({ context: new Recorder(), image: PICTURE });

/** Calls that put something on the canvas; the rest only set it up. */
const paints = (calls: readonly string[]) => calls.filter((call) => /^(?:stroke|fill|drawImage|clearRect)/.test(call));

/** One side: the frames it has drawn since they were last taken, its transport, its animation frames run by hand. */
interface Side {
  readonly take: () => Drawn[];
  readonly transport: Transport;
  readonly run: (timeMs: number) => void;
  readonly booked: () => number;
}

/** The editor's preview of a scene, in a box, nothing chosen: `over` is what its editing marks drew on each frame. */
async function previewOf(scene: Scene, box: Size): Promise<Side & { readonly over: string[][] }> {
  const map = { id: 'picture', name: 'map.png', type: 'image/png', bytes: png(BACKGROUND) } as const;
  const store = createStore({ project: { scene, images: [map] }, nextId: () => 'none' });
  const report = (error: unknown) => { throw error; };
  const frames = handMade();
  const inputs = createFrameInputs({ store });
  const transport = createTransport({ frames: frames.source, holder: store, inputs: inputs.inputs, report });
  const load = () => Promise.resolve({ source: PICTURE, close: () => undefined });
  const pictures = createPictures({ store, load, report });
  await vi.waitFor(() => { expect(pictures.held()).toBe(PICTURE); });
  const failed = (reports: unknown) => { expect(reports, 'every module draws').toEqual([]); };
  const drawer = createDrawer({ store, inputs, pictures, frames: frames.source, report, failed });
  let drawn: Drawn[] = [];
  const over: string[][] = [];
  const { paint } = recordingPaint({ width: 0, height: 0 }, (request) => {
    const whole = new Recorder();
    const reports = compose(whole, request);
    const plain = new Recorder();
    compose(plain, { ...request, overlays: [] });
    const calls = plain.take();
    const all = whole.take();
    expect(all.slice(0, calls.length), 'editing marks are drawn last, over the whole frame').toEqual(calls);
    over.push(paints(all.slice(calls.length)));
    drawn.push({ atMs: request.sceneMs, playing: store.playback().playing, calls });
    return reports;
  });
  inputs.resize(canvasSize(box, RATIO));
  drawer.attach({ paint, surface });
  const take = () => {
    const taken = drawn;
    drawn = [];
    return taken;
  };
  return { take, over, transport, run: (timeMs) => { frames.run(timeMs); }, booked: frames.booked };
}

/** The same scene on an exported page, its data written out and read back, in the same box. */
function pageOf(scene: Scene, box: Size): Side {
  const data = { shape: PAGE_SHAPE, scene, background: BACKGROUND, pictures: [], language: 'en' };
  const checked = checkPage(JSON.parse(JSON.stringify(data)));
  if (!checked.ok) throw new Error(checked.problems.join('; '));
  const recorder = new Recorder();
  const frames = handMade();
  const report = (problem: unknown) => { throw new Error(String(problem)); };
  const canvas = { width: 300, height: 150, style: { width: '', height: '' } };
  const screen = { canvas, context: recorder, surface, frames: frames.source, picture: PICTURE, report };
  const player = createPlayer(checked.page, screen);
  let drawn: Drawn[] = [];
  const keep = () => {
    const { atMs, playing } = player.playback.playback();
    drawn.push({ atMs, playing, calls: recorder.take() });
  };
  // The player listens first, so its frame is drawn before this hears of the change.
  player.playback.subscribe(keep);
  player.fit(box, RATIO);
  keep();
  const take = () => {
    const taken = drawn;
    drawn = [];
    return taken;
  };
  return { take, transport: player.transport, run: (timeMs) => { frames.run(timeMs); }, booked: frames.booked };
}

/** Both sides, each with its first, paused frame drawn and set aside. */
async function sides(scene: Scene, box: Size = BOX) {
  const preview = await previewOf(scene, box);
  const page = pageOf(scene, box);
  preview.run(0);
  preview.take();
  preview.over.length = 0;
  page.take();
  return { preview, page };
}

/** The scene's moments worth naming, from its own timing: each is where something begins, waits or is complete. */
function momentsOf(scene: Scene) {
  const [first] = scene.routes;
  if (first === undefined) throw new Error('the scene has two routes');
  const timeline = routeTimeline(first, BACKGROUND.height / BACKGROUND.width);
  const [leg] = timeline.lines;
  const middle = timeline.points.get(first.points[2]?.id ?? '');
  const last = timeline.lines.at(-1);
  if (leg === undefined || middle === undefined || last === undefined) throw new Error('the first route is walked');
  const content = contentEnd({ scene, seed: SEED, size: canvasSize(BOX, RATIO), image: BACKGROUND });
  const shown = (contentMs: number) => sceneTime(scene.settings.clock, content, contentMs);
  return {
    start: 0,
    midLeg: shown((leg.departMs + leg.arriveMs) / 2),
    waiting: shown((middle.arriveMs + middle.departMs) / 2),
    complete: shown(last.arriveMs),
  };
}

describe('the page’s frames are the playing preview’s', () => {
  test('at the start, along a leg, in a stop’s wait and where a route’s line is complete', async () => {
    const scene = sceneOf();
    const { preview, page } = await sides(scene);
    const seen: (readonly string[])[] = [];
    for (const [name, atMs] of Object.entries(momentsOf(scene))) {
      for (const { transport } of [preview, page]) {
        transport.pause();
        transport.seek(atMs);
        transport.play();
      }
      // The preview's booked frame draws the moment held before its transport moves on.
      preview.run(0);
      const theirs = preview.take().find((frame) => frame.playing && frame.atMs === atMs);
      const ours = page.take().find((frame) => frame.playing && frame.atMs === atMs);
      expect(theirs, name).toBeDefined();
      expect(ours, name).toEqual(theirs);
      seen.push(ours?.calls ?? []);
    }
    expect(new Set(seen.map((calls) => calls.join('\n'))).size, 'each moment has a frame of its own').toBe(4);
    for (const calls of seen) expect(calls.some((call) => call.startsWith('drawImage'))).toBe(true);
    expect(preview.over.flat(), 'no editing mark is drawn while it plays').toEqual([]);
  });

  test('through a whole playing: the same moments in the same order, to the end, where both stop', async () => {
    const { preview, page } = await sides(sceneOf());
    const length = page.transport.length();
    expect(preview.transport.length()).toBe(length);
    preview.transport.play();
    page.transport.play();
    for (let timeMs = 0; preview.booked() + page.booked() > 0 && timeMs < length + 1000; timeMs += 40) {
      preview.run(timeMs);
      page.run(timeMs);
    }
    const theirs = preview.take();
    const ours = page.take();
    expect(ours.map(({ atMs }) => atMs)).toEqual(theirs.map(({ atMs }) => atMs));
    ours.forEach((frame, i) => { expect(frame, `at ${String(frame.atMs)} ms`).toEqual(theirs[i]); });
    expect(ours.length).toBeGreaterThan(length / 40);
    expect(ours.at(-1)).toMatchObject({ atMs: length, playing: false });
    const last = preview.over.pop();
    expect(last?.length, 'the guide, over the frame it stopped on').toBeGreaterThan(0);
    expect(preview.over.flat(), 'no editing mark is drawn while it plays').toEqual([]);
  });

  test('in a narrow page only a route’s line differs, only by the preview’s least width (FINDING-272)', async () => {
    const scene = sceneOf();
    const box = { width: 320, height: 180 };
    const { preview, page } = await sides(scene, box);
    const { waiting } = momentsOf(scene);
    for (const { transport } of [preview, page]) transport.seek(waiting);
    preview.run(0);
    const [theirs] = preview.take();
    const [ours] = page.take();
    // A route's line is the stroke in its colour; no other stroke here has it. A width of 1 is a canvas's own, so the
    // recorder leaves it out.
    const lines = scene.routes.map(({ settings: { line } }) => ({
      starts: `stroke | @ 1 0 0 1 0 0 | strokeStyle=${line.colour}`,
      width: line.thickness * renderScale(canvasSize(box, RATIO), scene.settings.graphics.scale),
    }));
    let held = 0;
    const asThePage = theirs?.calls.map((call) => {
      const line = lines.find(({ starts }) => call.startsWith(`${starts} lineWidth=3 `));
      if (line === undefined) return call;
      held += 1;
      const width = Number(line.width.toFixed(3));
      return call.replace(' lineWidth=3', width === 1 ? '' : ` lineWidth=${String(width)}`);
    });
    expect(held, 'each route’s line, once').toBe(scene.routes.length);
    expect(ours?.calls).toEqual(asThePage);
    expect(ours?.calls).not.toEqual(theirs?.calls);
  });
});
