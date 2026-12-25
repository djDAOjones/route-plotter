// FEAT-03, stage 2: the walk as the reveal keeps it: how much of it is done at a moment, where it is marked, and how
// lit a mark still is. The trail's weight is v3's (v3/tests/revealTrail.test.js:24-98), ported with its numbers: v3
// measured how far behind the head a point was by its place in the path's list, here it is the share of the walk done
// since. The other numbers are worked out by hand from the routes' plans.
import { describe, expect, test } from 'vitest';
import { pointAt } from '../../../core/geometry/path';
import { newLine, newPoint, newRoute } from '../../../core/model/scene';
import { composeTimeline } from '../../../core/timing/timeline';
import { courseOf, MOST_MARKS, trailWeight, WHOLE_TRAIL } from './course';

type Pair = readonly [number, number];

/** A route's timeline: stops at these places, joined in a row but where `joins` says otherwise, walked in 4 s. */
function walk(places: readonly Pair[], joins?: readonly Pair[], pauseMs = 0, aspect = 1) {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = places.map(([x, y]) => ({ ...newPoint(nextId, { x, y, kind: 'stop' }), pauseMs }));
  const pairs = joins ?? places.slice(1).map((_, i) => [i, i + 1] as const);
  const lines = pairs.map(([from, to]) => newLine(nextId, points[from]?.id ?? '', points[to]?.id ?? ''));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const lead = { ...plain.settings.lead, timing: 'total time', totalTimeMs: 4_000 } as const;
  return composeTimeline({ ...plain, settings: { ...plain.settings, lead } }, aspect);
}

const ROW: readonly Pair[] = [[0.1, 0.5], [0.3, 0.5], [0.5, 0.5]];
const FORK = { places: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.2], [0.9, 0.8]], joins: [[0, 1], [1, 2], [1, 3]] } as const;

/** v3's helper, by a point's place in a path of `total` points with the head at `head`. */
const alpha = (i: number, head: number, total: number, trail: number) => trailWeight((head - i) / total, trail);

describe('the trail’s weight (v3/tests/revealTrail.test.js)', () => {
  test('the maximum means no fade, which is what every older project looks like', () => {
    for (const i of [0, 25, 50, 99]) expect(alpha(i, 100, 100, WHOLE_TRAIL)).toBe(1);
  });

  test('the head is fully lit and the far end of the trail is gone', () => {
    expect(alpha(100, 100, 100, 50)).toBe(1);
    expect(alpha(75, 100, 100, 50)).toBeCloseTo(0.5, 6);
    expect(alpha(50, 100, 100, 50)).toBe(0);
    expect(alpha(10, 100, 100, 50)).toBe(0);
  });

  test('the fade is linear across the trail', () => {
    expect(alpha(70, 80, 100, 40)).toBeCloseTo(0.75, 6);
    expect(alpha(60, 80, 100, 40)).toBeCloseTo(0.5, 6);
    expect(alpha(50, 80, 100, 40)).toBeCloseTo(0.25, 6);
  });

  test('trail length is read as a fraction of the path, not a point count', () => {
    expect(alpha(30, 60, 60, 25)).toBe(0);
    expect(alpha(300, 600, 600, 25)).toBe(0);
    expect(alpha(50, 60, 60, 25)).toBeCloseTo(1 / 3, 12);
    expect(alpha(500, 600, 600, 25)).toBeCloseTo(alpha(50, 60, 60, 25), 12);
  });

  test('it is a pure function of position, not an accumulation', () => {
    const forwards = [40, 60, 80].map((head) => alpha(30, head, 100, 30));
    const backwards = [80, 60, 40].map((head) => alpha(30, head, 100, 30)).reverse();
    expect(forwards).toEqual(backwards);
    expect(forwards).toEqual([expect.closeTo(2 / 3, 12), 0, 0]);
    const lit = [35, 40, 45].map((head) => alpha(30, head, 100, 30));
    expect(lit).toEqual([expect.closeTo(5 / 6, 12), expect.closeTo(2 / 3, 12), expect.closeTo(1 / 2, 12)]);
    expect([45, 40, 35].map((head) => alpha(30, head, 100, 30)).reverse()).toEqual(lit);
  });

  test('a point at or ahead of the head is fully lit', () => {
    expect(alpha(50, 50, 100, 20)).toBe(1);
    expect(alpha(60, 50, 100, 20)).toBe(1);
  });

  test('degenerate inputs fade to nothing rather than throwing', () => {
    expect(alpha(0, 0, 0, 50)).toBe(0);
    expect(alpha(10, 50, 100, 0)).toBe(0);
    expect(trailWeight(0.1, NaN)).toBe(0);
    expect(trailWeight(Infinity, 50)).toBe(0);
  });
});

