// FEAT-04 stage 2: the walk. Where each dot of a crowd is at a moment, worked out from the moment alone, so playing,
// seeking and exporting show one thing. Ported from v3's SwarmEngine.js (:1039–1450), with these changes:
// - times are in milliseconds of the content and distances in image widths, on the picture as it looks;
// - a repeating dot's laps are the same, its sway included (A24, DEF-95: v3's sway ran on from lap to lap);
// - a dot's journey is walked leg by leg, not point by point, so a long route is not cut short (`legs.ts`);
// - a dot on a ring with no way off goes round it for ever, where v3 stopped it after 2,048 points, or had a repeating
//   dot's lap end there. Each round is then a lap, and sways alike.
// Each dot's first journey is measured when the crowd is made, once; later ones only when a moment asks for them, and
// each is kept. So is the leg each dot was last on, or playing a long loop would walk every dot from its start again in
// every frame. What is kept is what working it out afresh would give, to the bit, so it changes no frame.
import { LIMITS } from '../../../core/config/limits';
import { item } from '../../../core/geometry/item';
import type { Timeline } from '../../../core/timing/timeline';
import { CLOSE, putOnLeg, putOnPoint, putOnRing, type Course, type Place } from './course';
import { draw } from './hash';
import { ENDS, firstLeg, FORKS, legAfter, startFor } from './legs';
import { releaseTimes, type Release } from './release';

/** What a dot does when its journey ends: goes; stays there; sets off again by another way; or walks the same again. */
export type JourneyEnd = 'disappear' | 'collect' | 'respawn' | 'repeat';

/** What the author sets about how a crowd walks. */
export interface Walking {
  readonly count: number;
  readonly seed: number;
  /** In image widths a second. */
  readonly speed: number;
  /** How far each dot's own pace strays from `speed`: 0 none, 1 from almost still to twice as fast. */
  readonly paceVariation: number;
  /** How far dots sway to each side of their line, 0 to 1. */
  readonly sway: number;
  readonly journeyEnd: JourneyEnd;
}

/** v3's channels for a dot's own numbers (SwarmEngine.js:55–76), and three more for each journey after its first. */
const PACE_CHANNEL = -2;
const SWAY_START_CHANNEL = -3;
const SWAY_RATE_CHANNEL = -4;
const LATER_CHANNELS = -5;
/** v3's channels for a journey: its own three where it is the first, else three from its place after it. */
const channelOf = (first: number, journey: number) =>
  journey === 0 ? first : LATER_CHANNELS - (journey - 1) * 3 - (PACE_CHANNEL - first);

/** The slowest a dot's own pace can be, as a share of the crowd's speed (SwarmEngine.js:100). */
const SLOWEST = 0.05;
/** The furthest a dot sways, in image widths, and how many times it sways in one: 4 to 12 (SwarmEngine.js:93–97). */
const SWAY_WIDTHS = 0.02;
const SWAY_LEAST = 4;
const SWAY_SPAN = 8;

/**
 * After this many respawned journeys a dot's ways and paces come round again (v3's JOURNEY_PACE_CYCLE), so the whole
 * rounds before a moment are passed over at once, however late it is. Its sway never comes round.
 */
export const ROUND = 64;

/**
 * The most forks a dot passes on a journey (v3's MAX_HOPS, which counted every point). One that has found no end by
 * then has none: it stays where it is, or for a repeating dot that is its lap, as in v3 (SwarmEngine.js:1389). A dot
 * steps from fork to fork, whatever joins its way between (`lasts` in course.ts), so this bounds a crowd's first walk
 * on any route.
 */
const FORKS_MOST = 2048;

/** A crowd on its route: what is fixed until an edit, and what is kept from frame to frame for speed alone. */
export interface Crowd {
  readonly walking: Walking;
  readonly course: Course;
  /** When each dot sets off, in milliseconds of the content. */
  readonly releasedMs: Float64Array;
  /**
   * When the last dot's journey ends, of those that end; Infinity where none does, as in a crowd that repeats or
   * respawns. Dots that find no end are not waited for, as in v3 (`crowdFinishMs`, :364), so some may still be out.
   */
  readonly lastEndMs: number;
  /** How long each dot's journeys last, its first and one round after it; NaN until a moment asks for one. */
  readonly journeysMs: Float64Array;
  readonly lastOn: LastOn;
}

