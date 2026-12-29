// CORE-07 stage 6: what "Rename stop" and "Stop settings" act on and say, on real projects: which is off, and why, in
// the line that describes them. v3's outline offered a waypoint's name and pause in a form under its own row
// (v3/tests/sceneOutline.test.js:438, 652); v4 names the stop through the points list's rename and keeps the settings
// in their one home, the stop panel.
import { describe, expect, it } from 'vitest';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Route } from '../../core/model/scene';
import { NOTHING_SELECTED } from '../store/selection';
import { stopNow } from './stopNow';

const ids = ((): IdSource => {
  let n = 0;
  return () => `n${String((n += 1))}`;
})();

/** Route `id` of a stop A, a bend B and a stop C, joined A, B, C. */
function abc(id: string): Route {
  const point = (name: string, kind: 'stop' | 'bend') => ({ ...newPoint(ids, { x: 0.5, y: 0.5, kind }), id: name });
  const points = [point('C', 'stop'), { ...point('A', 'stop'), label: 'Market' }, point('B', 'bend')];
  return { ...newRoute(ids), id, points, lines: [newLine(ids, 'A', 'B'), newLine(ids, 'B', 'C')], leadStart: 'A' };
}
const project = { scene: { ...newScene(ids), routes: [abc('R'), abc('Q')] }, images: [] };

describe('what Rename stop and Stop settings act on', () => {
  it('no route chosen: both are off, and the line says what to choose', () => {
    expect(stopNow(project, NOTHING_SELECTED)).toEqual({
      words: 'Choose a stop above to rename it or to change its settings.',
      rename: null,
      settings: false,
    });
  });

  it('a route chosen and none of its points: Stop settings goes to every stop’s; nothing to rename', () => {
    expect(stopNow(project, { route: 'Q', points: [] })).toEqual({
      words: 'Choose one stop alone to rename it. Stop settings goes to the settings of every stop of Route 2.',
      rename: null,
      settings: true,
    });
  });

  it('one stop chosen: both act on it, named by its row and never by its label', () => {
    expect(stopNow(project, { route: 'R', points: ['C'] })).toEqual({
      words: 'Rename stop gives Stop 3 its label. Stop settings goes to the marker, label and pause of Stop 3.',
      rename: 'C',
      settings: true,
    });
    expect(stopNow(project, { route: 'R', points: ['A'] }).words).not.toContain('Market');
  });

  it('one bend chosen: it has no label, and Stop settings goes to every stop’s, as the stop panel shows', () => {
    expect(stopNow(project, { route: 'R', points: ['B'] })).toEqual({
      words: 'A bend has no label. Stop settings goes to the settings of every stop of Route 1.',
      rename: null,
      settings: true,
    });
  });

  it('several chosen: none is renamed; Stop settings goes to the stops among them', () => {
    expect(stopNow(project, { route: 'R', points: ['A', 'B', 'C'] })).toEqual({
      words: 'Choose one stop alone to rename it. Stop settings goes to the settings of the 2 stops chosen.',
      rename: null,
      settings: true,
    });
    expect(stopNow(project, { route: 'R', points: ['B', 'C'] }).words).toBe(
      'Choose one stop alone to rename it. Stop settings goes to the marker, label and pause of Stop 3.',
    );
  });

  it('a point no longer on the route counts for nothing', () => {
    expect(stopNow(project, { route: 'R', points: ['gone'] })).toMatchObject({ rename: null, settings: true });
  });
});
