// FEAT-04 stage 2: a crowd's legs laid on the picture, so a place along a leg is a place on the map. The lines' samples
// and lengths are the lead's own (src/core/timing/shape.ts), so a dot follows a line exactly as it is drawn and slows
// at its corners as the lead does. Everything is measured once for all the dots; reading a place makes no object, as a
// frame reads one for every dot.
import { item } from '../../../core/geometry/item';
import type { ImagePoint } from '../../../core/geometry/units';
import type { Timeline } from '../../../core/timing/timeline';
import type { Legs } from './legs';

/** One of a network's ways as drawn: its line's samples, and whether they run the way it goes. */
interface Drawn {
  readonly samples: readonly ImagePoint[];
  readonly forward: boolean;
}

/** A crowd's legs laid on the picture and measured, once for all its dots, so a frame only looks places up. */
export interface Course {
  readonly map: Legs;
  /** The picture's height over its width, by which a distance down the picture is a distance across it. */
  readonly aspect: number;
  readonly places: ReadonlyMap<string, ImagePoint>;
  readonly drawn: readonly Drawn[];
  /** Each leg's length, in image widths. */
  readonly widths: Float64Array;
  /** For each leg, how far along it each of its ways ends. */
  readonly ends: readonly Float64Array[];
  /** For a leg that comes round to itself with nothing to choose, once round in image widths; -1 for any other. */
  readonly rings: Float64Array;
  /** For the same legs, where on its ring each is, by which a place round it is found without going leg by leg. */
  readonly round: ReadonlyMap<number, OnRing>;
  /**
   * For each leg, the last one before the next fork, end or ring, itself where that is next (-1 for a leg on a ring),
   * and how far it is from this one's beginning to that one's end. So a dot steps from fork to fork, however many lines
   * join its way between.
   */
  readonly lasts: Int32Array;
  readonly toGo: Float64Array;
}

/** A leg's place on a ring with no way off it. */
interface OnRing {
  /** The ring's legs in order from any one, how far from there each ends, and how far this one begins. */
  readonly legs: readonly number[];
  readonly ends: Float64Array;
  readonly from: number;
}

/** What the course reads of the route's timeline: its lines as drawn, which way the lead walks each, and its points. */
type Lines = Pick<Timeline, 'shapes' | 'places' | 'walk'>;

/** `rings` and `round` of a course. Each leg is gone over once. */
function ringsOf(map: Legs, widths: Float64Array): Pick<Course, 'rings' | 'round'> {
  const { legs } = map;
  const rings = new Float64Array(legs.length).fill(-1);
  const round = new Map<number, OnRing>();
  const seenFrom = new Int32Array(legs.length).fill(-1);
  for (let from = 0; from < legs.length; from += 1) {
    let leg = from;
    while (leg >= 0 && item(seenFrom, leg) < 0) {
      seenFrom[leg] = from;
      leg = item(map.follows, leg);
    }
    if (leg < 0 || item(seenFrom, leg) !== from) continue;
    const ring = [leg];
    for (let on = item(map.follows, leg); on !== leg; on = item(map.follows, on)) ring.push(on);
    let sum = 0;
    const ends = Float64Array.from(ring, (each) => (sum += item(widths, each)));
    ring.forEach((each, i) => {
      rings[each] = sum;
      round.set(each, { legs: ring, ends, from: i > 0 ? item(ends, i - 1) : 0 });
    });
  }
  return { rings, round };
}

/** `lasts` and `toGo` of a course. Each leg is gone over once, from the far end of its run back. */
function runsOf(map: Legs, widths: Float64Array, rings: Float64Array): Pick<Course, 'lasts' | 'toGo'> {
  const lasts = new Int32Array(widths.length).fill(-1);
  const toGo = new Float64Array(widths.length);
  for (let from = 0; from < widths.length; from += 1) {
    const run: number[] = [];
    let leg = from;
    while (leg >= 0 && item(lasts, leg) < 0 && item(rings, leg) < 0) {
      run.push(leg);
      leg = item(map.follows, leg);
    }
    const known = leg >= 0 && item(rings, leg) < 0;
    const last = known ? item(lasts, leg) : (run.at(-1) ?? -1);
    let far = known ? item(toGo, leg) : 0;
    for (const each of run.reverse()) {
      far += item(widths, each);
      lasts[each] = last;
      toGo[each] = far;
    }
  }
  return { lasts, toGo };
}

