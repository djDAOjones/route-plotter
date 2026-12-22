// CORE-07 stage 2, Codex round 1's blocker 1: the browser's Save window, which the saver is handed (saveLogic.ts's
// `askPlace`, point 9), where the browser has one. The owner's "Save window in Chrome, Edge (Recommended)"
// (2026-12-22), whose card said: "Every save there opens a Save window with the dated name filled in; Cancel says
// "Save cancelled" and keeps the warning." A page file: it names browser globals (`window`, `Blob`), so no Node test
// imports it; the saver's tests hand in their own. Proved on the page (tests/a11y/project.mjs,
// save-window-cancel-keeps-warning) with a stand-in.
//
// Its claim:
// 1. Feature detection at each ask: where `window.showSaveFilePicker` is not a function (Safari, Firefox, phones), it
//    gives null and the saver downloads as before (download.ts; the named limit CORE-07.4).
// 2. Where it is one (Chrome and Edge on a computer), it is called at once, inside the press's user activation, with
//    the file's dated name suggested and one kind offered, a Route Plotter project (.zip, application/zip). It gives
//    the browser's promise on: Cancel rejects with the browser's own `AbortError`, which the saver reads.
// 3. The place it gives writes by opening the chosen file's writable stream, writing the bytes as one Blob and closing
//    it; it resolves only once `close()` resolves, when the browser has put the file on disk. A write that fails
//    aborts the stream (the file chosen is left as the browser leaves it) and rejects; a close that fails rejects.
import { SAVE_WORDS, type Place } from './saveLogic';

/** The browser's writable stream to a chosen file, as far as Save uses it. */
interface Writable {
  write(data: Blob): Promise<void>;
  close(): Promise<void>;
  abort(): Promise<void>;
}

/** The browser's handle to the file chosen in its Save window, as far as Save uses it. */
interface Handle {
  createWritable(): Promise<Writable>;
}

/** The browser's `showSaveFilePicker`, as far as Save uses it (File System Access, Chrome and Edge on a computer). */
type SaveWindow = (options: {
  readonly suggestedName: string;
  readonly types: readonly { readonly description: string; readonly accept: Record<string, readonly string[]> }[];
}) => Promise<Handle>;

declare global {
  interface Window {
    /** The browser's Save window, where it has one; absent in Safari, Firefox and on phones (point 1). */
    showSaveFilePicker?: SaveWindow;
  }
}

/** Writes `bytes` to the file `handle` names, resolving once it is closed (point 3). */
async function writeTo(handle: Handle, bytes: Uint8Array): Promise<void> {
  const stream = await handle.createWritable();
  try {
    await stream.write(new Blob([bytes.slice()], { type: 'application/zip' }));
  } catch (error) {
    await stream.abort().catch(() => undefined);
    throw error;
  }
  await stream.close();
}

/** Asks where to save a file named `name` in the browser's Save window, or gives null where it has none. */
export function askPlace(name: string): Promise<Place> | null {
  const found = window.showSaveFilePicker;
  if (typeof found !== 'function') return null;
  const asked = found.call(window, {
    suggestedName: name,
    types: [{ description: SAVE_WORDS.fileKind, accept: { 'application/zip': ['.zip'] } }],
  });
  return asked.then((handle) => ({ write: (bytes: Uint8Array) => writeTo(handle, bytes) }));
}
