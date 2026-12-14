// CORE-12 stage 3 (FINDING-272; Joe, 9 Dec 2026: "Line floor, keep layout (Recommended)", then "1, pass pixel ratio"):
// the line's floor in the editor's preview, through the composer. The preview alone hands the request a pixel ratio;
// there the line's layer and its hover redraw are drawn no thinner than 1.5 CSS pixels on screen (1.5 × the ratio
// canvas pixels, over the view's zoom), and a line already wider is drawn as before. A frame with no ratio, every
// export's and the player's, draws the line at its width × the render scale, however thin that is.
import { describe, expect, test } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import type { View } from '../core/feature/contract';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import { CATALOGUE, type Catalogue, type SceneFeature } from '../features/catalogue';
import { OVERLAY_MAKERS } from '../features/catalogue.editor';
import { compose, type FrameRequest } from './compose';

const ORANGE = '#d55e00';
/** The preview box at the run's window, 1280 by 800, with the scene panel: 512 by 288, a render scale of 288 / 1080. */
const SMALL = { width: 512, height: 288 };
const SCALE = 288 / 1080;

/** One route of three stops in a row, shown whole, at the given thickness. */
function sceneOf(thickness: number, dash: 'solid' | 'dashed' = 'solid'): Scene {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [0.2, 0.5, 0.8].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const plain = newRoute(nextId);
  const route = {
    ...plain,
    points,
    lines,
    leadStart: points[0]?.id ?? null,
    settings: { ...plain.settings, line: { ...plain.settings.line, appearance: 'whole' as const, thickness, dash } },
  };
  return { ...newScene(nextId), routes: [route] };
}

/** The line alone of the route modules, under a camera where one is given. */
function lineOnly(view?: View): Catalogue {
  const scene: SceneFeature<Record<string, never>, unknown>[] = view
    ? [{ id: 'camera', title: 'camera', description: 'camera', group: 'core', settings: {}, select: () => ({}),
        evaluate: () => ({ ok: true, value: null }), end: () => null, refersTo: () => [], view: () => view }]
    : [];
  return { route: CATALOGUE.route.slice(0, 1), scene: [...CATALOGUE.scene, ...scene] };
}

const source = { width: 400, height: 300, close() {} };

function request(scene: Scene, extra: Partial<FrameRequest> = {}): FrameRequest {
  const surface = () => ({ context: new Recorder(), image: source });
  return { scene, sceneMs: 60_000, seed: 7, size: SMALL, image: { width: 400, height: 225, source }, surface, ...extra };
}

/** The width of every stroke in the line's colour, in the order drawn: the layer's, then (with a hover) the redraw's. */
function lineWidths(ask: FrameRequest, catalogue: Catalogue = lineOnly()): number[] {
  const recorder = new Recorder();
  compose(recorder, ask, catalogue);
  return recorder
    .take()
    .filter((line) => line.startsWith('stroke ') && line.includes(ORANGE))
    .map((line) => Number(/lineWidth=([\d.e-]+)/.exec(line)?.[1] ?? 1));
}

/** Each stroke in the line's colour, its width and dash, in the order drawn. */
function lineStrokes(ask: FrameRequest, catalogue: Catalogue = lineOnly()): { width: number; dash: number[] }[] {
  const recorder = new Recorder();
  compose(recorder, ask, catalogue);
  return recorder
    .take()
    .filter((line) => line.startsWith('stroke ') && line.includes(ORANGE))
    .map((line) => ({
      width: Number(/lineWidth=([\d.e-]+)/.exec(line)?.[1] ?? 1),
      dash: (/lineDash=([\d.e,-]+)/.exec(line)?.[1] ?? '').split(',').filter((each) => each !== '').map(Number),
    }));
}

/** The hover on the route's first line, with no "+". */
function hovering(scene: Scene): FrameRequest['overlays'] {
  const route = scene.routes[0];
  return [OVERLAY_MAKERS.lines([route?.id ?? ''], { hovered: { routeId: route?.id ?? '', lineId: route?.lines[0]?.id ?? '', plus: 'none' } })];
}

