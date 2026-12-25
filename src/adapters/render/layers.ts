// CORE-04: the fixed layers every frame is drawn in, bottom first (the plan's §8, P4). Within a layer the composer
// draws routes in their list order and, within a route, modules in catalogue order. The background mask is drawn to a
// surface of its own: what reveals uncover there, the background and its effects are then drawn through. The editor's
// overlays are not a layer: they are a separate list the editor alone draws, after these and in screen space, so no
// export or player frame can hold one (DEF-99.1). Two layers are added features' alone (FEAT-08.A1): every line edge lies under every
// line, as a map's casing does, and what an arrival sets off (a ripple, a glow) lies under every marker, whatever the
// route.
import type { View } from '../../core/feature/contract';
import type { ImageBounds, Size } from '../../core/geometry/transform';
import type { DrawContext } from './context';

export const LAYERS = [
  'backgroundMask',
  'background',
  'backgroundEffects',
  'highlightedAreas',
  'lineEdges',
  'lines',
  'crowdDots',
  'arrivalEffects',
  'markers',
  'leadHead',
  'labels',
] as const;

export type Layer = (typeof LAYERS)[number];

/**
 * What every drawing is told of the frame: its size in canvas pixels, where the picture lies in it (image to canvas),
 * the picture to draw there (the caller's, or null with none), the render scale, the scene's view (the camera's
 * centre and zoom, or null for the whole picture), which Reveal background follows (P4), and the other pictures the
 * caller hands in by name, such as an image head's picture, none of them loaded by a module.
 */
export interface Frame {
  readonly size: Size;
  readonly bounds: ImageBounds;
  readonly picture: CanvasImageSource | null;
  readonly scale: number;
  readonly view: View | null;
  readonly images: ReadonlyMap<string, CanvasImageSource>;
  /** Canvas pixels to a CSS pixel, set by the editor's preview alone (FINDING-272, Joe: "1, pass pixel ratio"); never in an export or the player. */
  readonly pixelRatio?: number;
  /**
   * How large a stop's marker is drawn, a factor of its own size, by point id, where an added feature says (FEAT-08):
   * it replaces the marker's own scale (v3/src/services/RenderingService.js:2367). None where no feature gives any.
   */
  readonly markerScales?: ReadonlyMap<string, number>;
}

/** One module's drawing in one layer, from its evaluation. Declared as a method, so a list may hold any module's. */
type Drawing<R> = { draw(context: DrawContext, value: R, frame: Frame): void }['draw'];

/** A module's drawings, one for each layer it draws in. */
export type Drawings<R> = { readonly [L in Layer]?: Drawing<R> };
