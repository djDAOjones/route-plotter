// CORE-05: the editor's store (the plan's §8 and §19). It holds the project and the selection, runs every change as a
// command (command.ts), and keeps undo and redo. v3's UndoService and undoRedo mixin, rewritten small (§15, line 1051):
// one gesture is one undo step. A gesture is opened and closed by its caller — a drag from pointer down to pointer up, a
// slider from its first move to its release, a typed value at its commit — and never by a timer: the store reads no
// clock to decide what a step is (DEF-92, CROWD-06.2), where v3 merged saves by a debounce (undoRedo.js:99). A step
// records the selection it found and the one it left, so Undo gives back the first and Redo the second (DEF-74). An
// error in one subscriber never stops the others (the plan's §15, line 986, kept from v3's EventBus). What the store
// holds and hands out is its own frozen copy (own.ts): of a project as it comes in and as a command gives it, of a
// selection, and so what `getState()` gives and what a command receives. The claim's point 4: commands, the id source,
// the reporter and subscribers are the editor's own code. A command and the id source are called, and everything the
// store reads from a command (its label, its `apply` and what that gives) is read, before `current` changes: one that
// throws leaves the state and the history as they were before the call. Subscribers and the reporter are called after
// a change is kept, to be told of it: one that throws never undoes the change, never stops the others being told, and
// is reported. Either way, what `getState()` shows is always what the next command receives. The store does not claim
// to withstand code written to break it.
//
// CORE-06 (brief 133, ruling CS; D263, the owner's "Yes, every edit"): `stepped`, given, hears each step once, after the
// subscribers: one made (a dispatch or a gesture's commit that changed the project), or one Undo or Redo took. Never a
// gesture's begin or its moves, a cancel, a selection, Open, the transport's slice, an edit refused or one that ended as
// it began, nor an Undo or Redo refused: so the page says one line an edit and nothing for the rest. It is called as a
// subscriber is: one that throws is reported and never undoes the step.
//
// Beside the project, outside the undo history, the store holds the player's transport's slice (stage 2): what an
// interface shows of it, playing or not, the position and the speed. A change to it is never a step, never clears
// Redo, is taken while a gesture is open and tells subscribers as any change does, with a new state whose project is
// the same object; Open puts it back to `AT_START`; Undo, Redo and a gesture leave it, since a step and a gesture's
// start record only the project and the selection. The store is thus a `PlaybackHolder` by shape, and a transport is
// made on it (`createTransport({ holder: store, … })`); the transport never imports the store (rule 6). The claim holds
// for the slice: `setPlayback` reads each of its argument's fields once, before anything changes, and refuses one that
// is not a whole, finite playback with nothing told; a subscriber told of the change that throws never undoes it.
//
// CORE-06 (brief 144, D276 (a), kept as built: the parent chat's reading of the owner's answer of 2026-11-27, which
// stands unless he objects): `changed()` says whether the project held differs from the store's
// baseline, the project it started with or last opened (a successful Open; a refused one keeps the baseline). A step
// (a dispatch or a gesture's commit that changed the project) and a Redo make it true; Undo back to the baseline makes
// it false. A selection, the transport's slice, a refused edit, an edit or commit that ended as it began, a gesture's
// begin, its moves before its commit and a cancel never change it: while a gesture is open it reads the project the
// gesture found. It compares by identity, not with `sameValue`: Undo hands back the very project a step found (a step
// records `current`, and Undo puts it back), a selection keeps the project object, and a gesture that ends as it began
// puts back the object it found; so Undo back to the baseline gives the baseline itself (pinned in store.test.ts). Two
// steps that return the route by hand to the opened shape read as changed: the safe side, the route is asked about.
//
// CORE-09 stage 2 (D327): `heed` is the one subscription autosave needs. It hears each step `stepped` hears, in the
// same place, and each successful Open; never a selection, the transport's slice, a gesture's begin, moves or cancel,
// nor anything refused or that ended as it began. Any number may heed; each is called as a subscriber is.
//
// CORE-09 stage 3 (CORE-09.A7; the owner's "Restored counts as changed (Recommended)", 2026-12-08): `open(project,
// { changed: true })` puts a project in the store as changed: one restored from the browser, which no file holds. The
// baseline is then none (null), so `changed()` stays true until a project is opened from a file: a restore is not a
// step, so there is nothing to undo, and Undo after a later step gives back the restored project, still changed. Those
// that heed hear the Open with `changed`, so autosave's mark follows. A refused Open changes nothing, the flag included.
//
// CORE-07 stage 2 (Save project; the owner's "Yes, after Choose picture (Recommended)", 2026-12-17): `saved(project)`
// makes the project a save pressed on, read from `getState()` at the press, the baseline once its file is made. So
// `changed()` reads false until the next step; an edit made while the file was being made stays changed (the file
// holds the project at the press); Undo past the save reads changed, and Redo back to it unchanged, by identity as
// before. A restored project, once saved, is no longer restored: the baseline is no longer none. A project the store
// no longer holds in reach (not the one held, the open gesture's start, nor any step's, so an Open has replaced it) is
// never made the baseline: `saved` gives false and changes nothing. A save is not a change: no subscriber is told,
// no step made, Redo kept. Those that heed hear it, with whether the project held still differs from the one saved,
// so autosave's mark follows.
import type { Project } from '../../adapters/io/format';
import { IMAGE_LIMITS } from '../../adapters/io/limits';
import { NO_ADDED, type Added } from '../../core/model/added';
import { checkScene, type IdSource } from '../../core/model/scene';
import { AT_START, FASTEST, SLOWEST, type Playback, type PlaybackHolder } from '../../player/transport/transport';
import type { Command, Current, Refusal } from './command';
import { own } from './own';
import { sameValue } from './sameValue';
import { NOTHING_SELECTED, repairSelection, type Selection } from './selection';

