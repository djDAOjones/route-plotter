// CORE-24 stage 2, part 2: the count of what shares a window (CORE-24's contract, clauses C1 and W1 to W3). It answers
// one question: at any place, would any four rises, or any four falls, share a window? Nothing calls it before stage 3.
//
// 1. Four share a window where the last of them to begin does so no more than the window's length after the first of
//    them to finish. Where they all overlap, the last begins before the first finishes, and they share one still.
// 2. So at the moment a change begins, what matters is which others have begun and are still in reach: not over, or
//    over no longer ago than the length. Once out of reach is out for good, as later changes only begin later. Taken in
//    the order they begin, no more than three are ever in reach before a fourth is found: no four need be tried.
// 3. Rises and falls are counted alike, so played backwards, where each is the other, the answer is the same (F3). A
//    light still on at the end has no fall, so backwards it has no beginning.
//
// There are two counts. The tally looks only at what a new form could reach, and remembers; `countAfresh` remembers
// nothing, so a fault in what the tally remembers shows when the two are set side by side. They share the step in 2,
// which has no memory. Times are finite, in the scene's milliseconds, and no change ends before it begins: the caller's
// to see to.

/** The most of one kind that one window may hold at one place: the limit itself (WCAG 2.3.2). */
const MOST = 3;

/** All the time in which one change could be happening, charged whole (W3). */
interface Span {
  readonly fromMs: number;
  readonly toMs: number;
}

/** One event of a cue at one place, and what it is charged for there. */
export interface Charge {
  readonly cue: string;
  /** The event's name within its cue: another cue can call one of its own the same. */
  readonly event: string;
  readonly place: string;
  /** When it could be brightening; null where it does not. */
  readonly rise: Span | null;
  /** When it could be darkening; null where it does not, as for a light still on at the end. */
  readonly fall: Span | null;
}

/** The fourth change to share a window, for the report: where it is, and when it begins. */
export interface Fourth {
  readonly place: string;
  readonly atMs: number;
}

/** One rise, or one fall, and the event it belongs to. */
interface Change extends Span {
  readonly cue: string;
  readonly event: string;
}

/**
 * The time from one moment to another in whole microseconds, less than nothing where the other is earlier. It is the
 * time elapsed that is rounded, never a moment: 128.0245 and 2,528.0245 would come out 2,400,001 apart.
 *
 * In a scene of up to a day, 86,400,000 ms (W1), whatever is let through is longer than the window, played either way.
 * Played backwards the clock counts down through the same moments (a speed below 0, in
 * `src/player/transport/transport.ts`) and reckons none from the scene's end, so the time between two is the same time.
 * One subtraction gives it to sixteen figures, and the answer turns half a microsecond past the window's end, which is
 * far more. In a longer scene the moments themselves are rounded before they come here, so the count promises nothing:
 * what holds there is P5's, which counts what is painted.
 *
 * That the answer is the same where each moment is taken from the scene's end, as the tests turn a scene about, has
 * bounds, since there the moments are rounded themselves:
 * - In a scene of up to a day the time elapsed comes out up to 0.000000015 ms different, as a number that large has no
 *   finer steps. Wherever an answer turns, two such readings can fall on either side of it, so no rounding gives one
 *   answer for every time. For times of up to seven decimals of a millisecond it is the same. Rounding to the seventh
 *   decimal first puts the turn midway between two such times. Those an author sets are whole milliseconds (`integer`
 *   in `src/core/config/settings.ts`). When the lead arrives is a length over a speed, with as many decimals as a
 *   number holds (`scheduleLead` in `src/core/timing/timeline.ts`): there, at the turn itself, the two ways can differ,
 *   and harmlessly.
 * - In a longer scene it can differ by more. At 10,000,000,000,000 ms, some 300 years, numbers stand 0.002 apart:
 *   2,400.0006 ms turned about is 2,400, and is refused, as it should be for the moments it then has.
 */
function microsBetween(fromMs: number, toMs: number): number {
  return Math.round(Math.round((toMs - fromMs) * 1e7) / 1e4);
}

