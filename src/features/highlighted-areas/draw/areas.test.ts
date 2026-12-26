// FEAT-02 stage 1: an area's drawing, call by call. v3's own test of it (v3/tests/renderReference.test.js:103–122) is
// ported with one figure changed on purpose: a size is a share of the picture, not of the canvas (FEAT-02.A2).
import { expect, test } from 'vitest';
import { isolated } from '../../../adapters/render/context';
import type { Frame } from '../../../adapters/render/layers';
import { Recorder } from '../../../adapters/render/recorder';
import type { AreasDrawing } from '../model/areas';
import { AREA_DRAWINGS } from './areas';

type Area = AreasDrawing['areas'][number];

const LOOK: Area['look'] = {
  fillColour: '#56b4e9',
  fillOpacity: 0.5,
  edgeColour: '#0072b2',
  edgeWidth: 2,
  edgeStyle: 'solid',
};
const at = { x: 0.5, y: 0.5 };
const CIRCLE: Area = { pointId: 'A', shape: { kind: 'circle', at, radius: 10 }, look: LOOK, opacity: 1 };
const RECTANGLE: Area = { ...CIRCLE, shape: { kind: 'rectangle', at, width: 20, height: 10 } };

/** A picture 600 by 800, so 1,000 corner to corner, 100 in and 50 down in a wider canvas, at twice the reference. */
const FRAME: Frame = {
  size: { width: 800, height: 900 },
  bounds: { x: 100, y: 50, width: 600, height: 800, scale: 1 },
  picture: null,
  scale: 2,
  view: null,
  images: new Map(),
};

function drawn(areas: readonly Area[], frame: Frame = FRAME): string[] {
  const recorder = new Recorder();
  isolated(recorder, (context) => AREA_DRAWINGS.highlightedAreas?.(context, { areas }, frame));
  // Without the empty path `isolated` starts from and leaves, and the transform, which no area changes.
  return recorder
    .take()
    .filter((line) => !/^(save|restore|beginPath)/.test(line))
    .map((line) => line.replace(/ @ 1 0 0 1 0 0/, ''));
}

test('each area starts a path of its own, so none paints the one before it again', () => {
  const recorder = new Recorder();
  isolated(recorder, (context) => AREA_DRAWINGS.highlightedAreas?.(context, { areas: [CIRCLE, RECTANGLE] }, FRAME));
  const calls = recorder.take().map((line) => line.split(' ')[0]);
  const from = (call: string) => calls.slice(calls.indexOf(call) - 1, calls.indexOf(call) + 3);
  expect(from('arc')).toEqual(['beginPath', 'arc', 'fill', 'stroke']);
  expect(from('rect')).toEqual(['beginPath', 'rect', 'fill', 'stroke']);
});

const only = (call: string, lines: readonly string[]) => lines.filter((line) => line.startsWith(call));

test('a circle: a share of the picture’s diagonal, filled and then edged, its edge scaled and round', () => {
  const lines = drawn([CIRCLE]);
  expect(only('arc', lines)).toEqual([expect.stringMatching(/^arc 400 450 100 0 6\.283/)]);
  expect(only('fill', lines)).toEqual([expect.stringMatching(/fillStyle=#56b4e9 globalAlpha=0\.5$/)]);
  const [stroke] = only('stroke', lines);
  expect(stroke).toMatch(/strokeStyle=#0072b2 lineWidth=4 lineCap=round lineJoin=round/);
  expect(stroke).not.toMatch(/globalAlpha|lineDash/);
  expect(lines.map((line) => line.split(' ')[0])).toEqual(['arc', 'fill', 'stroke']);
});

test('a rectangle: its sides are shares of the picture’s width and height, about its centre', () => {
  expect(only('rect', drawn([RECTANGLE]))).toEqual(['rect 340 410 120 80']);
});

test('it is placed and sized with the picture, as under the background’s zoom', () => {
  const zoomed = { ...FRAME, bounds: { x: -200, y: -350, width: 1_200, height: 1_600, scale: 2 } };
  expect(only('arc', drawn([CIRCLE], zoomed))).toEqual([expect.stringMatching(/^arc 400 450 200 /)]);
  expect(only('rect', drawn([RECTANGLE], zoomed))).toEqual(['rect 280 370 240 160']);
});

test('dashes are 4 and 2 edge widths, dots 1 and 2 (v3’s), and a solid edge after either is whole', () => {
  const styled = (edgeStyle: Area['look']['edgeStyle']): Area => ({ ...CIRCLE, look: { ...LOOK, edgeStyle } });
  const strokes = only('stroke', drawn([styled('dashed'), styled('dotted'), styled('solid')]));
  expect(strokes.map((line) => /lineDash=(\S+)/.exec(line)?.[1])).toEqual(['16,8', '4,8', undefined]);
});

test('no fill where its colour is none or its strength 0, and no edge where its style is none', () => {
  for (const unfilled of [{ fillColour: 'none' }, { fillOpacity: 0 }]) {
    const lines = drawn([{ ...CIRCLE, look: { ...LOOK, ...unfilled } }]);
    expect([only('fill', lines).length, only('stroke', lines).length]).toEqual([0, 1]);
  }
  const lines = drawn([{ ...CIRCLE, look: { ...LOOK, edgeStyle: 'none' } }]);
  expect([only('fill', lines).length, only('stroke', lines).length]).toEqual([1, 0]);
});

test('a fade thins the fill and the edge alike, and leaves the next area as solid as it is', () => {
  const lines = drawn([{ ...CIRCLE, opacity: 0.5 }, CIRCLE]);
  const alphas = (call: string) => only(call, lines).map((line) => /globalAlpha=(\S+)/.exec(line)?.[1]);
  expect(alphas('fill')).toEqual(['0.25', '0.5']);
  expect(alphas('stroke')).toEqual(['0.5', undefined]);
});

test('in the editor’s preview alone an edge is at least 1.5 CSS pixels on screen, its dashes with it (R12)', () => {
  const edge = (look: Partial<Area['look']>, frame: Partial<Frame>) => {
    const [stroke] = only('stroke', drawn([{ ...CIRCLE, look: { ...LOOK, ...look } }], { ...FRAME, ...frame }));
    return [/lineWidth=(\S+)/.exec(stroke ?? '')?.[1] ?? '1', /lineDash=(\S+)/.exec(stroke ?? '')?.[1]];
  };
  const small = { scale: 0.25 };
  // A video or a page carries no pixel ratio, and its edge is as thin as its size makes it.
  expect(edge({}, small)).toEqual(['0.5', undefined]);
  expect(edge({}, { ...small, pixelRatio: 1 })).toEqual(['1.5', undefined]);
  expect(edge({}, { ...small, pixelRatio: 2 })).toEqual(['3', undefined]);
  expect(edge({ edgeStyle: 'dashed' }, { ...small, pixelRatio: 1 })).toEqual(['1.5', '6,3']);
  // The camera's zoom thickens it already, and an edge wide enough is left as it is.
  expect(edge({}, { ...small, pixelRatio: 1, view: { centre: at, zoom: 2 } })).toEqual(['0.75', undefined]);
  expect(edge({ edgeWidth: 10 }, { ...small, pixelRatio: 1 })).toEqual(['2.5', undefined]);
});
