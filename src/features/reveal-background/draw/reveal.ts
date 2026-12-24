// FEAT-03, stage 1: what Reveal background paints into the background mask, the surface the background is then drawn
// through: opaque uncovers, untouched hides. It only ever adds, under the ordinary composite, so the spotlights of two
// branches, or of two routes on the one surface, uncover all that either does. It is drawn under the frame's one
// transform and sets none, so it stays on the lead under any view (v3's DEF-27).
import type { Drawings } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import { spotlightRadii, type Reveal } from '../model/reveal';

/** The feature's drawing: the spotlights, in the background mask alone. */
export const REVEAL_BACKGROUND_DRAWINGS: Drawings<Reveal> = {
  backgroundMask(context, value, frame) {
    const radii = spotlightRadii(value, frame.size);
    if (radii === null) return;
    for (const place of value.at) {
      const { x, y } = imageToCanvas(frame.bounds, place);
      // A gradient about a place that is not a number throws, and would cost the frame its other spotlights.
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const edge = context.createRadialGradient(x, y, radii.inner, x, y, radii.outer);
      edge.addColorStop(0, 'white');
      edge.addColorStop(1, 'rgba(255, 255, 255, 0)');
      context.fillStyle = edge;
      context.beginPath();
      context.arc(x, y, radii.outer, 0, Math.PI * 2);
      context.fill();
    }
  },
};
