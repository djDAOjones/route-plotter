// FEAT-04 stage 1: how busy a crowd's release is through its window, from v3's busynessEnvelope.js (:97–158). The
// author's handles say how dense the release is, not how many dots: the count stays exact. Putting handles in order and
// checking a saved file's belong with the settings' declaration and the curve's control, in later stages.
import { item } from '../../../core/geometry/item';

/** How busy the release is from one moment of its window on, 0 (quiet) to 1. */
export interface Handle {
  /** Where in the window, 0 to 1; each handle's is later than the one before, the first at 0 and the last at 1. */
  readonly time: number;
  readonly value: number;
  /** Whether it changes gradually to the next handle's value, or holds its own until there. */
  readonly transition: 'gradual' | 'step';
}

interface Span {
  readonly start: number;
  readonly lasts: number;
  readonly from: number;
  readonly to: number;
  /** The area under this span, and under all before it: the share of the dots released by its start. */
  readonly area: number;
  readonly areaBefore: number;
}

/** The handles' spans that release any dot, with their areas, worked out once for all the dots. */
export interface Busyness {
  readonly spans: readonly Span[];
  readonly area: number;
}

/** The handles made ready for `releasedAt`. */
export function busynessOf(handles: readonly Handle[]): Busyness {
  const spans: Span[] = [];
  let area = 0;
  for (let i = 0; i + 1 < handles.length; i += 1) {
    const [handle, next] = [item(handles, i), item(handles, i + 1)];
    const to = handle.transition === 'step' ? handle.value : next.value;
    const lasts = next.time - handle.time;
    const own = (lasts * (handle.value + to)) / 2;
    if (own > 0) spans.push({ start: handle.time, lasts, from: handle.value, to, area: own, areaBefore: area });
    area += own;
  }
  return { spans, area };
}

const clamped = (share: number) => Math.max(0, Math.min(1, share));

/**
 * The moment of the window, 0 to 1, by which `share` of the dots are out. Handles that release nothing at all leave the
 * release even, so a crowd never vanishes through its curve.
 */
export function releasedAt({ spans, area }: Busyness, share: number): number {
  const target = clamped(share) * area;
  const span = spans.find((each) => target <= each.areaBefore + each.area) ?? spans.at(-1);
  if (span === undefined) return clamped(share);
  const own = Math.max(0, target - span.areaBefore);
  const change = span.to - span.from;
  // The area grows with the square of the time where the busyness changes, and with the time where it does not.
  const along =
    Math.abs(change) < 1e-12
      ? own / span.area
      : (Math.sqrt(Math.max(0, span.from ** 2 + (2 * change * own) / span.lasts)) - span.from) / change;
  return span.start + clamped(along) * span.lasts;
}
