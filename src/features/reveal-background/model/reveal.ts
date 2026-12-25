// FEAT-03: Reveal background, a feature an author adds to a route: the picture is hidden and shows only where the
// route's lead is, through a spotlight round it or an angle of view ahead of it, and, where the author asks, wherever
// it has been. Ported from v3's four modes, Spotlight and Angle of view and their reveal forms
// (v3/src/services/RenderingService.js:950 and :850, MotionVisibilityService.js:689 and :823), and their settings
// (v3/src/config/constants.js:273). It is worked out afresh from the lead at each moment, so a frame jumped to is the
// frame played to. Differences from v3, each meant:
// - there is one at every head, as the lead is drawn at every one, where v3 followed the first branch alone;
// - it starts when the lead sets off, as the lead's own head does, and grows over the next second in every form, by
//   the one curve the owner chose (Q10): v3's reveal forms held the lead for that second and grew by another. So a
//   route with nowhere to walk uncovers nothing, where v3 drew the picture whole;
// - what stays uncovered is what the shape at the lead has shown: an angle of view that stays looks the way the lead
//   faced at each place, where v3 aimed it by a rule of its own (MotionVisibilityService.js:1113-1246).
import type {
  AddedRouteBasis,
  AddedRouteInput,
  AddedRouteModel,
  Evaluation,
  NoSettings,
} from '../../../core/feature/contract';
import type { Size } from '../../../core/geometry/transform';
import type { ImagePoint } from '../../../core/geometry/units';
import { boolean, choice, group, number } from '../../../core/schema/field';
import { headingOf, walkWidths, type Heading } from '../../../core/timing/heading';
import type { Part } from '../../../core/timing/sceneLength';
import { keeper, type leadAt, type Timeline } from '../../../core/timing/timeline';
import { courseOf, trailWeight, WHOLE_TRAIL, type Course } from './course';

/**
 * Its saved settings, over v3's ranges (constants.js:276–316). A softness of 0 is v3's default, so it can be set.
 * v3's four modes are a shape and whether it stays; the trail is the spotlight's alone, as in v3.
 */
const FIELDS = {
  shape: choice({
    description: 'What the lead uncovers: a spotlight round it, or an angle of view ahead of it.',
    choices: ['spotlight', 'angle of view'],
    default: 'spotlight',
  }),
  spotlightSize: number({
    description: 'The spotlight’s radius, as a share of the mean of the frame’s width and height.',
    min: 1,
    max: 25,
    default: 10,
    unit: 'percent',
  }),
  spotlightSoftness: number({
    description: 'How far in from its edge the spotlight fades, as a share of its radius: 0 is a hard edge.',
    min: 0,
    max: 100,
    default: 0,
    unit: 'percent',
  }),
  viewAngle: number({
    description: 'How wide the angle of view is.',
    min: 1,
    max: 180,
    default: 60,
    unit: 'degrees',
  }),
  viewDistance: number({
    description: 'How far the angle of view reaches from the lead, as a share of the frame’s diagonal.',
    min: 1,
    max: 100,
    default: 25,
    unit: 'percent',
  }),
  viewDropOff: number({
    description: 'How much of the angle of view fades towards its far end: 0 is a hard edge, 100 fades from the lead.',
    min: 0,
    max: 100,
    default: 50,
    unit: 'percent',
  }),
  stays: boolean({
    description: 'Whether what the lead has uncovered stays uncovered behind it.',
    default: false,
  }),
  spotlightTrail: number({
    description:
      'How much of the walk a spotlight that stays keeps uncovered behind the lead, as a share of the whole: ' +
      '100 never fades.',
    min: 1,
    max: WHOLE_TRAIL,
    default: WHOLE_TRAIL,
    unit: 'percent',
  }),
};

type Fields = typeof FIELDS;

/** A place the lead has passed where its shape still stands. */
interface PassedMark {
  /** Its number along the whole walk: a drawing that needs fewer takes every so-manyth by it. */
  readonly n: number;
  readonly at: ImagePoint;
  /** The way the lead faced there, null for a spotlight. */
  readonly heading: Heading | null;
  /** How lit it still is, above 0 and up to 1 (the spotlight's trail). */
  readonly weight: number;
}

/** One walked line's marks the lead has passed, in the order it passed them. */
interface Strand {
  readonly marks: readonly PassedMark[];
  /** The strand of the line the lead arrived by where this one starts, as an index into the list; null at the start. */
  readonly follows: number | null;
}

/**
 * What stays uncovered behind the lead. A spotlight with a hard edge and a whole trail leaves one stroke as wide as
 * itself along each line walked, up to the lead; any other is stamped at the marks passed. A line the lead has not
 * entered is in neither.
 */
