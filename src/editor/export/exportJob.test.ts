// CORE-08 stage 2: the export job's claim (exportJob.ts, points 1 to 7), on a real store and the real composer drawing
// into the recorder, with a stand-in probe, picture, canvas, encoder and muxer. Each frame's drawing is taken from the
// recorder when the loop reads the frame, so a test compares videos frame by frame, as text.
import { describe, expect, it, vi } from 'vitest';
import { decodeHeader } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import { Recorder } from '../../adapters/render/recorder';
import { VIDEO_WORDS, type Probe } from '../../adapters/video/codecs';
import type { EncoderInit, EncoderLike } from '../../adapters/video/encode';
import type { ChunkLike, Muxer } from '../../adapters/video/mux';
import type { Size } from '../../core/geometry/transform';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Scene } from '../../core/model/scene';
import { CATALOGUE, type Catalogue } from '../../features/catalogue';
import type { FrameReport, Surface } from '../../player/compose';
import type { LoadPicture, Picture } from '../shell/previewLogic';
import { setSceneSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import {
  EXPORT_WORDS, ExportRefusal, runExport, smallerSizes, type ExportAnswer, type ExportParts, type ExportRequest,
  type Rounding,
} from './exportJob';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A PNG's first 33 bytes: the signature, then the IHDR chunk declaring `width` by `height`; all `sizeOf` reads. */
function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const data = new DataView(bytes.buffer);
  data.setUint32(8, 13);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  data.setUint32(16, width);
  data.setUint32(20, height);
  return bytes;
}

/** A scene at ten frames a second with no hold at the end, so a video is short. */
function quick(scene: Scene): Scene {
  const { settings } = scene;
  const clock = { ...settings.clock, holdAtEndMs: 0 };
  return { ...scene, settings: { ...settings, clock, export: { ...settings.export, frameRate: 10 } } };
}

/** One route up the middle of the picture, two stops with no pause: 2,000 ms on a picture twice as wide as high. */
function upTheMiddle(images: Project['images'] = []): Project {
  const nextId = counter('up');
  const a = { ...newPoint(nextId, { x: 0.5, y: 0.9, kind: 'stop' }), pauseMs: 0 };
  const b = { ...newPoint(nextId, { x: 0.5, y: 0.1, kind: 'stop' }), pauseMs: 0 };
  const route = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  return { scene: quick({ ...newScene(nextId), routes: [route] }), images };
}

/** Another project to open part-way: a bend, a stop elsewhere. */
function elsewhere(images: Project['images'] = []): Project {
  const nextId = counter('else');
  const a = { ...newPoint(nextId, { x: 0.2, y: 0.2, kind: 'stop' }), pauseMs: 0 };
  const b = { ...newPoint(nextId, { x: 0.8, y: 0.7, kind: 'stop' }), pauseMs: 0 };
  const route = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  return { scene: quick({ ...newScene(nextId), routes: [route] }), images };
}

const wide = { id: 'wide', type: 'image/png' as const, bytes: png(200, 100) };
const tall = { id: 'tall', type: 'image/png' as const, bytes: png(100, 300) };

const storeOf = (project: Project = upTheMiddle([wide])): Store => createStore({ project, nextId: counter('new') });

/** A decoded picture by shape, as the composer's tests make one: the recorder writes it as image(200x100). */
const drawable = (): CanvasImageSource => ({ width: 200, height: 100, close: () => undefined });

/** A picture a test makes, counting its closes. */
function pictureOf() {
  const counts = { closed: 0 };
  const picture: Picture = { source: drawable(), close: () => (counts.closed += 1) };
  return { picture, counts };
}

/** Work the test ends when it likes. */
function held<T>() {
  let end: (value: T) => void = () => {};
  const work = new Promise<T>((resolve) => { end = resolve; });
  return { work, end };
}

/** A few turns of the event loop, for anything not held to run. */
const turns = () => new Promise<void>((resolve) => { setTimeout(resolve, 5); });

/** The probe's answer for the format, size and rate it was asked about; an MP4's names are H.264's. */
const taken = (asked: { format: 'mp4' | 'webm'; width: number; height: number; frameRate: number }): Probe => ({
  ok: true, format: asked.format, mimeType: `video/${asked.format}`, label: 'a stand-in',
  muxCodec: asked.format === 'mp4' ? 'avc' : 'vp8',
  config: {
    codec: asked.format === 'mp4' ? 'avc1.640033' : 'vp8',
    width: asked.width, height: asked.height, framerate: asked.frameRate,
  },
});

