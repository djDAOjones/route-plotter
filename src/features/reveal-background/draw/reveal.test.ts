// FEAT-03, stage 1: what the reveal draws into the background mask, call by call, into the draw recorder. The mask is a
// surface of its own (src/player/compose.ts): what is painted there uncovers the picture, and painting nothing hides
// it. The test that composes a whole frame through the catalogue is FEAT-08's to come; until then these hold the mask's
// calls, with two routes and a camera's view set up as the composer sets them.
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import type { Frame } from '../../../adapters/render/layers';
import { isolated } from '../../../adapters/render/context';
import { Recorder } from '../../../adapters/render/recorder';
import type { Reveal } from '../model/reveal';
import { REVEAL_BACKGROUND_DRAWINGS, stampStep } from './reveal';

const mask = (() => {
  const layer = REVEAL_BACKGROUND_DRAWINGS.backgroundMask;
  if (layer === undefined) throw new Error('the reveal draws nothing in the mask');
  return layer;
})();

/** A frame of 200 × 100 with the picture in its middle 100 × 100. */
const FRAME: Frame = {
  size: { width: 200, height: 100 },
  bounds: { x: 50, y: 0, width: 100, height: 100, scale: 1 },
  picture: null,
  scale: 1,
  view: null,
  images: new Map(),
};

type Place = Reveal['heads'][number]['at'];

const revealed = (places: readonly Place[], softness = 0): Reveal => ({
  heads: places.map((at) => ({ at, heading: null })),
  across: 'mean side',
  size: 0.1,
  softness,
  halfAngle: Math.PI,
  passed: null,
});

/** v3's view by default, 60° wide and a quarter of the diagonal, from a place toward another. */
const viewed = (at: Place, to: Place, softness = 0.5): Reveal => ({
  heads: [{ at, heading: { course: [at, to], toward: null, weight: 0 } }],
  across: 'diagonal',
  size: 0.25,
  softness,
  halfAngle: Math.PI / 6,
  passed: null,
});

/** What the mask records of these reveals, one after another on one surface, each isolated as the composer does it. */
function drawn(reveals: readonly Reveal[], frame: Frame = FRAME, transform?: Parameters<Recorder['setTransform']>) {
  const recorder = new Recorder();
  if (transform !== undefined) recorder.setTransform(...transform);
  recorder.take();
  const lines: string[] = [];
  for (const reveal of reveals) {
    isolated(recorder, (context) => {
      recorder.take(); // what isolated() itself does before the drawing
      mask(context, reveal, frame);
      lines.push(...recorder.take());
    });
  }
  return lines;
}

const FULL_TURN = '0 6.283 clockwise';
const HARD = (x: number, y: number) =>
  `radial(${String(x)} ${String(y)} 14.5 ${String(x)} ${String(y)} 15; 0 white, 1 rgba(255, 255, 255, 0))`;

