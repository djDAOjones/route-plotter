// CORE-10 stage 4: "Export HTML" beside a text a field on the page has refused exports nothing, takes the author to
// that field and says why, as "Export video" does (src/editor/shell/exportDraft.test.ts); a text typed and not yet
// entered is entered first, so the page has the value shown. On the real Width field and a stop's real rename, the real
// store, the kit's own `enterDraft` and the real builder. Focus and presses in a browser are the page's to prove.
import { afterEach, describe, expect, it } from 'vitest';
import { partOf } from '../../adapters/html/standins';
import { LIMITS } from '../../core/config/limits';
import { newScene } from '../../core/model/scene';
import { checkPage } from '../../exported/frame';
import { addPoint } from '../canvas/commands';
import { createNumberField } from '../kit/controls';
import { countTyping, enterDraft, holdDraft, holdRefused, type ValueDraft } from '../kit/draft';
import { renameStop } from '../lists/commands';
import { enterRename, openRename, renameDraft, retypeRename, type OpenRename } from '../lists/listLogic';
import { fittedOf } from '../panels/sections';
import { addRoute } from '../store/command';
import { createStore } from '../store/store';
import { createHtmlExporter, HTML_WORDS } from './htmlExporterLogic';

/** The calls that let go every field a test held. */
const held: (() => void)[] = [];
afterEach(() => {
  for (const letGo of held.splice(0)) letGo();
});

/** One store with a route of two stops, the first "Gate"; the exporter on it; and where focus is, by name. */
function page() {
  let ids = 0;
  const nextId = () => `id-${String((ids += 1))}`;
  const store = createStore({ project: { scene: newScene(nextId), images: [] }, nextId });
  store.dispatch(addRoute());
  const route = store.getState().project.scene.routes[0]?.id ?? '';
  store.dispatch(addPoint(route, { x: 0.5, y: 0.5, kind: 'stop' }));
  store.dispatch(addPoint(route, { x: 0.8, y: 0.5, kind: 'stop' }));
  const point = store.getState().project.scene.routes[0]?.points[0]?.id ?? '';
  store.dispatch(renameStop(route, point, 'Gate'));

  const focused = { now: '' };
  const said: string[] = [];
  const made: { readonly width: number; readonly label: string | undefined }[] = [];
  const exporter = createHtmlExporter({
    store,
    announce: (words) => said.push(words),
    withdraw: () => undefined,
    canPlay: () => true,
    enterDraft,
    player: { read: () => 'var RoutePlotterPlayer={};', take: () => Promise.reject(new Error('not asked')) },
    download: (bytes) => {
      const checked = checkPage(JSON.parse(partOf(new TextDecoder().decode(bytes), 'player-data').text));
      if (!checked.ok) throw new Error(checked.problems.join('; '));
      const { routes, settings } = checked.page.scene;
      made.push({ width: settings.export.width, label: routes[0]?.points[0]?.label });
    },
    now: () => new Date(0),
  });
  const press = () => {
    focused.now = 'export-html';
    void exporter.start(); // the player has come, so all of a press happens at once
  };
  /** Holds a field on the page as its view does while it shows its refusal. */
  const hold = (name: string, enter: () => boolean, draft?: () => ValueDraft | null) => {
    held.push(holdRefused({
      enter,
      input: () => ({ focus: () => { focused.now = name; }, matches: () => focused.now === name }),
      ...(draft === undefined ? {} : { draft }),
    }));
  };
  const field = createNumberField(fittedOf(store).export.width, undefined, () => undefined);
  return { store, route, point, focused, said, made, exporter, press, hold, field };
}

describe('Export HTML beside a text the page refused', () => {
  it('9999999 left in Width: no page, focus in Width, the stop said each time; corrected, it exports', () => {
    const { said, made, focused, exporter, press, hold, field } = page();
    field.type('9999999');
    expect(field.commit().ok).toBe(false);
    hold('width', () => field.commit().ok);
    const before = exporter.read();
    for (const times of [1, 2]) {
      press();
      expect(focused.now).toBe('width');
      expect(said).toEqual(new Array<string>(times).fill(
        'HTML not exported. Correct the value in the field, then export again.'));
    }
    expect(made).toEqual([]);
    expect(exporter.read()).toBe(before); // the field shows its refusal; Export HTML's part is as it was
    field.type('800');
    press();
    expect(made).toEqual([{ width: 800, label: 'Gate' }]);
    expect(focused.now).toBe('export-html');
  });

  it('a stop takes away the line of the page made before it', () => {
    const { store, made, exporter, press, hold, field } = page();
    press();
    expect(made).toHaveLength(1);
    expect(exporter.read().status.kind).toBe('done');
    field.type('9999999');
    field.commit();
    hold('width', () => field.commit().ok);
    press();
    expect(exporter.read().status).toEqual({ kind: 'idle' });
    field.type('800');
    press();
    expect(exporter.read().status.kind).toBe('done');
    expect(store.getState().project.scene.settings.export.width).toBe(800);
  });

  it('a value typed in Width and not entered is in the page', () => {
    const { made, press, field } = page();
    held.push(holdDraft(() => field.commit().ok));
    field.type('640');
    press();
    expect(made).toEqual([{ width: 640, label: 'Gate' }]);
  });

  it('two renames open on one stop, the first typed in again: the page has the text typed last', () => {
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

  it('two renames open on one stop, one refused and typed back: the page has the other’s text', () => {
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

  it('a refused rename stops it; corrected and not entered, the page has the new label', () => {
    const { store, route, point, said, made, focused, press, hold } = page();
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
    type('x'.repeat(LIMITS.textLength + 1));
    expect(enter()).toBe(false);
    hold('rename', enter, () => (rename === null ? null : renameDraft(store.getState().project, rename, 0)));
    press();
    expect(focused.now).toBe('rename');
    expect(said).toEqual([HTML_WORDS.stopped]);
    expect(made).toEqual([]);
    type('Market');
    press();
    expect(made).toEqual([{ width: 1920, label: 'Market' }]);
  });
});
