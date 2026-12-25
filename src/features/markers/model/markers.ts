// CORE-04: the stops' markers, a route module (the plan's §7 and §8, P2): a marker where each stop stands, none for a
// bend, shown as the route's appearance says. Ported from v3's renderWaypoints (RenderingService.js:2265–2486). Its
// settings are the route's markers group, declared once in src/core/config/settings.ts, and it reads the route's line
// colour (stage 7, D302). It reads no clock; what no moment changes it sets up once for a timeline and keeps while the
// timeline, the shape and the settings are unchanged (CORE-15 stage 2, wish CORE-04.12).
import { LINE_SETTINGS, MARKER_SETTINGS } from '../../../core/config/settings';
import type { Evaluation, RouteFeatureModel, RouteInput } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { keeper, settingsRead } from '../../../core/timing/timeline';
import type { Values } from '../../../core/schema/field';
import { lookOf, type MarkerLook } from './look';
import { timingSetUp, type ScaleOf } from './timing';

/**
 * What the markers read: their own settings, and the route's line colour, for markers drawn in "the line's colour"
 * (stage 7, the owner's D302 answer), as the lead reads it for its head (D296). The line colour stays declared and
 * saved once, in LINE_SETTINGS; the markers only read it.
 */
const READS = { ...MARKER_SETTINGS, lineColour: LINE_SETTINGS.colour };

type Settings = Values<typeof READS>;
type Shape = RouteInput<Settings>['route']['shape'];

/** Two places on the picture, from and to: the drawing measures the course's angle on the canvas, as the head's does. */
export type Course = readonly [ImagePoint, ImagePoint];

/** One stop's marker in a frame: its look, where it stands, its size as a share of the look's (v3's waypointScale), its course. */
interface Marker {
  readonly pointId: string;
  /** The stop's own look, else the route's (D301, `lookOf`). */
  readonly look: MarkerLook;
  readonly at: ImagePoint;
  readonly scale: number;
  /** The way a picture turned under `auto` points, or null for a stop on no line. */
  readonly course: Course | null;
}

/**
 * What the markers draw in a frame: a marker for each stop, each in its own look, one at no size (scale 0) included.
 * The drawing passes that one over, not the evaluation, since an arrival effect may give it a size there (FEAT-10).
 */
export interface MarkersDrawing {
  readonly markers: readonly Marker[];
}

/**
 * Each stop's course, where v3's renderWaypoints (:2414–2427) took it from its list of waypoints: toward the point at
 * the other end of the stop's first line out, in the route's saved order of lines (on a straight route v3's next
 * waypoint, a bend counting); with no line out, on from the point its first line in comes from (v3's one before); on
 * no line, none. On a fork a stop points along its first line out. Once in the set-up, over the lines once.
 */
function coursesOf({ points, lines }: Shape): (point: Shape['points'][number]) => Course | null {
  const placeOf = new Map(points.map((point) => [point.id, { x: point.x, y: point.y }]));
  const out = new Map<string, ImagePoint>();
  const into = new Map<string, ImagePoint>();
  for (const line of lines) {
    const [from, to] = [placeOf.get(line.from), placeOf.get(line.to)];
    if (from === undefined || to === undefined) continue;
    if (!out.has(line.from)) out.set(line.from, to);
    if (!into.has(line.to)) into.set(line.to, from);
  }
  return ({ id, x, y }) => {
    const [next, before] = [out.get(id), into.get(id)];
    if (next !== undefined) return [{ x, y }, next];
    return before === undefined ? null : [before, { x, y }];
  };
}

/** What the markers set up once for a timeline, shape and settings: each stop's marker but its size, and the stops' timing. */
interface SetUp {
  readonly stops: readonly Omit<Marker, 'scale'>[];
  readonly timing: (t: number) => ScaleOf;
}

/**
 * The markers' set-up, O(points), kept while the route's timeline (the one the core keeps, `routeTimeline`), its points
 * and lines and every setting the markers read are the same: without it a frame redid it, about 27 ms of a 52 ms frame
 * at 10,000 stops (CORE-15's Notes, wish CORE-04.12). Only the moment's part is worked out each frame.
 */
const kept = keeper<SetUp>();

function setUpOf(settings: Settings, route: RouteInput<Settings>['route']): SetUp {
  const stops = route.shape.points.filter((point) => point.kind === 'stop');
  const courseOf = coursesOf(route.shape);
  return {
    stops: stops.map((point) => ({ pointId: point.id, look: lookOf(settings, point), at: { x: point.x, y: point.y }, course: courseOf(point) })),
    timing: timingSetUp(route.timeline, new Set(stops.map((point) => point.id))),
  };
}

/**
 * The module's evaluation, once a route a frame: the stops' markers now, each in its own look; none at all when the
 * settings say never.
 */
function evaluate({ settings, route, timeMs }: RouteInput<Settings>): Evaluation<MarkersDrawing> {
  const { appearance } = settings;
  if (appearance === 'never') return { ok: true, value: { markers: [] } };
  const reads = [route.shape.points, route.shape.lines, ...settingsRead(settings)];
  const { stops, timing } = kept(route.timeline, reads, () => setUpOf(settings, route));
  const scaleOf = timing(timeMs);
  const markers = stops
    .map(({ pointId, look, at, course }) => {
      const scale = appearance === 'always' ? 1 : scaleOf(pointId, appearance);
      return { pointId, look, at, scale, course };
    });
  return { ok: true, value: { markers } };
}

export const MARKERS: RouteFeatureModel<typeof READS, MarkersDrawing> = {
  id: 'markers',
  title: 'Markers',
  description: 'A mark where each stop stands, and when it shows.',
  group: 'core',
  settings: READS,
  select: (settings) => ({ ...settings.markers, lineColour: settings.line.colour }),
  evaluate,
  // A marker shows or hides with the lead's arrivals, which the core already counts in the content's end (P3).
  end: () => null,
};
