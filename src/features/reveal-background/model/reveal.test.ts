// FEAT-03, stage 1: what the reveal uncovers at each moment, reached from a saved setting. A route holding the feature
// is saved as data (JSON), opened by the scene's own check at open with this one declaration handed in, and evaluated
// by the module's own `evaluate`. The expected numbers are worked out by hand from v3's rules (named by line below),
// never taken from this code's output. What is drawn from them is in ../draw/reveal.test.ts.
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import type { AddedRouteInput, NoSettings } from '../../../core/feature/contract';
import type { Added } from '../../../core/model/added';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { defaultsOf, type Values } from '../../../core/schema/field';
import { headingOf, walkWidths } from '../../../core/timing/heading';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { courseOf } from './course';
import { REVEAL_BACKGROUND, revealRadii } from './reveal';

const ADDED: Added = { route: { [REVEAL_BACKGROUND.id]: REVEAL_BACKGROUND }, scene: {} };
type Settings = Values<typeof REVEAL_BACKGROUND.settings.of>;
type Input = AddedRouteInput<typeof REVEAL_BACKGROUND.settings.of, NoSettings, NoSettings>;

/** The places of a route's points, each joined to the one before it but where `joins` says otherwise. */
interface Plan {
  readonly places: readonly (readonly [number, number])[];
  readonly joins?: readonly (readonly [number, number])[];
  readonly lead?: Partial<Route['settings']['lead']>;
  readonly colour?: string;
  readonly pauseMs?: number;
}

const ROW: Plan = { places: [[0.1, 0.5], [0.3, 0.5], [0.5, 0.5]] };

