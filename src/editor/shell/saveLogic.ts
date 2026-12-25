// CORE-07 stage 2: Save project's rule, as logic with no page (the owner's "Yes, after Choose picture (Recommended)",
// 2026-12-17, to "each save downloads a new dated file, as in v3"). Nothing here names a browser global: the store,
// the queue's `announce`, the decoder, the download, the clock and, for a test, `saveProject` itself are handed in, so
// Node proves it. The page hands in the browser's decoder and its download (download.ts) and draws what the saver holds
// (Save.tsx). v3's own save is persistence.js 1240 to 1279.
//
// Its claim (one saver made once a session, `createSaver`; `save()` once for each press or Cmd or Ctrl+S):
// 1. One save at a time: a save asked for while one is under way does nothing at all (nothing read, nothing said, no
//    telling; but see point 10 for one after a stop) and gives `{ kind: 'busy' }`.
// 2. The project saved is the one the store holds at the ask (`getState().project`, read before anything waits), so an
//    edit made while the file is being made is not in it. It is made through `saveProject(project, decode)` and
//    nothing else, with the decoder handed in.
// 3. A project io refuses changes nothing: no download, the store is not marked, nothing is said through the queue.
//    The refusal is given back as io gave it, its `message` as it stands, and held in the saver's state
//    (`read().refusal`, with a telling), as the opener holds Open's: how it is shown and spoken is the page's (an
//    alert, never the queue as well). A new save asked for clears it at once; `dismiss()` clears it at rest.
// 4. A throw from `saveProject` or from the download is caught and never escapes: it is held as a refusal of io's own
//    kind (`reason: 'unsafe'`) in io's own words (`WORDS.savedUnsafe`), so there is one rule for what an author reads,
//    followed by what to do next (`SAVE_WORDS.again`; Codex round 1, the house's rule that an error message says what
//    happened and what to do next). A download that threw marks nothing.
// 5. A file io made is handed to `download(bytes, name)` once, its name `saveName(now())` read at the ask (CORE-07.A5:
//    `route-project-YYYY-MM-DD-HHMMSS.zip` in local time, v3's `route-project-YYYY-MM-DD.zip` with the time added,
//    so each save is a new dated file). Then `store.saved(project)` marks the project of point 2 as in a file.
// 6. Then, once, through `announce`: v3's "Project saved" when the store now reads unchanged; v3's "Project file
//    saved; newer changes remain unsaved." when it does not (an edit came during the save, or an Open replaced the
//    project, which v3 left unsaid: a press of Save is never met with silence). A throw from `announce` is dropped.
//    The last heard of Save must never be at odds with what the last press of it did (WCAG 4.1.3). So each result
//    said, these two, "Save cancelled" (point 9) and the stop (point 10), is told by the kit's `tell` (announce.ts,
//    `createTeller`): essential, so no message after it pushes it out unheard, and every older result still waiting
//    taken back, so a stop never merges into an older one ahead of "Project saved". A new save asked for takes back
//    every one of them, and clears the one showing: they are of an older press, and what this one comes to, in the
//    same words, would merge into them. A result would then leave "Saving project…" (Save.tsx) the last heard of a
//    save that has ended, and a stop would be read ahead of a refusal heard since. A refusal, heard at once by its
//    alert, takes them back and clears them the same (a stop's, by then: the press has done it for a result, so there
//    it is a guard), but for the words of a stop pressed after that save, which must stay: so the stop has a key of
//    its own. saveAndExportHeard.test.ts walks them beside an export's.
// 7. Whether a save is under way is held (`read().saving`, with a telling when it changes), from the ask until it
//    settles. The state is a frozen object, the same until a field changes; each listener is called in its own `try`.
// 8. The saver keeps no bytes and no project between saves: only the refusal of point 3.
// 9. Codex round 1's blocker 1, the owner's "Save window in Chrome, Edge (Recommended)" (2026-12-22, changing his
//    17 Dec answer there): where `askPlace` gives a place (Chrome and Edge on a computer, picker.ts), it is asked
//    first, at the press, with the file's name `saveName(now())`, before the file is made. Cancel there (an
//    `AbortError`) makes and marks nothing, keeps the unsaved mark and says "Save cancelled"; any other rejection is a
//    refusal (point 4's kind, `NO_WINDOW`). A place given, the file made is written to it, never downloaded, and only
//    once that write resolves (the browser's `close()`, so the file is on disk) is the store marked and point 6 said;
//    a write that rejected marks nothing and is a refusal (`NOT_WRITTEN`). Where `askPlace` gives null, or is not
//    handed in, points 5 and 6 as before: the download (a named limit, CORE-07.4, since a download tells the page
//    nothing of a Cancel or a failure).
// 10. `stopped()` says that a save asked for did not run, because a field on the page shows a text it refused
//    (dispatch.ts, point 3): nothing is read, made or marked, and the state does not change. While an older save is
//    still being made, the stop is the later press, so its words stand and the older save ends unsaid; a press of Save
//    after it, which joins the one being made (point 1), gives that save its words again: the text has been corrected,
//    so the stop's words are cleared, waiting or showing, and "Saving project…" is said through the queue, as a result
//    is, to be taken back by what the save comes to. Without it "Correct the value" could be said after the correction,
//    and was the last heard of Save until the save ended (Codex round 2 on CORE-08 stage 3).
import { saveProject as ioSaveProject, type Saved } from '../../adapters/io/save';
import type { Decode } from '../../adapters/io/images';
import type { Project } from '../../adapters/io/format';
import { WORDS as IO_WORDS, type Refusal } from '../../adapters/io/words';
import type { Added } from '../../core/model/added';
import { createTeller, type Announce, type Withdraw } from '../kit/announce';
import type { Store } from '../store/store';