/** A WebCodecs encoder stand-in: each frame encoded comes straight back out as a chunk. */
class FakeEncoder implements EncoderLike<FakeFrame> {
  readonly encodeQueueSize = 0;
  readonly configure = vi.fn();
  readonly close = vi.fn();
  readonly flush = vi.fn(async () => {});
  readonly init: EncoderInit;
  constructor(init: EncoderInit) { this.init = init; }
  encode(frame: FakeFrame, options: { keyFrame: boolean }) {
    const type = options.keyFrame ? 'key' : 'delta';
    const out: ChunkLike = { type, timestamp: 0, duration: 0, byteLength: 1, copyTo: () => {} };
    this.init.output(out, undefined);
    void frame;
  }
  addEventListener() {}
  removeEventListener() {}
}
interface FakeFrame { close(): void; readonly size: Size }

interface TestCanvas {
  context: Recorder;
  surface: (size: Size) => Surface;
  release: () => void;
  size: Size;
  released: number;
}

/** A surface for the composer's mask, in a recorder of its own. */
const blank = (): Surface => ({ context: new Recorder(), image: drawable() });

interface Options {
  readonly store?: Store;
  readonly load?: LoadPicture;
  /** Called in the loop's wait after each frame, with that frame's index. */
  readonly between?: (frameIndex: number) => void;
  readonly catalogue?: Catalogue;
  /** What the browser can encode; everything, when it is not said. */
  readonly takes?: (asked: { format: string; width: number; height: number; frameRate: number }) => boolean;
  /** What the probe says of a video the browser does not take. */
  readonly reason?: string;
}

/** The store, the parts, and all they saw; `drawn` holds each frame's drawing, taken when the loop reads it. */
function harness({
  store = storeOf(), load, between, catalogue, takes = () => true, reason = 'refused',
}: Options = {}) {
  const recorder = new Recorder();
  const drawn: string[][] = [];
  const pictures: ReturnType<typeof pictureOf>[] = [];
  const canvases: TestCanvas[] = [];
  const encoders: FakeEncoder[] = [];
  const frameSizes: Size[] = [];
  const probes: { format: string; width: number; height: number; frameRate: number; signal?: AbortSignal }[] = [];
  const muxer = {
    add: vi.fn(() => Promise.resolve()),
    finalize: vi.fn(() => Promise.resolve(new Uint8Array([7, 7]))),
    cancel: vi.fn(() => Promise.resolve()),
  } satisfies Muxer;
  const loadMuxer = vi.fn(() => Promise.resolve(muxer));
  const loads = vi.fn(load ?? (() => {
    const made = pictureOf();
    pictures.push(made);
    return Promise.resolve(made.picture);
  }));
  const parts: ExportParts<TestCanvas, FakeFrame> = {
    probe: (asked) => {
      probes.push(asked);
      return Promise.resolve(takes(asked) ? taken(asked) : { ok: false, format: asked.format, reason });
    },
    loadPicture: loads,
    makeCanvas: (size) => {
      const canvas: TestCanvas = {
        context: recorder, surface: blank, size, released: 0, release: () => { canvas.released += 1; },
      };
      canvases.push(canvas);
      return canvas;
    },
    encodeParts: (canvas) => ({
      makeEncoder: (init) => { const e = new FakeEncoder(init); encoders.push(e); return e; },
      makeFrame: () => {
        drawn.push(canvas.context.take());
        frameSizes.push(canvas.size);
        return { close: () => {}, size: canvas.size };
      },
      loadMuxer,
      wait: () => { between?.(drawn.length - 1); return Promise.resolve(); },
    }),
    ...(catalogue === undefined ? {} : { catalogue }),
  };
  const reports: [number, readonly FrameReport[]][] = [];
  const run = (more: Partial<ExportRequest> = {}): Promise<ExportAnswer> =>
    runExport({ store, format: 'webm', onReports: (i, r) => reports.push([i, r]), ...more }, parts);
  return { store, run, drawn, pictures, canvases, encoders, frameSizes, probes, muxer, loadMuxer, loads, reports };
}

/** The sizes Video size offers, one of each shape. */
const SHAPES = [[1920, 1080], [1080, 1080], [1080, 1920]] as const;

/** Whether a frame's first mark after its clear is the white laid behind it (point 5). */
const onWhite = (frame: readonly string[], whole = 'fillRect 0 0 1920 1080'): boolean => {
  const marks = frame.filter((line) => line.includes(' | @ '));
  return marks[0]?.startsWith(whole.replace('fillRect', 'clearRect')) === true
    && marks[1] === `${whole} | @ 1 0 0 1 0 0 | fillStyle=#ffffff`;
};

const errorOf = (answer: ExportAnswer): string =>
  answer.kind === 'failed' && answer.error instanceof Error ? answer.error.message : `not failed: ${answer.kind}`;

