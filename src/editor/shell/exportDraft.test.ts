// CORE-08, the owner's "Match Save, just after (Recommended)" (23 Dec 2026): "Export video" beside a text a field on
// the page has refused exports nothing, takes the author to that field and says why, as "Save project" does
// (saveDraft.test.ts). Before it, the video was made from the last value accepted, and nothing said so. On the real
// Width field and the real rename, the real store, the kit's own `enterDraft` and the real exporter, its job a
// stand-in that keeps what the store held as it was asked. What the page does is tests/a11y/project.mjs's.
import { afterEach, describe, expect, it } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { newScene, type IdSource } from '../../core/model/scene';
import { addPoint } from '../canvas/commands';
import type { ExportAnswer } from '../export/exportJob';
import { createExporter, EXPORTER_WORDS } from '../export/exporterLogic';
import { createNumberField } from '../kit/controls';
import { countTyping, enterDraft, holdRefused, type ValueDraft } from '../kit/draft';
import { renameStop } from '../lists/commands';
import { enterRename, openRename, renameDraft, retypeRename, type OpenRename } from '../lists/listLogic';
import { fittedOf } from '../panels/sections';
import { addRoute } from '../store/command';
import { createStore } from '../store/store';

const STARTED = EXPORTER_WORDS.started('MP4');
const TOO_LONG = 'x'.repeat(LIMITS.textLength + 1);

/** The calls that let go every field a test held. */
const held: (() => void)[] = [];
afterEach(() => {
  for (const letGo of held.splice(0)) letGo();
});

/** One store with a route's one stop, "Gate"; the exporter on it; and where focus is, by the field's name. */
function page({ canPlay = true } = {}) {
  let ids = 0;
  const nextId: IdSource = () => `id-${String((ids += 1))}`;
  const store = createStore({ project: { scene: newScene(nextId), images: [] }, nextId });
  store.dispatch(addRoute());
  const route = store.getState().project.scene.routes[0]?.id ?? '';
  store.dispatch(addPoint(route, { x: 0.5, y: 0.5, kind: 'stop' }));
  const stop = () => store.getState().project.scene.routes[0]?.points[0];
  const point = stop()?.id ?? '';
  store.dispatch(renameStop(route, point, 'Gate'));

  const width = fittedOf(store).export.width;
  const said: string[] = [];
  const focused = { now: 'export-video' };
  /** Holds a field on the page as its view does while it shows its refusal. */
  const hold = (name: string, enter: () => boolean, draft?: () => ValueDraft | null) => {
    const letGo = holdRefused({
      enter,
      input: () => ({ focus: () => { focused.now = name; }, matches: () => focused.now === name }),
      ...(draft === undefined ? {} : { draft }),
    });
    held.push(letGo);
    return letGo;
  };

  /** What each export was asked to make: Width and the stop's label, as the store held them. */
  const made: { readonly width: number | undefined; readonly label: string | undefined }[] = [];
  let end: (answer: ExportAnswer) => void = () => undefined;
  const exporter = createExporter({
    store,
    announce: (words) => said.push(words),
    canPlay: () => canPlay,
    enterDraft,
    run: () => new Promise((resolve) => {
      made.push({ width: width.read(), label: stop()?.label });
      end = resolve;
    }),
    download: () => undefined,
    now: () => new Date(0),
  });
  /** Presses "Export video", which has the focus then. */
  const press = () => {
    focused.now = 'export-video';
    void exporter.start(); // all of a press but the job's answer happens at once
  };
  const cancelled = () => { end({ kind: 'cancelled' }); };
  return { store, route, point, width, said, focused, hold, made, exporter, press, cancelled };
}

/** The page with `typed` left in Width, refused, and held so. */
function leftRefused(options?: { canPlay?: boolean }) {
  const parts = page(options);
  const field = createNumberField(parts.width, undefined, () => undefined);
  field.type('9999999');
  expect(field.commit().ok).toBe(false);
  const letGo = parts.hold('width', () => field.commit().ok);
  return { ...parts, field, letGo };
}

/** The page with a rename of "Gate" open and refused for its length, and held so. */
function renameRefused() {
  const parts = page();
  const { store, route, point, hold } = parts;
  let rename: OpenRename | null = openRename({ opening: 0, route, point }, 'Gate');
  const type = (draft: string) => {
    if (rename !== null) rename = retypeRename(store.getState().project, rename, draft);
  };
  const enter = () => {
    if (rename === null) return true;
    const entered = enterRename(store, rename);
    rename = entered.ok ? null : entered.rename;
    return entered.ok;
  };
  type(TOO_LONG);
  expect(enter()).toBe(false);
  hold('rename', enter, () => (rename === null ? null : renameDraft(store.getState().project, rename, 0)));
  return { ...parts, type };
}

