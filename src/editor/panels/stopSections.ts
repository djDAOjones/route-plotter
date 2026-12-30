// CORE-12, stage 5a: what a stop section is to the stop panel's frame, and the settings it is handed, as
// routeSections.ts holds them for the route (DESIGN-289, sections 1 and 5). A stop section draws part of the panel's
// first view and, if it has one, part of More stop settings; the frame owns the wiring to the store (the plan's rule
// 3), so a feature's section is handed `Setting`s and never the store.
// - Two views of one panel (Joe's answer 1, "Stop panel, no stop chosen (Recommended)"): with no stop chosen, the
//   route's own marker and label values (`routeSetting`, the markers' colour as one control over `colourFrom` and
//   `colour`), no pause; with stops chosen, each stop field over them (`stopSetting`: `whose`, `reset`, one undo step
//   an edit) and the pause in seconds (`pauseSecondsSetting`).
// - `stopFittedOf` makes the settings once for each store, route and set of stops, and keeps them, so a control is
//   handed the same `Setting` at every draw (one slider, one setting), each saying its opening (`withOpening`).
// - What a stop's empty field draws (`asRoute`) is read as the markers' and labels' models read it (stopLooks.ts).
// - CORE-13.8 (D308, the owner's answer of 17 Dec 2026): with exactly one stop chosen, its ways out (`waysFrom`), each
//   a switch "Line to …" over its lines, so a keyboard reaches what a line's right-click menu hides. A way runs on
//   through bends to the next stop, so lines leaving a bend are reached too; it is read live, as the pictures are.
import type { ReactNode } from 'react';
import { travelOrder } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import { waysOut } from '../../core/timing/walk';
import type { LineWay, Setting, Watched } from '../kit/controls';
import type { StopOrRoute } from '../kit/stopControls';
import { pointName } from '../lists/listLogic';
import {
  lineShownSetting,
  markerColourSetting,
  pauseSecondsSetting,
  routeSetting,
  stopSetting,
  type PauseSetting,
} from '../shell/settings';
import type { Store } from '../store/store';
import { routeFittedOf } from './routeSections';
import { AS_ROUTE_OF } from './stopLooks';
import { withOpening } from './sections';

type Markers = Route['settings']['markers'];
type Labels = Route['settings']['labels'];
type Point = Route['points'][number];

/**
 * The settings the stop panel's sections are handed, for one route and one set of stops (none: the route's own).
 * Marker and label fields are each a `StopOrRoute`: over the stops, `whose` and `reset` besides.
 */
export interface StopFitted {
  /** The stops chosen, in the selection's order; none for the no-stop view, "Every stop". */
  readonly stops: readonly string[];
  readonly markers: {
    readonly style: StopOrRoute<Markers['style']>;
    /** With no stop chosen, the route's markers' colour as one control (FOLLOW or its own); over stops, theirs. */
    readonly colour: StopOrRoute<string>;
    readonly size: StopOrRoute<number>;
    readonly picture: StopOrRoute<string | null>;
    /** When the route's markers show: the route's alone, so with no stop chosen only. */
    readonly appearance: Setting<Markers['appearance']> | null;
    /** Whether a stop's picture turns along the route: a stop's alone, so over stops only. */
    readonly rotation: StopOrRoute<NonNullable<Point['markerRotation']>> | null;
    /** A stop's further turn, in degrees: over stops only. */
    readonly turn: StopOrRoute<number> | null;
    /** Where the turn's slider rests while the stops differ (CORE-12.A69): the first stop's turn. */
    readonly turnFirst: (() => number | undefined) | null;
  };
  /** The route's markers' colour (FOLLOW while they take the line's), for a stop's "As route" words. */
  readonly routeColour: Setting<string>;
  /** The route's line colour, read only, for the chip of "Line’s colour". */
  readonly lineColour: Setting<string>;
  /** The project's pictures, by id, in saved order. */
  readonly pictures: Watched<readonly string[]>;
  /** Whether the preview draws a marker's own picture (`PICTURES_DRAWN`), so Marker turns has something to turn. */
  readonly picturesDrawn: boolean;
  /**
   * One setting for each of the eight label fields (stage 5b): with no stop chosen the route's own, over stops theirs;
   * `firsts`, over stops only, where each slider rests while the stops differ (CORE-12.A69): the first stop's value.
   * `textLabels`, in both views, is the video's switch "Text labels", read only: off, no label shows (CORE-08.27).
   */
  readonly labels: { readonly [K in keyof Labels]: StopOrRoute<Labels[K]> } & {
    readonly firsts: LabelFirsts | null;
    readonly textLabels: Watched<boolean>;
  };
  /** The stops' pause in seconds; none with no stop chosen (a pause has no route value: design fact 1). */
  readonly pause: PauseSetting | null;
  /** The chosen stop's ways out, each a switch over its lines (CORE-13.8); none unless exactly one stop is chosen. */
  readonly lines: Watched<readonly LineWay[]> | null;
}

