// CORE-05, stage 4: the fitting of the store to the control kit. A control is handed a `Setting` (src/editor/kit/
// controls.ts): the value held, read from the store each time it is asked, and an edit scoped to one setting, which is
// the store's gesture with every value set through one command maker. The shell owns this wiring, as it owns dispatch,
// so a feature's panel is handed a `Setting` and never the store (the plan's rule 3). A refusal comes back in words a
// field can show; the model's own problems are passed on in the words its declarations give them.
// CORE-12, stage 4: the head's colour is one control over two route fields, `headColour` and `headColourFrom` (D296,
// the owner's criterion 4): its first option follows the line's colour, and a swatch picked while following sets both
// fields as one undo step, so one Undo puts back the following and the own colour together.
import type { Project } from '../../adapters/io/format';
import type { Route, Scene } from '../../core/model/scene';
import { FOLLOW } from '../kit/choices';
import type { Begun, Result, Setting } from '../kit/controls';
import {
  clearPointSetting,
  setPointSetting,
  setRouteSetting,
  setSceneSetting,
  stopsLabel,
  type Command,
  type Refusal,
  type StopOwnKey,
} from '../store/command';
import type { Store } from '../store/store';

type Outcome = ReturnType<Store['dispatch']>;

/** The words a field shows for each refusal the store can give an edit, in the glossary's words. */
export const WORDS = {
  gestureOpen: 'Another change is in progress. Finish it, then try again.',
  gestureClosed: 'That change was ended elsewhere, so nothing was kept.',
  missing: 'This setting is no longer there.',
  nothingToUndo: 'There is nothing to undo.',
  nothingToRedo: 'There is nothing to redo.',
  notAPlayback: 'That is not a position or speed the player can take.',
} as const;

/** The words for `refusal`: the model's problems as its declarations word them, each a value the setting accepts. */
function wordsFor(refusal: Refusal): string {
  switch (refusal.why) {
    case 'invalid':
      return `Enter ${refusal.problems.map((problem) => problem.expected).join('; ')}.`;
    case 'gesture-open':
      return WORDS.gestureOpen;
    case 'gesture-closed':
      return WORDS.gestureClosed;
    case 'missing':
      return WORDS.missing;
    case 'nothing-to-undo':
      return WORDS.nothingToUndo;
    case 'nothing-to-redo':
      return WORDS.nothingToRedo;
    case 'not-a-playback':
      return WORDS.notAPlayback;
    case 'refused-edit':
      // A drawing edit's refusal (CORE-06); the settings never dispatch one. Not in WORDS, which D181 agreed word for word.
      return 'That change cannot be made on this route.';
  }
}

function resultOf(outcome: Outcome): Result {
  return outcome.ok ? outcome : { ok: false, why: wordsFor(outcome.refusal) };
}

/**
 * A `Setting` on `store` for one field of any kind (CORE-12 stage 2; a number until then): `read` finds the field's
 * value in the project held now (undefined when it is not there), and `change` makes the command that sets it. An edit
 * begins the store's gesture, named as the command names its step; with nothing held, none begins. A control over more
 * than one field, such as the head's colour (stage 4), is fitted the same way, here.
 */
function fitSetting<V>(
  store: Store,
  read: (project: Project) => V | undefined,
  change: (value: V) => Command,
): Setting<V> {
  return {
    read: () => read(store.getState().project),
    subscribe: (listener) => store.subscribe(listener),
    begin: (): Begun<V> => {
      const found = read(store.getState().project);
      if (found === undefined) return { ok: false, why: WORDS.missing };
      return beginOn(store, change(found).label, change);
    },
  };
}

/** The store's gesture begun under `label`, its edit setting the value through `change`. */
function beginOn<V>(store: Store, label: string, change: (value: V) => Command): Begun<V> {
  const begun = store.begin(label);
  if (!begun.ok) return { ok: false, why: wordsFor(begun.refusal) };
  const { gesture } = begun;
  return {
    ok: true,
    edit: {
      set: (next) => resultOf(gesture.apply(change(next))),
      commit: () => resultOf(gesture.commit()),
      cancel: () => resultOf(gesture.cancel()),
    },
  };
}

type SceneSettings = Scene['settings'];
type RouteSettings = Route['settings'];
/** One scene setting of any kind, such as the clock's fixed length (a number) or how its length is set (a choice). */
export function sceneSetting<M extends keyof SceneSettings, K extends keyof SceneSettings[M]>(
  store: Store,
  module: M,
  key: K,
): Setting<SceneSettings[M][K]> {
  return fitSetting(
    store,
    (project) => project.scene.settings[module][key],
    (value) => setSceneSetting(module, key, value),
  );
}

/** One setting of any kind on the route `routeId`, such as its line's thickness; none while that route is gone. */
export function routeSetting<M extends keyof RouteSettings, K extends keyof RouteSettings[M]>(
  store: Store,
  routeId: string,
  module: M,
  key: K,
): Setting<RouteSettings[M][K]> {
  return fitSetting(
    store,
    (project) => project.scene.routes.find((each) => each.id === routeId)?.settings[module][key],
    (value) => setRouteSetting(routeId, module, key, value),
  );
}