/** The verdict at open on a saved scene of one route holding the feature with these settings. */
function opening(plan: Plan, settings: unknown) {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const pauseMs = plan.pauseMs ?? 0;
  const points = plan.places.map(([x, y]) => ({ ...newPoint(nextId, { x, y, kind: 'stop' }), pauseMs }));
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
const rounded = (heads: readonly { readonly at: { readonly x: number; readonly y: number } }[]) =>
  heads.map(({ at: { x, y } }) => [Number(x.toFixed(3)), Number(y.toFixed(3))]);

describe('what is saved', () => {
  const DEFAULTS = defaultsOf(REVEAL_BACKGROUND.settings.of);

  test('its defaults are v3’s: a hard-edged spotlight; a view 60° wide, a quarter of the diagonal, half fading', () => {
    // v3/src/config/constants.js:276, :283, :304, :309 and :314, the SPOTLIGHT_ and AOV_ defaults.
    expect(DEFAULTS).toEqual({
      shape: 'spotlight',
      spotlightSize: 10,
      spotlightSoftness: 0,
      viewAngle: 60,
      viewDistance: 25,
      viewDropOff: 50,
      stays: false,
      spotlightTrail: 100,
    });
  });

  test.each([
    [{ spotlightSize: 1, spotlightSoftness: 0, viewAngle: 1, viewDistance: 1, viewDropOff: 0 }],
    [{ spotlightSize: 25, spotlightSoftness: 100, viewAngle: 180, viewDistance: 100, viewDropOff: 100 }],
    [{ shape: 'angle of view', spotlightSize: 12.5, viewAngle: 33.3 }],
    [{ stays: true, spotlightTrail: 1 }],
    [{ stays: true, spotlightTrail: 62.5 }],
  ])('opens %j and holds it as saved', (some) => {
    const settings = { ...DEFAULTS, ...some };
    const verdict = opening(ROW, settings);
    expect(verdict.ok && verdict.value.routes[0]?.features).toEqual({ [REVEAL_BACKGROUND.id]: settings });
  });

  test.each([
    ['shape', { shape: 'square' }],
    ['spotlightSize', { spotlightSize: 0.9 }],
    ['spotlightSize', { spotlightSize: 25.1 }],
    ['spotlightSoftness', { spotlightSoftness: -1 }],
    ['spotlightSoftness', { spotlightSoftness: 100.1 }],
    ['spotlightSoftness', { spotlightSoftness: undefined }],
    ['viewAngle', { viewAngle: 0.9 }],
    ['viewAngle', { viewAngle: 180.1 }],
    ['viewDistance', { viewDistance: 0.9 }],
    ['viewDistance', { viewDistance: 100.1 }],
    ['viewDropOff', { viewDropOff: -1 }],
    ['viewDropOff', { viewDropOff: 100.1 }],
    ['spotlightTrail', { spotlightTrail: 0.9 }],
    ['spotlightTrail', { spotlightTrail: 100.1 }],
    ['stays', { stays: 'yes' }],
    ['stays', { stays: undefined }],
  ])('refuses a %s outside v3’s range, or missing, by its place: %j', (name, some) => {
    const verdict = opening(ROW, { ...DEFAULTS, ...some });
    if (verdict.ok) throw new Error('it opened');
    const place = expect.stringContaining(`${REVEAL_BACKGROUND.id}.${name}`) as unknown;
    expect(verdict.problems.map(({ path }) => path)).toEqual([place]);
  });
});

describe('where the spotlight is', () => {
  test('at the lead, along the line and at its last stop, where it stays', () => {
    const route = opened(ROW);
    // Two equal lines in 4 s: half way along the first at 1 s, at the middle stop at 2 s, at the last at 4 s.
    expect(rounded(revealAt(route, 1_000).heads)).toEqual([[0.2, 0.5]]);
    expect(rounded(revealAt(route, 2_000).heads)).toEqual([[0.3, 0.5]]);
    expect(rounded(revealAt(route, 4_000).heads)).toEqual([[0.5, 0.5]]);
    expect(rounded(revealAt(route, 60_000).heads)).toEqual([[0.5, 0.5]]);
  });

  test('nowhere until the lead has set off, however late it starts', () => {
    const late = opened({ ...ROW, lead: { startsAtMs: 1_500 } });
    expect(revealAt(late, 0).heads).toEqual([]);
    expect(revealAt(late, 1_500).heads).toEqual([]);
    expect(revealAt(late, 1_600).heads).toHaveLength(1);
  });

  test('at every head where the route branches, as the lead is drawn at every one', () => {
    const fork = opened({ places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] });
    const { heads } = revealAt(fork, 3_900);
    expect(heads).toHaveLength(2);
    expect(heads.map(({ at }) => at.y < 0.5)).toEqual([true, false]);
  });

  test('at a lead that is hidden, and along a stretch with no colour: the document reveal hides both', () => {
    const shown = revealAt(opened(ROW), 1_000);
    expect(revealAt(opened({ ...ROW, lead: { visible: false } }), 1_000)).toEqual(shown);
    expect(revealAt(opened({ ...ROW, colour: 'none' }), 1_000)).toEqual(shown);
  });

  test('nowhere on a route with no points, or with one point and nowhere to go', () => {
    expect(revealAt(opened({ places: [] }), 1_000).heads).toEqual([]);
    expect(revealAt(opened({ places: [[0.5, 0.5]] }), 1_000).heads).toEqual([]);
  });

  test('the same at a moment whether played to or jumped to, forwards or back', () => {
    // v3/tests/visibilityRevealMasks.test.js:405, seek equals play.
    const route = opened(ROW);
    const moments = [0, 400, 1_300, 2_000, 3_999, 5_000];
    const stays = { stays: true };
    const view = { ...stays, shape: 'angle of view' as const };
    const forms: Partial<Settings>[] = [{}, stays, { ...stays, spotlightTrail: 40 }, view];
    for (const own of forms) {
      // One timeline for each way through, so what is kept under it is asked in both orders.
      const [there, back] = [inputAt(route, 0, own), inputAt(route, 0, own)];
      const at = (kept: Input, timeMs: number) =>
        REVEAL_BACKGROUND.evaluate({ ...kept, timeMs, lead: leadAt(kept.route.timeline, timeMs) });
      const played = moments.map((ms) => at(there, ms));
      expect([...moments].reverse().map((ms) => at(back, ms)).reverse()).toEqual(played);
    }
  });

  test('never a throw, whatever the moment and the settings (TST-03.4)', () => {
    const bend: Plan = { places: [[0.1, 0.5], [0.5, 0.5], [0.5, 0.9]], pauseMs: 500 };
    const fork: Plan = { places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] };
    const plans: Plan[] = [ROW, bend, fork, { places: [] }, { places: [[0.5, 0.5]] }];
    const routes = plans.map(opened);
    const moment = fc.oneof(
      fc.double({ min: 0, max: 7_000, noNaN: true }),
      fc.double(),
      fc.constantFrom(NaN, Infinity, -Infinity, -1, 0),
    );
    const shape = fc.constantFrom('spotlight' as const, 'angle of view' as const);
    const from = (min: number, max: number) => fc.double({ min, max, noNaN: true });
    const settings = fc.record({
      shape,
      spotlightSize: from(1, 25),
      spotlightSoftness: from(0, 100),
      viewAngle: from(1, 180),
      viewDistance: from(1, 100),
      viewDropOff: from(0, 100),
      stays: fc.boolean(),
      spotlightTrail: from(1, 100),
    });
    fc.assert(
      fc.property(fc.constantFrom(...routes), moment, settings, (route, ms, own) => {
        const { heads, size, softness, halfAngle, passed } = revealAt(route, ms, own);
        expect(heads.every(({ at: { x, y } }) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
        expect([size, softness, halfAngle].every(Number.isFinite)).toBe(true);
        expect(passed === null).toBe(!own.stays);
        if (passed?.form !== 'marks') return;
        const weights = passed.strands.flatMap(({ marks }) => marks.map(({ weight }) => weight));
        expect(weights.every((weight) => weight > 0 && weight <= 1)).toBe(true);
        expect(passed.heads).toHaveLength(heads.length);
      }),
      { numRuns: 500 },
    );
  });
});

describe('which way the angle of view looks', () => {
  const VIEW = { shape: 'angle of view' } as const;
  /** Right, then down, resting a second at the corner. */
  const corner = opened({ places: [[0.1, 0.5], [0.5, 0.5], [0.5, 0.9]], pauseMs: 1_000 });

  test('the way the lead faces: along the line, and at a stop the way it came in, through the pause too', () => {
    const timeline = composeTimeline(corner, 1);
    const [first] = timeline.lines;
    if (first === undefined) throw new Error('a line');
    const { arriveMs } = first;
    for (const ms of [arriveMs / 2, arriveMs, arriveMs + 500, timeline.endMs, timeline.endMs + 9_000]) {
      const lead = leadAt(timeline, ms);
      const faced = lead.heads.map((head) => headingOf(timeline, head, lead, walkWidths(timeline)));
      expect(revealAt(corner, ms, VIEW).heads.map(({ heading }) => heading)).toEqual(faced);
    }
    const [paused] = revealAt(corner, first.arriveMs + 500, VIEW).heads;
    expect(paused?.heading).toEqual({ course: [{ x: 0.1, y: 0.5 }, { x: 0.5, y: 0.5 }], toward: null, weight: 0 });
  });

  test('just past a corner, part turned from the way it came in, as the lead’s head is', () => {
    // v3's window is 4% of the walk and each line half of it: 4% along the second is half way through, so half turned.
    const [, second] = composeTimeline(corner, 1).lines;
    if (second === undefined) throw new Error('a second line');
    const [head] = revealAt(corner, second.departMs + 0.04 * (second.arriveMs - second.departMs), VIEW).heads;
    expect(head?.heading?.toward).toEqual([{ x: 0.1, y: 0.5 }, { x: 0.5, y: 0.5 }]);
    expect(head?.heading?.weight).toBeCloseTo(0.5, 2);
  });

  test('from where the spotlight would stand, each branch its own way', () => {
    const fork = opened({ places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] });
    const view = revealAt(fork, 3_900, VIEW).heads;
    expect(view.map(({ at }) => at)).toEqual(revealAt(fork, 3_900).heads.map(({ at }) => at));
    const down = view.map(({ heading }) => (heading?.course[1].y ?? 0) > (heading?.course[0].y ?? 0));
    expect(down).toEqual([false, true]);
  });

  test('as the branches of a fork set off, their views stand at one place and look one way (FEAT-03.A4)', () => {
    // The moment the review's finding 1 is about: two whole shapes over each other, so their soft parts add up.
    const fork = opened({ places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] });
    const [, branch] = composeTimeline(fork, 1).lines;
    if (branch === undefined) throw new Error('a branch');
    const view = revealAt(fork, branch.departMs + 1, VIEW).heads;
    expect(rounded(view)).toEqual([[0.5, 0.5], [0.5, 0.5]]);
    const trunk = { course: [{ x: 0.1, y: 0.5 }, { x: 0.5, y: 0.5 }], toward: null, weight: 0 };
    expect(view.map(({ heading }) => heading)).toEqual([trunk, trunk]);
  });

  test('half its angle to each side; a spotlight looks no way and is whole', () => {
    expect(revealAt(corner, 1_000, VIEW).halfAngle).toBeCloseTo(Math.PI / 6, 9);
    expect(revealAt(corner, 1_000, { ...VIEW, viewAngle: 180 }).halfAngle).toBeCloseTo(Math.PI / 2, 9);
    expect(revealAt(corner, 1_000).heads.map(({ heading }) => heading)).toEqual([null]);
  });
});