/**
 * Whether the preview draws a marker's own picture: not yet, as it hands in no pictures (previewLogic.ts, point (c)),
 * so such a marker draws as a dot, which never turns (Codex round 1 of CORE-19). Wish CORE-13.4 hands them in and
 * makes this true, and Marker turns and Marker angle show again over a picture stop.
 */
const PICTURES_DRAWN: boolean = false;

/** The label fields drawn as sliders: the slider rests at the first stop's value while the stops differ. */
type LabelSlid = 'width' | 'offsetX' | 'offsetY' | 'backgroundOpacity';

/** For each label slider, the first selected stop's value (its own, else the route's), made once for its stops. */
type LabelFirsts = { readonly [K in LabelSlid]: () => number | undefined };

/** One section of the stop panel, as the editor's catalogue lists it. */
export interface StopSection {
  /** Its id, unique among the stop panel's sections. */
  readonly id: string;
  /** Its controls in the panel's first view, in reading order. */
  readonly first: (fitted: StopFitted) => ReactNode;
  /** Its controls inside More stop settings, if it has any. */
  readonly more?: (fitted: StopFitted) => ReactNode;
}

/** `setting` saying its opening as `withOpening` makes it, everything else it says kept (`whose`, `reset`, `mixed`). */
function opened<S extends Pick<Setting<unknown>, 'subscribe'>>(store: Store, setting: S): S {
  // `withOpening` reads only the setting's `subscribe`; the rest of what it is handed here is never read.
  const said = withOpening<undefined>(store, {
    read: () => undefined,
    begin: () => ({ ok: false, why: '' }),
    subscribe: (listener) => setting.subscribe(listener),
  });
  return {
    ...setting,
    opening: () => said.opening?.() ?? 0,
    subscribe: (listener: () => void) => said.subscribe(listener),
  };
}

/** The project's pictures' ids, the same list while the project's pictures are the same. */
function picturesOf(store: Store): Watched<readonly string[]> {
  let from: unknown;
  let ids: readonly string[] = [];
  return {
    read: () => {
      const { images } = store.getState().project;
      if (images !== from) {
        from = images;
        ids = images.map((image) => image.id);
      }
      return ids;
    },
    subscribe: (listener) => store.subscribe(listener),
  };
}

/** Whether the project's labels show at all: the switch "Text labels" under Video export, read live, never set here. */
function textLabelsOf(store: Store): Watched<boolean> {
  return {
    read: () => store.getState().project.scene.settings.export.textLabels,
    subscribe: (listener) => store.subscribe(listener),
  };
}

/** One way out of a stop: its lines, in the order the way runs, and the point it reaches. */
interface Way {
  readonly lineIds: readonly string[];
  readonly to: string;
}

/**
 * Each way out of the stop `stopId` (CORE-13.8), in the lines' saved order (a two-way line is a way out from either
 * end): its first line, then on through each bend it reaches up to the next stop. A bend with no other way out, or
 * more than one, ends the way there; so does a point the way has already passed.
 */
