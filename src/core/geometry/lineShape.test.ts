// CORE-13 stage 2 (D294): the wavy and randomised line shapes. Unit by unit (`shapeLine`, `swingAt`, `shapeSeed`): the
// two ends kept exactly; the wave measured along the line's length, so the same at any number of samples; too few
// samples for a wave drawn with fewer whole waves, or plain; the seed a function of the line's own saved inputs alone.
// Then each look reached from a saved setting: a project saved as JSON, opened through the check at open
// (`checkScene`) and timed (`composeTimeline`), as a file is; and a bad shape, wave size or frequency refused at open
// by the declarations alone, naming the field.
import { describe, expect, it, test } from 'vitest';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../model/scene';
import { ownSamples, routeShape } from '../timing/shape';
import { composeTimeline, leadAt } from '../timing/timeline';
import { leadWalk } from '../timing/walk';
import { SAMPLES_PER_WAVE, shapeLine, shapeSeed, swingAt, type ShapeLook } from './lineShape';
import { item } from './item';
import type { ImagePoint } from './units';

/** A straight line across the image at y = 0.5, from x = 0.1 to x = 0.9, in `intervals` equal steps. */
const straight = (intervals: number): ImagePoint[] =>
  Array.from({ length: intervals + 1 }, (_, i) => ({ x: 0.1 + (0.8 * i) / intervals, y: 0.5 }));

const look = (shape: ShapeLook['shape'], frequency = 5, amplitude = 2): ShapeLook => ({ shape, amplitude, frequency });

/** The zero crossings of a line's swing across y = 0.5, its inner samples only: a whole wave crosses twice, less one at the end. */
const crossings = (points: readonly ImagePoint[]) => {
  const signs = points.slice(1, -1).map((p) => Math.sign(Number((p.y - 0.5).toFixed(12)))).filter((s) => s !== 0);
  return signs.filter((s, i) => i > 0 && s !== signs[i - 1]).length;
};

