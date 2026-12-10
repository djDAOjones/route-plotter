// CORE-04: what the line draws (the plan's §8, P4): each stroke in the lines layer, where the frame places the
// picture, its width and dash scaled once by the frame's render scale, with round caps and joins as v3's
// (RenderingService.js:1756–1758). Casing and glow are the Line glow feature's (§7), not the core's.
//
// The floor (FINDING-272; Joe, 9 Dec 2026: "Line floor, keep layout (Recommended)", then "1, pass pixel ratio"): in the
// editor's preview alone, the one frame that carries `pixelRatio`, a line is drawn no thinner than 1.5 CSS pixels on
// screen, so a thin line in a small preview box keeps its contrast (WCAG 1.4.11); thin lines need not be drawn there in
// strict proportion (D126, the owner's word). A line already wider, and every frame of an export or the player (no
// `pixelRatio`), is drawn exactly as before. Dashes keep their scale (CORE-12.A24); the hover's redraw takes the same
// floor (./overlays.ts).
import type { Drawings, Frame } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import type { Dash, LineDrawing } from '../model/line';

/** Each dash's pattern in reference pixels, as v3's applyLineStyle (RenderingService.js:2657–2671). */
export const DASHES: Record<Dash, readonly number[]> = {
  solid: [],
  dashed: [10, 5],
  dotted: [2, 6],
};

/** The least width a line is drawn at in the editor's preview, in CSS pixels on screen (CORE-12.A23). */
const LEAST_CSS = 1.5;

const sound = (n: number | undefined): n is number => n !== undefined && Number.isFinite(n) && n > 0;

/**
 * A line's width in the frame's own units: `width` × the render scale, raised where the frame carries a pixel ratio
 * (the editor's preview alone) to 1.5 CSS pixels on screen, that is 1.5 × the ratio canvas pixels over `zoom`, the
 * scale the frame is drawn under. Without a sound ratio, or for a width of 0, the width as it was.
 */
export function lineWidthOf(frame: Frame, width: number, zoom: number): number {
  const drawn = width * frame.scale;
  if (!sound(frame.pixelRatio) || !sound(zoom) || !(drawn > 0)) return drawn;
  return Math.max(drawn, (LEAST_CSS * frame.pixelRatio) / zoom);
}

export const LINE_DRAWINGS: Drawings<LineDrawing> = {
  lines(context, value, frame) {
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const { points, style } of value.strokes) {
      context.strokeStyle = style.colour;
      // The layer is drawn under the scene's view (../../../player/compose.ts, viewStage); the editor sets no further zoom.
      context.lineWidth = lineWidthOf(frame, style.width, frame.view?.zoom ?? 1);
      context.setLineDash(DASHES[style.dash].map((length) => length * frame.scale));
      context.beginPath();
      points.forEach((point, i) => {
        const { x, y } = imageToCanvas(frame.bounds, point);
        if (i === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();
    }
  },
};
