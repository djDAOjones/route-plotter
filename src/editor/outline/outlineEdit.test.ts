// CORE-07 stage 6: what stands under the tree, as it draws (react-dom/server, no page): "Add route" alone while
// "Scene" is closed (the owner's change to CORE-07.A23); with it open, the two buttons that reach a stop's label and
// settings, the lines of the one chosen point, and the join of two. Their keys, focus and presses are the
// accessibility run's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { newLine, newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { STOP_SETTINGS_ID } from '../panels/StopPanel';
import type { Selection } from '../store/selection';
import { createStore } from '../store/store';
import { OutlineEdit } from './OutlineEdit';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

/** Route `R`: stop A to bend B to stop C, and stop D alone, every stop labelled `label`; `held` lines in the project in
 *  all, those past the route's two on a second route. */
function storeOf(selection: Selection, label: string, held: number) {
  const ids = counter('n');
  const point = (id: string, kind: 'stop' | 'bend') => ({
    ...newPoint(ids, { x: 0.5, y: 0.5, kind }),
    id,
    ...(kind === 'stop' ? { label } : {}),
  });
  const points = [point('A', 'stop'), point('B', 'bend'), point('C', 'stop'), point('D', 'stop')];
  const lines = [{ ...newLine(ids, 'A', 'B'), id: 'ab' }, { ...newLine(ids, 'B', 'C'), id: 'bc' }];
  const route = { ...newRoute(ids), id: 'R', points, lines, leadStart: 'A' };
  // A second route of points each joined to every one before it, until the project holds `held` lines.
  const more = Array.from({ length: Math.ceil(Math.sqrt(2 * held)) + 1 }, (_, n) => point(`P${String(n)}`, 'stop'));
  const pairs = more.flatMap((to, n) => more.slice(0, n).map((from) => [from.id, to.id] as const));
  const joined = pairs.slice(0, held - 2).map(([from, to]) => newLine(ids, from, to));
  const other = { ...newRoute(ids), points: more, lines: joined, leadStart: 'P0' };
  const routes = held > 2 ? [route, other] : [route];
  const store = createStore({ project: { scene: { ...newScene(ids), routes }, images: [] }, nextId: ids });
  store.select(selection);
  return store;
}
const nothing = () => undefined;
function draw(
  selection: Selection,
  whole = true,
  renaming: ReturnType<typeof createElement> | null = null,
  label = '',
  held = 2,
) {
  const store = storeOf(selection, label, held);
  const { project } = store.getState();
  const props = { store, project, selection, announce: nothing, whole, added: nothing, gone: nothing, rename: nothing };
  return renderToStaticMarkup(createElement(OutlineEdit, { ...props, renaming }));
}
/** Each button drawn: its id, an asterisk where it is off, and its words. */
const buttons = (html: string) =>
  [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].map(
    ([, tag = '', words = '']) =>
      `${/id="([^"]*)"/.exec(tag)?.[1] ?? ''}${tag.includes('disabled') ? '*' : ''}: ${words}`,
  );
const A = { route: 'R', points: ['A'] };

