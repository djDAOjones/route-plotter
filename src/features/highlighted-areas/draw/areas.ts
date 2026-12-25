// FEAT-02: what the areas draw (the plan's §8, P4): each one filled and then edged, in the layer beneath every line, as
// v3 drew them (v3/src/services/AreaHighlightRenderer.js:204–310). A size is a share of the picture as the frame places
// it, where v3 took it of the canvas and called it the image's (:212), so an area covers the same part of the picture
// in a preview, a video and a page of any shape (FEAT-02.A2). The edge is in reference pixels, as a line is, and as a
// line is it has a least width in the editor's preview alone.
import type { DrawContext } from '../../../adapters/render/context';
import type { Drawings, Frame } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import { isFilled, type AreasDrawing } from '../model/areas';

type Area = AreasDrawing['areas'][number];

/** Each style's dash in edge widths, v3's (:304–310). */
const DASHES: Record<Exclude<Area['look']['edgeStyle'], 'none'>, readonly number[]> = {
  solid: [],
  dashed: [4, 2],
  dotted: [1, 2],
};

/** The least width an edge is drawn at in the editor's preview, in CSS pixels on screen: a line's (the owner's R12). */
const LEAST_CSS = 1.5;

/**
 * An edge's width in the frame's own units. The rule is the line's (`lineWidthOf`, src/features/line/draw/line.ts),
 * written again because no feature reads another: only the editor's preview carries a pixel ratio, so a video and a
 * page keep the width as it is.
 */
function edgeWidthOf({ scale, pixelRatio, view }: Frame, width: number): number {
  const drawn = width * scale;
  if (pixelRatio === undefined || !(pixelRatio > 0)) return drawn;
  // The layer is drawn under the scene's view, whose zoom thickens the edge already.
  return Math.max(drawn, (LEAST_CSS * pixelRatio) / (view?.zoom ?? 1));
}

const share = (percent: number, of: number) => (percent / 100) * of;

/** Puts an area's outline on the path, in place of what was there. */
function trace(context: DrawContext, shape: Area['shape'], { bounds }: Frame): void {
  const { x, y } = imageToCanvas(bounds, shape.at);
  context.beginPath();
  if (shape.kind === 'circle') {
    context.arc(x, y, share(shape.radius, Math.hypot(bounds.width, bounds.height)), 0, Math.PI * 2);
    return;
  }
  const width = share(shape.width, bounds.width);
  const height = share(shape.height, bounds.height);
  context.rect(x - width / 2, y - height / 2, width, height);
}

/** The areas' drawing, for the module's line in the catalogue. */
export const AREA_DRAWINGS: Drawings<AreasDrawing> = {
  highlightedAreas(context, { areas }, frame) {
    // v3's borders stroked round, taking the route's caps and joins (v3/tests/goldenDrawLogs.test.js:1252).
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const { shape, look, opacity } of areas) {
      trace(context, shape, frame);
      if (isFilled(look)) {
        context.globalAlpha = opacity * look.fillOpacity;
        context.fillStyle = look.fillColour;
        context.fill();
      }
      if (look.edgeStyle === 'none') continue;
      const width = edgeWidthOf(frame, look.edgeWidth);
      context.globalAlpha = opacity;
      context.strokeStyle = look.edgeColour;
      context.lineWidth = width;
      context.setLineDash(DASHES[look.edgeStyle].map((widths) => widths * width));
      context.stroke();
    }
  },
};
