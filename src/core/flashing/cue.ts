// CORE-24 stage 2, part 3: what is settled of the cues before any form is made (project/items/CORE-24.md, C10 and F3).
// It says which cues are good, each once, in the order they are admitted; and of every other, its names and why it is
// left out. It counts nothing and spends nothing of the ceiling. Nothing calls it before stage 3.
//
// 1. A wrong cue is left out alone: one fault in one feature does not take the rest of the scene's effects with it.
// 2. A name given twice is one cue where all of it is the same. Where anything differs, nothing says which was meant,
//    so all of that name go, one that is wrong in itself among them.
// 3. The order is first light, then the stored key, then the name: never the order of arrival, or the same scene could
//    keep one effect today and another tomorrow.
//
// Whatever it is given, it throws nothing, and what is wrong costs no good cue beside it. So each thing is read under a
// guard of its own; a list is read by its places, never by its iterator, which the list itself can set and which need
// not end; and there is a most that a list, and all of one cue together, may hold, as a small thing held many times
// over can be a very large one to copy.
//
// Each detail is read once, into a plain copy with its keys in one order, and only the copy is used after that. So the
// input is never changed, two that hold the same are the same text, and a maker that goes through its values key by key
// cannot tell which of two alike came first.
//
// Three faults cannot be seen until a maker is asked, and are the rule's own to find (part 4): a span that ends before
// it starts, a charge's time that is not finite, and a cue for which no form is made.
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
  /** When it first lights as authored, in the scene's milliseconds. */
  readonly firstLightMs: number;
  /** The project's own order of scenes, features and elements, for cues that first light together. */
  readonly order: readonly number[];
  /** All that its forms are made from. */
  readonly values: Readonly<Record<string, PlainData>>;
}

/** Why a cue is left out: a word for the note to go by, and not the note's own words, which are FEAT-08's. */
type Reason = 'wrong-window' | 'wrong-detail' | 'not-finite' | 'no-maker' | 'name-conflict';

/** What a cue is known by, each null where it gave none that could be read. */
type Names = { readonly [name in 'id' | 'feature' | 'element' | 'route' | 'stop']: string | null };

/** A cue left out: its names, and why. */
export interface LeftOut extends Names {
  readonly reason: Reason;
}

/** How far down a cue's values may go: far past any real one, and a stop for a value that holds itself. */
const DEEPEST = 64;

/** The longest a list may be, of cues or in one: as many as the rule's ceiling could make one form each of. */
const LONGEST = 1_000_000;

/**
 * The most one cue may hold, all its details together: each entry of a list or an object counts one, and each letter of
 * a text or of an entry's name one more. It is far past any real cue, and its text is still one a string can hold.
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

/** A list's entries, each read under its own guard, or null where it is no list, or has no length a list can have. */
function readList(list: unknown): readonly unknown[] | null {
  return attempt(() => {
    if (!Array.isArray(list)) return null;
    const entries: readonly unknown[] = list;
    const { length } = entries;
    if (!Number.isInteger(length) || length < 0 || length > LONGEST) return null;
    return Array.from({ length }, (_, index) => attempt(() => entries[index], UNREAD));
  }, null);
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
  if (depth < DEEPEST && isRecord(value)) return recordCopy(value, room, depth);
  const entries = depth < DEEPEST && isList(value) ? readList(value) : null;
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

/** Reads one cue, whatever it is. Where more is wrong than one thing, the reason is the first `find` comes to. */
function readCue(cue: unknown, features: Features): Given {
  const detail = (key: keyof Cue): unknown => attempt(() => (isRecord(cue) ? cue[key] : undefined), undefined);
  const name = (given: unknown) => (typeof given === 'string' && given.length <= MOST_HELD ? given : null);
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
    const room: Room = { left: MOST_HELD };
    for (const given of Object.values(names)) take(room, given?.length ?? 0);
    const { id, feature, element } = names;
    if (id === null || feature === null || element === null) return 'wrong-detail';
    if (names.route !== route || names.stop !== stop) return 'wrong-detail';
    const firstLightMs = detail('firstLightMs');
    const key = detail('order');
    const order = isList(key) ? readList(key) : null;
    take(room, order?.length ?? 0);
    const given = detail('values');
    const values = isRecord(given) ? recordCopy(given, room) : null;
    if (typeof firstLightMs !== 'number' || order === null || values === null) return 'wrong-detail';
    if (!order.every((number) => typeof number === 'number')) return 'wrong-detail';
    if (![firstLightMs, ...order].every(Number.isFinite)) return 'not-finite';
    if (!attempt(() => features.has(feature), false)) return 'no-maker';
    const numbers = order.map((number) => number + 0);
    return { ...names, id, feature, element, firstLightMs: firstLightMs + 0, order: numbers, values };
  };
  const wrong = (reason: Reason): Given => ({ names, found: reason, text: reason });
  return attempt(() => {
    const found = find();
    return typeof found === 'string' ? wrong(found) : { names, found, text: JSON.stringify(found) };
  }, wrong('wrong-detail'));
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

/**
 * The good cues, each once, in the order they are admitted, and every cue left out. Whatever it is given, it throws
 * nothing and changes nothing. What is kept is a copy. Two left out with the same names for the same reason are told
 * of once, and the reports stand in an order of their own, so that neither answer shows how the cues arrived.
 *
 * @param cues - The cues proposed, a list in any order. What is no list, or has no length a list can have, is told of
 *   as one cue that could not be read, so that it does not pass for a scene with none.
 * @param features - The features that have a maker: a cue of any other cannot be made.
 * @param lengthMs - The window's length. Where it is not finite and above 0 nothing can be counted: every cue goes.
 */
export function readCues(
  cues: unknown,
  features: Features,
  lengthMs: number,
): { readonly kept: readonly Cue[]; readonly leftOut: readonly LeftOut[] } {
  const given = (readList(cues) ?? [UNREAD]).map((cue) => readCue(cue, features));
  const counted = Number.isFinite(lengthMs) && lengthMs > 0;

  /** What each name was given with: one text, or null once two differ. */
  const texts = new Map<string, string | null>();
  for (const { names, text } of given) {
    if (names.id === null) continue;
    texts.set(names.id, texts.has(names.id) && texts.get(names.id) !== text ? null : text);
  }

  const kept = new Map<string, Cue>();
  const leftOut = new Map<string, LeftOut>();
  const leave = (names: Names, reason: Reason) => {
    const { id, feature, element, route, stop } = names;
    leftOut.set(JSON.stringify([id, feature, element, route, stop, reason]), { ...names, reason });
  };
  for (const { names, found } of given) {
    if (!counted) leave(names, 'wrong-window');
    else if (typeof found === 'string') leave(names, found);
    else if (texts.get(found.id) === null) leave(names, 'name-conflict');
    else kept.set(found.id, found);
  }
  return {
    kept: [...kept.values()].sort(byFirstLight),
    leftOut: [...leftOut].sort(([a], [b]) => byCharacters(a, b)).map(([, report]) => report),
  };
}
