// FEAT-03 (FEAT-08.1): which way the lead faces at a moment, the heading the plan's P2 has the core give. Ported from
// v3's RenderingService.js (getHeadDirection :701, with MotionVisibilityService.js's AOV_DIRECTION :315) by CORE-04 in
// the lead's own model, and moved here unchanged on the owner's word (24 Dec 2026), so that the lead's head and the
// background reveal's angle of view, which may not read each other, face one way by one working-out. One case has
// changed since, on his word of 25 Dec 2026 (R10): which way round it turns where it doubles straight back (`blend`).
import { imageToCanvas, type ImageBounds } from '../geometry/transform';
import type { ImagePoint } from '../geometry/units';
import type { leadAt, Timeline } from './timeline';

type Moment = ReturnType<typeof leadAt>;
type LeadHead = Moment['heads'][number];
type Walked = Timeline['lines'][number];

/** v3's thresholds, as shares of the whole walk (D139's one path): approaching a stop, and leaving one. */
const APPROACH = 0.02;
const DEPARTURE = 0.04;
/** Just past a stop, v3 still counts the head as arriving there (getHeadDirection :785). */
const ARRIVING = 0.001;
/** v3's look-back along the samples for the head's own direction (getRawPathDir :763). */
const LOOK_BACK = 3;

/** A direction as two points, from and to: the drawing measures its angle on the canvas, where v3 measured it. */
type Course = readonly [ImagePoint, ImagePoint];

/** Which way a head points: along `course`, turned toward `toward` by `weight`, 0 to 1 (v3's blend leaving a stop). */
export interface Heading {
  readonly course: Course;
  readonly toward: Course | null;
  readonly weight: number;
}

const along = (course: Course): Heading => ({ course, toward: null, weight: 0 });

/** The head's own direction (v3's getRawPathDir): from a few samples back to where it is, or the line's first step. */
function ownCourse(samples: readonly ImagePoint[], progress: number, at: ImagePoint): Course {
  const index = Math.floor(progress * (samples.length - 1));
  const first = samples[0] ?? at;
  if (index <= 0) return [first, samples[1] ?? at];
  return [samples[Math.max(0, index - LOOK_BACK)] ?? first, at];
}

/** The stop a head last passed whose window still holds, how far back it is and the line that arrived at it. */
interface Behind {
  readonly distance: number;
  readonly arrived: Walked | undefined;
}

/**
 * v3 tries every stop's window in route order and the earliest that holds wins (getHeadDirection :783–808): so of
 * the stops behind a head within the departure window, the one furthest back decides, though a nearer stop was
 * passed since (two stops closer together than the window). Walks back from the line's first stop along the lines
 * that arrived, summing their shares of the walk, while the window still holds. Null when no stop behind is in it.
 */
function behind(timeline: Timeline, line: Walked, since: number, shareOf: (line: Walked) => number): Behind | null {
  if (since > DEPARTURE) return null;
  const arrivingAt = (pointId: string) => timeline.lines.find((each) => each.to === pointId);
  const walked = new Set([line.lineId]);
  let found: Behind = { distance: since, arrived: arrivingAt(line.from) };
  for (let back = found.arrived; back !== undefined && !walked.has(back.lineId); back = found.arrived) {
    const distance = found.distance + shareOf(back);
    if (distance > DEPARTURE) break;
    walked.add(back.lineId);
    found = { distance, arrived: arrivingAt(back.from) };
  }
  return found;
}

/** The length of the whole walk, in image widths: what a heading's thresholds are shares of. */
export function walkWidths(timeline: Timeline): number {
  return timeline.lines.reduce((sum, each) => sum + (timeline.shapes.get(each.lineId)?.lengthWidths ?? 0), 0);
}

/**
 * Which way a head points (v3's getHeadDirection). At rest at a stop, paused, waiting at a join or at the end, along
 * the straight way from the stop it came from; at the start, toward the first stop out. Moving, as the line goes,
 * except just after a stop, where it turns from the way it arrived to the line's own, and just before one, where it
 * points along the straight way to it. Thresholds are shares of the whole walk, converted to the line's own progress;
 * `total` is its length (`walkWidths`).
 */
export function headingOf(timeline: Timeline, head: LeadHead, moment: Moment, total: number): Heading {
  const place = (pointId: string) => timeline.places.get(pointId) ?? head.at;
  const chord = (line: Walked): Course => [place(line.from), place(line.to)];
  const shareOf = (each: Walked) => (total > 0 ? (timeline.shapes.get(each.lineId)?.lengthWidths ?? 0) / total : 0);
  const line = timeline.lines.find((each) => each.lineId === head.lineId);
  if (line === undefined) {
    const out = timeline.lines.find((each) => each.from === timeline.start);
    return along(out === undefined ? [head.at, head.at] : chord(out));
  }
  if (head.pointId !== null) return along(chord(line));
  const progress = moment.progress.get(line.lineId) ?? 0;
  const own = ownCourse(timeline.shapes.get(line.lineId)?.samples ?? [], progress, head.at);
  const share = shareOf(line);
  const passed = behind(timeline, line, progress * share, shareOf);
  if (passed !== null) {
    const { distance, arrived } = passed;
    // v3 does not turn the head leaving the route's first stop: there is no way it arrived by (:791).
    if (arrived === undefined) return along(own);
    if (distance <= ARRIVING) return along(chord(arrived));
    return { course: own, toward: chord(arrived), weight: 1 - distance / DEPARTURE };
  }
  return (1 - progress) * share <= APPROACH ? along(chord(line)) : along(own);
}

/** An angle in (−π, π]. */
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** A course's angle on the canvas, where v3 measured it, so a picture wider than tall turns a diagonal flatter. */
function angleOf(bounds: ImageBounds, [from, to]: Course): number {
  const [a, b] = [imageToCanvas(bounds, from), imageToCanvas(bounds, to)];
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/**
 * How near to half a circle a turn counts as one, in radians: far above what rounding leaves between two courses over
 * the same ground (about 1e-13), far below a turn anyone could see.
 */
const HALF_TURN = 1e-6;

/**
 * From one angle toward another the short way round, by a weight from 0 to 1, as v3's blendAngles
 * (RenderingService.js:752) does by another sum. Where the lead doubles straight back both ways round are as short,
 * and rounding alone picked one, afresh each frame, so the head and the reveal's view flickered from side to side.
 * On the owner's word (R10, 25 Dec 2026) a half turn is always measured clockwise on the canvas, as an exact one
 * already was: so a head leaving such a stop always swings round to its left.
 */
function blend(from: number, to: number, weight: number): number {
  const turn = wrap(wrap(to) - wrap(from));
  return wrap(wrap(from) + (turn < HALF_TURN - Math.PI ? turn + 2 * Math.PI : turn) * weight);
}

/**
 * A heading as an angle on the canvas where the picture lies, in radians clockwise from the right: along its course,
 * turned toward its other by its weight. The lead's head and the reveal's view are both drawn by it.
 */
export function headingAngle({ course, toward, weight }: Heading, bounds: ImageBounds): number {
  const angle = angleOf(bounds, course);
  return toward === null ? angle : blend(angle, angleOf(bounds, toward), weight);
}