describe('how much of the walk is done', () => {
  test('none before the lead sets off, all of it at the end, and evenly along a row walked at one speed', () => {
    const { walkedAt } = courseOf(walk(ROW), 1);
    // Two equal lines in 4 s.
    expect(walkedAt(-5)).toBe(0);
    expect(walkedAt(0)).toBe(0);
    expect(walkedAt(1_000)).toBeCloseTo(0.25, 9);
    expect(walkedAt(2_000)).toBeCloseTo(0.5, 9);
    expect(walkedAt(3_000)).toBeCloseTo(0.75, 9);
    expect(walkedAt(4_000)).toBe(1);
    expect(walkedAt(60_000)).toBe(1);
    expect(walkedAt(NaN)).toBe(0);
  });

  test('it rests while the lead pauses at a stop', () => {
    // A second at the middle stop: what is done when the lead arrives there is still all that is done as it leaves.
    const timeline = walk(ROW, undefined, 1_000);
    const { walkedAt } = courseOf(timeline, 1);
    const [first, second] = timeline.lines;
    if (first === undefined || second === undefined) throw new Error('two lines');
    expect(second.departMs - first.arriveMs).toBe(1_000);
    const arrived = walkedAt(first.arriveMs);
    expect(arrived).toBeCloseTo(0.5, 2);
    expect(walkedAt(first.arriveMs + 700)).toBe(arrived);
    expect(walkedAt(second.departMs)).toBe(arrived);
    expect(walkedAt((second.departMs + second.arriveMs) / 2)).toBeCloseTo((1 + arrived) / 2, 9);
    expect(walkedAt(second.arriveMs)).toBe(1);
    expect(walkedAt(timeline.endMs)).toBe(1);
  });

  test('branches that move together count together', () => {
    // The trunk is 0.4 of a width, each branch 0.5: half way along both branches, 0.4 + 0.25 + 0.25 of 1.4 is done.
    const timeline = walk(FORK.places, FORK.joins);
    const { walkedAt } = courseOf(timeline, 1);
    const [trunk, up] = timeline.lines;
    if (trunk === undefined || up === undefined) throw new Error('two lines');
    const lengths = timeline.lines.map(({ lineId }) => timeline.shapes.get(lineId)?.lengthWidths ?? 0);
    const [first = 0, second = 0, third = 0] = lengths;
    const whole = first + second + third;
    expect(whole).toBeCloseTo(1.4, 1);
    expect(walkedAt(trunk.arriveMs)).toBeCloseTo(first / whole, 9);
    expect(walkedAt((up.departMs + up.arriveMs) / 2)).toBeCloseTo((first + second / 2 + third / 2) / whole, 9);
    // The branches' curves differ by a hair, so one arrives just after the other: all is done at the later.
    expect(walkedAt(Math.max(...timeline.lines.map(({ arriveMs }) => arriveMs)))).toBe(1);
  });

  test('nothing is done on a route with nowhere to walk', () => {
    expect(courseOf(walk([]), 1).walkedAt(1_000)).toBe(0);
    expect(courseOf(walk([[0.5, 0.5]]), 1).walkedAt(1_000)).toBe(0);
  });
});