/** Where each dot was when last asked: a leg of one of its journeys, and all it takes to walk on from there. */
interface LastOn {
  /** The journey, as `alike` numbers it; -1 for a dot not asked about yet. */
  readonly journey: Int32Array;
  readonly leg: Int32Array;
  /** The first leg of the run it is on, up to the next fork, end or ring. */
  readonly run: Int32Array;
  /** The number of its next fork. */
  readonly fork: Int32Array;
  /** How far into the journey the run begins, in image widths. */
  readonly begins: Float64Array;
  /** How long a repeating dot's lap is where only `FORKS_MOST` ends it; NaN until a moment comes that far. */
  readonly lap: Float64Array;
}

/** The journey whose ways and pace a dot's journey has: itself up to the end of one round, then that round's again. */
const alike = (journey: number) => (journey === 0 ? 0 : ((journey - 1) % ROUND) + 1);

/**
 * A nanosecond, in milliseconds. A moment is summed in more ways than one, and a day in, the sums differ by some
 * hundredths of this: so two moments nearer than this are one, and a dot is out, a journey over and a lap begun again
 * at that very moment, never a frame late.
 */
const HAIR_MS = 1e-6;

/** A billionth of the picture's width: far finer than a place is drawn, far coarser than the rounding of a sum. */
const GRAIN = 1e-9;
const inGrains = (widths: number) => Math.round(widths / GRAIN) * GRAIN;

/**
 * How far into a lap a dot is that has `gone` so far, by whole grains. The same moment of two laps is summed otherwise,
 * and by the last bit could fall at one's end and the other's beginning: so what is `CLOSE` to the end is the
 * beginning, and laps are alike (A24): to the bit, but where a place falls on the very half of a grain, and there by
 * one grain, or by a few for the fastest dots after hours. One moment is left, `CLOSE` before each corner, where a
 * swaying dot turns: within some ten-billionths of a millisecond of it, two laps may still fall to either side.
 */
function lapped(gone: number, lap: number): number {
  const into = inGrains(gone % lap);
  return lap - into < CLOSE ? 0 : into;
}

/** A dot's speed on a journey, in image widths a millisecond. */
function rateOf({ speed, paceVariation, seed }: Walking, dot: number, journey: number): number {
  const strays = 2 * draw(seed, dot, channelOf(PACE_CHANNEL, journey)) - 1;
  return (speed * Math.max(SLOWEST, 1 + paceVariation * strays)) / 1000;
}

/** How far a dot walks on a journey before it ends, in image widths; Infinity where it never does. */
function journeyWidths(course: Course, seed: number, dot: number, journey: number): number {
  const { map, lasts, toGo } = course;
  let at = firstLeg(map, startFor(map, seed, dot, journey), seed, dot, journey);
  let sum = 0;
  if (at < 0) return sum;
  // Every dot of a crowd goes round here up to `FORKS_MOST` times, so its lists are read directly, not by `item`.
  for (let fork = 2; ; fork += 1) {
    const last = lasts[at] ?? -1;
    const leg = map.legs[last];
    if (leg === undefined || !leg.reachesEnd) return Number.POSITIVE_INFINITY;
    sum += toGo[at] ?? 0;
    if (map.follows[last] === ENDS) return sum;
    if (fork > FORKS_MOST) return Number.POSITIVE_INFINITY;
    at = legAfter(map, leg, seed, dot, journey, fork);
  }
}

/** How long a dot's journey lasts, kept once worked out. A journey of no length is over at once, at any speed. */
function journeyMs({ course, walking, journeysMs }: Crowd, dot: number, journey: number): number {
  const slot = dot * (ROUND + 1) + journey;
  const kept = item(journeysMs, slot);
  if (!Number.isNaN(kept)) return kept;
  const widths = journeyWidths(course, walking.seed, dot, journey);
  const lasts = widths > 0 ? widths / rateOf(walking, dot, journey) : 0;
  journeysMs[slot] = lasts;
  return lasts;
}

/** A crowd on a route, ready to be asked where its dots are. */
export function crowdOf(
  walking: Walking,
  release: Release,
  course: Course,
  lead: Pick<Timeline, 'points' | 'endMs'>,
): Crowd {
  // A route that lets nobody out has no dots.
  const count = course.map.network.starts.length > 0 ? walking.count : 0;
  const releasedMs = releaseTimes(release, count, walking.seed, lead);
  const journeysMs = new Float64Array(count * (ROUND + 1)).fill(Number.NaN);
  const none = () => new Int32Array(count).fill(-1);
  const lastOn = {
    journey: none(),
    leg: none(),
    run: none(),
    fork: none(),
    begins: new Float64Array(count),
    lap: new Float64Array(count).fill(Number.NaN),
  };
  const crowd = { walking, course, releasedMs, journeysMs, lastOn, lastEndMs: 0 };
  const finishes = walking.journeyEnd === 'disappear' || walking.journeyEnd === 'collect';
  let lastEndMs = Number.NEGATIVE_INFINITY;
  for (let dot = 0; dot < count; dot += 1) {
    const endMs = item(releasedMs, dot) + journeyMs(crowd, dot, 0);
    if (finishes && endMs < Number.POSITIVE_INFINITY) lastEndMs = Math.max(lastEndMs, endMs);
  }
  if (count === 0) lastEndMs = 0;
  return { ...crowd, lastEndMs: lastEndMs > Number.NEGATIVE_INFINITY ? lastEndMs : Number.POSITIVE_INFINITY };
}