export function waysFrom(route: Pick<Route, 'points' | 'lines'>, stopId: string): Way[] {
  const ways = waysOut(route.lines);
  const kinds = new Map(route.points.map((point) => [point.id, point.kind]));
  return (ways.get(stopId) ?? []).map((first) => {
    const lineIds = [first.lineId];
    const passed = new Set([stopId]);
    let step = first;
    while (kinds.get(step.to) === 'bend' && !passed.has(step.to)) {
      passed.add(step.to);
      const came = step.lineId;
      const [next, ...others] = (ways.get(step.to) ?? []).filter((each) => each.lineId !== came);
      if (next === undefined || others.length > 0) break;
      lineIds.push(next.lineId);
      step = next;
    }
    return { lineIds, to: step.to };
  });
}

/**
 * The stop `stopId`'s ways out, each named "Line to" the point it reaches as the points list names it, read again at
 * each change: the same list while the ways and their names are the same, and the same setting for the same lines.
 */
function linesOf(store: Store, routeId: string, stopId: string): Watched<readonly LineWay[]> {
  const settings = new Map<string, Setting<boolean>>();
  let from: unknown;
  let said = '';
  let ways: readonly LineWay[] = [];
  return {
    read: () => {
      const route = store.getState().project.scene.routes.find((each) => each.id === routeId);
      if (route === from) return ways;
      from = route;
      const held = route !== undefined && route.points.some((point) => point.id === stopId);
      const found = held ? waysFrom(route, stopId) : [];
      const rows = route === undefined ? [] : travelOrder(route);
      const named = found.map(({ lineIds, to }) => {
        const point = route?.points.find((each) => each.id === to);
        const name = point === undefined ? to : pointName(point.kind, Math.max(0, rows.indexOf(to)), point.label);
        return { lineIds, name: `Line to ${name}` };
      });
      const saying = JSON.stringify(named);
      if (saying === said) return ways;
      said = saying;
      ways = named.map(({ lineIds, name }, i) => {
        const key = JSON.stringify(lineIds);
        const setting = settings.get(key) ?? withOpening(store, lineShownSetting(store, routeId, lineIds));
        settings.set(key, setting);
        return { key, id: `stop-line-${String(i + 1)}`, name, setting };
      });
      return ways;
    },
    subscribe: (listener) => store.subscribe(listener),
  };
}

/** The fitted settings of the no-stop view: the route's own marker and label values. */
function routeView(store: Store, routeId: string): StopFitted {
  const fit = <M extends 'markers' | 'labels', K extends keyof Route['settings'][M]>(module: M, key: K) =>
    withOpening(store, routeSetting(store, routeId, module, key));
  const colour = withOpening(store, markerColourSetting(store, routeId));
  return {
    stops: [],
    markers: {
      style: fit('markers', 'style'),
      colour,
      size: fit('markers', 'size'),
      picture: fit('markers', 'picture'),
      appearance: fit('markers', 'appearance'),
      rotation: null,
      turn: null,
      turnFirst: null,
    },
    routeColour: colour,
    lineColour: routeFittedOf(store, routeId).line.colour,
    pictures: picturesOf(store),
    picturesDrawn: PICTURES_DRAWN,
    labels: {
      appearance: fit('labels', 'appearance'),
      size: fit('labels', 'size'),
      width: fit('labels', 'width'),
      offsetX: fit('labels', 'offsetX'),
      offsetY: fit('labels', 'offsetY'),
      textColour: fit('labels', 'textColour'),
      backgroundColour: fit('labels', 'backgroundColour'),
      backgroundOpacity: fit('labels', 'backgroundOpacity'),
      firsts: null,
      textLabels: textLabelsOf(store),
    },
    pause: null,
    lines: null,
  };
}

