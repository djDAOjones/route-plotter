// FEAT-10: what an author sets of the arrival effects, declared once. The route holds the values a stop takes when it
// sets none of its own; a stop holds only what it sets, each field empty until then (the contract: a point's defaults
// mean "nothing set"). v3 kept them on every waypoint with no route value (v3/src/models/Waypoint.js:61–70). The
// ranges and defaults are v3's controls' (v3/index.html:221–331), and a value outside them is refused at Open. Pop,
// grow and pulse join the choices with their drawing (stage 2), so no choice here does nothing.
import { boolean, choice, number, optional, type Fields } from '../../../core/schema/field';

/** The route's own settings: the effect every stop has unless it sets its own, and how a ripple looks. */
export const SETTINGS = {
  effect: choice({
    choices: ['none', 'ripple', 'glow'],
    default: 'none',
    description: 'What plays round a stop’s marker as the lead arrives: a ripple, a glow or nothing.',
  }),
  rippleThickness: number({
    default: 2,
    min: 1,
    max: 10,
    unit: 'pixels',
    description: 'How thick a ripple’s rings are drawn.',
  }),
  // The flash bound (WCAG 2.3.2) does not rest on the least size: a ripple is three rings, so three flashes at most,
  // whatever its size and however fast it is played (shapes.ts, shapes.test.ts). At 500%, the fastest, a ring starts
  // every two thirds of a second at normal speed: two in a second.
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
} satisfies Fields;