/** `first`, then `then` on what it gives, as one command named `label`: one undo step for two fields. */
function inTurn(label: string, first: Command, then: Command): Command {
  return {
    label,
    apply: (current, context) => {
      const after = first.apply(current, context);
      return 'why' in after ? after : then.apply(after, context);
    },
  };
}

/**
 * The head's colour on the route `routeId` as one colour control (D296): it holds FOLLOW while the head takes its
 * line's colour (`headColourFrom` 'line'), else the head's own colour. FOLLOW picked sets `headColourFrom` alone, so
 * the own colour, hidden meanwhile, keeps its value for a later return; a colour picked sets `headColourFrom` 'own' and
 * `headColour` in one command, so picking a swatch while following is one undo step. Each step is named as the head
 * colour's own is. Nothing held while that route is gone.
 */
export function headColourSetting(store: Store, routeId: string): Setting<string> {
  return fitSetting(
    store,
    (project) => {
      const lead = project.scene.routes.find((each) => each.id === routeId)?.settings.lead;
      if (lead === undefined) return undefined;
      return lead.headColourFrom === 'line' ? FOLLOW : lead.headColour;
    },
    (value) => {
      if (value === FOLLOW) return setRouteSetting(routeId, 'lead', 'headColourFrom', 'line');
      const colour = setRouteSetting(routeId, 'lead', 'headColour', value);
      return inTurn(colour.label, setRouteSetting(routeId, 'lead', 'headColourFrom', 'own'), colour);
    },
  );
}

type Point = Route['points'][number];
/** What a stop's field holds when it is its own: the field without its empty (null). */
type Own<K extends StopOwnKey> = NonNullable<Point[K]>;

/** Whose value a stop field shows over the selected stops: each stop's own (all the same), the route's, or a mix. */
type Whose = 'own' | 'as route' | 'mixed';

/**
 * A stop field's `Setting` over the selected stops (CORE-12 stage 2, D301): it reads each stop's own value where all
 * hold the same one, what an empty field draws (`asRoute`, read each time) where none holds one, and nothing (a mix)
 * otherwise; an edit sets the field on every selected stop as one step; `reset` empties it on all of them, so each
 * draws as an empty field does again ("reset to route"). `whose` says which, for the panel's "as route" line; `mixed`
 * tells a mix from a stop or route gone. `V` is what an edit sets (a stop's own value, never empty); `Shown` is what
 * `read` gives, wider where an empty field draws as nothing: a stop's picture, whose route may have none (null).
 */
export interface StopSetting<V, Shown = V> extends Omit<Setting<V>, 'read' | 'mixed'> {
  read(): Shown | undefined;
  mixed(): boolean;
  whose(): Whose | undefined;
  reset(): Result;
}

/**
 * The fitter for one stop field over `pointIds` on the route `routeId`. `asRoute` is what the field draws when a stop
 * holds none, as the feature's model reads it (`lookOf` in markers and labels): the route's own value for most fields,
 * none for a picture when the route has none, and a fixed value, not the route's, for the marker's rotation (upright)
 * and turn (0), which the route has no setting for (markers/model/look.ts). Nothing to show when the route or a stop is
 * gone, or no stop is selected.
 */
export function stopSetting<K extends StopOwnKey, A extends Point[K] = Own<K>>(
  store: Store,
  routeId: string,
  pointIds: readonly string[],
  key: K,
  asRoute: (route: Route) => A,
): StopSetting<Own<K>, Own<K> | A> {
  const found = (project: Project): { route: Route; values: Point[K][] } | undefined => {
    const route = project.scene.routes.find((each) => each.id === routeId);
    if (route === undefined || pointIds.length === 0) return undefined;
    const values: Point[K][] = [];
    for (const id of pointIds) {
      const point = route.points.find((each) => each.id === id);
      if (point === undefined) return undefined;
      values.push(point[key]);
    }
    return { route, values };
  };
  const whoseIn = (project: Project): Whose | undefined => {
    const here = found(project);
    if (here === undefined) return undefined;
    const [first, ...rest] = here.values;
    if (rest.some((value) => value !== first)) return 'mixed';
    return first === null ? 'as route' : 'own';
  };
  const read = (project: Project): Own<K> | A | undefined => {
    const here = found(project);
    const whose = whoseIn(project);
    if (here === undefined || whose === 'mixed') return undefined;
    const first = here.values[0];
    return first === null || first === undefined ? asRoute(here.route) : first;
  };
  return {
    read: () => read(store.getState().project),
    subscribe: (listener) => store.subscribe(listener),
    // A mix, or a field that draws as nothing, has no one value to begin from, yet a pick sets every stop; the edit's
    // step is named for the stops alone, so it begins wherever the stops are all there.
    begin: (): Begun<Own<K>> =>
      found(store.getState().project) === undefined
        ? { ok: false, why: WORDS.missing }
        : beginOn(store, stopsLabel(pointIds), (value: Own<K>) => setPointSetting(routeId, pointIds, key, value)),
    mixed: () => whoseIn(store.getState().project) === 'mixed',
    whose: () => whoseIn(store.getState().project),
    reset: () => resultOf(store.dispatch(clearPointSetting(routeId, pointIds, key))),
  };
}
