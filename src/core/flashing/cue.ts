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

/** What `make` gives, or `otherwise` where it throws, as a getter or a revoked proxy can. */
function attempt<T>(make: () => T, otherwise: T): T {
  try {
    return make();
  } catch {
    return otherwise;
  }
}

/** A copy that holds the same, its keys in one order and -0 as 0. It throws where the value is not plain data. */
function plainCopy(value: unknown, depth = 0): PlainData {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value + 0;
  if (depth < DEEPEST && isList(value)) return Array.from(value, (item) => plainCopy(item, depth + 1));
  if (depth < DEEPEST && isRecord(value)) return recordCopy(value, depth);
  throw new TypeError('not plain data');
}

/** `plainCopy` for an object. `fromEntries` makes even a key called `__proto__` an ordinary one. */
function recordCopy(value: Readonly<Record<string, unknown>>, depth = 0): Cue['values'] {
  const keys = Object.keys(value).sort();
  return Object.fromEntries(keys.map((key) => [key, plainCopy(value[key], depth + 1)]));
}

/** One cue as given: its names, and either the cue, copied, or what is wrong with it. */
interface Given {
  readonly names: Names;
  readonly found: Cue | Reason;
}

/** Reads one cue, whatever it is. Where more is wrong than one thing, the reason is the first `find` comes to. */
function readCue(cue: unknown, features: ReadonlySet<string>): Given {
  const detail = (key: keyof Cue): unknown => attempt(() => (isRecord(cue) ? cue[key] : undefined), undefined);
  const name = (given: unknown) => (typeof given === 'string' ? given : null);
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
    const { id, feature, element } = names;
    if (id === null || feature === null || element === null) return 'wrong-detail';
    if (names.route !== route || names.stop !== stop) return 'wrong-detail';
    const firstLightMs = detail('firstLightMs');
    const key = detail('order');
    const order = isList(key) ? Array.from(key) : null;
    const given = detail('values');
    const values = isRecord(given) ? recordCopy(given) : null;
    if (typeof firstLightMs !== 'number' || order === null || values === null) return 'wrong-detail';
    if (!order.every((number) => typeof number === 'number')) return 'wrong-detail';
    if (![firstLightMs, ...order].every(Number.isFinite)) return 'not-finite';
    if (!attempt(() => features.has(feature), false)) return 'no-maker';
    const numbers = order.map((number) => number + 0);
    return { ...names, id, feature, element, firstLightMs: firstLightMs + 0, order: numbers, values };
  };
  return { names, found: attempt(find, 'wrong-detail') };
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
 * @param cues - The cues proposed, in any order.
 * @param features - The features that have a maker: a cue of any other cannot be made.
 * @param lengthMs - The window's length. Where it is not finite and above 0 nothing can be counted: every cue goes.
 */
export function readCues(
  cues: readonly unknown[],
  features: ReadonlySet<string>,
  lengthMs: number,
): { readonly kept: readonly Cue[]; readonly leftOut: readonly LeftOut[] } {
  // No list at all is told of as one cue that could not be read, so that it does not pass for a scene with none.
  const given = attempt<readonly unknown[]>(() => [...cues], [null]).map((cue) => readCue(cue, features));
  const counted = Number.isFinite(lengthMs) && lengthMs > 0;

  /** What each name was given with: one text, or null once two differ. */
  const texts = new Map<string, string | null>();
  for (const { names, found } of given) {
    if (names.id === null) continue;
    const text = JSON.stringify(found);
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