/** v3's depth (UndoService.js:20): the oldest step goes when a new one would make more. */
export const MAX_STEPS = 150;

/**
 * CORE-20 (CORE-20.A2): the most bytes of pictures the undo history may hold that the project held now does not. A
 * step keeps the project it found and the one it left, pictures and all (own.ts shares a picture already taken, so
 * one picture held by many steps costs once); with Choose image each step can bring its own picture of up to 16 MB,
 * and 150 such steps would keep 2.4 GB alive in a tab. So when a step is kept, the oldest steps go while the pictures
 * only the history holds come to more than this: twice what one project's pictures may come to in all (io's limit),
 * so the last two steps that changed the pictures can always be undone, whatever the gate admitted. The bound holds
 * through Undo and Redo too: whenever steps move, those farthest from the project held go first (`withinPictures`).
 * A step with no picture of its own costs nothing, so editing never shortens the history; only pictures chosen over
 * and over do.
 */
export const HISTORY_PICTURE_BYTES = 2 * IMAGE_LIMITS.totalBytes;

/**
 * `changed`: for `dispatch` and `commit`, whether an undo step was made; for `cancel`, whether it put back a project or
 * selection that the gesture had changed; for the rest, whether the state changed.
 */
type Outcome = { readonly ok: true; readonly changed: boolean } | { readonly ok: false; readonly refusal: Refusal };

/** What a subscriber reads: the same object until something changes. */
interface StoreState {
  readonly project: Project;
  readonly selection: Selection;
  /** The words of the step Undo would take back, or null when there is none. */
  readonly undo: string | null;
  /** The words of the step Redo would make again, or null when there is none. */
  readonly redo: string | null;
  /** The words of the open gesture, or null when none is open. */
  readonly gesture: string | null;
  /** The transport's slice: playing or not, the position and the speed; outside the undo history. */
  readonly playback: Playback;
}

/** An open gesture: what it applies shows at once; `commit` makes it one step, `cancel` puts back what it found. */
interface Gesture {
  apply(command: Command): Outcome;
  commit(): Outcome;
  cancel(): Outcome;
}

type Begun = { readonly ok: true; readonly gesture: Gesture } | { readonly ok: false; readonly refusal: Refusal };

export interface Store extends PlaybackHolder {
  getState(): StoreState;
  /** The transport's slice, as `getState().playback` shows it. */
  playback(): Playback;
  /**
   * Keeps `next` as the transport's slice: never a step, Redo kept, taken while a gesture is open. One that is not a
   * whole, finite playback is refused before anything changes; one the same as what is held changes nothing.
   */
  setPlayback(next: Playback): Outcome;
  /** Calls `listener` after every change; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
  /** One command as one step: a gesture opened, applied and committed at once. */
  dispatch(command: Command): Outcome;
  /** Opens a gesture named `label`; refused while another is open. */
  begin(label: string): Begun;
  /** Selects what `selection` names that the project holds; never a step. */
  select(selection: Selection): Outcome;
  undo(): Outcome;
  redo(): Outcome;
  /**
   * An opened project replaces the one held: nothing selected, no steps to undo or redo, any open gesture closed. One
   * that is not plain data throws a TypeError, and one its declarations refuse is refused, before anything changes.
   * `{ changed: true }` holds it as changed (a restored project, which no file holds: the header's stage 3 paragraph).
   */
  open(project: Project, as?: OpenAs): Outcome;
  /**
   * Whether the project held differs from the one the store started with or last opened (D276 (a)); always true after
   * an Open as changed, until the next Open.
   */
  changed(): boolean;
  /**
   * `project`, read from `getState()` when a save was pressed, is now in a file: it becomes the baseline (the header's
   * CORE-07 paragraph). False, and nothing changed, when the store no longer holds it in reach (an Open replaced it).
   */
  saved(project: Project): boolean;
  /**
   * Calls `listener` after each step made, undone or redone, each project opened and each save marked; gives back the
   * call that stops it.
   */
  heed(listener: (heard: Heard) => void): () => void;
}

