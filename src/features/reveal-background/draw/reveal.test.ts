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

const revealed = (at: Reveal['at'], softness = 0): Reveal => ({ at, size: 0.1, softness });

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
    const size = fc.double({ min: 0.01, max: 0.25, noNaN: true });
    fc.assert(
      fc.property(fc.array(place, { maxLength: 3 }), size, share, any, any, (at, of, softness, width, height) => {
        const frame = { ...FRAME, size: { width, height }, bounds: { ...FRAME.bounds, width, height } };
        expect(() => drawn([{ at, size: of, softness }], frame)).not.toThrow();
        expect(() => drawn([{ at, size: of, softness }])).not.toThrow();
      }),
      { numRuns: 500 },
    );
  });

  test('leaves out a place that is no place, and still draws the others', () => {
    const [good, bad] = [{ x: 0.25, y: 0.5 }, { x: NaN, y: 0.5 }];
    expect(drawn([revealed([bad, good])])).toEqual(drawn([revealed([good])]));
  });
});
