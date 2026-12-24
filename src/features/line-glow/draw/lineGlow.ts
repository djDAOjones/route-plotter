// FEAT-09: what the edge draws, under every line (the layer `lineEdges`, FEAT-08.A1). A canvas has no soft stroke, so
// the fade is strokes of one path, widest first and each a little narrower, as v3's glow was
// (RenderingService.js:156–171). They are laid in the ordinary way, not v3's `lighter`: v3 drew its routes on a clear
// canvas of their own, while here `lighter` would brighten the map itself and could never show a dark edge.
import type { Drawings, Frame } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import type { Edge } from '../model/lineGlow';

/** The most strokes a fade is made of: at its widest each step is too small a change to read as a ring (v3 had 4). */
const FADE_STEPS = 12;

/** One stroke of the edge, in canvas pixels, and the opacity it is laid at. */
interface EdgeLayer {
  readonly width: number;
  readonly alpha: number;
}

/** How opaque the fade is by the share of the way in from its outer rim: level at both ends, so neither shows a line. */
const fade = (share: number) => share * share * (3 - 2 * share);

/**
 * The strokes that make an edge reaching `beyond` canvas pixels past a line `lineWidth` wide, widest first. Softness,
 * 0 to 100, is how much of that reach fades, from the outside in; the rest is solid, so 0 is one clean stroke, and the
 * edge's width never changes with it. Each opacity is what brings those laid before it up to the fade at that place.
 * A fade is given no more strokes than it has pixels.
 */
export function edgeLayers(lineWidth: number, beyond: number, softness: number): EdgeLayer[] {
  const faded = (beyond * softness) / 100;
  const steps = Math.min(FADE_STEPS, Math.ceil(faded));
  const layers: EdgeLayer[] = [];
  let laid = 0;
  for (let k = 0; k < steps; k += 1) {
    const opacity = fade((k + 0.5) / steps);
    layers.push({ width: lineWidth + 2 * (beyond - (faded * k) / steps), alpha: (opacity - laid) / (1 - laid) });
    laid = opacity;
  }
  return [...layers, { width: lineWidth + 2 * (beyond - faded), alpha: 1 }];
}

/** The least width a line is drawn at in the editor's preview, in CSS pixels on screen (CORE-12.A23). */
const LEAST_CSS = 1.5;

const sound = (n: number | undefined): n is number => n !== undefined && Number.isFinite(n) && n > 0;

/**
 * The line's width as its own layer draws it, or a thin line, which the preview alone raises to a least width, would
 * cover its edge there. A copy of src/features/line/draw/line.ts's `lineWidthOf`, which no other feature may import,
 * until it moves to src/adapters/render (FEAT-09.1); the two must agree.
 */
function lineWidthOf(frame: Frame, width: number): number {
  const drawn = width * frame.scale;
  const zoom = frame.view?.zoom ?? 1;
  if (!sound(frame.pixelRatio) || !sound(zoom) || !(drawn > 0)) return drawn;
  return Math.max(drawn, (LEAST_CSS * frame.pixelRatio) / zoom);
}

export const LINE_GLOW_DRAWINGS: Drawings<Edge> = {
  lineEdges(context, { colour, beyond, softness, widths }, frame) {
    context.strokeStyle = colour;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const { width, runs } of widths) {
      // One path for all the lines of a width: a stroke paints each pixel once, so a soft edge is even where they meet.
      context.beginPath();
      for (const run of runs) {
        run.forEach((point, i) => {
          const { x, y } = imageToCanvas(frame.bounds, point);
          if (i === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        });
      }
      for (const layer of edgeLayers(lineWidthOf(frame, width), beyond * frame.scale, softness)) {
        context.globalAlpha = layer.alpha;
        context.lineWidth = layer.width;
        context.stroke();
      }
    }
  },
};
