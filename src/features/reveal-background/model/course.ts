// FEAT-03, stage 2: what the reveal keeps of a route's walk, so that what its lead has uncovered can stay uncovered
// behind it. v3 drew a disc at every sample of its one path, each frame (MotionVisibilityService.js:741-764); a v4
// route may hold 50,000 samples and several branches, so the walk is marked once, at even steps, and each frame takes
// the marks the lead has passed. How lit a mark still is follows v3's trail (:1439-1450), by the share of the walk
// done since the lead passed it: on a route with no branch that is v3's own measure, and where branches move together
// their lengths count together. Nothing here reads a clock: a mark and its weight are functions of the timeline and
// the moment alone, so a frame jumped to is the frame played to.
import { item } from '../../../core/geometry/item';
import type { ImagePoint } from '../../../core/geometry/units';
import type { Timeline } from '../../../core/timing/timeline';

/** v3's trail at which nothing fades (constants.js:289-291): the default, and what an older project looks like. */
export const WHOLE_TRAIL = 100;

/** The most marks a walk is given: a route many pictures long is marked more sparsely, never more often. */
export const MOST_MARKS = 4096;

/**
 * How lit a place the lead has passed still is, from 0, gone, to 1 (v3's revealTrailAlpha). `behind` is the share of
 * the whole walk done since the lead passed it, `trail` the share that stays lit, in percent: the fade is even along
 * it, a place the lead has not passed is whole, and at `WHOLE_TRAIL` nothing fades. Never a throw: a share that is
 * not a number, or no trail at all, is gone.
 */
export function trailWeight(behind: number, trail: number): number {
  if (Number.isNaN(behind)) return 0;
  if (trail >= WHOLE_TRAIL) return 1;
  const share = trail / 100;
  if (!(share > 0)) return 0;
  if (behind <= 0) return 1;
  const weight = 1 - behind / share;
  return weight > 0 ? Math.min(weight, 1) : 0;
}

/** A place on the walk the lead passes: the reveal's shape is stamped there once it has. */
interface CourseMark {
  /** Its number along the whole walk, from 0: a drawing that needs fewer takes every so-manyth by it. */
  readonly n: number;
  readonly at: ImagePoint;
  /** How far along its line it is, as the lead's progress counts it: passed once the line's progress reaches it. */
  readonly share: number;
  /** The share of the whole walk done at the moment the lead passes it. */
  readonly walked: number;
}

/** One walked line's marks, in the order the lead passes them. */
interface CourseLine {
  readonly lineId: string;
  /** The line the lead arrived by where this one starts, as an index into the course's lines; null at the start. */
  readonly follows: number | null;
  readonly marks: readonly CourseMark[];
}

/** A route's walk as the reveal keeps it: its lines in walk order, each with its marks. */
export interface Course {
  readonly lines: readonly CourseLine[];
  /** The distance from one mark to the next along the walk, in image widths. */
  readonly spacing: number;
  /** The share of the whole walk done at a moment of the content, 0 to 1; it rests while the lead does. */
  readonly walkedAt: (ms: number) => number;
}

interface Timed {
  readonly departMs: number;
  readonly arriveMs: number;
  readonly length: number;
}

/**
 * The share of the walk done at each moment: the walked lines' lengths behind the lead over their whole length, as the
 * core measures a line (`lengthWidths`). One sweep through the lines' starts and ends in time order: between two of
 * them the share grows at the moving lines' summed rate, and a line that takes no time is walked at its moment.
 */
