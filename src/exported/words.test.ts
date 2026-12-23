// CORE-10 stage 2: the exported page's words: the summary of a scene, the words the editor also says, and the
// glossary, held on every word the page has.
import { describe, expect, test } from 'vitest';
import { RETIRED_WORDS } from '../adapters/io/fixtures';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import { formatTime as editorsTime } from '../editor/shell/timelineLogic';
import { WORDS as EDITORS } from '../editor/transport/transport';
import { contentEnd } from '../player/compose';
import { FAILURES, formatTime, MARKUP, movedTo, NO_SUMMARY, PLAY_BUTTON, SPEEDS, SPOKEN, summaryOf } from './words';

let n = 0;
const nextId = () => `id${++n}`;

type Point = Route['points'][number];

/** A route along the places given, in travel order, a tenth of the picture apart; its points in `saved`'s order. */
function routeOf(places: readonly Partial<Point>[], saved: (points: Point[]) => Point[] = (points) => points): Route {
  const points = places.map((place, i) => ({
    ...newPoint(nextId, { x: (i + 1) / 10, y: 0.5, kind: 'stop' }), ...place,
  }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  return { ...newRoute(nextId), points: saved(points), lines, leadStart: points[0]?.id ?? null };
}

const sceneOf = (routes: Route[], clock: Partial<Scene['settings']['clock']> = {}): Scene => {
  const scene = newScene(nextId);
  return { ...scene, routes, settings: { ...scene.settings, clock: { ...scene.settings.clock, ...clock } } };
};

const summary = (scene: Scene, lengthMs = 12_900) => summaryOf({ scene, background: null }, lengthMs);
const withLabels = (route: Route, appearance: Route['settings']['labels']['appearance']): Route =>
  ({ ...route, settings: { ...route.settings, labels: { ...route.settings.labels, appearance } } });

describe('the summary', () => {
  test('gives the length, the counts and how many stops show a label, then each route’s labels', () => {
    const first = routeOf([{ label: 'Gate' }, { kind: 'bend' }, { label: ' Mill ' }, {}]);
    const second = routeOf([{ label: 'Weir' }, {}]);
    expect(summary(sceneOf([first, second]), 60_000)).toEqual([
      { text: 'Scene length: 1:00. 2 routes, 5 stops, 1 bend. 3 stops show a label.' },
      { text: 'Route 1, labels in order:' }, { list: ['Gate', 'Mill'] },
      { text: 'Route 2, labels in order:' }, { list: ['Weir'] },
    ]);
  });

  test('says one of a thing as one, and none as none', () => {
    expect(summary(sceneOf([routeOf([{ label: 'Gate' }])]))[0]).toEqual({
      text: 'Scene length: 0:12. 1 route, 1 stop, 0 bends. 1 stop shows a label.',
    });
    const text = 'Scene length: 0:12. 0 routes, 0 stops, 0 bends. No stops show a label.';
    expect(summary(sceneOf([]))).toEqual([{ text }]);
  });

  test('lists the labels in the order the lead reaches them, not the order they are saved in', () => {
    const route = routeOf([{ label: 'Gate' }, { label: 'Mill' }, { label: 'Weir' }], (points) => [...points].reverse());
    expect(route.points.map(({ label }) => label)).toEqual(['Weir', 'Mill', 'Gate']);
    expect(summary(sceneOf([route]), 60_000).at(-1)).toEqual({ list: ['Gate', 'Mill', 'Weir'] });
  });

  test('leaves out a label that does not show: off for the route or the stop, blank, or on a bend', () => {
    const route = routeOf([
      { label: 'Shown' }, { label: 'Off', labelAppearance: 'off' }, { label: '  ' },
      { label: 'On a bend', kind: 'bend' },
    ]);
    expect(summary(sceneOf([route]), 60_000).at(-1)).toEqual({ list: ['Shown'] });
    const off = withLabels(routeOf([{ label: 'Off' }, { label: 'Its own', labelAppearance: 'on' }]), 'off');
    expect(summary(sceneOf([off]), 60_000).at(-1)).toEqual({ list: ['Its own'] });
  });

  test('leaves out a fading label the lead never gets to in the scene, but never the first stop’s', () => {
    const places = [{ label: 'Gate' }, { label: 'Mill' }, { label: 'Weir', labelAppearance: 'on' as const }];
    const whole = sceneOf([routeOf(places)]);
    const endMs = contentEnd({ scene: whole, seed: 1, size: { width: 1920, height: 1080 }, image: null });
    expect(endMs).toBeGreaterThan(1000);
    expect(summary(whole, endMs).at(-1)).toEqual({ list: ['Gate', 'Mill', 'Weir'] });
    const cut = sceneOf([routeOf(places)], { length: 'fixed', fixedLengthMs: 1000, holdAtStartMs: 900 });
    expect(summary(cut, 1000).at(-1)).toEqual({ list: ['Gate', 'Weir'] });
    // The first stop's label shows from the scene's start, before its lead sets off, and with nowhere for it to go.
    const late = routeOf(places);
    const setsOff = { ...late, settings: { ...late.settings, lead: { ...late.settings.lead, startsAtMs: 5000 } } };
    const soonOver = sceneOf([setsOff], { length: 'fixed', fixedLengthMs: 1000 });
    expect(summary(soonOver, 1000).at(-1)).toEqual({ list: ['Gate', 'Weir'] });
    const route = routeOf(places.slice(0, 2));
    expect(summary(sceneOf([{ ...route, lines: [] }]), 60_000).at(-1)).toEqual({ list: ['Gate'] });
  });

  test('neither counts nor numbers a route with no points', () => {
    const blocks = summary(sceneOf([newRoute(nextId), routeOf([{ label: 'Gate' }])]));
    expect(blocks[0]).toEqual({ text: 'Scene length: 0:12. 1 route, 1 stop, 0 bends. 1 stop shows a label.' });
    expect(blocks[1]).toEqual({ text: 'Route 1, labels in order:' });
  });
});

describe('the words', () => {
  test('are the editor’s own where the editor says the same thing', () => {
    // The page has nothing to add points to, so it never says how to make a scene playable.
    expect({ ...SPOKEN, nothingToPlay: EDITORS.nothingToPlay }).toEqual(EDITORS);
    for (const ms of [0, 999, 1000, 59_999, 60_000, 3_725_000]) expect(formatTime(ms)).toBe(editorsTime(ms));
  });

  test('are these, for the page’s markup, its times and its failures', () => {
    expect(Object.values(MARKUP)).toEqual([
      'Playback', 'Skip to start', 'Timeline', 'Playback speed', 'Scene summary', 'This page could not start.',
    ]);
    expect(PLAY_BUTTON).toEqual({ play: 'Play', pause: 'Pause' });
    expect(SPEEDS).toEqual([
      { value: 0.25, text: '0.25 times normal' }, { value: 0.5, text: '0.5 times normal' },
      { value: 1, text: 'Normal' },
      { value: 1.5, text: '1.5 times normal' }, { value: 2, text: '2 times normal' },
    ]);
    expect(movedTo(5400, 12_900)).toBe('Moved to 0:05 of 0:12');
    expect(FAILURES).toEqual({
      damaged: 'The route in this page is missing or damaged. Export it again from Route Plotter.',
      cannotDraw: 'This browser could not draw the route. Try a newer browser.',
    });
    expect(NO_SUMMARY).toBe('Scene summary unavailable.');
  });

  test('hold none of the glossary’s retired words, the summary’s own included', () => {
    const route = routeOf([{ label: 'Gate' }, { kind: 'bend' }]);
    const blocks = summary(sceneOf([route, routeOf([{}, {}])]));
    const all: string[] = [SPOKEN, PLAY_BUTTON, MARKUP, FAILURES].flatMap((words) => Object.values(words));
    all.push(NO_SUMMARY, movedTo(0, 1), ...SPEEDS.map(({ text }) => text));
    all.push(...blocks.flatMap((block) => ('text' in block ? [block.text] : [])));
    for (const words of all) {
      expect(words).not.toMatch(RETIRED_WORDS);
      expect(words, 'v3’s words for an area and its corners').not.toMatch(/\b(polygons?|vertex|vertices)\b/i);
    }
  });
});
