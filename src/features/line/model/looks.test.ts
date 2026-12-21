// CORE-13, stage 1 (D291, D292): the line's looks, each reached from a saved setting. A project is saved as data
// (JSON), opened through the scene's own check at open (`checkScene`), and evaluated by the line module's own
// `evaluate`: the route's dash; a line's own colour, width and dash, each empty meaning the route's, field by field;
// lines that touch in one look joined in one stroke, and a change of look breaking the stroke there. A bad value is
// refused at open by the declarations alone, naming the field. The drawing's side is `../draw/looks.test.ts`.
import { describe, expect, test } from 'vitest';
import { HIDDEN_LINE, checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { LINE } from './line';

type LineLook = Pick<Route['lines'][number], 'colour' | 'width' | 'dash' | 'direction'>;
type RouteLook = Partial<Route['settings']['line']>;

const BLUE = '#0072b2';
const GREEN = '#009e73';

/**
 * A project of one route of four stops in a row, joined by three lines in order, the route's line shown whole; the
 * route's look and each line's own look as given. Saved as JSON and opened through the check at open, as a file is.
 */
function opened(routeLook: RouteLook = {}, lineLooks: readonly Partial<LineLook>[] = []): Route {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [0.1, 0.3, 0.5, 0.7].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = points.slice(1).map((point, i) => ({ ...newLine(nextId, points[i]?.id ?? '', point.id), ...lineLooks[i] }));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const route = { ...plain, settings: { ...plain.settings, line: { ...plain.settings.line, appearance: 'whole' as const, ...routeLook } } };
  const saved: unknown = JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] }));
  const verdict = checkScene(saved);
  if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
  const [only] = verdict.value.routes;
  if (only === undefined) throw new Error('no route opened');
  return only;
}

/** The line's strokes once the lead has finished, through the module's own `evaluate`. */
function strokesOf(route: Route, timeMs = 60_000) {
  const timeline = composeTimeline(route, 1);
  const shape = { points: route.points, lines: route.lines, leadStart: route.leadStart, marks: route.marks };
  const input = { route: { shape, timeline }, seed: 1, scale: 1, timeMs, lead: leadAt(timeline, timeMs) };
  const result = LINE.evaluate({ ...input, settings: LINE.select(route.settings) });
  if (!result.ok) throw new Error(result.reason);
  return result.value.strokes;
}

const looksOf = (route: Route) => strokesOf(route).map(({ style }) => style);

describe('a new project carries the looks at their defaults (D292)', () => {
  test('the route is solid, and a new line holds no look of its own', () => {
    const route = newRoute(() => 'r');
    expect(route.settings.line.dash).toBe('solid');
    expect(newLine(() => 'l', 'a', 'b')).toMatchObject({ colour: null, width: null, dash: null });
  });

  test('so it draws as before: one solid stroke in the route’s colour and thickness', () => {
    expect(looksOf(opened())).toEqual([{ colour: '#d55e00', width: 3, dash: 'solid' }]);
  });
});

describe('the route’s dash, saved and drawn', () => {
  test.each(['dashed', 'dotted'] as const)('a route saved %s draws every line that way, in one stroke', (dash) => {
    expect(looksOf(opened({ dash, thickness: 7 }))).toEqual([{ colour: '#d55e00', width: 7, dash }]);
  });
});

describe('a line’s own look, field by field, empty meaning the route’s', () => {
  test('a line’s own colour: that line alone takes it; its width and dash stay the route’s', () => {
    const route = opened({ dash: 'dashed', thickness: 7 }, [{}, { colour: BLUE }]);
    expect(looksOf(route)).toEqual([
      { colour: '#d55e00', width: 7, dash: 'dashed' },
      { colour: BLUE, width: 7, dash: 'dashed' },
      { colour: '#d55e00', width: 7, dash: 'dashed' },
    ]);
  });

  test('a line’s own width: that line alone takes it; its colour and dash stay the route’s', () => {
    const route = opened({ colour: GREEN, dash: 'dotted' }, [{ width: 12 }]);
    expect(looksOf(route)).toEqual([
      { colour: GREEN, width: 12, dash: 'dotted' },
      { colour: GREEN, width: 3, dash: 'dotted' },
    ]);
  });

  test('a line’s own dash: that line alone takes it; its colour and width stay the route’s', () => {
    const route = opened({ colour: GREEN, thickness: 5, dash: 'dashed' }, [{}, {}, { dash: 'solid' }]);
    expect(looksOf(route)).toEqual([
      { colour: GREEN, width: 5, dash: 'dashed' },
      { colour: GREEN, width: 5, dash: 'solid' },
    ]);
  });

  test('all three of a line’s own, beside a neighbour left empty', () => {
    const route = opened({}, [{ colour: BLUE, width: 1, dash: 'dotted' }, {}]);
    expect(looksOf(route)).toEqual([
      { colour: BLUE, width: 1, dash: 'dotted' },
      { colour: '#d55e00', width: 3, dash: 'solid' },
    ]);
  });
});