/**
 * Every word of Save: the saver says `saved`, `savedNewer`, `cancelled`, `stopped` and, after a stop, `saving`
 * (point 10); the rest are Save's control and notice's (Save.tsx).
 */
export const SAVE_WORDS = Object.freeze({
  /** The button: v3's "Save project". */
  button: 'Save project',
  /** The busy line: v3's. */
  saving: 'Saving project…',
  /** Said when the file holds what the editor holds: v3's. */
  saved: 'Project saved',
  /** Said when the editor holds more than the file: v3's. */
  savedNewer: 'Project file saved; newer changes remain unsaved.',
  /** A refusal's title, as Open's "Could not open <name>". */
  refused: 'Could not save the project',
  /** The refusal's close button's name. */
  close: 'Close',
  /** The refusal's icon's name. */
  error: 'Error',
  /** What to do next, after io's words, when a throw stopped a save (point 4). */
  again: 'Your work is still in the editor: press Save project to try again.',
  /** Said when Cancel is chosen in the browser's Save window (point 9), as Open's "Open cancelled". */
  cancelled: 'Save cancelled',
  /** Said, beside the field's own refusal, when a text it refused stopped a save (dispatch.ts, point 3). */
  stopped: 'Project not saved. Correct the value in the field, then save again.',
  /** The kind of file the browser's Save window offers (picker.ts). */
  fileKind: 'Route Plotter project',
});

/** Why a throw stopped a save, in `WORDS.savedUnsafe`'s sentence. */
const BROKE = 'something went wrong while its file was being made';
/** Why a download that threw stopped a save. */
const NOT_TAKEN = 'the browser did not take the file';
/** Why a Save window that failed, but not by Cancel, stopped a save (point 9). */
const NO_WINDOW = 'the browser could not open its Save window';
/** Why a write to the place chosen that failed stopped a save (point 9). */
const NOT_WRITTEN = 'the file could not be written where you chose';

/** Whether a rejection is the browser's Cancel in its Save window: a DOMException named AbortError. */
const isCancel = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { readonly name?: unknown }).name === 'AbortError';

const two = (value: number) => String(value).padStart(2, '0');

/** CORE-07.A5: a save's file name, in local time to the second: `route-project-YYYY-MM-DD-HHMMSS.zip`. */
export const saveName = (at: Date): string =>
  `route-project-${String(at.getFullYear())}-${two(at.getMonth() + 1)}-${two(at.getDate())}-` +
  `${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}.zip`;

/** What the page reads: the same frozen object until one field changes. */
interface SaverState {
  /** Whether a save asked for is still being made. */
  readonly saving: boolean;
  /** Why the latest save was refused, in io's words, or null. */
  readonly refusal: Refusal | null;
}

/** What `save` gives its caller. */
type SaveResult =
  | { readonly kind: 'saved' }
  | { readonly kind: 'refused'; readonly refusal: Refusal }
  /** A save was under way, so this one did nothing (point 1). */
  | { readonly kind: 'busy' }
  /** Cancel was chosen in the browser's Save window, so nothing was made or marked (point 9). */
  | { readonly kind: 'cancelled' };

/** A place the person chose in the browser's Save window: writing there resolves once the file is on disk. */
export interface Place {
  /** Writes the file's bytes to the place and closes it; rejects if either fails. */
  write(bytes: Uint8Array): Promise<void>;
}

