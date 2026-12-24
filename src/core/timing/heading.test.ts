// FEAT-03: which way the lead faces, asked of the core itself. The working-out was the lead module's and its own tests
// (src/player/leadModule.test.ts, src/player/leadClose.test.ts and the recorded frames) hold every case of it still,
// unchanged; these hold what a second reader of it stands on. The expected ways are read off the plan of points.
import { describe, expect, test } from 'vitest';
import { newLine, newPoint, newRoute } from '../model/scene';
import { headingOf, walkWidths } from './heading';
import { composeTimeline, leadAt } from './timeline';

const [A, B, C] = [{ x: 0.1, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 0.5, y: 0.9 }] as const;

/**
 * A route that turns a right angle at B: two lines of 0.4 of the picture's width, the lead waiting 1 s at A. The route
 * rounds its corner a little, so its lengths are held to two decimals.
 */
const timeline = (() => {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [A, B, C].map((at) => ({ ...newPoint(nextId, { ...at, kind: 'stop' }), pauseMs: 1_000 }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const lead = { ...plain.settings.lead, startsAtMs: 1_000 };
  return composeTimeline({ ...plain, settings: { ...plain.settings, lead } }, 1);
})();

function headingAt(ms: number) {
  const moment = leadAt(timeline, ms);
  if (moment.main === null) throw new Error('no head');
  return headingOf(timeline, moment.main, moment, walkWidths(timeline));
}

/** The moment the lead is this share of the way along the nth line walked. */
function along(n: number, share: number): number {
  const line = timeline.lines[n];
  if (line === undefined) throw new Error('no such line');
  return line.departMs + share * (line.arriveMs - line.departMs);
}

describe('which way the lead faces', () => {
  test('the walk is as long as its lines together', () => {
    expect(walkWidths(timeline)).toBeCloseTo(0.8, 2);
  });

  test('waiting at the start, toward the first stop out', () => {
    expect(headingAt(0)).toEqual({ course: [A, B], toward: null, weight: 0 });
  });

  test('paused at a stop and at rest at the end, the straight way it came', () => {
    expect(headingAt(along(0, 1) + 500)).toEqual({ course: [A, B], toward: null, weight: 0 });
    expect(headingAt(timeline.endMs + 5_000)).toEqual({ course: [B, C], toward: null, weight: 0 });
  });

  test('just after a stop, part turned from the way it arrived: half way through the window, by half', () => {
    // v3's window is 4% of the walk; a line is half of the walk, so 4% along the second line is half the window.
    const { course, toward, weight } = headingAt(along(1, 0.04));
    expect(toward).toEqual([A, B]);
    expect(weight).toBeCloseTo(0.5, 2);
    expect(course[1].y).toBeGreaterThan(course[0].y);
  });

  test('just before a stop, the straight way to it', () => {
    // v3's approach is 2% of the walk, so 4% of a line that is half of it.
    expect(headingAt(along(1, 0.97))).toEqual({ course: [B, C], toward: null, weight: 0 });
  });
});
