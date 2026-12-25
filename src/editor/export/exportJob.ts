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
// 9. CORE-08 stage 4 (wish CORE-08.1; v3's size dialog, v3/src/controllers/UIController.js:719): when no encoder takes
//    an MP4 at the size and rate asked, the refusal carries what the browser would take instead (`offers`), each
//    confirmed by a probe of its own: the largest smaller MP4 of the same shape (`smallerSizes`), then a WebM at the
//    full size. A browser that takes neither, or that cannot encode at all, offers nothing. With only the WebM to offer
//    the refusal says so (v3's second dialog, UIController.js:743) and advises no smaller size; with no WebM to offer
//    it does not advise the other format. Cancel ends these probes as it does the first. An export of an offer
//    (`request.offer`) is made at the offer's size, and the project's own size is never changed; if that size has been
//    changed since, the offer is of a video the scene no longer has, so it is refused in words.
// 10. It does not claim to withstand code written to break it.
import { sizeOf } from '../../adapters/io/images';
import type { DrawContext } from '../../adapters/render/context';
import { VIDEO_WORDS, type Probe, type VideoFormat } from '../../adapters/video/codecs';
import { encodeVideo, type EncodeParts, type FrameLike } from '../../adapters/video/encode';
import { framePlan, type FrameSample } from '../../adapters/video/framePlan';
import { playLength } from '../../core/clock/clock';
import type { Size } from '../../core/geometry/transform';
import type { Catalogue } from '../../features/catalogue';
import { compose, contentEnd, type FrameReport, type Surface } from '../../player/compose';
import { backgroundOf, BEHIND, frameShape, SEED, type LoadPicture, type Picture } from '../shell/previewLogic';
import type { Store } from '../store/store';

/**
 * The sizes, in pixels a frame, a smaller MP4 is tried at, largest first (point 9): v3's 9,000,000, just under H.264
 * level 5.1's most; then 4K, 1440p, Full HD and 720p, which a browser may take at a frame rate or a width it refuses
 * above.
 */
const SMALLER_MP4 = [9_000_000, 3840 * 2160, 2560 * 1440, 1920 * 1080, 1280 * 720] as const;

/** `size` made smaller to each of SMALLER_MP4 it is over, its shape kept to a pixel or two and its sides even. */
export function smallerSizes({ width, height }: Size): Size[] {
  // A hair over, so a side that is whole but for a float's near miss is not rounded down a step (as videoSizeFor).
  const even = (side: number) => Math.max(2, 2 * Math.floor(side / 2 + 1e-6));
  return SMALLER_MP4.filter((pixels) => pixels < width * height).map((pixels) => {
    const scale = Math.sqrt(pixels / (width * height));
    return { width: even(width * scale), height: even(height * scale) };
  });
}

/** What the author is told when the job refuses, and when it rounds the size. */
export const EXPORT_WORDS = {
  pictureFailed:
    'The background picture could not be decoded, so the video was not started. Open the project again and ' +
    'export once more.',
  nothingToPlay: 'The scene is 0 seconds long, so there is no video to make. Add a route, a hold or a fixed length.',
  rounded: (from: Size, to: Size) =>
    `The video is ${to.width} by ${to.height}: ${from.width} by ${from.height} rounded down to even sides, ` +
    'which the encoder needs.',
  /** An MP4 refused with only a WebM to offer: no smaller size is advised, as no smaller MP4 was found. */
  onlyWebm: 'This browser cannot make an MP4 of this video. Choose WebM instead.',
  /** An MP4 refused with only a smaller MP4 to offer: the other format is not advised, as it was refused too. */
  onlySmaller: 'This browser cannot make this video as an MP4 or a WebM at this size. Choose a smaller size.',
  /** An MP4 refused with nothing to offer: the other format is not advised, as it was asked for and refused too. */
  neither: 'This browser cannot make this video as an MP4 or a WebM. Choose a smaller size.',
  sizeChanged:
    'The video size has changed since this was offered. Press Export video to export at the size it has now.',
} as const;

