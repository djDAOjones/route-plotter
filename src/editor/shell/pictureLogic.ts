// CORE-20: Choose image's rule, as logic with no page, modelled on Open's (openLogic.ts). A picture file chosen by the
// author becomes the project's background (the first of its pictures, `backgroundOf`) as one undo step, so an author
// can start from their own map. Ported from v3's `loadBackgroundFile` (v3/src/app/backgroundLoading.js, 129 to 180):
// decoded aside, committed only if no newer choice and no opened project has come since, a failure said and nothing
// changed. Nothing here names a browser global: the store and the decoder are handed in, so Node proves it.
//
// Its claim (one chooser made once a session, `createPictureChooser`; `chooseFile(file)` once for each file chosen):
// 1. A file over a picture's limit in bytes (`IMAGE_LIMITS.bytes`, 16 MB) is never read: its `arrayBuffer` is not
//    called. A file that cannot be read, or whose bytes are no PNG, JPEG or WebP image by their magic bytes (io's
//    `typeOf`), is refused. Each in io's words (words.ts, `chosen…`).
// 2. Otherwise the pictures the project would hold, the chosen one first and those the command keeps
//    (`picturesKept`, command.ts: the old background goes unless the scene still names it), are judged by io's one
//    gate, `admitImages`, with the page's decoder: types, sizes, totals and decoding, no second rule. A refusal is
//    said in io's words, a problem of the chosen picture said of "the image" and the totals' of "all the project's
//    images". If what the project keeps has changed by the time the gate answers (a head came to name the old
//    background), it is judged again with what it keeps now, so the step dispatched is the one admitted.
// 3. Admitted, the store is handed `choosePicture` (command.ts), once: one step, Show image turned on in it. Its words
//    are the step's own, said by the session's `stepped` (../canvas/words.ts: "Image chosen"; Undo says "Undo"), so
//    the choice is said once and nothing here speaks. Should the store refuse or throw (an edit under way), nothing
//    changes and `PICTURE_WORDS.notNow` is held. The store refuses a picture that would leave a project Save refuses
//    (the command's `unsaveable`, Codex round 1: 129 pictures, or project.json past 15 MB); that is held in io's
//    words (`chosenUnsaveable`), the image count said of "all the project's images".
// 4. A refusal changes nothing: the store is not called, so its state is the same object. It is held in the chooser's
//    state with the file's name until a new choice is asked for or it is dismissed; it is not said through the queue:
//    how it is shown and spoken is the page's (an alert in the Background section).
// 5. Only the latest ask may reach the store. One for which a later choice was asked, or during which the store
//    opened a project (heard through `heed`: a file opened or a session restored), changes nothing, holds nothing and
//    says nothing when it settles: its caller is given `{ kind: 'superseded' }`. An Open puts the state at rest at
//    once, so no busy line or refusal about the project gone outlives it.
// 6. `read().choosing` is true from an ask until the latest one settles, with its file's name; each listener is
//    called in its own `try`, so one that throws stops no other, and `chooseFile` never rejects. The state holds
//    `choosing`, `refusal` and `name` only, and is the same frozen object until one of them changes. The chooser keeps
//    no bytes between choices: the store owns its own copy.
// 7. `dismiss()` clears a refusal held, and its name, with one telling; while choosing, and at rest, it does nothing.
// 8. The file's name is text a user's file brought, kept and given as it came; nothing here reads it as markup.
import type { Project } from '../../adapters/io/format';
import { admitImages, typeOf, type Admission, type Decode } from '../../adapters/io/images';
import { IMAGE_LIMITS } from '../../adapters/io/limits';
import { WORDS as IO_WORDS, type Problem } from '../../adapters/io/words';
import type { Added } from '../../core/model/added';
import { choosePicture, picturesKept, type Refusal } from '../store/command';
import type { Store } from '../store/store';

/** The chooser's own words: the one refusal that is the store's, not the gate's (point 3). */
export const PICTURE_WORDS = Object.freeze({
  /** The store would not take the step: an edit (a drag, a slider) was under way when the picture was admitted. */
  notNow: 'This image could not be used while another change was under way. Choose it again. Nothing was changed.',
});

/** Why a picture was refused: the words to show, as io (or point 3) gives them. */
interface PictureRefusal {
  readonly message: string;
}

/** What the page reads: the same frozen object until one field changes. */
interface ChooserState {
  /** Whether a picture asked for is still being read and judged (the latest one asked for). */
  readonly choosing: boolean;
  /** Why the latest picture was refused, or null: cleared when a new one is asked for, or dismissed. */
  readonly refusal: PictureRefusal | null;
  /** The name of the file the state speaks of (being chosen, or refused), as it came; null at rest. */
  readonly name: string | null;
}

/** A file chosen: a browser's `File` is one. */
interface PictureFile {
  readonly name: string;
  readonly size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
}

/** What `chooseFile` gives its caller. */
type ChooseResult =
  | { readonly kind: 'chosen' }
  | { readonly kind: 'refused'; readonly refusal: PictureRefusal }
  /** A later choice was asked for, or a project opened, before this one reached the store: nothing changed. */
  | { readonly kind: 'superseded' };

/** The session's one chooser, as the Background section's control draws it. */
export interface PictureChooser {
  /** Makes the chosen file the background, as one step, once admitted; never rejects (claim points 1 to 6). */
  chooseFile(file: PictureFile): Promise<ChooseResult>;
  /** Clears a refusal held, and its name; does nothing while choosing or at rest (point 7). */
  dismiss(): void;
  read(): ChooserState;
  /** Calls `listener` when the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
}

interface PictureChooserOptions {
  /** The store: read for what it keeps, handed the step, heard for an Open. */
  readonly store: Pick<Store, 'getState' | 'dispatch' | 'heed'>;
  /** The page's decoder: the browser's (`createImageBitmap`); a test's own in Node. */
  readonly decode: Decode;
  /** The added features the store was given (FEAT-08), so that both keep the same pictures. */
  readonly known?: Added;
}

