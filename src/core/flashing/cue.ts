// CORE-24 stage 2, part 3: what is settled of the cues before any form is made (CORE-24's contract, clauses C10, F3 and
// F10). It says which cues are good, each once, in the order they are admitted; and of every other, its names and why
// it is left out. It counts nothing and spends nothing of the ceiling. Nothing calls it before stage 3.
//
// 1. A wrong cue is left out alone: one fault in one feature does not take the rest of the scene's effects with it.
// 2. A name given twice is one cue where all of it is the same. Where anything differs, nothing says which was meant,
//    so all of that name go, one that is wrong in itself among them.
// 3. The order is first light, then the stored key, then the name: never the order of arrival, or the same scene could
//    keep one effect today and another tomorrow.
//
// Whatever it is given, it throws nothing, and what is wrong costs no good cue beside it. So each thing is read under a
// guard of its own; a list is read by its places, never by its iterator, which the list itself can set and which need
// not end; and there is a most that one call may be given, and that a list in a cue, and all of one cue together, may
// hold, as a small thing held many times over can be a very large one to copy.
//
// Only the composer will call the rule, with plain details out of a project and the makers this app's own features
// give: so what a mistake in a maker or a strange project could do is guarded, and what only code written to deceive
// could do (a proxy that gives a likely but false length, a planted prototype, a generator with another's iterator) is
// not.
//
// Each detail is read once, into a plain copy with its keys in one order, and only the copy is used after that. So the
// input is never changed, two that hold the same are the same text, and a maker that goes through its values key by key
// cannot tell which of two alike came first.
//
// Some faults cannot be seen until a maker is asked, and are the rule's own to find (part 4): a span that ends before
// it starts, a charge's time that is not finite or is before the scene's start, and a cue for which no form is made.
import { isList, isRecord } from '../schema/field';

/** What JSON can hold: no function, no `undefined`, no number that is not finite. */
type PlainData = string | number | boolean | null | readonly PlainData[] | { readonly [key: string]: PlainData };

/** One thing that lights and goes dark: an area's showing, an effect at one stop, a route's added edge. */
export interface Cue {
  readonly id: string;
  /** The feature whose maker makes its forms. */
  readonly feature: string;
  readonly element: string;
  /** Null where it belongs to no one route, or to no one stop. */
  readonly route: string | null;
  readonly stop: string | null;
  /** When it first lights as authored, in the scene's milliseconds: 0 where it is lit as the scene starts (C10). */
  readonly firstLightMs: number;
  /**
   * The project's own order, for cues that first light together: the feature's place in the catalogue, then the route's
   * in the scene, then the stop's on its route (F3).
   */
  readonly order: readonly number[];
  /** All that its forms are made from. */
  readonly values: Readonly<Record<string, PlainData>>;
}

/**
 * Why a cue is left out: a word for the note to go by, and not the note's own words, which are FEAT-08's. `wrong-span`
 * is a wrong window, a word the built player's network guard would take for the browser's own.
 */
type Reason =
  | 'too-many-given' | 'wrong-span' | 'wrong-detail' | 'not-finite' | 'before-scene' | 'no-maker' | 'name-conflict';

/** What a cue is known by, each null where it gave none that could be read. */
type Names = { readonly [name in 'id' | 'feature' | 'element' | 'route' | 'stop']: string | null };

/** A cue left out: its names, and why. */
export interface LeftOut extends Names {
  readonly reason: Reason;
}

/** How far down a cue's values may go: far past any real one, and a stop for a value that holds itself. */
const DEEPEST = 64;

/**
 * The most cues one call may be given, one given again counted each time (F10). It is a limit of its own: the rule's
 * ceiling bounds what the makers give, and this what is read before any of them is asked. Past it no cue is read and
 * none is kept, since to keep the first million would be to choose by the order they arrived in.
 */
const MOST_GIVEN = 1_000_000;

/** All that is reported where more are given: no cue was read, so there are no names to tell. Each call has its own. */
const tooMany = (): LeftOut => ({
  id: null, feature: null, element: null, route: null, stop: null, reason: 'too-many-given',
});

/** The longest a list in a cue may be. Its length is looked at before any entry is; past it, it cannot be read. */
const LONGEST = 1_000_000;

/**
 * The most one cue may hold, all its details together: each entry of a list or an object counts one, and each letter of
 * a text or of an entry's name one more. What the cue's own eight details hold is counted; the eight themselves and
 * their names, the same for every cue, are not. It is far past any real cue, and its text is still one a string can
 * hold.
 */
const MOST_HELD = 10_000_000;

/** What stands where an entry could not be read: no cue, and no plain data, so it is refused like anything else. */
const UNREAD = Symbol('unread');

