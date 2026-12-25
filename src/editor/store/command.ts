// CORE-05: every change to the project is a command (the plan's §8, A19): a typed value with the words of its undo step
// and a pure `apply` from what is now to what comes next. There is no string-event bus and no setter round the store:
// the store runs a command, then checks the scene it gives with CORE-01's declarations (`checkScene`), so no range,
// choice or rule is declared twice. A command reads no clock and no random source; a new id comes from the injected
// `nextId` (CORE-01's hand-over). A command changes only what it names, keeping every other value and key order as it
// was, so the project after a set of edits never depends on their order (DEF-10's lesson).
import type { Project } from '../../adapters/io/format';
import { writtenFile, type FileProblem } from '../../adapters/io/written';
import { NO_ADDED, type Added } from '../../core/model/added';
import type { EditRefusal } from '../../core/model/commands/graph';
import type { OrderRefusal } from '../../core/model/commands/order';
import type { Checked } from '../../core/schema/check';
import { checkScene, newRoute, type IdSource, type Route, type Scene } from '../../core/model/scene';
import type { Selection } from './selection';

/** What a command reads and gives: the project and the selection. */
export interface Current {
  readonly project: Project;
  readonly selection: Selection;
}

type Problems = Extract<Checked<Scene>, { ok: false }>['problems'];

/** Why the store changed nothing. */
export type Refusal =
  | { readonly why: 'gesture-open' | 'gesture-closed' | 'nothing-to-undo' | 'nothing-to-redo' | 'not-a-playback' }
  | { readonly why: 'missing'; readonly what: string }
  | { readonly why: 'invalid'; readonly problems: Problems }
  /** A drawing edit the route could not take (CORE-06): the core's own refusal, naming what it refused. */
  | { readonly why: 'refused-edit'; readonly refusal: EditRefusal }
  /** A point the points list could not move along its route (CORE-12 stage 6): the core's own refusal, naming why. */
  | { readonly why: 'refused-order'; readonly refusal: OrderRefusal }
  /** A picture chosen that would leave a project Save refuses (CORE-20, Codex round 1): Save's own finding, said. */
  | { readonly why: 'unsaveable'; readonly problem: FileProblem };

interface CommandContext {
  readonly nextId: IdSource;
  /** The added features the store was given, for a command that checks a project itself; none when left out. */
  readonly known?: Added;
}

export interface Command {
  /** The undo step's words when the command is dispatched alone, such as "Move point". */
  readonly label: string;
  readonly apply: (current: Current, context: CommandContext) => Current | Refusal;
}

type SceneSettings = Scene['settings'];
type RouteSettings = Route['settings'];
type Point = Route['points'][number];
type Picture = Project['images'][number];

/** `record` with `key` set to `value`, every other key kept in its place. */
function withKey<T extends object, K extends keyof T>(record: T, key: K, value: T[K]): T {
  return { ...record, [key]: value };
}

function withScene(current: Current, scene: Scene): Current {
  return { project: { ...current.project, scene }, selection: current.selection };
}

function changeRoute(current: Current, routeId: string, change: (route: Route) => Route | Refusal): Current | Refusal {
  const routes = current.project.scene.routes;
  const route = routes.find((each) => each.id === routeId);
  if (route === undefined) return { why: 'missing', what: `route ${routeId}` };
  const changed = change(route);
  if ('why' in changed) return changed;
  return withScene(current, { ...current.project.scene, routes: routes.map((each) => (each === route ? changed : each)) });
}

/** One scene setting, such as the clock's fixed length: one module's one field. */
export function setSceneSetting<M extends keyof SceneSettings, K extends keyof SceneSettings[M]>(
  module: M,
  key: K,
  value: SceneSettings[M][K],
): Command {
  return {
    label: `Change the ${module} settings`,
    apply: (current) => {
      const settings = current.project.scene.settings;
      const scene = { ...current.project.scene, settings: withKey(settings, module, withKey(settings[module], key, value)) };
      return withScene(current, scene);
    },
  };
}

