// CORE-08 stage 2: the export job, which makes one video of the scene the store holds when it starts. It reads the
// project once, works out the video's size and length, loads the background's picture, and hands every frame to stage
// 1's loop (src/adapters/video/encode.ts), which encodes and muxes it. The page's parts are handed in (the probe, the
// picture's loader, a canvas the video's size and the loop's parts for that canvas), so Node proves the job with the
// real composer on the recorder and stand-ins for the rest; the page's own parts are stage 3's (pageParts.ts).
//
// Its claim:
// 1. DEF-58: the store is read once, at the start (`getState().project`), and never again: the scene, the background
//    record (`backgroundOf`), its header size (`sizeOf`) and the export settings all come from that one project. The
//    store hands out frozen copies and never changes one (store.ts, own.ts), so holding the reference is the freeze: an
//    edit, an Undo or an Open while the video is made changes nothing drawn.
// 2. REL-725.2: with a background, its picture is loaded through `loadPicture` before frame 0 is drawn, inside the
//    job's own wait, which Cancel ends at once; a picture that arrives after Cancel is closed when it arrives. After
//    Cancel nothing more is probed, told, loaded or made: each wait asks again in the turn its answer is read. A load
//    that gives null, throws or rejects answers `failed` in words and no frame is drawn: a video is never made without
//    its picture. v3 never found REL-725.2's cause; a picture not yet decoded when frame 0 is drawn is the lead chat's
//    reading, not a proven cause. A header whose size cannot be read, with a picture that loads, gives the frame no
//    image, as the preview does (previewLogic.ts, point 2): the scene measures as a square, the picture not drawn.
// 3. The size is the scene's export width and height (`frameShape`), each odd side rounded down to even (`n & ~1`, as
//    v3's _enterExportMode, v3/src/app/exporting.js:130), since H.264's 4:2:0 needs even sides. When a side is rounded
//    the answer says so, from what to what, and `onRounded` is told before the picture is loaded. The codec is probed
//    here, at that size and the scene's frame rate, since the encoder's settings carry the size the job alone knows.
// 4. The length is `playLength` of the content's end, as the transport's, and the frames are `framePlan`'s. A length
//    that is not a number above 0 is refused in words before anything is probed, loaded or made: nothing to play is no
//    video (v3's noRouteExport refused an empty project; here only a scene 0 seconds long is refused, and a scene with
//    no route but a hold is a video of the background).
// 5. Each frame is composed synchronously through the one composer: the scene, the frame's moment, SEED, the size, the
//    image (its size, and its picture), the canvas's surface; no overlays, no further zoom and pan, no pixel ratio and
//    no other pictures, so an own picture and a drone head draw as dots, as in the preview (wish CORE-13.4). With Show
//    image off the image's size is still given, so every place stays where it was (INTAKE.17); the background module
//    draws nothing then. Behind every frame lies BEHIND, white as the picture's margin is: a video holds no
//    transparency, so an encoder gives a pixel nothing covered black, where a dark head all but vanishes. Since a draw
//    is synchronous, nothing is drawn after the loop has answered.
// 6. A frame's reports (a module that drew nothing, and why) are passed to `onReports` with the frame's index, for
//    each frame that has any; the video goes on, as the preview does.
// 7. Every ending lets go, a throw anywhere included: the picture is closed exactly once and the canvas released once;
//    the loop closes its encoder and cancels its muxer itself. The job never rejects: every ending is an answer, and
//    the loop's cancelled and failed answers are passed through as they are: a Cancel that comes after the loop has
//    failed (while it cancels its muxer, say) leaves the failure standing, and only a finished video gives way to it
//    (CORE-08 stage 3's mend of a limit Codex reproduced on stage 2).
// 8. The job's own refusals (nothing to play, a probe that found no encoder, a picture that failed) are an
//    `ExportRefusal`, whose message is words for the author with what to do; any other error is not.
// 9. It does not claim to withstand code written to break it.
import { sizeOf } from '../../adapters/io/images';
import type { DrawContext } from '../../adapters/render/context';
import type { Probe, VideoFormat } from '../../adapters/video/codecs';
import { encodeVideo, type EncodeParts, type FrameLike } from '../../adapters/video/encode';
import { framePlan, type FrameSample } from '../../adapters/video/framePlan';
import { playLength } from '../../core/clock/clock';
import type { Size } from '../../core/geometry/transform';
import type { Catalogue } from '../../features/catalogue';
import { compose, contentEnd, type FrameReport, type Surface } from '../../player/compose';
import { backgroundOf, frameShape, SEED, type LoadPicture, type Picture } from '../shell/previewLogic';
import type { Store } from '../store/store';