describe('a line’s shape, unit by unit', () => {
  it('a plain line is the samples given, the same array, its length unstretched', () => {
    const samples = straight(100);
    expect(shapeLine(samples, 1, look('line'), 7)).toEqual({ samples, stretch: 1 });
    expect(shapeLine(samples, 1, look('line'), 7).samples).toBe(samples);
  });

  test.each(['squiggle', 'randomised'] as const)('%s keeps both authored ends exactly, and swings from zero there', (shape) => {
    const samples = straight(200);
    const { samples: drawn, stretch } = shapeLine(samples, 0.75, look(shape), 12345);
    expect(drawn[0]).toBe(samples[0]);
    expect(drawn[200]).toBe(samples[200]);
    const swing = swingAt(shape, 5, 12345);
    expect(swing(0)).toBe(0);
    expect(Math.abs(swing(1))).toBeLessThan(1e-12);
    // The samples beside each end are barely moved, under a quarter of the peak (0.02 of the width, over the aspect, in
    // image fractions down): the swing starts and ends at zero, not at a step.
    const peak = 0.02 / 0.75;
    for (const i of [1, 199]) expect(Math.abs((drawn[i]?.y ?? 0) - 0.5)).toBeLessThan(peak / 4);
    expect(Math.max(...drawn.map((p) => Math.abs(p.y - 0.5)))).toBeGreaterThan(peak / 2);
    expect(stretch).toBeGreaterThan(1);
  });

  test.each(['squiggle', 'randomised'] as const)('%s swings by no more than its amplitude, a share of the image’s width', (shape) => {
    const { samples: drawn } = shapeLine(straight(400), 1, look(shape, 5, 4), 99);
    expect(Math.max(...drawn.map((p) => Math.abs(p.y - 0.5)))).toBeLessThanOrEqual(0.04 + 1e-12);
  });

  it('a wide image swings by the same share of its width: the swing is across the curve in image widths', () => {
    const tall = 0.5;
    const { samples: drawn } = shapeLine(straight(400), tall, look('squiggle', 5, 4), 1);
    const widths = Math.max(...drawn.map((p) => Math.abs(p.y - 0.5) * tall));
    expect(widths).toBeCloseTo(0.04, 3);
  });

  test.each(['squiggle', 'randomised'] as const)(
    '%s is measured along the line, never by sample: at 160 or 1,600 samples each lies on the same wave',
    (shape) => {
      const swing = swingAt(shape, 5, 4242);
      for (const intervals of [160, 1_600]) {
        const { samples: drawn } = shapeLine(straight(intervals), 1, look(shape), 4242);
        drawn.forEach((p, i) => {
          const t = (0.8 * i) / intervals / 0.8;
          expect(p.y - 0.5).toBeCloseTo(0.02 * swing(t), 12);
        });
      }
    },
  );

  it('the wavy line makes `frequency` whole waves on each line, as v3’s did', () => {
    expect(crossings(shapeLine(straight(400), 1, look('squiggle', 5), 0).samples)).toBe(2 * 5 - 1);
    expect(crossings(shapeLine(straight(400), 1, look('squiggle', 20), 0).samples)).toBe(2 * 20 - 1);
  });

  it(`too few samples for its waves (fewer than ${SAMPLES_PER_WAVE} a wave): as many whole waves as fit, and plain if none fits`, () => {
    expect(crossings(shapeLine(straight(5 * SAMPLES_PER_WAVE), 1, look('squiggle', 5), 0).samples)).toBe(9);
    expect(crossings(shapeLine(straight(5 * SAMPLES_PER_WAVE - 1), 1, look('squiggle', 5), 0).samples)).toBe(7);
    const short = straight(SAMPLES_PER_WAVE - 1);
    for (const shape of ['squiggle', 'randomised'] as const) {
      expect(shapeLine(short, 1, look(shape, 1), 0)).toEqual({ samples: short, stretch: 1 });
    }
  });

  it('the seed is a function of the line’s id and its two saved ends alone, the same every time', () => {
    const [a, b] = [{ x: 0.1, y: 0.2 }, { x: 0.7, y: 0.4 }];
    expect(shapeSeed('l1', a, b)).toBe(shapeSeed('l1', { ...a }, { ...b }));
    expect(shapeSeed('l2', a, b)).not.toBe(shapeSeed('l1', a, b));
    expect(shapeSeed('l1', { x: 0.1000001, y: 0.2 }, b)).not.toBe(shapeSeed('l1', a, b));
    expect(shapeSeed('l1', b, a)).not.toBe(shapeSeed('l1', a, b));
    // Pinned, so a change in the hash, or a host's own random number, shows here: every engine gives these.
    expect([shapeSeed('l1', a, b), shapeSeed('', { x: 0, y: 0 }, { x: 1, y: 1 })]).toEqual([807_472_038, 2_614_578_133]);
  });

  it('randomised wobbles are seeded: one seed gives one line, another seed another', () => {
    const one = shapeLine(straight(400), 1, look('randomised'), 1).samples;
    expect(shapeLine(straight(400), 1, look('randomised'), 1).samples).toEqual(one);
    expect(shapeLine(straight(400), 1, look('randomised'), 2).samples).not.toEqual(one);
  });
});

type ShapeSettings = Partial<Pick<Route['settings']['line'], 'shape' | 'amplitude' | 'frequency'>>;
type OwnShape = Route['lines'][number]['shape'];

/**
 * A project of one route of four stops in a row at y = 0.5, joined by three lines in order: its plain curve is the
 * straight line y = 0.5, so a shape shows as y off 0.5. The route's shape settings and each line's own shape as given;
 * saved as JSON and opened through the check at open, as a file is.
 */
function opened(routeShape: ShapeSettings = {}, own: readonly OwnShape[] = [], xs: readonly number[] = [0.1, 0.4, 0.6, 0.9]): Route {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = xs.map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = points.slice(1).map((point, i) => ({ ...newLine(nextId, points[i]?.id ?? '', point.id), shape: own[i] ?? null }));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const route = { ...plain, settings: { ...plain.settings, line: { ...plain.settings.line, ...routeShape } } };
  const verdict = checkScene(JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] })));
  if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
  const [only] = verdict.value.routes;
  if (only === undefined) throw new Error('no route opened');
  return only;
}

const shapesOf = (route: Route) => composeTimeline(route, 0.75).shapes;
const offLine = (samples: readonly ImagePoint[]) => Math.max(...samples.map((p) => Math.abs(p.y - 0.5)));

