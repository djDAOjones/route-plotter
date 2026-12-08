// CORE-12, stage 3: the scene panel's frame drawn to markup (no page, no jsdom) on stand-in sections, and its fitter on
// the real store: each section a region named by a real heading with no button role (UI-06 B-21), drawn for its own
// slot in the list's order; each control is handed the same `Setting` at
// every ask, one for each field the scene's modules hold. The look (nothing clipped, B-02; no capitals by CSS, J-16) is
// for the page's run to prove: a test here never reads source text (TST-11).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newScene, type IdSource } from '../../core/model/scene';
import { createStore, type Store } from '../store/store';
import { ScenePanel } from './ScenePanel';
import { fittedOf, type SceneSection } from './sections';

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
const drawn = (slot: SceneSection['slot']) => renderToStaticMarkup(createElement(ScenePanel, { store: storeOf(), sections: SECTIONS, slot }));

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
    expect([fitted.export.width.read(), fitted.export.height.read(), fitted.export.frameRate.read()]).toEqual([video.width, video.height, video.frameRate]);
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