/** One route setting, such as the line's width: one module's one field on one route. */
export function setRouteSetting<M extends keyof RouteSettings, K extends keyof RouteSettings[M]>(
  routeId: string,
  module: M,
  key: K,
  value: RouteSettings[M][K],
): Command {
  return {
    label: `Change the ${module} settings`,
    apply: (current) =>
      changeRoute(current, routeId, (route) => {
        const settings = route.settings;
        return { ...route, settings: withKey(settings, module, withKey(settings[module], key, value)) };
      }),
  };
}

/** A new, empty route at the end of the list, at its default settings, and selected. */
export function addRoute(): Command {
  return {
    label: 'Add route',
    apply: (current, { nextId }) => {
      const route = newRoute(nextId);
      const scene = { ...current.project.scene, routes: [...current.project.scene.routes, route] };
      return { project: { ...current.project, scene }, selection: { route: route.id, points: [] } };
    },
  };
}

/**
 * The route gone, with its points and lines. Where it was the one chosen, the route after it is chosen, else the one
 * before (CORE-07 stage 5): with none chosen the canvas works on the scene's first route, which nobody picked.
 */
export function removeRoute(routeId: string): Command {
  return {
    label: 'Delete route',
    apply: (current) => {
      const routes = current.project.scene.routes;
      const at = routes.findIndex((route) => route.id === routeId);
      if (at < 0) return { why: 'missing', what: `route ${routeId}` };
      const scene = { ...current.project.scene, routes: routes.filter((route) => route.id !== routeId) };
      const next = routes[at + 1] ?? routes[at - 1];
      if (current.selection.route !== routeId || next === undefined) return withScene(current, scene);
      return { ...withScene(current, scene), selection: { route: next.id, points: [] } };
    },
  };
}

/** One point moved to `at`, in image fractions: a drag applies one of these per move, inside one gesture. */
export function movePoint(routeId: string, pointId: string, at: Pick<Point, 'x' | 'y'>): Command {
  return {
    label: 'Move point',
    apply: (current) =>
      changeRoute(current, routeId, (route) => {
        const point = route.points.find((each) => each.id === pointId);
        if (point === undefined) return { why: 'missing', what: `point ${pointId}` };
        const moved = { ...point, x: at.x, y: at.y };
        return { ...route, points: route.points.map((each) => (each === point ? moved : each)) };
      }),
  };
}

/**
 * The stop's own fields that are empty unless set (D301, D303): the marker's and the label's. Empty means as the route
 * for each but the marker's rotation and turn, which have no route value: empty is upright (`fixed`) and a turn of 0
 * (look.ts). CORE-12 stage 2: the stop panel sets one of them on every selected stop, or clears it back to empty.
 */
export type StopOwnKey = {
  [K in keyof Point]-?: null extends Point[K] ? (K extends `marker${string}` | `label${string}` ? K : never) : never;
}[keyof Point];

/**
 * `key` set to `value` (a stop's own value) or emptied (`null`, as the route) on each of `pointIds` on one route; or,
 * for the pause (CORE-12 stage 5a), its plain value, which is never empty.
 */
function changeStops<K extends StopOwnKey | 'pauseMs'>(
  label: string,
  routeId: string,
  pointIds: readonly string[],
  key: K,
  value: Point[K],
): Command {
  return {
    label,
    apply: (current) =>
      changeRoute(current, routeId, (route) => {
        if (pointIds.length === 0) return { why: 'missing', what: 'a selected stop' };
        const wanted = new Set(pointIds);
        const found = route.points.filter((point) => wanted.has(point.id));
        const lost = pointIds.find((id) => !found.some((point) => point.id === id));
        if (lost !== undefined) return { why: 'missing', what: `point ${lost}` };
        return { ...route, points: route.points.map((point) => (wanted.has(point.id) ? withKey(point, key, value) : point)) };
      }),
  };
}

