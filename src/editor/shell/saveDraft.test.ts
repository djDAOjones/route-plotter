// CORE-07 stage 2, Codex round 1's blocker 2: Save project's chord, pressed inside a number field with text typed and
// not entered, enters that text first (kit/draft.ts, dispatch.ts point 3); Open project's chord does not, the owner's
// answer to FINDING-269, "Drop it on open (Recommended)": the text is given up as the other project opens under the
// field, and Open asks only if the project was already unsaved. On the real field
// (controls.ts), the real store, the real saver and opener and io's own Save and Open: the field holds the draft slot
// as its view does at focus (SettingField.tsx), and the chord goes through the real dispatch. What focus does on the
// page is tests/a11y/project.mjs's.
// Codex round 2's limit on SettingField.tsx: a text the field refuses stops the save: no file, no "Project saved",
// the refusal kept as at Enter, and SAVE_WORDS.stopped said each time. The review of that limit: nor is one made by
// the button, or by the chord from anywhere else, while any field still shows a refused text; focus goes to that field.
// The review of that mend: a stop's rename once refused, then corrected and not entered, is entered by the save, as a
// number field's text is, so "Project saved" is never said over the old label. The review of that one: the rename so
// closed took focus to its stop's row after the save had put it in another field still refused.
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import type { Decode } from '../../adapters/io/images';
import { openProject } from '../../adapters/io/open';
import { LIMITS } from '../../core/config/limits';
import { newScene, type IdSource } from '../../core/model/scene';
import { countTyping, enterDraft, holdDraft, holdRefused } from '../kit/draft';
import { createNumberField } from '../kit/controls';
import { addPoint } from '../canvas/commands';
import { renameStop } from '../lists/commands';
import { enterRename, openRename, renameDraft, retypeRename, type OpenRename } from '../lists/listLogic';
import { fittedOf } from '../panels/sections';
import { addRoute } from '../store/command';
import { createStore, type Store } from '../store/store';
import { askToSave, dispatchKey, type PressPlace } from './dispatch';
import type { KeyPress } from './keys';
import { createOpener } from './openLogic';
import { createSaver, SAVE_WORDS } from './saveLogic';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** No image is decoded here: the project holds none. */
const decode: Decode = () => Promise.reject(new Error('no image here'));

/** Focus in a text field: where Codex's probe pressed the chord. */
const IN_FIELD: PressPlace = { typing: true, dialogOpen: false, focus: 'other' };
/** Focus on nothing that keeps a key: the preview, or the page after a click elsewhere. */
const ELSEWHERE: PressPlace = { typing: false, dialogOpen: false, focus: 'other' };
const chord = (letter: string): KeyPress => ({
  key: letter,
  metaKey: true,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  defaultPrevented: false,
  repeat: false,
  isComposing: false,
});

/** The page's parts over one real store: the Width field, the saver, the opener, and the chord through the dispatch. */
function page() {
  const store: Store = createStore({ project: { scene: newScene(counter('s')), images: [] }, nextId: counter('n') });
  const width = fittedOf(store).export.width;
  const files: Uint8Array[] = [];
  const said: string[] = [];
  const field = createNumberField(width, undefined, (why) => said.push(why));
  const asked: string[] = [];
  const saver = createSaver({
    store,
    decode,
    now: () => new Date(2026, 11, 22, 10, 0, 0),
    announce: (words) => said.push(words),
    download: (bytes) => files.push(bytes),
  });
  const opener = createOpener({
    store,
    announce: () => undefined,
    player: { seek: () => undefined, length: () => 0 },
    decode,
    confirmReplace: (name) => {
      asked.push(name);
      return Promise.resolve(false);
    },
  });
  let running: Promise<unknown> = Promise.resolve();
  // No Playback key is pressed here: each would fail the test.
  const never = () => {
    throw new Error('no Playback key is pressed here');
  };
  const transport = {
    playPause: never,
    reverse: never,
    forward: never,
    skipToStart: never,
    skipToEnd: never,
    stepBack: never,
    stepForward: never,
  };
  const saving = {
    enterDraft,
    saveProject: () => {
      running = saver.save();
    },
    saveStopped: () => {
      saver.stopped();
    },
  };
  /** Presses "Save project", as App hands the button its save. */
  const button = () => {
    askToSave(saving);
    return running;
  };
  /** Presses Cmd+`letter` inside the field, or at `place`; resolves once what it started has settled. */
  const press = (
    letter: 'o' | 's',
    open: () => Promise<unknown> = () => Promise.resolve(),
    place: PressPlace = IN_FIELD,
  ) => {
    const taken = dispatchKey({
      press: chord(letter),
      mac: true,
      place,
      singleKeys: true,
      store,
      transport,
      openHelp: () => undefined,
      openProject: () => {
        running = open();
      },
      ...saving,
      escape: () => false,
      edit: () => false,
      endNudge: () => undefined,
    });
    expect(taken).toBe(true);
    return running;
  };
  // The field has focus: it holds the slot as its view does (SettingField.tsx's `onFocus`).
  const letGo = holdDraft(() => field.commit().ok);
  return { store, width, field, files, said, asked, opener, press, button, letGo };
}

