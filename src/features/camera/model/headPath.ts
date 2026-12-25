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
  readonly toId: string;
}

export interface HeadPath {
  readonly startId: string;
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
    const startId = timeline.start;
    const start = startId === null ? undefined : timeline.places.get(startId);
    if (startId === null || start === undefined) return null;
    const legs: Leg[] = [];
    let at = startId;
    for (const { lineId, from, to, departMs, arriveMs } of timeline.lines) {
      const samples = timeline.shapes.get(lineId)?.samples;
      const place = timeline.places.get(to);
      if (from !== at || samples === undefined || place === undefined) break;
      legs.push({ departMs, arriveMs, samples, to: place, toId: to });
      at = to;
    }
    return { startId, start, legs };
  });
}

/** The last of a list in time order to have begun before a moment, found by halving; null before the first has. */
export function lastBegun<T>(list: readonly T[], timeMs: number, beginsAt: (each: T) => number): T | null {
  let begun = 0;
  let after = list.length;
  while (begun < after) {
    const middle = (begun + after) >> 1;
    if (beginsAt(item(list, middle)) < timeMs) begun = middle + 1;
    else after = middle;
  }
  return begun === 0 ? null : item(list, begun - 1);
}

/** Where the main head is at a moment, as `leadAt` has it: at rest between its lines, at the start for no number. */
export function placeOn({ start, legs }: HeadPath, timeMs: number): ImagePoint {
  const leg = lastBegun(legs, timeMs, ({ departMs }) => departMs);
  if (leg === null) return start;
  const { departMs, arriveMs, samples, to } = leg;
  return timeMs >= arriveMs ? to : (pointAt(samples, (timeMs - departMs) / (arriveMs - departMs)) ?? to);
}
