// CORE-08 stage 3: the page's parts for the export job (exportJob.ts), and the download that Export video and Export
// HTML hand their files to. A page file, as session.ts is:
// it names the browser's globals (OffscreenCanvas, WebCodecs through stage 1's `browserParts`, URL and the document),
// so no Node test imports it; what it is handed to is proved in Node on stand-ins (exportJob.test.ts,
// exporterLogic.test.ts), and the page's journey proves the whole.
//
// Its claim:
// 1. `probe` is stage 1's `probeCodec`, asked with the job's signal, so it tries no setting after Cancel.
// 2. `loadPicture` is the preview's own loader (loadPicture.ts): the browser's decoder, the bitmap and its close.
// 3. `makeCanvas(size)` is an OffscreenCanvas the video's size, never on the page, so nothing of the preview changes
//    while a video is made; its 2D context is the job's DrawContext, as the preview's canvas's is (mountCanvas.ts), and
//    its `surface` is an OffscreenCanvas the size asked, its context and itself, as the preview's (mountCanvas.ts
//    point 3, written again here since that file does not export it). `release` sets its width and height to 0, so
//    its pixels are let go at once.
// 4. `encodeParts(canvas)` is stage 1's `browserParts`, reading each frame from that canvas.
// 5. `download(bytes, type, name)` hands the file to the browser as v3's downloadBlob did
//    (v3/src/services/VideoExporter.js:526): a Blob of the bytes, an object URL, an `<a download>` clicked once and
//    taken away. The URL is revoked after a wait (REVOKE_MS), not at once, so a download the browser starts a little
//    later still finds it.
import { probeCodec } from '../../adapters/video/codecs';
import { browserParts } from '../../adapters/video/encode';
import type { Size } from '../../core/geometry/transform';
import type { Surface } from '../../player/compose';
import { loadPicture } from '../shell/loadPicture';
import type { ExportCanvas, ExportParts } from './exportJob';

/** How long the file's object URL is kept after the click (as FileSaver.js waits), so the download can read it. */
const REVOKE_MS = 40_000;

/** The video's canvas, and the element its frames are read from. */
interface PageCanvas extends ExportCanvas {
  readonly element: OffscreenCanvas;
}

/** A blank surface for the composer's mask, as the preview's (point 3). */
const surface = (size: Size): Surface => {
  const image = new OffscreenCanvas(size.width, size.height);
  const context = image.getContext('2d');
  if (context === null) throw new Error('an offscreen canvas gave no 2D context');
  return { context, image };
};

/** The video's canvas, the size asked (point 3). */
function makeCanvas(size: Size): PageCanvas {
  const element = new OffscreenCanvas(size.width, size.height);
  const context = element.getContext('2d');
  if (context === null) throw new Error('the video’s canvas gave no 2D context');
  return {
    element,
    context,
    surface,
    release: () => {
      element.width = 0;
      element.height = 0;
    },
  };
}

/** The job's parts in the browser (points 1 to 4). */
export const pageExportParts: ExportParts<PageCanvas, VideoFrame> = {
  probe: (asked) => probeCodec(asked),
  loadPicture,
  makeCanvas,
  encodeParts: (canvas) => browserParts(canvas.element),
};

/** Hands a video, or an HTML page, to the browser as a file called `name` (point 5). */
export function download(bytes: Uint8Array, mimeType: string, name: string): void {
  // A Blob takes bytes over a plain ArrayBuffer: the muxer's are, so they are viewed, not copied; others are copied.
  const plain = bytes.buffer instanceof ArrayBuffer
    ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    : bytes.slice();
  const url = URL.createObjectURL(new Blob([plain], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, REVOKE_MS);
  }
}
