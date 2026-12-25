// FEAT-06 stage 2: the zoom at a moment. v3's choices, Gradual and Quick, and its pace, a doubling each half second
// (v3/src/services/CameraService.js:279–438), which v3 kept by its last frame and the wall clock. Here that chase is
// worked out from the way alone, so it is held against one played out in steps so small that they stand for time.
import { describe, expect, test } from 'vitest';
import type { HeadPath } from './headPath';
import { lateZooms, zoomAt, zoomPlan, zoomSettledMs, type StopZoom } from './zoom';

/** One stop of a made-up way: the time of the leg to it, its pause, and its zoom; null for a bend. */
interface Leg {
  readonly legMs: number;
  readonly pauseMs?: number;
  readonly stop: StopZoom | null;
}

const at = { x: 0.5, y: 0.5 };
const gradual = (zoom: number | null): StopZoom => ({ zoom, transition: 'gradual' });
const quick = (zoom: number | null): StopZoom => ({ zoom, transition: 'quick' });

function wayOf(legs: readonly Leg[], startsAtMs = 0): HeadPath {
  let leaves = startsAtMs;
  return {
    startId: 'p0',
    start: at,
    legs: legs.map(({ legMs, pauseMs = 0 }, i) => {
      const departMs = leaves;
      leaves += legMs + pauseMs;
      return { departMs, arriveMs: departMs + legMs, samples: [at, at], to: at, toId: `p${i + 1}` };
    }),
  };
}

const planOf = (first: StopZoom | null, legs: readonly Leg[], own = 2, startsAtMs = 0) =>
  zoomPlan(wayOf(legs, startsAtMs), own, (id) => (id === 'p0' ? first : (legs[Number(id.slice(1)) - 1]?.stop ?? null)));

/** v3's limiter in scene time, played in steps of a 20th of a millisecond: the zoom at each whole one. */
function played(first: number, legs: readonly (Leg & { readonly stop: StopZoom })[], untilMs: number): number[] {
  const STEP = 0.05;
  const zooms: number[] = [];
  let is = Math.log2(first);
  for (let n = 0; n <= untilMs / STEP; n += 1) {
    const ms = n * STEP;
    let from = Math.log2(first);
    let wanted = from;
    let leaves = 0;
    for (const { legMs, pauseMs = 0, stop } of legs) {
      if (ms < leaves) break;
      const to = Math.log2(stop.zoom ?? 1);
      const share = Math.min((ms - leaves) / (stop.transition === 'quick' ? Math.min(500, legMs) : legMs), 1);
      const inOut = share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2;
      wanted = from + (to - from) * (stop.transition === 'quick' ? 1 - (1 - share) ** 3 : inOut);
      from = to;
      leaves += legMs + pauseMs;
    }
    if (n > 0) is += Math.max(-STEP / 500, Math.min(STEP / 500, wanted - is));
    if (n % 20 === 0) zooms.push(2 ** is);
  }
  return zooms;
}

describe('the zoom, between stops', () => {
  test('v3’s two choices: gradual is part way at half the leg, quick is there (units.test.js:461)', () => {
    const gradually = zoomAt(planOf(gradual(1), [{ legMs: 10_000, stop: gradual(4) }]), 5000);
    expect(gradually).toBeCloseTo(2, 9); // half way in doublings, not in sums
    expect(zoomAt(planOf(gradual(1), [{ legMs: 10_000, stop: quick(4) }]), 5000)).toBe(4);
  });

  test('it holds across a bend, which sets none (units.test.js:432)', () => {
    const plan = planOf(gradual(4), [{ legMs: 5000, stop: null }, { legMs: 5000, stop: gradual(4) }]);
    expect([0, 2500, 5000, 7500, 10_000].map((ms) => zoomAt(plan, ms))).toEqual([4, 4, 4, 4, 4]);
    // The bend is on the way, not a place to arrive: half the time from stop to stop is half the change.
    const across = planOf(gradual(1), [{ legMs: 2000, stop: null }, { legMs: 8000, stop: gradual(16) }]);
    expect(zoomAt(across, 5000)).toBeCloseTo(4, 9);
  });

  test('it moves from leaving one stop to arriving at the next, and holds through a pause and past the last', () => {
    const legs = [{ legMs: 4000, pauseMs: 3000, stop: gradual(3) }, { legMs: 4000, stop: gradual(5) }];
    const plan = planOf(gradual(1), legs, 2, 1000);
    expect([0, 1000].map((ms) => zoomAt(plan, ms))).toEqual([1, 1]);
    expect([5000, 6500, 8000].map((ms) => zoomAt(plan, ms))).toEqual([3, 3, 3]);
    expect([12_000, 60_000].map((ms) => zoomAt(plan, ms))).toEqual([5, 5]);
  });

  test('a stop that sets none, or a start that is a bend, takes the camera’s own (FEAT-06.A4)', () => {
    const legs = [{ legMs: 4000, pauseMs: 1000, stop: gradual(8) }, { legMs: 4000, stop: gradual(null) }];
    const plan = planOf(null, legs, 3);
    expect([0, 4500, 9000].map((ms) => zoomAt(plan, ms))).toEqual([3, 8, 3]);
  });

  test('the last leg to 1 zooms out on the way, where v3 held the old zoom until it arrived', () => {
    const plan = planOf(gradual(4), [{ legMs: 4000, stop: gradual(1) }]);
    expect(zoomAt(plan, 2000)).toBeCloseTo(2, 9);
    expect(zoomAt(plan, 4000)).toBe(1);
  });
});