/** The network's legs measured on the route as it is drawn. */
export function courseOf(map: Legs, lines: Lines, aspect: number): Course {
  // A line's samples run from the end the lead enters it by; one the lead does not walk, from its saved start.
  const entered = new Map(lines.walk.walked.map((line) => [line.lineId, line.from]));
  const shapeOf = (lineId: string) => {
    const shape = lines.shapes.get(lineId);
    if (shape === undefined) throw new RangeError(`Line ${lineId} has no shape`);
    return shape;
  };
  const { ways } = map.network;
  const drawn = ways.map(({ lineId, from, saved }): Drawn => {
    const enteredFrom = entered.get(lineId);
    return { samples: shapeOf(lineId).samples, forward: enteredFrom === undefined ? saved : enteredFrom === from };
  });
  const ends = map.legs.map((leg) => {
    let sum = 0;
    return Float64Array.from(leg.ways, (way) => (sum += shapeOf(item(ways, way).lineId).lengthWidths));
  });
  const widths = Float64Array.from(ends, (each) => each.at(-1) ?? 0);
  const { rings, round } = ringsOf(map, widths);
  return { map, aspect, places: lines.places, drawn, widths, ends, rings, round, ...runsOf(map, widths, rings) };
}

/** Where a dot is put: written over for each dot, so a frame makes no object for one. */
export interface Place {
  x: number;
  y: number;
}

/** One coordinate at `progress` (0 to 1) along a line's samples, read by index as the lead's place is (`pointAt`). */
function along(samples: readonly ImagePoint[], progress: number, axis: 'x' | 'y'): number {
  const at = Math.min(Math.max(progress, 0), 1) * (samples.length - 1);
  const i = Math.min(Math.floor(at), samples.length - 2);
  const from = item(samples, i)[axis];
  return from + (item(samples, i + 1)[axis] - from) * (at - i);
}

/**
 * Nearer than this to the end of a line, in image widths, a dot is on the next. A swaying dot turns there, to the other
 * side of the way it goes, and a place is summed in more ways than one: so where the turn is must not hang on the last
 * bit of a sum. It is a ten-thousandth of a pixel on a picture 1,000 wide, and far more than any sum strays in a day.
 */
export const CLOSE = 1e-7;

/** The first of some lengths laid end to end whose end is still ahead at `into`, or the last; `ends` never go down. */
function firstTo(ends: Float64Array, into: number): number {
  let low = 0;
  let high = ends.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (item(ends, mid) - CLOSE > into) high = mid;
    else low = mid + 1;
  }
  return low;
}

/** How far each side of a dot its line's direction is read, as a share of the line (v3, SwarmEngine.js:1518). */
const EACH_SIDE = 0.01;

/**
 * Puts `place` at `into` image widths along a leg, then `aside` of them to the right of the way it goes. To the side is
 * measured on the picture as it looks, where v3 measured it on a square, so a dot swayed further across a wide picture
 * than down it.
 */
export function putOnLeg(course: Course, leg: number, into: number, aside: number, place: Place): void {
  const ends = item(course.ends, leg);
  const low = firstTo(ends, into);
  const { samples, forward } = item(course.drawn, item(item(course.map.legs, leg).ways, low));
  const start = low > 0 ? item(ends, low - 1) : 0;
  const widths = item(ends, low) - start;
  const gone = widths > 0 ? Math.min(Math.max((into - start) / widths, 0), 1) : 0;
  const progress = forward ? gone : 1 - gone;
  place.x = along(samples, progress, 'x');
  place.y = along(samples, progress, 'y');
  if (aside === 0) return;
  const way = forward ? 1 : -1;
  const ahead = progress + EACH_SIDE;
  const behind = progress - EACH_SIDE;
  const across = (along(samples, ahead, 'x') - along(samples, behind, 'x')) * way;
  const down = (along(samples, ahead, 'y') - along(samples, behind, 'y')) * way * course.aspect;
  const length = Math.hypot(across, down);
  if (length === 0) return;
  place.x -= (down / length) * aside;
  place.y += ((across / length) * aside) / course.aspect;
}

/** The same, `into` image widths round a ring from the beginning of one of its legs, less than once round. */
export function putOnRing(course: Course, leg: number, into: number, aside: number, place: Place): void {
  const ring = course.round.get(leg);
  if (ring === undefined) throw new RangeError(`Leg ${leg} is on no ring`);
  const { legs, ends, from } = ring;
  const whole = item(course.rings, leg);
  const past = from + into;
  const on = past > whole - CLOSE ? Math.max(0, past - whole) : past;
  const at = firstTo(ends, on);
  putOnLeg(course, item(legs, at), on - (at > 0 ? item(ends, at - 1) : 0), aside, place);
}

/** Puts `place` on a point of the route. */
export function putOnPoint({ places }: Course, id: string, place: Place): void {
  const point = places.get(id);
  if (point === undefined) throw new RangeError(`The route has no point ${id}`);
  place.x = point.x;
  place.y = point.y;
}
