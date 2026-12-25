// CORE-12, stage 3: the scene panel's frame drawn to markup (no page, no jsdom) on stand-in sections, and its fitter on
// the real store: each section a region named by a real heading with no button role (UI-06 B-21), drawn for its own
// slot in the list's order; each control is handed the same `Setting` at
// every ask, one for each field the scene's modules hold, and says which opening of a project it is read from, so a
// number field gives up text typed for a project since replaced (FINDING-269). The look (nothing clipped, B-02; no capitals by CSS, J-16) is
// for the page's run to prove: a test here never reads source text (TST-11).
import { createElement, useContext } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newScene, type IdSource } from '../../core/model/scene';
import { createNumberField, editOfOne } from '../kit/controls';
import { FieldAnnouncer, NumberFieldView, SettingField } from '../kit/SettingField';
import { createPictureChooser } from '../shell/pictureLogic';
import { createStore, type Store } from '../store/store';
import { ScenePanel } from './ScenePanel';
import { fittedOf, picturedOf, pictureSizeOf, type PictureControl, type SceneSection } from './sections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}
const storeOf = (): Store => createStore({ project: { scene: newScene(counter('seed')), images: [] }, nextId: counter('new') });

const SECTIONS: readonly SceneSection[] = [
  { id: 'one', title: 'First things', slot: 'panels', draw: () => createElement('p', null, 'one’s controls') },
  { id: 'two', title: 'Second things', slot: 'exportPanel', draw: () => createElement('p', null, 'two’s controls') },
  { id: 'three', title: 'Third things', slot: 'panels', draw: (fitted) => createElement('p', null, `zoom ${String(fitted.background.zoom.read())}`) },
];
/** CORE-20: the session's picture chooser over `store`, as the page hands the panel one. */
const chooserOf = (store: Store) => createPictureChooser({ store, decode: () => Promise.resolve(null) });
const drawn = (slot: SceneSection['slot']) => {
  const store = storeOf();
  const chooser = chooserOf(store);
  return renderToStaticMarkup(createElement(ScenePanel, { store, sections: SECTIONS, slot, chooser }));
};

describe('the scene panel’s frame', () => {
  it('draws each section of its slot as a region named by a real third-level heading, in the list’s order', () => {
    expect(drawn('panels')).toBe(
      '<section class="panel__section" aria-labelledby="one-heading"><h3 id="one-heading" class="panel__heading">First things</h3><div class="panel__controls"><p>one’s controls</p></div></section>' +
        '<section class="panel__section" aria-labelledby="three-heading"><h3 id="three-heading" class="panel__heading">Third things</h3><div class="panel__controls"><p>zoom 100</p></div></section>',
    );
  });

  it('draws only its own slot’s sections', () => {
    const html = drawn('exportPanel');
    expect(html).toContain('Second things');
    expect(html).not.toContain('First things');
    expect(html).not.toContain('Third things');
  });

  it('puts no button role around a heading and none in one', () => {
    for (const slot of ['panels', 'exportPanel'] as const) {
      expect(drawn(slot)).not.toMatch(/role="button"/);
      expect(drawn(slot)).not.toMatch(/<h3[^>]*>\s*<button/);
    }
  });
});

