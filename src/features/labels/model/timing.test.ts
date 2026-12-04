// CORE-14 (D203): a label's fade lasts 500 ms of the lead's moving whatever the route's pauses. v3's base timeline
// counted the pauses, so the review of 24 Nov put the fade at 312 ms on a 10-second walk with 6 seconds of pauses. Read
// as the walk's moving time (D318): pauses out, ways walked side by side counted once, so no route without a pause changes.
import { expect, test } from 'vitest';
import { fadesSetUp } from './timing';

/** A walk by hand: each line's ends and times, each point's arrive and depart, the lead starting at A. */
function walkOf(lines: readonly (readonly [string, string, number, number])[], points: Record<string, readonly [number, number]>) {
  const map = new Map(Object.entries(points).map(([id, [arriveMs, departMs]]) => [id, { arriveMs, departMs }]));
  return fadesSetUp({
    start: 'A',
    lines: lines.map(([from, to, departMs, arriveMs], i) => ({ lineId: `L${i}`, from, to, departMs, arriveMs })),
    points: map,
    endMs: Math.max(...[...map.values()].map((point) => point.departMs)),
  });
}

/**
 * B's window under `fade in` in whole elapsed ms: from the last whole ms it is hidden to its arrival. So v3's 312.5 ms
 * window on the review's walk reads as 313, and a window of 500 reads as 500.
 */
const windowOf = (fades: ReturnType<typeof walkOf>, arriveMs: number) => {
  let hiddenMs = arriveMs - 1;
  while (hiddenMs > 0 && fades(hiddenMs)('B', 'fade in') > 0) hiddenMs -= 1;
  return arriveMs - hiddenMs;
};

test('the review’s case: a 10-second walk with 6 seconds of pauses fades over 500 ms, not 312', () => {
  // A→B 5 s, then 3 s at B, B→C 5 s, then 3 s at C: 10 s of moving, 6 s of pauses.
  const fades = walkOf(
    [
      ['A', 'B', 0, 5_000],
      ['B', 'C', 8_000, 13_000],
    ],
    { A: [0, 0], B: [5_000, 8_000], C: [13_000, 16_000] },
  );
  expect(windowOf(fades, 5_000)).toBe(500);
  // Halfway through the window, cubicOut(½); and out over 500 moving ms after the pause under fade in and out.
  expect(fades(4_750)('B', 'fade in')).toBeCloseTo(0.875, 9);
  expect(fades(8_250)('B', 'fade in and out')).toBeCloseTo(0.25, 9);
  expect(fades(8_500)('B', 'fade in and out')).toBe(0);
});

test('a route with no pauses fades as before: 500 ms on a row, a fork’s shorter way as v3 drew it', () => {
  const row = walkOf(
    [
      ['A', 'B', 0, 5_000],
      ['B', 'C', 5_000, 10_000],
    ],
    { A: [0, 0], B: [5_000, 5_000], C: [10_000, 10_000] },
  );
  expect(windowOf(row, 5_000)).toBe(500);
  // A fork: A→B→D 1 s a line beside A→C→E, 4 s then 1 s. B's way is 2 s of the 5 s walk: v3's 200 ms window.
  const fork = walkOf(
    [
      ['A', 'B', 0, 1_000],
      ['B', 'D', 1_000, 2_000],
      ['A', 'C', 0, 4_000],
      ['C', 'E', 4_000, 5_000],
    ],
    { A: [0, 0], B: [1_000, 1_000], D: [2_000, 2_000], C: [4_000, 4_000], E: [5_000, 5_000] },
  );
  expect(windowOf(fork, 1_000)).toBe(200);
});

test('on a fork, a pause the other way waits out after this way ends leaves this way’s window as it was', () => {
  // The fork above with 3 s at C: D is reached at 2,000 and C waits from 4,000 to 7,000, so all 3 s are idle, out of the
  // moving base (5 s, as with no pause), and B's window stays 200 ms of its 2 s way. What this fixture proves is that
  // this fork stays at 200 ms, not that no pause on a fork can change a window: a pause that moves one way's lines
  // against the other's changes how far they overlap, and so the moving base (D318's consequence for forks; with 4 s at
  // B, B→D walks 5,000 to 6,000, the base grows to 6 s and B's window is 166⅔ ms).
  const fork = walkOf(
    [
      ['A', 'B', 0, 1_000],
      ['B', 'D', 1_000, 2_000],
      ['A', 'C', 0, 4_000],
      ['C', 'E', 7_000, 8_000],
    ],
    { A: [0, 0], B: [1_000, 1_000], D: [2_000, 2_000], C: [4_000, 7_000], E: [8_000, 8_000] },
  );
  expect(windowOf(fork, 1_000)).toBe(200);
});
