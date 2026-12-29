// FEAT-02 stage 1: how solid a stop's area is at a moment, from when the lead arrives at the stop and leaves it alone.
// Ported from v3's _getVisibilityOpacity (v3/src/services/AreaHighlightRenderer.js:110–178), its curves unchanged: in
// by a cubic that ends at the arrival, out by a quadratic from when the lead leaves.
//
// Two things differ. A fade's length (FEAT-02.A3): v3 took a fade as a share of the lead's progress, so a faster line
// shortened it, a slower one drew it out, a pause inside it held the area half drawn, and a stop near the route's end
// never finished fading. Here a fade is an exact time of the content (the plan's A2a, "never a share of a duration"),
// and runs on through a pause. With no pause inside a fade and one speed throughout it is v3's.
//
// And the moment a fade out of 0 cuts at, where the lead stands (FEAT-02.A5): an area here is whole while the lead is
// at its stop, so the first stop's shows through Hold at start and then goes, and the last stop's, which the lead never
// leaves, stays to the end. v3 never showed the first, and took the last away once its pause was over. So too, rarely,
// the area before a last line of no length whose stop has no pause.
import { cubicOut, quadIn } from '../../../core/geometry/easing';
import type { Timeline } from '../../../core/timing/timeline';
import type { Values } from '../../../core/schema/field';
import type { AREA_SETTINGS } from './settings';

/** What an area's settings say of when it shows. */
export type Showing = Pick<Values<typeof AREA_SETTINGS>, 'appearance' | 'fadeInMs' | 'fadeOutMs'>;

/** The lead at a stop: when it arrives, and when it goes on, or null where its way ends and it never does. */
interface Visit {
  readonly arriveMs: number;
  readonly leavesMs: number | null;
}

/** The lead's visit to each point it reaches, by id, in one pass over the timeline's lines and one over its points. */
export function visitsOf({ lines, points }: Pick<Timeline, 'lines' | 'points'>): ReadonlyMap<string, Visit> {
  const left = new Set(lines.map((line) => line.from));
  return new Map(
    [...points].map(([id, { arriveMs, departMs }]) => [id, { arriveMs, leavesMs: left.has(id) ? departMs : null }]),
  );
}

function fadedIn({ fadeInMs }: Showing, visit: Visit | null, timeMs: number): number {
  if (visit === null) return 0;
  const toGoMs = visit.arriveMs - timeMs;
  if (toGoMs <= 0) return 1;
  return toGoMs >= fadeInMs ? 0 : cubicOut(1 - toGoMs / fadeInMs);
}

function notFadedOut({ fadeOutMs }: Showing, visit: Visit | null, timeMs: number): number {
  if (visit === null || visit.leavesMs === null) return 1;
  const pastMs = timeMs - visit.leavesMs;
  // Whole at the very moment of leaving, where the lead still stands: all of Hold at start, at the first stop (A5).
  if (pastMs <= 0) return 1;
  return pastMs >= fadeOutMs ? 0 : quadIn(1 - pastMs / fadeOutMs);
}

/**
 * How solid an area is at a moment of the content, from 0 to 1. `visit` is the lead's to its stop, or null for a stop
 * the lead never reaches, which is as one not yet reached, as for a marker (D136).
 */
export function opacityAt(showing: Showing, visit: Visit | null, timeMs: number): number {
  switch (showing.appearance) {
    case 'always':
      return 1;
    case 'never':
      return 0;
    case 'from arrival':
      return fadedIn(showing, visit, timeMs);
    case 'until arrival':
      return notFadedOut(showing, visit, timeMs);
    case 'at arrival':
      // The one is whole wherever the other is not: an arrival is never after a leaving.
      return fadedIn(showing, visit, timeMs) * notFadedOut(showing, visit, timeMs);
  }
}

/** When an area has faded out for good, or null for one that stays, or never shows, and so adds no time. */
export function goneAtMs({ appearance, fadeOutMs }: Showing, visit: Visit | null): number | null {
  const goes = appearance === 'until arrival' || appearance === 'at arrival';
  if (!goes || visit === null || visit.leavesMs === null) return null;
  return visit.leavesMs + fadeOutMs;
}