describe('each shape reached from a saved setting', () => {
  test.each(['squiggle', 'randomised'] as const)('the route’s shape, %s: every line shaped, its ends its stops', (shape) => {
    const route = opened({ shape });
    const plain = shapesOf(opened());
    for (const line of route.lines) {
      const drawn = shapesOf(route).get(line.id);
      const before = plain.get(line.id);
      if (!drawn || !before) throw new Error('no shape');
      expect(offLine(before.samples)).toBe(0);
      expect(offLine(drawn.samples)).toBeGreaterThan(0.005);
      // Its samples are its own (CORE-13.5, D316), room for the route's five waves, not its share of the run's.
      expect(Math.floor((drawn.samples.length - 1) / SAMPLES_PER_WAVE)).toBeGreaterThanOrEqual(5);
      expect([drawn.samples[0], drawn.samples.at(-1)]).toEqual([before.samples[0], before.samples.at(-1)]);
      expect(drawn.lengthWidths).toBeGreaterThan(before.lengthWidths);
    }
  });

  it('one line’s own shape, its neighbours left empty on a plain route: only that line is shaped', () => {
    const route = opened({}, [null, 'squiggle', null]);
    const [a, b, c] = route.lines.map((line) => shapesOf(route).get(line.id));
    const [pa, , pc] = opened().lines.map((line) => shapesOf(opened()).get(line.id));
    expect(offLine(b?.samples ?? [])).toBeGreaterThan(0.005);
    expect([a, c]).toEqual([pa, pc]);
  });

  it('a line’s own shape wins over the route’s, and an empty one takes the route’s', () => {
    const route = opened({ shape: 'randomised' }, ['line', null, null]);
    const [a, b] = route.lines.map((line) => shapesOf(route).get(line.id));
    expect(offLine(a?.samples ?? [])).toBe(0);
    expect(offLine(b?.samples ?? [])).toBeGreaterThan(0.005);
  });

  it('the wave size and frequency are the route’s: a bigger amplitude swings further', () => {
    const small = offLine(shapesOf(opened({ shape: 'squiggle', amplitude: 1 })).get('id5')?.samples ?? []);
    const big = offLine(shapesOf(opened({ shape: 'squiggle', amplitude: 4 })).get('id5')?.samples ?? []);
    expect(big / small).toBeCloseTo(4, 1);
  });

  it('the lead follows the line as drawn: its head leaves y = 0.5 on a wavy route', () => {
    const timeline = composeTimeline(opened({ shape: 'squiggle' }), 0.75);
    const heads = Array.from({ length: 200 }, (_, i) => leadAt(timeline, (timeline.endMs * i) / 200).heads[0]?.at.y ?? 0.5);
    expect(Math.max(...heads.map((y) => Math.abs(y - 0.5)))).toBeGreaterThan(0.01);
  });

  it('the same project, opened twice, draws the same samples byte for byte', () => {
    const json = (route: Route) => JSON.stringify([...shapesOf(route)]);
    expect(json(opened({ shape: 'randomised' }))).toBe(json(opened({ shape: 'randomised' })));
    expect(json(opened({ shape: 'squiggle' }, [null, 'randomised']))).toBe(json(opened({ shape: 'squiggle' }, [null, 'randomised'])));
  });

  it('a route whose lines are all plain draws exactly as before stage 2, whatever its wave size and frequency', () => {
    const route = opened({ shape: 'line', amplitude: 10, frequency: 20 }, ['line', null, 'line']);
    const before = routeShape({ points: route.points, lines: route.lines }, leadWalk(route), 0.75);
    expect([...shapesOf(route)]).toEqual([...before]);
  });

  it('each line is shaped from its own seed: its id and its two saved ends, never its place in the route', () => {
    const route = opened({ shape: 'randomised' });
    const at = (id: string) => route.points.find((p) => p.id === id) ?? { x: Number.NaN, y: Number.NaN };
    route.lines.forEach((line, k) => {
      const seed = shapeSeed(line.id, at(line.from), at(line.to));
      // The run is the route's points in order; the shaped line takes its own samples of its piece (CORE-13.5, D316).
      const own = ownSamples(route.points.map((p) => ({ x: p.x, y: p.y })), k, 0.75);
      const expected = shapeLine(own, 0.75, look('randomised'), seed).samples;
      expect(shapesOf(route).get(line.id)?.samples).toEqual(expected);
    });
  });

  it('moving one stop re-seeds only the lines touching it', () => {
    const seeds = (route: Route) =>
      route.lines.map((line) => {
        const at = (id: string) => route.points.find((p) => p.id === id) ?? { x: Number.NaN, y: Number.NaN };
        return shapeSeed(line.id, at(line.from), at(line.to));
      });
    const before = seeds(opened({ shape: 'randomised' }));
    const after = seeds(opened({ shape: 'randomised' }, [], [0.1, 0.4, 0.65, 0.9]));
    expect(after.map((seed, i) => seed === before[i])).toEqual([true, false, false]);
  });

  it('moving a stop changes no line in another run: a line the lead does not walk keeps every sample', () => {
    // Two lines a>b and c>d, apart: c>d is a run of its own (left out of the walk), so moving d leaves a>b as it was.
    const two = (dx: number) => {
      let n = 0;
      const nextId = () => `t${String((n += 1))}`;
      const [a, b, c, d] = [0.1, 0.4, 0.6, 0.9].map((x, i) => newPoint(nextId, { x: i === 3 ? x + dx : x, y: 0.5, kind: 'stop' }));
      if (!a || !b || !c || !d) throw new Error('no points');
      const lines = [newLine(nextId, a.id, b.id), newLine(nextId, c.id, d.id)];
      const route = { ...newRoute(nextId), points: [a, b, c, d], lines, leadStart: a.id };
      const shaped = { ...route, settings: { ...route.settings, line: { ...route.settings.line, shape: 'randomised' as const } } };
      return [...composeTimeline(shaped, 0.75).shapes.values()].map((shape) => JSON.stringify(shape));
    };
    const [ab, cd] = two(0);
    const [ab2, cd2] = two(0.05);
    expect(ab2).toBe(ab);
    expect(cd2).not.toBe(cd);
  });
});

