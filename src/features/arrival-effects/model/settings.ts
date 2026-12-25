// FEAT-10: what an author sets of the arrival effects, declared once. The route holds the values a stop takes when it
// sets none of its own; a stop holds only what it sets, each field empty until then (the contract: a point's defaults
// mean "nothing set"). v3 kept them on every waypoint with no route value (v3/src/models/Waypoint.js:61–70). The
// ranges and defaults are v3's controls' (v3/index.html:221–331), and a value outside them is refused at Open.
import { boolean, choice, number, optional, type Fields } from '../../../core/schema/field';

/** The route's own settings: the effect every stop has unless it sets its own, and how a ripple and a pulse look. */
export const SETTINGS = {
  effect: choice({
    choices: ['none', 'ripple', 'glow', 'pop', 'grow', 'pulse'],
    default: 'none',
    description:
      'What plays at a stop as the lead arrives: a ripple or a glow round its marker, a pop, a grow or a pulse of the '
      + 'marker itself, or nothing.',
  }),
  rippleThickness: number({
    default: 2,
    min: 1,
    max: 10,
    unit: 'pixels',
    description: 'How thick a ripple’s rings are drawn.',
  }),
  // The least size is also the flash bound (WCAG 2.3.2): a ring lasts as long as it is large, so at 500% two start in
  // a second, and at 333% three would. Lowering it is a change to that bound (shapes.test.ts).
  rippleSize: number({
    default: 1000,
    min: 500,
    max: 4000,
    unit: 'percent',
    integer: true,
    description: 'How far a ripple’s rings grow, as a share of the marker’s size; a larger ripple also lasts longer.',
  }),
  // The owner's word of 24 Dec 2026 (Q6): the lead waits, by a switch, and a longer pause is never cut short. On at
  // first as v3's was (v3/index.html:311). v3's added half a second past the last ring; "until its last ring has gone"
  // adds none.
  rippleWait: boolean({
    default: true,
    description:
      'Whether the lead waits at a stop until its ripple’s last ring has gone; a longer pause stays whole. '
      + 'Where the lead starts, it never waits.',
  }),
  pulseAmplitude: number({
    default: 1,
    min: 0,
    max: 3,
    unit: 'times',
    description:
      'How far a pulse swells the marker and shrinks it: at 1, to twice its size and to half; at 0 it does not change.',
  }),
  // The least cycle is this effect's flash bound (WCAG 2.3.2): one swell a second (swells.test.ts).
  pulseCycleMs: number({
    default: 4000,
    min: 1000,
    max: 10_000,
    unit: 'milliseconds',
    integer: true,
    description: 'How long a pulse takes to go from its largest to its smallest and back.',
  }),
} satisfies Fields;

/** What one stop sets of its own; empty, the route's. */
export const STOP_SETTINGS = {
  effect: optional({ of: SETTINGS.effect, description: 'The stop’s own effect; empty, the route’s.' }),
  rippleThickness: optional({
    of: SETTINGS.rippleThickness,
    description: 'How thick the stop’s ripple is drawn; empty, as the route’s.',
  }),
  rippleSize: optional({
    of: SETTINGS.rippleSize,
    description: 'How far the stop’s ripple grows; empty, as far as the route’s.',
  }),
  rippleWait: optional({
    of: SETTINGS.rippleWait,
    description: 'Whether the lead waits for the stop’s ripple to finish; empty, as the route’s ripples say.',
  }),
  pulseAmplitude: optional({
    of: SETTINGS.pulseAmplitude,
    description: 'How far the stop’s pulse swells and shrinks its marker; empty, as far as the route’s.',
  }),
  pulseCycleMs: optional({
    of: SETTINGS.pulseCycleMs,
    description: 'How long the stop’s pulse takes, there and back; empty, as long as the route’s.',
  }),
} satisfies Fields;
