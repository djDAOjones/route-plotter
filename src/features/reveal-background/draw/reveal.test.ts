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
import { REVEAL_BACKGROUND_DRAWINGS } from './reveal';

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