describe('the export job (CORE-08 stage 2)', () => {
  it('1. DEF-58: an edit, an Undo and an Open between frames change nothing drawn', async () => {
    const plain = harness();
    expect(await plain.run()).toMatchObject({ kind: 'done', frames: 20 });

    const store = storeOf();
    const edited = harness({
      store,
      between: (frameIndex) => {
        if (frameIndex === 2) store.dispatch(setSceneSetting('graphics', 'scale', 3));
        if (frameIndex === 4) store.dispatch(setSceneSetting('clock', 'holdAtStartMs', 5000));
        if (frameIndex === 6) store.undo();
        if (frameIndex === 9) store.open(elsewhere([tall]));
      },
    });
    expect(await edited.run()).toMatchObject({ kind: 'done', frames: 20 });
    expect(store.getState().project.images).toEqual([tall]); // the edits did happen
    expect(edited.drawn).toHaveLength(20);
    expect(edited.drawn).toEqual(plain.drawn);
  });

  // v3's exportSizeDuringExport.test.js: the size chosen during an export, with the picture in and the routes alone.
  it.each([true, false])('1. DEF-53: a change between frames is the next video’s; Show image %s', async (showImage) => {
    const begun = () => {
      const { scene, images } = upTheMiddle([wide]);
      const routes = scene.routes.map((route) => ({
        ...route, points: route.points.map((point) => ({ ...point, label: 'Harbour' })),
      }));
      const store = storeOf({ scene: { ...scene, routes }, images });
      store.dispatch(setSceneSetting('background', 'showImage', showImage));
      return store;
    };
    const plain = harness({ store: begun() });
    expect(await plain.run()).toMatchObject({ kind: 'done', frames: 20 });
    const store = begun();
    const edited = harness({
      store,
      between: (frameIndex) => {
        if (frameIndex === 2) {
          store.dispatch(setSceneSetting('export', 'width', 1080));
          store.dispatch(setSceneSetting('export', 'height', 1920));
        }
        if (frameIndex === 4) store.dispatch(setSceneSetting('background', 'showImage', !showImage));
        if (frameIndex === 6) store.dispatch(setSceneSetting('export', 'textLabels', false));
      },
    });
    expect(await edited.run()).toMatchObject({ kind: 'done', frames: 20 });
    expect(edited.drawn).toEqual(plain.drawn);
    expect(edited.frameSizes).toEqual(Array(20).fill({ width: 1920, height: 1080 }));
    const next = harness({ store });
    expect(await next.run()).toMatchObject({ kind: 'done' });
    const pictured = (frames: string[][]) =>
      frames.some((frame) => frame.some((line) => line.startsWith('drawImage image(')));
    expect([pictured(edited.drawn), pictured(next.drawn)]).toEqual([showImage, !showImage]);
    const labelled = (frames: readonly string[][]) =>
      frames.some((frame) => frame.some((line) => line.includes('Harbour')));
    // Labels are changed after frame 6: they are still drawn to the end of this video, and in none of the next.
    expect([labelled(edited.drawn.slice(-1)), labelled(next.drawn)]).toEqual([true, false]);
    expect(next.frameSizes[0]).toEqual({ width: 1080, height: 1920 });
  });

  it('2. DEF-99.1: a stop selected in the store draws exactly what nothing selected draws (no ring)', async () => {
    const plain = harness();
    await plain.run();
    const store = storeOf();
    const route = store.getState().project.scene.routes[0];
    store.select({ route: route?.id ?? null, points: [route?.points[1]?.id ?? ''] });
    expect(store.getState().selection.points).toHaveLength(1);
    const selected = harness({ store });
    expect(await selected.run()).toMatchObject({ kind: 'done' });
    expect(selected.drawn).toEqual(plain.drawn);
  });

  it('3. REL-725.2: a slow picture holds frame 0 until it is loaded, and frame 0 draws it', async () => {
    const slow = held<Picture | null>();
    const made = pictureOf();
    const job = harness({ load: () => slow.work });
    const answer = job.run();
    await turns();
    expect(job.loads).toHaveBeenCalledOnce();
    expect(job.canvases).toHaveLength(0);
    expect(job.loadMuxer).not.toHaveBeenCalled();
    expect(job.encoders).toHaveLength(0);
    expect(job.drawn).toHaveLength(0);
    slow.end(made.picture);
    expect(await answer).toMatchObject({ kind: 'done' });
    expect(job.drawn[0]?.some((line) => line.startsWith('drawImage image(200x100)'))).toBe(true);
    expect(job.drawn.every((frame) => frame.some((line) => line.startsWith('drawImage image(200x100)')))).toBe(true);
    expect(made.counts.closed).toBe(1);
  });

  it('3. REL-725.2: two exports right after an Open draw the same frames, the picture in each', async () => {
    const store = storeOf(elsewhere());
    store.open(upTheMiddle([wide]));
    const later = (ms: number): LoadPicture => () =>
      new Promise((resolve) => { setTimeout(() => { resolve(pictureOf().picture); }, ms); });
    const first = harness({ store, load: later(15) });
    const second = harness({ store, load: later(1) });
    const [a, b] = await Promise.all([first.run(), second.run()]);
    expect([a.kind, b.kind]).toEqual(['done', 'done']);
    expect(first.drawn).toHaveLength(20);
    expect(first.drawn).toEqual(second.drawn);
    expect(first.drawn[0]?.some((line) => line.startsWith('drawImage image(200x100)'))).toBe(true);
  });

  it('4. a picture that cannot be loaded answers failed in words; no canvas, encoder or muxer is made', async () => {
    // Nielsen 9: the words say what happened and what to do (CORE-08 stage 3).
    expect(EXPORT_WORDS.pictureFailed).toBe(
      'The background picture could not be decoded, so the video was not started. Open the project again and export ' +
        'once more.',
    );
    const ways: LoadPicture[] = [
      () => Promise.resolve(null),
      () => Promise.reject(new Error('undecodable')),
      () => { throw new Error('undecodable'); },
    ];
    for (const load of ways) {
      const job = harness({ load });
      const answer = await job.run();
      expect(errorOf(answer)).toBe(EXPORT_WORDS.pictureFailed);
      expect(answer.kind === 'failed' && answer.error instanceof ExportRefusal).toBe(true);
      expect(job.canvases).toHaveLength(0);
      expect(job.loadMuxer).not.toHaveBeenCalled();
      expect(job.encoders).toHaveLength(0);
      expect(job.drawn).toHaveLength(0);
    }
  });

  it('4. Cancel while the picture loads answers cancelled at once; a picture arriving later is closed', async () => {
    const slow = held<Picture | null>();
    const made = pictureOf();
    const job = harness({ load: () => slow.work });
    const stop = new AbortController();
    const answer = job.run({ signal: stop.signal });
    await turns();
    expect(job.loads).toHaveBeenCalledOnce();
    stop.abort();
    expect(await answer).toEqual({ kind: 'cancelled' });
    expect(job.canvases).toHaveLength(0);
    expect(made.counts.closed).toBe(0);
    slow.end(made.picture);
    await turns();
    expect(made.counts.closed).toBe(1);
  });

  it('4. Cancel in any turn before the frames: nothing more is probed, told, loaded or made after it', async () => {
    const early = harness();
    const stopped = new AbortController();
    stopped.abort();
    expect(await early.run({ signal: stopped.signal })).toEqual({ kind: 'cancelled' });
    expect([early.probes.length, early.loads.mock.calls.length, early.canvases.length]).toEqual([0, 0, 0]);
    let finished = false;
    for (let at = 0; !finished; at += 1) {
      const store = storeOf();
      store.dispatch(setSceneSetting('export', 'width', 1921));
      const seen: string[] = [];
      const job = harness({ store });
      const stop = new AbortController();
      const answer = job.run({ signal: stop.signal, onRounded: () => { seen.push('rounded'); } });
      const note = () => {
        const counts = [job.probes.length, job.loads.mock.calls.length, job.canvases.length, job.encoders.length];
        return counts.join(' ');
      };
      for (let turn = 0; turn < at; turn += 1) await Promise.resolve();
      const before = [note(), seen.length];
      finished = job.encoders.length > 0;
      stop.abort();
      const ended = await answer;
      await turns();
      if (finished) break;
      expect(ended, `Cancel after ${String(at)} turns`).toEqual({ kind: 'cancelled' });
      expect([note(), seen.length], `Cancel after ${String(at)} turns`).toEqual(before);
      expect(job.pictures.every((made) => made.counts.closed === 1), `after ${String(at)} turns`).toBe(true);
    }
  });

  it('4b. Cancel in any turn before the job has let go: it answers cancelled, never a video', async () => {
    // The canvas is let go in the job's last step, the turn it returns; a Cancel after that rightly finds a video.
    let settled = false;
    for (let at = 0; !settled; at += 1) {
      const job = harness();
      const stop = new AbortController();
      const answer = job.run({ signal: stop.signal });
      for (let turn = 0; turn < at; turn += 1) await Promise.resolve();
      settled = job.canvases.some((made) => made.released > 0);
      stop.abort();
      const ended = await answer;
      if (settled) { expect(ended).toMatchObject({ kind: 'done' }); break; }
      expect(ended, `Cancel after ${String(at)} turns`).toEqual({ kind: 'cancelled' });
    }
  });

  it('7. CORE-08 stage 3: Cancel as the loop cancels its muxer after an encoder error keeps the failure', async () => {
    const broke = new DOMException('the encoder broke');
    const cleaning = held<undefined>();
    const stop = new AbortController();
    let encoders: FakeEncoder[] = [];
    const job = harness({ between: (i) => { if (i === 3) encoders[0]?.init.error(broke); } });
    encoders = job.encoders;
    job.muxer.cancel.mockImplementation(() => cleaning.work);
    const answer = job.run({ signal: stop.signal });
    await turns();
    expect(job.muxer.cancel).toHaveBeenCalledOnce();
    stop.abort();
    cleaning.end(undefined);
    expect(await answer).toEqual({ kind: 'failed', error: broke });
    expect(job.canvases.map((c) => c.released)).toEqual([1]);
  });

  it('7. CORE-08 stage 3: the probe is handed the job’s signal, so it can stop trying settings', async () => {
    const stop = new AbortController();
    const job = harness();
    await job.run({ signal: stop.signal });
    expect(job.probes.map((asked) => asked.signal)).toEqual([stop.signal]);
  });

  it.each(SHAPES)('5. INTAKE.17: at %d by %d, Show image off keeps every place', async (width, height) => {
    const sized = () => {
      const store = storeOf();
      store.dispatch(setSceneSetting('export', 'width', width));
      store.dispatch(setSceneSetting('export', 'height', height));
      return store;
    };
    const whole = `fillRect 0 0 ${String(width)} ${String(height)}`;
    const shown = harness({ store: sized() });
    await shown.run();
    const store = sized();
    store.dispatch(setSceneSetting('background', 'showImage', false));
    const hidden = harness({ store });
    expect(await hidden.run()).toMatchObject({ kind: 'done' });
    const picture = (line: string) => line.startsWith('drawImage image(200x100)');
    const fills = (frame: readonly string[]) => frame.filter((line) => line.startsWith(whole)).length;
    // The white behind every frame (point 5) is one fill; the background's margin, a second, is its own drawing.
    expect([...shown.drawn, ...hidden.drawn].every((frame) => onWhite(frame, whole))).toBe(true);
    expect(shown.drawn.every((frame) => frame.some(picture) && fills(frame) === 2)).toBe(true);
    expect(hidden.drawn.some((frame) => frame.some(picture) || fills(frame) !== 1)).toBe(false);
    /** A frame less the background module's drawing: its white margin (saved, unmoved, restored) and the picture. */
    const withoutBackground = (frame: readonly string[]) => {
      const margin = frame.map((line) => line.startsWith(whole)).lastIndexOf(true);
      expect(frame.slice(margin - 2, margin + 2).map((line) => line.split(' ')[0])).toEqual(
        ['save', 'resetTransform', 'fillRect', 'restore'],
      );
      return frame.filter((line, i) => (i < margin - 2 || i > margin + 1) && !picture(line));
    };
    expect(hidden.drawn).toEqual(shown.drawn.map(withoutBackground));
  });

  it('5. a frame no picture covers is white behind what is drawn, never the black a video gives clear pixels', async () => {
    const bare = harness({ store: storeOf(upTheMiddle()) });
    expect(await bare.run()).toMatchObject({ kind: 'done', frames: bare.drawn.length });
    expect(bare.drawn.length).toBeGreaterThan(0);
    const store = storeOf();
    store.dispatch(setSceneSetting('background', 'showImage', false));
    const hidden = harness({ store });
    expect(await hidden.run()).toMatchObject({ kind: 'done', frames: 20 });
    expect(hidden.drawn).toHaveLength(20);
    for (const { drawn } of [bare, hidden]) expect(drawn.every((frame) => onWhite(frame))).toBe(true);
    expect(bare.canvases[0]?.context.state()).toMatchObject({ depth: 0, styles: {} }); // nothing left for the next frame
  });

  it('6. an odd size is rounded down to even: canvas, probe and frames are 1920 by 1080, and it is said', async () => {
    const store = storeOf();
    store.dispatch(setSceneSetting('export', 'width', 1921));
    store.dispatch(setSceneSetting('export', 'height', 1081));
    const job = harness({ store });
    const told: Rounding[] = [];
    const answer = await job.run({ onRounded: (rounding) => told.push(rounding) });
    const even = { width: 1920, height: 1080 };
    const odd = { width: 1921, height: 1081 };
    const rounded = { from: odd, to: even, words: EXPORT_WORDS.rounded(odd, even) };
    expect(rounded.words).toBe(
      'The video is 1920 by 1080: 1921 by 1081 rounded down to even sides, which the encoder needs.',
    );
    expect(answer).toMatchObject({ kind: 'done', size: even, rounded });
    expect(told).toEqual([rounded]);
    expect(job.canvases.map((c) => c.size)).toEqual([even]);
    expect(job.probes).toEqual([{ format: 'webm', ...even, frameRate: 10 }]);
    expect(job.frameSizes.every((size) => size.width === 1920 && size.height === 1080)).toBe(true);
    expect(job.drawn.every((frame) => frame.some((line) => line.startsWith('clearRect 0 0 1920 1080')))).toBe(true);

    const plain = harness();
    expect(await plain.run({ onRounded: (rounding) => told.push(rounding) })).toMatchObject({ rounded: null });
    expect(told).toHaveLength(1);
  });

  it('7. Cancel part-way, an encoder error or a throw lets all go: picture closed once, canvas released', async () => {
    const stop = new AbortController();
    const cancelled = harness({ between: (i) => { if (i === 3) stop.abort(); } });
    expect(await cancelled.run({ signal: stop.signal })).toEqual({ kind: 'cancelled' });

    const broke = new DOMException('the encoder broke');
    let encoders: FakeEncoder[] = [];
    const errored = harness({ between: (i) => { if (i === 3) encoders[0]?.init.error(broke); } });
    encoders = errored.encoders;
    expect(await errored.run()).toEqual({ kind: 'failed', error: broke });

    for (const job of [cancelled, errored]) {
      expect(job.drawn).toHaveLength(4);
      expect(job.pictures.map((p) => p.counts.closed)).toEqual([1]);
      expect(job.canvases.map((c) => c.released)).toEqual([1]);
      expect(job.encoders[0]?.close).toHaveBeenCalled();
      expect(job.muxer.cancel).toHaveBeenCalledOnce();
      expect(job.muxer.finalize).not.toHaveBeenCalled();
    }

    const thrown = new Error('a report could not be told');
    const throwing = harness();
    const answer = await throwing.run({ onReports: () => undefined, onProgress: (p) => { if (p > 20) throw thrown; } });
    expect(answer).toEqual({ kind: 'failed', error: thrown });
    expect(throwing.pictures.map((p) => p.counts.closed)).toEqual([1]);
    expect(throwing.canvases.map((c) => c.released)).toEqual([1]);

    const done = harness();
    expect(await done.run()).toMatchObject({ kind: 'done' });
    expect(done.pictures.map((p) => p.counts.closed)).toEqual([1]);
    expect(done.canvases.map((c) => c.released)).toEqual([1]);
  });

  it('8. a module’s failure report is passed on with its frame, and the video goes on', async () => {
    const [line, ...rest] = CATALOGUE.route;
    if (line === undefined) throw new Error('no route module');
    const broken: Catalogue = {
      route: [{ ...line, evaluate: () => { throw new Error('the line broke'); } }, ...rest],
      scene: CATALOGUE.scene,
    };
    const job = harness({ catalogue: broken });
    expect(await job.run()).toMatchObject({ kind: 'done', frames: 20 });
    expect(job.reports.map(([frameIndex]) => frameIndex)).toEqual([...Array(20).keys()]);
    const routeId = job.store.getState().project.scene.routes[0]?.id;
    for (const [, reports] of job.reports) {
      expect(reports).toEqual([{ routeId, featureId: line.id, reason: 'the line broke' }]);
    }

    const sound = harness();
    await sound.run();
    expect(sound.reports).toEqual([]);
  });

  it('9. a scene with nothing to play is refused in words, before anything is probed, loaded or made', async () => {
    const nextId = counter('empty');
    const job = harness({ store: storeOf({ scene: quick(newScene(nextId)), images: [wide] }) });
    const answer = await job.run();
    expect(errorOf(answer)).toBe(EXPORT_WORDS.nothingToPlay);
    expect(job.probes).toHaveLength(0);
    expect(job.loads).not.toHaveBeenCalled();
    expect(job.canvases).toHaveLength(0);
    expect(job.encoders).toHaveLength(0);
  });
});

