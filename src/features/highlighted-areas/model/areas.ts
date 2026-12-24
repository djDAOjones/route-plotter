// FEAT-02: highlighted areas, an added route feature (the plan's §7 and §9; the criteria in project/items/FEAT-02.md):
// a shape on the picture at each stop that has one, shown as the lead comes and goes. Ported from v3's
// AreaHighlightRenderer (v3/src/services/AreaHighlightRenderer.js). A route keeps nothing of its own for them, as v3
// did not: each stop holds its area whole. Stage 1 has the circle and the rectangle; a drawn shape is stage 3's.
import type { AddedRouteBasis, AddedRouteModel, Evaluation, NoSettings } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { group, NO_COLOUR, type Values } from '../../../core/schema/field';
import { keeper } from '../../../core/timing/timeline';
import { AREA_SETTINGS } from './settings';
import { goneAtMs, opacityAt, visitsOf, type Showing } from './timing';

type Settings = Values<typeof AREA_SETTINGS>;

/** A shape by its centre in image fractions and its sizes in percent of the picture, which the drawing measures. */
type Shape =
  | { readonly kind: 'circle'; readonly at: ImagePoint; readonly radius: number }
  | { readonly kind: 'rectangle'; readonly at: ImagePoint; readonly width: number; readonly height: number };

type Look = Readonly<Pick<Settings, 'fillColour' | 'fillOpacity' | 'edgeColour' | 'edgeWidth' | 'edgeStyle'>>;

/** One stop's area in a frame, and how solid it is there. */
interface Area {
  readonly pointId: string;
  readonly shape: Shape;
  readonly look: Look;
  readonly opacity: number;
}

/** What the areas draw in a frame: each one that shows, in the points' order, the last on top. */
export interface AreasDrawing {
  readonly areas: readonly Area[];
}

type Basis = AddedRouteBasis<NoSettings, typeof AREA_SETTINGS, NoSettings>;

/** An area that may show: all of it that no moment changes, and when it shows. */
interface Placed extends Omit<Area, 'opacity'> {
  readonly showing: Showing;
  readonly visit: Parameters<typeof opacityAt>[1];
}

function shapeOf(own: Settings, stop: ImagePoint): Shape | null {
  const at = { x: own.centreX ?? stop.x, y: own.centreY ?? stop.y };
  switch (own.shape) {
    case 'none':
      return null;
    case 'circle':
      return { kind: 'circle', at, radius: own.radius };
    case 'rectangle':
      return { kind: 'rectangle', at, width: own.width, height: own.height };
  }
}

/** Whether a fill of this look is seen: v3's None, or no strength, leaves the area unfilled. */
export const isFilled = ({ fillColour, fillOpacity }: Look) => fillColour !== NO_COLOUR && fillOpacity > 0;

/** Whether an edge of this look is seen. */
const isEdged = ({ edgeStyle }: Look) => edgeStyle !== 'none';

/**
 * The areas' set-up, O(points), kept while the route's timeline and points are the same, as the labels keep theirs
 * (CORE-15, stage 2): a stop's own settings are held on its point, so the points are all it reads beside the timeline.
 */
const kept = keeper<readonly Placed[]>();

function placedOn({ route, own }: Basis): readonly Placed[] {
  return kept(route.timeline, [route.shape.points], () => {
    const visits = visitsOf(route.timeline);
    return route.shape.points.flatMap((point): Placed[] => {
      // A bend keeps its area and shows none, as it does its marker and its label (D144).
      if (point.kind !== 'stop') return [];
      const settings = own.point(point.id);
      const shape = shapeOf(settings, point);
      const { fillColour, fillOpacity, edgeColour, edgeWidth, edgeStyle, appearance, fadeInMs, fadeOutMs } = settings;
      const look = { fillColour, fillOpacity, edgeColour, edgeWidth, edgeStyle };
      if (shape === null || !(isFilled(look) || isEdged(look))) return [];
      const visit = visits.get(point.id) ?? null;
      return [{ pointId: point.id, shape, look, showing: { appearance, fadeInMs, fadeOutMs }, visit }];
    });
  });
}

/**
 * The module, but for its drawing, which its line in the catalogue joins to it. It does not read `lessMotion`: an area
 * fades where it stands, and nothing moves.
 */
export const HIGHLIGHTED_AREAS = {
  id: 'highlighted-areas',
  title: 'Highlighted areas',
  description: 'A shape on the picture at a stop, such as a circle or a rectangle, shown as the lead comes and goes.',
  group: 'at stops',
  settings: group({ of: {}, description: 'The route’s highlighted areas; each stop holds its own.' }),
  pointSettings: group({ of: AREA_SETTINGS, description: 'The area highlighted at the stop.' }),
  evaluate(input): Evaluation<AreasDrawing> {
    const areas = placedOn(input).flatMap(({ showing, visit, ...area }): Area[] => {
      const opacity = opacityAt(showing, visit, input.timeMs);
      return opacity > 0 ? [{ ...area, opacity }] : [];
    });
    return { ok: true, value: { areas } };
  },
  /** When the last area to fade out has gone, which may be past the lead's own end (FEAT-02.A3). */
  end(input) {
    const gone = placedOn(input).flatMap(({ showing, visit }) => goneAtMs(showing, visit) ?? []);
    return gone.length === 0 ? null : { endsAtMs: gone.reduce((latest, ms) => Math.max(latest, ms)) };
  },
} satisfies AddedRouteModel<NoSettings, typeof AREA_SETTINGS, NoSettings, AreasDrawing>;