describe('Export video beside a text the page refused (CORE-08.4)', () => {
  it('the words: Save’s stop, of a video', () => {
    expect(EXPORTER_WORDS.stopped).toBe('Video not exported. Correct the value in the field, then export again.');
  });

  it('9999999 left in Width, "Export video" twice: no export, focus in Width, the stop said each time', () => {
    const { made, said, focused, exporter, field, press } = leftRefused();
    const before = exporter.read();
    press();
    expect(made).toEqual([]);
    expect(focused.now).toBe('width');
    expect(said).toEqual([EXPORTER_WORDS.stopped]);
    press();
    expect(made).toEqual([]);
    expect(focused.now).toBe('width');
    expect(said).toEqual([EXPORTER_WORDS.stopped, EXPORTER_WORDS.stopped]);
    expect(exporter.read()).toBe(before); // as Save's stop: the field shows its refusal, the export's part is as it was
    expect(field.shown().text).toBe('9999999');
  });

  it('the value corrected, "Export video" exports it', () => {
    const { made, said, field, press } = leftRefused();
    press();
    field.type('800');
    press();
    expect(made).toEqual([{ width: 800, label: 'Gate' }]);
    expect(said).toEqual([EXPORTER_WORDS.stopped, STARTED]);
  });

  it('a refused rename stops it, focus in the rename; corrected and not entered, the video has the new label', () => {
    const { made, said, focused, type, press } = renameRefused();
    press();
    expect(made).toEqual([]);
    expect(focused.now).toBe('rename');
    expect(said).toEqual([EXPORTER_WORDS.stopped]);
    type('Market');
    press();
    expect(made).toEqual([{ width: 1920, label: 'Market' }]);
  });

  it('a rename typed and never entered: the video has the new label (CORE-07.A38)', () => {
    const { made, said, store, route, point, hold, press } = page();
    const rename = retypeRename(store.getState().project, openRename({ opening: 0, route, point }, 'Gate'), 'Market');
    hold('rename', () => enterRename(store, rename).ok, () => renameDraft(store.getState().project, rename, 1));
    press();
    expect(made).toEqual([{ width: 1920, label: 'Market' }]);
    expect(said).toEqual([STARTED]);
  });

  it('two renames open on one stop, the first typed in again: the video has the text typed last', () => {
    const { store, route, point, made, press, hold } = page();
    const opened = (name: string) => {
      let rename = openRename({ opening: 0, route, point }, 'Gate');
      let at = 0;
      hold(name, () => enterRename(store, rename).ok, () => renameDraft(store.getState().project, rename, at));
      return (draft: string) => {
        at = countTyping();
        rename = retypeRename(store.getState().project, rename, draft);
      };
    };
    const [outline, list] = [opened('outline'), opened('list')];
    outline('Quay');
    list('Pier');
    outline('Quayside');
    press();
    expect(made).toEqual([{ width: 1920, label: 'Quayside' }]);
  });

  it('two renames open on one stop, one refused and typed back: the video has the other’s text', () => {
    const { store, route, point, made, press, hold } = page();
    const opened = (name: string) => {
      let rename = openRename({ opening: 0, route, point }, 'Gate');
      let at = 0;
      const enter = () => {
        const entered = enterRename(store, rename);
        if (!entered.ok) rename = entered.rename;
        return entered.ok;
      };
      hold(name, enter, () => renameDraft(store.getState().project, rename, at));
      const type = (draft: string) => {
        at = countTyping();
        rename = retypeRename(store.getState().project, rename, draft);
      };
      return { enter, type };
    };
    const [outline, list] = [opened('outline'), opened('list')];
    outline.type('x'.repeat(LIMITS.textLength + 1));
    expect(outline.enter()).toBe(false);
    list.type('Pier');
    outline.type('Gate');
    press();
    expect(made).toEqual([{ width: 1920, label: 'Pier' }]);
  });

  it('two refused: focus goes to the first refused, or stays in the one that has it', () => {
    const { made, focused, hold, press, exporter } = leftRefused();
    hold('height', () => false);
    press();
    expect(focused.now).toBe('width');
    focused.now = 'height';
    void exporter.start();
    expect(focused.now).toBe('height');
    expect(made).toEqual([]);
  });

  it('no dead end: the field given up or gone, it exports', () => {
    const { made, letGo, press } = leftRefused();
    letGo();
    press();
    expect(made).toEqual([{ width: 1920, label: 'Gate' }]);
  });

  it('with nothing to play as well, the stop comes first; the value corrected, the other refusal is said', () => {
    const { made, said, focused, field, press } = leftRefused({ canPlay: false });
    press();
    expect(focused.now).toBe('width');
    field.type('800');
    press();
    expect(made).toEqual([]);
    expect(said).toEqual([EXPORTER_WORDS.stopped, EXPORTER_WORDS.refused(EXPORTER_WORDS.nothingToPlay)]);
  });

  it('while an export runs, a press says that, focus left where it is; once it has ended, the stop', async () => {
    const { made, said, focused, hold, exporter, press, cancelled } = page();
    press();
    hold('width', () => false);
    focused.now = 'export-cancel';
    void exporter.start();
    expect(said).toEqual([STARTED, EXPORTER_WORDS.alreadyRunning]);
    expect(focused.now).toBe('export-cancel');
    expect(exporter.read().status.kind).toBe('running');
    cancelled();
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    press();
    expect(focused.now).toBe('width');
    expect(said.at(-1)).toBe(EXPORTER_WORDS.stopped);
    expect(made).toHaveLength(1);
  });
});