function walkedShare(timeline: Timeline): (ms: number) => number {
  const lines: Timed[] = timeline.lines
    .map(({ lineId, departMs, arriveMs }) => ({
      departMs,
      arriveMs,
      length: timeline.shapes.get(lineId)?.lengthWidths ?? 0,
    }))
    .filter(({ length }) => length > 0);
  const total = lines.reduce((sum, { length }) => sum + length, 0);
  if (!(total > 0)) return () => 0;
  const times = [...new Set(lines.flatMap(({ departMs, arriveMs }) => [departMs, arriveMs]))].sort((a, b) => a - b);
  const starting = [...lines].sort((a, b) => a.departMs - b.departMs);
  const ending = [...lines].sort((a, b) => a.arriveMs - b.arriveMs);
  const steps: { readonly ms: number; readonly before: number; readonly after: number }[] = [];
  let [walked, rate, s, e, last] = [0, 0, 0, 0, item(times, 0)];
  for (const ms of times) {
    walked += rate * (ms - last);
    last = ms;
    const before = walked;
    for (; e < ending.length && item(ending, e).arriveMs === ms; e += 1) {
      const { departMs, length } = item(ending, e);
      if (ms > departMs) rate -= length / (ms - departMs);
      else walked += length;
    }
    // The sums above leave the last digit adrift: once every line is walked, the whole walk is.
    if (e === ending.length) walked = total;
    for (; s < starting.length && item(starting, s).departMs === ms; s += 1) {
      const { arriveMs, length } = item(starting, s);
      if (arriveMs > ms) rate += length / (arriveMs - ms);
    }
    steps.push({ ms, before: before / total, after: walked / total });
  }
  const within = (share: number) => Math.min(Math.max(share, 0), 1);
  return (ms) => {
    if (!(ms >= item(steps, 0).ms)) return 0;
    let [low, high] = [0, steps.length - 1];
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (item(steps, middle).ms <= ms) low = middle;
      else high = middle - 1;
    }
    const [from, to] = [item(steps, low), steps[low + 1]];
    if (to === undefined) return within(from.after);
    return within(from.after + ((to.before - from.after) * (ms - from.ms)) / (to.ms - from.ms));
  };
}

/** Each sample's distance along its line, in image widths: a step down the picture counts by its height. */
function distances(samples: readonly ImagePoint[], aspect: number): Float64Array {
  const along = new Float64Array(samples.length);
  for (let i = 1; i < samples.length; i += 1) {
    const [a, b] = [item(samples, i - 1), item(samples, i)];
    const step = Math.hypot(b.x - a.x, (b.y - a.y) * aspect);
    along[i] = item(along, i - 1) + (Number.isFinite(step) ? step : 0);
  }
  return along;
}

/**
 * A route's walk, marked at even steps along its lines in walk order, one line running on into the next, so a row of
 * lines shorter than a step is still marked. The step is the walk's length over `MOST_MARKS`, and never finer than a
 * picture's width over it. `aspect` is the picture's height over its width; one that is no size is read as 1.
 */
export function courseOf(timeline: Timeline, aspect: number): Course {
  const walkedAt = walkedShare(timeline);
  const tall = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const runs = timeline.lines.map((line) => {
    const samples = timeline.shapes.get(line.lineId)?.samples ?? [];
    const along = distances(samples, tall);
    return { line, samples, along, length: along[samples.length - 1] ?? 0 };
  });
  const total = runs.reduce((sum, { length }) => sum + length, 0);
  const spacing = Math.max(total, 1) / MOST_MARKS;
  const arrivedBy = new Map<string, number>();
  const lines: CourseLine[] = [];
  let [n, before] = [0, 0];
  runs.forEach(({ line, samples, along, length }, index) => {
    const marks: CourseMark[] = [];
    const last = samples.length - 1;
    for (let j = 0; last > 0 && length > 0 && n * spacing < before + length; n += 1) {
      const target = Math.max(0, n * spacing - before);
      while (j < last - 1 && item(along, j + 1) < target) j += 1;
      const span = item(along, j + 1) - item(along, j);
      const part = span > 0 ? Math.min(Math.max((target - item(along, j)) / span, 0), 1) : 0;
      const [a, b] = [item(samples, j), item(samples, j + 1)];
      const share = (j + part) / last;
      const ms = line.departMs + share * (line.arriveMs - line.departMs);
      marks.push({ n, at: { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part }, share, walked: walkedAt(ms) });
    }
    before += length;
    lines.push({ lineId: line.lineId, follows: arrivedBy.get(line.from) ?? null, marks });
    if (!arrivedBy.has(line.to)) arrivedBy.set(line.to, index);
  });
  return { lines, spacing, walkedAt };
}