/**
 * What is in reach once a change has begun, given what was before it: itself, and each other event not over for longer
 * than the window. An event is there once, by whichever of its changes lasts longest.
 */
function begin(before: readonly Change[], change: Change, lengthUs: number): readonly Change[] {
  let own = change;
  const others: Change[] = [];
  for (const other of before) {
    if (microsBetween(other.toMs, change.fromMs) > lengthUs) continue;
    if (other.cue !== change.cue || other.event !== change.event) others.push(other);
    else if (other.toMs > own.toMs) own = other;
  }
  return [own, ...others];
}

/** Whichever fourth begins first, or is at the first place by name: one answer, in whatever order charges come. */
function earlier(one: Fourth | null, other: Fourth | null): Fourth | null {
  if (!one || !other) return one ?? other;
  if (one.atMs !== other.atMs) return one.atMs < other.atMs ? one : other;
  return one.place <= other.place ? one : other;
}

const byStart = (a: Change, b: Change) => a.fromMs - b.fromMs;

/** The changes at each place, rises apart from falls, each list in the order its changes begin. */
function sorted(charges: readonly Charge[]): { place: string; kind: 'rise' | 'fall'; changes: Change[] }[] {
  const places = { rise: new Map<string, Change[]>(), fall: new Map<string, Change[]>() };
  for (const { cue, event, place, rise, fall } of charges) {
    for (const [lists, span] of [[places.rise, rise], [places.fall, fall]] as const) {
      if (!span) continue;
      const change = { cue, event, fromMs: span.fromMs, toMs: span.toMs };
      const list = lists.get(place);
      if (list) list.push(change);
      else lists.set(place, [change]);
    }
  }
  return (['rise', 'fall'] as const).flatMap((kind) =>
    [...places[kind]].map(([place, changes]) => ({ place, kind, changes: changes.sort(byStart) })));
}

/**
 * The whole count of a list, made afresh: the first fourth to share a window of this length, or null where none does.
 * It keeps nothing, so it can judge what the tally kept.
 */
export function countAfresh(charges: readonly Charge[], lengthMs: number): Fourth | null {
  const lengthUs = microsBetween(0, lengthMs);
  let found: Fourth | null = null;
  for (const { place, changes } of sorted(charges)) {
    let inReach: readonly Change[] = [];
    for (const change of changes) {
      inReach = begin(inReach, change, lengthUs);
      if (inReach.length > MOST) {
        found = earlier(found, { place, atMs: change.fromMs });
        break;
      }
    }
  }
  return found;
}

/** A change the tally has kept, and what is in reach as it begins, so a later form need not start from the first. */
interface Kept {
  readonly change: Change;
  inReach: readonly Change[];
}

/** What a form would change in one list of the tally's, if the whole of it fits. */
interface Plan {
  readonly list: Kept[];
  readonly added: readonly Kept[];
  readonly reached: readonly (readonly [Kept, readonly Change[]])[];
}

