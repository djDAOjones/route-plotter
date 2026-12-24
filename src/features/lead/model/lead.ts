// CORE-04: the lead's head, a route module (the plan's §7 and §8, P2): where each of the lead's heads is drawn at a
// moment, which way it points and how it looks. Ported from v3's RenderingService.js (renderPathHead :2001). Where the
// heads are and which way they point are the core's (P2: `lead.heads`, one for each active branch, and `headingOf`,
// src/core/timing/heading.ts): this module times nothing, samples no curve and reads no clock. Its settings are the
// route's lead group, declared once in src/core/config/settings.ts, and it reads the route's line colour besides, for a
// head in "the line's colour" (CORE-13 stage 3, D296); the timing among them is the core's (src/core/timing), which
// this module leaves as it is.
import { LEAD_SETTINGS, LINE_SETTINGS } from '../../../core/config/settings';
import type { Evaluation, RouteFeatureModel, RouteInput } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { HIDDEN_LINE } from '../../../core/model/scene';
import type { Values } from '../../../core/schema/field';
import { headingOf, walkWidths, type Course, type Heading } from '../../../core/timing/heading';
import { type HeadLook, lookOf } from './presets';

export type { Course, Heading };

/**
 * What the lead reads: its own settings, and the route's line colour, for a head drawn in "the line's colour" on a
 * stretch with no colour of its own (D296). The line colour stays declared and saved once, in LINE_SETTINGS; the lead
 * only reads it.
 */
const READS = { ...LEAD_SETTINGS, lineColour: LINE_SETTINGS.colour };

type Settings = Values<typeof READS>;
type Moment = RouteInput<Settings>['lead'];
type LeadHead = Moment['heads'][number];

interface Head {
  readonly at: ImagePoint;
  /** The core's main head, on the line first in walk order: the one a camera follows. */
  readonly main: boolean;
  readonly heading: Heading;
  /** The colour this head is drawn in when it is not the look's: its stretch's, for "the line's colour"; else null. */
  readonly colour: string | null;
}

/** What the lead draws in a frame: one look, and a head for each place the lead is. */
export interface LeadDrawing {
  readonly look: HeadLook;
  readonly heads: readonly Head[];
}

/**
 * A head's colour in "the line's colour" (D296): the colour of the stretch it came along, as the line draws it (that
 * stretch's own colour, else the route's line colour; src/features/line/model/line.ts, styleOf). At the start, before
 * the lead has come along any stretch, the stretch it leaves by, as its heading does. Null in its own colour.
 */
function colourOf(settings: Settings, route: RouteInput<Settings>['route'], head: LeadHead): string | null {
  if (settings.headColourFrom === 'own') return null;
  const { timeline, shape } = route;
  const lineId = head.lineId ?? timeline.lines.find((each) => each.from === timeline.start)?.lineId ?? null;
  const own = shape.lines.find((line) => line.id === lineId)?.colour ?? null;
  // A hidden stretch has no colour to take (CORE-13.8): a head shown beside one takes the route's.
  return own === null || own === HIDDEN_LINE ? settings.lineColour : own;
}

/**
 * Whether a head shows by the stretch it is on, as v3's head vanished along a "None" stretch (CORE-13.8, D308): along a
 * line, that line; resting at a point, the line it leaves by, at the route's end the line it came along.
 */
function shownBy(route: RouteInput<Settings>['route'], head: LeadHead): boolean {
  const { timeline, shape } = route;
  const leaving = head.pointId === null ? undefined : timeline.lines.find((each) => each.from === head.pointId);
  const lineId = leaving?.lineId ?? head.lineId;
  return lineId === null || shape.lines.find((line) => line.id === lineId)?.colour !== HIDDEN_LINE;
}

/** The module's evaluation, once a route a frame: the lead's heads now, once it has set off and while shown. */
function evaluate({ settings, route, lead }: RouteInput<Settings>): Evaluation<LeadDrawing> {
  const look = lookOf(settings);
  const { timeline } = route;
  // v3 draws no head until the lead has set off (renderPathHead :2008), and none for a hidden lead.
  const setOff = [...lead.progress.values()].some((share) => share > 0);
  if (!settings.visible || !setOff) return { ok: true, value: { look, heads: [] } };
  const total = walkWidths(timeline);
  const heads = lead.heads.filter((head) => shownBy(route, head)).map((head) => ({
    at: head.at,
    main: head === lead.main,
    heading: headingOf(timeline, head, lead, total),
    colour: colourOf(settings, route, head),
  }));
  return { ok: true, value: { look, heads } };
}

export const LEAD: RouteFeatureModel<typeof READS, LeadDrawing> = {
  id: 'lead',
  title: 'Lead',
  description: 'What travels along the route: its head, how large it is drawn and how it is timed.',
  group: 'core',
  settings: READS,
  select: (settings) => ({ ...settings.lead, lineColour: settings.line.colour }),
  evaluate,
  // The lead's walk is already the timeline's, which the core counts in the content's end: its head then rests at
  // the last stop, adding no time of its own (P3).
  end: () => null,
  // Where the lead is, drawn or not: its main head, from the moment the route has one.
  traveller: { positionAt: ({ lead }) => lead.main?.at ?? null },
};