/**
 * A step as `stepped` hears it: its label, what the change found and what it left (for an Undo, the step's after and
 * before), and whether a commit made it or an Undo or a Redo took it.
 */
export interface Stepped {
  readonly label: string;
  readonly before: Current;
  readonly after: Current;
  readonly kind: 'commit' | 'undo' | 'redo';
}

/**
 * What `heed` hears: a step, as `stepped` hears it, a project opened (the project the store now holds, and whether
 * it was opened as changed), or a project saved to file (whether the project held still differs from it).
 */
type Heard =
  | Stepped
  | { readonly kind: 'open'; readonly project: Project; readonly changed: boolean }
  | { readonly kind: 'saved'; readonly changed: boolean };

/** How `open` holds a project: `changed`, one no file holds (a restored session), so `changed()` reads true. */
interface OpenAs {
  readonly changed?: boolean;
}

export interface StoreOptions {
  readonly project: Project;
  readonly nextId: IdSource;
  /** Where an error a subscriber throws goes; by default it is thrown again on its own, after the others have run. */
  readonly report?: (error: unknown) => void;
  /** Called once for each step made, undone or redone, after the subscribers (the header's CORE-06 paragraph). */
  readonly stepped?: (step: Stepped) => void;
  /** CORE-20: the undo history's bound on pictures the project does not hold, `HISTORY_PICTURE_BYTES` or a test's. */
  readonly historyPictureBytes?: number;
  /** The added features the editor has (FEAT-08): a project holding any other is refused, as at Open. None by default. */
  readonly known?: Added;
}

interface Step {
  readonly label: string;
  readonly before: Current;
  readonly after: Current;
}

interface Opened {
  readonly label: string;
  readonly before: Current;
}

const refused = (refusal: Refusal): Outcome => ({ ok: false, refusal });

/** The undo and redo stacks, each oldest first: Undo takes the last of `undo`, Redo the last of `redo`. */
interface History {
  readonly undo: readonly Step[];
  readonly redo: readonly Step[];
}

/** The `count` steps of a stack nearest the project held: its last ones. */
const nearest = (steps: readonly Step[], count: number): readonly Step[] =>
  steps.slice(Math.max(0, steps.length - count));

/**
 * CORE-20: the history's steps nearest `project` whose pictures stay within `bound` bytes, counting only the pictures
 * `project` does not hold, each once (by its bytes, which the store shares between the steps holding one). Read
 * outward from the project, one undo step and then one redo step at each distance, so the steps farthest from it, on
 * either side, go first; once the bound is passed, every step at that distance or past it goes, as a commit drops its
 * oldest. Run whenever steps move (a step kept, an Undo, a Redo), since the project held decides which pictures only
 * the history holds (Codex round 1, finding 2: six 16 MB pictures chosen, then all undone, held 96 MB for Redo). The
 * nearest step either way holds at most one project's pictures besides the project's own, within half the bound, so
 * the last step either way is always kept. The cost is one look at each step's pictures; a list of pictures met already
 * is passed over whole, as most steps share the list they found.
 */
function withinPictures(history: History, project: Project, bound: number): History {
  const held = new Set(project.images.map((image) => image.bytes));
  const counted = new Set<Uint8Array>();
  const seen = new Set<Project['images']>();
  let bytes = 0;
  const count = (step: Step): void => {
    for (const images of [step.after.project.images, step.before.project.images]) {
      if (seen.has(images)) continue;
      seen.add(images);
      for (const { bytes: picture } of images) {
        if (held.has(picture) || counted.has(picture)) continue;
        counted.add(picture);
        bytes += picture.byteLength;
      }
    }
  };
  const { undo, redo } = history;
  for (let distance = 1; distance <= Math.max(undo.length, redo.length); distance += 1) {
    const back = undo[undo.length - distance];
    if (back !== undefined) count(back);
    if (bytes > bound) return { undo: nearest(undo, distance - 1), redo: nearest(redo, distance - 1) };
    const ahead = redo[redo.length - distance];
    if (ahead !== undefined) count(ahead);
    if (bytes > bound) return { undo: nearest(undo, distance), redo: nearest(redo, distance - 1) };
  }
  return history;
}