/** What the author is told when the job refuses, and when it rounds the size. */
export const EXPORT_WORDS = {
  pictureFailed:
    'The background picture could not be decoded, so the video was not started. Open the project again and ' +
    'export once more.',
  nothingToPlay: 'The scene is 0 seconds long, so there is no video to make. Add a route, a hold or a fixed length.',
  rounded: (from: Size, to: Size) =>
    `The video is ${to.width} by ${to.height}: ${from.width} by ${from.height} rounded down to even sides, ` +
    'which the encoder needs.',
} as const;

/** What lies behind a frame where nothing is drawn: no picture, or Show image off (point 5). */
const BEHIND = '#ffffff';

/** A size rounded down to even sides: from what, to what, and the words that say so. */
export interface Rounding {
  readonly from: Size;
  readonly to: Size;
  readonly words: string;
}

/** A refusal in the job's own words (claim point 8): its message says what happened and what to do. */
export class ExportRefusal extends Error {
  override readonly name = 'ExportRefusal';
}

/** The canvas the frames are drawn on, the video's size: its context, a blank surface for the mask, and its release. */
export interface ExportCanvas {
  readonly context: DrawContext;
  readonly surface: (size: Size) => Surface;
  /** Lets the canvas go (the page's sets its width and height to 0); called once, at every ending. */
  release(): void;
}

/** What the job needs from the page, handed in so Node can prove it. */
export interface ExportParts<C extends ExportCanvas, F extends FrameLike> {
  /**
   * The codec's settings for the format at the video's size and rate (the page's is `probeCodec`), handed the job's
   * signal, so a probe stops trying settings once Cancel comes.
   */
  readonly probe: (asked: {
    format: VideoFormat; width: number; height: number; frameRate: number; signal?: AbortSignal;
  }) => Promise<Probe>;
  readonly loadPicture: LoadPicture;
  readonly makeCanvas: (size: Size) => C;
  /** Stage 1's parts, reading their frames from `canvas`. */
  readonly encodeParts: (canvas: C) => EncodeParts<F>;
  /** The composer's modules; the page hands none (the composer's own), a test its own. */
  readonly catalogue?: Catalogue;
}

/** One export: the store to read once, the format, and where its progress, rounding and reports are told. */
export interface ExportRequest {
  readonly store: Pick<Store, 'getState'>;
  readonly format: VideoFormat;
  readonly signal?: AbortSignal;
  readonly onProgress?: (percent: number) => void;
  /** Told once, before the picture is loaded, when a side was rounded down to even. */
  readonly onRounded?: (rounding: Rounding) => void;
  /** Told each frame's reports, for every frame with any (point 6). */
  readonly onReports: (frameIndex: number, reports: readonly FrameReport[]) => void;
}

/** How an export ended: the video, Cancel, or the first error. */
export type ExportAnswer =
  | {
      readonly kind: 'done';
      readonly bytes: Uint8Array;
      readonly mimeType: string;
      readonly frames: number;
      readonly size: Size;
      readonly rounded: Rounding | null;
    }
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'failed'; readonly error: unknown };

type Waited<T> =
  | { readonly kind: 'given'; readonly value: T }
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'failed'; readonly error: unknown };

/**
 * What `start` gives, or `cancelled` at once on Cancel, or `failed` when it throws or rejects. After Cancel nothing is
 * started; a value that arrives after it is handed to `late`, to be let go. The caller asks `signal` again once its own
 * await has taken its turn, in which Cancel may come.
 */
function waitFor<T>(start: () => Promise<T>, signal: AbortSignal | undefined, late: (value: T) => void) {
  return new Promise<Waited<T>>((resolve) => {
    let ended = false;
    const end = (answer: Waited<T>): boolean => {
      signal?.removeEventListener('abort', onAbort);
      if (ended) return false;
      ended = true;
      resolve(answer);
      return true;
    };
    const onAbort = () => {
      end({ kind: 'cancelled' });
    };
    if (signal?.aborted) {
      resolve({ kind: 'cancelled' });
      return;
    }
    signal?.addEventListener('abort', onAbort, { once: true });
    let work: Promise<T>;
    try {
      work = start();
    } catch (error) {
      end({ kind: 'failed', error });
      return;
    }
    work.then(
      (value) => {
        if (!end({ kind: 'given', value })) late(value);
      },
      (error: unknown) => {
        end({ kind: 'failed', error });
      },
    );
  });
}

