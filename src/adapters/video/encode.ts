// CORE-08 stage 1: the WebCodecs loop, ported from v3's _exportWebCodecs (v3/src/services/VideoExporter.js:554). For
// each frame of the plan it has the caller draw that moment, encodes the drawing with the plan's timestamp and hands the
// encoded frame to the muxer; then it flushes, finalizes and answers with the file's bytes. It holds the next frame
// while the encoder has more than QUEUE_LIMIT waiting, ends at once on Cancel, and on any ending but success closes the
// encoder and cancels the muxer, keeping the first error. The encoder, the frames, the muxer and the wait between frames
// are handed in, so Node tests the loop; browserParts gives the browser's own. v3 waited on a zero-length timer after
// every frame (:711), which a browser slows to a second or more in a hidden tab: here the wait is handed in, and the
// browser's is scheduler.yield where there is one. The loop's waits on WebCodecs and the muxer (the queue, the flush, the
// last frames into the muxer) also end on Cancel or on the first error reported, since WebCodecs promises no `dequeue`
// after an error. Nothing here reads the page or a clock.
import type { Probe, VideoFormat } from './codecs';
import type { FramePlan, FrameSample } from './framePlan';
import { mediabunnyMuxer } from './mux';
import type { ChunkLike, LoadMuxer } from './mux';

/** v3's VIDEO_EXPORT.ENCODER_QUEUE_LIMIT (v3/src/config/constants.js:35). */
export const QUEUE_LIMIT = 5;
/** v3's VIDEO_EXPORT.KEYFRAME_INTERVAL (v3/src/config/constants.js:34). */
const KEYFRAME_INTERVAL = 60;

export interface EncoderInit {
  output: (chunk: ChunkLike, meta?: EncodedVideoChunkMetadata) => void;
  error: (error: DOMException) => void;
}

/** A drawn frame, closed once encoded. */
export interface FrameLike {
  close(): void;
}

/** The part of WebCodecs' `VideoEncoder` the loop uses, for frames of type F. */
export interface EncoderLike<F extends FrameLike = FrameLike> {
  readonly encodeQueueSize: number;
  configure(config: VideoEncoderConfig): void;
  encode(frame: F, options: { keyFrame: boolean }): void;
  flush(): Promise<void>;
  close(): void;
  addEventListener(type: 'dequeue', listener: () => void, options?: { once: true }): void;
  removeEventListener(type: 'dequeue', listener: () => void): void;
}

export interface EncodeParts<F extends FrameLike = FrameLike> {
  readonly makeEncoder: (init: EncoderInit) => EncoderLike<F>;
  /** The frame just drawn, stamped with the sample's time. */
  readonly makeFrame: (sample: FrameSample) => F;
  readonly loadMuxer: LoadMuxer;
  /** Lets the page breathe between frames. */
  readonly wait: () => Promise<void>;
}

export interface EncodeRequest {
  /** The format asked for; a probe made for another is refused (v3's format lock). */
  readonly format: VideoFormat;
  readonly plan: FramePlan;
  readonly probe: Probe;
  /** Draws the scene at the sample's moment, where makeFrame reads it. */
  readonly draw: (sample: FrameSample) => void | Promise<void>;
  readonly onProgress?: (percent: number) => void;
  readonly signal?: AbortSignal;
}

export type Encoded =
  | { readonly kind: 'done'; readonly bytes: Uint8Array; readonly mimeType: string; readonly frames: number }
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'failed'; readonly error: unknown };

class Cancelled extends Error {}

