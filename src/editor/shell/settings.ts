// CORE-05, stage 4: the fitting of the store to the control kit. A control is handed a `Setting` (src/editor/kit/
// controls.ts): the value held, read from the store each time it is asked, and an edit scoped to one setting, which is
// the store's gesture with every value set through one command maker. The shell owns this wiring, as it owns dispatch,
// so a feature's panel is handed a `Setting` and never the store (the plan's rule 3). A refusal comes back in words a
// field can show; the model's own problems are passed on in the words its declarations give them.
// CORE-12, stage 4: the head's colour is one control over two route fields, `headColour` and `headColourFrom` (D296,
// the owner's criterion 4): its first option follows the line's colour, and a swatch picked while following sets both
// fields as one undo step, so one Undo puts back the following and the own colour together.
// CORE-12, stage 5a: the pause over the selected stops (`pauseSetting`, a plain stop field with no route value, so
// no `whose` and no `reset`; `pauseSecondsSetting` for the field, which shows seconds), its refusals in the stop
// panel's words (the route's total in hours and minutes, Joe's answer 4), and the markers' colour on the route as one
// control over `colourFrom` and `colour` (`markerColourSetting`, on the head colour's pattern).
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { HIDDEN_LINE, type Route, type Scene } from '../../core/model/scene';
import { setLinesHidden } from '../canvas/commands';
import { FOLLOW } from '../kit/choices';
import type { Begun, Result, Setting } from '../kit/controls';
import {
  clearPointSetting,
  setPointSetting,
  setRouteSetting,
  setSceneSetting,
  setStopPauses,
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
    case 'refused-order':
      // A point moved along its route (CORE-12 stage 6): the points list says why itself; the settings never move one.
      return 'That point cannot move that way along its route.';
    case 'unsaveable':
      // A picture chosen (CORE-20): Choose image says why itself; the settings never choose one.
      return 'That change would leave a project too large to save.';
  }
}