/** A field on a page of stand-ins, `focused` naming the one with focus, as draft.ts reads and focuses it. */
function onPage(name: string, focused: { now: string }) {
  return () => ({
    focus: () => {
      focused.now = name;
    },
    matches: () => focused.now === name,
  });
}

/** The page with 9999999 typed in Width and left, as its view leaves it: refused, the slot let go, held as refused. */
function leftRefused() {
  const parts = page();
  const { field, letGo } = parts;
  const focused = { now: 'width' };
  field.type('9999999');
  letGo();
  expect(field.commit().ok).toBe(false);
  focused.now = 'elsewhere';
  const clear = holdRefused({ enter: () => field.commit().ok, input: onPage('width', focused) });
  release = clear;
  const { problem } = field.shown();
  expect(problem).not.toBeNull();
  return { ...parts, focused, clear, problem };
}

/** The Width a saved file holds, read back through io's own Open as the opened page's field reads it. */
async function widthIn(bytes: Uint8Array | undefined): Promise<number | undefined> {
  if (bytes === undefined) throw new Error('no file was downloaded');
  const opened = await openProject(bytes, decode);
  if (!opened.ok) throw new Error(opened.refusal.message);
  return fittedOf(createStore({ project: opened.project, nextId: counter('o') })).export.width.read();
}

/** The page with a rename open on its one stop, "Gate", held by the rule its view holds it by (Rename.tsx). */
function renaming() {
  const parts = page();
  const { store, letGo } = parts;
  letGo();
  store.dispatch(addRoute());
  const route = store.getState().project.scene.routes[0]?.id ?? '';
  store.dispatch(addPoint(route, { x: 0.5, y: 0.5, kind: 'stop' }));
  const label = () => store.getState().project.scene.routes[0]?.points[0]?.label;
  const point = store.getState().project.scene.routes[0]?.points[0]?.id ?? '';
  store.dispatch(renameStop(route, point, 'Gate'));
  const focused = { now: 'rename' };
  /** Opens a rename on the stop, its field called `name`: the list's and the outline's may both be open on one stop. */
  const opened = (name: string) => {
    let rename: OpenRename | null = null;
    let held = '';
    let typedAt = 0;
    let clear = () => undefined as void;
    const draft = () => (rename === null ? null : renameDraft(store.getState().project, rename, typedAt));
    const passed = () => { if (rename !== null) show({ ...rename, typed: false }); };
    const show = (next: OpenRename | null) => {
      const now = next === null ? '' : `${String(next.typed || next.refused)} ${String(next.refused)}`;
      if (now !== held) {
        clear();
        clear = next === null ? () => undefined : holdRefused({ enter, input: onPage(name, focused), draft, passed });
        onTestFinished(clear);
      }
      held = now;
      rename = next;
    };
    const enter = () => {
      if (rename === null) return true;
      const entered = enterRename(store, rename);
      show(entered.ok ? null : entered.rename);
      if (!entered.ok) return false;
      return focused.now !== name || (() => { focused.now = 'row'; });
    };
    const type = (draft: string) => {
      typedAt = countTyping();
      if (rename !== null) show(retypeRename(store.getState().project, rename, draft));
    };
    show(openRename({ opening: 0, route, point }, label() ?? ''));
    return { enter, type, close: () => { show(null); }, open: () => rename };
  };
  return { ...parts, label, focused, opened, ...opened('rename') };
}

