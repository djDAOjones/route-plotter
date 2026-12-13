// CORE-12, stage 4: the editor's catalogue lists the route panel's sections, Line then Lead, each drawing its own
// feature's controls from the route's settings it is handed; the scene's sections are as stage 3 left them.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newScene, type IdSource } from '../core/model/scene';
import { routeFittedOf } from '../editor/panels/routeSections';
import { createStore } from '../editor/store/store';
import { EDITOR_SECTIONS } from './catalogue.editor';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

describe('the editor’s catalogue', () => {
  it('lists the route’s two sections in reading order: Line, then Lead', () => {
    expect(EDITOR_SECTIONS.route.map(({ id, title }) => ({ id, title }))).toEqual([
      { id: 'line', title: 'Line' },
      { id: 'lead', title: 'Lead' },
    ]);
  });

  it('has each route section draw its own feature’s controls from the route’s settings', () => {
    const store = createStore({ project: { scene: newScene(counter('route')), images: [] }, nextId: counter('new') });
    const fitted = routeFittedOf(store, 'route-1');
    const [line, lead] = EDITOR_SECTIONS.route.map((section) => renderToStaticMarkup(section.draw(fitted)));
    expect(line).toContain('id="line-colour"');
    expect(line).not.toContain('id="lead-');
    expect(lead).toContain('id="lead-visible"');
    expect(lead).not.toContain('id="line-');
  });

  it('keeps the scene’s sections as stage 3 listed them', () => {
    expect(EDITOR_SECTIONS.scene.map(({ id, title, slot }) => ({ id, title, slot }))).toEqual([
      { id: 'background', title: 'Background', slot: 'panels' },
      { id: 'timing', title: 'Timing', slot: 'panels' },
      { id: 'video-export', title: 'Video export', slot: 'exportPanel' },
    ]);
  });
});