describe('the size offered in place of an MP4 refused (CORE-08 stage 4, point 9)', () => {
  const storeAt = (width: number, height: number): Store => {
    const store = storeOf();
    store.dispatch(setSceneSetting('export', 'width', width));
    store.dispatch(setSceneSetting('export', 'height', height));
    return store;
  };
  const offersOf = (answer: ExportAnswer) =>
    (answer.kind === 'failed' && answer.error instanceof ExportRefusal ? answer.error.offers : null)
      ?.map(({ format, size }) => `${format} ${String(size.width)}x${String(size.height)}`);
  /** A browser that takes H.264 to 9,437,184 pixels a frame (level 5.1) and any WebM. */
  const level51 = ({ format, width, height }: { format: string; width: number; height: number }) =>
    format === 'webm' || width * height <= 9_437_184;

  it('sizes keep the shape within two pixels, are even, smaller than asked, and largest first', () => {
    expect(smallerSizes({ width: 7680, height: 4320 })).toEqual([
      { width: 4000, height: 2250 }, { width: 3840, height: 2160 }, { width: 2560, height: 1440 },
      { width: 1920, height: 1080 }, { width: 1280, height: 720 },
    ]);
    expect(smallerSizes({ width: 1920, height: 1080 })).toEqual([{ width: 1280, height: 720 }]);
    expect(smallerSizes({ width: 1280, height: 720 })).toEqual([]);
    // Each scales by a float that falls a hair short of a whole side: 4000 by 2250, not 3998, and 1920, not 1918.
    expect(smallerSizes({ width: 4224, height: 2376 })[0]).toEqual({ width: 4000, height: 2250 });
    expect(smallerSizes({ width: 3520, height: 1980 })[1]).toEqual({ width: 1920, height: 1080 });
    for (const [width, height] of [[7680, 300], [500, 4320], [4320, 4320], [5000, 3334]] as const) {
      expect(smallerSizes({ width, height })).not.toEqual([]);
      for (const size of smallerSizes({ width, height })) {
        expect([size.width % 2, size.height % 2]).toEqual([0, 0]);
        expect(size.width * size.height).toBeLessThan(width * height);
        expect(Math.min(Math.abs(size.height - (size.width * height) / width),
          Math.abs(size.width - (size.height * width) / height))).toBeLessThanOrEqual(2);
      }
    }
  });

  it('are the largest smaller MP4 the browser takes, then a WebM at the full size; nothing is made', async () => {
    const job = harness({ store: storeAt(7680, 4320), takes: level51 });
    const answer = await job.run({ format: 'mp4' });
    expect(offersOf(answer)).toEqual(['mp4 4000x2250', 'webm 7680x4320']);
    expect(errorOf(answer)).toBe('refused');
    expect(job.probes.map(({ format, width, frameRate }) => [format, width, frameRate])).toEqual([
      ['mp4', 7680, 10], ['mp4', 4000, 10], ['webm', 7680, 10],
    ]);
    expect([job.loads.mock.calls.length, job.canvases.length, job.encoders.length]).toEqual([0, 0, 0]);
  });

  it('step down while the browser refuses, and hold only what it takes', async () => {
    const small = harness({
      store: storeAt(7680, 4320), takes: ({ format, width }) => format === 'mp4' && width <= 1920,
    });
    const onlySmaller = await small.run({ format: 'mp4' });
    expect([offersOf(onlySmaller), errorOf(onlySmaller)]).toEqual([['mp4 1920x1080'], EXPORT_WORDS.onlySmaller]);
    const fullHd = harness({ takes: ({ format, width }) => format === 'webm' || width <= 1280 });
    expect(offersOf(await fullHd.run({ format: 'mp4' }))).toEqual(['mp4 1280x720', 'webm 1920x1080']);
    const noH264 = harness({ takes: ({ format }) => format === 'webm' });
    const onlyWebm = await noH264.run({ format: 'mp4' });
    expect([offersOf(onlyWebm), errorOf(onlyWebm)]).toEqual([['webm 1920x1080'], EXPORT_WORDS.onlyWebm]);
    const none = harness({ store: storeAt(7680, 4320), takes: () => false });
    const neither = await none.run({ format: 'mp4' });
    expect([offersOf(neither), errorOf(neither)]).toEqual([[], EXPORT_WORDS.neither]);
    const { noWebCodecs } = VIDEO_WORDS;
    const old = await harness({ takes: () => false, reason: noWebCodecs }).run({ format: 'mp4' });
    expect([offersOf(old), errorOf(old)]).toEqual([[], noWebCodecs]);
    const webmRefused = harness({ takes: () => false });
    expect(offersOf(await webmRefused.run({ format: 'webm' }))).toEqual([]);
    expect(webmRefused.probes).toHaveLength(1);
  });

  it('an offer refused in its turn is answered with a WebM at the scene’s size, not the offer’s', async () => {
    const store = storeAt(7679, 4320);
    const offer = {
      format: 'mp4' as const, size: { width: 4000, height: 2250 }, insteadOf: { width: 7679, height: 4320 },
    };
    const again = harness({ store, takes: ({ format }) => format === 'webm' });
    expect(offersOf(await again.run({ format: 'mp4', offer }))).toEqual(['webm 7678x4320']);
  });

  it('Cancel in any turn of its probes ends it as cancelled, and nothing more is probed', async () => {
    const takes = ({ format }: { format: string }) => format === 'webm';
    let finished = false;
    for (let at = 0; !finished; at += 1) {
      const job = harness({ store: storeAt(7680, 4320), takes });
      const stop = new AbortController();
      let settled = false;
      const answer = job.run({ format: 'mp4', signal: stop.signal }).finally(() => { settled = true; });
      for (let turn = 0; turn < at; turn += 1) await Promise.resolve();
      finished = settled;
      const probed = job.probes.length;
      stop.abort();
      const ended = await answer;
      if (finished) { expect(ended.kind).toBe('failed'); break; }
      // The answer may already be given and not yet read: then it stands.
      if (ended.kind === 'cancelled') expect(job.probes, `Cancel after ${String(at)} turns`).toHaveLength(probed);
      else expect(probed, `Cancel after ${String(at)} turns`).toBe(7);
    }
  });

  it('taken, is made at its size, the scene’s unchanged; refused in words once the scene’s has changed', async () => {
    const store = storeAt(7680, 4320);
    const refused = await harness({ store, takes: level51 }).run({ format: 'mp4' });
    const error = refused.kind === 'failed' ? refused.error : null;
    const offer = error instanceof ExportRefusal ? error.offers[0] : undefined;
    if (offer === undefined) throw new Error('nothing was offered');
    const accepted = harness({ store, takes: level51 });
    expect(await accepted.run({ format: offer.format, offer })).toMatchObject({
      kind: 'done', size: { width: 4000, height: 2250 }, rounded: null,
    });
    expect(accepted.canvases.map(({ size }) => size)).toEqual([{ width: 4000, height: 2250 }]);
    expect(store.getState().project.scene.settings.export).toMatchObject({ width: 7680, height: 4320 });

    store.dispatch(setSceneSetting('export', 'height', 4000));
    const stale = harness({ store, takes: level51 });
    expect(errorOf(await stale.run({ format: offer.format, offer }))).toBe(EXPORT_WORDS.sizeChanged);
    expect(stale.probes).toHaveLength(0);
  });
});

