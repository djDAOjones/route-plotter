// CORE-10 stage 1 (INTAKE.15): the exported player's sizing on the page, which v3 never tested.
import { expect, test } from 'vitest';
import { canvasSize } from '../editor/shell/previewLogic';
import { fitFrame } from './size';

const WIDE = { width: 1920, height: 1080 };
const TALL = { width: 1080, height: 1920 };

test.each([
  ['a box of its own shape is filled', WIDE, { width: 960, height: 540 }, { width: 960, height: 540 }],
  ['a wider box leaves room at the sides', WIDE, { width: 2000, height: 540 }, { width: 960, height: 540 }],
  ['a taller box leaves room above and below', WIDE, { width: 960, height: 2000 }, { width: 960, height: 540 }],
  ['a box larger than the video still fills it', WIDE, { width: 3840, height: 2160 }, { width: 3840, height: 2160 }],
  ['a tall video in a wide box', TALL, { width: 1600, height: 960 }, { width: 540, height: 960 }],
  ['a square video', { width: 500, height: 500 }, { width: 300, height: 200 }, { width: 200, height: 200 }],
])('%s', (_name, shape, box, css) => {
  const fitted = fitFrame(shape, box, 1);
  expect(fitted?.css.width).toBeCloseTo(css.width, 9);
  expect(fitted?.css.height).toBeCloseTo(css.height, 9);
  expect(fitted?.pixels).toEqual(css);
});

test.each([[1, 960, 540], [1.25, 1200, 675], [2, 1920, 1080], [3, 2880, 1620], [4, 2880, 1620]])(
  'at a pixel ratio of %s the canvas holds %s by %s, and its size on the page is unchanged',
  (ratio, width, height) => {
    expect(fitFrame(WIDE, { width: 960, height: 540 }, ratio)).toEqual({ css: { width: 960, height: 540 }, pixels: { width, height } });
  },
);

test.each([0, -1, NaN, Infinity])('a pixel ratio of %s reads as 1', (ratio) => {
  expect(fitFrame(WIDE, { width: 960, height: 540 }, ratio)?.pixels).toEqual({ width: 960, height: 540 });
});

test.each([[0, 540], [960, 0], [-1, 540], [NaN, 540], [960, Infinity]])('a box of %s by %s has nothing to draw on', (width, height) => {
  expect(fitFrame(WIDE, { width, height }, 1)).toBeNull();
  expect(fitFrame({ width, height }, WIDE, 1)).toBeNull();
});

test('a sliver of a box still gives a canvas of at least one pixel', () => {
  expect(fitFrame(WIDE, { width: 0.4, height: 300 }, 1)?.pixels).toEqual({ width: 1, height: 1 });
});

test("the canvas is as many pixels as the editor's preview gives the same box", () => {
  for (const ratio of [1, 1.25, 1.5, 2, 3, 4]) {
    for (const width of [317, 640, 961.5, 1440]) {
      const fitted = fitFrame(WIDE, { width, height: 5000 }, ratio);
      expect(fitted?.pixels).toEqual(canvasSize(fitted?.css ?? { width: 0, height: 0 }, ratio));
    }
  }
});