describe('the outline’s editing, as it draws', () => {
  it('with “Scene” closed draws “Add route” alone, and the open rename if there is one', () => {
    expect(buttons(draw(A, false))).toEqual(['outline-add-route: Add route']);
    expect(draw(A, false)).not.toMatch(/<p[ >]|<select|<input/);
    const html = draw(A, false, createElement('textarea', { id: 'outline-rename' }));
    expect(html).toContain('<div class="rp-outline-rename"><textarea id="outline-rename"></textarea></div>');
  });

  it('one stop chosen: Rename stop and Stop settings are on, described by their own line; then its lines', () => {
    const html = draw(A);
    expect(buttons(html)).toEqual([
      'outline-add-route: Add route',
      'outline-add-point: Add point',
      'outline-delete-point: Delete point',
      'outline-delete-route: Delete route',
      'outline-rename-stop: Rename stop',
      'outline-stop-settings: Stop settings',
      'outline-line-direction: Make line two-way',
      'outline-line-reverse: Reverse line',
      'outline-line-hide: Hide line',
    ]);
    expect(html).toContain(
      '<p id="outline-stop-now" class="rp-outline-help">Rename stop gives Stop 1 its label. Stop settings goes to ' +
        'the marker, label and pause of Stop 1.</p>',
    );
    for (const id of ['outline-rename-stop', 'outline-stop-settings']) {
      expect(html).toMatch(new RegExp(`<button[^>]*aria-describedby="outline-stop-now"[^>]*id="${id}"`));
    }
    expect(html).toMatch(/<label[^>]*for="outline-line"[^>]*>Line<\/label>/);
    expect([...html.matchAll(/<option[^>]*value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(([, id, text]) => [id, text]))
      .toEqual([['ab', 'To Bend 2']]);
    // The panel the second button goes to is found by the id the panel gives its group.
    expect(STOP_SETTINGS_ID).toBe('stop-settings');
  });

  it('a bend chosen: Rename stop is off; both its lines are in the select, the first picked', () => {
    const html = draw({ route: 'R', points: ['B'] });
    expect(buttons(html).slice(4, 6)).toEqual([
      'outline-rename-stop*: Rename stop',
      'outline-stop-settings: Stop settings',
    ]);
    expect([...html.matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map(([, text]) => text)).toEqual([
      'From Stop 1',
      'To Stop 3',
    ]);
    expect(html).toMatch(/<option[^>]*value="ab"[^>]*selected=""/);
  });

  it('a point with no lines draws no select and no line buttons', () => {
    const html = draw({ route: 'R', points: ['D'] });
    expect(html).not.toContain('<select');
    expect(buttons(html)).toHaveLength(6);
  });

  it('two points chosen: the join, named from the first chosen to the second; no place, no lines', () => {
    const html = draw({ route: 'R', points: ['D', 'A'] });
    expect(buttons(html).slice(4)).toEqual([
      'outline-rename-stop*: Rename stop',
      'outline-stop-settings: Stop settings',
      'outline-join: Join Stop 4 to Stop 1',
    ]);
    expect(html).not.toMatch(/<select|<input|outline-join-reason/);
  });

  it('two joined already: the join is off and described by why', () => {
    const html = draw({ route: 'R', points: ['A', 'B'] });
    expect(buttons(html).at(-1)).toBe('outline-join*: Join Stop 1 to Bend 2');
    expect(html).toMatch(/<button[^>]*aria-describedby="outline-join-reason"[^>]*id="outline-join"/);
    expect(html).toContain(
      '<p id="outline-join-reason" class="rp-outline-help">Stop 1 and Bend 2 are joined already.</p>',
    );
  });

  // Codex's round 1 on the landing (3.1.2): a label is the author's words, in a language the page does not know, so
  // nothing drawn here may hold one without marking it; each names a point by its row, less its label.
  it('labels in French: the lines, the stops’ help and the join show none of their words', () => {
    const label = 'Le marché ouvre à huit heures';
    const chosen = [['A'], ['B'], ['C'], ['A', 'C'], ['A', 'B'], []];
    for (const points of chosen) {
      const html = draw({ route: 'R', points }, true, null, label);
      expect(html, points.join()).not.toMatch(/marché|heures/);
      expect(html, points.join()).toBe(draw({ route: 'R', points }));
    }
  });

  it('a project at its most lines: the join is off and described by why', () => {
    const html = draw({ route: 'R', points: ['D', 'A'] }, true, null, '', LIMITS.lines);
    expect(buttons(html).at(-1)).toBe('outline-join*: Join Stop 4 to Stop 1');
    expect(html).toContain(
      '<p id="outline-join-reason" class="rp-outline-help">A project holds at most 20,000 lines.</p>',
    );
  });

  it('no route chosen: the two stop buttons are off, and their line says what to choose', () => {
    const html = draw({ route: null, points: [] });
    expect(buttons(html).slice(4)).toEqual([
      'outline-rename-stop*: Rename stop',
      'outline-stop-settings*: Stop settings',
    ]);
    expect(html).toContain('Choose a stop above to rename it or to change its settings.');
  });
});