describe('v3’s pace, a doubling each half second, by scene time', () => {
  const WAYS: Record<string, { first: number; legs: (Leg & { stop: StopZoom })[] }> = {
    'an easy leg, never held back': { first: 1, legs: [{ legMs: 4000, stop: gradual(4) }] },
    'gradual, held back in the middle and caught up': { first: 1, legs: [{ legMs: 2800, stop: gradual(16) }] },
    'gradual, late': {
      first: 1,
      legs: [{ legMs: 900, pauseMs: 300, stop: gradual(16) }, { legMs: 1500, stop: gradual(16) }],
    },
    'in, then out before it is there': {
      first: 1,
      legs: [{ legMs: 700, stop: gradual(16) }, { legMs: 1100, stop: gradual(2) }],
    },
    'out, then in before it is there': {
      first: 16,
      legs: [{ legMs: 600, stop: gradual(1) }, { legMs: 900, stop: quick(12) }],
    },
    'out, then a little out: met from the far side': {
      first: 16,
      legs: [{ legMs: 500, stop: quick(3) }, { legMs: 2500, stop: gradual(5) }],
    },
    'quick, on a leg shorter than its half second': {
      first: 2,
      legs: [{ legMs: 200, stop: quick(3) }, { legMs: 3000, stop: quick(1.5) }],
    },
  };

  test.each(Object.entries(WAYS))('the same as the chase played out in tiny steps: %s', (_, { first, legs }) => {
    const plan = planOf(gradual(first), legs);
    const untilMs = 6000;
    const steps = played(first, legs, untilMs);
    for (let ms = 0; ms <= untilMs; ms += 1) {
      expect(Math.abs(Math.log2(zoomAt(plan, ms) / (steps[ms] ?? 0))), `${ms} ms`).toBeLessThan(0.002);
    }
  });

  test('a leg that takes no time asks for the whole change at once, and it still keeps the pace', () => {
    const plan = planOf(gradual(1), [{ legMs: 0, pauseMs: 5000, stop: gradual(4) }]);
    expect(zoomAt(plan, 500)).toBeCloseTo(2, 9);
    expect(zoomAt(plan, 1000)).toBe(4);
  });
});

describe('the zoom it cannot reach in time (DEF-69)', () => {
  test('names the stop, its zoom and how long after arriving the camera is there', () => {
    const legs = [{ legMs: 500, pauseMs: 4000, stop: quick(4) }, { legMs: 5000, stop: gradual(1) }];
    const [late, ...others] = lateZooms(planOf(gradual(1), legs));
    expect(others).toEqual([]);
    expect(late?.pointId).toBe('p1');
    expect(late?.zoom).toBe(4);
    expect(late?.lateMs).toBeCloseTo(500, 6); // two doublings take a second, and the leg gives half of one
    expect(zoomAt(planOf(gradual(1), legs), 1000 - 1)).toBeLessThan(4);
    expect(zoomAt(planOf(gradual(1), legs), 1000 + 1e-6)).toBe(4);
  });

  test('says so of a gradual leg v3’s check let pass: long enough for the pace, but not for its curve', () => {
    // v3 asked only that the leg last a half second a doubling (CameraService.js:561–599): 1,000 ms here.
    const lateAfter = (legMs: number) => lateZooms(planOf(gradual(1), [{ legMs, stop: gradual(4) }]));
    expect(lateAfter(1100).map(({ pointId }) => pointId)).toEqual(['p1']);
    expect(lateAfter(1400)).toEqual([]);
  });

  test('nothing where every zoom is reached, or where none changes', () => {
    expect(lateZooms(planOf(gradual(1), [{ legMs: 6000, stop: gradual(16) }]))).toEqual([]);
    expect(lateZooms(planOf(gradual(null), [{ legMs: 1, stop: gradual(null) }]))).toEqual([]);
  });

  test('it has settled once the last zoom is reached, late or not', () => {
    expect(zoomSettledMs(planOf(gradual(1), [{ legMs: 500, stop: quick(4) }]))).toBeCloseTo(1000, 6);
    expect(zoomSettledMs(planOf(gradual(1), [{ legMs: 6000, stop: gradual(4) }]))).toBe(6000);
    expect(zoomSettledMs(planOf(gradual(4), []))).toBe(0);
  });
});
