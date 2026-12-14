// CORE-12, stage 4: what a route section is to the panel's frame, and the settings it is handed, as sections.ts holds
// them for the scene. A route section draws one route's controls; the frame owns the wiring to the store, as the shell
// owns dispatch (the plan's rule 3), so a feature's section is handed `Setting`s and never the store. `routeFittedOf`
// makes each route's settings once for the store's life, so a control is handed the same `Setting` at every draw
// (D277's second debt, read since CORE-16 as: one slider, one setting, for the page's life), and each says which
// opening of a project it is read from through the scene's own `withOpening` (FINDING-269), one count a store for both
// panels.
// Only the line's and the lead's settings are fitted: the markers' and the labels' have no route section yet.
// CORE-12, stage 4 (point 5, wired by builder C): beside the fields' own settings, the head's colour as one setting
// over two fields (`headColourSetting`, D296), so the Lead section offers "Line’s colour" first and is still handed
// settings and never the store.
import type { ReactNode } from 'react';
import type { Route } from '../../core/model/scene';
import type { Setting } from '../kit/controls';
import { headColourSetting, routeSetting } from '../shell/settings';
import type { Store } from '../store/store';
import { withOpening } from './sections';

type RouteSettings = Route['settings'];
/** One `Setting` for each field of one route module. */
type RouteSettingsOf<M extends keyof RouteSettings> = {
  readonly [K in keyof RouteSettings[M]]: Setting<RouteSettings[M][K]>;
};

/**
 * The settings of one route's modules that its sections show, the same ones for the store's life. Written out field
 * by field, so a field a module gains is a type error here until it is fitted, and so is a control for it. An
 * interface, so a later stage can extend it with a setting over more than one field (the head's colour, over
 * `headColour` and `headColourFrom`) beside the fields' own.
 */
export interface RouteFitted {
  readonly line: RouteSettingsOf<'line'>;
  readonly lead: RouteSettingsOf<'lead'>;
  /**
   * The head's colour as one control sees it (D296): FOLLOW while the head takes its line's colour, else its own; one
   * pick sets `headColourFrom` and `headColour` as one undo step. Beside `lead`, not in it, so `lead` stays one setting
   * for each field the model saves.
   */
  readonly headColourOrLine: Setting<string>;
}

/** One section of the route panel, as the editor's catalogue will list it. */
export interface RouteSection {
  /** Its id on the page: its heading's id is made from it. */
  readonly id: string;
  /** Its heading, in sentence case. */
  readonly title: string;
  /** Its controls, drawn from the one route's settings it is handed. */
  readonly draw: (fitted: RouteFitted) => ReactNode;
}

const FITTED = new WeakMap<Store, Map<string, RouteFitted>>();

/**
 * The one set of settings for the route `routeId` on `store`: made the first time they are asked for and kept for the
 * store's life, so a control is never handed a new setting while it shows that route. Kept after the route is gone,
 * reading nothing (`routeSetting`), so an Undo that brings it back finds the same settings.
 */
export function routeFittedOf(store: Store, routeId: string): RouteFitted {
  let routes = FITTED.get(store);
  if (routes === undefined) {
    routes = new Map();
    FITTED.set(store, routes);
  }
  const found = routes.get(routeId);
  if (found !== undefined) return found;
  const fit = <M extends keyof RouteSettings, K extends keyof RouteSettings[M]>(
    module: M,
    key: K,
  ): Setting<RouteSettings[M][K]> => withOpening(store, routeSetting(store, routeId, module, key));
  const fitted: RouteFitted = {
    line: {
      colour: fit('line', 'colour'),
      thickness: fit('line', 'thickness'),
      appearance: fit('line', 'appearance'),
      trailLength: fit('line', 'trailLength'),
      dash: fit('line', 'dash'),
      shape: fit('line', 'shape'),
      amplitude: fit('line', 'amplitude'),
      frequency: fit('line', 'frequency'),
    },
    lead: {
      visible: fit('lead', 'visible'),
      timing: fit('lead', 'timing'),
      speed: fit('lead', 'speed'),
      totalTimeMs: fit('lead', 'totalTimeMs'),
      startsAtMs: fit('lead', 'startsAtMs'),
      headSize: fit('lead', 'headSize'),
      headStyle: fit('lead', 'headStyle'),
      headColour: fit('lead', 'headColour'),
      headColourFrom: fit('lead', 'headColourFrom'),
      headRotation: fit('lead', 'headRotation'),
      headTurn: fit('lead', 'headTurn'),
      headPicture: fit('lead', 'headPicture'),
    },
    headColourOrLine: withOpening(store, headColourSetting(store, routeId)),
  };
  routes.set(routeId, fitted);
  return fitted;
}
