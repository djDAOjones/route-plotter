// FEAT-03, stage 1: what the reveal is at each moment, reached from a saved setting. A route holding the feature is
// saved as data (JSON), opened by the scene's own check at open with this one declaration handed in, and evaluated by
// the module's own `evaluate`. The expected numbers are worked out by hand from v3's rules (named by line below), never
// taken from this code's output. What is drawn from them is in ../draw/reveal.test.ts.
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import type { AddedRouteInput, NoSettings } from '../../../core/feature/contract';
import type { Added } from '../../../core/model/added';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { defaultsOf, type Values } from '../../../core/schema/field';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { REVEAL_BACKGROUND, spotlightRadii } from './reveal';

const ADDED: Added = { route: { [REVEAL_BACKGROUND.id]: REVEAL_BACKGROUND }, scene: {} };
type Settings = Values<typeof REVEAL_BACKGROUND.settings.of>;
type Input = AddedRouteInput<typeof REVEAL_BACKGROUND.settings.of, NoSettings, NoSettings>;

/** The places of a route's points, each joined to the one before it but where `joins` says otherwise. */
interface Plan {
  readonly places: readonly (readonly [number, number])[];
  readonly joins?: readonly (readonly [number, number])[];
  readonly lead?: Partial<Route['settings']['lead']>;
  readonly colour?: string;
}

const ROW: Plan = { places: [[0.1, 0.5], [0.3, 0.5], [0.5, 0.5]] };

/** The verdict at open on a saved scene of one route holding the feature with these settings. */
function opening(plan: Plan, settings: unknown) {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = plan.places.map(([x, y]) => ({ ...newPoint(nextId, { x, y, kind: 'stop' }), pauseMs: 0 }));
  const joins = plan.joins ?? plan.places.slice(1).map((_, i) => [i, i + 1] as const);
  const lines = joins.map(([from, to]) => ({
    ...newLine(nextId, points[from]?.id ?? '', points[to]?.id ?? ''),
    ...(plan.colour === undefined ? {} : { colour: plan.colour }),
  }));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const lead = { ...plain.settings.lead, timing: 'total time', totalTimeMs: 4_000, ...plan.lead };
  const features = { [REVEAL_BACKGROUND.id]: settings };
  const route = { ...plain, settings: { ...plain.settings, lead }, features };
  const saved: unknown = JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] }));
  return checkScene(saved, [], ADDED);
}

function opened(plan: Plan): Route {
  const verdict = opening(plan, defaultsOf(REVEAL_BACKGROUND.settings.of));
  if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
  const [only] = verdict.value.routes;
  if (only === undefined) throw new Error('no route opened');
  return only;
}

function inputAt(route: Route, timeMs: number, own: Partial<Settings> = {}): Input {
  const timeline = composeTimeline(route, 1);
  return {
    settings: { ...defaultsOf(REVEAL_BACKGROUND.settings.of), ...own },
    core: route.settings,
    route: { shape: route, timeline },
    own: { point: () => ({}), line: () => ({}) },
    aspect: 1,
    seed: 1,
    scale: 1,
    lessMotion: false,
    timeMs,
    lead: leadAt(timeline, timeMs),
  };
}

function revealAt(route: Route, timeMs: number, own: Partial<Settings> = {}) {
  const result = REVEAL_BACKGROUND.evaluate(inputAt(route, timeMs, own));
  if (!result.ok) throw new Error(result.reason);
  return result.value;
}

/** Places to three decimals, since a head part way along a line is worked out between two samples. */
const rounded = (places: readonly { readonly x: number; readonly y: number }[]) =>
  places.map(({ x, y }) => [Number(x.toFixed(3)), Number(y.toFixed(3))]);

describe('what is saved', () => {
  test('its defaults are v3’s: a spotlight a tenth of the frame’s mean side, with a hard edge', () => {
    // v3/src/config/constants.js:276 and :283, SPOTLIGHT_SIZE_DEFAULT and SPOTLIGHT_FEATHER_DEFAULT.
    expect(defaultsOf(REVEAL_BACKGROUND.settings.of)).toEqual({ spotlightSize: 10, spotlightSoftness: 0 });
  });

  test.each([
    [{ spotlightSize: 1, spotlightSoftness: 0 }],
    [{ spotlightSize: 25, spotlightSoftness: 100 }],
    [{ spotlightSize: 12.5, spotlightSoftness: 33.3 }],
  ])('opens %j and holds it as saved', (settings) => {
    const verdict = opening(ROW, settings);
    expect(verdict.ok && verdict.value.routes[0]?.features).toEqual({ [REVEAL_BACKGROUND.id]: settings });
  });

  test.each([
    ['spotlightSize', { spotlightSize: 0.9, spotlightSoftness: 0 }],
    ['spotlightSize', { spotlightSize: 25.1, spotlightSoftness: 0 }],
    ['spotlightSoftness', { spotlightSize: 10, spotlightSoftness: -1 }],
    ['spotlightSoftness', { spotlightSize: 10, spotlightSoftness: 100.1 }],
    ['spotlightSoftness', { spotlightSize: 10 }],
  ])('refuses a %s outside v3’s range, or missing, by its place: %j', (name, settings) => {
    const verdict = opening(ROW, settings);
    if (verdict.ok) throw new Error('it opened');
    const place = expect.stringContaining(`${REVEAL_BACKGROUND.id}.${name}`) as unknown;
    expect(verdict.problems.map(({ path }) => path)).toEqual([place]);
  });
});

