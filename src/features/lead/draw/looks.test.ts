// CORE-13, stage 3 (D296): the lead's head, each look reached from a saved setting. A project is saved as data (JSON),
// opened through the scene's own check at open (`checkScene`), evaluated by the lead module's own `evaluate` and drawn
// by its own drawing into the draw recorder: the head's kind (a drone or a custom head a dot until its picture is handed
// in), its colour or the colour of the stretch it is on, and its turn. At the defaults it is v3's near-black arrow,
// turned with the route, as every head was before (D143). A bad value is refused at open by the declarations alone,
// naming the field.
import { describe, expect, test } from 'vitest';
import type { Frame } from '../../../adapters/render/layers';
import { Recorder } from '../../../adapters/render/recorder';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { LEAD } from '../model/lead';
import { LEAD_DRAWINGS } from './lead';

/** The lead's own head drawing, the one the catalogue gives the composer. */
const leadHead = (() => {
  const layer = LEAD_DRAWINGS.leadHead;
  if (layer === undefined) throw new Error('the lead has no head drawing');
  return layer;
})();

type Lead = Partial<Route['settings']['lead']>;
type LineLook = Pick<Route['lines'][number], 'colour'>;

const BLUE = '#0072b2';
/** The one picture each opened project holds (stage 3b, D297): a custom head may name it. */
const OWN_PICTURE = 'a1';
const GREEN = '#009e73';
const VERMILLION = '#d55e00';

/**
 * One route of four stops in a row with no pauses, joined by three lines of equal length in order, walked in 9 s by
 * total time (3 s a line); the head's settings and each line's own colour as given. Saved as JSON and opened as a file is.
 */
function opened(lead: Lead = {}, lineLooks: readonly Partial<LineLook>[] = []): Route {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [0.1, 0.3, 0.5, 0.7].map((x) => ({ ...newPoint(nextId, { x, y: 0.5, kind: 'stop' }), pauseMs: 0 }));
  const lines = points.slice(1).map((point, i) => ({ ...newLine(nextId, points[i]?.id ?? '', point.id), ...lineLooks[i] }));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const timing = { timing: 'total time', totalTimeMs: 9_000 } as const;
  const route = { ...plain, settings: { ...plain.settings, lead: { ...plain.settings.lead, ...timing, ...lead } } };
  const saved: unknown = JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] }));
  const verdict = checkScene(saved, [OWN_PICTURE]);
  if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
  const [only] = verdict.value.routes;
  if (only === undefined) throw new Error('no route opened');
  return only;
}

/** The lead's drawing at a moment, through the module's own `select` and `evaluate`. */
function evaluated(route: Route, ms: number) {
  const timeline = composeTimeline(route, 1);
  const shape = { points: route.points, lines: route.lines, leadStart: route.leadStart, marks: route.marks };
  const input = { route: { shape, timeline }, seed: 1, scale: 1, timeMs: ms, lead: leadAt(timeline, ms) };
  const result = LEAD.evaluate({ ...input, settings: LEAD.select(route.settings) });
  if (!result.ok) throw new Error(result.reason);
  return result.value;
}

const picture = { width: 64, height: 64, close() {} };
const PICTURES = new Map([
  ['head:drone', picture],
  ['asset:a1', picture],
]);

/** The recorder's entries for the head's layer at a moment, on a 200 × 100 frame, with the pictures handed in. */
function drawn(route: Route, ms: number, images: Frame['images'] = new Map()): string[] {
  const frame: Frame = {
    size: { width: 200, height: 100 },
    bounds: { x: 0, y: 0, width: 200, height: 100, scale: 1 },
    picture: null,
    scale: 1,
    view: null,
    images,
  };
  const recorder = new Recorder();
  leadHead(recorder, evaluated(route, ms), frame);
  return recorder.take();
}

const shapes = (entries: readonly string[]) =>
  entries.filter((entry) => /^(arc|moveTo|drawImage) /.test(entry)).map((entry) => entry.split(' @ ')[0]);
const turns = (entries: readonly string[]) =>
  entries.filter((entry) => entry.startsWith('rotate ')).map((entry) => Number(entry.split(' ')[1]));
const fills = (entries: readonly string[]) =>
  entries.filter((entry) => entry.startsWith('fill ')).map((entry) => entry.split('fillStyle=')[1]);

const ARROW = ['moveTo 8 0'];
const DOT = ['arc 0 0 4 0 6.283 clockwise'];
const PICTURED = ['drawImage image(64x64) -8 -8 16 16 |'];