describe('the spotlight in the background mask', () => {
  test('is one disc at the lead’s place in the picture, hard to its edge', () => {
    // A quarter across the picture is 50 + 25; a tenth of the frame's mean side of 150 is 15.
    expect(drawn([revealed([{ x: 0.25, y: 0.5 }])])).toEqual([
      'beginPath',
      `arc 75 50 15 ${FULL_TURN} @ 1 0 0 1 0 0`,
      `fill | @ 1 0 0 1 0 0 | fillStyle=${HARD(75, 50)}`,
    ]);
  });

  test('fades from its softness inwards to its edge', () => {
    const [, , fill] = drawn([revealed([{ x: 0.25, y: 0.5 }], 0.5)]);
    expect(fill).toContain('radial(75 50 7.5 75 50 15; 0 white, 1 rgba(255, 255, 255, 0))');
  });

  test('is nothing before the lead sets off, so the background stays hidden', () => {
    expect(drawn([revealed([])])).toEqual([]);
  });

  test('is nothing on a frame with no size, and does not throw', () => {
    expect(drawn([revealed([{ x: 0.25, y: 0.5 }])], { ...FRAME, size: { width: 0, height: 0 } })).toEqual([]);
  });

  test('two routes, or two branches, uncover both their places: neither clears or cuts the other', () => {
    const [one, other] = [{ x: 0.25, y: 0.5 }, { x: 0.35, y: 0.5 }];
    const both = [
      'beginPath',
      `arc 75 50 15 ${FULL_TURN} @ 1 0 0 1 0 0`,
      `fill | @ 1 0 0 1 0 0 | fillStyle=${HARD(75, 50)}`,
      'beginPath',
      `arc 85 50 15 ${FULL_TURN} @ 1 0 0 1 0 0`,
      `fill | @ 1 0 0 1 0 0 | fillStyle=${HARD(85, 50)}`,
    ];
    expect(drawn([revealed([one]), revealed([other])])).toEqual(both);
    expect(drawn([revealed([one, other])])).toEqual(both);
  });

  test('follows the camera’s view: it is drawn under the frame’s transform and sets none of its own', () => {
    // A made-up view, twice as close: FEAT-06's camera proves the two together when it lands (the item's Notes).
    expect(drawn([revealed([{ x: 0.25, y: 0.5 }])], FRAME, [2, 0, 0, 2, -100, -50])).toEqual([
      'beginPath',
      `arc 75 50 15 ${FULL_TURN} @ 2 0 0 2 -100 -50`,
      `fill | @ 2 0 0 2 -100 -50 | fillStyle=${HARD(75, 50)}`,
    ]);
  });

  test('never throws, over every size, softness, place and frame it could be handed (TST-03.4)', () => {
    // The recorder's gradient refuses what a browser's does: a circle or a stop that is not a number, or below 0.
    const any = fc.oneof(fc.double(), fc.constantFrom(NaN, Infinity, -Infinity, 0));
    const place = fc.record({ x: any, y: any });
    const share = fc.oneof(fc.double({ min: 0, max: 1, noNaN: true }), fc.constantFrom(0, 1));
    const size = fc.double({ min: 0.01, max: 1, noNaN: true });
    const opening = fc.double({ min: 0, max: Math.PI / 2, noNaN: true });
    fc.assert(
      fc.property(fc.array(place, { maxLength: 3 }), size, share, opening, any, any, (places, of, soft, ...rest) => {
        const [halfAngle, width, height] = rest;
        const frame = { ...FRAME, size: { width, height }, bounds: { ...FRAME.bounds, width, height } };
        const [at = { x: 0.25, y: 0.5 }, to = at] = places;
        const spotlight = { ...revealed(places, soft), size: of };
        const view = { ...viewed(at, to, soft), size: of, halfAngle };
        expect(() => drawn([spotlight, view], frame)).not.toThrow();
        expect(() => drawn([spotlight, view])).not.toThrow();
      }),
      { numRuns: 500 },
    );
  });

  test('leaves out a place that is no place, and still draws the others', () => {
    const [good, bad] = [{ x: 0.25, y: 0.5 }, { x: NaN, y: 0.5 }];
    expect(drawn([revealed([bad, good])])).toEqual(drawn([revealed([good])]));
  });
});

