// FEAT-03, stage 1: what Reveal background paints into the background mask, the surface the background is then drawn
// through: opaque uncovers, untouched hides. It only ever adds, under the ordinary composite, so the shapes of two
// branches, or of two routes on the one surface, uncover all that either does. It is drawn under the frame's one
// transform and sets none, so it stays on the lead under any view (v3's DEF-27).
import type { Drawings } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import { headingAngle } from '../../../core/timing/heading';
import { revealRadii, type Reveal } from '../model/reveal';

/** The feature's drawing: a disc or a slice at each head, in the background mask alone. */
export const REVEAL_BACKGROUND_DRAWINGS: Drawings<Reveal> = {
  backgroundMask(context, value, frame) {
    const radii = revealRadii(value, frame.size);
    if (radii === null) return;
    for (const { at, heading } of value.heads) {
      const { x, y } = imageToCanvas(frame.bounds, at);
      // A gradient about a place that is not a number throws, and would cost the frame its other shapes.
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const edge = context.createRadialGradient(x, y, radii.inner, x, y, radii.outer);
      edge.addColorStop(0, 'white');
      edge.addColorStop(1, 'rgba(255, 255, 255, 0)');
      context.fillStyle = edge;
      context.beginPath();
      if (heading === null) {
        context.arc(x, y, radii.outer, 0, Math.PI * 2);
      } else {
        const angle = headingAngle(heading, frame.bounds);
        context.moveTo(x, y);
        context.arc(x, y, radii.outer, angle - value.halfAngle, angle + value.halfAngle);
        context.closePath();
      }
      context.fill();
    }
  },
};
