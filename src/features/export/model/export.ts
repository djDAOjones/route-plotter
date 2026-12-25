// CORE-04: the export settings, a scene module of the same shape (the plan's §8). It draws nothing. What it gives is
// a video frame's size, aspect and rate from its settings, declared once in src/core/config/settings.ts: a video
// export asks the composer for a frame this size, and the composer fits the picture to whatever size it is asked for,
// so the export's framing is its size (DEF-99: a video frames at its own size, with no editor zoom).
import { EXPORT_SETTINGS } from '../../../core/config/settings';
import type { SceneFeatureModel } from '../../../core/feature/contract';
import type { Size } from '../../../core/geometry/transform';
import { aspectOf } from '../../../core/geometry/units';

export interface VideoFraming {
  /** The video's frame in pixels. */
  readonly size: Size;
  /** Its height over its width, as the core measures every aspect. */
  readonly aspect: number;
  readonly frameRate: number;
}

/** The sizes Video size offers (CORE-08 stage 4): v3's presets and their order (v3/index.html:1036–1038). */
export const VIDEO_SIZES = [
  { width: 1920, height: 1080, shape: '16:9' },
  { width: 1080, height: 1080, shape: '1:1' },
  { width: 1080, height: 1920, shape: '9:16' },
] as const;

/**
 * The video's size for a picture this size, v3's "Native" (v3/src/app/wiringControllers.js:953): the picture's own, or
 * as near as a video may be. A picture may be larger or smaller than a video (8,192 pixels a side), so it is scaled,
 * its shape kept, to fit; each side is even, as the encoder needs, so no export of it is rounded. Null for a picture
 * so long and thin that no video has its shape.
 */
export function videoSizeFor(picture: Size): Size | null {
  const sides = EXPORT_SETTINGS;
  const most = Math.min(sides.width.max / picture.width, sides.height.max / picture.height);
  const least = Math.max(sides.width.min / picture.width, sides.height.min / picture.height);
  if (!(least <= most)) return null;
  const scale = Math.max(least, Math.min(1, most));
  const even = (side: number, range: { readonly min: number; readonly max: number }) =>
    Math.min(range.max, Math.max(range.min, 2 * Math.floor((side * scale) / 2 + 1e-6)));
  return { width: even(picture.width, sides.width), height: even(picture.height, sides.height) };
}

export const EXPORT: SceneFeatureModel<typeof EXPORT_SETTINGS, VideoFraming> = {
  id: 'export',
  title: 'Video export',
  description: 'The video’s frame size and frames a second, and whether labels show.',
  group: 'core',
  settings: EXPORT_SETTINGS,
  select: (settings) => settings.export,
  evaluate: ({ settings }) => {
    const size = { width: settings.width, height: settings.height };
    return { ok: true, value: { size, aspect: aspectOf(size), frameRate: settings.frameRate } };
  },
  end: () => null,
  refersTo: () => [],
};