/** A video the browser will take in place of one it refused (point 9): its format and size, and the size refused. */
export interface Offer {
  readonly format: VideoFormat;
  readonly size: Size;
  /** The scene's own export size when this was offered. */
  readonly insteadOf: Size;
}

/** A size rounded down to even sides: from what, to what, and the words that say so. */
export interface Rounding {
  readonly from: Size;
  readonly to: Size;
  readonly words: string;
}

/**
 * A refusal in the job's own words (claim point 8): its message says what happened and what to do, and `offers` what
 * the browser would take instead (point 9), most often nothing.
 */
export class ExportRefusal extends Error {
  override readonly name = 'ExportRefusal';
  readonly offers: readonly Offer[];
  constructor(words: string, { offers = [], ...options }: ErrorOptions & { readonly offers?: readonly Offer[] } = {}) {
    super(words, options);
    this.offers = offers;
  }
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
  /** The offer taken, when the export is of one: made at its size, not the scene's (point 9). */
  readonly offer?: Offer;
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
  const { store, format, offer, signal, onProgress, onRounded, onReports } = request;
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
    const shape = frameShape(scene);
    if (offer !== undefined && (offer.insteadOf.width !== shape.width || offer.insteadOf.height !== shape.height)) {
      return failed(EXPORT_WORDS.sizeChanged);
    }
    const asked = offer?.size ?? shape;
    const evened = ({ width, height }: Size): Size => ({ width: width & ~1, height: height & ~1 });
    const size = evened(asked);
    const rounded: Rounding | null = size.width === asked.width && size.height === asked.height
      ? null
      : { from: { width: asked.width, height: asked.height }, to: size, words: EXPORT_WORDS.rounded(asked, size) };

    // 4. The length, refused when there is nothing to play.
    const ending = contentEnd({ scene, seed: SEED, size, image: placed }, parts.catalogue);
    const lengthMs = playLength(scene.settings.clock, ending);
    if (!Number.isFinite(lengthMs) || lengthMs <= 0) return failed(EXPORT_WORDS.nothingToPlay);
    const { frameRate } = scene.settings.export;

    const asking = (what: VideoFormat, at: Size) => waitFor(
      () => parts.probe({ format: what, ...at, frameRate, ...(signal === undefined ? {} : { signal }) }),
      signal,
      () => undefined,
    );
    const probed = await asking(format, size);
    if (probed.kind !== 'given') return probed;
    if (signal?.aborted) return { kind: 'cancelled' };
    const probe = probed.value;
    if (!probe.ok) {
      // 9. What the browser would take instead, each asked of it.
      const offers: Offer[] = [];
      const offered = async (what: VideoFormat, at: Size): Promise<boolean> => {
        const answer = signal?.aborted ? null : await asking(what, at);
        if (answer?.kind !== 'given' || !answer.value.ok) return false;
        offers.push({ format: what, size: at, insteadOf: { width: shape.width, height: shape.height } });
        return true;
      };
      if (format === 'mp4') {
        for (const smaller of smallerSizes(size)) if (await offered('mp4', smaller)) break;
        await offered('webm', evened(shape)); // the scene's own size, though what was refused was a smaller offer
      }
      if (signal?.aborted) return { kind: 'cancelled' };
      const can = (what: VideoFormat) => offers.some((offer) => offer.format === what);
      const asProbed = format !== 'mp4' || probe.reason === VIDEO_WORDS.noWebCodecs || (can('mp4') && can('webm'));
      const reason = asProbed
        ? probe.reason
        : can('mp4') ? EXPORT_WORDS.onlySmaller : can('webm') ? EXPORT_WORDS.onlyWebm : EXPORT_WORDS.neither;
      return { kind: 'failed', error: new ExportRefusal(reason, { offers }) };
    }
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
