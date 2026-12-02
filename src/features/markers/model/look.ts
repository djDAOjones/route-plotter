// CORE-04, CORE-13 stage 4 (D301): how a stop's marker looks, from v3's renderWaypoints
// (v3/src/services/RenderingService.js:2318–2486). v3 reads, for each stop, its dotSize, markerStyle, dotColor and a
// custom image with its rotation; and a route-wide markerStyle. Its colour falls back to the stretch's segmentColor
// (:2398), but every v3 stop holds a dotColor from creation (v3/src/models/Waypoint.js:56) and only the marker colour
// control writes it (v3/src/app/wiringDom.js:370), so the stretch's colour is never reached (D302). v4
// declares them once: each stop's six fields in POINT_FIELDS (src/core/model/scene.ts), each empty unless set, and the
// route's style, size and colour in MARKER_SETTINGS. `lookOf` is the one place that reads them; the drawing takes
// every style.

/** v3's marker styles: three drawn, the author's own picture, and none. */
export type MarkerStyle = 'dot' | 'square' | 'flag' | 'custom' | 'none';

/** v3's rotation modes for a marker's picture: `auto` turns it toward the next point, `fixed` keeps it upright. */
type Rotation = 'auto' | 'fixed';

/** How one stop's marker is drawn, its place and its appearance apart. */
export interface MarkerLook {
  readonly style: MarkerStyle;
  /** v3 draws nothing for a colour of `transparent`. */
  readonly colour: string;
  /** v3's dotSize, the dot's radius, in reference pixels: the drawing scales it by the frame's render scale. */
  readonly size: number;
  /** The name a custom marker's picture is handed in under (FrameRequest.images), or null. */
  readonly image: string | null;
  readonly rotation: Rotation;
  /** A further turn of the picture, in degrees, read only under `auto` (v3's markers; the head's reads it in both). */
  readonly offsetDegrees: number;
}

/** The route's marker settings a look reads. */
interface RouteMarkers {
  readonly style: Exclude<MarkerStyle, 'custom'>;
  readonly size: number;
  readonly colour: string;
}

/** A stop's own marker fields (POINT_FIELDS), each null unless set. */
export interface OwnMarker {
  readonly markerStyle: MarkerStyle | null;
  readonly markerSize: number | null;
  readonly markerColour: string | null;
  readonly markerPicture: string | null;
  readonly markerRotation: Rotation | null;
  readonly markerTurn: number | null;
}

/**
 * A stop's marker look (D301): each of its own values where set, else the route's, in v3's order
 * (RenderingService.js:2319, :2322, :2398): the style, size and colour the route's (D302: never the stretch's or the
 * line's colour, as v3 drew it, since every v3 stop holds its own dotColor, Waypoint.js:56); no picture, upright (v3's default, Waypoint.js:130), no further turn. Only a custom stop hands its picture
 * in, as `asset:<id>`, the head's way (lead/model/presets.ts `imageOf`); with none, the drawing makes it a dot.
 */
export function lookOf(route: RouteMarkers, stop: OwnMarker): MarkerLook {
  const style = stop.markerStyle ?? route.style;
  return {
    style,
    colour: stop.markerColour ?? route.colour,
    size: stop.markerSize ?? route.size,
    image: style === 'custom' && stop.markerPicture !== null ? `asset:${stop.markerPicture}` : null,
    rotation: stop.markerRotation ?? 'fixed',
    offsetDegrees: stop.markerTurn ?? 0,
  };
}
