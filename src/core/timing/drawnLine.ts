// FEAT-09, moved from src/features/line/model/line.ts (CORE-04) with nothing in how it works changed: which part of
// each of a route's lines shows at a moment, and in what style. It is in the core because the line and the edge beneath
// it (src/features/line-glow) must agree on it exactly, and no feature may read another. Ported from v3's
// RenderingService.js (renderPath :1548, its continuous path :1706, applyLineStyle :2657) and
// MotionVisibilityService.js (getPathVisibleRange :115, the comet's tail :158–232). It samples no curve and times
// nothing: the shape is `timeline.shapes` (P1) and the progress is the lead's (P2, `lead.progress`). Each line shows
// from its own progress, or for the comet from the lead's progress at one earlier moment, so a trunk and a rejoined
// branch agree at every moment (CROWD-07.1), and no clock is read.
import type { LINE_SETTINGS } from '../config/settings';
import { item } from '../geometry/item';
import { pointAt } from '../geometry/path';
import type { ImagePoint } from '../geometry/units';
import { HIDDEN_LINE, type Route } from '../model/scene';
import type { Values } from '../schema/field';
import type { Part } from './sceneLength';
import { leadAt, type Timeline } from './timeline';

type Settings = Values<typeof LINE_SETTINGS>;
type Lead = ReturnType<typeof leadAt>;

/** What the working-out reads of a route: its lines, each with its own look, and the lead's timeline. */
interface DrawnRoute {
  readonly shape: { readonly lines: readonly (OwnLook & Pick<Route['lines'][number], 'id' | 'from' | 'to'>)[] };
  readonly timeline: Timeline;
}

/** One moment of a route: its line settings, the lead there and the content's time. */
interface DrawnMoment {
  readonly settings: Settings;
  readonly route: DrawnRoute;
  readonly lead: Lead;
  readonly timeMs: number;
}

/** A line's dash, as v3's line styles (RenderingService.js:2657–2671): the choices LINE_SETTINGS.dash declares. */
export type Dash = Settings['dash'];

/** A line's own look, as saved: each field empty (null) or the line's own value (CORE-13). */
type OwnLook = Pick<Route['lines'][number], 'colour' | 'width' | 'dash'>;

interface LineStyle {
  readonly colour: string;
  /** In reference pixels: the drawing scales it by the frame's render scale. */
  readonly width: number;
  readonly dash: Dash;
}

/** One stroke: a polyline at image fractions, drawn in one style. */
interface Stroke {
  readonly points: readonly ImagePoint[];
  readonly style: LineStyle;
}

/** What the line draws in a frame: its strokes, in the lead's walk order, then the lines the lead leaves out. */
export interface LineDrawing {
  readonly strokes: readonly Stroke[];
}

/** Which share of a line shows, from its progress and its id: [from, to], nothing when `to` is not past `from`. */
type Shown = (progress: number, lineId: string) => readonly [number, number];

/**
 * The share of a line that shows, from the line's progress alone (v3's getPathVisibleRange :127–140): the whole
 * line; from its start to the lead (revealed as the lead passes); from the lead to its end (hidden as it passes).
 */
const SHOWN: Record<'whole' | 'grows' | 'shrinks', Shown> = {
  whole: () => [0, 1],
  grows: (progress) => [0, progress],
  shrinks: (progress) => [progress, 1],
};

/** v3's cap on the comet: its trail is at most four fifths of the way walked, whatever its length (TST-03.1). */
const TRAIL_CAP = 0.8;
/** v3's time after the comet has closed on the lead's end, before the scene ends (v3/src/app/pathTiming.js:812). */
const TRAIL_HANDLE_MS = 500;

interface Walked {
  readonly lineId: string;
  readonly departMs: number;
  readonly arriveMs: number;
  /** In image widths, as the core measures it. */
  readonly length: number;
}

/**
 * The lead's walk read as v3's one path (D139): the share walked is the walked lines' length behind the lead over
 * their whole length, in walk order, so on a route with no branch it is v3's path progress.
 */
interface Course {
  readonly lines: readonly Walked[];
  readonly total: number;
  /** The share walked at every moment a walked line starts or ends, and at the lead's end, in order. */
  readonly marks: readonly { readonly ms: number; readonly share: number }[];
  /** How long the walked share grows for (v3's pathDuration, the walk without its rests). */
  readonly movingMs: number;
  /** Where the whole lead rests before its end, a stop's pause or the final wait (v3's pause markers). */
  readonly rests: readonly { readonly startMs: number; readonly endMs: number; readonly share: number }[];
}

/**
 * One sweep through the walked lines' starts and ends in time order (O(n log n)): between two marks the moving lines'
 * walked length grows at their summed rate, and the whole lead rests where no line moves. A line that takes no time
 * is walked at once at its moment, as the core's `leadAt` counts it.
 */