/**
 * What `make` gives, or `otherwise` where it throws, as a getter or a revoked proxy can. It is how the rule reads
 * whatever it did not make itself, so that what cannot be read is reported, and never thrown.
 *
 * @param make - Reads the one thing.
 * @param otherwise - What stands for it where it cannot be read.
 */
export function attempt<T>(make: () => T, otherwise: T): T {
  try {
    return make();
  } catch {
    return otherwise;
  }
}

/**
 * A list's entries, each read under its own guard, or null where it is no list, or has no length a list can have, or
 * has more entries than the most it may.
 */
function readList(list: unknown, most: number): readonly unknown[] | null {
  return attempt(() => {
    if (!Array.isArray(list)) return null;
    const entries: readonly unknown[] = list;
    const { length } = entries;
    if (!Number.isInteger(length) || length < 0 || length > most) return null;
    return Array.from({ length }, (_, index) => attempt(() => entries[index], UNREAD));
  }, null);
}

/** A plain object, and no list: one that has lost its prototype would pass for an object, and its length be lost. */
function isPlain(value: unknown): value is Readonly<Record<string, unknown>> {
  return !Array.isArray(value) && isRecord(value);
}

/** What is left of the most one cue may hold. */
interface Room {
  left: number;
}

/** Takes this much of a cue's room, before the thing it is for is copied. It throws where there is not so much left. */
function take(room: Room, size: number): void {
  room.left -= size;
  if (room.left < 0) throw new RangeError('more than a cue may hold');
}

/** A copy that holds the same, its keys in one order and -0 as 0. It throws where the value is not plain data. */
function plainCopy(value: unknown, room: Room, depth = 0): PlainData {
  if (typeof value === 'string') take(room, value.length);
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value + 0;
  if (depth < DEEPEST && isPlain(value)) return recordCopy(value, room, depth);
  const entries = depth < DEEPEST && isList(value) ? readList(value, LONGEST) : null;
  if (!entries) throw new TypeError('not plain data');
  take(room, entries.length);
  return entries.map((entry) => plainCopy(entry, room, depth + 1));
}

/** `plainCopy` for an object. `fromEntries` makes even a key called `__proto__` an ordinary one. */
function recordCopy(value: Readonly<Record<string, unknown>>, room: Room, depth = 0): Cue['values'] {
  const keys = Object.keys(value);
  take(room, keys.reduce((size, key) => size + key.length, keys.length));
  return Object.fromEntries(keys.sort().map((key) => [key, plainCopy(value[key], room, depth + 1)]));
}

/** Whether a feature has a maker: a set of their names can say, and so can anything else that is asked one by one. */
type Features = Pick<ReadonlySet<string>, 'has'>;

/** One cue as given: its names, and either the cue, copied, or what is wrong with it. */
interface Given {
  readonly names: Names;
  readonly found: Cue | Reason;
  /** All of what was found, as one text, to tell whether two are the same. */
  readonly text: string;
}

/** A cue left out, and why. */
function wrong(names: Names, reason: Reason): Given {
  return { names, found: reason, text: reason };
}

/** Whether more cues are given than one call may be. Only their number is looked at. */
function areTooMany(cues: unknown): boolean {
  return attempt(() => Array.isArray(cues) && Number.isInteger(cues.length) && cues.length > MOST_GIVEN, false);
}

/**
 * Reads one cue, whatever it is. Where more is wrong than one thing, the reason is the first `find` comes to. In a
 * wrong window only its names are read, for the report: nothing will be counted, so nothing more is copied or looked
 * up.
 */
function readCue(cue: unknown, isWindowGood: boolean): Given {
  const detail = (key: keyof Cue): unknown => attempt(() => (isPlain(cue) ? cue[key] : undefined), undefined);
  const room: Room = { left: MOST_HELD };
  /** A name there is still room for. The report repeats the names, so together they too are held to the cue's most. */
  const name = (given: unknown): string | null => {
    if (typeof given !== 'string' || given.length > room.left) return null;
    take(room, given.length);
    return given;
  };
  const route = detail('route');
  const stop = detail('stop');
  const names: Names = {
    id: name(detail('id')),
    feature: name(detail('feature')),
    element: name(detail('element')),
    route: name(route),
    stop: name(stop),
  };
  const find = (): Cue | Reason => {
    if (!isWindowGood) return 'wrong-span';
    const { id, feature, element } = names;
    if (id === null || feature === null || element === null) return 'wrong-detail';
    if (names.route !== route || names.stop !== stop) return 'wrong-detail';
    const firstLightMs = detail('firstLightMs');
    const key = detail('order');
    const order = isList(key) ? readList(key, LONGEST) : null;
    take(room, order?.length ?? 0);
    const given = detail('values');
    const values = isPlain(given) ? recordCopy(given, room) : null;
    if (typeof firstLightMs !== 'number' || order === null || values === null) return 'wrong-detail';
    if (!order.every((number) => typeof number === 'number')) return 'wrong-detail';
    if (![firstLightMs, ...order].every(Number.isFinite)) return 'not-finite';
    // The scene starts at 0. A time before it would put the cue ahead of every other.
    if (firstLightMs < 0) return 'before-scene';
    const numbers = order.map((number) => number + 0);
    return { ...names, id, feature, element, firstLightMs: firstLightMs + 0, order: numbers, values };
  };
  return attempt(() => {
    const found = find();
    return typeof found === 'string' ? wrong(names, found) : { names, found, text: JSON.stringify(found) };
  }, wrong(names, 'wrong-detail'));
}