/** The label of the first stop a saved file holds, read back through io's own Open. */
async function labelIn(bytes: Uint8Array | undefined): Promise<string | undefined> {
  if (bytes === undefined) throw new Error('no file was downloaded');
  const opened = await openProject(bytes, decode);
  if (!opened.ok) throw new Error(opened.refusal.message);
  return opened.project.scene.routes[0]?.points[0]?.label;
}

const TOO_LONG = 'x'.repeat(LIMITS.textLength + 1);

let release: () => void = () => undefined;
afterEach(() => {
  release();
});

describe('CORE-07 stage 2, Codex round 1: typed text is entered before Save reads the store, never before Open', () => {
  it('Width 800 typed over 1920, Cmd+S pressed in the field: the file holds 800 and the field shows it', async () => {
    const { width, field, files, said, press, letGo } = page();
    release = letGo;
    expect(width.read()).toBe(1920);
    field.type('800');
    await press('s');
    expect(await widthIn(files[0])).toBe(800);
    expect(width.read()).toBe(800);
    expect(field.shown()).toEqual({ text: '800', typing: false, problem: null });
    expect(said).toEqual([SAVE_WORDS.saved]);
  });

  it('Width 9999999 typed, Cmd+S twice in the field: no file, the refusal kept, the stop said', async () => {
    const { store, width, field, files, said, press, letGo } = page();
    release = letGo;
    field.type('800');
    field.commit();
    field.type('9999999');
    await press('s');
    const { text, typing, problem } = field.shown();
    expect({ text, typing }).toEqual({ text: '9999999', typing: true });
    expect(problem).not.toBeNull();
    expect(files).toEqual([]);
    expect(width.read()).toBe(800);
    expect(store.changed()).toBe(true);
    expect(said).toEqual([problem, SAVE_WORDS.stopped]);
    // Pressed again with the text as it was: the refusal is not said twice, but the save's stop is, never silence.
    await press('s');
    expect(files).toEqual([]);
    expect(said).toEqual([problem, SAVE_WORDS.stopped, SAVE_WORDS.stopped]);
    // Corrected in the field, the same chord saves it.
    field.type('640');
    await press('s');
    expect(await widthIn(files[0])).toBe(640);
    expect(said.at(-1)).toBe(SAVE_WORDS.saved);
  });

  it('Width 640 typed after that save, Cmd+O pressed in the field: nothing asked, the file opens, 640 dropped', async () => {
    const { store, width, field, files, asked, opener, press, letGo } = page();
    release = letGo;
    field.type('800');
    await press('s');
    const [saved] = files;
    if (saved === undefined) throw new Error('no file was downloaded');
    field.type('640');
    const file = { name: 'walk.zip', size: saved.byteLength, arrayBuffer: () => Promise.resolve(saved.slice().buffer) };
    expect(await press('o', () => opener.openFile(file))).toEqual({ kind: 'opened' });
    expect(asked).toEqual([]);
    expect(width.read()).toBe(800);
    expect(field.shown()).toEqual({ text: '800', typing: false, problem: null });
    expect(store.changed()).toBe(false);
  });

  it('Width 700 entered after that save, 640 typed, Cmd+O in the field: Open asks (already unsaved); 640 not entered', async () => {
    const { store, width, field, files, asked, opener, press, letGo } = page();
    release = letGo;
    field.type('800');
    await press('s');
    const [saved] = files;
    if (saved === undefined) throw new Error('no file was downloaded');
    field.type('700');
    field.commit();
    field.type('640');
    const file = { name: 'walk.zip', size: saved.byteLength, arrayBuffer: () => Promise.resolve(saved.slice().buffer) };
    expect(await press('o', () => opener.openFile(file))).toEqual({ kind: 'cancelled' });
    expect(asked).toEqual(['walk.zip']);
    expect(width.read()).toBe(700);
    expect(store.changed()).toBe(true);
  });

  it('a field let go holds nothing: the chord saves the store as it stands and its text stays typed', async () => {
    const { field, files, press, letGo } = page();
    letGo();
    field.type('800');
    await press('s');
    expect(await widthIn(files[0])).toBe(1920);
    expect(field.shown().typing).toBe(true);
  });

  it('a later field’s hold is not cleared by an earlier one’s let-go; a throw from the holder is dropped', () => {
    const entered: string[] = [];
    const first = holdDraft(() => entered.push('first') > 0);
    const second = holdDraft(() => entered.push('second') > 0);
    first();
    enterDraft();
    second();
    expect(enterDraft()).toBe(true);
    expect(entered).toEqual(['second']);
    release = holdDraft(() => {
      throw new Error('a broken field');
    });
    expect(enterDraft()).toBe(true);
  });
});