describe('how large it is', () => {
  /** The two radii on a frame for these settings, read through the module's own evaluation. */
  const radii = (width: number, height: number, own: Partial<Settings> = {}) =>
    revealRadii(revealAt(opened(ROW), 1_000, own), { width, height });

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

  test('a view reaches a share of the frame’s diagonal, and fades from its drop-off out', () => {
    // v3/tests/visibilityRevealMasks.test.js:322: 25% of the diagonal, solid to half way by default.
    const reach = 0.25 * Math.hypot(200, 100);
    const byDefault = radii(200, 100, { shape: 'angle of view' });
    expect(byDefault?.outer).toBeCloseTo(reach, 9);
    expect(byDefault?.inner).toBeCloseTo(reach / 2, 9);
    expect(radii(200, 100, { shape: 'angle of view', viewDropOff: 100 })?.inner).toBeCloseTo(0, 9);
    expect(radii(200, 100, { shape: 'angle of view', viewDropOff: 0 })?.inner).toBeCloseTo(reach - 0.5, 9);
  });

  const sizeless = [[0, 0], [NaN, 100], [Infinity, 100], [-10, -10]] as const;
  test.each(sizeless)('there is none on a frame of %d by %d', (width, height) => {
    expect(radii(width, height)).toBeNull();
  });
});

