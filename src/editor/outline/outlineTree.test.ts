// CORE-07 stage 4: what the outline draws (react-dom/server, no page): at rest, one closed row, and each kind of row's
// states and words. Its keys, focus and presses are the accessibility run's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createStore } from '../store/store';
import { Outline, TreeRow } from './Outline';
import { outlineKey } from './outlineKeys';
import { outlineRows, SCENE_KEY } from './outlineRows';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

/** A store of one route, `R`, of one stop, `S`, both chosen. */
function storeOf(routes = 1) {
  const ids = counter('n');
  const stop = { ...newPoint(ids, { x: 0.25, y: 0.5, kind: 'stop' }), id: 'S', label: 'Market', pauseMs: 0 };
  const route = { ...newRoute(ids), id: 'R', points: [stop], leadStart: 'S' };
  const project = { scene: { ...newScene(ids), routes: routes === 0 ? [] : [route] }, images: [] };
  const store = createStore({ project, nextId: counter('new') });
  if (routes > 0) store.select({ route: 'R', points: ['S'] });
  return store;
}
const draw = (store: ReturnType<typeof storeOf>) =>
  renderToStaticMarkup(
    createElement(Outline, {
      store,
      subscribe: (listener) => store.subscribe(listener),
      announce: () => undefined,
      withdraw: () => undefined,
    }),
  );
const tagOf = (html: string, role: string) => new RegExp(`<div[^>]*role="${role}"[^>]*>`).exec(html)?.[0] ?? '';
const nothing = () => undefined;

describe('the outline, as it draws', () => {
  it('at rest is one closed row, “Scene”, the tab stop, in a tree the heading names; no help, one button', () => {
    const html = draw(storeOf());
    const tree = tagOf(html, 'tree');
    expect(tree).toContain('aria-labelledby="outline-heading"');
    expect(tree).toContain('aria-multiselectable="true"');
    expect(tree).not.toContain('aria-describedby');
    expect(html.match(/role="treeitem"/g)).toHaveLength(1);
    const row = tagOf(html, 'treeitem');
    for (const state of ['aria-level="1"', 'aria-posinset="1"', 'aria-setsize="1"', 'aria-expanded="false"', 'tabindex="0"']) {
      expect(row).toContain(state);
    }
    // The scene is never chosen, so it says nothing of it.
    expect(row).not.toContain('aria-selected');
    // CORE-07 stage 6 (the owner's change to CORE-07.A23, "Always show Add route"): the one button, on, with no line.
    expect(html.replace(/<[^>]*>/g, '')).toBe('SceneAdd route');
    expect(html.match(/<button[^>]*>/g)).toHaveLength(1);
    expect(html).toMatch(/<button id="outline-add-route"[^>]*>Add route<\/button>/);
    expect(html.match(/<button[^>]*>/g)?.join()).not.toMatch(/disabled|aria-describedby/);
    expect(html).not.toMatch(/<p[ >]/);
  });

  it('with no routes the one row has nothing to open, and says so', () => {
    const html = draw(storeOf(0));
    expect(tagOf(html, 'treeitem')).not.toContain('aria-expanded');
    expect(html).not.toContain('<svg');
    // CORE-07 stage 5: and under it, the way to the first.
    expect(html.replace(/<[^>]*>/g, '')).toBe(
      'Scene(no routes)No routes yet. Add a route, then its points.Add route',
    );
    expect(html.match(/<button[^>]*>/g)?.join()).not.toContain('disabled');
  });

  it('each row says its level, place, state and words; only a row that opens has an arrow, hidden from names', () => {
    const { project, selection } = storeOf().getState();
    const rows = outlineRows(project, selection, new Set([SCENE_KEY, outlineKey('route', 'R')]));
    const [, route = '', stop = ''] = rows.map((row) =>
      renderToStaticMarkup(createElement(TreeRow, { row, tab: false, onFocus: nothing, onClick: nothing, onKeyDown: nothing })),
    );
    for (const state of ['aria-level="2"', 'aria-expanded="true"', 'aria-selected="true"', 'tabindex="-1"']) {
      expect(tagOf(route, 'treeitem')).toContain(state);
    }
    expect(route).toMatch(/<span class="rp-outline-arrow" aria-hidden="true"><svg/);
    expect(route.replace(/<[^>]*>/g, '')).toBe('Route 1(1 point)');
    expect(tagOf(stop, 'treeitem')).toContain('aria-level="3"');
    expect(tagOf(stop, 'treeitem')).toContain('aria-selected="true"');
    expect(tagOf(stop, 'treeitem')).not.toContain('aria-expanded');
    expect(stop).not.toContain('rp-outline-arrow');
    expect(stop.replace(/<[^>]*>/g, '')).toBe('Stop 1, Market(25% across, 50% down, no pause)');
  });
});