describe('CORE-07: no save, by any way of saving, while a field shows a refused text', () => {
  it('9999999 left in Width, "Save project" twice: no file, focus in Width, the stop said each time', async () => {
    const { width, field, files, said, focused, problem, button } = leftRefused();
    await button();
    expect(files).toEqual([]);
    expect(focused.now).toBe('width');
    expect(said).toEqual([problem, SAVE_WORDS.stopped]);
    expect(field.shown()).toEqual({ text: '9999999', typing: true, problem });
    focused.now = 'elsewhere';
    await button();
    expect(files).toEqual([]);
    expect(focused.now).toBe('width');
    expect(said).toEqual([problem, SAVE_WORDS.stopped, SAVE_WORDS.stopped]);
    expect(width.read()).toBe(1920);
  });

  it('9999999 left in Width, Cmd+S pressed elsewhere: no file, focus in Width, the stop said', async () => {
    const { files, said, focused, problem, press } = leftRefused();
    await press('s', undefined, ELSEWHERE);
    expect(files).toEqual([]);
    expect(focused.now).toBe('width');
    expect(said).toEqual([problem, SAVE_WORDS.stopped]);
  });

  it('a refused rename: Cmd+S inside it and "Save project" make no file; closed, both save', async () => {
    const { files, said, letGo, press, button } = page();
    letGo();
    const focused = { now: 'rename' };
    const close = holdRefused({ enter: () => false, input: onPage('rename', focused) });
    release = close;
    await press('s');
    expect(focused.now).toBe('rename');
    focused.now = 'save-project';
    await button();
    expect(focused.now).toBe('rename');
    expect(files).toEqual([]);
    expect(said).toEqual([SAVE_WORDS.stopped, SAVE_WORDS.stopped]);
    close();
    await press('s', undefined, ELSEWHERE);
    await button();
    expect(files).toHaveLength(2);
  });

  it('no dead end: the text given up by Escape, taken by now, or its field gone, and the button saves', async () => {
    const escaped = leftRefused();
    escaped.field.escape();
    await escaped.button();
    expect(await widthIn(escaped.files[0])).toBe(1920);
    escaped.clear();

    const corrected = leftRefused();
    corrected.field.type('640');
    await corrected.button();
    expect(await widthIn(corrected.files[0])).toBe(640);
    corrected.clear();

    const gone = leftRefused();
    gone.clear();
    await gone.button();
    expect(await widthIn(gone.files[0])).toBe(1920);
    expect(gone.focused.now).toBe('elsewhere');
  });

  it('Cmd+O over a refused text opens as before and drops it; the button then saves the project opened', async () => {
    const { field, files, asked, opener, press, button, clear } = leftRefused();
    clear();
    await button();
    const [saved] = files;
    if (saved === undefined) throw new Error('no file was downloaded');
    field.type('9999999');
    expect(field.commit().ok).toBe(false);
    release = holdRefused({ enter: () => field.commit().ok, input: () => null });
    const file = { name: 'walk.zip', size: saved.byteLength, arrayBuffer: () => Promise.resolve(saved.slice().buffer) };
    expect(await press('o', () => opener.openFile(file), ELSEWHERE)).toEqual({ kind: 'opened' });
    expect(asked).toEqual([]);
    expect(field.shown()).toEqual({ text: '1920', typing: false, problem: null });
    await button();
    expect(files).toHaveLength(2);
  });

  it('two refused fields: focus goes to the first refused, or stays in the one with it; a throw stops nothing', () => {
    const focused = { now: 'elsewhere' };
    const first = holdRefused({ enter: () => false, input: onPage('first', focused) });
    const second = holdRefused({ enter: () => false, input: onPage('second', focused) });
    expect(enterDraft()).toBe(false);
    expect(focused.now).toBe('first');
    focused.now = 'second';
    expect(enterDraft()).toBe(false);
    expect(focused.now).toBe('second');
    first();
    second();
    release = holdRefused({
      enter: () => {
        throw new Error('a broken field');
      },
      input: () => null,
    });
    expect(enterDraft()).toBe(true);
  });
});