/**
 * How far a dot is to the right of its line, `gone` image widths into a journey: always 0 without sway. Then `into` a
 * `ring`, it sways a whole number of times each round, so its rounds are alike, as laps are (A24), and it never jumps
 * aside where one meets the next.
 */
function swayAt({ sway, seed }: Walking, dot: number, journey: number, gone: number, into = 0, ring = 0): number {
  if (sway === 0) return 0;
  const rate = SWAY_LEAST + SWAY_SPAN * draw(seed, dot, channelOf(SWAY_RATE_CHANNEL, journey));
  const start = draw(seed, dot, channelOf(SWAY_START_CHANNEL, journey));
  const turns = gone * rate + (ring > 0 ? (into / ring) * Math.round(rate * ring) : 0);
  return Math.sin(2 * Math.PI * (turns + start)) * sway * SWAY_WIDTHS;
}

/** Sets a dot at the beginning of a journey, or tells that no way leads on from where it starts. */
function setOff({ course: { map }, walking: { seed }, lastOn }: Crowd, dot: number, ways: number): boolean {
  const leg = firstLeg(map, startFor(map, seed, dot, ways), seed, dot, ways);
  if (leg < 0) return false;
  lastOn.journey[dot] = ways;
  lastOn.leg[dot] = leg;
  lastOn.run[dot] = leg;
  lastOn.fork[dot] = 2;
  lastOn.begins[dot] = 0;
  return true;
}

/**
 * The leg a dot is on with `left` image widths to go to the end of its run: the last it has come to, or is `CLOSE` to.
 * It looks from the leg it was last on, where that is not too far on already, or from the run's first.
 */
function legOnRun({ course: { map, toGo, lasts }, lastOn }: Crowd, dot: number, left: number): number {
  const run = item(lastOn.run, dot);
  const last = item(lasts, run);
  let at = item(lastOn.leg, dot);
  if (left >= item(toGo, at)) at = run;
  while (at !== last && left < item(toGo, item(map.follows, at)) + CLOSE) at = item(map.follows, at);
  lastOn.leg[dot] = at;
  return at;
}

/** Puts a dot where it is `sinceMs` into a journey, or on the point it stops at where that is further. */
function putOnJourney(crowd: Crowd, dot: number, journey: number, sinceMs: number, place: Place): void {
  const { course, walking, lastOn } = crowd;
  const { map, rings, lasts, toGo } = course;
  const { seed } = walking;
  const ways = alike(journey);
  const since = sinceMs * rateOf(walking, dot, ways);
  let lap = item(lastOn.lap, dot);
  let gone = lap > 0 ? lapped(since, lap) : inGrains(since);
  // A dot asked about a later moment of the same journey walks on; about an earlier one, from its start again. Which
  // run it is on is judged below alone, by where the next begins, so either way it is on the same one.
  const walksOn = item(lastOn.journey, dot) === ways && gone > item(lastOn.begins, dot);
  if (!walksOn && !setOff(crowd, dot, ways)) {
    putOnPoint(course, item(map.network.starts, startFor(map, seed, dot, ways)), place);
    return;
  }
  for (;;) {
    const run = item(lastOn.run, dot);
    const begins = item(lastOn.begins, dot);
    const ring = item(rings, run);
    if (ring >= 0) {
      // By `since`, not `gone`: rounded before whole rounds are taken off, each round would fall on grains of its own.
      const into = ring > 0 ? lapped(Math.max(0, since - begins), ring) : 0;
      putOnRing(course, run, into, swayAt(walking, dot, journey, begins, into, ring), place);
      return;
    }
    const ends = begins + item(toGo, run);
    const last = item(lasts, run);
    const follows = item(map.follows, last);
    const fork = item(lastOn.fork, dot);
    const lost = follows === FORKS && fork > FORKS_MOST;
    if (lost && walking.journeyEnd === 'repeat' && ends > 0 && !(lap > 0)) {
      lap = ends;
      lastOn.lap[dot] = lap;
      gone = lapped(since, lap);
      if (gone <= begins) setOff(crowd, dot, ways);
      continue;
    }
    const over = lost || follows === ENDS;
    // Rounded to a grain, a dot not yet at its journey's end may seem past it: it is on its line still, sway and all.
    if (gone <= (over ? ends + GRAIN : ends - CLOSE)) {
      const at = legOnRun(crowd, dot, ends - gone);
      putOnLeg(course, at, item(toGo, at) - (ends - gone), swayAt(walking, dot, journey, gone), place);
      return;
    }
    const leg = item(map.legs, last);
    if (over) {
      putOnPoint(course, leg.to, place);
      return;
    }
    if (follows === FORKS) lastOn.fork[dot] = fork + 1;
    const next = follows === FORKS ? legAfter(map, leg, seed, dot, ways, fork) : follows;
    lastOn.run[dot] = next;
    lastOn.leg[dot] = next;
    lastOn.begins[dot] = ends;
  }
}