const failed = (words: string, cause?: unknown): ExportAnswer => ({
  kind: 'failed',
  error: cause === undefined ? new ExportRefusal(words) : new ExportRefusal(words, { cause }),
});

/** Makes one video of the scene the store holds now (the claim's points 1 to 7). Never rejects. */
export async function runExport<C extends ExportCanvas, F extends FrameLike>(
  request: ExportRequest, parts: ExportParts<C, F>,
): Promise<ExportAnswer> {
  const { store, format, signal, onProgress, onRounded, onReports } = request;
  let picture: Picture | null = null;
  let canvas: C | null = null;
  try {
    // 1. The one read of the store.
    const { project } = store.getState();
    const { scene } = project;
    const record = backgroundOf(project);
    const header = record === null ? null : sizeOf(record.bytes, record.type);
    const placed: Size | null = header === null ? null : { width: header.width, height: header.height };

    // 3. The size, each odd side rounded down to even.
    const asked = frameShape(scene);
    const size: Size = { width: asked.width & ~1, height: asked.height & ~1 };
    const rounded: Rounding | null = size.width === asked.width && size.height === asked.height
      ? null
      : { from: { width: asked.width, height: asked.height }, to: size, words: EXPORT_WORDS.rounded(asked, size) };

    // 4. The length, refused when there is nothing to play.
    const ending = contentEnd({ scene, seed: SEED, size, image: placed }, parts.catalogue);
    const lengthMs = playLength(scene.settings.clock, ending);
    if (!Number.isFinite(lengthMs) || lengthMs <= 0) return failed(EXPORT_WORDS.nothingToPlay);
    const { frameRate } = scene.settings.export;

    const asking = { format, ...size, frameRate, ...(signal === undefined ? {} : { signal }) };
    const probed = await waitFor(() => parts.probe(asking), signal, () => undefined);
    if (probed.kind !== 'given') return probed;
    if (signal?.aborted) return { kind: 'cancelled' };
    const probe = probed.value;
    if (!probe.ok) return failed(probe.reason);
    if (rounded !== null) onRounded?.(rounded);

    // 2. The picture, before frame 0.
    if (record !== null) {
      const loaded = await waitFor(() => parts.loadPicture(record.bytes, record.type), signal, (late) => late?.close());
      if (loaded.kind === 'cancelled') return loaded;
      if (loaded.kind === 'failed') return failed(EXPORT_WORDS.pictureFailed, loaded.error);
      if (loaded.value === null) return failed(EXPORT_WORDS.pictureFailed);
      picture = loaded.value;
      if (signal?.aborted) return { kind: 'cancelled' };
    }
    const image = placed === null ? null : picture === null ? placed : { ...placed, source: picture.source };

    // 5 and 6. Each frame composed synchronously, its reports passed on.
    canvas = parts.makeCanvas(size);
    const { context, surface } = canvas;
    const draw = (sample: FrameSample): void => {
      const frame = { scene, sceneMs: sample.sceneMs, seed: SEED, size, image, surface, behind: BEHIND };
      const reports = compose(context, frame, parts.catalogue);
      if (reports.length > 0) onReports(sample.frameIndex, reports);
    };
    const plan = framePlan({ frameRate, lengthMs });
    const encoded = await encodeVideo({ format, plan, probe, draw, onProgress, signal }, parts.encodeParts(canvas));
    // A Cancel in the turn the encoder's answer is read wins over a finished video (Codex, CORE-08 stage 2 round 1),
    // and over nothing else: a failure stands, though Cancel came while the loop cancelled its muxer (point 7).
    if (encoded.kind === 'done' && signal?.aborted) return { kind: 'cancelled' };
    return encoded.kind === 'done' ? { ...encoded, size, rounded } : encoded;
  } catch (error) {
    return { kind: 'failed', error };
  } finally {
    // 7. Let go, whatever the ending; one that throws does not stop the other.
    try { picture?.close(); } catch { /* the answer stands */ }
    try { canvas?.release(); } catch { /* the answer stands */ }
  }
}
