// CORE-13.5 (D316): each shaped line takes its own samples, so its waves and wobble change only with its own look or a
// move of the stops its piece of the curve is drawn from (its two ends and the stop on each side of them), never when
// another stop of its run moves or lines are added to the route. Plain lines keep their run's samples: the drawn
// goldens, all plain, hold them (src/player/goldens.test.ts).
import { describe, expect, it, test } from 'vitest';
import { newLine, newPoint, newRoute, type Route } from '../model/scene';
import { SAMPLES_PER_WAVE } from '../geometry/lineShape';
import { OWN_SAMPLES, ownSamples, routeShape } from './shape';
import { leadWalk } from './walk';

type Shape = 'squiggle' | 'randomised';

/** A route of stops at `xs` along y = 0.5 with a slight bend, each line to the next; then `extra`, a line apart. */
function route(shape: Shape, xs: readonly number[], extra: readonly number[] = []): Route {
  // Each kind of id counted apart, so a stop or line added later leaves every earlier one's id, and its seed, as it was.
  const ids = (prefix: string) => {
    let n = 0;
    return () => `${prefix}${String((n += 1))}`;
  };
  const [stopId, lineId, apartId] = [ids('p'), ids('l'), ids('q')];
  const points = xs.map((x, i) => newPoint(stopId, { x, y: 0.5 + (i % 2) * 0.05, kind: 'stop' }));
  const lines = points.slice(1).map((point, i) => newLine(lineId, points[i]?.id ?? '', point.id));
  const apart = extra.map((x) => newPoint(apartId, { x, y: 0.2, kind: 'stop' }));
  const apartLines = apart.slice(1).map((point, i) => newLine(apartId, apart[i]?.id ?? '', point.id));
  const plain = { ...newRoute(ids('r')), points: [...points, ...apart], lines: [...lines, ...apartLines] };
  const settings = { ...plain.settings, line: { ...plain.settings.line, shape, frequency: 20 } };
  return { ...plain, leadStart: points[0]?.id ?? null, settings };
}

const samplesOf = (r: Route, lineId: string) => routeShape(r, leadWalk(r), 0.75).get(lineId)?.samples ?? [];

describe('CORE-13.5: a shaped line’s samples are its own', () => {
  test.each(['squiggle', 'randomised'] as const)('%s: moving a stop two lines on leaves the first line’s samples as they were', (shape) => {
    const before = route(shape, [0.1, 0.25, 0.4, 0.55, 0.7]);
    const after = route(shape, [0.1, 0.25, 0.4, 0.55, 0.95]);
    const first = before.lines[0]?.id ?? '';
    // The moved stop is the run's fifth: the first line's piece is drawn from the first three alone.
    expect(samplesOf(after, first)).toEqual(samplesOf(before, first));
    // Under the run's shared budget it changed: the run's samples are respaced over the run's new length.
    expect(samplesOf(before, first).length).toBeGreaterThan(2);
    // The moved stop's own line does change, so the comparison can see a move.
    const last = before.lines.at(-1)?.id ?? '';
    expect(samplesOf(after, last)).not.toEqual(samplesOf(before, last));
  });

  test.each(['squiggle', 'randomised'] as const)('%s: adding lines to the route leaves a line’s samples as they were', (shape) => {
    const before = route(shape, [0.1, 0.25, 0.4, 0.55]);
    // Two more stops on the run, past the stop after the first line's piece, and a run of three lines apart.
    const after = route(shape, [0.1, 0.25, 0.4, 0.55, 0.7, 0.85], [0.1, 0.3, 0.5, 0.7]);
    expect(after.lines.length).toBe(before.lines.length + 5);
    const first = before.lines[0]?.id ?? '';
    expect(samplesOf(after, first)).toEqual(samplesOf(before, first));
  });

  it('its waves are its frequency where its own length has room: 20 on a line half the image wide, whatever the route', () => {
    const crossings = (samples: readonly { y: number }[]) => {
      const signs = samples.slice(1, -1).map((p) => Math.sign(Number((p.y - 0.5).toFixed(12)))).filter((s) => s !== 0);
      return signs.filter((s, i) => i > 0 && s !== signs[i - 1]).length;
    };
    const flat = (xs: readonly number[]): Route => {
      const r = route('squiggle', xs);
      return { ...r, points: r.points.map((p) => ({ ...p, y: 0.5 })) };
    };
    const alone = flat([0.2, 0.7]);
    const many = flat([0.2, 0.7, ...Array.from({ length: 200 }, (_, i) => 0.7 + (0.29 * (i + 1)) / 200)]);
    for (const r of [alone, many]) {
      const samples = samplesOf(r, r.lines[0]?.id ?? '');
      expect(Math.floor((samples.length - 1) / SAMPLES_PER_WAVE)).toBeGreaterThanOrEqual(20);
      expect(crossings(samples)).toBe(2 * 20 - 1);
    }
  });

  it('its own samples keep its two authored ends exactly, at most OWN_SAMPLES intervals, the same on every call', () => {
    const ends = [{ x: 0.5, y: 0 }, { x: 0.5, y: 1 }];
    // An image three times as tall as wide: the line is three widths long, past the cap.
    const own = ownSamples(ends, 0, 3);
    expect(own).toHaveLength(OWN_SAMPLES + 1);
    expect([own[0], own.at(-1)]).toEqual(ends);
    expect(ownSamples(ends, 0, 3)).toEqual(own);
    // A line of no length is its two ends.
    expect(ownSamples([{ x: 0.3, y: 0.3 }, { x: 0.3, y: 0.3 }], 0, 1)).toHaveLength(2);
  });
});

