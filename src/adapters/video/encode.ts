// CORE-08 stage 1: the WebCodecs loop, ported from v3's _exportWebCodecs (v3/src/services/VideoExporter.js:554). For
// each frame of the plan it has the caller draw that moment, encodes the drawing with the plan's timestamp and hands
// the encoded frame to the muxer; then it flushes, finalizes and answers with the file's bytes. It holds the next frame
// while the encoder has more than QUEUE_LIMIT waiting, ends at once on Cancel, and on any ending but success closes the
// encoder and cancels the muxer, keeping the first error. The encoder, the frames, the muxer and the wait between
// frames are handed in, so Node tests the loop; browserParts gives the browser's own. v3 waited on a zero-length timer
// after every frame (:711), which a browser slows to a second or more in a hidden tab: here the wait is handed in, and
// the browser's is scheduler.yield where there is one. Cancel, or the first error the encoder or muxer reports, ends
// every wait of the loop at once (the muxer's load, a drawing, the queue, the page's turn, the flush, the last packets,
// the finalizing), since WebCodecs promises no `dequeue` after an error; nothing is encoded or handed to the muxer
// after it. The answer then waits only for the muxer to cancel; one still loading is cancelled when it arrives. Nothing
// here reads the page or a clock.
import type { Probe, VideoFormat } from './codecs';
import type { FramePlan, FrameSample } from './framePlan';
import { mediabunnyMuxer } from './mux';
import type { ChunkLike, LoadMuxer } from './mux';

/** v3's VIDEO_EXPORT.ENCODER_QUEUE_LIMIT (v3/src/config/constants.js:35). */
export const QUEUE_LIMIT = 5;
/** v3's VIDEO_EXPORT.KEYFRAME_INTERVAL (v3/src/config/constants.js:34). */
const KEYFRAME_INTERVAL = 60;

/** Where the encoder sends each encoded frame, and its errors, as WebCodecs' own constructor takes them. */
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

/** What the loop needs from the browser, handed in so Node can test it: the encoder, its frames, the muxer, a pause. */
export interface EncodeParts<F extends FrameLike = FrameLike> {
  readonly makeEncoder: (init: EncoderInit) => EncoderLike<F>;
  /** The frame just drawn, stamped with the sample's time. */
  readonly makeFrame: (sample: FrameSample) => F;
  readonly loadMuxer: LoadMuxer;
  /** Lets the page breathe between frames. */
  readonly wait: () => Promise<void>;
}

/** One export: the format, its frames, the encoder settings the browser took, and how a frame is drawn. */
export interface EncodeRequest {
  /** The format asked for; a probe made for another is refused (v3's format lock). */
  readonly format: VideoFormat;
  readonly plan: FramePlan;
  readonly probe: Probe;
  /** Draws the scene at the sample's moment, for makeFrame to read; at Cancel, one under way may outlast the answer. */
  readonly draw: (sample: FrameSample) => void | Promise<void>;
  readonly onProgress?: (percent: number) => void;
  readonly signal?: AbortSignal;
}

/** How an export ended: the file's bytes, Cancel, or the first error. */
export type Encoded =
  | { readonly kind: 'done'; readonly bytes: Uint8Array; readonly mimeType: string; readonly frames: number }
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'failed'; readonly error: unknown };

class Cancelled extends Error {}

