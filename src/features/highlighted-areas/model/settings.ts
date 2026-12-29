// FEAT-02: what a stop keeps of its highlighted area, each field declared once (src/core/schema/field.ts): one area a
// stop, as v3 (v3/src/models/Waypoint.js, areaHighlight). Ranges and defaults are v3's
// (v3/src/config/constants.js:206–248), a size in percent as its controls showed it. A value past its control's range
// is refused at open, where v3 took a wider one (v3/src/app/persistence.js:296–306), so what opens a control can show.
import { LIMITS } from '../../../core/config/limits';
import { choice, colour, number, optional } from '../../../core/schema/field';

/** An area's centre along one axis, where the author has placed it: a point's own range, off the picture included. */
const centre = (axis: string) =>
  optional({
    of: number({
      default: 0.5,
      min: LIMITS.coordinateMin,
      max: LIMITS.coordinateMax,
      unit: 'image fraction',
      description: `Where the area’s centre stands ${axis}, as a share of the image (0 to 1 on the image).`,
    }),
    description: `Where the area’s centre stands ${axis}; empty, level with its stop.`,
  });

const side = (name: string) =>
  number({
    default: 10,
    min: 1,
    max: 80,
    unit: 'percent',
    description: `How ${name === 'width' ? 'wide' : 'tall'} a rectangle is, as a share of the picture’s ${name}.`,
  });

/** A fade, in whole milliseconds as every time in the core is. */
const fade = (description: string) =>
  number({ default: 500, min: 0, max: 10_000, unit: 'milliseconds', integer: true, description });

/** A stop's highlighted area. At its defaults it has no shape, so a stop that holds none shows none. */
export const AREA_SETTINGS = {
  shape: choice({
    choices: ['none', 'circle', 'rectangle'],
    default: 'none',
    description: 'The shape of the area highlighted at the stop, or none.',
  }),
  // v3 copied the stop's place into the centre when a shape was chosen (v3/src/controllers/UIController.js:1629–1633).
  // Empty says the same without a copy, and moves with the stop until the author places it (FEAT-02.A1).
  centreX: centre('across'),
  centreY: centre('down'),
  radius: number({
    default: 5,
    min: 1,
    max: 50,
    unit: 'percent',
    description: 'A circle’s radius, as a share of the picture’s diagonal.',
  }),
  width: side('width'),
  height: side('height'),
  fillColour: colour({
    default: '#56b4e9',
    none: true,
    description: 'The colour inside the area; none leaves it unfilled.',
  }),
  fillOpacity: number({
    default: 0.3,
    min: 0,
    max: 1,
    unit: 'times',
    description: 'How solid the colour inside the area is; at 0 only the edge shows.',
  }),
  edgeColour: colour({ default: '#0072b2', description: 'The colour of the area’s edge.' }),
  edgeWidth: number({
    default: 2,
    min: 1,
    max: 10,
    unit: 'pixels',
    description: 'How thick the area’s edge is drawn.',
  }),
  edgeStyle: choice({
    choices: ['solid', 'dashed', 'dotted', 'none'],
    default: 'solid',
    description: 'How the area’s edge is drawn: solid, dashed, dotted or not at all.',
  }),
  // The markers' words for v3's five modes (src/core/config/settings.ts, MARKER_SETTINGS), so one thing has one name.
  appearance: choice({
    choices: ['always', 'from arrival', 'until arrival', 'at arrival', 'never'],
    default: 'from arrival',
    description: 'When the area shows: always, from the lead’s arrival, until the lead leaves, only at it, or never.',
  }),
  fadeInMs: fade('How long the area takes to fade in, ending as the lead arrives.'),
  fadeOutMs: fade('How long the area takes to fade out, from when the lead leaves.'),
};