/** Renders, encodes and muxes every frame of `request.plan`. Never rejects: every ending is an answer. */
export async function encodeVideo<F extends FrameLike>(request: EncodeRequest, parts: EncodeParts<F>): Promise<Encoded> {
  const { format, plan, probe, draw, onProgress, signal } = request;
  if (!probe.ok) return { kind: 'failed', error: new Error(probe.reason) };
  if (probe.format !== format) {
    return { kind: 'failed', error: new Error(`The encoder was chosen for ${probe.format.toUpperCase()}, not ${format.toUpperCase()}.`) };
  }
  if (signal?.aborted) return { kind: 'cancelled' };

  let encoder: EncoderLike<F> | null = null;
  let muxer: Awaited<ReturnType<LoadMuxer>> | null = null;
  let finalized = false;
  // The first error the encoder or muxer reports while the loop runs; set from their callbacks.
  const reported: { failure: { error: unknown } | null } = { failure: null };
  // Encoded frames reach the muxer one after another, in the order the encoder gave them.
  let muxing: Promise<void> = Promise.resolve();
  // Settles on Cancel or on the first error reported, so no wait outlasts either.
  let stop: () => void = () => {};
  const stopped = new Promise<void>((resolve) => { stop = resolve; });
  signal?.addEventListener('abort', stop, { once: true });
  const fail = (error: unknown) => { reported.failure ??= { error }; stop(); };
  const stopIfNeeded = () => {
    if (reported.failure) throw reported.failure.error;
    if (signal?.aborted) throw new Cancelled();
  };
  /** Waits for `work`, or less on Cancel or an error; work left behind may still fail, unheard (its error is not the first). */
  const until = async (work: Promise<unknown>) => {
    work.catch(() => {});
    await Promise.race([work, stopped]);
    stopIfNeeded();
  };

  try {
    // The one wait Cancel does not cut short: the load is bounded, and the muxer it gives must be cancelled and awaited.
    muxer = await parts.loadMuxer({ format, muxCodec: probe.muxCodec, frameRate: plan.frameRate });
    stopIfNeeded();
    const into = muxer;
    encoder = parts.makeEncoder({
      output: (chunk, meta) => { muxing = muxing.then(() => into.add(chunk, meta)).catch(fail); },
      error: fail,
    });
    encoder.configure(probe.config);

    for (const sample of plan.samples()) {
      stopIfNeeded();
      if (encoder.encodeQueueSize > QUEUE_LIMIT) await until(taken(encoder, stopped));
      await draw(sample);
      const frame = parts.makeFrame(sample);
      try {
        encoder.encode(frame, { keyFrame: sample.frameIndex % KEYFRAME_INTERVAL === 0 });
      } finally {
        frame.close();
      }
      onProgress?.(sample.percent);
      await parts.wait();
    }

    stopIfNeeded();
    await until(encoder.flush());
    await until(muxing);
    encoder.close();
    encoder = null;
    const bytes = await muxer.finalize();
    finalized = true;
    return { kind: 'done', bytes, mimeType: probe.mimeType, frames: plan.frameCount };
  } catch (error) {
    return error instanceof Cancelled ? { kind: 'cancelled' } : { kind: 'failed', error: reported.failure ? reported.failure.error : error };
  } finally {
    signal?.removeEventListener('abort', stop);
    if (encoder) {
      try { encoder.close(); } catch { /* the first error is the one answered */ }
    }
    if (muxer && !finalized) {
      try { await muxer.cancel(); } catch { /* the first error is the one answered */ }
    }
  }
}

/** Settles once the encoder takes a queued frame, or once `stopped` settles; leaves no listener behind. */
function taken(encoder: EncoderLike<FrameLike>, stopped: Promise<void>): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      encoder.removeEventListener('dequeue', done);
      resolve();
    };
    encoder.addEventListener('dequeue', done, { once: true });
    void stopped.then(done);
  });
}

/** The browser's parts: WebCodecs' encoder and frames read from `canvas`, mediabunny, and scheduler.yield. */
export function browserParts(canvas: CanvasImageSource): EncodeParts<VideoFrame> {
  return {
    makeEncoder: (init) => new VideoEncoder(init),
    makeFrame: (sample) => new VideoFrame(canvas, { timestamp: sample.timestampUs, duration: sample.durationUs }),
    loadMuxer: (choice) => mediabunnyMuxer(choice),
    wait: () => {
      const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
      return typeof scheduler?.yield === 'function' ? scheduler.yield() : new Promise((resolve) => setTimeout(resolve, 0));
    },
  };
}
