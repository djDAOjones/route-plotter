// CORE-04: the stops' labels, a route module (the plan's §7 and §8, P1 and P2): each stop's own text near where it
// stands, none for a bend or an empty label, shown as its own appearance, else the route's, says (D303). Ported from
// v3's renderLabel (v3/src/services/RenderingService.js:2534–2651). Its settings are the route's labels group, declared once in
// src/core/config/settings.ts; the text is each stop's own (POINT_FIELDS.label). It reads no clock; what no moment changes
// it sets up once for a timeline and keeps while the timeline, the points and the settings are unchanged (CORE-15 stage
// 2, wish CORE-04.12).
import { LABEL_SETTINGS } from '../../../core/config/settings';
import type { Evaluation, RouteFeatureModel, RouteInput } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import type { Values } from '../../../core/schema/field';
import { keeper, settingsRead } from '../../../core/timing/timeline';
import { fadesSetUp, type Fade, type OpacityOf } from './timing';

type Settings = Values<typeof LABEL_SETTINGS>;

/**
 * How one stop's label is drawn, its place, text and opacity apart: the stop's own value where it has one, else the
 * route's (D303), as v3 read each of these per stop (labelSize, labelWidth, labelOffsetX, labelOffsetY, labelColor,
 * labelBgColor, labelBgOpacity, :2562–2570).
 */
export interface LabelLook {
  /** The type size in reference pixels: the drawing scales it by the frame's render scale. */
  readonly size: number;
  /** The widest a line may run, in percent of the frame's width (v3's displayWidth, :2568). */
  readonly width: number;
  /** How far right of its stop the label's centre sits, in percent of the frame's width (:2569). */
  readonly offsetX: number;
  /** How far below its stop the label's centre sits, in percent of the frame's height (:2570). */
  readonly offsetY: number;
  readonly textColour: string;
  readonly backgroundColour: string;
  /** From 0 to 1; v3 draws no box at 0 (:2614). */
  readonly backgroundOpacity: number;
}

/** One stop's label in a frame: where its stop stands, its text, how solid it is (v3's fade opacity) and its look. */
interface Label {
  readonly pointId: string;
  readonly at: ImagePoint;
  readonly text: string;
  readonly opacity: number;
  readonly look: LabelLook;
}

/** What the labels draw in a frame: a label, with its own look, for each stop whose label shows. */
export interface LabelsDrawing {
  readonly labels: readonly Label[];
}

type Point = RouteInput<Settings>['route']['shape']['points'][number];

/**
 * A stop's label look and appearance: the one place that reads them, the stop's own value where set, else the route's
 * (D303). An empty (null) field is the route's; v3 gave every stop its own from creation (Waypoint.js:84–109).
 */
function lookOf(settings: Settings, point: Point): LabelLook & { readonly appearance: Settings['appearance'] } {
  return {
    appearance: point.labelAppearance ?? settings.appearance,
    size: point.labelSize ?? settings.size,
    width: point.labelWidth ?? settings.width,
    offsetX: point.labelOffsetX ?? settings.offsetX,
    offsetY: point.labelOffsetY ?? settings.offsetY,
    textColour: point.labelTextColour ?? settings.textColour,
    backgroundColour: point.labelBackgroundColour ?? settings.backgroundColour,
    backgroundOpacity: point.labelBackgroundOpacity ?? settings.backgroundOpacity,
  };
}

/** A stop's label that may show, all but its opacity, and the appearance that sets it: whole, or a fade. */
interface Shown extends Omit<Label, 'opacity'> {
  readonly appearance: 'on' | Fade;
}

/** What the labels set up once for a timeline, points and settings: each label that may show, and the stops' fades. */
interface SetUp {
  readonly shown: readonly Shown[];
  readonly fades: (t: number) => OpacityOf;
}

/**
 * The labels' set-up, O(points), kept while the route's timeline (the one the core keeps, `routeTimeline`), its points
 * and every setting the labels read are the same: without it a frame redid it, about 11 ms of a 52 ms frame at 10,000
 * stops (CORE-15's Notes, wish CORE-04.12). Only the moment's part is worked out each frame.
 */
const kept = keeper<SetUp>();

function setUpOf(settings: Settings, route: RouteInput<Settings>['route']): SetUp {
  const shown = route.shape.points
    .filter((point) => point.kind === 'stop' && point.label !== '')
    .flatMap((point): Shown[] => {
      const { appearance, ...look } = lookOf(settings, point);
      // Each stop as it is set, as v3 (:2536): nothing under its `off`; whole under `on`; under a fade, as the labels'
      // timing works it out with that stop's own fade.
      if (appearance === 'off') return [];
      return [{ pointId: point.id, at: { x: point.x, y: point.y }, text: point.label, look, appearance }];
    });
  return { shown, fades: fadesSetUp(route.timeline) };
}

/** The module's evaluation, once a route a frame: each stop's label at this moment, as its own appearance shows it. */
function evaluate({ settings, route, timeMs }: RouteInput<Settings>): Evaluation<LabelsDrawing> {
  const reads = [route.shape.points, ...settingsRead(settings)];
  const { shown, fades } = kept(route.timeline, reads, () => setUpOf(settings, route));
  const opacityOf = fades(timeMs);
  const labels = shown
    .map(({ pointId, at, text, look, appearance }) => ({ pointId, at, text, opacity: appearance === 'on' ? 1 : opacityOf(pointId, appearance), look }))
    // v3 draws nothing at no opacity (:2558).
    .filter((label) => label.opacity > 0);
  return { ok: true, value: { labels } };
}

export const LABELS: RouteFeatureModel<typeof LABEL_SETTINGS, LabelsDrawing> = {
  id: 'labels',
  title: 'Labels',
  description: 'Each stop’s own text, near where it stands, and when it shows.',
  group: 'core',
  settings: LABEL_SETTINGS,
  select: (settings) => settings.labels,
  evaluate,
  // A label fades around the lead's arrival, inside the lead's own walk (v3 measures it in the lead's progress), which
  // the core already counts in the content's end (P3; the plan's §8 table: route, per stop, core).
  end: () => null,
};
