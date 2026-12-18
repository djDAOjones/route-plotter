// CORE-19: two ranges narrowed to what is drawn, Trail length to 80% (CORE-12.25) and Tint to 60% each way
// (CORE-12.10). The owner's card, 17 Dec 2026: "Saved work with a value past the new limit is lowered on opening, or
// you're asked first if it's not small." So project.json, from a file or a saved session alike (recovery restores
// through Open), has these values brought to their fields' limits before the check judges it, and saved work that
// opened before still opens; every other value past its range is refused as before, a Trail length below its least
// among them.
import { BACKGROUND_SETTINGS, LINE_SETTINGS } from '../../core/config/settings';
import type { NumberField } from '../../core/schema/field';

const has = (value: object, key: string) => Object.prototype.hasOwnProperty.call(value, key);

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

interface Range {
  readonly min: number;
  readonly max: number;
}

const above = ({ max }: NumberField): Range => ({ min: -Infinity, max });
const eitherWay = ({ min, max }: NumberField): Range => ({ min, max });

/** Each value lowered: its place in project.json (`*` is every item of a list), and the range it is brought into. */
const LOWERED: readonly { readonly path: readonly string[]; readonly range: Range }[] = [
  { path: ['scene', 'routes', '*', 'settings', 'line', 'trailLength'], range: above(LINE_SETTINGS.trailLength) },
  { path: ['scene', 'settings', 'background', 'tint'], range: eitherWay(BACKGROUND_SETTINGS.tint) },
];

/** `value` with the number at `path` brought into `range`; anything else, or a place it does not hold, is kept. */
function lowerAt(value: unknown, path: readonly string[], range: Range): unknown {
  const [key, ...rest] = path;
  if (key === undefined) return typeof value === 'number' ? Math.min(range.max, Math.max(range.min, value)) : value;
  if (key === '*') return Array.isArray(value) ? value.map((item: unknown) => lowerAt(item, rest, range)) : value;
  if (!isObject(value) || !has(value, key)) return value;
  return { ...value, [key]: lowerAt(value[key], rest, range) };
}

/** Parsed project.json with each of LOWERED's values brought within its range; what it is given is not changed. */
export function lowered(value: unknown): unknown {
  return LOWERED.reduce((now, { path, range }) => lowerAt(now, path, range), value);
}
