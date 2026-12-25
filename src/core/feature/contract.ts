// CORE-04: the module contract's types (the plan's §8), types only and no behaviour. They live in the core, not in
// src/features/catalogue.ts, because a feature's `model/` may reach only the core and its own `model/`
// (.dependency-cruiser.cjs, rule 1): it must be able to name its own contract. What a module draws, and the two lists,
// are in src/adapters/render/layers.ts and src/features/catalogue.ts. Provisional under grant G3 (D128).
//
// Two pairs of contracts: the core's own modules, always there, and an author's added features (FEAT-08), which run
// only on a route or a scene that holds them. They are apart because they are handed different things: a core module
// reads its settings out of the route's, where they are saved field by field, while an added one is given its own, with
// what it keeps on each point and line, and the route's core settings to read. Neither pair could be the other without
// members one side never uses. They live beside each other for cohesion with the composer, which binds both (§16.1,
// 7).
import type { ImagePoint } from '../geometry/units';
import type { Route, Scene } from '../model/scene';
import type { Fields, GroupField, Values } from '../schema/field';
import type { Part } from '../timing/sceneLength';
import type { leadAt, Timeline } from '../timing/timeline';

/** An evaluation that cannot go on, as a domain problem (the abstraction plan's §11.9), never a throw. */
interface Report {
  readonly ok: false;
  readonly reason: string;
}

export type Evaluation<R> = { readonly ok: true; readonly value: R } | Report;

/** What every module has, route or scene: who it is, where it sits in the Add list, its settings' declaration. */
interface FeatureBase<S extends Fields> {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** The Add list's group; the core's own modules are always present. FEAT-01 adds the list's other groups. */
  readonly group: 'core';
  readonly settings: S;
}

/** A route as a module reads it (P1, P2): its points, lines, start and authored marks, and the lead's timeline; none of its settings. */
interface RouteView {
  readonly shape: Pick<Route, 'points' | 'lines' | 'leadStart' | 'marks'>;
  readonly timeline: Timeline;
}

/** What a route module is given that does not change with time: enough to say when it ends. */
interface RouteBasis<V> {
  readonly settings: V;
  readonly route: RouteView;
  /** `hash(seed, route, module)`: the module's own seed, the same every frame. */
  readonly seed: number;
  /** Canvas pixels per reference pixel in this frame (src/adapters/render/scale.ts). */
  readonly scale: number;
}

/** What a route module is given for one moment: the content's time and the lead there (P2). */
export interface RouteInput<V> extends RouteBasis<V> {
  readonly timeMs: number;
  readonly lead: ReturnType<typeof leadAt>;
}

/** A traveller a scene module follows: one route's module that offers a position (the lead, the crowd's centre). */
export interface TravellerRef {
  readonly routeId: string;
  readonly featureId: string;
}

export interface SceneInput<V> {
  readonly settings: V;
  readonly timeMs: number;
  readonly seed: number;
  readonly scale: number;
  /** Where a traveller this module declared through `refersTo` is at a time; null for any other or none. */
  readonly travellerAt: (ref: TravellerRef, timeMs: number) => ImagePoint | null;
  /** When the content ends (P3): the latest of every route's lead and every module's end, the core's one sum. */
  readonly contentEndMs: number;
}

/** Where the picture is looked at from, and how close: a centre in image coordinates and a zoom (P4). */
export interface View {
  readonly centre: ImagePoint;
  readonly zoom: number;
}

/** A route module's model: evaluated once a route per frame, in catalogue order. */
export interface RouteFeatureModel<S extends Fields, R> extends FeatureBase<S> {
  /**
   * The settings it declares as its inputs, read out of the route's: the module names where they are kept (the lead
   * reads the route's line colour, saved once in the line's settings), and is given nothing else.
   */
  select(settings: Route['settings']): Values<S>;
  evaluate(input: RouteInput<Values<S>>): Evaluation<R>;
  /** When it stops changing, or how long it cycles (§4, P3); null when it adds no time of its own. */
  end(input: RouteBasis<Values<S>>): Part | null;
  readonly traveller?: { positionAt(input: RouteInput<Values<S>>): ImagePoint | null };
  /** Per-stop, per-line and per-start settings, composed into the save file (P5). */
  readonly stopSettings?: Fields;
  readonly lineSettings?: Fields;
  readonly startSettings?: Fields;
}

