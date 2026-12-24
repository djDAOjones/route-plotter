// FEAT-03, stage 1: Reveal background, a feature an author adds to a route: the picture is hidden and shows only round
// the route's lead, through a spotlight. Ported from v3's Spotlight mode (v3/src/services/RenderingService.js:950) and
// its settings (v3/src/config/constants.js:273). It is worked out afresh from the lead's place at each moment, so a
// frame jumped to is the frame played to. Differences from v3, each meant:
// - there is a spotlight at every head, as the lead is drawn at every one, where v3 followed the first branch alone;
// - it starts when the lead sets off, as the lead's own head does; how it grows then (v3's one-second intro) is
//   stage 2's.
import type { AddedRouteInput, AddedRouteModel, Evaluation, NoSettings } from '../../../core/feature/contract';
import type { Size } from '../../../core/geometry/transform';
import type { ImagePoint } from '../../../core/geometry/units';
import { group, number } from '../../../core/schema/field';

/** Its saved settings, over v3's ranges (constants.js:276–285). A softness of 0 is v3's default, so it can be set. */
const FIELDS = {
  spotlightSize: number({
    description: 'The spotlight’s radius, as a share of the mean of the frame’s width and height.',
    min: 1,
    max: 25,
    default: 10,
    unit: 'percent',
  }),
  spotlightSoftness: number({
    description: 'How far in from its edge the spotlight fades, as a share of its radius: 0 is a hard edge.',
    min: 0,
    max: 100,
    default: 0,
    unit: 'percent',
  }),
};

type Fields = typeof FIELDS;

/** What a route's reveal uncovers at a moment. */
export interface Reveal {
  /** Where each spotlight is on the picture; none before the lead has set off. */
  readonly at: readonly ImagePoint[];
  /** Its radius, as a fraction of the frame's mean side. */
  readonly size: number;
  /** How much of its radius fades, from the edge in, 0 to 1. */
  readonly softness: number;
}

/** The narrowest edge, in canvas pixels: a gradient between two equal circles paints nothing (v3's BUG-02). */
const HARD_EDGE = 0.5;

/**
 * A spotlight's two circles on a frame of this size, in canvas pixels: whole inside `inner`, gone at `outer`; null
 * where the frame leaves nothing to draw. The size is the frame's and not the picture's, as v3's was, so zooming the
 * background leaves the spotlight as it is, while the camera's view, which the frame is drawn under, enlarges both.
 */
export function spotlightRadii(
  { size, softness }: Pick<Reveal, 'size' | 'softness'>,
  frame: Size,
): { readonly inner: number; readonly outer: number } | null {
  const outer = ((frame.width + frame.height) / 2) * size;
  if (!Number.isFinite(outer) || outer <= 0) return null;
  return { inner: Math.max(0, Math.min(outer - outer * softness, outer - HARD_EDGE)), outer };
}

/** Reads the lead from its times, not from the lead module: a hidden lead still uncovers (the document reveal). */
function evaluate({ settings, lead }: AddedRouteInput<Fields, NoSettings, NoSettings>): Evaluation<Reveal> {
  const setOff = [...lead.progress.values()].some((share) => share > 0);
  return {
    ok: true,
    value: {
      at: setOff ? lead.heads.map((head) => head.at) : [],
      size: settings.spotlightSize / 100,
      softness: settings.spotlightSoftness / 100,
    },
  };
}

/** The feature's model: its declaration, and what it uncovers at a moment. */
export const REVEAL_BACKGROUND: AddedRouteModel<Fields, NoSettings, NoSettings, Reveal> = {
  id: 'reveal-background',
  title: 'Reveal background',
  description: 'Hides the background image and shows it only where this route’s lead goes.',
  group: 'background',
  settings: group({ of: FIELDS, description: 'What this route’s lead uncovers of the background image.' }),
  evaluate,
  // It follows the lead, whose walk the core counts already, and rests with it: it adds no time of its own (P3).
  end: () => null,
};