type Passed =
  | {
      readonly form: 'stroke';
      /** Each line entered: its samples, the timeline's own list, and how far along them the lead is, by index. */
      readonly lines: readonly { readonly samples: readonly ImagePoint[]; readonly upTo: number }[];
    }
  | {
      readonly form: 'marks';
      readonly strands: readonly Strand[];
      /** The distance from one mark to the next along the walk, in image widths. */
      readonly spacing: number;
      /** For each head, in the heads' order, the strand it is at the end of; null before the lead has walked a line. */
      readonly heads: readonly (number | null)[];
    };

/** What a route's reveal uncovers at a moment: one shape, at each of the lead's heads, and what stays behind them. */
export interface Reveal {
  /** Each head's place on the picture and the way its view looks, null for a spotlight; none till the lead sets off. */
  readonly heads: readonly { readonly at: ImagePoint; readonly heading: Heading | null }[];
  /** What of the frame its size is a share of: v3 measured a spotlight and a view differently. */
  readonly across: 'mean side' | 'diagonal';
  /** Its radius, as a fraction of that: none as the lead sets off, whole a second later. */
  readonly size: number;
  /** How much of its radius fades, from the edge in, 0 to 1. */
  readonly softness: number;
  /** How far it opens to each side of its heading, in radians; a spotlight opens all round. */
  readonly halfAngle: number;
  /** What stays uncovered behind the lead, or null where only the shape at the lead shows. */
  readonly passed: Passed | null;
}

/** The narrowest edge, in canvas pixels: a gradient between two equal circles paints nothing (v3's BUG-02). */
const HARD_EDGE = 0.5;

/**
 * A reveal's two circles on a frame of this size, in canvas pixels: whole inside `inner`, gone at `outer`; null where
 * the frame leaves nothing to draw. The size is the frame's and not the picture's, as v3's was, so zooming the
 * background leaves the reveal as it is, while the camera's view, which the frame is drawn under, enlarges both.
 */
export function revealRadii(
  { across, size, softness }: Pick<Reveal, 'across' | 'size' | 'softness'>,
  { width, height }: Size,
): { readonly inner: number; readonly outer: number } | null {
  if (!(width > 0 && height > 0)) return null;
  const outer = (across === 'diagonal' ? Math.hypot(width, height) : (width + height) / 2) * size;
  if (!Number.isFinite(outer) || outer <= 0) return null;
  return { inner: Math.max(0, Math.min(outer - outer * softness, outer - HARD_EDGE)), outer };
}

/** v3's intro (RenderingService.js:89): how long the shape takes to grow once the lead has set off. */
const INTRO_MS = 1_000;

/** How much of its size the shape has, this long after set-off: v3's ease-out cubic (RenderingService.js:93-100). */
function grown(sinceMs: number): number {
  if (sinceMs >= INTRO_MS) return 1;
  if (!(sinceMs > 0)) return 0;
  return 1 - (1 - sinceMs / INTRO_MS) ** 3;
}

/** The moment the lead sets off: it leaves its start without that stop's own pause. Null on a route with no start. */
function setOffMs(timeline: Timeline): number | null {
  return timeline.start === null ? null : (timeline.points.get(timeline.start)?.departMs ?? null);
}

type Lead = ReturnType<typeof leadAt>;
type Input = AddedRouteInput<Fields, NoSettings, NoSettings>;

/** The walk's marks, kept while the route and the picture's shape are the same. */
const keptCourse = keeper<Course>();
/** The way the lead faces at each mark, by the mark's number, kept likewise: an angle of view that stays reads it. */
const keptAims = keeper<readonly Heading[]>();

/**
 * The way the lead faces as it passes each mark, asked of the core as of the lead's own head: a mark part way along a
 * line is a head moving there, and a mark where a line starts is the head at rest at that stop.
 */
function aimsOf(timeline: Timeline, course: Course): readonly Heading[] {
  const total = walkWidths(timeline);
  return course.lines.flatMap((line, index) =>
    line.marks.map((mark) => {
      const arrivedBy = line.follows === null ? null : (course.lines[line.follows]?.lineId ?? null);
      const from = timeline.lines[index]?.from ?? null;
      const head =
        mark.share > 0
          ? { at: mark.at, lineId: line.lineId, pointId: null, pause: null }
          : { at: mark.at, lineId: arrivedBy, pointId: from, pause: null };
      const moment = { progress: new Map([[line.lineId, mark.share]]), heads: [head], main: head };
      return headingOf(timeline, head, moment, total);
    }),
  );
}

