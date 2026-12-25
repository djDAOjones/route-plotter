// CORE-07 stage 6: a rename as it draws (react-dom/server, no page). The list and the outline may each hold one open
// at a time (Rename.tsx), so each one's controls carry ids of their own, and those are the ids by which a save knows
// whether focus is in the rename it enters (`inRename`). Focus itself is the accessibility run's: the journeys
// `save-stopped-by-refused-rename` and `save-with-two-renames`.
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createStore } from '../store/store';
import { inRename, stopKey } from './listLogic';
import { useRename } from './Rename';

const ids = ((): IdSource => {
  let n = 0;
  return () => `n${String((n += 1))}`;
})();
const STOP = { ...newPoint(ids, { x: 0.5, y: 0.5, kind: 'stop' }), id: 'S', label: 'Market' };
const ROUTE = { ...newRoute(ids), id: 'R', points: [STOP], leadStart: 'S' };
const store = createStore({ project: { scene: { ...newScene(ids), routes: [ROUTE] }, images: [] }, nextId: ids });
const nothing = () => undefined;

/** One user of the rename, which opens it on the stop as it is first drawn. */
function Renamed({ prefix, where }: { readonly prefix: string; readonly where: string }) {
  const { start, view } = useRename({
    store,
    announce: nothing,
    withdraw: nothing,
    prefix,
    opening: 0,
    routeOf: (id) => (id === ROUTE.id ? ROUTE : undefined),
    where: () => where,
    back: nothing,
  });
  if (view === null) start(ROUTE.id, STOP.id);
  return view;
}

/** The controls drawn, in turn: each one's element, id and words, a field's being its label's. */
function controlsOf(html: string) {
  return [...html.matchAll(/<(textarea|button)([^>]*)>([^<]*)/g)].map(([, element, tag = '', words = '']) => {
    const id = /\sid="([^"]*)"/.exec(tag)?.[1] ?? '';
    const label = new RegExp(`<label[^>]*for="${id}"[^>]*>([^<]*)`).exec(html)?.[1];
    return { element, id, words: element === 'textarea' ? label : words };
  });
}

describe('the list’s rename and the outline’s, both open', () => {
  const html = renderToStaticMarkup(
    createElement(
      Fragment,
      null,
      createElement(Renamed, { prefix: 'stop-rename', where: '' }),
      createElement(Renamed, { prefix: 'outline-rename', where: ' of Route 1' }),
    ),
  );
  const controls = controlsOf(html);

  it('each draw a field with its own label and two buttons, every one with its own id', () => {
    expect(controls).toEqual([
      { element: 'textarea', id: 'stop-rename', words: 'Rename Stop 1' },
      { element: 'button', id: 'stop-rename-cancel', words: 'Cancel rename' },
      { element: 'button', id: 'stop-rename-line', words: 'New line' },
      { element: 'textarea', id: 'outline-rename', words: 'Rename Stop 1 of Route 1' },
      { element: 'button', id: 'outline-rename-cancel', words: 'Cancel rename' },
      { element: 'button', id: 'outline-rename-line', words: 'New line' },
    ]);
  });

  it('each mark the label’s own text as of a language not known, and none of the English round it (3.1.2)', () => {
    const marked = [...html.matchAll(/<(\w+)[^>]*\slang="([^"]*)"[^>]*>([^<]*)/g)].map(([, ...parts]) => parts);
    expect(marked).toEqual([
      ['textarea', '', 'Market'],
      ['textarea', '', 'Market'],
    ]);
  });

  it('each know their own drawn controls, and none of the other’s', () => {
    const known = (prefix: string) => controls.filter(({ id }) => inRename(prefix, id)).map(({ id }) => id);
    expect(known('stop-rename')).toEqual(controls.slice(0, 3).map(({ id }) => id));
    expect(known('outline-rename')).toEqual(controls.slice(3).map(({ id }) => id));
  });
});

it('two stops never share a key, whatever their ids hold, so each one’s rename is a field of its own', () => {
  const key = (route: string, point: string) => stopKey({ opening: 0, route, point });
  expect(key('A B', 'C')).not.toBe(key('A', 'B C'));
  expect(key('A","B', 'C')).not.toBe(key('A', 'B","C'));
});
