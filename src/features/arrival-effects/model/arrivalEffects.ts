// FEAT-10 stage 1: arrival effects, a feature an author adds to a route (the plan's §7): a ripple or a glow round a
// stop's marker, from the moment the lead arrives there. Ported from v3's beacons (v3/src/services/BeaconRenderer.js).
//
// Every time comes from the route's own timeline, which holds every stop the lead reaches, on any branch, as soon as a
// project opens; so an effect needs no schedule of its own, as v3's did, and nothing is left from an earlier frame
// (DEF-56, DEF-57). An effect here never changes the lead's times: v3's ripple also held the lead at its stop, and
// whether v4's does is the owner's question.
import type { AddedRouteBasis, AddedRouteInput, AddedRouteModel, NoSettings } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { group } from '../../../core/schema/field';
import { keeper } from '../../../core/timing/timeline';
import { SETTINGS, STOP_SETTINGS } from './settings';
import { glowAt, GLOW_MS, rippleAt, rippleMs } from './shapes';

type Basis = AddedRouteBasis<typeof SETTINGS, typeof STOP_SETTINGS, NoSettings>;
type Input = AddedRouteInput<typeof SETTINGS, typeof STOP_SETTINGS, NoSettings>;

/** What both effects share as drawn: where the stop stands, and its marker's colour. Lengths are reference pixels. */
interface Shown {
  readonly at: ImagePoint;
  readonly colour: string;
  readonly radius: number;
  readonly opacity: number;
}

/** One effect as a frame draws it: a ripple's ring, or a glow about a marker `size` pixels in radius. */
export type ArrivalEffect =
  | (Shown & { readonly kind: 'ring'; readonly thickness: number })
  | (Shown & { readonly kind: 'glow'; readonly size: number });

/** What the arrival effects draw in a frame, in the order of the route's points. */
export interface ArrivalEffectsDrawing {
  readonly effects: readonly ArrivalEffect[];
}

/** One stop's effect with all that no moment changes: when it plays, and its look at a time since it began. */
interface Planned {
  readonly startMs: number;
  readonly endMs: number;
  readonly lookAt: (ms: number) => ArrivalEffect | null;
}

type Stop = Basis['route']['shape']['points'][number];

/**
 * A stop's marker, its size and colour, read as the markers read them (`lookOf`, src/features/markers/model/look.ts),
 * which no other feature may import: the stop's own where set, else the markers', whose colour may be the line's.
 */
function markerOf({ markers, line }: Basis['core'], stop: Stop): { readonly size: number; readonly colour: string } {
  const colour = markers.colourFrom === 'line' ? line.colour : markers.colour;
  return { size: stop.markerSize ?? markers.size, colour: stop.markerColour ?? colour };
}

function plannedAt({ settings, core, own, route }: Basis, stop: Stop): Planned | null {
  const startMs = route.timeline.points.get(stop.id)?.arriveMs;
  const set = own.point(stop.id);
  const effect = set.effect ?? settings.effect;
  if (stop.kind !== 'stop' || startMs === undefined || effect === 'none') return null;
  const { size, colour } = markerOf(core, stop);
  const shared = { at: { x: stop.x, y: stop.y }, colour };
  if (effect === 'glow') {
    const lookAt = (ms: number): ArrivalEffect | null => {
      const glow = glowAt(ms);
      return glow && { kind: 'glow', ...shared, size, radius: size * (1 + glow.reach), opacity: glow.opacity };
    };
    return { startMs, endMs: startMs + GLOW_MS, lookAt };
  }
  const thickness = set.rippleThickness ?? settings.rippleThickness;
  const percent = set.rippleSize ?? settings.rippleSize;
  const lookAt = (ms: number): ArrivalEffect | null => {
    const ring = rippleAt(ms, percent);
    return ring && { kind: 'ring', ...shared, thickness, radius: size * ring.radius, opacity: ring.opacity };
  };
  return { startMs, endMs: startMs + rippleMs(percent), lookAt };
}

/** Each stop's effect, set up once for a timeline and kept while all it was read from is the same (CORE-15). */
const kept = keeper<readonly Planned[]>();

function planOf(basis: Basis): readonly Planned[] {
  const { settings, core, route } = basis;
  // v3 drew no effect while markers were set never to show (v3/src/services/RenderingService.js:1390–1394).
  if (core.markers.appearance === 'never') return [];
  // What a stop sets itself is held on its point, so the points stand for `own` here too.
  const reads = [settings, core.markers, core.line, route.shape.points];
  return kept(route.timeline, reads, () =>
    route.shape.points.flatMap((stop) => plannedAt(basis, stop) ?? []));
}

/**
 * The feature: its settings, when its last effect has settled, and each effect playing at a moment. For a viewer who
 * asks for less motion each is drawn settled, and a settled ripple or glow is gone; the end stays the same, so the
 * scene is as long for every viewer.
 */
export const ARRIVAL_EFFECTS: AddedRouteModel<
  typeof SETTINGS, typeof STOP_SETTINGS, NoSettings, ArrivalEffectsDrawing
> = {
  id: 'arrivalEffects',
  title: 'Arrival effects',
  description: 'A ripple or a glow round a stop’s marker as the lead arrives.',
  group: 'at stops',
  settings: group({ of: SETTINGS, description: 'The arrival effect each stop has unless it sets its own.' }),
  pointSettings: group({ of: STOP_SETTINGS, description: 'The stop’s own arrival effect; empty, the route’s.' }),
  evaluate(input: Input) {
    if (input.lessMotion) return { ok: true, value: { effects: [] } };
    const effects = planOf(input).flatMap(({ startMs, endMs, lookAt }) =>
      input.timeMs >= startMs && input.timeMs < endMs ? lookAt(input.timeMs - startMs) ?? [] : []);
    return { ok: true, value: { effects } };
  },
  end(basis: Basis) {
    const plan = planOf(basis);
    if (plan.length === 0) return null;
    return { endsAtMs: plan.reduce((latest, { endMs }) => Math.max(latest, endMs), 0) };
  },
};
