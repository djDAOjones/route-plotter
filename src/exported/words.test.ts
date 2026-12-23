// CORE-10 stage 2: the exported page's words: the summary of a scene, the words the editor also says, and the
// glossary, held on every word the page has.
import { describe, expect, test } from 'vitest';
import { RETIRED_WORDS } from '../adapters/io/fixtures';
import { Recorder } from '../adapters/render/recorder';
import { playLength, sceneTime } from '../core/clock/clock';
import { aspectOf } from '../core/geometry/units';
import { travelOrder } from '../core/model/commands/order';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import { routeTimeline } from '../core/timing/timeline';
import { formatTime as editorsTime } from '../editor/shell/timelineLogic';
import { WORDS as EDITORS } from '../editor/transport/transport';
import { CATALOGUE } from '../features/catalogue';
import { compose, contentEnd } from '../player/compose';
import { checkPage, SEED, type Page } from './frame';
import { numbersFrom } from './standins';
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

const SIZE = { width: 1920, height: 1080 };
const APPEARANCES = ['on', 'off', 'fade in', 'fade in and out'] as const;

/** A page of up to three routes, some forked, looped, cut or empty, whose labels, pauses, holds and length all vary. */
function anyPage(seed: number): Page {
  const next = numbersFrom(seed);
  const oneOf = <T,>(first: T, ...others: readonly T[]): T =>
    others[Math.floor(next() * (others.length + 1)) - 1] ?? first;
  const anyRoute = (): Route => {
    const points = Array.from({ length: Math.floor(next() * 7) }, (_, i) => ({
      ...newPoint(nextId, {
        x: 0.1 + 0.8 * next(), y: 0.1 + 0.8 * next(), kind: oneOf('stop', 'stop', 'stop', 'bend'),
      }),
      // One word, unlike every other, and not in the alphabet's order.
      label: oneOf('', ' ', ...Array<string>(8).fill(`${oneOf('a', 'm', 'z')}-${nextId()}-${String(i)}`)),
      labelAppearance: oneOf(null, null, null, null, ...APPEARANCES),
      pauseMs: oneOf(0, 0, 300, 1500),
    }));
    const lines = points.slice(1).flatMap((point, i) => {
      const from = points[next() < 0.7 ? i : Math.floor(next() * (i + 1))];
      return from === undefined || next() < 0.15 ? [] : [newLine(nextId, from.id, point.id)];
    });
    const route = newRoute(nextId);
    const { settings } = route;
    const labels = { ...settings.labels, appearance: oneOf(...APPEARANCES) };
    const lead = {
      ...settings.lead, startsAtMs: oneOf(0, 0, 400, 3000),
      timing: oneOf<'speed' | 'total time'>('speed', 'total time'),
      totalTimeMs: oneOf(500, 4000, 10_000), speed: oneOf(0.05, 0.2, 2),
    };
    const leadStart = (next() < 0.8 ? points[0] : points.at(-1))?.id ?? null;
    const saved = next() < 0.5 ? [...points].reverse() : points;
    return { ...route, points: saved, lines, leadStart, settings: { ...settings, labels, lead } };
  };
  const scene = sceneOf(Array.from({ length: oneOf(1, 2, 3) }, anyRoute), {
    length: oneOf<'fixed' | 'from content'>('fixed', 'from content'), fixedLengthMs: oneOf(700, 2500, 6000, 20_000),
    holdAtStartMs: oneOf(0, 500, 1000, 3000), holdAtEndMs: oneOf(0, 0, 2000),
  });
  const checked = checkPage({ scene, background: oneOf(null, { width: 800, height: 500 }), pictures: [] });
  if (!checked.ok) throw new Error(checked.problems.join('; '));
  return checked.page;
}

/** What a page's frames are drawn by, with only the labels drawn: the rest is not looked at, and takes the time. */
const LABELS_ALONE = {
  ...CATALOGUE,
  route: CATALOGUE.route.map((feature) => (feature.id === 'labels' ? feature : { ...feature, layers: {} })),
};

