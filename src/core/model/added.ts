// FEAT-08: what an added feature declares of its saved settings, and how they are read back. An author's added features
// keep their settings under `features`, by feature id, on the scene, a route, a point and a line (scene.ts). The core
// never knows a feature: whoever may read the catalogue hands its declarations in (`declarationsOf`,
// src/features/catalogue.ts), and a caller that hands in none refuses a file holding one, never dropping it.
//
// It stands on a trust boundary, Open (the abstraction plan's §16.1, question 7): a saved file reaches a feature only
// through these declarations, so they are kept in one place beside the scene's own and checked by the one check.
import {
  defaultsOf,
  isList,
  isRecord,
  type AddedValues,
  type Fields,
  type GroupField,
  type Rule,
  type Values,
} from '../schema/field';

/**
 * A scene feature's saved settings: its own, on the scene, and those it keeps on a point of the route it follows. A
 * point's defaults must mean "nothing set", since a point with no key reads as them. No id and no reference is held
 * in any of them (FEAT-08.A3): a name is text, and its module says what it does once the thing named has gone.
 */
interface AddedToScene {
  readonly settings: GroupField;
  readonly pointSettings?: GroupField;
}

/** A route feature's saved settings: its own, on the route, and those it keeps on a point and on a line of it. */
interface AddedToRoute extends AddedToScene {
  readonly lineSettings?: GroupField;
  /**
   * A limit no one route can state, such as every crowd's dots together: a rule over this feature's settings on each
   * route that holds it, in route order. A total belongs to no one route, so a breach is told of the scene's routes,
   * whatever its `at`.
   */
  readonly acrossRoutes?: Rule<readonly Values<Fields>[]>;
}

/** Every added feature a caller knows, by id, in catalogue order. An id is used once across both (`declarationsOf`). */
export interface Added {
  readonly route: Readonly<Record<string, AddedToRoute>>;
  readonly scene: Readonly<Record<string, AddedToScene>>;
}

/** No added feature known: a scene holding one is refused. */
export const NO_ADDED: Added = { route: {}, scene: {} };

/** One kind of settings of each feature that declares it, by feature id. */
export function groupsOf<K extends string>(
  features: Readonly<Record<string, { readonly [P in K]?: GroupField }>>,
  kind: K,
): Record<string, GroupField> {
  const groups: Record<string, GroupField> = {};
  for (const [id, declared] of Object.entries(features)) {
    const group = declared[kind];
    if (group !== undefined) groups[id] = group;
  }
  return groups;
}

function frozen<T>(value: T): T {
  if (isRecord(value) || isList(value)) {
    Object.values(value).forEach(frozen);
    Object.freeze(value);
  }
  return value;
}

const defaults = new WeakMap<GroupField, Readonly<Record<string, unknown>>>();

/**
 * A feature's settings on one point or line: the object held there, itself, or the declared defaults when it holds
 * none. The defaults are one frozen object for each declaration, so what reads them can be kept (`keeper`).
 */
export function settingsOn(
  holder: { readonly features?: AddedValues } | undefined,
  id: string,
  declared: GroupField,
): Readonly<Record<string, unknown>> {
  const held = holder?.features;
  const settings = held !== undefined && Object.hasOwn(held, id) ? held[id] : undefined;
  if (settings !== undefined) return settings;
  const known = defaults.get(declared) ?? frozen(defaultsOf(declared.of));
  defaults.set(declared, known);
  return known;
}
