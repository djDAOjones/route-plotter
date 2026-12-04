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