/**
 * Each cue as it is, or wrong where its feature has no maker. Each feature is asked about once, and in the order of
 * their names, so that where one answer hangs on those before it, how the cues arrived does not show.
 */
function withMakers(given: readonly Given[], features: Features): readonly Given[] {
  const named = new Set<string>();
  for (const { found } of given) if (typeof found !== 'string') named.add(found.feature);
  const made = new Set([...named].sort(byCharacters).filter((feature) => {
    const has: unknown = attempt(() => features.has(feature), false);
    return has === true;
  }));
  return given.map((one) =>
    (typeof one.found === 'string' || made.has(one.found.feature) ? one : wrong(one.names, 'no-maker')));
}

/** By its characters, never by a language's rules, which differ from one machine to another. */
function byCharacters(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** The order cues are admitted in (F3). */
function byFirstLight(a: Cue, b: Cue): number {
  if (a.firstLightMs !== b.firstLightMs) return a.firstLightMs - b.firstLightMs;
  for (const [index, number] of a.order.entries()) {
    const other = b.order[index];
    if (other === undefined) return 1;
    if (number !== other) return number - other;
  }
  return a.order.length - b.order.length || byCharacters(a.id, b.id);
}

/** What a report says, in the order two are compared by. */
const TOLD = ['id', 'feature', 'element', 'route', 'stop', 'reason'] as const;

/**
 * The order reports stand in, or 0 where two say the same. What a cue did not give comes last. The names are compared
 * as they are, never first made into one text, which could be more than a string can hold: whatever is wrong with a
 * cue, telling of it cannot fail, and takes no more than the names it was given.
 */
function byWhatIsTold(a: LeftOut, b: LeftOut): number {
  for (const part of TOLD) {
    const one = a[part];
    const other = b[part];
    if (one === other) continue;
    if (one === null) return 1;
    return other === null ? -1 : byCharacters(one, other);
  }
  return 0;
}

/**
 * The good cues, each once, in the order they are admitted, and every cue left out. Whatever it is given, it throws
 * nothing and changes nothing. What is kept is a copy. Two left out with the same names for the same reason are told
 * of once, and the reports stand in an order of their own, so that neither answer shows how the cues arrived.
 *
 * @param cues - The cues proposed, a list in any order, of no more than `MOST_GIVEN`, repeated ones counted: past it
 *   none is kept, and one report with no names says so. What is no list, or has no length a list can have, is told of
 *   as one cue that could not be read, so that it does not pass for a scene with none.
 * @param features - The features that have a maker: a cue of any other cannot be made.
 * @param lengthMs - The window's length. Where it is not finite and above 0 nothing can be counted: every cue goes.
 */
export function readCues(
  cues: unknown,
  features: Features,
  lengthMs: number,
): { readonly kept: readonly Cue[]; readonly leftOut: readonly LeftOut[] } {
  if (areTooMany(cues)) return { kept: [], leftOut: [tooMany()] };
  const isWindowGood = Number.isFinite(lengthMs) && lengthMs > 0;
  const read = (readList(cues, MOST_GIVEN) ?? [UNREAD]).map((cue) => readCue(cue, isWindowGood));
  const given = withMakers(read, features);

  /** What each name was given with: one text, or null once two differ. */
  const texts = new Map<string, string | null>();
  for (const { names, text } of given) {
    if (names.id === null) continue;
    texts.set(names.id, texts.has(names.id) && texts.get(names.id) !== text ? null : text);
  }

  const kept = new Map<string, Cue>();
  const leftOut: LeftOut[] = [];
  const leave = (names: Names, reason: Reason) => {
    leftOut.push({ ...names, reason });
  };
  for (const { names, found } of given) {
    if (typeof found === 'string') leave(names, found);
    else if (texts.get(found.id) === null) leave(names, 'name-conflict');
    else kept.set(found.id, found);
  }
  leftOut.sort(byWhatIsTold);
  return {
    kept: [...kept.values()].sort(byFirstLight),
    leftOut: leftOut.filter((report, index) => {
      const before = leftOut[index - 1];
      return !before || byWhatIsTold(before, report) !== 0;
    }),
  };
}
