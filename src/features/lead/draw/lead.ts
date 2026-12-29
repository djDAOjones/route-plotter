// CORE-04: what the lead draws (the plan's §8, P4): each head in the lead's head layer, at its place on the picture,
// turned to its heading as measured on the canvas, its size scaled once by the frame's render scale. Ported from v3's
// drawPathHead (RenderingService.js:2068–2140); the angle of a heading is the core's (src/core/timing/heading.ts).
import type { DrawContext } from '../../../adapters/render/context';
import type { Drawings, Frame } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import { headingAngle, type Heading } from '../../../core/timing/heading';
import type { LeadDrawing } from '../model/lead';
import type { HeadLook, HeadStyle } from '../model/presets';

/** The head's turn: its heading unless fixed upright, then the look's offset (v3's drawPathHead :2083–2092). */
function turnOf(look: HeadLook, heading: Heading, frame: Frame): number {
  return (look.rotation === 'fixed' ? 0 : headingAngle(heading, frame.bounds)) + (look.offsetDegrees * Math.PI) / 180;
}

function dot(context: DrawContext, size: number) {
  context.beginPath();
  context.arc(0, 0, size / 2, 0, Math.PI * 2);
  context.fill();
}

/** An image head: its picture twice the head's size, centred (v3's :2112–2120), or a dot until it is handed in. */
function picture(context: DrawContext, size: number, source: CanvasImageSource | undefined) {
  if (source === undefined) dot(context, size);
  else context.drawImage(source, -size, -size, size * 2, size * 2);
}

/** Each style, drawn about the head's place, pointing right (the turn points it). An image head with no picture is a dot. */
const SHAPES: Record<HeadStyle, (context: DrawContext, size: number, picture: CanvasImageSource | undefined) => void> = {
  dot,
  arrow(context, size) {
    context.beginPath();
    context.moveTo(size, 0);
    context.lineTo(-size / 2, size / 2);
    context.lineTo(-size / 4, 0);
    context.lineTo(-size / 2, -size / 2);
    context.closePath();
    context.fill();
  },
  drone: picture,
  custom: picture,
};

export const LEAD_DRAWINGS: Drawings<LeadDrawing> = {
  leadHead(context, { look, heads }, frame) {
    const size = look.size * frame.scale;
    const source = look.image === null ? undefined : frame.images.get(look.image);
    context.fillStyle = look.colour;
    for (const head of heads) {
      const { x, y } = imageToCanvas(frame.bounds, head.at);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      context.save();
      context.translate(x, y);
      // A head in "the line's colour" is drawn in its stretch's (D296); otherwise the look's, set above.
      if (head.colour !== null) context.fillStyle = head.colour;
      context.rotate(turnOf(look, head.heading, frame));
      SHAPES[look.style](context, size, source);
      context.restore();
    }
  },
};
