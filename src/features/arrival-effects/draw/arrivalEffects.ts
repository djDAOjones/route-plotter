// FEAT-10 stage 1: what the arrival effects draw, in their own layer under every marker (FEAT-08.A1): a ripple's ring
// or a glow round a stop's place, each length in reference pixels times the frame's render scale. Ported from v3
// (v3/src/services/BeaconRenderer.js:338–368, :435–461), but for the glow's heart: v3 kept it solid to the end, and it
// reaches past the marker, so the glow vanished in one frame; here all of it fades (FEAT-10.A6).
import type { DrawContext } from '../../../adapters/render/context';
import type { Drawings } from '../../../adapters/render/layers';
import { imageToCanvas } from '../../../core/geometry/transform';
import type { ArrivalEffect, ArrivalEffectsDrawing } from '../model/arrivalEffects';

/** v3's glow at its most solid, past its heart. */
const PEAK_OPACITY = 0.8;

/**
 * A saved colour (`#rrggbb`, the one form v4 saves) at an opacity, as a gradient's stop takes it. Thousandths are finer
 * than a screen's 256 steps, and keep a recorded frame from hanging on the last bit of a sum.
 */
function faded(colour: string, opacity: number): string {
  const [red, green, blue] = [1, 3, 5].map((from) => Number.parseInt(colour.slice(from, from + 2), 16));
  return `rgba(${String(red)}, ${String(green)}, ${String(blue)}, ${String(Math.round(opacity * 1000) / 1000)})`;
}

function ring(context: DrawContext, effect: ArrivalEffect & { kind: 'ring' }, scale: number) {
  context.globalAlpha = effect.opacity;
  context.strokeStyle = effect.colour;
  context.lineWidth = effect.thickness * scale;
  context.stroke();
}

function glow(
  context: DrawContext,
  effect: ArrivalEffect & { kind: 'glow' },
  [x, y, scale]: readonly [number, number, number],
) {
  const { colour } = effect;
  const opacity = effect.opacity * PEAK_OPACITY;
  const gradient = context.createRadialGradient(x, y, (effect.size * scale) / 2, x, y, effect.radius * scale);
  gradient.addColorStop(0, faded(colour, effect.opacity));
  gradient.addColorStop(0.3, faded(colour, opacity));
  gradient.addColorStop(0.6, faded(colour, opacity / 2));
  gradient.addColorStop(1, faded(colour, 0));
  context.fillStyle = gradient;
  context.fill();
}

/** The feature's one layer: each effect in turn, its opacity its own. */
export const ARRIVAL_EFFECT_DRAWINGS: Drawings<ArrivalEffectsDrawing> = {
  arrivalEffects(context, { effects }, frame) {
    for (const effect of effects) {
      const { x, y } = imageToCanvas(frame.bounds, effect.at);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      context.save();
      context.beginPath();
      context.arc(x, y, effect.radius * frame.scale, 0, Math.PI * 2);
      if (effect.kind === 'ring') ring(context, effect, frame.scale);
      else glow(context, effect, [x, y, frame.scale]);
      context.restore();
    }
  },
};
