// FEAT-09 stage 1: how the edge is drawn, from a clean casing to a full glow. Ported from v3's glow tests
// (v3/tests/units.test.js:516–559, RenderingService.glowLayers), with what the one edge changes said beside each: v3
// had a casing and a glow, each on or off, and its intensity widened the glow; here the width is its own setting and
// softness fades the edge inside it, so none is a clean edge and never nothing.
import { describe, expect, test } from 'vitest';
import type { Frame } from '../../../adapters/render/layers';
import { Recorder } from '../../../adapters/render/recorder';
import type { Edge } from '../model/lineGlow';
import { edgeLayers, LINE_GLOW_DRAWINGS } from './lineGlow';

/** An already scaled line width, in canvas pixels, as v3's tests take it. */
const BASE = 6;

/** How opaque the edge is where every one of these layers lies: each drawn over the ones before it. */
const opacityOf = (alphas: readonly number[]) => 1 - alphas.reduce((clear, alpha) => clear * (1 - alpha), 1);

const FRAME: Frame = {
  size: { width: 1000, height: 1000 },
  bounds: { x: 0, y: 0, width: 1000, height: 1000, scale: 1 },
  picture: null,
  scale: 1,
  view: null,
  images: new Map(),
};

const RUN = [{ x: 0.1, y: 0.1 }, { x: 0.5, y: 0.1 }, { x: 0.5, y: 0.6 }];
const EDGE: Edge = { colour: '#ffffff', beyond: 1, softness: 0, widths: [{ width: 3, runs: [RUN] }] };

/** Every call the edge's layer makes, as the recorder writes it. */
function drawn(edge: Partial<Edge> = {}, frame: Partial<Frame> = {}): string[] {
  const recorder = new Recorder();
  LINE_GLOW_DRAWINGS.lineEdges?.(recorder, { ...EDGE, ...edge }, { ...FRAME, ...frame });
  return recorder.take();
}

const strokes = (calls: readonly string[]) => calls.filter((call) => call.startsWith('stroke '));
const widthOf = (stroke: string | undefined) => Number(/lineWidth=([\d.]+)/.exec(stroke ?? '')?.[1] ?? 1);

describe('edgeLayers (v3’s glowLayers)', () => {
  test('with no softness it is one clean stroke, v3’s casing (v3 drew no glow at an intensity of 0)', () => {
    expect(edgeLayers(BASE, 1, 0)).toEqual([{ width: BASE + 2, alpha: 1 }]);
  });

  test('widest first, none narrower than the line, the widest the whole width beyond it', () => {
    for (const softness of [1, 25, 50, 100]) {
      const layers = edgeLayers(BASE, 14, softness);
      layers.forEach((layer, i) => {
        expect(layer.width).toBeGreaterThanOrEqual(BASE);
        if (i > 0) expect(layer.width).toBeLessThan(layers[i - 1]?.width ?? 0);
      });
      expect(layers[0]?.width).toBeCloseTo(BASE + 28);
    }
  });

  test('softness fades the edge inside its width and never widens it (v3’s intensity widened the glow)', () => {
    const [quarter, whole] = [edgeLayers(BASE, 14, 25), edgeLayers(BASE, 14, 100)];
    expect(quarter[0]?.width).toBeCloseTo(whole[0]?.width ?? 0);
    // The solid middle: three quarters of the width at a quarter soft, the line's own width when it is all glow.
    expect(quarter.at(-1)?.width).toBeCloseTo(BASE + 21);
    expect(whole.at(-1)?.width).toBeCloseTo(BASE);
  });

  test('each layer’s opacity is above 0 and at most 1, and together they rise to solid beside the line', () => {
    const alphas = edgeLayers(BASE, 14, 100).map((layer) => layer.alpha);
    for (const alpha of alphas) {
      expect(alpha).toBeGreaterThan(0);
      expect(alpha).toBeLessThanOrEqual(1);
    }
    const opacities = alphas.map((_, i) => opacityOf(alphas.slice(0, i + 1)));
    for (let i = 1; i < opacities.length; i += 1) expect(opacities[i]).toBeGreaterThan(opacities[i - 1] ?? 0);
    expect(opacities[0]).toBeLessThan(0.05);
    expect(opacities.at(-1)).toBe(1);
  });

  test('a full glow fades evenly: half as opaque half way out, and no step a viewer would see as a ring', () => {
    const layers = edgeLayers(0, 24, 100);
    const alphas = layers.map((layer) => layer.alpha);
    const at = (distance: number) =>
      opacityOf(layers.filter((layer) => layer.width / 2 > distance).map((layer) => layer.alpha));
    expect(at(12.1) + at(11.9)).toBeCloseTo(1);
    const opacities = [0, ...alphas.map((_, i) => opacityOf(alphas.slice(0, i + 1)))];
    for (let i = 1; i < opacities.length; i += 1) {
      expect((opacities[i] ?? 0) - (opacities[i - 1] ?? 0)).toBeLessThan(0.13);
    }
  });

  test('enlarged, by the Graphics scale or a camera, no band of a fade is both wide and a jump', () => {
    // The scales are a 1080p and a 4320p frame at Graphics scale 4; the zooms, FEAT-06's first and its most.
    for (const scale of [1, 4, 16]) {
      for (const zoom of [1, 2, 4, 16]) {
        for (const reach of [1, 4, 14]) {
          const layers = edgeLayers(3 * scale, reach * scale, 100, zoom);
          layers.forEach((layer, i) => {
            const band = ((layer.width - (layers[i + 1]?.width ?? layer.width)) / 2) * zoom;
            const upTo = (n: number) => opacityOf(layers.slice(0, n).map((each) => each.alpha));
            const jump = upTo(i + 1) - upTo(i);
            const said = `scale ${String(scale)}, zoom ${String(zoom)}, reach ${String(reach)}, stroke ${String(i)}`;
            expect(band <= 2 || jump < 0.05, `${said}: ${String(band)} pixels, a jump of ${String(jump)}`).toBe(true);
          });
        }
      }
    }
  });

  test('a camera adds strokes to a fade and changes no width: the widest and the solid middle stay', () => {
    const [plain, close] = [edgeLayers(BASE, 4, 50), edgeLayers(BASE, 4, 50, 4)];
    expect(close.length).toBeGreaterThan(plain.length);
    expect(close[0]?.width).toBeCloseTo(plain[0]?.width ?? 0);
    expect(close.at(-1)).toEqual(plain.at(-1));
    expect(edgeLayers(BASE, 1, 0, 16)).toEqual(edgeLayers(BASE, 1, 0));
  });

  test('a fade too narrow to see takes no more strokes than it has pixels', () => {
    expect(edgeLayers(BASE, 1, 100)).toHaveLength(2);
    expect(edgeLayers(BASE, 0.3, 50)).toHaveLength(2);
    expect(edgeLayers(BASE, 56, 100).length).toBeLessThanOrEqual(33);
    expect(edgeLayers(BASE, 224, 100, 16).length).toBeLessThanOrEqual(33);
  });
});

