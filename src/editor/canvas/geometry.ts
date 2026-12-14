// The frame's geometry for the hit test, moved whole out of ./dom.ts (a move only: no line of the code changed). The
// "points" its comments cite are the numbered points of ./dom.ts's header, kept whole there because other files cite
// them as "dom.ts point N": this is point 1's code. ./dom.ts still exports everything exported here.
import type { ImageBounds } from '../../core/geometry/transform';
import type { Frame } from '../../adapters/render/layers';
import type { Screen } from '../../adapters/render/overlays';
import type { HitRoute } from './hit';

/** A point's half-size at scale 1, in reference pixels: 30 px across (D241). */
export const MARKER_HALF = 15;

/** What a frame was drawn with, as the hit test needs it: the image's bounds and the routes in the order drawn. */
export interface Geometry {
  readonly bounds: ImageBounds;
  readonly routes: readonly HitRoute[];
  /** The screen's zoom the frame was drawn at (the scene's view times any further zoom; 1 with neither): the nudge's divisor. */
  readonly zoom: number;
}

/** The geometry of the frame an overlay is handed, in canvas pixels (point 1); null when the transform gives no place. */
export function recordGeometry(frame: Pick<Frame, 'bounds' | 'scale'>, screen: Screen): Geometry | null {
  const from = screen.place({ x: 0, y: 0 });
  const to = screen.place({ x: 1, y: 1 });
  if (from === null || to === null) return null;
  const bounds = { x: from.x, y: from.y, width: to.x - from.x, height: to.y - from.y, scale: frame.bounds.scale * screen.zoom };
  const routes = [...screen.routes].map(([id, route]) => ({
    route: { id, points: route.shape.points, lines: route.shape.lines },
    timeline: route.timeline,
    markerHalf: MARKER_HALF * frame.scale * screen.zoom,
  }));
  return { bounds, routes, zoom: screen.zoom };
}

/** `geometry` in the pointer's CSS pixels: every length divided by `ratio`, the canvas's pixels per CSS pixel. */
export function inCssPixels(geometry: Geometry, ratio: number): Geometry {
  const { bounds } = geometry;
  return {
    zoom: geometry.zoom,
    bounds: { x: bounds.x / ratio, y: bounds.y / ratio, width: bounds.width / ratio, height: bounds.height / ratio, scale: bounds.scale / ratio },
    routes: geometry.routes.map((each) => ({ ...each, markerHalf: each.markerHalf / ratio })),
  };
}
