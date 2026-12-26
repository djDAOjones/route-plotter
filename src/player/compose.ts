// CORE-04: the one composer (the plan's §8, four stages), shared by every frame that is drawn. It is given the scene,
// a time, a seed, the frame's size and a few neutral extras (the picture, a further zoom and pan, overlays, a blank
// surface); it is never told who asks, so whoever does gets the same picture of the same moment. A frame is a function
// of the time, the scene and the seed: no clock is read, nothing random is drawn, nothing is kept from an earlier
// frame but what a frozen route gives: its timeline (routeTimeline, CORE-15), and by that timeline the waits asked of
// it (routeTiming) and which of its points and lines hold added settings (indexOf), each the one a fresh build gives. A
// module whose evaluation fails or throws draws nothing that frame; its report is passed on, never thrown.
//
// The core's modules run on every route and scene; an added feature (FEAT-08) only where its settings are held, after
// the core's, in catalogue order. Each is bound to what its own contract gives it (`Bound`), and from there on the
// stages treat both alike.
import { isolated, type DrawContext } from '../adapters/render/context';
import { LAYERS, type Drawings, type Frame, type Layer } from '../adapters/render/layers';
import type { Overlay, Screen } from '../adapters/render/overlays';
import { renderScale } from '../adapters/render/scale';
import { contentTime } from '../core/clock/clock';
import { LIMITS } from '../core/config/limits';
import type { AddedRouteView, Evaluation, TravellerRef, View } from '../core/feature/contract';
import { canvasToImage, imageBounds, imageToCanvas, type ImageBounds, type Size } from '../core/geometry/transform';
import { aspectOf, type ImagePoint } from '../core/geometry/units';
import { settingsOn } from '../core/model/added';
import type { Route, Scene } from '../core/model/scene';
import { group, type AddedValues, type GroupField } from '../core/schema/field';
import { contentEndMs, type Part } from '../core/timing/sceneLength';
import { keeper, leadAt, routeTimeline, type Timeline } from '../core/timing/timeline';
import { CATALOGUE, type Catalogue } from '../features/catalogue';

/** A blank surface the frame's size, and the same surface as an image to draw from: the background mask's. */
export interface Surface {
  readonly context: DrawContext;
  readonly image: CanvasImageSource;
}

/** The background image: its size, by which the scene measures, and what to draw, when the caller has it. */
interface Picture extends Size {
  /** A browser image the caller supplies; with none, the picture is placed but not drawn. */
  readonly source?: CanvasImageSource;
}

/** A further zoom about the frame's centre, then a pan in canvas pixels, after the scene's own view. */
interface Viewing {
  readonly zoom: number;
  readonly panX: number;
  readonly panY: number;
}

export interface FrameRequest {
  readonly scene: Scene;
  /** The scene's time, holds included (src/core/clock). */
  readonly sceneMs: number;
  readonly seed: number;
  /** The frame in canvas pixels. */
  readonly size: Size;
  /** The background image; with none, the scene measures as a square. */
  readonly image: Picture | null;
  readonly surface: (size: Size) => Surface;
  readonly viewing?: Viewing;
  readonly overlays?: readonly Overlay[];
  /** The pictures modules draw besides the background, by the name a module gives (an image head's), decoded. */
  readonly images?: ReadonlyMap<string, CanvasImageSource>;
  /** Canvas pixels to a CSS pixel: the editor's preview alone sets it, and the frame carries it as given (FINDING-272). */
  readonly pixelRatio?: number;
  /** The colour behind everything drawn, for a caller whose frames hold no transparency; with none, clear. */
  readonly behind?: string;
  /** Whether the viewer asked for less motion, which added features are told (FEAT-08); with none, they did not. */
  readonly lessMotion?: boolean;
}

/** A module that drew nothing this frame, and why. */
export interface FrameReport {
  readonly routeId: string | null;
  readonly featureId: string;
  readonly reason: string;
}