describe('the angle of view in the background mask', () => {
  const AT = { x: 0.25, y: 0.5 };

  test('is one slice from the lead’s place, as wide each side of the way it faces, fading over its far half', () => {
    // v3/tests/visibilityRevealMasks.test.js:322: 55.902 is a quarter of the diagonal, 0.524 is 30°.
    expect(drawn([viewed(AT, { x: 0.35, y: 0.5 })])).toEqual([
      'beginPath',
      'moveTo 75 50 @ 1 0 0 1 0 0',
      'arc 75 50 55.902 -0.524 0.524 clockwise @ 1 0 0 1 0 0',
      'closePath @ 1 0 0 1 0 0',
      'fill | @ 1 0 0 1 0 0 | fillStyle=radial(75 50 27.951 75 50 55.902; 0 white, 1 rgba(255, 255, 255, 0))',
    ]);
  });

  test('turns with the lead, by the angle on the canvas: down the picture is a quarter turn', () => {
    // 90° less 30° and plus 30°: 1.047 and 2.094.
    expect(drawn([viewed(AT, { x: 0.25, y: 0.6 })])[2]).toBe('arc 75 50 55.902 1.047 2.094 clockwise @ 1 0 0 1 0 0');
  });

  test('faces left across the turn of the circle, and part way round while the lead is turning', () => {
    // Left is 180°: 150° and 210°, 2.618 and 3.665.
    expect(drawn([viewed(AT, { x: 0.15, y: 0.5 })])[2]).toBe('arc 75 50 55.902 2.618 3.665 clockwise @ 1 0 0 1 0 0');
    // Going right, half turned toward down, is 45°: 15° and 75°, 0.262 and 1.309.
    const [right, down] = [[AT, { x: 0.35, y: 0.5 }], [AT, { x: 0.25, y: 0.6 }]] as const;
    const turning = { ...viewed(...right), heads: [{ at: AT, heading: { course: right, toward: down, weight: 0.5 } }] };
    expect(drawn([turning])[2]).toBe('arc 75 50 55.902 0.262 1.309 clockwise @ 1 0 0 1 0 0');
  });

  test('two heads at one place each paint their whole shape, so their soft parts add up (FEAT-03.A4)', () => {
    // Where a route forks the branches' heads set off together. The owner's answer (R11): leave it, and judge it on
    // screen. Until he has, this holds what is drawn: each head's shape whole, one over the other, nothing merged.
    const view = viewed(AT, { x: 0.35, y: 0.5 });
    const [head] = view.heads;
    if (head === undefined) throw new Error('a head');
    expect(drawn([{ ...view, heads: [head, head] }])).toEqual([...drawn([view]), ...drawn([view])]);
    const soft = revealed([AT], 0.5);
    expect(drawn([revealed([AT, AT], 0.5)])).toEqual([...drawn([soft]), ...drawn([soft])]);
  });

  test('stays on the lead under the camera’s view, and beside another route’s spotlight', () => {
    const view = viewed(AT, { x: 0.35, y: 0.5 });
    expect(drawn([view], FRAME, [2, 0, 0, 2, -100, -50])[2]).toContain('@ 2 0 0 2 -100 -50');
    const spotlight = revealed([{ x: 0.35, y: 0.5 }]);
    expect(drawn([view, spotlight])).toEqual([...drawn([view]), ...drawn([spotlight])]);
  });
});