describe('the routes alone, in each shape (CORE-08 stage 4)', () => {
  it.each(SHAPES)('at %d by %d: white, with no picture and no label', async (width, height) => {
    const { scene, images } = upTheMiddle([wide]);
    const routes = scene.routes.map((route) => ({
      ...route, points: route.points.map((point) => ({ ...point, label: 'Harbour' })),
    }));
    const store = storeOf({ scene: { ...scene, routes }, images });
    store.dispatch(setSceneSetting('export', 'width', width));
    store.dispatch(setSceneSetting('export', 'height', height));
    const says = (frames: string[][], word: string) =>
      frames.some((frame) => frame.some((line) => line.includes(word)));
    const all = harness({ store });
    await all.run();
    expect([says(all.drawn, 'Harbour'), says(all.drawn, 'drawImage image(200x100)')]).toEqual([true, true]);
    store.dispatch(setSceneSetting('background', 'showImage', false));
    store.dispatch(setSceneSetting('export', 'textLabels', false));
    const alone = harness({ store });
    expect(await alone.run()).toMatchObject({ kind: 'done', frames: all.drawn.length, size: { width, height } });
    expect([says(alone.drawn, 'Harbour'), says(alone.drawn, 'drawImage image(200x100)')]).toEqual([false, false]);
    expect(says(alone.drawn, 'stroke')).toBe(true);
    const behind = `fillRect 0 0 ${String(width)} ${String(height)}`;
    expect(alone.drawn.every((frame) => frame.filter((line) => line.startsWith(behind)).length === 1)).toBe(true);
  });
});