function resultOf(outcome: Outcome, words: (refusal: Refusal) => string = wordsFor): Result {
  return outcome.ok ? outcome : { ok: false, why: words(outcome.refusal) };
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

/**
 * The store's gesture begun under `label`, its edit setting the value through `change`; its refusals worded by
 * `words`, the shell's own words by default.
 */
function beginOn<V>(
  store: Store,
  label: string,
  change: (value: V) => Command,
  words: (refusal: Refusal) => string = wordsFor,
): Begun<V> {
  const begun = store.begin(label);
  if (!begun.ok) return { ok: false, why: words(begun.refusal) };
  const { gesture } = begun;
  return {
    ok: true,
    edit: {
      set: (next) => resultOf(gesture.apply(change(next)), words),
      commit: () => resultOf(gesture.commit(), words),
      cancel: () => resultOf(gesture.cancel(), words),
    },
  };
}

/** A size in pixels as one word, width first, such as `1920x1080`: what a choice of sizes picks from. */
export type SizeWord = `${number}x${number}`;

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

/** What the video's size is fitted as: the size as one choice, and its two sides as number fields. */
export interface VideoSizeSettings {
  readonly size: Setting<SizeWord>;
  readonly width: Setting<number>;
  readonly height: Setting<number>;
}

/**
 * The video's size (CORE-08 stage 4): `width` and `height`, each its own field and step, and `size`, the two as one
 * choice, so a size picked sets both in one undo step, as v3's presets did in one press. A size picked replaces what
 * was typed and refused in either field, as Reset to route does a stop's: both count it as one (`resets`,
 * kit/controls.ts), or a refused text would stay in view over the size just picked and stop the next export.
 */
export function videoSizeSettings(store: Store): VideoSizeSettings {
  let picked = 0;
  const side = (key: 'width' | 'height'): Setting<number> => ({
    ...sceneSetting(store, 'export', key), resets: () => picked,
  });
  const change = (word: SizeWord): Command => {
    const [width = NaN, height = NaN] = word.split('x').map(Number);
    const wide = setSceneSetting('export', 'width', width);
    return inTurn(wide.label, wide, setSceneSetting('export', 'height', height));
  };
  const size = fitSetting<SizeWord>(store, ({ scene }) => {
    const { width, height } = scene.settings.export;
    return `${width}x${height}`;
  }, change);
  return {
    width: side('width'),
    height: side('height'),
    size: {
      ...size,
      begin: () => {
        const begun = size.begin();
        if (!begun.ok) return begun;
        const { edit } = begun;
        // Counted before the store tells its listeners, so a field drawn again at the pick already gives up its text;
        // taken back if the store refuses the size, which tells no one.
        const set = (word: SizeWord): Result => {
          picked += 1;
          const result = edit.set(word);
          if (!result.ok) picked -= 1;
          return result;
        };
        return { ok: true, edit: { ...edit, set } };
      },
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

/**
 * Whether the lines `lineIds` of the route `routeId` show, as one switch (CORE-13.8, D308; the stop panel's "Line to
 * …"): on while every one shows, off while every one is hidden (its own colour `none`), none while they differ
 * (`mixed`). A press sets them all as one undo step named for what it does, "Hide line" or "Show line", as the line's
 * menu names it; so not `fitSetting`, which names a step after the value held. Nothing held while one is gone.
 */
export function lineShownSetting(store: Store, routeId: string, lineIds: readonly string[]): Setting<boolean> {
  // Read once for each route the store holds (Codex round 1 of CORE-19): the route's lines looked through once, by
  // id, not once for each line of the way; and a read of the same route, at every store notification, asks nothing.
  let seen: { readonly route: Route | undefined; readonly shown: boolean[] | undefined } | null = null;
  const shownIn = (project: Project): boolean[] | undefined => {
    const route = project.scene.routes.find((each) => each.id === routeId);
    if (seen !== null && seen.route === route) return seen.shown;
    const colours = new Map(route?.lines.map((line) => [line.id, line.colour]));
    const found = lineIds.map((lineId) => (colours.has(lineId) ? colours.get(lineId) !== HIDDEN_LINE : undefined));
    const shown = found.length === 0 || found.includes(undefined) ? undefined : found.map((each) => each === true);
    seen = { route, shown };
    return shown;
  };
  const read = () => {
    const shown = shownIn(store.getState().project);
    return shown === undefined || shown.some((each) => each !== shown[0]) ? undefined : shown[0];
  };
  return {
    read,
    mixed: () => {
      const shown = shownIn(store.getState().project);
      return shown !== undefined && shown.some((each) => each !== shown[0]);
    },
    subscribe: (listener) => store.subscribe(listener),
    begin: () => {
      if (shownIn(store.getState().project) === undefined) return { ok: false, why: WORDS.missing };
      // Named for a switch's press, which turns it from what it shows: from on, Hide; from off or a mix, Show.
      const label = setLinesHidden(routeId, lineIds, read() === true).label;
      return beginOn(store, label, (on: boolean) => setLinesHidden(routeId, lineIds, !on));
    },
  };
}

/**
 * The markers' colour on the route `routeId` as one colour control (CORE-12 stage 5a, the stop panel with no stop
 * chosen; CORE-13's D302 answer): it holds FOLLOW while the markers take the route's line colour (`colourFrom`
 * 'line'), else the markers' own colour. As the head's (`headColourSetting`): FOLLOW picked sets `colourFrom` alone,
 * the own colour kept for a later return; a colour picked sets `colourFrom` 'own' and `colour` in one command, one
 * undo step. Each step is named as the markers' own settings are. Nothing held while that route is gone.
 */
export function markerColourSetting(store: Store, routeId: string): Setting<string> {
  return fitSetting(
    store,
    (project) => {
      const markers = project.scene.routes.find((each) => each.id === routeId)?.settings.markers;
      if (markers === undefined) return undefined;
      return markers.colourFrom === 'line' ? FOLLOW : markers.colour;
    },
    (value) => {
      if (value === FOLLOW) return setRouteSetting(routeId, 'markers', 'colourFrom', 'line');
      const colour = setRouteSetting(routeId, 'markers', 'colour', value);
      return inTurn(colour.label, setRouteSetting(routeId, 'markers', 'colourFrom', 'own'), colour);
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
  /** How many Resets this setting has taken, so a field over it gives up text typed before one (controls.ts). */
  resets(): number;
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
  let resets = 0;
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
    // Counted before the store tells its listeners, so a field drawn again at the Reset already gives up its text; and
    // only where a stop holds its own value, so a Reset with nothing to empty counts nothing, not even while the store
    // is asked (Codex round 2 of stage 5a, CORE-12.40). Taken back should the store still refuse it (a gesture open),
    // which tells no one, so the page never draws it.
    reset: () => {
      const here = found(store.getState().project);
      const empties = here !== undefined && here.values.some((value) => value !== null);
      if (empties) resets += 1;
      const result = resultOf(store.dispatch(clearPointSetting(routeId, pointIds, key)));
      if (empties && !(result.ok && result.changed)) resets -= 1;
      return result;
    },
    resets: () => resets,
  };
}

/** What the pause field says of a pause outside one stop's range (CORE-12 stage 5a; LIMITS.pauseMs, 10 minutes). */
export const PAUSE_RANGE = `A pause is 0 to ${String(LIMITS.pauseMs / 1000)} seconds (10 minutes).`;

/**
 * What the pause field says of seconds finer than the model holds (whole milliseconds), so a pause is never rounded
 * unseen: the design words only the range and the total, so these words are the build's (stage 5a).
 */
export const PAUSE_PRECISION = 'A pause is in seconds to at most three decimal places, such as 1.5 or 0.25.';

const MINUTE_MS = 60_000;

/**
 * The words for the route's pauses together past their limit (the model's `total` rule, LIMITS.routePausesMs), from
 * the model's own numbers in hours and minutes (Joe's answer 4, "Several stops and total only"), such as "Stops’
 * pauses on a route add up to at most 24 hours; this would make 25 h 10 min." The total is rounded up to the minute,
 * so a total only just past the limit never reads as the limit itself.
 */
export function pauseTotalWords(totalMs: number): string {
  const minutes = Math.ceil(totalMs / MINUTE_MS);
  const limit = LIMITS.routePausesMs / (60 * MINUTE_MS);
  const made = `${String(Math.floor(minutes / 60))} h ${String(minutes % 60)} min`;
  return `Stops’ pauses on a route add up to at most ${String(limit)} hours; this would make ${made}.`;
}

/**
 * The pause's refusals in the stop panel's words: the route's total (the `total` problem, its received total in
 * milliseconds) in hours and minutes, one stop's range as the field's range, a part of a millisecond as the field's
 * precision; any other refusal in the shell's own words.
 */
function pauseWordsFor(refusal: Refusal): string {
  if (refusal.why !== 'invalid') return wordsFor(refusal);
  const total = refusal.problems.find((problem) => problem.rule === 'total');
  if (total !== undefined) return pauseTotalWords(Number(total.received));
  const own = refusal.problems.find((problem) => problem.path.endsWith('.pauseMs'));
  if (own?.rule === 'range') return PAUSE_RANGE;
  if (own?.rule === 'integer') return PAUSE_PRECISION;
  return wordsFor(refusal);
}

/**
 * The pause over the selected stops (CORE-12 stage 5a): a `Setting` in milliseconds, as the model holds it, that always
 * says whether the stops differ. No `whose` and no `reset`: the pause is a plain stop field with no route value.
 */
export interface PauseSetting extends Omit<Setting, 'mixed'> {
  mixed(): boolean;
}

/**
 * The pause of the stops `pointIds` on the route `routeId`, in milliseconds (CORE-12 stage 5a, Joe's answer 4): it
 * reads the pause all of them hold, nothing while they differ (`mixed`) or while the route or a stop is gone or none
 * is selected; an edit sets every one of them as one undo step (`setStopPauses`). A pause past one stop's range, or
 * pauses past the route's total, are refused in the panel's words (`PAUSE_RANGE`, `pauseTotalWords`), nothing changed.
 */
export function pauseSetting(store: Store, routeId: string, pointIds: readonly string[]): PauseSetting {
  const values = (project: Project): number[] | undefined => {
    const route = project.scene.routes.find((each) => each.id === routeId);
    if (route === undefined || pointIds.length === 0) return undefined;
    const found: number[] = [];
    for (const id of pointIds) {
      const point = route.points.find((each) => each.id === id);
      if (point === undefined) return undefined;
      found.push(point.pauseMs);
    }
    return found;
  };
  const differ = (found: readonly number[]): boolean => found.some((value) => value !== found[0]);
  return {
    read: () => {
      const found = values(store.getState().project);
      return found === undefined || differ(found) ? undefined : found[0];
    },
    subscribe: (listener) => store.subscribe(listener),
    begin: (): Begun<number> =>
      values(store.getState().project) === undefined
        ? { ok: false, why: WORDS.missing }
        : beginOn(
            store,
            stopsLabel(pointIds),
            (value: number) => setStopPauses(routeId, pointIds, value),
            pauseWordsFor,
          ),
    mixed: () => {
      const found = values(store.getState().project);
      return found !== undefined && differ(found);
    },
  };
}

/** Why `seconds` cannot be a pause, in the field's words, or null when it can (0 to 600, whole milliseconds). */
function pauseSecondsProblem(seconds: number): string | null {
  if (seconds < 0 || seconds * 1000 > LIMITS.pauseMs) return PAUSE_RANGE;
  // Whole milliseconds are those whose thousandths, divided back, give the very seconds handed: so 1.005, whose product
  // is 1004.9999999999999, is taken, and 1.0000000001 refused, where a tolerance on the product took it as 1 s (Codex
  // round 2 of stage 5a, CORE-12.41; A70). The field hands what it parses from the text typed, so this is exact.
  return Math.round(seconds * 1000) / 1000 === seconds ? null : PAUSE_PRECISION;
}

/**
 * `pause` in seconds, for the pause field (CORE-12 stage 5a, A64: seconds with up to three decimals, whole
 * milliseconds): it reads the milliseconds held as seconds, and an edit refuses seconds outside 0 to 600
 * (`PAUSE_RANGE`) or finer than a millisecond (`PAUSE_PRECISION`) before the store is asked, so the field never shows
 * the model's milliseconds, then sets the whole milliseconds they are. The mix, the total's words and the one undo
 * step are `pause`'s.
 */
export function inSeconds(pause: PauseSetting): PauseSetting {
  return {
    read: () => {
      const ms = pause.read();
      return ms === undefined ? undefined : ms / 1000;
    },
    subscribe: (listener) => pause.subscribe(listener),
    begin: (): Begun<number> => {
      const begun = pause.begin();
      if (!begun.ok) return begun;
      const { edit } = begun;
      return {
        ok: true,
        edit: {
          set: (seconds) => {
            const why = pauseSecondsProblem(seconds);
            // `+ 0` writes a minus zero as 0.
            return why === null ? edit.set(Math.round(seconds * 1000) + 0) : { ok: false, why };
          },
          commit: () => edit.commit(),
          cancel: () => edit.cancel(),
        },
      };
    },
    mixed: () => pause.mixed(),
  };
}

/** The pause field's `Setting`: the stops' pause (`pauseSetting`) in seconds (`inSeconds`). */
export function pauseSecondsSetting(store: Store, routeId: string, pointIds: readonly string[]): PauseSetting {
  return inSeconds(pauseSetting(store, routeId, pointIds));
}
