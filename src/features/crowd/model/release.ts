// FEAT-04 stage 1: when each dot of a crowd sets off, ported from v3's crowdArrival.js (dotOnsetFraction, :31) and
// routeAnchors.js (:102–150). One change, which ends four faults: every time is in milliseconds of the scene's content,
// on the one clock the lead's own times use, where v3 held shares of a duration. So a start set by the lead is the
// lead's very moment, whatever comes before it (DEF-12); a comet trail or a longer route moves no release (DEF-78);
// nothing here takes a canvas size, so no size can change it (DEF-79); and there is no end of the scene to cut the
// window short, so the length set is the length used (DEF-90).
import type { Timeline } from '../../../core/timing/timeline';
import { busynessOf, releasedAt, type Handle } from './busyness';
import { draw, RELEASE_CHANNEL } from './hash';

/** A moment of the lead's that a release may start at: reaching a point, going on from it, or the whole walk's end. */
export type LeadMoment = { readonly pointId: string; readonly at: 'arrival' | 'departure' } | { readonly at: 'end' };

/** What the author sets about a crowd's release. */
export interface Release {
  /** When it starts, in milliseconds of the content; also where a start set by the lead falls back to. */
  readonly startsAtMs: number;
  /** The moment of the lead's it starts at instead, or null. */
  readonly startsWith: LeadMoment | null;
  /** How long it lasts, from its start. */
  readonly lastsMs: number;
  /** How far each dot strays from an even spread: 0 even, 1 fully by its own draw. */
  readonly unevenness: number;
  /** Whether dots come earlier in the window (down to -1) or later (up to 1). */
  readonly bias: number;
  readonly busyness: readonly Handle[];
}

/** The lead's times, all a release reads of the route: never its look, its trail or how large it is drawn. */
type LeadTimes = Pick<Timeline, 'points' | 'endMs'>;

/**
 * When the release starts. A start set by a point the lead does not reach, or that has gone, falls back to the time the
 * author set, as v3's did, rather than letting every dot out at 0.
 */
export function releaseStartMs(release: Pick<Release, 'startsAtMs' | 'startsWith'>, lead: LeadTimes): number {
  const moment = release.startsWith;
  if (moment === null) return release.startsAtMs;
  if (moment.at === 'end') return lead.endMs;
  const times = lead.points.get(moment.pointId);
  if (times === undefined) return release.startsAtMs;
  return moment.at === 'arrival' ? times.arriveMs : times.departMs;
}

/** When each of `count` dots sets off, in milliseconds of the content, by its number. */
export function releaseTimes(release: Release, count: number, seed: number, lead: LeadTimes): Float64Array {
  const { bias, unevenness, lastsMs } = release;
  const startMs = releaseStartMs(release, lead);
  const busyness = busynessOf(release.busyness);
  const power = bias > 0 ? 1 / (1 + bias) : 1 - bias;
  return Float64Array.from({ length: count }, (_, dot) => {
    const slot = (dot + 0.5) / count;
    const spread = slot + (draw(seed, dot, RELEASE_CHANNEL) - slot) * unevenness;
    return startMs + releasedAt(busyness, spread ** power) * lastsMs;
  });
}
