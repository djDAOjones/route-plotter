// For tests only: what the real export job (exportJob.ts) needs to make a video without a browser. The app's own code
// never imports it.
import { vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { Recorder } from '../../adapters/render/recorder';
import type { Probe } from '../../adapters/video/codecs';
import type { EncoderInit, EncoderLike } from '../../adapters/video/encode';
import type { FrameSample } from '../../adapters/video/framePlan';
import type { ChunkLike, Muxer } from '../../adapters/video/mux';
import type { Size } from '../../core/geometry/transform';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Scene } from '../../core/model/scene';
import type { Catalogue } from '../../features/catalogue';
import type { FrameReport, Surface } from '../../player/compose';
import type { LoadPicture, Picture } from '../shell/previewLogic';
import { createStore, type Store } from '../store/store';
import { runExport, type ExportAnswer, type ExportParts, type ExportRequest } from './exportJob';

/** Ids that count up from 1 behind `prefix`, the same on every run. */
export function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A PNG's first 33 bytes: the signature, then the IHDR chunk declaring `width` by `height`; all `sizeOf` reads. */
export function png(width: number, height: number): Uint8Array {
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
export function quick(scene: Scene): Scene {
  const { settings } = scene;
  const clock = { ...settings.clock, holdAtEndMs: 0 };
  return { ...scene, settings: { ...settings, clock, export: { ...settings.export, frameRate: 10 } } };
}

/** One route up the middle of the picture, two stops with no pause: 2,000 ms on a picture twice as wide as high. */
export function upTheMiddle(images: Project['images'] = []): Project {
  const nextId = counter('up');
  const a = { ...newPoint(nextId, { x: 0.5, y: 0.9, kind: 'stop' }), pauseMs: 0 };
  const b = { ...newPoint(nextId, { x: 0.5, y: 0.1, kind: 'stop' }), pauseMs: 0 };
  const route = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  return { scene: quick({ ...newScene(nextId), routes: [route] }), images };
}

/** A background picture twice as wide as high. */
export const wide = { id: 'wide', type: 'image/png' as const, bytes: png(200, 100) };

/** A store holding `project`; the route up the middle of `wide` when none is given. */
export const storeOf = (project: Project = upTheMiddle([wide])): Store =>
  createStore({ project, nextId: counter('new') });

/** A decoded picture by shape, as the composer's tests make one: the recorder writes it as image(200x100). */
const drawable = (): CanvasImageSource => ({ width: 200, height: 100, close: () => undefined });

/** A picture a test makes, counting its closes. */
export function pictureOf() {
  const counts = { closed: 0 };
  const picture: Picture = { source: drawable(), close: () => (counts.closed += 1) };
  return { picture, counts };
}

/** The probe's answer for the format, size and rate it was asked about; an MP4's names are H.264's. */
const taken = (asked: { format: 'mp4' | 'webm'; width: number; height: number; frameRate: number }): Probe => ({
  ok: true, format: asked.format, mimeType: `video/${asked.format}`, label: 'a stand-in',
  muxCodec: asked.format === 'mp4' ? 'avc' : 'vp8',
  config: {
    codec: asked.format === 'mp4' ? 'avc1.640033' : 'vp8',
    width: asked.width, height: asked.height, framerate: asked.frameRate,
  },
});

/** A WebCodecs encoder stand-in: each frame encoded comes straight back out as a chunk, with the frame's own times. */
export class FakeEncoder implements EncoderLike<FakeFrame> {
  readonly encodeQueueSize = 0;
  readonly configure = vi.fn();
  readonly close = vi.fn();
  readonly flush = vi.fn(async () => {});
  readonly init: EncoderInit;
  constructor(init: EncoderInit) { this.init = init; }
  encode(frame: FakeFrame, options: { keyFrame: boolean }) {
    const type = options.keyFrame ? 'key' : 'delta';
    const { timestamp, duration } = frame;
    const out: ChunkLike = { type, timestamp, duration, byteLength: 1, copyTo: () => {} };
    this.init.output(out, undefined);
  }
  addEventListener() {}
  removeEventListener() {}
}
/** A frame, its times in microseconds, as a VideoFrame's are. */
interface FakeFrame { close(): void; readonly size: Size; readonly timestamp: number; readonly duration: number }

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

/**
 * The store, the parts, and all they saw. `drawn` holds each frame's drawing, taken when the loop reads it; `drawnFor`
 * the plan's sample each was drawn for; `samples` the times the muxer was given with each, in microseconds.
 */
export function harness({
  store = storeOf(), load, between, catalogue, takes = () => true, reason = 'refused',
}: Options = {}) {
  const recorder = new Recorder();
  const drawn: string[][] = [];
  const pictures: ReturnType<typeof pictureOf>[] = [];
  const canvases: TestCanvas[] = [];
  const encoders: FakeEncoder[] = [];
  const frameSizes: Size[] = [];
  const drawnFor: FrameSample[] = [];
  const samples: { readonly timestampUs: number; readonly durationUs: number | null }[] = [];
  const probes: { format: string; width: number; height: number; frameRate: number; signal?: AbortSignal }[] = [];
  const muxer = {
    add: vi.fn(({ timestamp, duration }: ChunkLike) => {
      samples.push({ timestampUs: timestamp, durationUs: duration });
      return Promise.resolve();
    }),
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
      makeFrame: (sample) => {
        drawnFor.push(sample);
        drawn.push(canvas.context.take());
        frameSizes.push(canvas.size);
        const { timestampUs: timestamp, durationUs: duration } = sample;
        return { close: () => {}, size: canvas.size, timestamp, duration };
      },
      loadMuxer,
      wait: () => { between?.(drawn.length - 1); return Promise.resolve(); },
    }),
    ...(catalogue === undefined ? {} : { catalogue }),
  };
  const reports: [number, readonly FrameReport[]][] = [];
  const run = (more: Partial<ExportRequest> = {}): Promise<ExportAnswer> =>
    runExport({ store, format: 'webm', onReports: (i, r) => reports.push([i, r]), ...more }, parts);
  return {
    store, run, drawn, drawnFor, samples, pictures, canvases, encoders, frameSizes, probes, muxer, loadMuxer, loads,
    reports,
  };
}