describe('the edge’s layer', () => {
  test('a clean edge is one white stroke, v3’s casing to its line: 5 to 3 (v3’s golden, 8.182 to 4.909)', () => {
    const [only, ...rest] = strokes(drawn({}, { scale: 4.909 / 3 }));
    expect(rest).toEqual([]);
    expect(only).toContain('strokeStyle=#ffffff');
    expect(widthOf(only)).toBeCloseTo(8.182, 2);
    expect(only).not.toContain('globalAlpha');
  });

  test('its caps and joins are round as the line’s are, and it is solid whatever the line’s dash, as v3’s was', () => {
    const [only] = strokes(drawn());
    expect(only).toContain('lineCap=round');
    expect(only).toContain('lineJoin=round');
    expect(only).not.toContain('lineDash');
  });

  test('the frame’s scale multiplies the width it adds, as v3’s extraScale did', () => {
    const added = (scale: number) => widthOf(strokes(drawn({ beyond: 5 }, { scale }))[0]) - 3 * scale;
    expect(added(2)).toBeCloseTo(added(1) * 2);
  });

  test('every run of one width is in one path, so a soft edge is not doubled where runs meet', () => {
    const runs = [RUN, [{ x: 0.5, y: 0.6 }, { x: 0.9, y: 0.6 }]];
    const calls = drawn({ softness: 100, beyond: 10, widths: [{ width: 3, runs }] });
    const count = strokes(calls).length;
    expect(count).toBe(edgeLayers(3, 10, 100).length);
    expect(calls.filter((call) => call.startsWith('beginPath'))).toHaveLength(1);
    expect(calls.filter((call) => call.startsWith('moveTo'))).toHaveLength(2);
  });

  test('lines of different widths each have an edge at their own width', () => {
    const widths = [{ width: 3, runs: [RUN] }, { width: 12, runs: [RUN] }];
    expect(strokes(drawn({ beyond: 2, widths })).map(widthOf)).toEqual([7, 16]);
  });

  test('each stroke is laid at its layer’s width and opacity, widest first', () => {
    const alphaOf = (stroke: string) => Number(/globalAlpha=([\d.]+)/.exec(stroke)?.[1] ?? 1);
    const laid = strokes(drawn({ softness: 60, beyond: 10 }));
    const layers = edgeLayers(3, 10, 60);
    expect(laid).toHaveLength(layers.length);
    layers.forEach((layer, i) => {
      expect(widthOf(laid[i])).toBeCloseTo(layer.width, 2);
      expect(alphaOf(laid[i] ?? '')).toBeCloseTo(layer.alpha, 2);
    });
  });

  test('nothing shown draws nothing', () => {
    expect(drawn({ widths: [] })).toEqual([]);
  });

  test('the layer counts a fade’s strokes at the size a camera shows it', () => {
    const under = (zoom: number) =>
      strokes(drawn({ beyond: 4, softness: 100 }, { view: { centre: { x: 0.5, y: 0.5 }, zoom } })).length;
    expect(under(1)).toBe(edgeLayers(3, 4, 100).length);
    expect(under(4)).toBe(edgeLayers(3, 4, 100, 4).length);
    expect(under(4)).toBeGreaterThan(under(1));
  });

  test('in the preview it keeps clear of a line raised to its least width, and is itself at least 1 CSS pixel a side', () => {
    // The owner's answer R12 ("Yes, preview only (Recommended)"). The line here is raised from 0.3 to 1.5 CSS pixels.
    const width = (frame: Partial<Frame>) => widthOf(strokes(drawn({}, { scale: 0.1, ...frame }))[0]);
    expect(width({ pixelRatio: 1 })).toBeCloseTo(1.5 + 2);
    expect(width({ pixelRatio: 2 })).toBeCloseTo(3 + 4);
    expect(width({ pixelRatio: 2, view: { centre: { x: 0.5, y: 0.5 }, zoom: 2 } })).toBeCloseTo(1.5 + 2);
  });

  test('a video or an exported page has no least width: the edge is its own width, however thin', () => {
    expect(widthOf(strokes(drawn({}, { scale: 0.1 }))[0])).toBeCloseTo(0.5);
  });

  test('in the preview an edge already wider than the least is drawn exactly as in a video', () => {
    const wide = { beyond: 6, softness: 40, widths: [{ width: 12, runs: [RUN] }] };
    expect(drawn(wide, { scale: 0.5, pixelRatio: 2 })).toEqual(drawn(wide, { scale: 0.5 }));
  });
});