/** Renders, encodes and muxes every frame of `request.plan`. Never rejects: every ending is an answer. */
export async function encodeVideo<F extends FrameLike>(
  request: EncodeRequest, parts: EncodeParts<F>,
): Promise<Encoded> {
  const { format, plan, probe, draw, onProgress, signal } = request;
  if (!probe.ok) return { kind: 'failed', error: new Error(probe.reason) };
  if (probe.format !== format) {
    const [chosen, asked] = [probe.format.toUpperCase(), format.toUpperCase()];
    return { kind: 'failed', error: new Error(`The encoder was chosen for ${chosen}, not ${asked}.`) };
  }
  if (signal?.aborted) return { kind: 'cancelled' };

  let encoder: EncoderLike<F> | null = null;
  let muxer: Awaited<ReturnType<LoadMuxer>> | null = null;
  let finalized = false;
  // The first error the encoder or muxer reports while the loop runs; set from their callbacks.
  const reported: { failure: { error: unknown } | null } = { failure: null };
  // Encoded frames reach the muxer one after another, in the order the encoder gave them.
  let muxing: Promise<void> = Promise.resolve();
  const stopIfNeeded = () => {
    if (reported.failure) throw reported.failure.error;
    if (signal?.aborted) throw new Cancelled();
  };
  const stopping = () => reported.failure !== null || signal?.aborted === true;
  // Ends the wait that is on, called once Cancel or an error has come; the loop waits for one thing at a time.
  let wake: () => void = () => {};
  const onAbort = () => { wake(); };
  signal?.addEventListener('abort', onAbort, { once: true });
  const fail = (error: unknown) => { reported.failure ??= { error }; wake(); };
  /** What `work` gives, or Cancel or the first error at once; whatever `work` does after that is unheard. */
  const until = async <T>(work: Promise<T>): Promise<T> => {
    const stopped = new Promise<void>((resolve) => { wake = resolve; });
    if (stopping()) wake();
    await Promise.race([stopped, work]);
    stopIfNeeded();
    return work; // settled, since nothing stopped the wait
  };

  try {
    const loading = parts.loadMuxer({ format, muxCodec: probe.muxCodec, frameRate: plan.frameRate });
    try {
      muxer = await until(loading);
    } catch (error) {
      loading.then((late) => late.cancel()).catch(() => {});
      throw error;
    }
    const into = muxer;
    const write = async (chunk: ChunkLike, meta?: EncodedVideoChunkMetadata) => {
      if (!stopping()) await into.add(chunk, meta);
    };
    encoder = parts.makeEncoder({
      output: (chunk, meta) => { muxing = muxing.then(() => write(chunk, meta)).catch(fail); },
      error: fail,
    });
    encoder.configure(probe.config);

    for (const sample of plan.samples()) {
      stopIfNeeded();
      if (encoder.encodeQueueSize > QUEUE_LIMIT) {
        const { taken, letGo } = nextDequeue(encoder);
        try { await until(taken); } finally { letGo(); }
      }
      await until(Promise.resolve(draw(sample)));
      const frame = parts.makeFrame(sample);
      try {
        encoder.encode(frame, { keyFrame: sample.frameIndex % KEYFRAME_INTERVAL === 0 });
      } finally {
        frame.close();
      }
      onProgress?.(sample.percent);
      await until(parts.wait());
    }

    stopIfNeeded();
    await until(encoder.flush());
    await until(muxing);
    encoder.close();
    encoder = null;
    const bytes = await until(muxer.finalize());
    finalized = true;
    return { kind: 'done', bytes, mimeType: probe.mimeType, frames: plan.frameCount };
  } catch (error) {
    if (error instanceof Cancelled) return { kind: 'cancelled' };
    return { kind: 'failed', error: reported.failure ? reported.failure.error : error };
  } finally {
    signal?.removeEventListener('abort', onAbort);
    if (encoder) {
      try { encoder.close(); } catch { /* the first error is the one answered */ }
    }
    if (muxer && !finalized) {
      try { await muxer.cancel(); } catch { /* the first error is the one answered */ }
    }
  }
}

/** `taken` settles once the encoder takes a queued frame; `letGo` leaves no listener behind. */
function nextDequeue(encoder: EncoderLike<FrameLike>): { taken: Promise<void>; letGo: () => void } {
  let listener: () => void = () => {};
  const taken = new Promise<void>((resolve) => { listener = resolve; });
  encoder.addEventListener('dequeue', listener, { once: true });
  return { taken, letGo: () => encoder.removeEventListener('dequeue', listener) };
}

/** The browser's parts: WebCodecs' encoder and frames read from `canvas`, mediabunny, and scheduler.yield. */
export function browserParts(canvas: CanvasImageSource): EncodeParts<VideoFrame> {
  return {
    makeEncoder: (init) => new VideoEncoder(init),
    makeFrame: (sample) => new VideoFrame(canvas, { timestamp: sample.timestampUs, duration: sample.durationUs }),
    loadMuxer: (choice) => mediabunnyMuxer(choice),
    wait: () => {
      const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
      if (typeof scheduler?.yield === 'function') return scheduler.yield();
      return new Promise((resolve) => { setTimeout(resolve, 0); });
    },
  };
}
