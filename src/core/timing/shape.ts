// CORE-02: a route's shape, line by line (the plan's §6). A run is a chain of walked lines whose inner points, stops
// or bends, each have one walked line in and one out; it is one Catmull-Rom curve through its stops and bends, as v3's
// PathCalculator draws its route. The lead's start, forks, joins and each branch's end begin or end a run, and a line
// the lead does not walk is a run of its own, in its saved direction. The route's runs share one sample budget
// (INTAKE.12); each plain line's samples and every line's length come from its run, in image widths (A22). CORE-13
// stage 2 (D294): each line's shape, its own or the route's, is then laid across its piece of the curve
// (src/core/geometry/lineShape.ts), so the lead and its timing follow the line as drawn, as v3 baked its shapes into its
// path (PathCalculator.js:49). CORE-13.5 (D316): a shaped line takes its own samples of its piece, outside the budget.
import { LINE_SETTINGS } from '../config/settings';
import { item } from '../geometry/item';
import { shapeLine, shapeSeed, type ShapeLook } from '../geometry/lineShape';
import { calculatePath, pointAt, SAMPLE_BUDGET, SAMPLE_SPACING } from '../geometry/path';
import { widthsBetween, type ImagePoint } from '../geometry/units';
import type { Route } from '../model/scene';
import type { Walk } from './walk';

export interface LineShape {
  /**
   * The line's samples at image fractions, from the end the lead enters it by (or its `from`, if not walked). The first
   * and last are its two authored points exactly, so a line ends where the next begins and the lead never steps off a
   * stop while it pauses there; between them, the run's curve, with the line's shape laid across it.
   */
  readonly samples: readonly ImagePoint[];
  /**
   * Its length in image widths: its share of its run's samples times the run's length, as v3 times a leg
   * (v3/src/services/PathCalculator.js:392–404). Samples are dense at corners, so a corner lengthens the line's time
   * and the lead moves through its run at an even rate of samples, slowing at corners without a jump at a stop. A wavy
   * or randomised line's is that times its shaped samples' length over its plain ones' (`ShapedLine.stretch`), so the
   * lead takes longer over the longer line it walks.
   */
  readonly lengthWidths: number;
}

interface Run {
  readonly points: string[];
  readonly lines: string[];
}

type WalkedLine = Walk['walked'][number];

/** The walk's runs in walk order, then each line the walk leaves out as a run of its own. */
function runsOf(walk: Walk, lines: Route['lines']): Run[] {
  const outs = new Map<string, WalkedLine[]>();
  const ins = new Map<string, number>();
  for (const line of walk.walked) {
    const ways = outs.get(line.from);
    if (ways) ways.push(line);
    else outs.set(line.from, [line]);
    ins.set(line.to, (ins.get(line.to) ?? 0) + 1);
  }
  const onlyWayOn = (point: string): WalkedLine | null => {
    const ways = outs.get(point) ?? [];
    return ins.get(point) === 1 && ways.length === 1 ? item(ways, 0) : null;
  };
  const runs: Run[] = [];
  for (const first of walk.walked) {
    if (onlyWayOn(first.from)) continue;
    const run: Run = { points: [first.from, first.to], lines: [first.lineId] };
    for (let next = onlyWayOn(first.to); next; next = onlyWayOn(next.to)) {
      run.points.push(next.to);
      run.lines.push(next.lineId);
    }
    runs.push(run);
  }
  const left = new Set(walk.leftOut);
  for (const line of lines) if (left.has(line.id)) runs.push({ points: [line.from, line.to], lines: [line.id] });
  return runs;
}

/**
 * The most sample intervals a shaped line takes: a line two image widths long at the run's spacing. More would add
 * nothing a frame shows; the cap is the line's own, so it never depends on another line (D316).
 */
export const OWN_SAMPLES = 1_000;