/** Puts a dot that sets off again and again where it is, `past` milliseconds after its first journey ended. */
function putOnLater(crowd: Crowd, dot: number, past: number, place: Place): void {
  let left = past;
  let journey = 1;
  let round = 0;
  for (; journey <= ROUND; journey += 1) {
    const lasts = journeyMs(crowd, dot, journey);
    if (left < lasts - HAIR_MS) break;
    left = Math.max(0, left - lasts);
    round += lasts;
  }
  if (journey > ROUND && round > 0) {
    const rounds = Math.floor(left / round);
    journey += ROUND * rounds;
    left = Math.max(0, left - rounds * round);
    // At a round's very end it goes on into the next, past any journeys of no length there.
    for (let still = 2 * ROUND; still > 1; still -= 1, journey += 1) {
      const lasts = journeyMs(crowd, dot, alike(journey));
      if (left < lasts - HAIR_MS) break;
      left = Math.max(0, left - lasts);
    }
  }
  putOnJourney(crowd, dot, journey, left, place);
}

/** The dots out at a moment: the first `count` entries of each list. */
export interface Placed {
  count: number;
  /** Each one's number in the crowd, which is the same in every frame. */
  readonly dots: Int32Array;
  readonly x: Float64Array;
  readonly y: Float64Array;
  /** Written over for each dot in turn, so a frame makes no object. */
  readonly place: Place;
}

/** Room for all of a crowd's dots, to be used again for every frame. */
export function roomFor({ releasedMs: { length } }: Crowd): Placed {
  const [x, y] = [new Float64Array(length), new Float64Array(length)];
  return { count: 0, dots: new Int32Array(length), x, y, place: { x: 0, y: 0 } };
}

const held = (at: number) => Math.min(Math.max(at, LIMITS.coordinateMin), LIMITS.coordinateMax);

/**
 * Where every dot is at a moment of the content, written into `placed`. A dot not yet out, or gone, is left out; so are
 * all of them at a moment that never comes, as `lastEndMs` is where no dot ends.
 */
export function placeDots(crowd: Crowd, atMs: number, placed: Placed): void {
  placed.count = 0;
  if (!Number.isFinite(atMs)) return;
  const { releasedMs, walking } = crowd;
  const { journeyEnd } = walking;
  const { place } = placed;
  let count = 0;
  for (let dot = 0; dot < releasedMs.length; dot += 1) {
    const releasedAtMs = item(releasedMs, dot);
    if (!(atMs > releasedAtMs - HAIR_MS)) continue;
    const lasts = journeyMs(crowd, dot, 0);
    // The one test of whether a first journey is over, by the sum `lastEndMs` is made of, so no dot whose journey ends
    // outlives the crowd's end.
    const over = atMs > releasedAtMs + lasts - HAIR_MS;
    if (over && journeyEnd === 'disappear') continue;
    const outMs = Math.max(0, atMs - releasedAtMs);
    if (over && journeyEnd === 'collect') putOnJourney(crowd, dot, 0, Number.POSITIVE_INFINITY, place);
    else if (over && journeyEnd === 'respawn') putOnLater(crowd, dot, Math.max(0, outMs - lasts), place);
    else {
      const laps = journeyEnd === 'repeat' && lasts < Number.POSITIVE_INFINITY;
      const lapMs = outMs % lasts;
      putOnJourney(crowd, dot, 0, laps ? (lasts - lapMs > HAIR_MS ? lapMs : 0) : outMs, place);
    }
    placed.dots[count] = dot;
    placed.x[count] = held(place.x);
    placed.y[count] = held(place.y);
    count += 1;
  }
  placed.count = count;
}