/** What stays uncovered behind the lead at a moment (the reveal forms). */
function passedOf({ settings, route, lead, aspect, timeMs }: Input, heads: Lead['heads']): Passed {
  const { timeline } = route;
  const progressOf = (lineId: string) => lead.progress.get(lineId) ?? 0;
  const view = settings.shape === 'angle of view';
  if (!view && settings.spotlightSoftness === 0 && settings.spotlightTrail >= WHOLE_TRAIL) {
    const lines = timeline.lines
      .filter(({ lineId }) => progressOf(lineId) > 0)
      .map(({ lineId }) => ({ samples: timeline.shapes.get(lineId)?.samples ?? [], upTo: progressOf(lineId) }));
    return { form: 'stroke', lines };
  }
  const course = keptCourse(timeline, [aspect], () => courseOf(timeline, aspect));
  const aims = view ? keptAims(timeline, [aspect], () => aimsOf(timeline, course)) : null;
  // In v3 the trail is the spotlight's alone: an angle of view that stays never fades.
  const trail = view ? WHOLE_TRAIL : settings.spotlightTrail;
  const walked = course.walkedAt(Number.isFinite(timeMs) ? timeMs : 0);
  const strandOf = new Map<number, number>();
  const strandAt = new Map<string, number>();
  const strands: Strand[] = [];
  course.lines.forEach((line, index) => {
    const progress = progressOf(line.lineId);
    if (!(progress > 0)) return;
    const marks: PassedMark[] = [];
    for (const { n, at, share, walked: when } of line.marks) {
      if (share > progress) break;
      const weight = trailWeight(walked - when, trail);
      if (weight > 0) marks.push({ n, at, heading: aims?.[n] ?? null, weight });
    }
    strandOf.set(index, strands.length);
    strandAt.set(line.lineId, strands.length);
    strands.push({ marks, follows: line.follows === null ? null : (strandOf.get(line.follows) ?? null) });
  });
  const ends = heads.map(({ lineId }) => (lineId === null ? null : (strandAt.get(lineId) ?? null)));
  return { form: 'marks', strands, spacing: course.spacing, heads: ends };
}

/** Reads the lead from its times, not from the lead module: a hidden lead still uncovers (the document reveal). */
function evaluate(input: Input): Evaluation<Reveal> {
  const { settings, route, lead, timeMs } = input;
  const { timeline } = route;
  const setOff = [...lead.progress.values()].some((share) => share > 0);
  const heads = setOff ? lead.heads : [];
  const since = (Number.isFinite(timeMs) ? timeMs : 0) - (setOffMs(timeline) ?? Infinity);
  const scale = setOff ? grown(since) : 0;
  const passed = settings.stays ? passedOf(input, heads) : null;
  if (settings.shape === 'spotlight') {
    return {
      ok: true,
      value: {
        heads: heads.map(({ at }) => ({ at, heading: null })),
        across: 'mean side',
        size: (settings.spotlightSize / 100) * scale,
        softness: settings.spotlightSoftness / 100,
        halfAngle: Math.PI,
        passed,
      },
    };
  }
  const total = walkWidths(timeline);
  return {
    ok: true,
    value: {
      heads: heads.map((head) => ({ at: head.at, heading: headingOf(timeline, head, lead, total) })),
      across: 'diagonal',
      size: (settings.viewDistance / 100) * scale,
      softness: settings.viewDropOff / 100,
      halfAngle: (settings.viewAngle / 2) * (Math.PI / 180),
      passed,
    },
  };
}

/**
 * It follows the lead, whose walk the core counts already, and rests with it (P3). Its one time of its own is the
 * second it takes to grow: where the lead's whole walk is over sooner, the scene lasts until the shape is whole.
 */
function end({ route: { timeline } }: AddedRouteBasis<Fields, NoSettings, NoSettings>): Part | null {
  const from = setOffMs(timeline);
  if (from === null || timeline.lines.length === 0) return null;
  return timeline.endMs < from + INTRO_MS ? { endsAtMs: from + INTRO_MS } : null;
}

/** The feature's model: its declaration, and what it uncovers at a moment. */
export const REVEAL_BACKGROUND: AddedRouteModel<Fields, NoSettings, NoSettings, Reveal> = {
  id: 'reveal-background',
  title: 'Reveal background',
  description: 'Hides the background image and shows it only where this route’s lead goes.',
  group: 'background',
  settings: group({ of: FIELDS, description: 'What this route’s lead uncovers of the background image.' }),
  evaluate,
  end,
};