/**
 * A shaped line's own samples (CORE-13.5, D316), from the run's `k`th point to the next: its piece of the run's curve,
 * which a Catmull-Rom piece draws from its two ends and the point on each side of them alone (`createPath`), sampled
 * apart from the run at a density its own straight length asks for, then respaced by index, so corners stay dense, to
 * one interval per `SAMPLE_SPACING` of its own
 * length, at least one and at most `OWN_SAMPLES`. Its two ends are the authored points exactly. Nothing else of the
 * route is read: the run's other points, how many lines the route holds and the shared budget leave it unchanged.
 */
export function ownSamples(ends: readonly ImagePoint[], k: number, aspect: number): ImagePoint[] {
  const first = Math.max(0, k - 1);
  const near = ends.slice(first, Math.min(ends.length, k + 3));
  const [start, end] = [item(ends, k), item(ends, k + 1)];
  const tall = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  // The curve is drawn at a density its own straight length asks for, so a short line costs few samples; its own, so
  // it reads nothing beyond these four points. A first build is slower than before: 255 to 263 ms against about 100 at
  // 10,000 wavy stops, measured on the Mac Pro, the cost D316 accepts.
  const asked = Math.min(OWN_SAMPLES, Math.ceil(widthsBetween(start, end, tall) / SAMPLE_SPACING));
  const path = calculatePath(near, aspect, Math.max(near.length, 3 * (asked + 2)));
  const [from, to] = [item(path.knots, k - first), item(path.knots, k - first + 1)];
  const piece = [start, ...path.points.slice(from + 1, to), end];
  let length = 0;
  for (let i = 1; i < piece.length; i += 1) length += widthsBetween(item(piece, i - 1), item(piece, i), tall);
  const count = Math.min(OWN_SAMPLES, Math.max(1, Math.ceil(length / SAMPLE_SPACING)));
  const samples = [start];
  for (let i = 1; i < count; i += 1) samples.push(pointAt(piece, i / count) ?? start);
  samples.push(end);
  return samples;
}

/** A shaped line as it was drawn, and every value its drawing read, in order. */
interface Drawn {
  readonly reads: readonly unknown[];
  readonly samples: readonly ImagePoint[];
  readonly stretch: number;
}

/**
 * Each shaped line as last drawn (CORE-13.5's memo, D316), by its saved line: a frozen line, as the editor's store holds
 * every line (src/editor/store/own.ts), and keeps the same object while another stop moves. A line is drawn afresh
 * unless every value its drawing reads is the same (`Object.is`, in the same order): the aspect, the way it is walked,
 * its id, its look, and its four stops' places (its two ends, whose places also seed it, and the stop on each side of
 * them, `undefined` where there is none), the only points `ownSamples` reads. So a drag of one stop draws afresh only
 * the lines whose four stops hold it, and a kept line is the one a fresh drawing would give: no clock or random is
 * read, and its samples are frozen, so no reader can change them. A WeakMap, so a line no longer held is let go.
 * It keeps any frozen line it draws, also one in a route the core keeps no timeline for (a route not frozen through)
 * or one drawn by a direct `composeTimeline` call: this is the memo's own rule, not the timeline keeper's. It holds
 * nothing longer than the line it is keyed on and compares what it reads by value, so such an entry is still the
 * drawing a fresh one would give.
 */
const drawnLines = new WeakMap<object, Drawn>();

/** The route's own shape, wave size and frequency; a route given without them (as some timing tests are) is plain. */
type RouteLook = Partial<ShapeLook>;