/** What a command receives and a step records: frozen, its project and selection the store's own already. */
const currentOf = (project: Project, selection: Selection): Current => Object.freeze({ project, selection });

function rethrowLater(error: unknown): void {
  queueMicrotask(() => {
    throw new Error('A subscriber to the editor’s store failed.', { cause: error });
  });
}

/**
 * What `setPlayback` keeps: each field of `next` read once, then frozen; null when it is not a whole, finite playback
 * (transport.ts's `Playback`: a position from 0, a speed of 0.1 to 16 times either way).
 */
function playbackOf(next: Playback): Playback | null {
  const { playing, atMs, speed } = next;
  // `Number.isFinite` never coerces, so a string, a boolean or an array is refused before `Math.abs` could read it as a
  // number (Codex's S1 on 6ba74e8); `typeof` does the same for `playing`.
  const whole = typeof playing === 'boolean' && Number.isFinite(atMs) && atMs >= 0 && Number.isFinite(speed)
    && Math.abs(speed) >= SLOWEST && Math.abs(speed) <= FASTEST;
  return whole ? Object.freeze({ playing, atMs, speed }) : null;
}

/** The scene's problems, with the project's pictures in view as at Open (D297), or null when its declarations hold. */
function problemsOf(project: Project, known: Added): Refusal | null {
  const verdict = checkScene(project.scene, project.images.map((image) => image.id), known);
  return verdict.ok ? null : { why: 'invalid', problems: verdict.problems };
}

