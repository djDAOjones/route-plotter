// FEAT-09 stage 1: the edge under a route's line, through the module's own `evaluate`: it lies where the line is drawn
// at that moment, in every appearance, at each line's own width, and nowhere a line is hidden. The line itself is read
// from the core, where both features read it, since no feature may reach another. v3's bounds are its casing's
// (v3/src/config/constants.js:68–69) and its glow's (:75–78).
import { describe, expect, test } from 'vitest';
import { HIDDEN_LINE, newLine, newPoint, newRoute, type Route } from '../../../core/model/scene';
import { check } from '../../../core/schema/check';
import { defaultsOf } from '../../../core/schema/field';
import { drawnLine } from '../../../core/timing/drawnLine';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { LINE_GLOW, type Edge } from './lineGlow';

type LineSettings = Route['settings']['line'];
type LineLook = Partial<Pick<Route['lines'][number], 'colour' | 'width' | 'dash'>>;

const DEFAULTS = defaultsOf(LINE_GLOW.settings.of);
const APPEARANCES = ['whole', 'grows', 'shrinks', 'trail', 'hidden'] as const;

/** a → b, then b forks to c and d, and c → a closes a loop the lead leaves out; the lead walks for 9 s from 0. */
function routeOf(line: Partial<LineSettings> = {}, looks: readonly LineLook[] = []): Route {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const places = [[0.1, 0.5], [0.4, 0.3], [0.8, 0.2], [0.7, 0.8]];
  const points = places.map(([x = 0, y = 0]) => newPoint(nextId, { x, y, kind: 'stop' }));
  const idOf = (i: number) => points[i]?.id ?? '';
  const plain = newRoute(nextId);
  return {
    ...plain,
    points,
    leadStart: idOf(0),
    lines: ([[0, 1], [1, 2], [1, 3], [2, 0]] as const).map(([from, to], i) => ({
      ...newLine(nextId, idOf(from), idOf(to)),
      ...looks[i],
    })),
    settings: {
      ...plain.settings,
      lead: { ...plain.settings.lead, timing: 'total time', totalTimeMs: 9_000, startsAtMs: 0 },
      line: { ...plain.settings.line, ...line },
    },
  };
}

/** What the composer will hand the feature at a moment (src/core/feature/contract.ts, AddedRouteInput). */
function inputOf(route: Route, timeMs: number, settings = DEFAULTS, lessMotion = false) {
  const timeline = composeTimeline(route, 1);
  const shape = { points: route.points, lines: route.lines, leadStart: route.leadStart, marks: route.marks };
  const own = { point: () => ({}), line: () => ({}) };
  const lead = leadAt(timeline, timeMs);
  const fixed = { aspect: 1, seed: 1, scale: 1 };
  return { settings, core: route.settings, route: { shape, timeline }, own, ...fixed, timeMs, lead, lessMotion };
}

function edgeAt(route: Route, timeMs: number, settings = DEFAULTS): Edge {
  const result = LINE_GLOW.evaluate(inputOf(route, timeMs, settings));
  if (!result.ok) throw new Error(result.reason);
  return result.value;
}

/** The line's own strokes at that moment, as the line's layer draws them. */
function strokesAt(route: Route, timeMs: number) {
  const { core, ...rest } = inputOf(route, timeMs);
  return drawnLine({ ...rest, settings: core.line }).strokes;
}

describe('the edge’s settings', () => {
  test('an author reads "Line edge", the owner’s choice (R4), while a saved file keeps its first name', () => {
    expect(LINE_GLOW.title).toBe('Line edge');
    expect(LINE_GLOW.id).toBe('line-glow');
  });

  test('v3’s casing is where a new edge starts: white, 1 each side, clean', () => {
    expect(DEFAULTS).toEqual({ colour: '#ffffff', beyond: 1, softness: 0 });
  });

  test('the width beyond the line runs from v3’s casing to v3’s widest glow, 14 each side', () => {
    const accepts = (change: object) => check(LINE_GLOW.settings, { ...DEFAULTS, ...change }, 'line-glow').ok;
    for (const beyond of [1, 7.5, 14]) expect(accepts({ beyond })).toBe(true);
    for (const beyond of [0, 0.9, 14.1, null]) expect(accepts({ beyond })).toBe(false);
  });

  test('softness runs from none to a full glow, and an empty one is refused, never read as none', () => {
    const accepts = (softness: unknown) => check(LINE_GLOW.settings, { ...DEFAULTS, softness }, 'line-glow').ok;
    for (const softness of [0, 50, 100]) expect(accepts(softness)).toBe(true);
    for (const softness of [-1, 101, null, Number.NaN]) expect(accepts(softness)).toBe(false);
  });

  test('the edge always has a colour: “none” is not one', () => {
    expect(check(LINE_GLOW.settings, { ...DEFAULTS, colour: HIDDEN_LINE }, 'line-glow').ok).toBe(false);
  });
});