describe('a new project’s head is v3’s default, as every head was before (D143)', () => {
  test('a near-black arrow at the head’s size, turned with the route, no further turn, in its own colour', () => {
    const value = evaluated(opened(), 1_500);
    expect(value.look).toEqual({ style: 'arrow', colour: '#111111', size: 8, image: null, rotation: 'auto', offsetDegrees: 0 });
    expect(value.heads.map((head) => head.colour)).toEqual([null]);
    const entries = drawn(opened(), 1_500);
    expect(shapes(entries)).toEqual(ARROW);
    expect(turns(entries)).toEqual([0]);
    expect(fills(entries)).toEqual(['#111111']);
  });
});

describe('the head’s kind, saved and drawn', () => {
  test('a dot head', () => {
    expect(evaluated(opened({ headStyle: 'dot' }), 1_500).look.style).toBe('dot');
    expect(shapes(drawn(opened({ headStyle: 'dot' }), 1_500, PICTURES))).toEqual(DOT);
  });

  test('a drone head: its picture when one is handed in, a dot with none', () => {
    const route = opened({ headStyle: 'drone' });
    expect(evaluated(route, 1_500).look.image).toBe('head:drone');
    expect(shapes(drawn(route, 1_500, PICTURES))).toEqual(PICTURED);
    expect(shapes(drawn(route, 1_500))).toEqual(DOT);
  });

  test('a custom head with no picture saved is a dot', () => {
    const route = opened({ headStyle: 'custom' });
    expect(evaluated(route, 1_500).look.image).toBeNull();
    expect(shapes(drawn(route, 1_500, PICTURES))).toEqual(DOT);
  });

  test('a custom head draws its own saved picture, handed in as asset:<id>; a dot until it is (stage 3b, D297)', () => {
    const route = opened({ headStyle: 'custom', headPicture: OWN_PICTURE });
    expect(evaluated(route, 1_500).look.image).toBe(`asset:${OWN_PICTURE}`);
    expect(shapes(drawn(route, 1_500, PICTURES))).toEqual(PICTURED);
    expect(shapes(drawn(route, 1_500))).toEqual(DOT);
  });

  test('another kind keeps a saved picture but does not draw it', () => {
    const route = opened({ headStyle: 'drone', headPicture: OWN_PICTURE });
    expect(route.settings.lead.headPicture).toBe(OWN_PICTURE);
    expect(evaluated(route, 1_500).look.image).toBe('head:drone');
    expect(evaluated(opened({ headStyle: 'dot', headPicture: OWN_PICTURE }), 1_500).look.image).toBeNull();
  });
});

describe('the head’s turn, saved and drawn', () => {
  test('a fixed head stays upright and takes its extra turn, in degrees', () => {
    expect(turns(drawn(opened({ headRotation: 'fixed' }), 1_500))).toEqual([0]);
    expect(turns(drawn(opened({ headRotation: 'fixed', headTurn: 90 }), 1_500))).toEqual([1.571]);
    expect(turns(drawn(opened({ headRotation: 'fixed', headTurn: -180 }), 1_500))).toEqual([-3.142]);
  });

  test('a head that turns with the route takes its extra turn on top of its heading', () => {
    expect(turns(drawn(opened({ headTurn: -90 }), 1_500))).toEqual([-1.571]);
  });
});

describe('the head’s colour: its own, or the colour of the stretch it is on (D296)', () => {
  const looks = [{ colour: BLUE }, {}, { colour: GREEN }];

  test('its own colour, whatever the lines’ colours', () => {
    const route = opened({ headColour: BLUE }, looks);
    expect(evaluated(route, 4_500).look.colour).toBe(BLUE);
    expect([1_500, 4_500, 7_500].map((ms) => fills(drawn(route, ms)))).toEqual([[BLUE], [BLUE], [BLUE]]);
  });

  test('the line’s colour: a stretch’s own colour where it has one, else the route’s line colour', () => {
    const route = opened({ headColourFrom: 'line', headColour: BLUE }, looks);
    expect([1_500, 4_500, 7_500].map((ms) => evaluated(route, ms).heads.map((head) => head.colour))).toEqual([
      [BLUE],
      [VERMILLION],
      [GREEN],
    ]);
    expect([1_500, 4_500, 7_500].map((ms) => fills(drawn(route, ms)))).toEqual([[BLUE], [VERMILLION], [GREEN]]);
  });

  test('the line’s colour follows the route’s line colour when it changes', () => {
    const base = opened({ headColourFrom: 'line' });
    const route = { ...base, settings: { ...base.settings, line: { ...base.settings.line, colour: GREEN } } };
    expect(fills(drawn(route, 4_500))).toEqual([GREEN]);
  });

  test('resting at a stop, the head keeps the colour of the stretch it came along', () => {
    const route = opened({ headColourFrom: 'line' }, looks);
    const at = evaluated(route, 9_000);
    expect(at.heads.map((head) => head.colour)).toEqual([GREEN]);
  });
});