/** A scene module's model: evaluated once a frame, from the travellers it points at and nothing of any route. */
export interface SceneFeatureModel<S extends Fields, R> extends FeatureBase<S> {
  select(settings: Scene['settings']): Values<S>;
  evaluate(input: SceneInput<Values<S>>): Evaluation<R>;
  end(input: Omit<SceneInput<Values<S>>, 'timeMs' | 'travellerAt' | 'contentEndMs'>): Part | null;
  /** The routes' travellers its settings point at, so the app can name dependants before a removal. */
  refersTo(settings: Values<S>): readonly TravellerRef[];
  /** The view it gives, from its evaluation: the camera's. */
  view?(value: R): View;
  /**
   * How large the picture is placed, from its evaluation: a factor on the image fitted to the frame (the background's
   * zoom). It places routes with the picture, as v3's coordinate transform did, and leaves sizes as they are.
   */
  placement?(value: R): number;
}

/** Where an added feature stands in the Add list (the plan's §9). */
type AddedGroup = 'travellers' | 'at stops' | 'background' | 'line' | 'view';

/** What every added feature has: who it is, where it sits in the Add list, and its settings with their rules. */
interface AddedBase<S extends Fields> {
  /** The key its settings are saved under, so it never changes; no other feature or core module has it. */
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly group: AddedGroup;
  readonly settings: GroupField<S>;
}

type Unadded<T> = Omit<T, 'features'>;

/**
 * A route as an added feature reads it: `RouteView` with no feature's settings in its type, its own coming through
 * `own` or `point`. Its lists are the scene's own objects, not copies, so a set-up can be kept by them (`keeper`).
 */
export interface AddedRouteView {
  readonly shape: Pick<Route, 'leadStart' | 'marks'> & {
    readonly points: Unadded<Route['points'][number]>[];
    readonly lines: Unadded<Route['lines'][number]>[];
  };
  readonly timeline: Timeline;
}

/** What an added feature is given that no moment changes, route or scene. */
interface AddedBasis<S extends Fields> {
  /** Its settings, the object the scene holds: the same one at every frame until they are edited. */
  readonly settings: Values<S>;
  /** The picture's height over its width (`aspectOf`), as every core function of distance takes it. */
  readonly aspect: number;
  /** `hash(seed, route, module)`: the feature's own seed, the same every frame. */
  readonly seed: number;
  /** Canvas pixels per reference pixel in this frame (src/adapters/render/scale.ts). */
  readonly scale: number;
}

/** What an added route feature is given that does not change with time: enough to say when it ends. */
export interface AddedRouteBasis<S extends Fields, P extends Fields, L extends Fields> extends AddedBasis<S> {
  /** The route's core settings, to read: the edge reads the line's, an arrival effect the markers'. */
  readonly core: Route['settings'];
  readonly route: AddedRouteView;
  /** Its settings on one point or line, by id: the object held there, or its declared defaults where nothing is set. */
  readonly own: {
    point(pointId: string): Values<P>;
    line(lineId: string): Values<L>;
  };
}

/**
 * What an added route feature is given before its route is timed: its basis, less the timeline, which is built from
 * the waits it then asks for (`pauses`), and less what belongs to a frame. So the lead's times are every viewer's.
 */
export interface AddedRouteUntimed<S extends Fields, P extends Fields, L extends Fields>
  extends Pick<AddedRouteBasis<S, P, L>, 'settings' | 'core' | 'own'> {
  readonly shape: AddedRouteView['shape'];
}

/** What an added route feature is given for one moment. */
export interface AddedRouteInput<S extends Fields, P extends Fields, L extends Fields>
  extends AddedRouteBasis<S, P, L> {
  readonly timeMs: number;
  readonly lead: ReturnType<typeof leadAt>;
  /** Whether the viewer asked for less motion: handed in, never read from the browser. No end is told it. */
  readonly lessMotion: boolean;
}

/**
 * An added route feature's model: evaluated on each route that holds its settings, after the core's modules, in
 * catalogue order. `P` and `L` are what it keeps on a point and a line, `NoSettings` where it keeps nothing there.
 */
