// FEAT-02 stage 1: when an area shows. v3 had no test of its curve (sceneEndApp.test.js only spies on its clock), so
// each mode is held here before, at and after the lead's visit, with v3's figures (AreaHighlightRenderer.js:110–178)
// where no pause falls inside a fade and the lines have one speed throughout.
import { expect, test } from 'vitest';
import { goneAtMs, opacityAt, visitsOf, type Showing } from './timing';

/** A stop the lead reaches at 5 s, waits at for 2 s and leaves at 7 s. */
const VISIT = { arriveMs: 5_000, leavesMs: 7_000 };

const showing = (appearance: Showing['appearance'], fadeInMs = 500, fadeOutMs = 500): Showing =>
  ({ appearance, fadeInMs, fadeOutMs });

const opacities = (how: Showing, visit: Parameters<typeof opacityAt>[1], times: readonly number[]) =>
  times.map((t) => opacityAt(how, visit, t));

test('“always” and “never” read no timing', () => {
  for (const visit of [VISIT, null]) {
    expect(opacities(showing('always'), visit, [0, 5_000, 9_000])).toEqual([1, 1, 1]);
    expect(opacities(showing('never'), visit, [0, 5_000, 9_000])).toEqual([0, 0, 0]);
  }
});

test('“from arrival”: the fade in ends as the lead arrives, fast at first (cubic), and the area then stays', () => {
  const times = [0, 4_500, 4_750, 5_000, 6_000, 7_250, 60_000];
  expect(opacities(showing('from arrival'), VISIT, times)).toEqual([0, 0, 0.875, 1, 1, 1, 1]);
});

test('“until arrival”: there from the start and over the pause, then out from when the lead leaves (quadratic)', () => {
  const times = [0, 5_000, 7_000, 7_250, 7_500, 60_000];
  expect(opacities(showing('until arrival'), VISIT, times)).toEqual([1, 1, 1, 0.25, 0, 0]);
});

test('“at arrival”: in as the lead nears, whole over the pause, out as it leaves', () => {
  const times = [4_500, 4_750, 5_000, 6_999, 7_000, 7_250, 7_500];
  expect(opacities(showing('at arrival'), VISIT, times)).toEqual([0, 0.875, 1, 1, 1, 0.25, 0]);
});

test('a fade of 0 is a cut at the arrival and once the lead has left', () => {
  const cut = showing('at arrival', 0, 0);
  expect(opacities(cut, VISIT, [4_999, 5_000, 7_000, 7_001])).toEqual([0, 1, 1, 0]);
});

test('with cuts, the first stop’s area shows while the lead is still there, a hold at the start too, then goes', () => {
  // The content stands at 0 through Hold at start (src/core/clock/clock.ts), so 0 is all of that hold (FEAT-02.A5).
  const cut = showing('at arrival', 0, 0);
  expect(opacities(cut, { arriveMs: 0, leavesMs: 0 }, [0, 1])).toEqual([1, 0]);
});

test('with cuts, the last stop’s area stays to the end, since the lead never leaves it (FEAT-02.A5)', () => {
  const last = { arriveMs: 5_000, leavesMs: null };
  for (const appearance of ['until arrival', 'at arrival'] as const) {
    expect(opacities(showing(appearance, 0, 0), last, [5_000, 60_000])).toEqual([1, 1]);
  }
});

test('a fade of 10 s, the longest, may begin before the content does: it is part way through at 0', () => {
  const slow = showing('at arrival', 10_000, 10_000);
  expect(opacityAt(slow, VISIT, 0)).toBeCloseTo(0.875, 12);
  expect(opacityAt(slow, VISIT, 12_000)).toBeCloseTo(0.25, 12);
  expect(opacityAt(slow, VISIT, 17_000)).toBe(0);
});

test('a stop the lead ends at is never left, so its area stays', () => {
  const last = { arriveMs: 5_000, leavesMs: null };
  for (const appearance of ['until arrival', 'at arrival'] as const) {
    expect(opacityAt(showing(appearance), last, 60_000)).toBe(1);
  }
});

test('a stop the lead never reaches is one not yet reached', () => {
  expect(opacityAt(showing('from arrival'), null, 60_000)).toBe(0);
  expect(opacityAt(showing('at arrival'), null, 60_000)).toBe(0);
  expect(opacityAt(showing('until arrival'), null, 60_000)).toBe(1);
});

test('visits: a stop is left when its own pause is over, an end never, and each branch keeps its own times', () => {
  // A→B, then B forks at 3 s: B→C 1 s and B→D 4 s.
  const visits = visitsOf({
    lines: [
      { lineId: 'ab', from: 'A', to: 'B', departMs: 0, arriveMs: 1_000 },
      { lineId: 'bc', from: 'B', to: 'C', departMs: 3_000, arriveMs: 4_000 },
      { lineId: 'bd', from: 'B', to: 'D', departMs: 3_000, arriveMs: 7_000 },
    ],
    points: new Map([
      ['A', { arriveMs: 0, departMs: 0 }],
      ['B', { arriveMs: 1_000, departMs: 3_000 }],
      ['C', { arriveMs: 4_000, departMs: 6_000 }],
      ['D', { arriveMs: 7_000, departMs: 7_000 }],
    ]),
  });
  expect(Object.fromEntries(visits)).toEqual({
    A: { arriveMs: 0, leavesMs: 0 },
    B: { arriveMs: 1_000, leavesMs: 3_000 },
    C: { arriveMs: 4_000, leavesMs: null },
    D: { arriveMs: 7_000, leavesMs: null },
  });
});

test('an area is gone once its fade out is over; one that stays, or is never left, adds no time', () => {
  expect(goneAtMs(showing('at arrival', 500, 800), VISIT)).toBe(7_800);
  expect(goneAtMs(showing('until arrival', 500, 0), VISIT)).toBe(7_000);
  expect(goneAtMs(showing('from arrival'), VISIT)).toBeNull();
  expect(goneAtMs(showing('always'), VISIT)).toBeNull();
  expect(goneAtMs(showing('never'), VISIT)).toBeNull();
  expect(goneAtMs(showing('at arrival'), { arriveMs: 5_000, leavesMs: null })).toBeNull();
  expect(goneAtMs(showing('at arrival'), null)).toBeNull();
});