/** The fitted settings of the stops view: each stop field over `stops`, and their pause. */
function stopsView(store: Store, routeId: string, stops: readonly string[]): StopFitted {
  const route = routeView(store, routeId);
  /** The first selected stop's value of a slider's field, its own or else the route's, read when asked. */
  const firstOf = (value: (route: Route, point: Point) => number) => (): number | undefined => {
    const held = store.getState().project.scene.routes.find((each) => each.id === routeId);
    const point = held?.points.find((each) => each.id === stops[0]);
    return held === undefined || point === undefined ? undefined : value(held, point);
  };
  return {
    stops,
    markers: {
      style: opened(store, stopSetting(store, routeId, stops, 'markerStyle', AS_ROUTE_OF.markerStyle)),
      colour: opened(store, stopSetting(store, routeId, stops, 'markerColour', AS_ROUTE_OF.markerColour)),
      size: opened(store, stopSetting(store, routeId, stops, 'markerSize', AS_ROUTE_OF.markerSize)),
      picture: opened(store, stopSetting(store, routeId, stops, 'markerPicture', AS_ROUTE_OF.markerPicture)),
      appearance: null,
      rotation: opened(store, stopSetting(store, routeId, stops, 'markerRotation', AS_ROUTE_OF.markerRotation)),
      turn: opened(store, stopSetting(store, routeId, stops, 'markerTurn', AS_ROUTE_OF.markerTurn)),
      turnFirst: firstOf((_, point) => point.markerTurn ?? AS_ROUTE_OF.markerTurn()),
    },
    routeColour: route.routeColour,
    lineColour: route.lineColour,
    pictures: route.pictures,
    picturesDrawn: route.picturesDrawn,
    labels: {
      appearance: opened(store, stopSetting(store, routeId, stops, 'labelAppearance', AS_ROUTE_OF.labelAppearance)),
      size: opened(store, stopSetting(store, routeId, stops, 'labelSize', AS_ROUTE_OF.labelSize)),
      width: opened(store, stopSetting(store, routeId, stops, 'labelWidth', AS_ROUTE_OF.labelWidth)),
      offsetX: opened(store, stopSetting(store, routeId, stops, 'labelOffsetX', AS_ROUTE_OF.labelOffsetX)),
      offsetY: opened(store, stopSetting(store, routeId, stops, 'labelOffsetY', AS_ROUTE_OF.labelOffsetY)),
      textColour: opened(store, stopSetting(store, routeId, stops, 'labelTextColour', AS_ROUTE_OF.labelTextColour)),
      backgroundColour: opened(
        store,
        stopSetting(store, routeId, stops, 'labelBackgroundColour', AS_ROUTE_OF.labelBackgroundColour),
      ),
      backgroundOpacity: opened(
        store,
        stopSetting(store, routeId, stops, 'labelBackgroundOpacity', AS_ROUTE_OF.labelBackgroundOpacity),
      ),
      firsts: {
        width: firstOf((route, point) => point.labelWidth ?? AS_ROUTE_OF.labelWidth(route)),
        offsetX: firstOf((route, point) => point.labelOffsetX ?? AS_ROUTE_OF.labelOffsetX(route)),
        offsetY: firstOf((route, point) => point.labelOffsetY ?? AS_ROUTE_OF.labelOffsetY(route)),
        backgroundOpacity: firstOf(
          (route, point) => point.labelBackgroundOpacity ?? AS_ROUTE_OF.labelBackgroundOpacity(route),
        ),
      },
      textLabels: route.labels.textLabels,
    },
    pause: opened(store, pauseSecondsSetting(store, routeId, stops)),
    lines: stops.length === 1 && stops[0] !== undefined ? linesOf(store, routeId, stops[0]) : null,
  };
}

const FITTED = new WeakMap<Store, Map<string, StopFitted>>();

/**
 * The one set of settings for the stops `stops` of the route `routeId` on `store` (none: the route's own values):
 * made the first time they are asked for and kept for the store's life, so a control is never handed a new setting
 * while it shows that selection. Kept after the route or a stop is gone, reading nothing, so an Undo that brings them
 * back finds the same settings. So nothing is let go, and the map grows with every selection seen (wish CORE-12.32).
 */
export function stopFittedOf(store: Store, routeId: string, stops: readonly string[]): StopFitted {
  let made = FITTED.get(store);
  if (made === undefined) {
    made = new Map();
    FITTED.set(store, made);
  }
  // An id may hold any character, a line break too (Codex round 1 of stage 5a): joined with one, "a" and "b" would
  // name the same set as "a\nb" alone. JSON writes each id quoted and escaped, so one key names one route and stops.
  const key = JSON.stringify([routeId, ...stops]);
  const found = made.get(key);
  if (found !== undefined) return found;
  const fitted = stops.length === 0 ? routeView(store, routeId) : stopsView(store, routeId, [...stops]);
  made.set(key, fitted);
  return fitted;
}