describe('CORE-07: a rename typed, or once refused, is entered by the next save, or stops it', () => {
  it('refused, shortened, "Save project": the file holds the new label, one Undo step, "Project saved"', async () => {
    const { store, files, said, focused, button, label, enter, type, open } = renaming();
    type(TOO_LONG);
    expect(enter()).toBe(false);
    await button();
    expect(files).toEqual([]);
    expect(focused.now).toBe('rename');
    type('Market');
    expect(open()?.problem).toBeNull();
    focused.now = 'save-project';
    await button();
    expect(await labelIn(files[0])).toBe('Market');
    expect(said).toEqual([SAVE_WORDS.stopped, SAVE_WORDS.saved]);
    expect(label()).toBe('Market');
    expect(open()).toBeNull();
    expect(focused.now).toBe('save-project');
    store.undo();
    expect(label()).toBe('Gate');
  });

  it('refused, shortened, then past the limit again, Cmd+S in it: refused again, no file, the stop said', async () => {
    const { files, said, focused, press, label, enter, type, open } = renaming();
    type(TOO_LONG);
    enter();
    type('Market');
    type(TOO_LONG);
    expect(open()?.problem).toBeNull();
    focused.now = 'elsewhere';
    await press('s', undefined, ELSEWHERE);
    expect(files).toEqual([]);
    expect(said).toEqual([SAVE_WORDS.stopped]);
    expect(focused.now).toBe('rename');
    expect(open()?.problem).toContain('That label is too long');
    expect(label()).toBe('Gate');
    type('Quay');
    await press('s');
    expect(await labelIn(files[0])).toBe('Quay');
    expect(said.at(-1)).toBe(SAVE_WORDS.saved);
    expect(focused.now).toBe('row');
  });

  it.each([
    ['Width refused first, Cmd+S in the rename', true, 'rename'],
    ['the rename refused first, Cmd+S in it', false, 'rename'],
    ['Width refused first, "Save project"', true, 'save-project'],
    ['the rename refused first, "Save project"', false, 'save-project'],
  ])('corrected, Width and Height still refused: %s: focus ends in Width', async (_how, widthFirst, from) => {
    const { field, files, said, focused, press, button, label, enter, type, open } = renaming();
    const refuseWidth = () => {
      field.type('9999999');
      expect(field.commit().ok).toBe(false);
      onTestFinished(holdRefused({ enter: () => field.commit().ok, input: onPage('width', focused) }));
      onTestFinished(holdRefused({ enter: () => false, input: onPage('height', focused) }));
    };
    if (widthFirst) refuseWidth();
    type(TOO_LONG);
    expect(enter()).toBe(false);
    if (!widthFirst) refuseWidth();
    type('Market');
    focused.now = from;
    await (from === 'rename' ? press('s') : button());
    expect(files).toEqual([]);
    expect(said.at(-1)).toBe(SAVE_WORDS.stopped);
    expect(label()).toBe('Market');
    expect(open()).toBeNull();
    expect(focused.now).toBe('width');
  });

  it('typed and never refused: the file holds it, one Undo step, the rename closed', async () => {
    const { store, files, said, button, label, type, open } = renaming();
    type('Market');
    await button();
    expect(await labelIn(files[0])).toBe('Market');
    expect(said).toEqual([SAVE_WORDS.saved]);
    expect(label()).toBe('Market');
    expect(open()).toBeNull();
    store.undo();
    expect(label()).toBe('Gate');
  });

  it('typed past the limit, never entered, "Save project": refused, no file, focus in it, the stop said', async () => {
    const { files, said, focused, button, label, type, open } = renaming();
    type(TOO_LONG);
    focused.now = 'save-project';
    await button();
    expect(files).toEqual([]);
    expect(said).toEqual([SAVE_WORDS.stopped]);
    expect(focused.now).toBe('rename');
    expect(open()?.problem).toContain('That label is too long');
    expect(label()).toBe('Gate');
  });

  it('open and not typed in, or typed back to the label: the save leaves it open and makes no step', async () => {
    const { store, files, said, button, label, type, open } = renaming();
    const { project } = store.getState();
    await button();
    type('Market');
    type('Gate');
    await button();
    expect(await labelIn(files[1])).toBe('Gate');
    expect(said).toEqual([SAVE_WORDS.saved, SAVE_WORDS.saved]);
    expect(open()?.draft).toBe('Gate');
    expect(store.getState().project).toBe(project);
    // The label undone under a rename not typed in: a save never puts the old one back.
    const other = renaming();
    other.store.undo();
    await other.button();
    expect(await labelIn(other.files[0])).toBe(other.label());
    expect(other.label()).not.toBe('Gate');
    expect(label()).toBe('Gate');
  });

  // Codex's round 2 on the landing: the drafts were entered in the order each was first held, so the older one won.
  it('typed in the outline, in the list, then in the outline again: the file holds the text typed last', async () => {
    const { store, files, said, button, label, type, open, opened } = renaming();
    const list = opened('list');
    type('Quay');
    list.type('Pier');
    type('Quayside');
    await button();
    expect(await labelIn(files[0])).toBe('Quayside');
    expect(label()).toBe('Quayside');
    expect([open(), list.open()]).toEqual([null, null]);
    expect(said).toEqual([SAVE_WORDS.saved]);
    store.undo();
    store.undo();
    expect(label()).toBe('Gate');
  });

  it('typed in one and typed back, another typed: each save holds the other’s, the first given up', async () => {
    const { files, button, type, open, opened } = renaming();
    const list = opened('list');
    type('Quay');
    list.type('Pier');
    type('Gate');
    await button();
    await button();
    expect([await labelIn(files[0]), await labelIn(files[1])]).toEqual(['Pier', 'Pier']);
    expect(open()?.draft).toBe('Gate');
  });

  // Codex's round 3 on the landing: a rename once refused stayed held when typed back, and was entered over the other.
  it('refused in one and typed back, another typed: each save holds the other’s, the first given up', async () => {
    const { files, button, enter, type, open, opened } = renaming();
    const list = opened('list');
    type(TOO_LONG);
    expect(enter()).toBe(false);
    list.type('Pier');
    type('Gate');
    await button();
    await button();
    expect([await labelIn(files[0]), await labelIn(files[1])]).toEqual(['Pier', 'Pier']);
    expect([open()?.draft, open()?.problem, list.open()]).toEqual(['Gate', null, null]);
  });

  it('two refused, the first typed in since: focus still goes to the one refused first', async () => {
    const { files, focused, button, enter, type, opened } = renaming();
    const list = opened('list');
    type(TOO_LONG);
    enter();
    list.type(TOO_LONG);
    list.enter();
    type(`${TOO_LONG}x`);
    focused.now = 'save-project';
    await button();
    expect(files).toEqual([]);
    expect(focused.now).toBe('rename');
  });

  it('no dead end: refused and then closed, or its stop gone, it stops no save', async () => {
    const closed = renaming();
    closed.type(TOO_LONG);
    closed.enter();
    closed.close();
    await closed.button();
    expect(await labelIn(closed.files[0])).toBe('Gate');

    const gone = renaming();
    gone.type(TOO_LONG);
    gone.enter();
    gone.store.undo();
    gone.store.undo();
    expect(gone.label()).toBeUndefined();
    await gone.button();
    expect(gone.files).toHaveLength(1);
  });
});
