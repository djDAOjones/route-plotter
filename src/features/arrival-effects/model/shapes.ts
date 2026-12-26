// FEAT-10: how a ripple and a glow look over their own time, in milliseconds since the lead arrived: pure functions of
// that time, ported from v3's beacons (v3/src/services/BeaconRenderer.js:51–92, :304–368, :408–461). Sizes are factors
// of the marker's own size. Null is "nothing to draw", before an effect, after it, and where v3 drew nothing.

/** v3's ripple: rings one after another, each lasting a second for this much size, so all spread at one speed. */
const RINGS = 4;
const PERCENT_PER_SECOND = 1000;

/** v3's glow: a second to bloom, two to fade, reaching eight marker sizes past the marker's edge. */
const BLOOM_MS = 1000;
const FADE_MS = 2000;
const REACH = 8;

/** v3 draws nothing at an opacity of a hundredth or less. */
const FAINTEST = 0.01;

const ringMs = (sizePercent: number): number => (sizePercent / PERCENT_PER_SECOND) * 1000;

/** How long a ripple of a size lasts, its last ring gone: what the scene waits for. */
export const rippleMs = (sizePercent: number): number => RINGS * ringMs(sizePercent);

/** How long a glow lasts. */
export const GLOW_MS = BLOOM_MS + FADE_MS;

/** v3's smooth step, which the rings fade by. */
const smoothly = (share: number): number => share * share * (3 - 2 * share);

/**
 * A ripple's one ring at a moment: each starts as the one before it goes, grows evenly, and fades over its second half.
 */
export function rippleAt(
  ms: number,
  sizePercent: number,
): { readonly radius: number; readonly opacity: number } | null {
  if (!(ms > 0 && ms < rippleMs(sizePercent))) return null;
  const share = (ms % ringMs(sizePercent)) / ringMs(sizePercent);
  const opacity = share <= 0.5 ? 1 : 1 - smoothly(share * 2 - 1);
  if (share === 0 || opacity <= FAINTEST) return null;
  return { radius: (share * sizePercent) / 100, opacity };
}

/** A glow at a moment: how far past the marker's edge it reaches, easing in, and how solid it is, fading evenly. */
export function glowAt(ms: number): { readonly reach: number; readonly opacity: number } | null {
  if (!(ms >= 0 && ms < GLOW_MS)) return null;
  if (ms <= BLOOM_MS) return { reach: REACH * (ms / BLOOM_MS) ** 2, opacity: 1 };
  const opacity = 1 - (ms - BLOOM_MS) / FADE_MS;
  return opacity > FAINTEST ? { reach: REACH, opacity } : null;
}