describe('the scene panel’s settings', () => {
  it('are one set for a store, the same at every ask, so a control never gets a new setting', () => {
    const store = storeOf();
    const fitted = fittedOf(store);
    expect(fittedOf(store)).toBe(fitted);
    expect(fittedOf(store).clock.holdAtEndMs).toBe(fitted.clock.holdAtEndMs);
    expect(fittedOf(storeOf())).not.toBe(fitted);
  });

  it('hold one setting for each field the scene’s module holds, reading the store’s value now', () => {
    const store = storeOf();
    const fitted = fittedOf(store);
    const { background, clock, export: video } = store.getState().project.scene.settings;
    expect(Object.keys(fitted.background).sort()).toEqual(Object.keys(background).sort());
    expect(Object.keys(fitted.clock).sort()).toEqual(Object.keys(clock).sort());
    expect(Object.keys(fitted.export).sort()).toEqual(Object.keys(video).sort());
    expect([fitted.background.showImage.read(), fitted.background.tint.read(), fitted.background.zoom.read()]).toEqual([background.showImage, background.tint, background.zoom]);
    expect([fitted.clock.length.read(), fitted.clock.fixedLengthMs.read(), fitted.clock.holdAtStartMs.read(), fitted.clock.holdAtEndMs.read()]).toEqual([clock.length, clock.fixedLengthMs, clock.holdAtStartMs, clock.holdAtEndMs]);
    const { width, height, frameRate, textLabels } = fitted.export;
    expect([width.read(), height.read(), frameRate.read(), textLabels.read()])
      .toEqual([video.width, video.height, video.frameRate, video.textLabels]);
    expect(fitted.videoSize.read()).toBe(`${String(video.width)}x${String(video.height)}`);
  });

  it('say which opening of a project they are read from: an Open raises it, and no edit, Undo or Redo does', () => {
    const store = storeOf();
    const fitted = fittedOf(store);
    const all = [
      ...Object.values(fitted.background), ...Object.values(fitted.clock), ...Object.values(fitted.export),
      fitted.videoSize,
    ];
    const openings = () => all.map((setting) => setting.opening?.());
    expect(all).toHaveLength(12);
    const atFirst = openings();
    expect(new Set(atFirst).size).toBe(1);
    expect(atFirst[0]).toBeTypeOf('number');
    expect(editOfOne(fitted.export.width, 1280)).toEqual({ ok: true, changed: true });
    expect(store.undo().ok).toBe(true);
    expect(store.redo().ok).toBe(true);
    store.select({ ...store.getState().selection });
    expect(openings()).toEqual(atFirst);
    // A project its declarations refuse is not opened, so nothing is replaced.
    const scene = store.getState().project.scene;
    const refused = { ...scene, settings: { ...scene.settings, export: { ...scene.settings.export, width: 1 } } };
    expect(store.open({ scene: refused, images: [] }).ok).toBe(false);
    expect(openings()).toEqual(atFirst);
    // A copy of the very project held is another opening.
    expect(store.open(store.getState().project).ok).toBe(true);
    const after = openings();
    expect(new Set(after).size).toBe(1);
    expect(after[0]).not.toBe(atFirst[0]);
    expect(store.open(store.getState().project).ok).toBe(true);
    expect([atFirst[0], after[0]]).not.toContain(openings()[0]);
  });

  it('tell a listener of an Open once the opening has risen, though the value is the same, until it stops listening', () => {
    const store = storeOf();
    const { width } = fittedOf(store).export;
    const read: (number | undefined)[] = [];
    const stop = width.subscribe(() => read.push(width.opening?.()));
    const before = width.opening?.();
    expect(store.open(store.getState().project).ok).toBe(true);
    const after = width.opening?.();
    expect(after).not.toBe(before);
    // The store's own telling comes first, the count not yet risen; the last telling reads the risen count.
    expect(read.at(-1)).toBe(after);
    const told = read.length;
    expect(editOfOne(width, 1280).ok).toBe(true);
    expect(read.length).toBeGreaterThan(told);
    stop();
    const stopped = read.length;
    expect(store.open(store.getState().project).ok).toBe(true);
    expect(editOfOne(width, 640).ok).toBe(true);
    expect(read).toHaveLength(stopped);
  });

  it('a number field over one gives up text typed for a project since replaced, and enters none of it (FINDING-269)', () => {
    const store = storeOf();
    const fitted = fittedOf(store);
    const scene = store.getState().project.scene;
    const other = { ...scene, settings: { ...scene.settings, export: { ...scene.settings.export, width: 1280, height: 720 } } };
    const { clock, export: video } = scene.settings;
    // Each of the panel's three number fields itself; the opened project's fixed length is the very one held before.
    const fields = [
      [fitted.clock.fixedLengthMs, clock.fixedLengthMs, clock.fixedLengthMs],
      [fitted.export.width, video.width, 1280],
      [fitted.export.height, video.height, 720],
    ] as const;
    for (const [setting, held, next] of fields) {
      expect(store.open({ scene, images: [] }).ok).toBe(true);
      const field = createNumberField(setting);
      field.type('1500');
      // An Undo and a Redo under it are no opening: the text is kept (DEF-97).
      expect(editOfOne(fitted.background.zoom, 200).ok).toBe(true);
      expect(store.undo().ok).toBe(true);
      expect(store.redo().ok).toBe(true);
      expect(field.shown()).toEqual({ text: '1500', typing: true, problem: null });
      expect(setting.read()).toBe(held);
      expect(store.open({ scene: other, images: [] }).ok).toBe(true);
      expect(field.shown()).toEqual({ text: String(next), typing: false, problem: null });
      expect(field.commit()).toEqual({ ok: true, changed: false });
      expect(setting.read()).toBe(next);
      expect(store.getState().undo).toBeNull();
      expect(store.changed()).toBe(false);
    }
  });

  it('a setting it made changes the store through one step that Undo takes back', () => {
    const store = storeOf();
    const { zoom } = fittedOf(store).background;
    const begun = zoom.begin();
    if (!begun.ok) throw new Error(begun.why);
    expect(begun.edit.set(400)).toEqual({ ok: true, changed: true });
    expect(begun.edit.commit().ok).toBe(true);
    expect(zoom.read()).toBe(400);
    expect(store.undo().ok).toBe(true);
    expect(zoom.read()).toBe(100);
  });
});