describe('a bad shape is refused at open, by the declarations alone, naming the field', () => {
  const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
  const objectAt = (value: unknown, ...keys: readonly (string | number)[]): Record<string, unknown> => {
    const found = keys.reduce<unknown>((at, key) => (isObject(at) ? at[String(key)] : undefined), value);
    if (!isObject(found)) throw new Error(`the saved file has no object at ${keys.join('.')}`);
    return found;
  };
  const saved = () => {
    let n = 0;
    const nextId = () => `id${String((n += 1))}`;
    const [a, b] = [newPoint(nextId, { x: 0.1, y: 0.5, kind: 'stop' }), newPoint(nextId, { x: 0.9, y: 0.5, kind: 'stop' })];
    const route = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
    const file: unknown = JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] }));
    return { file, routeLine: objectAt(file, 'routes', 0, 'settings', 'line'), line: objectAt(file, 'routes', 0, 'lines', 0) };
  };
  type Saved = ReturnType<typeof saved>;

  test.each([
    ['the route’s shape, unknown', (s: Saved) => (s.routeLine.shape = 'wavy'), 'routes[0].settings.line.shape', 'choice'],
    ['the route’s shape, missing', (s: Saved) => delete s.routeLine.shape, 'routes[0].settings.line.shape', 'missing'],
    ['the amplitude, too small', (s: Saved) => (s.routeLine.amplitude = 0.1), 'routes[0].settings.line.amplitude', 'range'],
    ['the amplitude, too large', (s: Saved) => (s.routeLine.amplitude = 10.5), 'routes[0].settings.line.amplitude', 'range'],
    ['the frequency, none', (s: Saved) => (s.routeLine.frequency = 0), 'routes[0].settings.line.frequency', 'range'],
    ['the frequency, too many', (s: Saved) => (s.routeLine.frequency = 21), 'routes[0].settings.line.frequency', 'range'],
    ['the frequency, not whole', (s: Saved) => (s.routeLine.frequency = 2.5), 'routes[0].settings.line.frequency', 'integer'],
    ['a line’s shape, unknown', (s: Saved) => (s.line.shape = 'dashed'), 'routes[0].lines[0].shape', 'choice'],
    ['a line’s shape, missing', (s: Saved) => delete s.line.shape, 'routes[0].lines[0].shape', 'missing'],
  ])('%s', (_name, spoil, path, rule) => {
    const parts = saved();
    expect(checkScene(parts.file).ok).toBe(true);
    spoil(parts);
    const verdict = checkScene(parts.file);
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.problems.map((p) => [p.path, p.rule])).toEqual([[path, rule]]);
  });

  it('a new project holds the defaults: the route plain, a wave of 2 percent, 5 waves; a new line no shape of its own', () => {
    const route = newRoute(() => 'r');
    expect(route.settings.line).toMatchObject({ shape: 'line', amplitude: 2, frequency: 5 });
    expect(newLine(() => 'l', 'a', 'b').shape).toBeNull();
  });
});