describe('a project saved and opened again (CORE-08 stage 6)', () => {
  // Through the file itself, saveProject's bytes given to openProject: what either loses shows in the video.
  it('exports the same frames as before the save: its route, label, picture and size', async () => {
    const { scene, images } = upTheMiddle([wide]);
    const routes = scene.routes.map((route) => ({
      ...route,
      points: route.points.map((point) => (point.id === route.leadStart ? { ...point, label: 'Harbour' } : point)),
    }));
    // Neither side is the default's, 1920 by 1080, so a size lost on the way cannot come back by chance.
    const size = { width: 1080, height: 1920 };
    const settings = { ...scene.settings, export: { ...scene.settings.export, ...size } };
    const project: Project = { scene: { ...scene, settings, routes }, images };

    const before = harness({ store: storeOf(project) });
    expect(await before.run()).toMatchObject({ kind: 'done', frames: 20, size });
    expect(before.drawn.some((frame) => frame.some((line) => line.includes('Harbour')))).toBe(true);

    const saved = await saveProject(project, decodeHeader);
    if (!saved.ok) throw new Error(saved.refusal.message);
    const opened = await openProject(saved.bytes, decodeHeader);
    if (!opened.ok) throw new Error(opened.refusal.message);
    const after = harness({ store: storeOf(opened.project) });
    const answer = await after.run();

    // The count first and the sizes next, each in its own words, so a failure names what the file lost.
    expect(after.drawn.length, 'the opened project exports as many frames as before the save').toBe(20);
    expect(after.frameSizes, 'every frame of the opened project is the size chosen before the save')
      .toEqual(Array(20).fill(size));
    expect(after.drawn, 'the opened project draws each frame as before the save').toEqual(before.drawn);
    expect(answer).toMatchObject({ kind: 'done', frames: 20, size });

    // The loader's stand-in makes the same picture of any bytes, so the bytes it was given are compared as well.
    const given = after.loads.mock.calls.map(([bytes, type]) => ({ type, bytes: [...bytes] }));
    expect(given, 'the loader is given the picture’s own bytes').toEqual([{ type: wide.type, bytes: [...wide.bytes] }]);
    const pictured = after.drawn.filter((frame) => frame.some((line) => line.startsWith('drawImage image(200x100)')));
    expect(pictured, 'every frame draws the picture').toHaveLength(20);
  });
});
