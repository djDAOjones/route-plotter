// FEAT-10 stage 1: arrival effects, a feature an author adds to a route (the plan's §7): a ripple or a glow round a
// stop's marker, from the moment the lead arrives there. Ported from v3's beacons (v3/src/services/BeaconRenderer.js).
//
// Every time comes from the route's own timeline, which holds every stop the lead reaches, on any branch, as soon as a
// project opens; so an effect needs no schedule of its own, as v3's did, and nothing is left from an earlier frame
// (DEF-56, DEF-57). One effect changes the lead's times: a ripple may hold it at its stop until the last ring has gone
// (the owner, 24 Dec 2026, Q6). That is worked out from the settings alone (`rippleWaits`), before there is a timeline.
import type { AddedRouteBasis, AddedRouteInput, AddedRouteModel, NoSettings } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { group, type Values } from '../../../core/schema/field';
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

/** What plays at a stop: each of its own settings where set, else the route's; nothing at a bend. */
function chosenAt({ settings, own }: Pick<Basis, 'settings' | 'own'>, stop: Stop): Values<typeof SETTINGS> {
  const set = own.point(stop.id);
  return {
    effect: stop.kind === 'stop' ? set.effect ?? settings.effect : 'none',
    rippleThickness: set.rippleThickness ?? settings.rippleThickness,
    rippleSize: set.rippleSize ?? settings.rippleSize,
    rippleWait: set.rippleWait ?? settings.rippleWait,
  };
}

// v3 drew no effect while markers were set never to show (v3/src/services/RenderingService.js:1390–1394). It still held
// the lead for the ripple nobody saw (v3/src/core/PlayerCore.js:233); here one that is not drawn holds nothing
// (FEAT-10.A5).
const playsNone = (core: Basis['core']): boolean => core.markers.appearance === 'never';

/** What a wait is worked out from: everything the feature is given of a route but its timeline, which waits for it. */
type BeforeTiming = Pick<Basis, 'settings' | 'core' | 'own'> & { readonly shape: Basis['route']['shape'] };

/**
 * How long the lead is to pause at each stop its ripple holds it at, by point id: until the last ring has gone. A stop
 * whose own pause is as long or longer is left out, so whoever puts these in place of the pauses cuts none short; and
 * so is the stop the lead starts at, where no pause is taken (`pass`, src/core/timing/timeline.ts; FEAT-10.A4). It is
 * told no viewer's wish for less motion, so the lead keeps the same times for everyone.
 */
export function rippleWaits({ settings, core, own, shape }: BeforeTiming): ReadonlyMap<string, number> {
  if (playsNone(core)) return new Map();
  return new Map(shape.points.flatMap((stop) => {
    const { effect, rippleSize, rippleWait } = chosenAt({ settings, own }, stop);
    const lastsMs = rippleMs(rippleSize);
    const holds = effect === 'ripple' && rippleWait && stop.id !== shape.leadStart;
    return holds && lastsMs > stop.pauseMs ? [[stop.id, lastsMs] as const] : [];
  }));
}

function plannedAt(basis: Basis, stop: Stop): Planned | null {
  const { core, route } = basis;
  const startMs = route.timeline.points.get(stop.id)?.arriveMs;
  const { effect, rippleThickness, rippleSize } = chosenAt(basis, stop);
  if (startMs === undefined || effect === 'none') return null;
  const { size, colour } = markerOf(core, stop);
  const shared = { at: { x: stop.x, y: stop.y }, colour };
  if (effect === 'glow') {
    const lookAt = (ms: number): ArrivalEffect | null => {
      const glow = glowAt(ms);
      return glow && { kind: 'glow', ...shared, size, radius: size * (1 + glow.reach), opacity: glow.opacity };
    };
    return { startMs, endMs: startMs + GLOW_MS, lookAt };
  }
  const look = { kind: 'ring', ...shared, thickness: rippleThickness } as const;
  const lookAt = (ms: number): ArrivalEffect | null => {
    const ring = rippleAt(ms, rippleSize);
    return ring && { ...look, radius: size * ring.radius, opacity: ring.opacity };
  };
  return { startMs, endMs: startMs + rippleMs(rippleSize), lookAt };
}

/** Each stop's effect, set up once for a timeline and kept while all it was read from is the same (CORE-15). */
const kept = keeper<readonly Planned[]>();

function planOf(basis: Basis): readonly Planned[] {
  const { settings, core, route } = basis;
  if (playsNone(core)) return [];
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
  id: 'arrival-effects',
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
