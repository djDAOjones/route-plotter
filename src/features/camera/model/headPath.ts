// FEAT-06 stage 1: the way the lead's main head goes, as one list of lines read once for each timeline. The core's
// `leadAt` answers for every head and every line, so it visits the whole route at each call; the camera asks where one
// head is many times a frame, which at 10,000 stops cost more than the rest of the frame (FEAT-06.1).
import { item } from '../../../core/geometry/item';
import { pointAt } from '../../../core/geometry/path';
import type { ImagePoint } from '../../../core/geometry/units';
import { keeper, type Timeline } from '../../../core/timing/timeline';

interface Leg {
  readonly departMs: number;
  /** The head's own arrival; at a join, the point's `arriveMs` is the last way's in, and may be later. */
  readonly arriveMs: number;
  readonly samples: readonly ImagePoint[];
  readonly to: ImagePoint;
}

/** Where the main head goes, whole: what the camera asks many times a frame, so it is read once and kept. */
export interface HeadPath {
  readonly start: ImagePoint;
  /** The lines it moves along, in order; none where the route has nowhere to go. */
  readonly legs: readonly Leg[];
}

const kept = keeper<HeadPath | null>();

/**
 * The main head's path, or null for a route with no lead. The main head is the one first in walk order, and the walk
 * goes as deep as it can before it turns back (src/core/timing/walk.ts), so that head stays on the walk's first
 * unbroken run of lines: each beginning where the last ended.
 */
export function headPath(timeline: Timeline): HeadPath | null {
  return kept(timeline, [], () => {
    const start = timeline.start === null ? undefined : timeline.places.get(timeline.start);
    if (start === undefined) return null;
    const legs: Leg[] = [];
    let at = timeline.start;
    for (const { lineId, from, to, departMs, arriveMs } of timeline.lines) {
      const samples = timeline.shapes.get(lineId)?.samples;
      const place = timeline.places.get(to);
      if (from !== at || samples === undefined || place === undefined) break;
      legs.push({ departMs, arriveMs, samples, to: place });
      at = to;
    }
    return { start, legs };
  });
}

/** Where the main head is at a moment, as `leadAt` has it: at rest between its lines, at the start for no number. */
export function placeOn({ start, legs }: HeadPath, timeMs: number): ImagePoint {
  // The last line it has entered, by halving: no line departs before the one it follows.
  let entered = 0;
  let after = legs.length;
  while (entered < after) {
    const middle = (entered + after) >> 1;
    if (item(legs, middle).departMs < timeMs) entered = middle + 1;
    else after = middle;
  }
  if (entered === 0) return start;
  const { departMs, arriveMs, samples, to } = item(legs, entered - 1);
  return timeMs >= arriveMs ? to : (pointAt(samples, (timeMs - departMs) / (arriveMs - departMs)) ?? to);
}