/** Save project's one saver for the page: what a press or Cmd or Ctrl+S asks, and what the page draws from. */
export interface Saver {
  /** Saves the project the store holds to a new file; never rejects. */
  save(): Promise<SaveResult>;
  /** Says that a save asked for was stopped by a text a field on the page refused (point 10). */
  stopped(): void;
  /** Clears a refusal held; does nothing while a save is under way or at rest. */
  dismiss(): void;
  /** What the page draws: whether a save is under way and the refusal held. */
  read(): SaverState;
  /** Calls `listener` when the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
}

/** What `createSaver` is handed: the store, the queue, the decoder, the download and the clock, so Node proves it. */
export interface SaverOptions {
  /** The page's store: read at the ask, marked once the file is handed over. */
  readonly store: Pick<Store, 'getState' | 'saved' | 'changed'>;
  /** The shell's one status queue, through which a save is said (point 6). */
  readonly announce: Announce;
  /** The queue's withdrawal of what still waits under a key (point 6); without it, nothing is withdrawn. */
  readonly withdraw?: Withdraw;
  /** The page's decoder: the browser's (`createImageBitmap`); a test's own in Node. */
  readonly decode: Decode;
  /** The added features the app has (FEAT-08), handed on to io; none when left out. */
  readonly known?: Added;
  /** Hands a file to the person: the browser's download (download.ts); a test's recorder in Node. */
  readonly download: (bytes: Uint8Array, name: string) => void;
  /** The clock a file's name is read from. */
  readonly now: () => Date;
  /**
   * Asks the person where to save a file of this name, in the browser's Save window (picker.ts): rejects with an
   * `AbortError` on Cancel; null where the browser has none, so the file is downloaded (point 9). A test's stand-in.
   */
  readonly askPlace?: (name: string) => Promise<Place> | null;
  /** io's Save; handed in only by a test that stands in for it. */
  readonly saveProject?: (project: Project, decode: Decode, known?: Added) => Promise<Saved>;
}

const AT_REST: SaverState = Object.freeze({ saving: false, refusal: null });

/** The key all that a save came to is told under; the latest of it and of `STOP` alone waits to be heard (point 6). */
const RESULT = Symbol('what a save came to');
/** The key a stop is told under: its own, so a refusal can leave it and still clear what a save came to (point 6). */
const STOP = Symbol('a save stopped');

/** The page's one saver (the claim's points 1 to 10). */
export function createSaver(options: SaverOptions): Saver {
  const { store, announce, withdraw, decode, known, download, now, askPlace, saveProject = ioSaveProject } = options;
  const { tell, takeBack } = createTeller(announce, withdraw);
  let state = AT_REST;
  /** Whether a press was stopped since the save being made was last asked for (point 10). */
  let stoppedSince = false;
  const listeners = new Set<() => void>();

  const write = (next: SaverState) => {
    if (next.saving === state.saving && next.refusal === state.refusal) return;
    state = next.saving || next.refusal !== null ? Object.freeze({ ...next }) : AT_REST;
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // A listener's throw is its own (point 7).
      }
    }
  };

  /** Tells what the save being made came to, unless a later press was stopped (points 6 and 10). */
  const result = (words: string) => {
    if (stoppedSince) return;
    takeBack(STOP);
    tell(words, RESULT);
  };

  const refuse = (refusal: Refusal): SaveResult => {
    takeBack(RESULT, true);
    if (!stoppedSince) takeBack(STOP, true);
    write({ saving: false, refusal });
    return { kind: 'refused', refusal };
  };

  const unsafe = (why: string): Refusal => ({
    reason: 'unsafe',
    message: `${IO_WORDS.savedUnsafe(why)} ${SAVE_WORDS.again}`,
  });

  return {
    async save() {
      const corrected = stoppedSince;
      stoppedSince = false;
      if (state.saving) {
        if (corrected) {
          takeBack(STOP, true);
          tell(SAVE_WORDS.saving, RESULT);
        }
        return { kind: 'busy' };
      }
      takeBack(STOP, true);
      takeBack(RESULT, true);
      const { project } = store.getState();
      const name = saveName(now());
      let asking: Promise<Place> | null = null;
      let askFailed = false;
      try {
        asking = askPlace?.(name) ?? null;
      } catch {
        askFailed = true;
      }
      write({ saving: true, refusal: null });
      if (askFailed) return refuse(unsafe(NO_WINDOW));
      let place: Place | null = null;
      if (asking !== null) {
        try {
          place = await asking;
        } catch (error) {
          if (!isCancel(error)) return refuse(unsafe(NO_WINDOW));
          write(AT_REST);
          result(SAVE_WORDS.cancelled);
          return { kind: 'cancelled' };
        }
      }
      let made: Saved;
      try {
        made = await saveProject(project, decode, known);
      } catch {
        return refuse(unsafe(BROKE));
      }
      if (!made.ok) return refuse(made.refusal);
      if (place === null) {
        try {
          download(made.bytes, name);
        } catch {
          return refuse(unsafe(NOT_TAKEN));
        }
      } else {
        try {
          await place.write(made.bytes);
        } catch {
          return refuse(unsafe(NOT_WRITTEN));
        }
      }
      const marked = store.saved(project);
      write(AT_REST);
      if (marked && !store.changed()) result(SAVE_WORDS.saved);
      else result(SAVE_WORDS.savedNewer);
      return { kind: 'saved' };
    },
    stopped() {
      stoppedSince = state.saving;
      takeBack(RESULT);
      tell(SAVE_WORDS.stopped, STOP);
    },
    dismiss() {
      if (!state.saving && state.refusal !== null) write(AT_REST);
    },
    read: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
