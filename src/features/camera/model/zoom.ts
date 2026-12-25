// FEAT-06 stage 2: the zoom at a moment, along the main head's path. Ported from v3's CameraService: steps by
// doublings, Gradual and Quick (v3/src/services/CameraService.js:279–289, 339–382), and its limit of one doubling each
// half second (:411–438). v3 kept that limit by its last frame and the wall clock, so one instant had many zooms
// (DEF-07); here it is worked out in the scene's time, each move beginning where the one before it had got to.
import { cubicInOut, cubicOut } from '../../../core/geometry/easing';
import { lastBegun, type HeadPath } from './headPath';

/** What a stop asks of the zoom: how close, or null for the camera's own, and how the camera gets there. */
export interface StopZoom {
  readonly zoom: number | null;
  readonly transition: 'gradual' | 'quick';
}

/** How long a doubling or a halving takes at the camera's fastest (v3's ZOOM_RATE_LIMIT_PERIOD_MS). */
const DOUBLING_MS = 500;

/** How long a quick move takes, or its leg if that is shorter (v3's IMMEDIATE_DURATION_MS). */
const QUICK_MS = 500;

/** The least a zoom may fall short on arriving to count as late, in doublings: v3's own, too little to see. */
const LATE_BY = 0.01;

/** The way from leaving one stop to leaving the next. Zooms are kept in doublings (log2), so in and out feel alike. */
interface Move {
  readonly pointId: string;
  readonly zoom: number;
  readonly leavesMs: number;
  /** How long the leg to its stop takes, and how long the change asked for does: the leg, or a quick part of it. */
  readonly legMs: number;
  readonly easeMs: number;
  readonly quick: boolean;
  /** The zoom asked for at each end, and the one the camera had truly reached on leaving. */
  readonly from: number;
  readonly to: number;
  readonly had: number;
}

export interface ZoomPlan {
  readonly first: number;
  readonly moves: readonly Move[];
}

/**
 * How far in the camera is, in doublings, `ms` after a move begins: what is asked for, chased no faster than the pace.
 * Turned so that what is asked for never falls, the chase has two parts. While the camera is above what is asked, it
 * comes down at the pace until the two meet. From then on it is never above it, and is the least of what is asked now
 * and what the pace allows from each moment before: of those, only the meeting and the moment a gradual curve first
 * outruns the pace can be least.
 */
function reached({ from, to, had, easeMs, quick }: Move, ms: number): number {
  const turn = to < from ? -1 : 1;
  const change = Math.abs(to - from);
  const ease = quick ? cubicOut : cubicInOut;
  const asked = (after: number) => (after >= easeMs ? turn * to : turn * from + change * ease(after / easeMs));
  const paced = (by: number, since: number) => by + (ms - since) / DOUBLING_MS;
  const start = turn * had;
  let met = 0;
  if (start > asked(0)) {
    if (start - ms / DOUBLING_MS > asked(ms)) return turn * (start - ms / DOUBLING_MS);
    let after = ms;
    for (let halving = 0; halving < 50; halving += 1) {
      const middle = (met + after) / 2;
      if (start - middle / DOUBLING_MS > asked(middle)) met = middle;
      else after = middle;
    }
  }
  const least = Math.min(paced(Math.min(start, asked(met)), met), asked(ms));
  if (quick || change === 0) return turn * least;
  // cubicInOut climbs at 12t² of the change over the whole, in its first half.
  const outrun = Math.min(Math.max(easeMs * Math.sqrt(easeMs / (12 * change * DOUBLING_MS)), met), ms);
  return turn * Math.min(least, paced(asked(outrun), outrun));
}

/**
 * The zooms along a main head's path. `stopOf` gives what a point asks, or null for a bend, which asks nothing and is
 * passed over; a stop that sets no zoom, and a start that is a bend, take the camera's `own` (FEAT-06.A4).
 */
export function zoomPlan(path: HeadPath, own: number, stopOf: (pointId: string) => StopZoom | null): ZoomPlan {
  const first = stopOf(path.startId)?.zoom ?? own;
  const moves: Move[] = [];
  let leavesMs = path.legs[0]?.departMs ?? 0;
  let from = Math.log2(first);
  let had = from;
  path.legs.forEach(({ arriveMs, toId }, i) => {
    const stop = stopOf(toId);
    if (stop === null) return;
    const zoom = stop.zoom ?? own;
    const legMs = arriveMs - leavesMs;
    const quick = stop.transition === 'quick';
    const easeMs = quick ? Math.min(QUICK_MS, legMs) : legMs;
    const move = { pointId: toId, zoom, leavesMs, legMs, easeMs, quick, from, to: Math.log2(zoom), had };
    moves.push(move);
    const next = path.legs[i + 1];
    if (next === undefined) return;
    had = reached(move, next.departMs - leavesMs);
    from = move.to;
    leavesMs = next.departMs;
  });
  return { first, moves };
}

/** How close the camera looks at a moment. A zoom that is reached is given as it was set, never nearly. */
export function zoomAt({ first, moves }: ZoomPlan, timeMs: number): number {
  const move = lastBegun(moves, timeMs, ({ leavesMs }) => leavesMs);
  if (move === null) return first;
  const doublings = reached(move, timeMs - move.leavesMs);
  return doublings === move.to ? move.zoom : 2 ** doublings;
}

/** How long after arriving at its stop a move reaches its zoom, if the camera were to wait there; 0 when in time. */
const lateBy = (move: Move): number => Math.abs(move.to - reached(move, move.legMs)) * DOUBLING_MS;

/** The stops whose zoom the camera cannot reach by the time the lead arrives, for the screen to say (DEF-69). */
export function lateZooms({ moves }: ZoomPlan): { pointId: string; zoom: number; lateMs: number }[] {
  return moves
    .map((move) => ({ pointId: move.pointId, zoom: move.zoom, lateMs: lateBy(move) }))
    .filter(({ lateMs }) => lateMs > LATE_BY * DOUBLING_MS);
}

/** When the last zoom has been reached, on arriving or after it; 0 where there is nowhere to go. */
export function zoomSettledMs({ moves }: ZoomPlan): number {
  const last = moves.at(-1);
  return last === undefined ? 0 : last.leavesMs + last.legMs + lateBy(last);
}