const FORK: Plan = { places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] };

describe('how it grows as the lead sets off', () => {
  // v3/tests/visibilityRevealMasks.test.js:389 (TST-03.3) with v3's ease-out cubic, 1 - (1 - t)^3: 0.875 at half way.
  const outer = (route: Route, ms: number, own: Partial<Settings>) =>
    revealRadii(revealAt(route, ms, own), { width: 200, height: 100 })?.outer ?? null;
  const row = opened(ROW);
  const late = opened({ ...ROW, lead: { startsAtMs: 1_500 } });

  test.each([
    ['a spotlight', {}, 15],
    ['a spotlight that stays', { stays: true }, 15],
    ['a fading spotlight that stays', { stays: true, spotlightTrail: 50 }, 15],
    ['an angle of view', { shape: 'angle of view' as const }, 55.902],
    ['an angle of view that stays', { shape: 'angle of view' as const, stays: true }, 55.902],
  ])('%s: nothing at set-off, 0.875 of its size half a second later, whole at a second', (_, own, whole) => {
    for (const [route, setOff] of [[row, 0], [late, 1_500]] as const) {
      expect(outer(route, setOff, own)).toBeNull();
      expect(outer(route, setOff + 500, own)).toBeCloseTo(whole * 0.875, 2);
      expect(outer(route, setOff + 1_000, own)).toBeCloseTo(whole, 2);
      expect(outer(route, setOff + 30_000, own)).toBeCloseTo(whole, 2);
    }
  });
});