function courseOf(timeline: Timeline): Course | null {
  const lines = timeline.lines.map(({ lineId, departMs, arriveMs }) => ({
    lineId,
    departMs,
    arriveMs,
    length: timeline.shapes.get(lineId)?.lengthWidths ?? 0,
  }));
  const total = lines.reduce((sum, line) => sum + line.length, 0);
  if (!(total > 0)) return null;
  type Event = { readonly ms: number; readonly line: Walked; readonly starts: boolean };
  const events: Event[] = lines.flatMap((line): Event[] =>
    line.length > 0
      ? [
          { ms: line.departMs, line, starts: true },
          { ms: line.arriveMs, line, starts: false },
        ]
      : [],
  );
  events.sort((a, b) => a.ms - b.ms);
  const marks: { ms: number; share: number }[] = [];
  const rests: { startMs: number; endMs: number; share: number }[] = [];
  let [done, rate, offset, moving, movingMs, k] = [0, 0, 0, 0, 0, 0];
  const times = [...new Set([...events.map((event) => event.ms), timeline.endMs])].sort((a, b) => a - b);
  for (const ms of times) {
    const before = marks.at(-1);
    if (before !== undefined && moving > 0) movingMs += ms - before.ms;
    else if (before !== undefined && before.share > 0) {
      const last = rests.at(-1);
      if (last?.endMs === before.ms) last.endMs = ms;
      else rests.push({ startMs: before.ms, endMs: ms, share: before.share });
    }
    for (; k < events.length && item(events, k).ms === ms; k++) {
      const { line, starts } = item(events, k);
      const span = line.arriveMs - line.departMs;
      if (span > 0) {
        const sign = starts ? 1 : -1;
        rate += (sign * line.length) / span;
        offset += (sign * line.length * line.departMs) / span;
        moving += sign;
      }
      if (!starts) done += line.length;
    }
    marks.push({ ms, share: moving > 0 ? (done + rate * ms - offset) / total : done / total });
  }
  return { lines, total, marks, movingMs, rests };
}

/** v3's base tail (MotionVisibilityService.js:228–231): the trail behind the head, at most four fifths of it. */
const baseTail = (head: number, trail: number) => Math.max(0, head - Math.min(trail, TRAIL_CAP * head));

/**
 * The comet's tail as a share walked, from the moment alone (v3's _calculateTrailFadeStart with its timeline
 * context, :178–223): through a rest the tail closes on the lead over the trail's time (its length times the time
 * the lead moves), and holds there after it until the base tail catches it up; after the lead's end it closes again.
 */
function tailOf(course: Course, trail: number, head: number, ms: number, endMs: number): number {
  const fadeMs = trail * course.movingMs;
  if (!(fadeMs > 0)) return head;
  const closing = (from: number, to: number, elapsedMs: number) => from + (to - from) * Math.min(1, elapsedMs / fadeMs);
  let held = 0;
  for (const rest of course.rests) {
    if (ms < rest.startMs) break;
    const from = Math.max(held, baseTail(rest.share, trail));
    const tail = closing(from, rest.share, Math.min(rest.endMs, ms) - rest.startMs);
    if (ms < rest.endMs) return tail;
    held = tail;
  }
  const current = Math.max(held, baseTail(head, trail));
  return ms >= endMs ? closing(current, head, ms - endMs) : current;
}

/** The moment the lead had walked a share: the earliest, as nothing moves while the share stands still. */
function momentAt(course: Course, share: number): number {
  const { marks } = course;
  const k = marks.findIndex((mark) => mark.share >= share);
  if (k < 0) return item(marks, marks.length - 1).ms;
  if (k === 0) return item(marks, 0).ms;
  const [a, b] = [item(marks, k - 1), item(marks, k)];
  return a.ms + ((share - a.share) * (b.ms - a.ms)) / (b.share - a.share);
}

/**
 * The comet (v3's instantaneous appearance): each line from the lead's progress when it had walked the tail's share,
 * to its progress now, so on a route with no branch it is v3's range [tail, head], and on branches the lead's every
 * head trails back to one moment. v3 draws it at full strength: its fade from tail to head (RenderingService.js
 * :1648–1657) sits in `drawSegment`, which nothing calls (D138).
 */
function comet(trail: number, timeline: Timeline, lead: Lead, timeMs: number): Shown {
  const course = courseOf(timeline);
  if (course === null) return () => [0, 0];
  const ms = Number.isFinite(timeMs) ? timeMs : 0;
  const ahead = (sum: number, line: Walked) => sum + line.length * (lead.progress.get(line.lineId) ?? 0);
  const head = course.lines.reduce(ahead, 0) / course.total;
  const tail = tailOf(course, trail, head, ms, timeline.endMs);
  if (!(tail < head)) return () => [0, 0];
  const since = leadAt(timeline, momentAt(course, tail)).progress;
  return (progress, lineId) => [since.get(lineId) ?? 0, progress];
}

/** How long the comet adds after the lead's end (v3's tail time, pathTiming.js:809–818): its fade and a handle. */
export function trailEnd(settings: Settings, timeline: Timeline): Part | null {
  if (settings.appearance !== 'trail') return null;
  const course = courseOf(timeline);
  const fadeMs = course === null ? 0 : settings.trailLength * course.movingMs;
  return fadeMs > 0 ? { endsAtMs: timeline.endMs + fadeMs + TRAIL_HANDLE_MS } : null;
}