/** The labels a page draws at its first and last moments, at two between, and each time a lead gets to a point. */
function labelsDrawn({ scene, background }: Page, lengthMs: number, endMs: number): ReadonlySet<string> {
  const { clock } = scene.settings;
  const moments = [0, lengthMs / 3, (2 * lengthMs) / 3, lengthMs];
  for (const route of scene.routes) {
    for (const { arriveMs } of routeTimeline(route, aspectOf(background)).points.values()) {
      moments.push(sceneTime(clock, endMs, arriveMs));
    }
  }
  const surface = () => { throw new Error('no surface is needed'); };
  const drawn = new Set<string>();
  for (const sceneMs of new Set(moments)) {
    const recorder = new Recorder();
    compose(recorder, { scene, sceneMs, seed: SEED, size: SIZE, image: background, surface }, LABELS_ALONE);
    for (const call of recorder.take()) {
      const words = call.startsWith('fillText') ? /[amz]-id\d+-\d/.exec(call)?.[0] : undefined;
      if (words !== undefined) drawn.add(words);
    }
  }
  return drawn;
}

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

  test('lists the labels in the order the lead reaches them, not the saved order nor the alphabet’s', () => {
    const route = routeOf([{ label: 'Weir' }, { label: 'Gate' }, { label: 'Mill' }], (points) => [...points].reverse());
    expect(route.points.map(({ label }) => label)).toEqual(['Mill', 'Gate', 'Weir']);
    expect(summary(sceneOf([route]), 60_000).at(-1)).toEqual({ list: ['Weir', 'Gate', 'Mill'] });
  });

  test('lists every label the page draws at some moment and no other, over 400 scenes of many kinds', () => {
    let listed = 0;
    for (let seed = 1; seed <= 400; seed += 1) {
      const page = anyPage(seed);
      const { scene, background } = page;
      const endMs = contentEnd({ scene, seed: SEED, size: SIZE, image: background });
      const lengthMs = playLength(scene.settings.clock, endMs);
      const drawn = labelsDrawn(page, lengthMs, endMs);
      const lists = scene.routes.filter(({ points }) => points.length > 0).flatMap((route, i) => {
        const labels = new Map(route.points.map(({ id, label }) => [id, label]));
        const list = travelOrder(route).map((id) => labels.get(id) ?? '').filter((label) => drawn.has(label));
        return list.length === 0 ? [] : [{ text: `Route ${String(i + 1)}, labels in order:` }, { list }];
      });
      const [counts, ...rest] = summaryOf(page, lengthMs);
      expect(rest, `scene ${String(seed)}`).toEqual(lists);
      const { size } = drawn;
      const shows = size === 1 ? '1 stop shows a label.' : `${size === 0 ? 'No' : String(size)} stops show a label.`;
      expect(JSON.stringify(counts), `scene ${String(seed)}`).toContain(`. ${shows}"`);
      listed += size;
    }
    expect(listed, 'there were labels to compare').toBeGreaterThan(400);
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

  test('counts a fading label once it starts to show, before the lead is there, and not one that never does', () => {
    const places = [{ label: 'Gate' }, { label: 'Mill', x: 0.9 }, { label: 'Weir', labelAppearance: 'on' as const }];
    const whole = sceneOf([routeOf(places)]);
    const endMs = contentEnd({ scene: whole, seed: 1, size: { width: 1920, height: 1080 }, image: null });
    expect(endMs).toBeGreaterThan(1000);
    expect(summary(whole, endMs).at(-1)).toEqual({ list: ['Gate', 'Mill', 'Weir'] });
    // The lead gets to Mill 4 s after it sets off, and its label comes in over the half second before. So a scene that
    // stops 100 ms short leaves it part shown on the page, and one that stops 600 ms short never shows it.
    const cutAt = (fixedLengthMs: number) =>
      sceneOf([routeOf(places)], { length: 'fixed', fixedLengthMs, holdAtStartMs: 900 });
    expect(summary(cutAt(4800), 4800).at(-1)).toEqual({ list: ['Gate', 'Mill', 'Weir'] });
    expect(summary(cutAt(4300), 4300).at(-1)).toEqual({ list: ['Gate', 'Weir'] });
    // The first stop's label shows from the scene's start, before its lead sets off, and with nowhere for it to go.
    const late = routeOf(places);
    const setsOff = { ...late, settings: { ...late.settings, lead: { ...late.settings.lead, startsAtMs: 5000 } } };
    const soonOver = sceneOf([setsOff], { length: 'fixed', fixedLengthMs: 1000 });
    expect(summary(soonOver, 1000).at(-1)).toEqual({ list: ['Gate', 'Weir'] });
    const route = routeOf(places.slice(0, 2));
    expect(summary(sceneOf([{ ...route, lines: [] }]), 60_000).at(-1)).toEqual({ list: ['Gate'] });
  });

  test('counts the last label when the scene ends as the lead gets to it, however its times are rounded', () => {
    const stops = [{ label: 'Gate', x: 0.13, y: 0.21 }, { label: 'Mill', pauseMs: 0 }];
    for (let i = 0; i < 200; i += 1) {
      const route = routeOf([stops[0] ?? {}, { ...stops[1], x: 0.3 + i / 300, y: 0.7 }]);
      const scene = sceneOf([route], { length: 'from content', holdAtStartMs: 500, holdAtEndMs: 0 });
      const lengthMs = playLength(scene.settings.clock, contentEnd({ scene, seed: SEED, size: SIZE, image: null }));
      expect(summary(scene, lengthMs).at(-1), String(i)).toEqual({ list: ['Gate', 'Mill'] });
    }
  });

  test('a route with no label to list keeps its number, so the next is still called by its own', () => {
    const blocks = summary(sceneOf([routeOf([{}, {}]), routeOf([{ label: 'Gate' }])]));
    expect(blocks.slice(1)).toEqual([{ text: 'Route 2, labels in order:' }, { list: ['Gate'] }]);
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