describe('what stays uncovered behind the lead', () => {
  const VIEW: Partial<Settings> = { shape: 'angle of view', stays: true };
  const passedAt = (route: Route, ms: number, own: Partial<Settings>) =>
    revealAt(route, ms, { stays: true, ...own }).passed;
  function marksAt(route: Route, ms: number, own: Partial<Settings>) {
    const passed = passedAt(route, ms, own);
    if (passed?.form !== 'marks') throw new Error('no marks');
    return passed;
  }

  test('nothing, unless it is set to stay', () => {
    expect(revealAt(opened(ROW), 3_000).passed).toBeNull();
    expect(revealAt(opened(ROW), 3_000, { shape: 'angle of view', spotlightTrail: 50 }).passed).toBeNull();
  });

  test('a hard spotlight never fading: a stroke along each line entered, as far as the lead is along it', () => {
    const route = opened(ROW);
    const { lines, shapes } = composeTimeline(route, 1);
    const [first, second] = lines.map(({ lineId }) => shapes.get(lineId)?.samples);
    // The core's curve makes the two lines a hair unequal, so half way along one is near 0.5 and not at it.
    const half = expect.closeTo(0.5, 1) as unknown;
    expect(passedAt(route, 0, {})).toEqual({ form: 'stroke', lines: [] });
    expect(passedAt(route, 1_000, {})).toEqual({ form: 'stroke', lines: [{ samples: first, upTo: half }] });
    expect(passedAt(route, 3_000, {})).toEqual({
      form: 'stroke',
      lines: [{ samples: first, upTo: 1 }, { samples: second, upTo: half }],
    });
  });

  test('at a fork, a stroke along the line in and along each branch', () => {
    const passed = passedAt(opened(FORK), 3_900, {});
    if (passed?.form !== 'stroke') throw new Error('no stroke');
    expect(passed.lines.map(({ upTo }) => upTo === 1)).toEqual([true, false, false]);
    expect(passed.lines.map(({ samples }) => samples.at(-1)?.y)).toEqual([0.5, 0.2, 0.8]);
  });

  test.each([['any softness', { spotlightSoftness: 1 }], ['a trail that fades', { spotlightTrail: 99 }]])(
    'with %s it is marks instead',
    (_, own) => {
      expect(passedAt(opened(ROW), 1_000, own)?.form).toBe('marks');
    },
  );

  test('a soft spotlight never fading: every mark up to the lead, whole, and none past it', () => {
    // 0.4 of a picture in 4 s from 0.1: at 3 s the lead is at 0.4, and a mark stands every 1/4096 of a picture.
    const { strands, spacing, heads } = marksAt(opened(ROW), 3_000, { spotlightSoftness: 50 });
    const marks = strands.flatMap((strand) => strand.marks);
    expect(spacing).toBe(1 / 4096);
    expect(marks).toHaveLength(Math.floor(0.3 * 4096) + 1);
    expect(marks.map(({ n }) => n)).toEqual(marks.map((_, i) => i));
    expect(marks.every(({ at, n }) => Math.abs(at.x - 0.1 - n / 4096) < 1e-9)).toBe(true);
    expect(marks.every(({ heading, weight }) => heading === null && weight === 1)).toBe(true);
    expect([strands.map(({ follows }) => follows), heads]).toEqual([[null, 0], [1]]);
  });

  test('a trail of half the walk: evenly less lit the further behind, and gone at half the walk', () => {
    const { strands } = marksAt(opened(ROW), 3_000, { spotlightTrail: 50 });
    const marks = strands.flatMap((strand) => strand.marks);
    // At 3 s three quarters is walked, so what was passed in the first quarter, up to 0.2, is gone.
    expect(marks[0]?.at.x).toBeGreaterThan(0.2);
    expect(marks[0]?.at.x).toBeLessThan(0.2 + 2 / 4096);
    for (const { at, weight } of marks) expect(weight).toBeCloseTo(1 - (0.75 - (at.x - 0.1) / 0.4) / 0.5, 2);
    expect(marks.at(-1)?.weight).toBeGreaterThan(0.99);
  });

  test('the trail is the spotlight’s alone: an angle of view that stays never fades', () => {
    const { strands } = marksAt(opened(ROW), 3_000, { ...VIEW, spotlightTrail: 10 });
    expect(strands.every(({ marks }) => marks.length > 0 && marks.every(({ weight }) => weight === 1))).toBe(true);
  });

  test('at a fork each branch follows the line in, and each head ends its own branch', () => {
    const { strands, heads } = marksAt(opened(FORK), 3_900, VIEW);
    expect(strands.map(({ follows }) => follows)).toEqual([null, 0, 0]);
    expect(heads).toEqual([1, 2]);
    expect(marksAt(opened(FORK), 500, VIEW).heads).toEqual([0]);
  });

  test('each of a view’s marks looks the way the lead does as it passes', () => {
    // The mark's heading is asked of the core with a head made up for it: held here to the lead's own at that moment.
    const corner: Plan = { places: [[0.1, 0.5], [0.5, 0.5], [0.5, 0.9]], pauseMs: 500 };
    for (const plan of [corner, FORK]) {
      const route = opened(plan);
      const timeline = composeTimeline(route, 1);
      const total = walkWidths(timeline);
      const course = courseOf(timeline, 1);
      const { strands } = marksAt(route, 60_000, VIEW);
      expect(strands).toHaveLength(timeline.lines.length);
      strands.forEach(({ marks }, index) => {
        const line = timeline.lines[index];
        if (line === undefined) throw new Error('a line');
        const shares = new Map(course.lines[index]?.marks.map(({ n, share }) => [n, share]));
        for (const { n, heading } of marks.filter((_, i) => i % 97 === 5)) {
          const share = shares.get(n) ?? NaN;
          const moment = leadAt(timeline, line.departMs + share * (line.arriveMs - line.departMs));
          const head = moment.heads.find(({ lineId }) => lineId === line.lineId);
          if (head === undefined) throw new Error('a head on the line');
          const own = headingOf(timeline, head, moment, total);
          const [from, to] = own.course;
          const near = (value: number) => expect.closeTo(value, 9) as unknown;
          expect(heading?.course).toEqual([from, to].map(({ x, y }) => ({ x: near(x), y: near(y) })));
          expect(heading?.toward).toEqual(own.toward);
          expect(heading?.weight).toBeCloseTo(own.weight, 6);
        }
      });
    }
  });
});

describe('the time it adds', () => {
  const endOf = (plan: Plan) => REVEAL_BACKGROUND.end(inputAt(opened(plan), 0));

  test('none where the walk lasts a second or more: the lead’s walk is counted already', () => {
    expect(endOf(ROW)).toBeNull();
    expect(endOf({ ...ROW, lead: { totalTimeMs: 1_000 } })).toBeNull();
  });

  test('till it is whole where the walk is shorter, from when the lead sets off', () => {
    expect(endOf({ ...ROW, lead: { totalTimeMs: 500 } })).toEqual({ endsAtMs: 1_000 });
    expect(endOf({ ...ROW, lead: { totalTimeMs: 500, startsAtMs: 1_500 } })).toEqual({ endsAtMs: 2_500 });
  });

  test('none on a route with nowhere to walk', () => {
    expect(endOf({ places: [] })).toBeNull();
    expect(endOf({ places: [[0.5, 0.5]] })).toBeNull();
  });
});
