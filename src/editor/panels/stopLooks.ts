// CORE-12, stage 5a: what a stop's empty field draws in the stop panel ("As route"), read as the markers' model reads
// it (`lookOf`, src/features/markers/model/look.ts; DESIGN-289, fact 2) and the labels' (`lookOf` in
// src/features/labels/model/labels.ts): the route's style, size, picture and each of its eight label values (stage
// 5b); the route's line colour where its markers follow it, else their own colour; upright and no further turn.
// Written out here, since no file outside a feature but the catalogues imports one (the boundaries' rule 4), and in a
// file that reaches only the core, so the markers' own test (MarkerSection.test.ts) proves it against their model's
// `lookOf` without reaching the store, and the labels' (LabelSection.test.ts) against what their model draws.
import type { Route } from '../../core/model/scene';

type Point = Route['points'][number];

/** What each stop field draws when the stop holds none, from the route, as the features' models read it. */
export const AS_ROUTE_OF = {
  markerStyle: (route: Route) => route.settings.markers.style,
  markerSize: (route: Route) => route.settings.markers.size,
  markerColour: (route: Route) =>
    route.settings.markers.colourFrom === 'line' ? route.settings.line.colour : route.settings.markers.colour,
  markerPicture: (route: Route) => route.settings.markers.picture,
  markerRotation: (): 'fixed' => 'fixed',
  markerTurn: () => 0,
  labelAppearance: (route: Route) => route.settings.labels.appearance,
  labelSize: (route: Route) => route.settings.labels.size,
  labelWidth: (route: Route) => route.settings.labels.width,
  labelOffsetX: (route: Route) => route.settings.labels.offsetX,
  labelOffsetY: (route: Route) => route.settings.labels.offsetY,
  labelTextColour: (route: Route) => route.settings.labels.textColour,
  labelBackgroundColour: (route: Route) => route.settings.labels.backgroundColour,
  labelBackgroundOpacity: (route: Route) => route.settings.labels.backgroundOpacity,
} as const satisfies { readonly [K in keyof Point]?: (route: Route) => Point[K] };