// Brief 220 (Codex list items 29-31 and D306): tests that tell the faults they name.
describe('a line’s shape: placement, direction, frequency and the wave cap', () => {
  test.each(['squiggle', 'randomised'] as const)(
    '%s on unevenly spaced samples lies on the wave by its distance along the line, never by its index (item 29)',
    (shape) => {
      // Samples bunched at the start: x = 0.1 + 0.8 · (i/160)², so the share of the length is (x − 0.1) / 0.8, not i/160.
      const uneven = Array.from({ length: 161 }, (_, i) => ({ x: 0.1 + 0.8 * (i / 160) ** 2, y: 0.5 }));
      const swing = swingAt(shape, 5, 4242);
      const { samples: drawn } = shapeLine(uneven, 1, look(shape), 4242);
      drawn.forEach((p, i) => expect(p.y - 0.5).toBeCloseTo(0.02 * swing((item(uneven, i).x - 0.1) / 0.8), 12));
      // By index the inner samples would differ, so the two placements are told apart.
      expect(drawn.some((p, i) => Math.abs(p.y - 0.5 - 0.02 * swing(i / 160)) > 1e-3)).toBe(true);
    },
  );

  it('a randomised both-ways line walked from either end draws the same line, its samples in the walk’s order (item 30)', () => {
    const plain = opened({ shape: 'randomised' }, [], [0.1, 0.9]);
    const both = { ...plain, lines: plain.lines.map((line) => ({ ...line, direction: 'both ways' as const })) };
    const fromB = { ...both, leadStart: both.points[1]?.id ?? null };
    const [lineId] = both.lines.map((line) => line.id);
    const ahead = shapesOf(both).get(lineId ?? '');
    const back = shapesOf(fromB).get(lineId ?? '');
    expect(offLine(ahead?.samples ?? [])).toBeGreaterThan(0.005);
    // Walked from B the line's samples run from B (the run is sampled from its own first point, so the count may
    // differ by one): each lies on the line drawn from A, and its length is the same.
    const near = (p: ImagePoint) => Math.min(...(ahead?.samples ?? []).map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
    expect(Math.max(...(back?.samples ?? []).map(near))).toBeLessThan(2e-3);
    expect([back?.samples[0], back?.samples.at(-1)]).toEqual([ahead?.samples.at(-1), ahead?.samples[0]]);
    expect(back?.lengthWidths).toBeCloseTo(ahead?.lengthWidths ?? 0, 6);
    // The line is straight from x 0.1 to 0.9, so the walk's order shows in x (Codex list item 37): walked from A every
    // sample lies further right than the one before, walked from B further left; a reversal of the ends alone fails here.
    const steps = (samples: readonly ImagePoint[]) => samples.slice(1).map((p, i) => p.x - item(samples, i).x);
    expect(Math.min(...steps(ahead?.samples ?? []))).toBeGreaterThan(0);
    expect(Math.max(...steps(back?.samples ?? []))).toBeLessThan(0);
    expect(back?.samples.length).toBeGreaterThan(2);
  });

  it('the route’s saved frequency is read: 2 and 8 give 2 and 8 waves on a line with samples enough for both (item 31)', () => {
    const counts = [2, 8].map((frequency) => {
      const route = opened({ shape: 'squiggle', frequency }, [], [0.1, 0.9]);
      const samples = shapesOf(route).get(route.lines[0]?.id ?? '')?.samples ?? [];
      // Under the cap: the line holds samples for more waves than asked.
      expect(Math.floor((samples.length - 1) / SAMPLES_PER_WAVE)).toBeGreaterThan(frequency);
      return crossings(samples);
    });
    expect(counts).toEqual([2 * 2 - 1, 2 * 8 - 1]);
  });

  it('CORE-13.5 (D316, replacing D306): a line’s waves are capped by its own samples, so moving a stop two lines on changes it not', () => {
    // At frequency 20 each line draws min(20, floor(samples / SAMPLES_PER_WAVE)) waves; the short first line is under the cap.
    const waves = (xs: readonly number[]) => {
      const route = opened({ shape: 'squiggle', frequency: 20 }, [], xs);
      return route.lines.map((line, i) => {
        const samples = shapesOf(route).get(line.id)?.samples ?? [];
        const cap = Math.floor((samples.length - 1) / SAMPLES_PER_WAVE);
        if (i === 0) expect(cap).toBeLessThan(20);
        expect(crossings(samples)).toBe(2 * Math.min(20, cap) - 1);
        return samples;
      });
    };
    const [ab] = waves([0.1, 0.2, 0.3, 0.9]);
    // Moving D alone, on the third line, leaves the first line's samples as they were: its piece of the curve is drawn
    // from A, B and C alone, and sampled on its own (src/core/timing/shape.ts, `ownSamples`).
    const [moved] = waves([0.1, 0.2, 0.3, 0.99]);
    expect(moved).toEqual(ab);
  });
});