/** The undo step's name for setting a field on `pointIds`, whatever the value (the stop fitter begins its edit on it). */
export function stopsLabel(pointIds: readonly string[]): string {
  return pointIds.length > 1 ? 'Change the selected stops' : 'Change the stop';
}

/** One stop field set to the stop's own `value` on every one of `pointIds` (the selected stops), as one undo step. */
export function setPointSetting<K extends StopOwnKey>(
  routeId: string,
  pointIds: readonly string[],
  key: K,
  value: NonNullable<Point[K]>,
): Command {
  return changeStops(stopsLabel(pointIds), routeId, pointIds, key, value);
}

/** One stop field emptied on every one of `pointIds` ("reset to route"): the route's value again, or upright and 0. */
export function clearPointSetting<K extends StopOwnKey>(routeId: string, pointIds: readonly string[], key: K): Command {
  return changeStops('Reset to route', routeId, pointIds, key, null);
}

/**
 * CORE-12, stage 5a: the pause set to `pauseMs` on every one of `pointIds` (the selected stops), as one undo step named
 * as the stop fields' are. The pause is a plain field with no route value (D301 reaches only the marker and label), so
 * it is not a `StopOwnKey` and is never emptied. The route's pauses together are held to their limit by the model's
 * own rule (`PAUSES_IN_ALL`, LIMITS.routePausesMs), checked by the store after the command, so a breach is refused as
 * `invalid` with the `total` problem and nothing changes; one stop's range is the declaration's (PAUSE_SETTINGS).
 */
export function setStopPauses(routeId: string, pointIds: readonly string[], pauseMs: number): Command {
  return changeStops(stopsLabel(pointIds), routeId, pointIds, 'pauseMs', pauseMs);
}

/**
 * CORE-20: the pictures a project keeps when a new background is chosen: all but the old background (the first), and
 * that one too while the scene still names it (a head's or a stop's own picture). Whether it is named is asked of the
 * scene's own declarations, `checkScene` without its id, so no list of the fields that name a picture is kept here
 * beside theirs; `known` declares the added features, without which a scene holding one would read as naming it. The
 * chooser admits the new picture beside these (src/editor/shell/pictureLogic.ts): one rule for both.
 */
export function picturesKept(project: Project, known: Added = NO_ADDED): readonly Picture[] {
  const [background, ...rest] = project.images;
  if (background === undefined) return rest;
  const named = !checkScene(project.scene, rest.map((image) => image.id), known).ok;
  return named ? project.images : rest;
}

/**
 * CORE-20, Choose image: `image` first in the project's pictures, so it is the background (`backgroundOf`), with a new
 * id; the old background kept only as `picturesKept` says; and Show image turned on in the same step, as v3 showed a
 * picture chosen while hidden (UI-08), so one Undo takes back both. The routes are untouched: their places are
 * fractions of the picture, so they stand where they were on the new one. Admission (types, sizes, totals, decoding)
 * is io's, run by the chooser before this is dispatched; the store's check still holds every reference. A project Save
 * would refuse with the picture (written.ts: its pictures' count, project.json's bytes, Open's limits) is refused
 * here, `unsaveable`, so choosing never leaves one that Save and autosave cannot keep.
 */
export function choosePicture(image: Omit<Picture, 'id'>): Command {
  return {
    label: 'Choose image',
    apply: (current, { nextId, known }) => {
      const { project } = current;
      const settings = project.scene.settings;
      const background = withKey(settings.background, 'showImage', true);
      const scene = { ...project.scene, settings: withKey(settings, 'background', background) };
      const chosen = { id: nextId(), type: image.type, bytes: image.bytes };
      const next = { scene, images: [chosen, ...picturesKept(project, known)] };
      // Codex round 1, finding 1: measured as Save measures it, its new id included, so a saveable project stays so.
      const written = writtenFile(next, known);
      if (!written.ok) return { why: 'unsaveable', problem: written.problem };
      return { project: next, selection: current.selection };
    },
  };
}
