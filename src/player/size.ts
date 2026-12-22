// CORE-10 stage 1: how large a frame is drawn on a page (INTAKE.15: v3's PlayerApp.resize, which no test reached). The
// frame keeps the video's shape inside whatever box the page gives it, and is drawn in the device's own pixels, so it
// is sharp. Only how large it is drawn is decided here: what is drawn, and when, is the composer's and the clock's, so
// a window made larger or smaller never changes the timing.
import type { Size } from '../core/geometry/transform';

/** v3's cap on the device's pixel ratio (PlayerApp.js:337): past it, a frame costs more and looks no sharper. */
const MOST_RATIO = 3;

/** A frame's size on the page, in CSS pixels, and the size its canvas is drawn at, in the device's pixels. */
export interface Fitted {
  readonly css: Size;
  readonly pixels: Size;
}

const sound = (n: number): boolean => Number.isFinite(n) && n > 0;
const hasArea = ({ width, height }: Size): boolean => sound(width) && sound(height);

/**
 * The largest frame of `shape`'s proportions that fits in `box` (CSS pixels), whole. Null when the box or the shape has
 * no area, as a hidden page's has none: there is nothing to draw on, so the caller keeps what it has.
 */
export function fitFrame(shape: Size, box: Size, ratio: number): Fitted | null {
  if (!hasArea(shape) || !hasArea(box)) return null;
  const scale = Math.min(box.width / shape.width, box.height / shape.height);
  const css = { width: shape.width * scale, height: shape.height * scale };
  const dense = sound(ratio) ? Math.min(ratio, MOST_RATIO) : 1;
  const side = (n: number) => Math.max(1, Math.round(n * dense));
  return { css, pixels: { width: side(css.width), height: side(css.height) } };
}
