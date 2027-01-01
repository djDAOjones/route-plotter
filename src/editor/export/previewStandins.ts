// For tests only: the editor's preview of a store, without a browser. Its parts are the real ones
// (../shell/previewLogic.ts), wired as the page session wires them (../shell/session.ts) and the canvas's owner draws
// them (../shell/mountCanvas.ts); only the canvas, the decoded picture and the animation frames stand in. The app's own
// code never imports it.
import { expect, vi } from 'vitest';
import { Recorder } from '../../adapters/render/recorder';
import type { Size } from '../../core/geometry/transform';
import { compose } from '../../player/compose';
import { handMade } from '../../player/transport/standins';
import { createTransport, type Transport } from '../../player/transport/transport';
import type { Store } from '../store/store';
import { canvasSize, createDrawer, createFrameInputs, createPictures, recordingPaint } from '../shell/previewLogic';

/** A frame drawn: the moment it shows, whether it was drawn playing, and its draw calls. */
export interface Drawn {
  readonly atMs: number;
  readonly playing: boolean;
  readonly calls: readonly string[];
}

/** One side: the frames it has drawn since they were last taken, its transport, its animation frames run by hand. */
export interface Side {
  readonly take: () => Drawn[];
  readonly transport: Transport;
  readonly run: (timeMs: number) => void;
  readonly booked: () => number;
}

/** What the editor alone draws after each frame: every call of it, and those that put something on the canvas. */
export interface Preview extends Side {
  /** The canvas, at the size its last frame was drawn. */
  readonly canvas: Readonly<Size>;
  readonly marks: string[][];
  readonly over: string[][];
}

/** Calls that put something on the canvas; the rest only set it up. */
const paints = (calls: readonly string[]) => calls.filter((call) => /^(?:stroke|fill|drawImage|clearRect)/.test(call));

interface Shown {
  readonly store: Store;
  /** What the background decodes to; the mask's surface gives the same. */
  readonly picture: CanvasImageSource;
  /** In CSS pixels. */
  readonly box: Size;
  /** The device's pixel ratio, which the test has put in place: the drawer reads the browser's own for its least width. */
  readonly ratio: number;
}

/** The editor's preview of what `store` holds, in a box: a frame's `calls` are those of the scene, its marks apart. */
export async function previewOf({ store, picture, box, ratio }: Shown): Promise<Preview> {
  expect(globalThis.devicePixelRatio, 'the device’s pixel ratio, put in place by the test').toBe(ratio);
  const report = (error: unknown) => { throw error; };
  const frames = handMade();
  const inputs = createFrameInputs({ store });
  const transport = createTransport({ frames: frames.source, holder: store, inputs: inputs.inputs, report });
  const load = () => Promise.resolve({ source: picture, close: () => undefined });
  const pictures = createPictures({ store, load, report });
  await vi.waitFor(() => { expect(pictures.held()).toBe(picture); }, { interval: 1 });
  const failed = (reports: unknown) => { expect(reports, 'every module draws').toEqual([]); };
  const drawer = createDrawer({ store, inputs, pictures, frames: frames.source, report, failed });
  let drawn: Drawn[] = [];
  const marks: string[][] = [];
  const over: string[][] = [];
  const canvas = { width: 0, height: 0 };
  const { paint } = recordingPaint(canvas, (request) => {
    const whole = new Recorder();
    const reports = compose(whole, request);
    const plain = new Recorder();
    compose(plain, { ...request, overlays: [] });
    const calls = plain.take();
    const all = whole.take();
    const where = `the preview at ${String(request.sceneMs)} ms`;
    expect(all.slice(0, calls.length), `${where}: editing marks are drawn last, over the whole frame`).toEqual(calls);
    marks.push(all.slice(calls.length));
    over.push(paints(all.slice(calls.length)));
    drawn.push({ atMs: request.sceneMs, playing: store.playback().playing, calls });
    return reports;
  });
  inputs.resize(canvasSize(box, ratio));
  drawer.attach({ paint, surface: () => ({ context: new Recorder(), image: picture }) });
  const take = () => {
    const taken = drawn;
    drawn = [];
    return taken;
  };
  return { canvas, take, marks, over, transport, run: (timeMs) => { frames.run(timeMs); }, booked: frames.booked };
}