describe('CORE-13.5: the memo keeps a shaped line drawn while its four stops stay put (D316)', () => {
  /** `value` frozen through, as the editor's store holds a project. */
  const frozen = <T>(value: T): T => {
    if (typeof value === 'object' && value !== null) {
      Object.values(value).forEach(frozen);
      Object.freeze(value);
    }
    return value;
  };
  /** `r` with its `index`th stop moved by `dx`: a new stop and points list, the same line objects, as a drag gives. */
  const moved = (r: Route, index: number, dx: number): Route =>
    frozen({ ...r, points: r.points.map((p, i) => (i === index ? { ...p, x: p.x + dx } : p)) });
  /** A fresh drawing of `r`'s lines: a copy, not frozen, so nothing is kept or read from the memo. */
  const fresh = (r: Route) => routeShape(structuredClone(r), leadWalk(r), 0.75);
  const drawn = (r: Route) => routeShape(r, leadWalk(r), 0.75);
  const xs = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];

  test.each(['squiggle', 'randomised'] as const)('%s: a kept line equals a fresh one, and a second drawing keeps every line', (shape) => {
    const r = frozen(route(shape, xs));
    const first = drawn(r);
    const second = drawn(r);
    const again = fresh(r);
    for (const line of r.lines) {
      expect(second.get(line.id)?.samples).toBe(first.get(line.id)?.samples);
      expect(second.get(line.id)).toEqual(again.get(line.id));
      expect(Object.isFrozen(second.get(line.id)?.samples)).toBe(true);
    }
  });

  test.each(['squiggle', 'randomised'] as const)('%s: a moved stop draws afresh exactly the lines that read it', (shape) => {
    const r = frozen(route(shape, xs));
    const before = drawn(r);
    // The fifth stop (index 4) is read by lines 2 to 5: the stop after line 2's end, line 3's end, line 4's start and
    // the stop before line 5's start. Lines 0, 1 and 6 do not read it.
    const after = moved(r, 4, 0.03);
    const shapes = drawn(after);
    const again = fresh(after);
    r.lines.forEach((line, k) => {
      const samples = shapes.get(line.id)?.samples;
      expect(shapes.get(line.id)).toEqual(again.get(line.id));
      if (k >= 2 && k <= 5) expect(samples, `line ${String(k)}`).not.toBe(before.get(line.id)?.samples);
      else expect(samples, `line ${String(k)}`).toBe(before.get(line.id)?.samples);
    });
  });

  it('a change of the route’s look, or of the aspect, draws every line afresh', () => {
    const r = frozen(route('squiggle', xs));
    const before = drawn(r);
    const looks = [{ amplitude: 4 }, { frequency: 7 }, { shape: 'randomised' as const }];
    const others = looks.map((look) => frozen({ ...r, settings: { ...r.settings, line: { ...r.settings.line, ...look } } }));
    for (const other of others) {
      // Each look drawn straight after the route's own, so only the one value changed differs from what is kept.
      drawn(r);
      const [shapes, again] = [drawn(other), fresh(other)];
      for (const line of r.lines) {
        expect(shapes.get(line.id)).toEqual(again.get(line.id));
        expect(shapes.get(line.id)?.samples).not.toBe(before.get(line.id)?.samples);
      }
    }
    drawn(r);
    const wider = routeShape(r, leadWalk(r), 0.5);
    for (const line of r.lines) {
      expect(wider.get(line.id)).toEqual(routeShape(structuredClone(r), leadWalk(r), 0.5).get(line.id));
    }
  });

  it('a two-way line walked the other way, its stops swapped, is drawn afresh: the way it is walked is in the key', () => {
    // A–B walked A to B, then the same line object with A and B's places swapped and walked from B: the places walked
    // are the same, left to right, but the line's saved orientation, and so its seed, differ.
    const base = route('squiggle', [0.2, 0.7]);
    const [a, b] = base.points;
    const line = base.lines[0];
    if (a === undefined || b === undefined || line === undefined) throw new Error('the route has two stops and a line');
    const twoWay = { ...line, direction: 'both ways' as const };
    const r = frozen({ ...base, lines: [twoWay] });
    const first = drawn(r).get(line.id)?.samples;
    const swapped = frozen({
      ...r,
      points: [{ ...a, x: b.x, y: b.y }, { ...b, x: a.x, y: a.y }],
      lines: r.lines,
      leadStart: b.id,
    });
    expect(leadWalk(swapped).walked.map((step) => step.from)).toEqual([b.id]);
    const shapes = drawn(swapped);
    expect(shapes.get(line.id)).toEqual(fresh(swapped).get(line.id));
    expect(shapes.get(line.id)?.samples).not.toBe(first);
    expect(shapes.get(line.id)?.samples).not.toEqual(first);
  });

  it('a line not frozen is drawn afresh each time, and nothing of it is kept', () => {
    const r = route('squiggle', xs);
    const line = r.lines[0]?.id ?? '';
    expect(drawn(r).get(line)?.samples).not.toBe(drawn(r).get(line)?.samples);
    expect(Object.isFrozen(drawn(r).get(line)?.samples)).toBe(false);
  });
});