describe('where the walk is marked', () => {
  const gaps = (marks: readonly { readonly at: { readonly x: number; readonly y: number } }[], aspect = 1) =>
    marks.slice(1).map(({ at }, i) => {
      const before = marks[i]?.at ?? { x: 0, y: 0 };
      return Math.hypot(at.x - before.x, (at.y - before.y) * aspect);
    });

  test('at even steps from its start, a picture’s width over the most marks apart on a short route', () => {
    const course = courseOf(walk(ROW), 1);
    const marks = course.lines.flatMap((line) => line.marks);
    expect(course.spacing).toBe(1 / MOST_MARKS);
    // 0.4 of a width at 4,096 marks to a width: 1,638.4, so marks 0 to 1,638.
    expect(marks).toHaveLength(1_639);
    expect(marks.map(({ n }) => n)).toEqual(marks.map((_, i) => i));
    expect(marks[0]?.at).toEqual({ x: 0.1, y: 0.5 });
    for (const gap of gaps(marks)) expect(gap).toBeCloseTo(course.spacing, 9);
  });

  test('one line runs on into the next, and each mark knows how far along its own line it is', () => {
    const course = courseOf(walk(ROW), 1);
    const [first, second] = course.lines;
    if (first === undefined || second === undefined) throw new Error('two lines');
    // 0.2 of a width is 819.2 steps: marks 0 to 819 on the first line, and the next 0.8 of a step into the second.
    expect(first.marks).toHaveLength(820);
    expect(second.marks[0]?.n).toBe(820);
    expect(second.marks[0]?.at.x).toBeCloseTo(0.3 + 0.8 / MOST_MARKS, 9);
    // The lead moves by its line's samples, which lie closer at a stop, so a mark's share is the lead's own measure:
    // at that progress the lead stands on the mark.
    expect(first.marks[0]?.share).toBe(0);
    const timeline = walk(ROW);
    for (const [line, marks] of [[0, [1, 410, 819]], [1, [0, 500]]] as const) {
      const { marks: all, lineId } = course.lines[line] ?? { marks: [], lineId: '' };
      const samples = timeline.shapes.get(timeline.lines[line]?.lineId ?? '')?.samples ?? [];
      expect(timeline.lines[line]?.lineId).toBeDefined();
      expect(lineId).not.toBe('');
      for (const which of marks) {
        const mark = all[which];
        const lead = pointAt(samples, mark?.share ?? NaN);
        expect(lead?.x).toBeCloseTo(mark?.at.x ?? NaN, 9);
        expect(lead?.y).toBeCloseTo(mark?.at.y ?? NaN, 9);
      }
    }
    const shares = first.marks.map(({ share }) => share);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(shares.at(-1)).toBeLessThanOrEqual(1);
  });

  test('each mark holds the share of the walk done when the lead passes it', () => {
    const marks = courseOf(walk(ROW), 1).lines.flatMap((line) => line.marks);
    expect(marks[0]?.walked).toBe(0);
    expect(marks[410]?.walked).toBeCloseTo(410 / 1_638.4, 6);
    expect(marks[1_638]?.walked).toBeCloseTo(1_638 / 1_638.4, 6);
    const shares = marks.map(({ walked }) => walked);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
  });

  test('a route many pictures long is marked more sparsely, never by more marks', () => {
    // Eight widths, there and back across the picture.
    const zigzag = Array.from({ length: 11 }, (_, i): Pair => [i % 2 === 0 ? 0.1 : 0.9, 0.05 + i * 0.09]);
    const course = courseOf(walk(zigzag), 1);
    const marks = course.lines.flatMap((line) => line.marks);
    expect(course.spacing).toBeGreaterThan(1 / MOST_MARKS);
    expect(marks.length).toBeGreaterThan(MOST_MARKS - 2);
    expect(marks.length).toBeLessThanOrEqual(MOST_MARKS);
    expect(Math.max(...gaps(marks))).toBeLessThan(course.spacing * 1.001);
  });

  test('steps down a tall picture count by its height', () => {
    // A picture twice as tall as wide: 0.2 of its height is 0.4 of a width.
    const tall = courseOf(walk([[0.5, 0.2], [0.5, 0.4]], undefined, 0, 2), 2);
    const marks = tall.lines.flatMap((line) => line.marks);
    expect(marks).toHaveLength(1_639);
    for (const gap of gaps(marks, 2)) expect(gap).toBeCloseTo(tall.spacing, 9);
  });

  test('a branch follows the line the lead arrived by, and the first line follows none', () => {
    const course = courseOf(walk(FORK.places, FORK.joins), 1);
    expect(course.lines.map(({ follows }) => follows)).toEqual([null, 0, 0]);
    expect(courseOf(walk(ROW), 1).lines.map(({ follows }) => follows)).toEqual([null, 0]);
  });

  test('a route with nowhere to walk has no marks, and an aspect that is no size reads as 1', () => {
    expect(courseOf(walk([]), 1).lines).toEqual([]);
    expect(courseOf(walk([[0.5, 0.5]]), 1).lines).toEqual([]);
    const marked = (aspect: number) => courseOf(walk(ROW), aspect).lines.flatMap((line) => line.marks).length;
    expect([NaN, 0, -1, Infinity].map(marked)).toEqual([1_639, 1_639, 1_639, 1_639]);
  });
});