/**
 * Each line's samples and length. A run of `n` lines may hold `budget × n / lines` samples, never fewer than its
 * points: its curve is sampled within that share less `n − 1`, room for a line whose slice of the curve is a single
 * sample yet which keeps both its authored ends. So the route's plain (run) samples never pass `budget` while it has
 * at most half as many lines, as every route the model allows has (LIMITS.lines is 20,000 against SAMPLE_BUDGET's 50,000). A point the route
 * does not hold is a fault in the caller, so it throws: a scene that has passed its open check never has one. Each
 * line's shape is its own where it holds one, else the route's; shaped lines' own samples are outside `budget`
 * (D316); the wave size and frequency are the route's (D294).
 * The shape is laid from the line's saved `from` end, whichever way the lead walks it, so it is the same line either
 * way, and seeded from the line's id and its two ends' positions alone. A shaped line's samples are its own
 * (`ownSamples`, CORE-13.5, D316), so how many waves it has room for, and its wobble, change only with its own look or
 * a move of the stops its piece of the curve is drawn from; its length is its run's share times its own stretch.
 */
export function routeShape(
  route: Pick<Route, 'points' | 'lines'> & { readonly settings?: { readonly line?: RouteLook } },
  walk: Walk,
  aspect: number,
  budget = SAMPLE_BUDGET,
): ReadonlyMap<string, LineShape> {
  const places = new Map(route.points.map((point) => [point.id, { x: point.x, y: point.y }]));
  const placeOf = (id: string): ImagePoint => {
    const place = places.get(id);
    if (!place) throw new RangeError(`The route has no point ${id}`);
    return place;
  };
  const routeLook = route.settings?.line;
  const amplitude = routeLook?.amplitude ?? LINE_SETTINGS.amplitude.default;
  const frequency = routeLook?.frequency ?? LINE_SETTINGS.frequency.default;
  const saved = new Map(route.lines.map((line) => [line.id, line]));
  const shapes = new Map<string, LineShape>();
  for (const run of runsOf(walk, route.lines)) {
    const n = run.lines.length;
    const share = Math.max(n + 1, Math.floor((budget * n) / route.lines.length));
    const ends = run.points.map(placeOf);
    const path = calculatePath(ends, aspect, Math.max(n + 1, share - n + 1));
    const last = path.points.length - 1;
    run.lines.forEach((lineId, k) => {
      const [from, to] = [item(path.knots, k), item(path.knots, k + 1)];
      const lengthWidths = last > 0 ? ((to - from) / last) * path.length : 0;
      const line = saved.get(lineId);
      const shape = line?.shape ?? routeLook?.shape ?? 'line';
      if (!line || shape === 'line') {
        // A plain line's samples are its share of the run's; a shaped line's are its own, so it copies none of them.
        const samples = [item(ends, k), ...path.points.slice(from + 1, to), item(ends, k + 1)];
        shapes.set(lineId, { samples, lengthWidths });
        return;
      }
      const forward = item(run.points, k) === line.from;
      const [before, start, end, after] = [ends[k - 1], item(ends, k), item(ends, k + 1), ends[k + 2]];
      const reads = [aspect, forward, line.id, shape, amplitude, frequency, before?.x, before?.y, start.x, start.y];
      reads.push(end.x, end.y, after?.x, after?.y);
      const was = drawnLines.get(line);
      if (was !== undefined && was.reads.length === reads.length && was.reads.every((read, i) => Object.is(read, reads[i]))) {
        shapes.set(lineId, { samples: was.samples, lengthWidths: lengthWidths * was.stretch });
        return;
      }
      const seed = shapeSeed(line.id, placeOf(line.from), placeOf(line.to));
      const look = { shape, amplitude, frequency };
      const own = ownSamples(ends, k, aspect);
      const drawn = shapeLine(forward ? own : [...own].reverse(), aspect, look, seed);
      const shaped = forward ? drawn.samples : [...drawn.samples].reverse();
      if (Object.isFrozen(line)) {
        for (const sample of shaped) Object.freeze(sample);
        drawnLines.set(line, { reads, samples: Object.freeze(shaped), stretch: drawn.stretch });
      }
      shapes.set(lineId, { samples: shaped, lengthWidths: lengthWidths * drawn.stretch });
    });
  }
  return shapes;
}