describe('the line’s floor in the editor’s preview (FINDING-272)', () => {
  test('an export’s or the player’s frame (no pixel ratio) draws a thin line at its width × the render scale, unfloored', () => {
    const widths = lineWidths(request(sceneOf(3)));
    expect(widths.length).toBeGreaterThan(0);
    for (const width of widths) expect(width).toBeCloseTo(3 * SCALE, 6); // 0.8, under the floor's 1.5
  });

  test('in the preview a thin line is raised to 1.5 CSS pixels: 1.5 × the ratio canvas pixels, over the view’s zoom', () => {
    for (const ratio of [1, 2]) {
      const widths = lineWidths(request(sceneOf(3), { pixelRatio: ratio }));
      expect(widths.length).toBeGreaterThan(0);
      for (const width of widths) expect(width, `ratio ${String(ratio)}`).toBeCloseTo(1.5 * ratio, 6);
    }
    // Under a camera of 0.5 the layer is drawn at half size, so 3 of its pixels are 1.5 on screen.
    const zoomedOut = lineWidths(request(sceneOf(3), { pixelRatio: 1 }), lineOnly({ centre: { x: 0.5, y: 0.5 }, zoom: 0.5 }));
    expect(zoomedOut.length).toBeGreaterThan(0);
    for (const width of zoomedOut) expect(width).toBeCloseTo(3, 6);
  });

  test('in the preview a line already wider than the floor is drawn exactly as before', () => {
    const before = lineWidths(request(sceneOf(12)));
    expect(before.length).toBeGreaterThan(0);
    for (const width of before) expect(width).toBeCloseTo(12 * SCALE, 6); // 3.2, over the floor
    expect(lineWidths(request(sceneOf(12), { pixelRatio: 1 }))).toEqual(before);
  });

  test('the hover’s redraw takes the same floor, and is unfloored where the line is wider or the frame has no ratio', () => {
    const thin = sceneOf(3);
    const floored = lineWidths(request(thin, { pixelRatio: 1, overlays: hovering(thin) }));
    expect(floored.length).toBeGreaterThan(1);
    for (const width of floored) expect(width).toBeCloseTo(1.5, 6); // the layer's strokes, then the redraw's
    const unfloored = lineWidths(request(thin, { overlays: hovering(thin) }));
    expect(unfloored.length).toBeGreaterThan(1);
    for (const width of unfloored) expect(width).toBeCloseTo(3 * SCALE, 6);
    const wide = sceneOf(12);
    const kept = lineWidths(request(wide, { pixelRatio: 1, overlays: hovering(wide) }));
    expect(kept.length).toBeGreaterThan(1);
    for (const width of kept) expect(width).toBeCloseTo(12 * SCALE, 6);
  });

  test('under a camera of 0.5 the hover’s redraw is 1.5 px on screen, the same as the layer’s line', () => {
    // The layer is drawn under the camera, so its 3 is 1.5 on screen; the redraw is drawn in screen pixels (review must-fix 1).
    const thin = sceneOf(3);
    const widths = lineWidths(request(thin, { pixelRatio: 1, overlays: hovering(thin) }), lineOnly({ centre: { x: 0.5, y: 0.5 }, zoom: 0.5 }));
    const redraw = widths.at(-1);
    const layer = widths.slice(0, -1);
    expect(layer.length).toBeGreaterThan(0);
    for (const width of layer) expect(width * 0.5).toBeCloseTo(1.5, 6);
    expect(redraw).toBeCloseTo(1.5, 6);
  });

  test('dashes keep their proportion to the render scale and are not floored (CORE-12.A24)', () => {
    // A dashed line of 3 at 512 by 288: its width floored to 1.5, its dash still [10, 5] × the render scale, in the layer and the hover's redraw.
    const dashed = sceneOf(3, 'dashed');
    const drawn = lineStrokes(request(dashed, { pixelRatio: 1, overlays: hovering(dashed) }));
    expect(drawn.length).toBeGreaterThan(1);
    for (const { width, dash } of drawn) {
      expect(width).toBeCloseTo(1.5, 6);
      expect(dash).toHaveLength(2);
      expect(dash[0]).toBeCloseTo(10 * SCALE, 2); // the recorder writes dashes to 3 places
      expect(dash[1]).toBeCloseTo(5 * SCALE, 2);
    }
  });
});
