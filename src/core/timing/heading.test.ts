// FEAT-03: which way the lead faces, asked of the core itself. The working-out was the lead module's and its own tests
// (src/player/leadModule.test.ts, src/player/leadClose.test.ts and the recorded frames) hold every case of it still,
// unchanged; these hold what a second reader of it stands on. The expected ways are read off the plan of points.
import { describe, expect, test } from 'vitest';
import type { ImagePoint } from '../geometry/units';
import { newLine, newPoint, newRoute } from '../model/scene';
import { headingAngle, headingOf, walkWidths } from './heading';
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

/** The main head's heading at a moment of 10 s spent going from one place to another and back, with no pause. */
function doubled(from: ImagePoint, to: ImagePoint, ms: number) {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [from, to, from].map((at) => ({ ...newPoint(nextId, { ...at, kind: 'stop' }), pauseMs: 0 }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const lead = { ...plain.settings.lead, timing: 'total time', totalTimeMs: 10_000 } as const;
  const walked = composeTimeline({ ...plain, settings: { ...plain.settings, lead } }, 1);
  const moment = leadAt(walked, ms);
  if (moment.main === null) throw new Error('no head');
  return headingOf(walked, moment.main, moment, walkWidths(walked));
}

describe('a heading as an angle on the canvas', () => {
  const SQUARE = { x: 0, y: 0, width: 100, height: 100, scale: 1 };
  const [RIGHT, DOWN, LEFT] = [[A, B], [B, C], [B, A]] as const;
  const still = { toward: null, weight: 0 };

  test('is measured clockwise from the right, as the canvas turns', () => {
    expect(headingAngle({ course: RIGHT, ...still }, SQUARE)).toBeCloseTo(0, 9);
    expect(headingAngle({ course: DOWN, ...still }, SQUARE)).toBeCloseTo(Math.PI / 2, 9);
  });

  test('is measured where the picture lies, so a wide picture turns a diagonal flatter', () => {
    const diagonal = { course: [{ x: 0, y: 0 }, { x: 1, y: 1 }], ...still } as const;
    expect(headingAngle(diagonal, { ...SQUARE, width: 200 })).toBeCloseTo(Math.atan2(1, 2), 9);
  });

  test('turns by its weight, the short way round, as v3’s blendAngles does', () => {
    expect(headingAngle({ course: DOWN, toward: RIGHT, weight: 0.5 }, SQUARE)).toBeCloseTo(Math.PI / 4, 9);
    // From 170° to -170° is 20° over the left, not 340° round by the right: half way is due left.
    const [above, below] = [170, -170].map((degrees) => {
      const angle = (degrees * Math.PI) / 180;
      return [{ x: 0, y: 0 }, { x: Math.cos(angle), y: Math.sin(angle) }] as const;
    });
    if (above === undefined || below === undefined) throw new Error('two ways');
    const across = headingAngle({ course: above, toward: below, weight: 0.5 }, SQUARE);
    expect(Math.abs(across)).toBeCloseTo(Math.abs(headingAngle({ course: LEFT, ...still }, SQUARE)), 9);
  });

  test('turns as the v4 lead’s head always has where it doubles straight back, both ways round being as short', () => {
    // Out to a stop and back over the same ground: rounding alone picks the side, so the arithmetic is the v4 lead's
    // to the letter, or its head and the reveal's view part (Codex's finding: 135° apart). 143.464 is the lead's drawn
    // head, read from its own drawing before this function stood in for it there. v3's own sum gives 8.464 here.
    const [out, back] = [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.5 }];
    const leaving = doubled(out, back, 5_150);
    expect((headingAngle(leaving, SQUARE) * 180) / Math.PI).toBeCloseTo(143.464, 3);
  });
});