describe('the edge follows the line as it is drawn', () => {
  for (const appearance of APPEARANCES) {
    for (const shape of ['line', 'squiggle'] as const) {
      test(`${appearance}, ${shape}: the same points as the line, at every moment`, () => {
        const route = routeOf({ appearance, shape });
        for (const ms of [0, 1_500, 4_500, 8_000, 9_000, 9_400, 60_000]) {
          const runs = edgeAt(route, ms).widths.flatMap((each) => each.runs);
          expect(runs).toEqual(strokesAt(route, ms).map((stroke) => stroke.points));
        }
      });
    }
  }

  test('a line that grows has an edge that ends under the lead', () => {
    const route = routeOf({ appearance: 'grows' });
    const { lead } = inputOf(route, 1_000);
    const [only] = edgeAt(route, 1_000).widths;
    expect(only?.runs).toHaveLength(1);
    expect(only?.runs[0]?.at(-1)).toEqual(lead.main?.at);
  });

  test('a hidden route has no edge, and a hidden line none under it', () => {
    expect(edgeAt(routeOf({ appearance: 'hidden' }), 4_500).widths).toEqual([]);
    const all = [{ colour: HIDDEN_LINE }, { colour: HIDDEN_LINE }, { colour: HIDDEN_LINE }, { colour: HIDDEN_LINE }];
    expect(edgeAt(routeOf({ appearance: 'whole' }, all), 4_500).widths).toEqual([]);
    const route = routeOf({ appearance: 'whole' }, [{}, { colour: HIDDEN_LINE }]);
    const hidden = inputOf(route, 0).route.timeline.shapes.get(route.lines[1]?.id ?? '')?.samples.slice(1, -1) ?? [];
    const drawn = edgeAt(route, 4_500).widths.flatMap((each) => each.runs.flat());
    expect(hidden.length).toBeGreaterThan(0);
    for (const { x, y } of hidden) expect(drawn.some((point) => point.x === x && point.y === y)).toBe(false);
  });
});

describe('each line’s own width', () => {
  test('lines of one width are one entry, so their edge is painted once where they meet', () => {
    const looks: LineLook[] = [{ colour: '#0072b2' }, { dash: 'dashed' }];
    const { widths } = edgeAt(routeOf({ appearance: 'whole', thickness: 3 }, looks), 0);
    expect(widths).toHaveLength(1);
    expect(widths[0]?.width).toBe(3);
    expect(widths[0]?.runs.length).toBeGreaterThan(1);
  });

  test('a line with a width of its own has its edge at that width', () => {
    const route = routeOf({ appearance: 'whole', thickness: 3 }, [{}, { width: 12 }]);
    const { widths } = edgeAt(route, 0);
    expect(widths.map((each) => each.width).sort((a, b) => a - b)).toEqual([3, 12]);
    const wide = strokesAt(route, 0).filter((stroke) => stroke.style.width === 12);
    expect(widths.find((each) => each.width === 12)?.runs).toEqual(wide.map((stroke) => stroke.points));
  });
});

describe('its timing', () => {
  test('it carries its settings to the drawing and changes with nothing but the line', () => {
    const settings = { colour: '#0072b2', beyond: 6, softness: 40 };
    expect(edgeAt(routeOf(), 4_500, settings)).toMatchObject(settings);
    const route = routeOf({ appearance: 'whole' });
    expect(edgeAt(route, 0)).toEqual(edgeAt(route, 8_000));
  });

  test('it has no motion of its own, so less motion changes nothing', () => {
    const route = routeOf({ appearance: 'trail' });
    const [less, full] = [true, false].map((asked) => LINE_GLOW.evaluate(inputOf(route, 4_500, DEFAULTS, asked)));
    expect(less).toEqual(full);
  });

  test('it adds no time: the line already holds the scene for its trail', () => {
    expect(LINE_GLOW.end(inputOf(routeOf({ appearance: 'trail' }), 0))).toBeNull();
  });
});