interface Evaluated {
  readonly routeId: string | null;
  readonly featureId: string;
  readonly layers: Drawings<unknown> | undefined;
  readonly value: unknown;
}

type Fail = (routeId: string | null, featureId: string, reason: string) => void;

/** What the content's end depends on: a frame's inputs, less its moment and where it is drawn (D174). */
export type ContentRequest = Pick<FrameRequest, 'scene' | 'seed' | 'size' | 'image'>;

/** What every stage shares: the request, the modules, the frame's render scale and the image's aspect. */
interface Run<R extends ContentRequest = FrameRequest> {
  readonly request: R;
  readonly catalogue: Catalogue;
  readonly scale: number;
  readonly aspect: number;
  readonly fail: Fail;
}

const SQUARE: Size = { width: 1, height: 1 };
const NO_VIEWING: Viewing = { zoom: 1, panX: 0, panY: 0 };
const UNMOVED = [1, 0, 0, 1, 0, 0] as const;

const reasonOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

function attempt<R>(run: () => Evaluation<R>): Evaluation<R> {
  try {
    return run();
  } catch (error) {
    return { ok: false, reason: reasonOf(error) };
  }
}

/** `hash(seed, route, module)` by FNV-1a: each module's own seed, the same every frame. */
function seedFor(seed: number, routeId: string, featureId: string): number {
  let hash = 0x811c9dc5;
  for (const char of `${seed}\u0000${routeId}\u0000${featureId}`) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

const sound = (n: number, least: number): boolean => Number.isFinite(n) && n > least;

/** A route's moment: the content's time, the lead there and, for added features, the viewer's wish. */
interface Moment {
  readonly timeMs: number;
  readonly lead: ReturnType<typeof leadAt>;
  readonly lessMotion: boolean;
}

/** A module, core or added, with what its contract gives it whatever the moment: what the stages below ask of it. */
interface Bound {
  readonly id: string;
  readonly layers: Drawings<unknown> | undefined;
  end(): Part | null;
}

interface BoundRoute extends Bound {
  evaluate(moment: Moment): Evaluation<unknown>;
  readonly positionAt?: (moment: Moment) => ImagePoint | null;
  readonly markerScales?: (value: unknown) => ReadonlyMap<string, number>;
}

/** What a scene module is given for a moment, besides its basis; `travellerAt` answers for the refs it is made with. */
interface SceneMoment {
  readonly timeMs: number;
  readonly travellerAt: (allowed: readonly TravellerRef[]) => (ref: TravellerRef, timeMs: number) => ImagePoint | null;
  readonly contentEndMs: number;
  readonly lessMotion: boolean;
  /** What places the picture so far: the core's modules run first, so an added one is told the frame's own. */
  readonly placement: number;
}

interface BoundScene extends Bound {
  evaluate(moment: SceneMoment): Evaluation<unknown>;
  readonly view?: (value: unknown) => View | undefined;
  readonly placement?: (value: unknown) => number | undefined;
}

/** A route with its modules: what the scene's modules follow. */
interface RouteRun {
  readonly route: Route;
  readonly timeline: Timeline;
  readonly view: AddedRouteView;
  /** The route's points and lines that hold added settings, by id. */
  readonly held: ReturnType<typeof indexOf>;
  readonly modules: readonly BoundRoute[];
}

/** Each module bound, or a report for one that cannot be, such as one that cannot name its settings. */
function boundTo<F extends { readonly id: string }, B>(
  routeId: string | null,
  features: readonly F[],
  fail: Fail,
  bind: (feature: F) => B,
): B[] {
  return features.flatMap((feature) => {
    const bound = attempt(() => ({ ok: true, value: bind(feature) }));
    if (bound.ok) return [bound.value];
    fail(routeId, feature.id, bound.reason);
    return [];
  });
}

/**
 * The added features a route or the scene holds, in catalogue order, each with its settings: the held object itself.
 */
function heldBy<F extends { readonly id: string }>(
  holder: { readonly features?: AddedValues },
  features: readonly F[] = [],
) {
  const { features: held } = holder;
  if (held === undefined) return [];
  return features.flatMap((feature) => {
    const settings = Object.hasOwn(held, feature.id) ? held[feature.id] : undefined;
    return settings === undefined ? [] : [{ id: feature.id, feature, settings }];
  });
}

type Holder = { readonly id: string; readonly features?: AddedValues };

const holders = (list: readonly Holder[]): ReadonlyMap<string, Holder> =>
  new Map(list.flatMap((each) => (each.features === undefined ? [] : [[each.id, each] as const])));

const keptPoints = keeper<ReadonlyMap<string, Holder>>();
const keptLines = keeper<ReadonlyMap<string, Holder>>();
const NOTHING_KEPT = group({ of: {}, description: 'Nothing: the feature keeps no settings there.' });

/**
 * A route's points and lines that hold added settings, by id, so that a feature asking of each of 10,000 points walks
 * the list once: found when first asked for, and kept while the route is the same frozen one, as its timeline is.
 */
function indexOf({ points, lines }: Pick<Route, 'points' | 'lines'>, timeline: Timeline) {
  let onPoints: ReadonlyMap<string, Holder> | undefined;
  let onLines: ReadonlyMap<string, Holder> | undefined;
  return {
    point: (id: string) => (onPoints ??= keptPoints(timeline, [points], () => holders(points))).get(id),
    line: (id: string) => (onLines ??= keptLines(timeline, [lines], () => holders(lines))).get(id),
  };
}

/** A route as the player times it: its timeline, and each feature whose waits could not be had, with why. */
interface RouteTiming {
  readonly timeline: Timeline;
  readonly failed: readonly { readonly featureId: string; readonly reason: string }[];
}

const keptTiming = keeper<RouteTiming>();

/** A feature's settings on each point and line of a route, by id: what its contract calls `own`. */
function ownOf(held: ReturnType<typeof indexOf>, id: string, onPoints: GroupField, onLines: GroupField) {
  return {
    point: (pointId: string) => settingsOn(held.point(pointId), id, onPoints),
    line: (lineId: string) => settingsOn(held.line(lineId), id, onLines),
  };
}

/**
 * A declaration's defaults as a keeper reads them: one frozen object for each declaration. For one whose defaults
 * cannot be had, the declaration itself, which is not frozen, so nothing is kept and the asking reports why each frame.
 */
function defaultsRead(id: string, declared: GroupField = NOTHING_KEPT): unknown {
  const known = attempt(() => ({ ok: true, value: settingsOn(undefined, id, declared) }));
  return known.ok ? known.value : declared;
}

const shapeOf = ({ points, lines, leadStart, marks }: Route) => ({ points, lines, leadStart, marks });

/**
 * A route's timeline as every frame and the exported page's words time it (FEAT-08): the core's own (`routeTimeline`),
 * unless an added feature the route holds asks the lead to wait at stops (`pauses`, FEAT-10's ripple). Then each stop
 * takes the longest of its own pause and the waits asked for it, and the timeline is the core's of a copy of the route
 * whose stops hold those pauses. The copy is frozen where it is new, so `routeTimeline` keeps its timeline as it keeps
 * any frozen route's, and the modules' set-ups with it. The waits are asked for once for a frozen route, and kept by
 * its own timeline with any failure, which every frame then reports: a feature whose asking throws lengthens nothing.
 * A wait that is no time, or at no stop, is not taken, and one past the longest pause a stop may have
 * (`LIMITS.pauseMs`) is taken as that; where none lengthens a pause the timeline is the route's own.
 * Only the timing reads the copy: the route's shape, as every module is given it, stays the scene's own lists.
 */
export function routeTiming(route: Route, aspect: number, catalogue: Catalogue = CATALOGUE): RouteTiming {
  const plain = routeTimeline(route, aspect);
  const asking = heldBy(route, catalogue.added?.route).filter(({ feature }) => feature.pauses !== undefined);
  if (asking.length === 0) return { timeline: plain, failed: [] };
  // What the asking reads: the route, and of each feature its function and the defaults it is told where a point or a
  // line holds nothing. Not the features, which are not frozen.
  const reads = [
    route,
    ...asking.flatMap(({ id, feature: { pauses, pointSettings, lineSettings } }) =>
      [id, pauses, defaultsRead(id, pointSettings), defaultsRead(id, lineSettings)]),
  ];
  return keptTiming(plain, reads, () => {
    const held = indexOf(route, plain);
    const shape = shapeOf(route);
    const waits = new Map<string, number>();
    const failed: { featureId: string; reason: string }[] = [];
    for (const { id, feature, settings } of asking) {
      // Taken off the feature, so that it is called with no `this`, as its contract says.
      const { pauses, pointSettings = NOTHING_KEPT, lineSettings = NOTHING_KEPT } = feature;
      const input = { settings, core: route.settings, own: ownOf(held, id, pointSettings, lineSettings), shape };
      const asked = attempt(() => ({ ok: true, value: [...(pauses?.(input) ?? [])] }));
      if (!asked.ok) {
        failed.push({ featureId: id, reason: asked.reason });
        continue;
      }
      for (const [pointId, waitMs] of asked.value) {
        if (!Number.isFinite(waitMs)) continue;
        // No longer than an author may type, so that no feature can make a scene endless.
        const capped = Math.min(waitMs, LIMITS.pauseMs);
        if (capped > (waits.get(pointId) ?? 0)) waits.set(pointId, capped);
      }
    }
    let longer = false;
    const points = route.points.map((point) => {
      const waitMs = waits.get(point.id) ?? 0;
      if (point.kind !== 'stop' || waitMs <= point.pauseMs) return point;
      longer = true;
      return Object.freeze({ ...point, pauseMs: waitMs });
    });
    if (!longer) return { timeline: plain, failed };
    const waiting = { ...route, points };
    Object.freeze(points);
    Object.freeze(waiting);
    return { timeline: routeTimeline(waiting, aspect), failed };
  });
}

const names = (allowed: readonly TravellerRef[], ref: TravellerRef): boolean =>
  allowed.some((each) => each.routeId === ref.routeId && each.featureId === ref.featureId);

/** The route and the module a reference names, when that module offers a position; null for any other or none. */
function travellerOf(routes: readonly RouteRun[], allowed: readonly TravellerRef[], ref: TravellerRef) {
  if (!names(allowed, ref)) return null;
  const owner = routes.find((each) => each.route.id === ref.routeId);
  const module = owner?.modules.find((each) => each.id === ref.featureId);
  if (owner === undefined || module?.positionAt === undefined) return null;
  return { owner, module, positionAt: module.positionAt };
}

function runOf<R extends ContentRequest>(request: R, catalogue: Catalogue, fail: Fail): Run<R> {
  return { request, catalogue, scale: renderScale(request.size, request.scene.settings.graphics.scale), aspect: aspectOf(request.image), fail };
}

/**
 * 1a. What depends on the scene and not on the moment: each route's view and its modules, and every module's end, which
 * give the content's end. A frame and the transport read it here alike (D174), so what plays is as long as what is drawn.
 */
function contentStage(run: Run<ContentRequest>) {
  const { request, catalogue, scale, aspect, fail } = run;
  const { scene, seed } = request;
  const routes = scene.routes.map((route): RouteRun => {
    const { timeline, failed } = routeTiming(route, aspect, catalogue);
    for (const { featureId, reason } of failed) fail(route.id, featureId, reason);
    const view = { shape: shapeOf(route), timeline };
    const core = boundTo(route.id, catalogue.route, fail, (feature): BoundRoute => {
      const settings = feature.select(route.settings);
      const basis = { settings, route: view, seed: seedFor(seed, route.id, feature.id), scale };
      const { traveller } = feature;
      return {
        id: feature.id,
        layers: feature.layers,
        end: () => feature.end(basis),
        evaluate: ({ timeMs, lead }) => feature.evaluate({ ...basis, timeMs, lead }),
        ...(traveller && { positionAt: ({ timeMs, lead }) => traveller.positionAt({ ...basis, timeMs, lead }) }),
      };
    });
    const held = indexOf(route, timeline);
    const adding = heldBy(route, catalogue.added?.route);
    const added = boundTo(route.id, adding, fail, ({ id, feature, settings }): BoundRoute => {
      const { pointSettings = NOTHING_KEPT, lineSettings = NOTHING_KEPT, traveller } = feature;
      const own = ownOf(held, id, pointSettings, lineSettings);
      const mine = seedFor(seed, route.id, id);
      const basis = { settings, core: route.settings, route: view, own, aspect, seed: mine, scale };
      return {
        id,
        layers: feature.layers,
        end: () => feature.end(basis),
        evaluate: (moment) => feature.evaluate({ ...basis, ...moment }),
        ...(traveller && { positionAt: (moment) => traveller.positionAt({ ...basis, ...moment }) }),
        ...(feature.markerScales && { markerScales: (value) => feature.markerScales?.(value) ?? new Map() }),
      };
    });
    return { route, timeline, view, held, modules: [...core, ...added] };
  });

  const ends = new Map<Bound, Part | null>();
  const end = (routeId: string | null, module: Bound) => {
    const result = attempt(() => ({ ok: true, value: module.end() }));
    if (result.ok) ends.set(module, result.value);
    else fail(routeId, module.id, result.reason);
  };
  for (const { route, modules } of routes) for (const module of modules) end(route.id, module);

  const core = boundTo(null, catalogue.scene, fail, (feature): BoundScene => {
    const basis = { settings: feature.select(scene.settings), seed: seedFor(seed, '', feature.id), scale };
    return {
      id: feature.id,
      layers: feature.layers,
      end: () => feature.end(basis),
      evaluate: ({ timeMs, travellerAt, contentEndMs: contentEnds }) => {
        const refs = feature.refersTo(basis.settings);
        return feature.evaluate({ ...basis, timeMs, travellerAt: travellerAt(refs), contentEndMs: contentEnds });
      },
      ...(feature.view && { view: (value) => feature.view?.(value) }),
      ...(feature.placement && { placement: (value) => feature.placement?.(value) }),
    };
  });
  const added = boundTo(null, heldBy(scene, catalogue.added?.scene), fail, ({ id, feature, settings }): BoundScene => {
    const refs = feature.refersTo(settings);
    const { pointSettings = NOTHING_KEPT } = feature;
    const followed = (ref: TravellerRef) => {
      const found = travellerOf(routes, refs, ref);
      if (found === null) return null;
      const { owner: { timeline, view, held }, module } = found;
      const part = ends.get(module) ?? null;
      return {
        route: view,
        point: (pointId: string) => settingsOn(held.point(pointId), id, pointSettings),
        // The core's one sum, of this part alone, so that a cycling part's end is bounded as the scene's is.
        endMs: part === null ? timeline.endMs : contentEndMs({ routes: [] }, aspect, [part], []),
      };
    };
    const basis = { settings, aspect, seed: seedFor(seed, '', id), scale, followed };
    return {
      id,
      layers: feature.layers,
      end: () => feature.end(basis),
      evaluate: ({ travellerAt, ...moment }) =>
        feature.evaluate({ ...basis, ...moment, travellerAt: travellerAt(refs) }),
      ...(feature.view && { view: (value) => feature.view?.(value) }),
    };
  });
  const scenes = [...core, ...added];
  for (const module of scenes) end(null, module);

  const parts = [...ends.values()].filter((part) => part !== null);
  const timelines = routes.map((each) => each.timeline);
  return { routes, scenes, ends, contentEnd: contentEndMs(scene, aspect, parts, timelines) };
}

/** When a scene's content ends, by the sum every frame of it uses; module failures are a frame's to report. */
export function contentEnd(request: ContentRequest, catalogue: Catalogue = CATALOGUE): number {
  return contentStage(runOf(request, catalogue, () => undefined)).contentEnd;
}

/** What a module gives from its evaluation, or a report when giving it throws. */
function given<T>(fail: Fail, routeId: string | null, featureId: string, give: () => T): T | undefined {
  const result = attempt(() => ({ ok: true, value: give() }));
  if (!result.ok) fail(routeId, featureId, result.reason);
  return result.ok ? result.value : undefined;
}

/** 1. Routes: the content (1a), then the content's time at the frame's moment and the routes' evaluations. */
function routesStage(run: Run) {
  const { request, fail } = run;
  const { routes, scenes, ends, contentEnd } = contentStage(run);
  const contentMs = contentTime(request.scene.settings.clock, contentEnd, request.sceneMs);
  const { lessMotion = false } = request;

  const evaluated: Evaluated[] = [];
  const markerScales = new Map<string, number>();
  for (const { route, timeline, modules } of routes) {
    const moment = { timeMs: contentMs, lead: leadAt(timeline, contentMs), lessMotion };
    for (const module of modules.filter((each) => ends.has(each))) {
      const result = attempt(() => module.evaluate(moment));
      if (!result.ok) {
        fail(route.id, module.id, result.reason);
        continue;
      }
      const { value } = result;
      evaluated.push({ routeId: route.id, featureId: module.id, layers: module.layers, value });
      // Every feature is asked, so a later one that throws is still reported; the first to name a stop is kept.
      const scales = given(fail, route.id, module.id, () => [...(module.markerScales?.(value) ?? [])]) ?? [];
      for (const [pointId, scale] of scales) {
        if (!markerScales.has(pointId) && Number.isFinite(scale) && scale >= 0) markerScales.set(pointId, scale);
      }
    }
  }
  const scened = scenes.filter((each) => ends.has(each));
  return { routes, scenes: scened, contentEnd, contentMs, lessMotion, evaluated, markerScales };
}

/**
 * 2. The scene: each scene module, given where the travellers it declared are and nothing of any route's settings but,
 * for an added one, what it keeps itself on the points of a route it follows. The first view given is the view; the
 * first placement given places the picture.
 */
function sceneStage(run: Run, { routes, scenes, contentEnd, contentMs, lessMotion }: ReturnType<typeof routesStage>) {
  const travellerAt: SceneMoment['travellerAt'] = (allowed) => (ref, timeMs) => {
    const found = travellerOf(routes, allowed, ref);
    if (found === null) return null;
    const moment = { timeMs, lead: leadAt(found.owner.timeline, timeMs), lessMotion };
    const at = attempt(() => ({ ok: true, value: found.positionAt(moment) }));
    return at.ok ? at.value : null;
  };
  const evaluated: Evaluated[] = [];
  let view: View | undefined;
  let placement: number | undefined;
  const placedAt = () => (placement !== undefined && sound(placement, 0) ? placement : 1);
  for (const module of scenes) {
    const moment = { timeMs: contentMs, travellerAt, contentEndMs: contentEnd, lessMotion, placement: placedAt() };
    const result = attempt(() => module.evaluate(moment));
    if (!result.ok) {
      run.fail(null, module.id, result.reason);
      continue;
    }
    const { value } = result;
    evaluated.push({ routeId: null, featureId: module.id, layers: module.layers, value });
    // Every module's offer is asked for, so a later one that throws is still reported; the first given is kept.
    const offered = given(run.fail, null, module.id, () => module.view?.(value));
    const placed = given(run.fail, null, module.id, () => module.placement?.(value));
    view ??= offered;
    placement ??= placed;
  }
  return { evaluated, view: view ?? null, placement: placedAt() };
}

const NO_IMAGES: ReadonlyMap<string, CanvasImageSource> = new Map();

/**
 * Where a view `zoom` times closer may be centred along one side of the frame, so that it shows nothing past the side.
 */
function keptInside(at: number, length: number, zoom: number): number {
  const half = length / (2 * zoom);
  return Number.isFinite(at) && half < length / 2 ? Math.min(Math.max(at, half), length - half) : length / 2;
}

/**
 * The scene's view, kept inside the frame as drawn at zoom 1, in canvas pixels once the picture is placed, as v3's was
 * inside its canvas (v3/src/services/CameraService.js:165); a side the view is wider than is centred. Not inside the
 * picture: a tall one is narrower than most views, and a large background zoom would slide it at zoom 1 (FEAT-08).
 */
function viewInside(size: Size, bounds: ImageBounds, { centre, zoom }: View) {
  const wanted = imageToCanvas(bounds, centre);
  const at = { x: keptInside(wanted.x, size.width, zoom), y: keptInside(wanted.y, size.height, zoom) };
  return { at, view: { centre: canvasToImage(bounds, at), zoom } };
}

/** 3. The view: the picture placed, the scene's view (the whole picture, without one), then the further zoom and pan. */
function viewStage(run: Run, view: View | null, placement: number, markerScales: ReadonlyMap<string, number>) {
  const { size, image, viewing, images = NO_IMAGES } = run.request;
  const bounds = imageBounds(size, image ?? SQUARE, placement);
  const centre = { x: size.width / 2, y: size.height / 2 };
  const camera = view !== null && sound(view.zoom, 0) ? viewInside(size, bounds, view) : null;
  const further = viewing !== undefined && sound(viewing.zoom, 0) ? viewing : NO_VIEWING;
  const zoom = further.zoom * (camera?.view.zoom ?? 1);
  const at = camera?.at ?? centre;
  const matrix = [zoom, 0, 0, zoom, centre.x + further.panX - zoom * at.x, centre.y + further.panY - zoom * at.y] as const;
  const frame: Frame = {
    size,
    bounds,
    picture: image?.source ?? null,
    scale: run.scale,
    view: camera?.view ?? null,
    images,
    ...(run.request.pixelRatio === undefined ? {} : { pixelRatio: run.request.pixelRatio }),
    ...(markerScales.size === 0 ? {} : { markerScales }),
  };
  return { frame, matrix };
}

/** 4. Drawing: layer by layer; within a layer the scene's modules, then routes in list order, each module isolated. */
function drawStage(context: DrawContext, run: Run, evaluated: readonly Evaluated[], { frame, matrix }: ReturnType<typeof viewStage>) {
  const { size } = frame;
  const { behind } = run.request;
  const masks = evaluated.some((each) => each.layers?.backgroundMask !== undefined);
  const failed = new Set<Evaluated>();
  // Laid before anything is drawn, `behind` costs little; laid under what is drawn it slowed a software canvas's video
  // by a quarter. So it is laid under only where a mask, which clears whatever lies outside it, would take it away.
  const layBehind = (colour: string, composite: 'source-over' | 'destination-over') => {
    isolated(context, (guarded) => {
      guarded.resetTransform();
      guarded.globalCompositeOperation = composite;
      guarded.fillStyle = colour;
      guarded.fillRect(0, 0, size.width, size.height);
    });
  };
  const drawLayer = (onto: DrawContext, layer: Layer) => {
    for (const each of evaluated) {
      const drawing = each.layers?.[layer];
      if (drawing === undefined || failed.has(each)) continue;
      try {
        isolated(onto, (guarded) => drawing(guarded, each.value, frame));
      } catch (error) {
        failed.add(each);
        run.fail(each.routeId, each.featureId, reasonOf(error));
      }
    }
  };
  context.resetTransform();
  context.clearRect(0, 0, size.width, size.height);
  if (behind !== undefined && !masks) layBehind(behind, 'source-over');
  context.save();
  // Every picture the frame draws (the background, an image head or marker, the reveal's mask) is resampled as v3
  // resampled it (imageSmoothingQuality high, its exporting.js and viewport.js); the frame's restore undoes it.
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.setTransform(...matrix);
  let mask: Surface | null = null;
  const { textLabels } = run.request.scene.settings.export;
  for (const layer of LAYERS) {
    // The scene's Text labels switch (CORE-08 stage 4): off, the labels' layer is not drawn, whoever asks for the
    // frame. Nothing else changes: the labels are still worked out, so no time or length moves with the switch.
    if (layer === 'labels' && !textLabels) continue;
    if (layer === 'backgroundMask') {
      if (!masks) continue;
      // A module that draws in the mask is a reveal: drawing nothing there means it has uncovered nothing yet, so the
      // background is hidden; it is drawn whole only when no such module evaluated, or every one failed this frame.
      mask = run.request.surface(size);
      mask.context.setTransform(...matrix);
      drawLayer(mask.context, layer);
      if (!evaluated.some((each) => each.layers?.backgroundMask !== undefined && !failed.has(each))) mask = null;
      continue;
    }
    drawLayer(context, layer);
    // The mask cuts the picture and its tint together: a part still hidden shows nothing at all, Darken and Lighten
    // included (the owner's answer R9, 2026-12-25; FEAT-08).
    if (layer === 'backgroundEffects' && mask !== null) {
      const { image } = mask;
      isolated(context, (guarded) => {
        guarded.resetTransform();
        guarded.globalCompositeOperation = 'destination-in';
        guarded.drawImage(image, 0, 0, size.width, size.height);
      });
    }
    if (layer === 'backgroundEffects' && behind !== undefined && masks) layBehind(behind, 'destination-over');
  }
  context.restore();
}

/**
 * What each overlay is handed besides the frame: the frame's one transform (the scene's view, then the further zoom
 * and pan), to place an image point on screen by, and each route by its id: its shape and timeline as every module saw
 * them, and its settings as the scene holds them, so an overlay's maker reads from the frame what it was handed ids for.
 */
function screenOf({ frame, matrix }: ReturnType<typeof viewStage>, routes: ReturnType<typeof routesStage>['routes']): Screen {
  // A canvas ignores a transform that is not finite (a pan or a zoom out of range), so the layers were drawn unmoved.
  const [zoom, , , , dx, dy] = matrix.every((value) => Number.isFinite(value)) ? matrix : UNMOVED;
  const place: Screen['place'] = (point) => {
    const at = imageToCanvas(frame.bounds, point);
    const x = zoom * at.x + dx;
    const y = zoom * at.y + dy;
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  };
  const views = routes.map(({ route, view }) => [route.id, { ...view, settings: route.settings }] as const);
  return { zoom, place, routes: new Map(views) };
}

/** Draw the scene at its time onto `context`; returns what could not be drawn. */
export function compose(context: DrawContext, request: FrameRequest, catalogue: Catalogue = CATALOGUE): FrameReport[] {
  const reports: FrameReport[] = [];
  const fail: Fail = (routeId, featureId, reason) => reports.push({ routeId, featureId, reason });
  const run = runOf(request, catalogue, fail);

  const routes = routesStage(run);
  const scene = sceneStage(run, routes);
  const placed = viewStage(run, scene.view, scene.placement, routes.markerScales);
  drawStage(context, run, [...scene.evaluated, ...routes.evaluated], placed);

  // Overlays, last and in screen space, only when the request holds some.
  const overlays = request.overlays ?? [];
  if (overlays.length === 0) return reports;
  const screen = screenOf(placed, routes.routes);
  for (const overlay of overlays) {
    try {
      isolated(context, (guarded) => overlay(guarded, placed.frame, screen));
    } catch (error) {
      fail(null, 'overlay', reasonOf(error));
    }
  }
  return reports;
}