/**
 * The samples between two shares of a line, read by index as the lead's head is (`pointAt`), so a line revealed to
 * the lead ends exactly under its head. Fewer than two points when nothing shows.
 */
function between(samples: readonly ImagePoint[], from: number, to: number): ImagePoint[] {
  if (to <= from || samples.length < 2) return [];
  const last = samples.length - 1;
  const start = pointAt(samples, from);
  const end = pointAt(samples, to);
  if (start === null || end === null) return [];
  const inner = samples.slice(Math.floor(from * last) + 1, Math.ceil(to * last));
  return [start, ...inner, end];
}

const meets = (a: ImagePoint, b: ImagePoint | undefined) => b !== undefined && a.x === b.x && a.y === b.y;
const alike = (a: LineStyle, b: LineStyle) => a.colour === b.colour && a.width === b.width && a.dash === b.dash;

/** The route's style: its colour, its thickness as the width and its dash, each saved in LINE_SETTINGS (CORE-13). */
const routeStyleOf = ({ colour, thickness, dash }: Settings): LineStyle => ({ colour, width: thickness, dash });

/**
 * A line's style (D135, CORE-13): field by field, the line's own colour, width or dash where it holds one, the route's
 * where that field is empty (null), so a line with none set draws as the route does. A hidden line (HIDDEN_LINE,
 * CORE-13.8) is never stroked; its colour reads as the route's, so `none` is never a paint colour.
 */
const styleOf = (route: LineStyle, own: OwnLook | undefined): LineStyle => ({
  colour: own?.colour === HIDDEN_LINE ? route.colour : (own?.colour ?? route.colour),
  width: own?.width ?? route.width,
  dash: own?.dash ?? route.dash,
});

/**
 * One line's style as its layer draws it, from the route's saved settings and the line's own look: the same merge
 * `drawnLine` makes, for the editor's hovered stretch (src/features/line/draw/overlays.ts, CORE-13 brief 220), so the
 * two never differ.
 */
export const lineStyleOf = (settings: Settings, own: OwnLook | undefined): LineStyle =>
  styleOf(routeStyleOf(settings), own);

/**
 * D273 part 2 (iii), the owner's answer of 2026-11-27 ("Appear at either end"): under `grows`, a line the lead never
 * walks shows whole once the lead has arrived at either of its ends along a walked line, and stays whole; one with
 * neither end arrived at shows nothing. The lead start is never arrived at (no walked line ends there), so a loop's
 * closing line shows when the lead arrives at its far end. Every other appearance keeps its way (D282): such a line
 * shows as every line does before the lead reaches it.
 */
function leftOutProgress(
  { appearance }: Settings,
  { timeline, shape }: DrawnRoute,
  lead: Lead,
): (lineId: string) => number {
  const arrived = new Set<string>();
  if (appearance === 'grows') {
    for (const line of timeline.lines) if ((lead.progress.get(line.lineId) ?? 0) >= 1) arrived.add(line.to);
  }
  const ends = new Map(shape.lines.map((line) => [line.id, line]));
  return (lineId) => {
    const line = ends.get(lineId);
    return line !== undefined && (arrived.has(line.from) || arrived.has(line.to)) ? 1 : 0;
  };
}

/**
 * What of a route's lines shows at a moment, and in what style: its strokes, from the lead's progress, given the
 * route's line settings, its lines and timeline, the lead then and the content's time. It reads and changes nothing
 * else.
 */
export function drawnLine({ settings, route, lead, timeMs }: DrawnMoment): LineDrawing {
  const { appearance } = settings;
  if (appearance === 'hidden') return { strokes: [] };
  const { timeline } = route;
  const shown = appearance === 'trail' ? comet(settings.trailLength, timeline, lead, timeMs) : SHOWN[appearance];
  const routeStyle = routeStyleOf(settings);
  const looks = new Map(route.shape.lines.map((line) => [line.id, line]));
  const order = [...timeline.lines.map((line) => line.lineId), ...timeline.walk.leftOut];
  const leftOut = leftOutProgress(settings, route, lead);
  const strokes: { points: ImagePoint[]; style: LineStyle }[] = [];
  for (const lineId of order) {
    const shape = timeline.shapes.get(lineId);
    // A hidden line (v3's "None" colour, CORE-13.8) draws nothing in any appearance, its trail included.
    if (shape === undefined || looks.get(lineId)?.colour === HIDDEN_LINE) continue;
    // A line the lead never walks has no progress of its own: `leftOut` gives it one (D273 part 2).
    const [from, to] = shown(lead.progress.get(lineId) ?? leftOut(lineId), lineId);
    const points = between(shape.samples, from, to);
    if (points.length < 2) continue;
    const style = styleOf(routeStyle, looks.get(lineId));
    const previous = strokes.at(-1);
    // Pieces that touch, in one style, are one stroke, so a dash runs on through a bend as v3's did (:1704–1779); a
    // change of style starts a new stroke there.
    if (previous && alike(previous.style, style) && meets(item(points, 0), previous.points.at(-1))) {
      previous.points.push(...points.slice(1));
    } else strokes.push({ points, style });
  }
  return { strokes };
}
