// FEAT-03, stage 1: Reveal background, a feature an author adds to a route: the picture is hidden and shows only where
// the route's lead is, through a spotlight round it or an angle of view ahead of it. Ported from v3's Spotlight and
// Angle of view modes (v3/src/services/RenderingService.js:950 and :850) and their settings
// (v3/src/config/constants.js:273). It is worked out afresh from the lead at each moment, so a frame jumped to is the
// frame played to. Differences from v3, each meant:
// - there is one at every head, as the lead is drawn at every one, where v3 followed the first branch alone;
// - it starts when the lead sets off, as the lead's own head does; how it grows then (v3's one-second intro) is
//   stage 2's. So a route with nowhere to walk uncovers nothing, where v3 drew the picture whole.
import type { AddedRouteInput, AddedRouteModel, Evaluation, NoSettings } from '../../../core/feature/contract';
import type { Size } from '../../../core/geometry/transform';
import type { ImagePoint } from '../../../core/geometry/units';
import { choice, group, number } from '../../../core/schema/field';
import { headingOf, walkWidths, type Heading } from '../../../core/timing/heading';

/** Its saved settings, over v3's ranges (constants.js:276–316). A softness of 0 is v3's default, so it can be set. */
const FIELDS = {
  shape: choice({
    description: 'What the lead uncovers: a spotlight round it, or an angle of view ahead of it.',
    choices: ['spotlight', 'angle of view'],
    default: 'spotlight',
  }),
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
  viewAngle: number({
    description: 'How wide the angle of view is.',
    min: 1,
    max: 180,
    default: 60,
    unit: 'degrees',
  }),
  viewDistance: number({
    description: 'How far the angle of view reaches from the lead, as a share of the frame’s diagonal.',
    min: 1,
    max: 100,
    default: 25,
    unit: 'percent',
  }),
  viewDropOff: number({
    description: 'How much of the angle of view fades towards its far end: 0 is a hard edge, 100 fades from the lead.',
    min: 0,
    max: 100,
    default: 50,
    unit: 'percent',
  }),
};

type Fields = typeof FIELDS;

/** What a route's reveal uncovers at a moment: one shape, at each of the lead's heads. */
export interface Reveal {
  /** Each head's place on the picture and the way its view looks, null for a spotlight; none till the lead sets off. */
  readonly heads: readonly { readonly at: ImagePoint; readonly heading: Heading | null }[];
  /** What of the frame its size is a share of: v3 measured a spotlight and a view differently. */
  readonly across: 'mean side' | 'diagonal';
  /** Its radius, as a fraction of that. */
  readonly size: number;
  /** How much of its radius fades, from the edge in, 0 to 1. */
  readonly softness: number;
  /** How far it opens to each side of its heading, in radians; a spotlight opens all round. */
  readonly halfAngle: number;
}

/** The narrowest edge, in canvas pixels: a gradient between two equal circles paints nothing (v3's BUG-02). */
const HARD_EDGE = 0.5;

/**
 * A reveal's two circles on a frame of this size, in canvas pixels: whole inside `inner`, gone at `outer`; null where
 * the frame leaves nothing to draw. The size is the frame's and not the picture's, as v3's was, so zooming the
 * background leaves the reveal as it is, while the camera's view, which the frame is drawn under, enlarges both.
 */
export function revealRadii(
  { across, size, softness }: Pick<Reveal, 'across' | 'size' | 'softness'>,
  { width, height }: Size,
): { readonly inner: number; readonly outer: number } | null {
  if (!(width > 0 && height > 0)) return null;
  const outer = (across === 'diagonal' ? Math.hypot(width, height) : (width + height) / 2) * size;
  if (!Number.isFinite(outer) || outer <= 0) return null;
  return { inner: Math.max(0, Math.min(outer - outer * softness, outer - HARD_EDGE)), outer };
}

/** Reads the lead from its times, not from the lead module: a hidden lead still uncovers (the document reveal). */
function evaluate({ settings, route, lead }: AddedRouteInput<Fields, NoSettings, NoSettings>): Evaluation<Reveal> {
  const { timeline } = route;
  const setOff = [...lead.progress.values()].some((share) => share > 0);
  const heads = setOff ? lead.heads : [];
  if (settings.shape === 'spotlight') {
    return {
      ok: true,
      value: {
        heads: heads.map(({ at }) => ({ at, heading: null })),
        across: 'mean side',
        size: settings.spotlightSize / 100,
        softness: settings.spotlightSoftness / 100,
        halfAngle: Math.PI,
      },
    };
  }
  const total = walkWidths(timeline);
  return {
    ok: true,
    value: {
      heads: heads.map((head) => ({ at: head.at, heading: headingOf(timeline, head, lead, total) })),
      across: 'diagonal',
      size: settings.viewDistance / 100,
      softness: settings.viewDropOff / 100,
      halfAngle: (settings.viewAngle / 2) * (Math.PI / 180),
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