export interface AddedRouteModel<S extends Fields, P extends Fields, L extends Fields, R> extends AddedBase<S> {
  /** What it keeps on a point; the feature says which points show it. Its defaults must mean "nothing set". */
  readonly pointSettings?: GroupField<P>;
  /** What it keeps on a line. Its defaults must mean "nothing set". */
  readonly lineSettings?: GroupField<L>;
  evaluate(input: AddedRouteInput<S, P, L>): Evaluation<R>;
  /** When it stops changing, or how long it cycles (§4, P3); null when it adds no time of its own. */
  end(input: AddedRouteBasis<S, P, L>): Part | null;
  /** Where it is, for a scene feature to follow: the crowd's centre. */
  readonly traveller?: { positionAt(input: AddedRouteInput<S, P, L>): ImagePoint | null };
  /**
   * How large each stop's marker is drawn, as a factor of its own size, by point id, from its evaluation; a stop left
   * out keeps its marker's own scale. The first feature to name a stop is kept.
   */
  markerScales?(value: R): ReadonlyMap<string, number>;
  /**
   * How long the lead is to wait at stops, in milliseconds by point id, asked before the route is timed (FEAT-10's
   * ripple, which holds the lead until its last ring has gone). A stop takes the longest of its own pause and every
   * wait asked for it, so no pause is cut short; a stop left out keeps its own. A wait is taken up to the longest pause
   * a stop may have (`LIMITS.pauseMs`). One at a bend, or at the lead's start, where no pause is taken, changes
   * nothing. Every timeline the feature is then given holds the waits. A plain function, told no `this`: the composer
   * keeps what it gives for as long as it is the same function, declared with the same point and line settings.
   */
  pauses?(this: void, input: AddedRouteUntimed<S, P, L>): ReadonlyMap<string, number>;
}

/** The declaration of a feature that keeps nothing on a point, or on a line. */
export type NoSettings = Record<never, never>;

/** A traveller an added scene feature follows: its route, with this feature's settings on each point, and its end. */
export interface Followed<P extends Fields> {
  readonly route: AddedRouteView;
  /** This feature's settings on a point of that route: the object held there, or its declared defaults. */
  point(pointId: string): Values<P>;
  /** When the followed module's own part ends; the route's lead's end when it adds no time of its own (the lead). */
  readonly endMs: number;
}

/** What an added scene feature is given that does not change with time. */
export interface AddedSceneBasis<S extends Fields, P extends Fields> extends AddedBasis<S> {
  /** A traveller `refersTo` names, or null for any other and where the scene has no such traveller. */
  readonly followed: (ref: TravellerRef) => Followed<P> | null;
}

/** What an added scene feature is given for one moment. */
export interface AddedSceneInput<S extends Fields, P extends Fields> extends AddedSceneBasis<S, P> {
  readonly timeMs: number;
  /** Where a traveller `refersTo` names is at a time; null for any other or none. */
  readonly travellerAt: (ref: TravellerRef, timeMs: number) => ImagePoint | null;
  /** When the content ends (P3), every feature's end included. */
  readonly contentEndMs: number;
  /** Whether the viewer asked for less motion: handed in, never read from the browser. No end is told it. */
  readonly lessMotion: boolean;
  /**
   * How large the picture is placed, the core background's `placement`: 1 is the image fitted to the frame, 2 twice
   * that. It is here because a view shows that much less of a larger picture, so one that must keep something in sight,
   * as the camera its lead, cannot tell how far it may trail without it.
   */
  readonly placement: number;
}

/** An added scene feature's model: evaluated once a frame, while the scene holds its settings. */
export interface AddedSceneModel<S extends Fields, P extends Fields, R> extends AddedBase<S> {
  /** What it keeps on a point of a route it follows. Its defaults must mean "nothing set". */
  readonly pointSettings?: GroupField<P>;
  /** The routes' travellers its settings point at, so the app can name dependants before a removal. */
  refersTo(settings: Values<S>): readonly TravellerRef[];
  evaluate(input: AddedSceneInput<S, P>): Evaluation<R>;
  end(input: AddedSceneBasis<S, P>): Part | null;
  /** The view it gives, from its evaluation: the camera's. The composer keeps it inside the frame. */
  view?(value: R): View;
}

/**
 * A scene an added feature keeps to be recorded (FEAT-08.A5), in `src/features/<id>/scenes.ts`, whose `SCENES` lists
 * them: one test in the player draws each through the real catalogue and compares it, line for line, with
 * `src/features/<id>/goldens/<name>.txt`. It lives here because a feature's folder may reach the core and no test
 * helper of the player's. The scene must hold the feature, and pass the check an open makes.
 */
export interface FeatureScene {
  /** The recording's file name, less `.txt`: lower-case words joined by hyphens, used once in the folder. */
  readonly name: string;
  readonly scene: Scene;
  /** Moments to draw besides the five every scene is drawn at (its start, quarters and end), in scene milliseconds. */
  readonly moments?: readonly number[];
}