/** How many of a list begin no later than a moment. The list is in the order its changes begin. */
function countTo(list: readonly Kept[], atMs: number): number {
  let low = 0;
  let high = list.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    const kept = list[middle];
    if (kept && kept.change.fromMs <= atMs) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * A form's changes at one place, in the order they begin, with each event's made one for as long as it stays in reach.
 * The answer is the same, as an event is counted once until it is out of reach. But one given again and again would be
 * walked past each time by every later form, which the ceiling's units do not count (F10).
 */
function joined(changes: readonly Change[], lengthUs: number): readonly Change[] {
  const one: { cue: string; event: string; fromMs: number; toMs: number }[] = [];
  const latest = new Map<string, Map<string, (typeof one)[number]>>();
  for (const change of changes) {
    const events = latest.get(change.cue) ?? new Map<string, (typeof one)[number]>();
    latest.set(change.cue, events);
    const before = events.get(change.event);
    if (before && microsBetween(before.toMs, change.fromMs) <= lengthUs) {
      before.toMs = Math.max(before.toMs, change.toMs);
    } else {
      const next = { ...change };
      events.set(change.event, next);
      one.push(next);
    }
  }
  return one;
}

/** What adding these changes to a list would do, or the moment the first fourth begins. The list is left as it is. */
function plan(list: Kept[], changes: readonly Change[], lengthUs: number): Plan | number {
  const fresh = new Set(changes);
  const added: Kept[] = [];
  const reached: (readonly [Kept, readonly Change[]])[] = [];
  let inReach: readonly Change[] = [];
  let at = 0;
  // Past the reach of every new change, what the list remembers still holds, and the walk can leap to the next of them.
  const live = () => inReach.some((change) => fresh.has(change));
  /** Walks over what is kept, as far as the new changes reach, up to a moment. Gives a fourth's, if it meets one. */
  const walk = (untilMs: number): number | null => {
    for (let kept = list[at]; kept && kept.change.fromMs <= untilMs && live(); kept = list[at]) {
      inReach = begin(inReach, kept.change, lengthUs);
      if (inReach.length > MOST) return kept.change.fromMs;
      reached.push([kept, inReach]);
      at += 1;
    }
    return null;
  };
  for (const change of changes) {
    const fourthMs = walk(change.fromMs);
    if (fourthMs !== null) return fourthMs;
    if (!live()) {
      at = countTo(list, change.fromMs);
      inReach = list[at - 1]?.inReach ?? [];
    }
    inReach = begin(inReach, change, lengthUs);
    if (inReach.length > MOST) return change.fromMs;
    added.push({ change, inReach });
  }
  return walk(Infinity) ?? { list, added, reached };
}

/** The most changes put into a list one by one: past it, one pass over the list moves less. */
const FEW = 8;

/**
 * Puts a plan into its list. Most forms begin after all that is kept, so only what begins after them is moved.
 *
 * What is moved is outside the ceiling's units (F10), and where each form begins before the last it grows as the square
 * of how many are kept at the place. A few are put in one by one, as the machine then moves the rest of the list in one
 * block: 10,000 rises whose falls come latest first, some 50,000,000 moves, took 17 to 29 ms where this was written,
 * and 56 the first time, where a pass over the list for each took 250.
 */
function keep({ list, added, reached }: Plan): void {
  for (const [kept, inReach] of reached) kept.inReach = inReach;
  if (added.length <= FEW) {
    for (const one of added) list.splice(countTo(list, one.change.fromMs), 0, one);
    return;
  }
  const [first] = added;
  if (!first) return;
  const after = list.splice(countTo(list, first.change.fromMs));
  let next = 0;
  for (const one of added) {
    for (let kept = after[next]; kept && kept.change.fromMs <= one.change.fromMs; kept = after[next]) {
      list.push(kept);
      next += 1;
    }
    list.push(one);
  }
  for (; next < after.length; next += 1) {
    const kept = after[next];
    if (kept) list.push(kept);
  }
}

/** A count that remembers what it has kept, so that each form is tried against it quickly. */
export interface Tally {
  /**
   * Tries a form's charges beside all that is kept. Where they fit, keeps every one and gives null; where a fourth
   * would share a window, keeps none and gives the first such fourth.
   */
  admit(charges: readonly Charge[]): Fourth | null;
}

/** A tally for windows of this length, with nothing kept yet. Each has its own memory. */
export function createTally(lengthMs: number): Tally {
  const lengthUs = microsBetween(0, lengthMs);
  const places = { rise: new Map<string, Kept[]>(), fall: new Map<string, Kept[]>() };
  return {
    admit(charges) {
      let found: Fourth | null = null;
      const plans: (() => void)[] = [];
      for (const { place, kind, changes } of sorted(charges)) {
        const outcome = plan(places[kind].get(place) ?? [], joined(changes, lengthUs), lengthUs);
        if (typeof outcome === 'number') found = earlier(found, { place, atMs: outcome });
        else {
          plans.push(() => {
            keep(outcome);
            places[kind].set(place, outcome.list);
          });
        }
      }
      if (!found) for (const settle of plans) settle();
      return found;
    },
  };
}