/** Throws a TypeError on a project that is not plain data (own.ts), a RangeError on one its declarations refuse. */
export function createStore({
  project, nextId, report = rethrowLater, stepped, historyPictureBytes = HISTORY_PICTURE_BYTES, known = NO_ADDED,
}: StoreOptions): Store {
  const held = own(project);
  const invalid = problemsOf(held, known);
  if (invalid !== null) throw new RangeError('The editor’s store was given a project its declarations refuse.');

  let current = currentOf(held, NOTHING_SELECTED);
  /**
   * The project the store started with or last opened: `changed()` compares with it by identity. None (null) after an
   * Open as changed, so every project held differs from it.
   */
  let baseline: Project | null = held;
  let undoSteps: readonly Step[] = [];
  let redoSteps: readonly Step[] = [];
  let opened: Opened | null = null;
  let playback = AT_START;
  const listeners = new Set<{ readonly call: () => void }>();
  const heeders = new Set<{ readonly call: (heard: Heard) => void }>();

  const stateNow = (): StoreState =>
    Object.freeze({
      project: current.project,
      selection: current.selection,
      undo: undoSteps.at(-1)?.label ?? null,
      redo: redoSteps.at(-1)?.label ?? null,
      gesture: opened?.label ?? null,
      playback,
    });
  let state = stateNow();

  /** Calls `call`, as a subscriber is called: what it throws goes to the reporter, and a reporter's throw on its own later. */
  function heard(call: () => void): void {
    try {
      call();
    } catch (error) {
      try {
        report(error);
      } catch (failure) {
        rethrowLater(failure);
      }
    }
  }

  function publish(): void {
    state = stateNow();
    for (const listener of [...listeners]) {
      heard(() => {
        listener.call();
      });
    }
  }

  /** Tells those that heed of a step or an Open, after the subscribers have been told of the change. */
  function tellHeeders(told: Heard): void {
    for (const heeder of [...heeders]) {
      heard(() => {
        heeder.call(told);
      });
    }
  }

  /** Tells `stepped`, given, of one step, after the subscribers have been told of the change; then those that heed. */
  function tell(step: Stepped): void {
    if (stepped !== undefined) {
      heard(() => {
        stepped(step);
      });
    }
    tellHeeders(step);
  }

  /** Runs `command` on what is now and checks what it gives; changes `current` only when both hold. */
  function run(command: Command): Outcome {
    const next = command.apply(current, Object.freeze({ nextId, known }));
    if ('why' in next) return refused(next);
    const project = own(next.project);
    const invalidNext = problemsOf(project, known);
    if (invalidNext !== null) return refused(invalidNext);
    const selection = repairSelection(project, next.selection);
    const sameSelection = sameValue(selection, current.selection);
    const changed = project !== current.project || !sameSelection;
    if (changed) current = currentOf(project, sameSelection ? current.selection : selection);
    return { ok: true, changed };
  }

  /** Ends the open gesture: one step when the project changed, none (and Redo kept) when it ends as it began. */
  function close(gesture: Opened): Outcome {
    opened = null;
    const made = !sameValue(gesture.before.project, current.project);
    const step: Step = { label: gesture.label, before: gesture.before, after: current };
    if (made) {
      const kept = { undo: [...undoSteps, step].slice(-MAX_STEPS), redo: [] };
      undoSteps = withinPictures(kept, current.project, historyPictureBytes).undo;
      redoSteps = [];
    } else {
      current = currentOf(gesture.before.project, current.selection);
    }
    publish();
    if (made) tell({ ...step, kind: 'commit' });
    return { ok: true, changed: made };
  }

  function begin(label: string): Begun {
    if (opened !== null) return { ok: false, refusal: { why: 'gesture-open' } };
    const gesture: Opened = { label, before: current };
    opened = gesture;
    publish();
    const live = (): boolean => opened === gesture;
    return {
      ok: true,
      gesture: {
        apply: (command) => {
          if (!live()) return refused({ why: 'gesture-closed' });
          const outcome = run(command);
          if (outcome.ok && outcome.changed) publish();
          return outcome;
        },
        commit: () => (live() ? close(gesture) : refused({ why: 'gesture-closed' })),
        cancel: () => {
          if (!live()) return refused({ why: 'gesture-closed' });
          opened = null;
          const changed = !sameValue(current, gesture.before);
          current = gesture.before;
          publish();
          return { ok: true, changed };
        },
      },
    };
  }

  function travel(from: readonly Step[], to: readonly Step[], toward: 'before' | 'after'): Outcome | null {
    const step = from.at(-1);
    if (step === undefined) return null;
    const found = current;
    current = step[toward];
    const rest = from.slice(0, -1);
    const added = [...to, step];
    const moved = toward === 'before' ? { undo: rest, redo: added } : { undo: added, redo: rest };
    // Recounted against the project now held (finding 2): the pictures only the history holds have changed.
    ({ undo: undoSteps, redo: redoSteps } = withinPictures(moved, current.project, historyPictureBytes));
    publish();
    tell({ label: step.label, before: found, after: current, kind: toward === 'before' ? 'undo' : 'redo' });
    return { ok: true, changed: true };
  }

  return {
    getState: () => state,
    playback: () => playback,
    setPlayback: (next) => {
      const kept = playbackOf(next);
      if (kept === null) return refused({ why: 'not-a-playback' });
      if (sameValue(kept, playback)) return { ok: true, changed: false };
      playback = kept;
      publish();
      return { ok: true, changed: true };
    },
    subscribe: (call) => {
      const listener = { call };
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispatch: (command) => {
      if (opened !== null) return refused({ why: 'gesture-open' });
      const { label } = command;
      const before = current;
      const outcome = run(command);
      return outcome.ok && outcome.changed ? close({ label, before }) : outcome;
    },
    begin,
    select: (selection) => {
      const repaired = repairSelection(current.project, selection);
      if (sameValue(repaired, current.selection)) return { ok: true, changed: false };
      current = currentOf(current.project, repaired);
      publish();
      return { ok: true, changed: true };
    },
    undo: () => {
      if (opened !== null) return refused({ why: 'gesture-open' });
      return travel(undoSteps, redoSteps, 'before') ?? refused({ why: 'nothing-to-undo' });
    },
    redo: () => {
      if (opened !== null) return refused({ why: 'gesture-open' });
      return travel(redoSteps, undoSteps, 'after') ?? refused({ why: 'nothing-to-redo' });
    },
    open: (next, as) => {
      const asChanged = as?.changed === true;
      const project = own(next);
      const invalidNext = problemsOf(project, known);
      if (invalidNext !== null) return refused(invalidNext);
      opened = null;
      undoSteps = [];
      redoSteps = [];
      current = currentOf(project, NOTHING_SELECTED);
      baseline = asChanged ? null : project;
      playback = AT_START;
      publish();
      tellHeeders({ kind: 'open', project, changed: asChanged });
      return { ok: true, changed: true };
    },
    changed: () => (opened?.before.project ?? current.project) !== baseline,
    saved: (project) => {
      const steps = [...undoSteps, ...redoSteps];
      const inReach = project === current.project || project === opened?.before.project
        || steps.some((step) => step.before.project === project || step.after.project === project);
      if (!inReach) return false;
      baseline = project;
      tellHeeders({ kind: 'saved', changed: (opened?.before.project ?? current.project) !== baseline });
      return true;
    },
    heed: (call) => {
      const heeder = { call };
      heeders.add(heeder);
      return () => {
        heeders.delete(heeder);
      };
    },
  };
}