describe('what stays uncovered behind the lead', () => {
  type Marks = Extract<Reveal['passed'], { form: 'marks' }>;
  type Mark = Marks['strands'][number]['marks'][number];
  const WHITE = 'rgba(255, 255, 255, 0)';
  /** Marks from `from`, one canvas pixel apart along the picture's middle: the picture is 100 across. */
  const marksOf = (count: number, from = 0, more: (i: number) => Partial<Mark> = () => ({})): Mark[] =>
    Array.from({ length: count }, (_, i) => ({
      n: from + i, at: { x: (from + i) / 100, y: 0.5 }, heading: null, weight: 1, ...more(i),
    }));
  const passedBy = (marks: readonly Mark[], heads: Marks['heads'] = [0]): Marks => ({
    form: 'marks', strands: [{ marks, follows: null }], spacing: 1 / 100, heads,
  });
  const discs = (lines: readonly string[]) =>
    lines.filter((line) => line.startsWith('arc')).map((line) => Number(line.split(' ')[1]));
  /** Each slice drawn, by where its arc starts and ends. */
  const slices = (lines: readonly string[]) =>
    lines.filter((line) => line.startsWith('arc')).map((line) => line.split(' ').slice(4, 6).map(Number));

  test('a hard spotlight leaves one stroke as wide as itself, a line a piece, up to the lead, its disc on top', () => {
    const [a, b, c] = [{ x: 0.1, y: 0.5 }, { x: 0.3, y: 0.5 }, { x: 0.3, y: 0.9 }];
    const lines = [{ samples: [a, b], upTo: 1 }, { samples: [b, { x: 0.3, y: 0.7 }, c], upTo: 0.75 }];
    const at = { x: 0.3, y: 0.8 };
    expect(drawn([{ ...revealed([at]), passed: { form: 'stroke', lines } }])).toEqual([
      'beginPath',
      'moveTo 60 50 @ 1 0 0 1 0 0',
      'lineTo 80 50 @ 1 0 0 1 0 0',
      'moveTo 80 50 @ 1 0 0 1 0 0',
      'lineTo 80 70 @ 1 0 0 1 0 0',
      'lineTo 80 80 @ 1 0 0 1 0 0',
      'stroke | @ 1 0 0 1 0 0 | strokeStyle=white lineWidth=30 lineCap=round lineJoin=round',
      ...drawn([revealed([at])]),
    ]);
  });

  test.each([
    ['a hard spotlight', 'mean side', 0, 1 / 8],
    ['a half soft one', 'mean side', 0.5, 1 / 4],
    ['a wholly soft one', 'mean side', 1, 1 / 2],
    ['a hard view', 'diagonal', 0, 1 / 64],
    ['v3’s view, half fading', 'diagonal', 0.5, 1 / 32],
    ['a view fading from the lead', 'diagonal', 1, 1 / 16],
  ] as const)('%s is stamped at a set share of its radius', (_, across, softness, step) => {
    expect(stampStep({ across, softness })).toBe(step);
  });

  test('stamps stand at the same marks however far the lead has gone, a set step apart', () => {
    // The radius is 15 and the softness a half, so a stamp is due every 3.75 pixels: every third mark, none closer.
    const soft = (count: number): Reveal => ({ ...revealed([], 0.5), passed: passedBy(marksOf(count), []) });
    expect(discs(drawn([soft(10)]))).toEqual([50, 53, 56, 59]);
    expect(discs(drawn([soft(12)]))).toEqual([50, 53, 56, 59]);
    expect(discs(drawn([soft(13)]))).toEqual([50, 53, 56, 59, 62]);
    // A line that starts between two stamps keeps the walk's own count.
    const second = { ...revealed([], 0.5), passed: passedBy(marksOf(6, 10), []) };
    expect(discs(drawn([second]))).toEqual([62, 65]);
  });

  test('a stamp is as lit as its mark, and the shape at the lead is whole', () => {
    const marks = marksOf(4, 0, (i) => ({ weight: i === 0 ? 0.25 : 1 }));
    const fills = drawn([{ ...revealed([{ x: 0.03, y: 0.5 }], 0.5), passed: passedBy(marks) }]).filter((line) =>
      line.startsWith('fill'),
    );
    const first = fills.map((line) => /; 0 (.*), 1 rgba/.exec(line)?.[1]);
    expect(first).toEqual(['rgba(255, 255, 255, 0.25)', 'white', 'white']);
    expect(fills.every((line) => line.includes(`1 ${WHITE}`))).toBe(true);
  });

  const [right, down] = [[{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }], [{ x: 0.5, y: 0 }, { x: 0.5, y: 1 }]] as const;
  /** Going right, turned toward down by this much. */
  const turned = (weight: number) => ({ course: right, toward: down, weight });
  const DEGREE = Math.PI / 180;
  const narrow = { ...viewed({ x: 0.5, y: 0.5 }, { x: 1, y: 0.5 }, 0), halfAngle: DEGREE / 2, heads: [] };

  test('a view turning a corner leaves no gap: each stamp takes in every way it looked since the one before', () => {
    // One degree wide and stamped every sixteenth of its reach, 3 pixels, over a quarter turn in 24.
    const marks = marksOf(25, 0, (i) => ({ heading: turned(i / 24) }));
    const at = { x: 0.24, y: 0.5 };
    const view = { ...narrow, softness: 1, heads: [{ at, heading: turned(1) }], passed: passedBy(marks) };
    const drawnSlices = slices(drawn([view]));
    expect(drawnSlices).toHaveLength(10);
    drawnSlices.slice(1).forEach(([from = NaN], i) => {
      expect(from).toBeLessThan(drawnSlices[i]?.[1] ?? NaN);
    });
    expect(drawnSlices[0]?.[0]).toBeCloseTo(-DEGREE / 2, 2);
    expect(drawnSlices.at(-1)?.[1]).toBeCloseTo(Math.PI / 2 + DEGREE / 2, 2);
  });

  test('a way looked between two stamps and turned back from is taken in too', () => {
    const marks = marksOf(4, 0, (i) => ({ heading: turned([0, 0.5, 0, 0][i] ?? 0) }));
    const [, second] = slices(drawn([{ ...narrow, softness: 1, passed: passedBy(marks, []) }]));
    expect(second?.[0]).toBeCloseTo(-DEGREE / 2, 2);
    expect(second?.[1]).toBeCloseTo(Math.PI / 4 + DEGREE / 2, 2);
  });

  test('it turns the short way across the turn of the circle', () => {
    // From 170 degrees to 190, which the canvas gives as -170: 20 degrees between them and not 340.
    const away = (degrees: number) => {
      const [x, y] = [0.5 + Math.cos(degrees * DEGREE) / 4, 0.5 + Math.sin(degrees * DEGREE) / 4];
      return { course: [{ x: 0.5, y: 0.5 }, { x, y }] as const, toward: null, weight: 0 };
    };
    const marks = marksOf(4, 0, (i) => ({ heading: away(i < 2 ? 170 : 190) }));
    const [, second] = slices(drawn([{ ...narrow, softness: 1, passed: passedBy(marks, []) }]));
    expect((second?.[1] ?? NaN) - (second?.[0] ?? NaN)).toBeCloseTo(21 * DEGREE, 2);
  });

  test('a branch goes on from the way the lead looked on the line in, and each head from its own branch', () => {
    const strands: Marks['strands'] = [
      { marks: marksOf(2, 0, () => ({ heading: turned(0) })), follows: null },
      { marks: marksOf(2, 2, () => ({ heading: turned(0.5) })), follows: 0 },
      { marks: marksOf(2, 4, () => ({ heading: turned(0) })), follows: 0 },
    ];
    const heads = [1, 1].map((weight) => ({ at: { x: 0.5, y: 0.5 }, heading: turned(weight) }));
    const passed: Marks = { form: 'marks', strands, spacing: 1 / 100, heads: [1, 2] };
    // Stamped at marks 0 and 3; no mark of the third line is due yet, so its head takes in all from the line in.
    const [, branch, one, other] = slices(drawn([{ ...narrow, softness: 1, heads, passed }]));
    const [half, eighth, quarter] = [DEGREE / 2, Math.PI / 4, Math.PI / 2];
    expect(branch).toEqual([-half, eighth + half].map((angle) => expect.closeTo(angle, 2) as unknown));
    expect(one).toEqual([eighth - half, quarter + half].map((angle) => expect.closeTo(angle, 2) as unknown));
    expect(other).toEqual([-half, quarter + half].map((angle) => expect.closeTo(angle, 2) as unknown));
  });

  test('never throws, whatever marks, lines and frame it is handed, and leaves out a place that is none', () => {
    const any = fc.oneof(fc.double(), fc.constantFrom(NaN, Infinity, -Infinity, 0));
    const place = fc.record({ x: any, y: any });
    const course = fc.tuple(place, place);
    const heading = fc.option(fc.record({ course, toward: fc.option(course), weight: any }));
    const weight = fc.double({ min: 0, max: 1, noNaN: true });
    const mark = fc.record({ n: fc.nat(5000), at: place, heading, weight });
    const strand = fc.record({ marks: fc.array(mark, { maxLength: 4 }), follows: fc.option(fc.nat(3)) });
    const marks = fc.record({
      form: fc.constant('marks' as const),
      strands: fc.array(strand, { maxLength: 3 }),
      spacing: any,
      heads: fc.array(fc.option(fc.nat(3)), { maxLength: 3 }),
    });
    const line = fc.record({ samples: fc.array(place, { maxLength: 4 }), upTo: weight });
    const stroke = fc.record({ form: fc.constant('stroke' as const), lines: fc.array(line, { maxLength: 3 }) });
    fc.assert(
      fc.property(fc.oneof(marks, stroke), any, any, (passed, width, height) => {
        const frame = { ...FRAME, size: { width, height }, bounds: { ...FRAME.bounds, width, height } };
        for (const shape of [revealed([{ x: 0.25, y: 0.5 }], 0.5), viewed({ x: 0.25, y: 0.5 }, { x: 0.5, y: 0.5 })]) {
          expect(() => drawn([{ ...shape, passed }], frame)).not.toThrow();
          expect(() => drawn([{ ...shape, passed }])).not.toThrow();
        }
      }),
      { numRuns: 500 },
    );
    const bad = marksOf(4, 0, (i) => (i === 0 ? { at: { x: NaN, y: 0.5 } } : {}));
    expect(discs(drawn([{ ...revealed([], 0.5), passed: passedBy(bad, []) }]))).toEqual([53]);
  });
});
