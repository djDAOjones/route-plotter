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

/** A route of 10 s spent going from one place to another and straight back, with no pause. */
function doubledBack(from: ImagePoint, to: ImagePoint) {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [from, to, from].map((at) => ({ ...newPoint(nextId, { ...at, kind: 'stop' }), pauseMs: 0 }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const lead = { ...plain.settings.lead, timing: 'total time', totalTimeMs: 10_000 } as const;
  return composeTimeline({ ...plain, settings: { ...plain.settings, lead } }, 1);
}

/** The main head's heading at a moment of such a route. */
function doubled(from: ImagePoint, to: ImagePoint, ms: number, walked = doubledBack(from, to)) {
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

  test('where it doubles straight back, both ways round being as short, it turns to its left (the owner’s R10)', () => {
    // Out to a stop and back over the same ground. The way back is 255.964° (-104.036°), the way it arrived 75.964°:
    // half a turn apart, and 0.375 of the window gone leaves 0.625 of that half turn, 112.5°, still to make. Measured
    // clockwise from the way back that is 8.464°, which is v3's own sum here; so the head, as the window runs out,
    // swings anticlockwise on the screen, to its left. Before the owner's answer rounding alone picked the side, and
    // this test held the other, 143.464°, the v4 lead's drawn head in this one case.
    const [out, back] = [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.5 }];
    const leaving = doubled(out, back, 5_150);
    expect((headingAngle(leaving, SQUARE) * 180) / Math.PI).toBeCloseTo(8.464, 3);
  });

  /** The turn from one angle to the next, in degrees, the short way: below 0 is anticlockwise on the canvas. */
  const step = (from: number, to: number) => (Math.atan2(Math.sin(to - from), Math.cos(to - from)) * 180) / Math.PI;

  test('doubling straight back it turns one way through every frame, never from side to side (wish FEAT-03.2)', () => {
    // The review's case: 10 s out and back, 60 frames a second. The window after the stop is 4% of the walk, 400 ms,
    // in which the head turns half a circle, from the way it arrived round to the way it goes: 7.5° a frame, to its
    // left. It was 134°, 141°, -16°, 156° in four successive frames.
    const ways: readonly (readonly [ImagePoint, ImagePoint])[] = [
      [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.5 }],
      [{ x: 0.8, y: 0.3 }, { x: 0.3, y: 0.7 }],
      [{ x: 0.2, y: 0.5 }, { x: 0.9, y: 0.5 }],
      [{ x: 0.5, y: 0.9 }, { x: 0.5, y: 0.2 }],
      [{ x: 0.37, y: 0.61 }, { x: 0.11, y: 0.13 }],
    ];
    for (const [out, back] of ways) {
      const walked = doubledBack(out, back);
      const turnedAt = walked.lines[1]?.departMs ?? NaN;
      const frames = Array.from({ length: 23 }, (_, n) => turnedAt + ((n + 1) * 1_000) / 60);
      const angles = frames.map((ms) => headingAngle(doubled(out, back, ms, walked), SQUARE));
      const steps = angles.slice(1).map((angle, n) => step(angles[n] ?? angle, angle));
      for (const turned of steps) expect(turned).toBeCloseTo(-7.5, 1);
    }
  });

  test('a turn short of half a circle still goes the short way, on either side', () => {
    const facing = (degrees: number) => {
      const angle = (degrees * Math.PI) / 180;
      return [{ x: 0.5, y: 0.5 }, { x: 0.5 + Math.cos(angle) / 4, y: 0.5 + Math.sin(angle) / 4 }] as const;
    };
    const half = (from: number, to: number) =>
      (headingAngle({ course: facing(from), toward: facing(to), weight: 0.5 }, SQUARE) * 180) / Math.PI;
    expect(half(0, 179)).toBeCloseTo(89.5, 6);
    expect(half(0, -179)).toBeCloseTo(-89.5, 6);
    expect(half(0, 180)).toBeCloseTo(90, 6);
    expect(half(180, 0)).toBeCloseTo(-90, 6);
  });
});
