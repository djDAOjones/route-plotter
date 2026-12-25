// FEAT-10: arrival effects, a feature an author adds to a route (the plan's §7): a ripple or a glow round a stop's
// marker, or a pop, a grow or a pulse of the marker's own size, from the moment the lead arrives there. Ported from
// v3's beacons (v3/src/services/BeaconRenderer.js). The last three draw nothing: the markers draw a marker, at the size
// given through the contract's one contact point (`markerScales`).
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
import { growOf, popOf, pulseOf, type Stay, type Swell } from './swells';

type Basis = AddedRouteBasis<typeof SETTINGS, typeof STOP_SETTINGS, NoSettings>;
type Input = AddedRouteInput<typeof SETTINGS, typeof STOP_SETTINGS, NoSettings>;

/** What a ripple and a glow share as drawn: the stop's place and its marker's colour. Lengths are reference pixels. */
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

/** What the arrival effects give in a frame: what they draw, in the order of the route's points, and marker sizes. */
export interface ArrivalEffectsDrawing {
  readonly effects: readonly ArrivalEffect[];
  /** How large a stop's marker is, a factor of its own size, by point id; a stop with no such effect is left out. */
  readonly scales: ReadonlyMap<string, number>;
}

/** One stop's effect with all that no moment changes: when it plays, and its look or size at a time since it began. */
interface Planned {
  readonly pointId: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly lookAt?: (ms: number) => ArrivalEffect | null;
  readonly swell?: Swell;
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
    pulseAmplitude: set.pulseAmplitude ?? settings.pulseAmplitude,
    pulseCycleMs: set.pulseCycleMs ?? settings.pulseCycleMs,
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

/** The appearances under which a marker hides once the lead has left (src/features/markers/model/timing.ts). */
const HIDES_AFTER: readonly Basis['core']['markers']['appearance'][] = ['until arrival', 'at arrival'];

/** A pop's, a grow's or a pulse's sizes, or null for any other effect and for a pulse that never changes. */
function swellOf({ effect, pulseAmplitude, pulseCycleMs }: Values<typeof SETTINGS>, stay: Stay) {
  if (effect === 'pop') return popOf(stay);
  if (effect === 'grow') return growOf(stay);
  if (effect !== 'pulse' || pulseAmplitude === 0) return null;
  return pulseOf({ amplitude: pulseAmplitude, cycleMs: pulseCycleMs }, stay);
}

/** A stop's effect; `goesOn` holds the points the lead goes on from, as a marker at an end of the walk never hides. */
function plannedAt(basis: Basis, goesOn: ReadonlySet<string>, stop: Stop): Planned | null {
  const { core, route } = basis;
  const time = route.timeline.points.get(stop.id);
  const chosen = chosenAt(basis, stop);
  if (time === undefined) return null;
  const startMs = time.arriveMs;
  const pointId = stop.id;
  const hides = HIDES_AFTER.includes(core.markers.appearance) && goesOn.has(pointId);
  const swell = swellOf(chosen, { pauseMs: time.departMs - startMs, hides });
  if (swell !== null) return { pointId, startMs, endMs: startMs + swell.endMs, swell };
  const { effect, rippleThickness, rippleSize } = chosen;
  const { size, colour } = markerOf(core, stop);
  const shared = { at: { x: stop.x, y: stop.y }, colour };
  if (effect === 'glow') {
    const lookAt = (ms: number): ArrivalEffect | null => {
      const glow = glowAt(ms);
      return glow && { kind: 'glow', ...shared, size, radius: size * (1 + glow.reach), opacity: glow.opacity };
    };
    return { pointId, startMs, endMs: startMs + GLOW_MS, lookAt };
  }
  if (effect !== 'ripple') return null;
  const look = { kind: 'ring', ...shared, thickness: rippleThickness } as const;
  const lookAt = (ms: number): ArrivalEffect | null => {
    const ring = rippleAt(ms, rippleSize);
    return ring && { ...look, radius: size * ring.radius, opacity: ring.opacity };
  };
  return { pointId, startMs, endMs: startMs + rippleMs(rippleSize), lookAt };
}

/** Each stop's effect, set up once for a timeline and kept while all it was read from is the same (CORE-15). */
const kept = keeper<readonly Planned[]>();

function planOf(basis: Basis): readonly Planned[] {
  const { settings, core, route } = basis;
  if (playsNone(core)) return [];
  // What a stop sets itself is held on its point, so the points stand for `own` here too.
  const reads = [settings, core.markers, core.line, route.shape.points];
  return kept(route.timeline, reads, () => {
    const goesOn = new Set(route.timeline.lines.map(({ from }) => from));
    return route.shape.points.flatMap((stop) => plannedAt(basis, goesOn, stop) ?? []);
  });
}

/** What one effect draws at a moment, if it is playing and draws. */
function lookNow({ startMs, endMs, lookAt }: Planned, timeMs: number): ArrivalEffect | null {
  return timeMs >= startMs && timeMs < endMs ? lookAt?.(timeMs - startMs) ?? null : null;
}

/**
 * The size one effect gives its marker at a moment, or null where it gives none: before it, and after it unless it is
 * left at nothing. That is given for good, since the marker's own shrink may still be showing.
 */
function scaleNow({ startMs, endMs, swell }: Planned, timeMs: number): number | null {
  if (swell === undefined || timeMs < startMs) return null;
  if (timeMs < endMs) return swell.scaleAt(timeMs - startMs);
  return swell.restsAt === 0 ? 0 : null;
}

/**
 * The feature: its settings, when its last effect has settled, and each effect playing at a moment. For a viewer who
 * asks for less motion each is settled: a ripple or a glow is gone, and every marker is the size its own appearance
 * says; the end stays the same, so the scene is as long for every viewer.
 */
export const ARRIVAL_EFFECTS: AddedRouteModel<
  typeof SETTINGS, typeof STOP_SETTINGS, NoSettings, ArrivalEffectsDrawing
> = {
  id: 'arrival-effects',
  title: 'Arrival effects',
  description: 'A ripple or a glow round a stop’s marker, or a pop, a grow or a pulse of it, as the lead arrives.',
  group: 'at stops',
  settings: group({ of: SETTINGS, description: 'The arrival effect each stop has unless it sets its own.' }),
  pointSettings: group({ of: STOP_SETTINGS, description: 'The stop’s own arrival effect; empty, the route’s.' }),
  evaluate(input: Input) {
    const plan = input.lessMotion ? [] : planOf(input);
    const effects = plan.flatMap((planned) => lookNow(planned, input.timeMs) ?? []);
    const scales = new Map(plan.flatMap((planned) => {
      const scale = scaleNow(planned, input.timeMs);
      return scale === null ? [] : [[planned.pointId, scale] as const];
    }));
    return { ok: true, value: { effects, scales } };
  },
  markerScales: ({ scales }) => scales,
  end(basis: Basis) {
    const plan = planOf(basis);
    if (plan.length === 0) return null;
    return { endsAtMs: plan.reduce((latest, { endMs }) => Math.max(latest, endMs), 0) };
  },
};