// CORE-12 stage 3 (FINDING-270's second point, the owner's "Announce it, as stage 1 does (Recommended)"): a refused
// panel field is described by its error words (aria-describedby naming Carbon's error element, which has no role, so
// it is no second live announcement), and the panel hands its announcer to its fields; the page's run hears it said.
describe('a panel number field’s refusal, described and handed the announcer', () => {
  const attribute = (html: string, name: string) => new RegExp(`<input[^>]* ${name}="([^"]*)"`).exec(html)?.[1];

  it('is described by its error words while refused, and by nothing at rest or once the error goes', () => {
    const store = storeOf();
    const field = createNumberField(fittedOf(store).export.width);
    const draw = () => renderToStaticMarkup(createElement(NumberFieldView, { id: 'export-width', labelText: 'Width (pixels)', field }));
    expect(attribute(draw(), 'aria-describedby')).toBeUndefined();
    field.type('99');
    const refused = field.commit();
    if (refused.ok) throw new Error('99 pixels was taken');
    const html = draw();
    expect(attribute(html, 'aria-describedby')).toBe('export-width-error-msg');
    expect(attribute(html, 'aria-invalid')).toBe('true');
    const error = /<div([^>]*) id="export-width-error-msg"[^>]*>([^<]*)</.exec(html);
    expect(error?.[2]).toBe(refused.why);
    expect(error?.[1]).not.toMatch(/role=|aria-live=/);
    field.type('1280');
    expect(field.commit().ok).toBe(true);
    expect(attribute(draw(), 'aria-describedby')).toBeUndefined();
  });

  it('hands each section the chooser given and whether the project holds a picture, never the store (CORE-20)', () => {
    const store = storeOf();
    const chooser = chooserOf(store);
    const handed: PictureControl[] = [];
    const sections: readonly SceneSection[] = [
      {
        id: 'one',
        title: 'First things',
        slot: 'panels',
        draw: (_, picture) => {
          handed.push(picture);
          return createElement('p', null, picture.pictured.read() ? 'a picture' : 'no picture');
        },
      },
    ];
    const html = renderToStaticMarkup(createElement(ScenePanel, { store, sections, slot: 'panels', chooser }));
    expect(html).toContain('no picture');
    expect(handed[0]?.chooser).toBe(chooser);
    expect(handed[0]?.pictured).toBe(picturedOf(store));
    expect(Object.keys(handed[0] ?? {})).toEqual(['chooser', 'pictured', 'size']);
    expect(handed[0]?.size).toBe(pictureSizeOf(store));
  });

  it('says whether the project holds a picture, one watcher for a store’s life (CORE-20)', () => {
    const store = createStore({
      project: {
        scene: newScene(counter('seed')),
        images: [{ id: 'map', type: 'image/png', bytes: new Uint8Array([1]) }],
      },
      nextId: counter('new'),
    });
    expect(picturedOf(store).read()).toBe(true);
    expect(picturedOf(store)).toBe(picturedOf(store));
    expect(picturedOf(storeOf()).read()).toBe(false);
  });

  it('hands every section the announcer it is given, and none when it is given none', () => {
    const said = (words: string) => words;
    const reads = (announce?: (words: string) => string) => {
      function Reader() {
        const got = useContext(FieldAnnouncer);
        return createElement('p', null, got === undefined ? 'none' : got === said ? 'the one given' : 'another');
      }
      const sections: readonly SceneSection[] = [{ id: 'one', title: 'First things', slot: 'panels', draw: () => createElement(Reader) }];
      const store = storeOf();
      return renderToStaticMarkup(
        createElement(ScenePanel, {
          store, sections, slot: 'panels', chooser: chooserOf(store), ...(announce ? { announce } : {}),
        }),
      );
    };
    expect(reads(said)).toContain('the one given');
    expect(reads()).toContain('none');
  });

  it('a SettingField drawn in the panel is the same field at rest as before: no description, no error', () => {
    const store = storeOf();
    const html = renderToStaticMarkup(
      createElement(FieldAnnouncer, { value: () => undefined }, createElement(SettingField, { id: 'export-height', labelText: 'Height (pixels)', setting: fittedOf(store).export.height })),
    );
    expect(attribute(html, 'aria-describedby')).toBeUndefined();
    expect(html).not.toContain('export-height-error-msg');
  });
});

describe('the picture’s own size, for Video size to offer (CORE-08 stage 4)', () => {
  /** A PNG's first 33 bytes, declaring `width` by `height`; all `sizeOf` reads. */
  const png = (id: string, width: number, height: number) => {
    const bytes = new Uint8Array(33);
    bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const data = new DataView(bytes.buffer);
    data.setUint32(8, 13);
    bytes.set([0x49, 0x48, 0x44, 0x52], 12);
    data.setUint32(16, width);
    data.setUint32(20, height);
    return { id, type: 'image/png' as const, bytes };
  };

  it('is the background’s, the first picture’s, as it is now; none with no picture or an unreadable header', () => {
    const store = storeOf();
    const size = pictureSizeOf(store);
    expect(pictureSizeOf(store)).toBe(size);
    expect(size.read()).toBeNull();
    const scene = store.getState().project.scene;
    expect(store.open({ scene, images: [png('a', 1600, 900), png('b', 10, 20)] }).ok).toBe(true);
    expect([size.read(), size.read()]).toEqual(['1600x900', '1600x900']);
    expect(store.open({ scene, images: [png('b', 300, 200)] }).ok).toBe(true);
    expect(size.read()).toBe('300x200');
    const unread = { ...png('c', 1, 1), bytes: new Uint8Array(4) };
    const unreadable = createStore({ project: { scene, images: [unread] }, nextId: counter('new') });
    expect(pictureSizeOf(unreadable).read()).toBeNull();
  });
});
