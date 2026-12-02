// CORE-04: the lead's head styles and presets, ported from v3's pathHeadPresets.js and its pathHead defaults
// (v3/src/app/persistence.js:99–107). An image head's picture is not loaded here: the presets name it, and whoever
// asks for the frame hands the decoded picture in under that name (FrameRequest.images), as the background's picture
// is (D132). With none handed in, an image head is drawn as a dot, as v3's was until its image had loaded.
// CORE-13 stage 3 (D296): the look is read from the route's saved head settings (LEAD_SETTINGS), here alone; stage 3b
// (D297) adds the custom head's own picture.
import type { LEAD_SETTINGS } from '../../../core/config/settings';
import type { Values } from '../../../core/schema/field';

type Settings = Values<typeof LEAD_SETTINGS>;

/** v3's head styles: two drawn, one built-in image and the author's own image. */
export type HeadStyle = Settings['headStyle'];

/** v3's rotation modes: `auto` turns the head to its heading, `fixed` keeps it upright. */
type Rotation = Settings['headRotation'];

/** The built-in image heads (v3's PRESET_DATA_URLS): the name each one's picture is handed in under. */
const BUILT_IN: Partial<Record<HeadStyle, string>> = { drone: 'head:drone' };

/** How every head of a lead is drawn: v3's pathHead, its place and heading apart. */
export interface HeadLook {
  readonly style: HeadStyle;
  /** The head's own colour; a head in "the line's colour" carries its stretch's colour instead (lead.ts). */
  readonly colour: string;
  /** In reference pixels: the drawing scales it by the frame's render scale. */
  readonly size: number;
  /** The name of the picture an image head draws (a built-in's, or the custom image's asset), or null. */
  readonly image: string | null;
  readonly rotation: Rotation;
  /** A further turn, in degrees, whatever the mode. */
  readonly offsetDegrees: number;
}

/** The name an image head's picture is handed in under (v3's resolvePathHeadImage, without the loading). */
function imageOf(style: HeadStyle, assetId: string | null): string | null {
  if (style === 'custom') return assetId === null ? null : `asset:${assetId}`;
  return BUILT_IN[style] ?? null;
}

/**
 * The head's look, from the route's saved head settings (D296), the one place they are read. A custom head names its
 * saved picture (stage 3b, D297) as `asset:<id>`; with none saved, or none handed in, it is drawn as a dot, as v3's was
 * until its picture had loaded. Another kind ignores a saved picture, which stays saved.
 */
export function lookOf(settings: Settings): HeadLook {
  const style = settings.headStyle;
  return {
    style,
    colour: settings.headColour,
    size: settings.headSize,
    image: imageOf(style, settings.headPicture),
    rotation: settings.headRotation,
    offsetDegrees: settings.headTurn,
  };
}