describe('where the spotlight is', () => {
  test('at the lead, along the line and at its last stop, where it stays', () => {
    const route = opened(ROW);
    // Two equal lines in 4 s: half way along the first at 1 s, at the middle stop at 2 s, at the last at 4 s.
    expect(rounded(revealAt(route, 1_000).at)).toEqual([[0.2, 0.5]]);
    expect(rounded(revealAt(route, 2_000).at)).toEqual([[0.3, 0.5]]);
    expect(rounded(revealAt(route, 4_000).at)).toEqual([[0.5, 0.5]]);
    expect(rounded(revealAt(route, 60_000).at)).toEqual([[0.5, 0.5]]);
  });

  test('nowhere until the lead has set off, however late it starts', () => {
    const late = opened({ ...ROW, lead: { startsAtMs: 1_500 } });
    expect(revealAt(late, 0).at).toEqual([]);
    expect(revealAt(late, 1_500).at).toEqual([]);
    expect(revealAt(late, 1_600).at).toHaveLength(1);
  });

  test('at every head where the route branches, as the lead is drawn at every one', () => {
    const fork = opened({ places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] });
    const { at } = revealAt(fork, 3_900);
    expect(at).toHaveLength(2);
    expect(at.map(({ y }) => y < 0.5)).toEqual([true, false]);
  });

  test('at a lead that is hidden, and along a stretch with no colour: the document reveal hides both', () => {
    const shown = revealAt(opened(ROW), 1_000);
    expect(revealAt(opened({ ...ROW, lead: { visible: false } }), 1_000)).toEqual(shown);
    expect(revealAt(opened({ ...ROW, colour: 'none' }), 1_000)).toEqual(shown);
  });

  test('nowhere on a route with no points, or with one point and nowhere to go', () => {
    expect(revealAt(opened({ places: [] }), 1_000).at).toEqual([]);
    expect(revealAt(opened({ places: [[0.5, 0.5]] }), 1_000).at).toEqual([]);
  });

  test('the same at a moment whether played to or jumped to, forwards or back', () => {
    // v3/tests/visibilityRevealMasks.test.js:405, seek equals play.
    const route = opened(ROW);
    const moments = [0, 400, 1_300, 2_000, 3_999, 5_000];
    const played = moments.map((ms) => revealAt(route, ms));
    const back = [...moments].reverse().map((ms) => revealAt(route, ms)).reverse();
    expect(back).toEqual(played);
  });

  test('never a throw, whatever the moment and the settings (TST-03.4)', () => {
    const routes = [opened(ROW), opened({ places: [] }), opened({ places: [[0.5, 0.5]] })];
    const moment = fc.oneof(fc.double(), fc.constantFrom(NaN, Infinity, -Infinity, -1, 0));
    const size = fc.double({ min: 1, max: 25, noNaN: true });
    const softness = fc.double({ min: 0, max: 100, noNaN: true });
    fc.assert(
      fc.property(fc.constantFrom(...routes), moment, size, softness, (route, ms, spotlightSize, spotlightSoftness) => {
        const { at } = revealAt(route, ms, { spotlightSize, spotlightSoftness });
        expect(at.every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
      }),
    );
  });
});

describe('how large it is', () => {
  /** The two radii on a frame for these settings, read through the module's own evaluation. */
  const radii = (width: number, height: number, own: Partial<Settings> = {}) =>
    spotlightRadii(revealAt(opened(ROW), 1_000, own), { width, height });

  test('its size is a share of the frame’s mean side, whichever way round the frame is', () => {
    // v3/src/services/RenderingService.js:957: (200 + 100) / 2 × 10% = 15.
    expect(radii(200, 100)?.outer).toBeCloseTo(15, 9);
    expect(radii(100, 200)?.outer).toBeCloseTo(15, 9);
    expect(radii(1920, 1080, { spotlightSize: 25 })?.outer).toBeCloseTo(375, 9);
  });

  test('its softness is a share of its radius, from the edge in', () => {
    // v3/tests/visibilityRevealMasks.test.js:307: 50% of 15 leaves 7.5 whole.
    expect(radii(200, 100, { spotlightSoftness: 50 })?.inner).toBeCloseTo(7.5, 9);
    expect(radii(200, 100, { spotlightSoftness: 100 })?.inner).toBeCloseTo(0, 9);
  });

  test('with no softness it still leaves half a pixel to paint, or it would paint nothing (BUG-02)', () => {
    // v3/tests/revealTrail.test.js:112: a gradient between two equal circles paints nothing at all.
    expect(radii(240, 240)).toEqual({ inner: 23.5, outer: 24 });
    // A softness finer than half a pixel is read as none.
    expect(radii(240, 240, { spotlightSoftness: 1 })?.inner).toBe(23.5);
  });

  test('smaller than half a pixel it is soft to its centre, never inside out', () => {
    expect(radii(4, 4, { spotlightSize: 1 })).toEqual({ inner: 0, outer: 0.04 });
  });

  const sizeless = [[0, 0], [NaN, 100], [Infinity, 100], [-10, -10]] as const;
  test.each(sizeless)('there is none on a frame of %d by %d', (width, height) => {
    expect(radii(width, height)).toBeNull();
  });
});

test('it adds no time of its own: the lead’s walk is counted already', () => {
  expect(REVEAL_BACKGROUND.end(inputAt(opened(ROW), 0))).toBeNull();
});