describe('strokes join in one look and break at a change of look', () => {
  test('three touching lines in one look are one stroke through both bends', () => {
    const [only, ...rest] = strokesOf(opened());
    expect(rest).toEqual([]);
    expect(only?.points.at(0)).toEqual({ x: 0.1, y: 0.5 });
    expect(only?.points.at(-1)).toEqual({ x: 0.7, y: 0.5 });
  });

  test('a line whose own values equal the route’s draws in the same look, so the stroke still joins', () => {
    expect(strokesOf(opened({}, [{}, { colour: '#d55e00', width: 3, dash: 'solid' }]))).toHaveLength(1);
  });

  test('a change of look on the middle line breaks the stroke at both its ends', () => {
    const strokes = strokesOf(opened({}, [{}, { width: 9 }]));
    expect(strokes.map(({ points }) => [points.at(0)?.x, points.at(-1)?.x])).toEqual([[0.1, 0.3], [0.3, 0.5], [0.5, 0.7]]);
  });
});

describe('a bad look is refused at open, by the declarations alone, naming the field', () => {
  const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

  /** The object at a path of keys in a parsed file, checked at each step, so a spoil writes into the file itself. */
  const objectAt = (value: unknown, ...keys: readonly (string | number)[]): Record<string, unknown> => {
    const found = keys.reduce<unknown>((at, key) => (isObject(at) ? at[String(key)] : undefined), value);
    if (!isObject(found)) throw new Error(`the saved file has no object at ${keys.join('.')}`);
    return found;
  };

  /** A saved project of one route with one line, parsed as Open parses it, and the two objects a spoil writes into. */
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
    ['the route’s dash, unknown', (s: Saved) => (s.routeLine.dash = 'wavy'), 'routes[0].settings.line.dash', 'choice'],
    ['the route’s dash, missing', (s: Saved) => delete s.routeLine.dash, 'routes[0].settings.line.dash', 'missing'],
    ['a line’s dash, unknown', (s: Saved) => (s.line.dash = 'squiggle'), 'routes[0].lines[0].dash', 'choice'],
    ['a line’s width, too wide', (s: Saved) => (s.line.width = 41), 'routes[0].lines[0].width', 'range'],
    ['a line’s width, too thin', (s: Saved) => (s.line.width = 0.5), 'routes[0].lines[0].width', 'range'],
    ['a line’s colour, not a colour', (s: Saved) => (s.line.colour = 'red'), 'routes[0].lines[0].colour', 'colour'],
    ['a line’s look, missing', (s: Saved) => delete s.line.colour, 'routes[0].lines[0].colour', 'missing'],
    [
      'the route’s colour, none: only a line may be hidden',
      (s: Saved) => (s.routeLine.colour = HIDDEN_LINE),
      'routes[0].settings.line.colour',
      'colour',
    ],
    ['a line’s colour, None', (s: Saved) => (s.line.colour = 'None'), 'routes[0].lines[0].colour', 'colour'],
  ])('%s', (_name, spoil, path, rule) => {
    const parts = saved();
    expect(checkScene(parts.file).ok).toBe(true);
    spoil(parts);
    const verdict = checkScene(parts.file);
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.problems.map((p) => [p.path, p.rule])).toEqual([[path, rule]]);
  });
});

describe('a hidden line, v3’s "None" colour (CORE-13.8, D308)', () => {
  test('is saved as its own colour `none` and opens so', () => {
    expect(HIDDEN_LINE).toBe('none');
    const { lines } = opened({}, [{}, { colour: HIDDEN_LINE }]);
    expect(lines.map((line) => line.colour)).toEqual([null, HIDDEN_LINE, null]);
  });

  const APPEARANCES = ['whole', 'grows', 'shrinks', 'trail'] as const;
  test.each(APPEARANCES)('draws nothing along it, %s, and never paints in `none`', (appearance) => {
    const route = opened({ appearance }, [{}, { colour: HIDDEN_LINE }]);
    const { endMs } = composeTimeline(route, 1);
    // Moments through the hidden middle line and after it: no stroke ever reaches inside it.
    for (const timeMs of [0.4, 0.5, 0.6, 0.75, 0.9].map((share) => share * endMs)) {
      const strokes = strokesOf(route, timeMs);
      const inside = strokes.flatMap(({ points }) => points).filter(({ x }) => x > 0.3 + 1e-9 && x < 0.5 - 1e-9);
      expect(inside, `${appearance} at ${timeMs}`).toEqual([]);
      expect(strokes.map(({ style }) => style.colour), `${appearance} at ${timeMs}`).not.toContain(HIDDEN_LINE);
    }
    if (appearance === 'whole') {
      expect(strokesOf(route).map(({ points }) => [points.at(0)?.x, points.at(-1)?.x])).toEqual([
        [0.1, 0.3],
        [0.5, 0.7],
      ]);
    }
  });

  test('times the route exactly as when it shows: the schedule is the same', () => {
    expect(composeTimeline(opened({}, [{}, { colour: HIDDEN_LINE }]), 1)).toEqual(composeTimeline(opened(), 1));
  });

  test('a two-way line is one stretch: hidden, it draws nothing whichever way the lead walks it', () => {
    for (const drawnBackward of [false, true]) {
      const opens = opened({}, [{ direction: 'both ways', colour: HIDDEN_LINE }]);
      // Drawn from its second point to its first, the lead walks the two-way line against the way it was drawn.
      const lines = opens.lines.map((line, i) =>
        i === 0 && drawnBackward ? { ...line, from: line.to, to: line.from } : line);
      const route = { ...opens, lines };
      const [first] = composeTimeline(route, 1).lines;
      expect(first?.from === lines[0]?.from).toBe(!drawnBackward);
      expect(strokesOf(route).map(({ points }) => [points.at(0)?.x, points.at(-1)?.x])).toEqual([[0.3, 0.7]]);
    }
  });
});