describe('a bad head setting is refused at open, by the declarations alone, naming the field', () => {
  const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

  /** A saved project of one route, parsed as Open parses it, and its lead settings, which a spoil writes into. */
  const saved = () => {
    const file: unknown = JSON.parse(JSON.stringify({ ...newScene(() => 's'), routes: [opened()] }));
    const routes = isObject(file) ? file.routes : undefined;
    const route: unknown = Array.isArray(routes) ? routes[0] : undefined;
    const settings = isObject(route) ? route.settings : undefined;
    const lead = isObject(settings) ? settings.lead : undefined;
    if (!isObject(lead)) throw new Error('the saved file has no lead settings');
    return { file, lead };
  };
  type Saved = ReturnType<typeof saved>;
  const at = (field: string) => `routes[0].settings.lead.${field}`;

  test.each([
    ['a kind v3 never had', (s: Saved) => (s.lead.headStyle = 'star'), at('headStyle'), 'choice'],
    ['v3’s `none`, which is v4’s hidden lead', (s: Saved) => (s.lead.headStyle = 'none'), at('headStyle'), 'choice'],
    ['a colour that is not one', (s: Saved) => (s.lead.headColour = 'black'), at('headColour'), 'colour'],
    ['a colour source that is neither', (s: Saved) => (s.lead.headColourFrom = 'marker'), at('headColourFrom'), 'choice'],
    ['a rotation that is neither', (s: Saved) => (s.lead.headRotation = 'spin'), at('headRotation'), 'choice'],
    ['a turn past half a turn', (s: Saved) => (s.lead.headTurn = 181), at('headTurn'), 'range'],
    ['a turn short of minus half a turn', (s: Saved) => (s.lead.headTurn = -181), at('headTurn'), 'range'],
    ['a turn not in whole degrees', (s: Saved) => (s.lead.headTurn = 1.5), at('headTurn'), 'integer'],
    ['a turn given in radians as text', (s: Saved) => (s.lead.headTurn = '1.571'), at('headTurn'), 'type'],
    ['a missing kind', (s: Saved) => delete s.lead.headStyle, at('headStyle'), 'missing'],
    ['a missing colour source', (s: Saved) => delete s.lead.headColourFrom, at('headColourFrom'), 'missing'],
  ])('%s', (_name, spoil, path, rule) => {
    const parts = saved();
    expect(checkScene(parts.file).ok).toBe(true);
    spoil(parts);
    const verdict = checkScene(parts.file);
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.problems.map((p) => [p.path, p.rule])).toEqual([[path, rule]]);
  });
});

describe('the line’s colour on a branching route (Codex 206, Q8)', () => {
  test('two branches of different own colours: each head its own stretch’s colour, in the same frame', () => {
    let n = 0;
    const nextId = () => `b${String((n += 1))}`;
    const [a, b, c] = [
      { x: 0.1, y: 0.5 },
      { x: 0.5, y: 0.3 },
      { x: 0.5, y: 0.7 },
    ].map((at) => ({ ...newPoint(nextId, { ...at, kind: 'stop' }), pauseMs: 0 }));
    if (a === undefined || b === undefined || c === undefined) throw new Error('no points');
    const lines = [
      { ...newLine(nextId, a.id, b.id), colour: BLUE },
      { ...newLine(nextId, a.id, c.id), colour: GREEN },
    ];
    const plain = { ...newRoute(nextId), points: [a, b, c], lines, leadStart: a.id };
    const lead = { ...plain.settings.lead, timing: 'total time', totalTimeMs: 9_000, headColourFrom: 'line' } as const;
    const saved: unknown = JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [{ ...plain, settings: { ...plain.settings, lead } }] }));
    const verdict = checkScene(saved);
    if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
    const [route] = verdict.value.routes;
    if (route === undefined) throw new Error('no route opened');
    // Each head by its branch, with no sort (Codex 207, item 17): b is upper (y 0.3), c lower (y 0.7), so a head above
    // the middle is on the branch to b and is blue, one below it on the branch to c and is green.
    const branchOf = (y: number, middle: number) => (y < middle ? 'to b' : 'to c');
    const heads = evaluated(route, 1_500).heads;
    expect(heads).toHaveLength(2);
    expect(Object.fromEntries(heads.map((head) => [branchOf(head.at.y, 0.5), head.colour]))).toEqual({ 'to b': BLUE, 'to c': GREEN });
    // In the drawn frame (200 × 100), each fill by where it is drawn: the last figure of its transform is its y.
    const filled = drawn(route, 1_500).flatMap((entry) => {
      const found = / (-?[\d.]+) \| fillStyle=(\S+)$/.exec(entry);
      return entry.startsWith('fill ') && found !== null ? [[branchOf(Number(found[1]), 50), found[2]] as const] : [];
    });
    expect(filled).toHaveLength(2);
    expect(Object.fromEntries(filled)).toEqual({ 'to b': BLUE, 'to c': GREEN });
  });
});