const QUIET: ChooserState = Object.freeze({ choosing: false, refusal: null, name: null });
const CHOSEN: ChooseResult = Object.freeze({ kind: 'chosen' });
const SUPERSEDED: ChooseResult = Object.freeze({ kind: 'superseded' });
const MB = `${String(IMAGE_LIMITS.bytes / (1024 * 1024))} MB`;

/** A problem the gate found, said of what the author knows: the chosen image is the first, the totals all of them. */
function said(problem: Problem): Problem {
  if (problem.path === 'images[0]') return { ...problem, path: 'the image' };
  return problem.path === 'images' ? { ...problem, path: 'all the project’s images' } : problem;
}

/** The gate's refusal in io's words (point 2). */
function refusalWords(admitted: Exclude<Admission, { ok: true }>): string {
  return 'tooLarge' in admitted
    ? IO_WORDS.chosenProjectTooLarge(admitted.tooLarge)
    : IO_WORDS.chosenInvalid(admitted.problems.map(said));
}

/** The store's refusal of the step in words (point 3): Save's finding said of the image, else `notNow`. */
function storeWords(refusal: Refusal | undefined): string {
  if (refusal?.why !== 'unsaveable') return PICTURE_WORDS.notNow;
  const { problem } = refusal;
  return IO_WORDS.chosenUnsaveable(problem.reason === 'invalid' ? problem.problems.map(said) : problem.why);
}

/** Whether two lists hold the same pictures, the same objects in the same order. */
const samePictures = (a: Project['images'], b: Project['images']): boolean =>
  a.length === b.length && a.every((image, index) => image === b[index]);

/** Choose image's rule over the store: a picture file admitted by io's gate becomes the background; never rejects. */
export function createPictureChooser({ store, decode, known }: PictureChooserOptions): PictureChooser {
  let state = QUIET;
  /** How many choices have been asked for, and Opens heard: a choice may act only while it is the latest. */
  let asked = 0;
  const listeners = new Set<() => void>();

  const hold = (next: ChooserState): void => {
    if (next.choosing === state.choosing && next.refusal === state.refusal && next.name === state.name) return;
    state = next.choosing || next.refusal !== null ? Object.freeze({ ...next }) : QUIET;
    for (const listener of [...listeners]) {
      // Dropped: the state is written already, the others must still be told, and a rejected choice would leave the
      // page saying "loading" for ever (point 6).
      try {
        listener();
      } catch {
        // dropped
      }
    }
  };

  // An Open replaces the project a choice was made for: it supersedes the choice, and the state goes to rest (point 5).
  store.heed((heard) => {
    if (heard.kind !== 'open') return;
    asked += 1;
    hold(QUIET);
  });

  /** A choice refused, held while it is the latest (point 4). */
  const refuse = (mine: number, name: string, message: string): ChooseResult => {
    if (mine !== asked) return SUPERSEDED;
    const refusal = Object.freeze({ message });
    hold({ choosing: false, refusal, name });
    return Object.freeze({ kind: 'refused', refusal });
  };

  /** The gate's answer for the chosen picture beside those kept; a gate that throws refuses it as damaged. */
  const admit = async (image: Omit<Project['images'][number], 'id'>, kept: Project['images']) => {
    try {
      return await admitImages([image, ...kept], decode);
    } catch {
      const problem: Problem = {
        path: 'images[0]', rule: 'type', expected: 'an image that can be shown', received: 'a damaged image',
      };
      return { ok: false, problems: [problem] } as const;
    }
  };

  const choose = async (file: PictureFile): Promise<ChooseResult> => {
    const { name, size } = file;
    asked += 1;
    // Taken before anyone is told: a listener told of this ask may ask for another, which must then be the latest.
    const mine = asked;
    hold({ choosing: true, refusal: null, name });
    const tooLarge = IO_WORDS.chosenTooLarge(`an image holds at most ${MB}`);
    if (size > IMAGE_LIMITS.bytes) return refuse(mine, name, tooLarge);
    let bytes: Uint8Array;
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
    } catch {
      return refuse(mine, name, IO_WORDS.chosenUnreadable);
    }
    if (mine !== asked) return SUPERSEDED;
    if (bytes.byteLength > IMAGE_LIMITS.bytes) return refuse(mine, name, tooLarge);
    const type = typeOf(bytes);
    if (type === null) return refuse(mine, name, IO_WORDS.chosenNotAnImage);
    let kept = picturesKept(store.getState().project, known);
    for (;;) {
      const admitted = await admit({ type, bytes }, kept);
      if (mine !== asked) return SUPERSEDED;
      if (!admitted.ok) return refuse(mine, name, refusalWords(admitted));
      const now = picturesKept(store.getState().project, known);
      if (samePictures(now, kept)) break;
      kept = now;
    }
    let outcome: ReturnType<typeof store.dispatch> | null = null;
    try {
      outcome = store.dispatch(choosePicture({ type, bytes }));
    } catch {
      // The store threw before it changed anything (its claim's point 4): refused as point 3 says.
    }
    if (outcome?.ok !== true) return refuse(mine, name, storeWords(outcome?.refusal));
    if (mine === asked) hold(QUIET);
    return CHOSEN;
  };

  return Object.freeze({
    chooseFile: choose,
    dismiss: (): void => {
      if (!state.choosing && state.refusal !== null) hold(QUIET);
    },
    read: () => state,
    subscribe: (listener: () => void): (() => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  });
}
