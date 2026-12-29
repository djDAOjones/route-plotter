// FEAT-09: the edge under a route's line, an added route feature: a clean casing, as printed maps use, that one
// setting softens into a glow (the owner's requirement, D161). It is v3's two, the casing and the path glow
// (v3/src/services/RenderingService.js:1666–1700, :156–171), as one edge with one softness. Where the line shows, and
// how wide each stretch is, is the core's `drawnLine`, which the line itself draws from, so the edge can never lie
// where the line does not: revealed, hidden, as a trail or wavy. A line's own colour and dash do not reach it, as they
// did not reach v3's casing: it is one colour, and solid under a dashed line.
import type { AddedRouteModel, NoSettings } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { colour, group, number, type Values } from '../../../core/schema/field';
import { drawnLine } from '../../../core/timing/drawnLine';

const EDGE_SETTINGS = {
  // v3's PATH_CASING_COLOR (v3/src/config/constants.js:68). v3's glow took each stretch's own colour instead.
  colour: colour({ default: '#ffffff', description: 'The colour of the edge along the route’s line.' }),
  // v3's figures are both sides together, 2 for the casing and 28 for its widest glow (constants.js:69, :76); this is
  // one side, so what an author sets is what shows beyond the line.
  beyond: number({
    default: 1,
    min: 1,
    max: 14,
    unit: 'pixels',
    description: 'How far the edge reaches beyond the line, on each side.',
  }),
  // v3's scale for its glow's intensity, 0 to 100 (v3/index.html:956–960), though that widened the glow
  // (../draw/lineGlow.ts).
  softness: number({
    default: 0,
    min: 0,
    max: 100,
    unit: 'percent',
    description: 'How much of the edge fades out: none for a clean edge, all of it for a glow.',
  }),
};

/** What the edge draws in a frame: its look, and the line's strokes gathered by width, as one width is one path. */
export interface Edge extends Values<typeof EDGE_SETTINGS> {
  readonly widths: readonly {
    /** The line's own width, in reference pixels: the edge lies beyond it. */
    readonly width: number;
    readonly runs: readonly (readonly ImagePoint[])[];
  }[];
}

export const LINE_GLOW: AddedRouteModel<typeof EDGE_SETTINGS, NoSettings, NoSettings, Edge> = {
  // The key files are saved under. It stays whatever an author reads, which is `title`, the owner's choice (R4).
  id: 'line-glow',
  title: 'Line edge',
  description: 'An edge under the route’s line, so it stands out on a busy picture: clean, or softened into a glow.',
  group: 'line',
  settings: group({ of: EDGE_SETTINGS, description: 'The edge along the route’s line.' }),
  evaluate({ settings, core, route, lead, timeMs }) {
    const byWidth = new Map<number, (readonly ImagePoint[])[]>();
    for (const { points, style } of drawnLine({ settings: core.line, route, lead, timeMs }).strokes) {
      const runs = byWidth.get(style.width);
      if (runs) runs.push(points);
      else byWidth.set(style.width, [points]);
    }
    return { ok: true, value: { ...settings, widths: [...byWidth].map(([width, runs]) => ({ width, runs })) } };
  },
  // The line, which every route has, already holds the scene until a trail has closed.
  end: () => null,
};
