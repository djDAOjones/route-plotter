// CORE-13, stage 1 (D291, D292): the drawing shows each line's look. A project is saved as data (JSON), opened through
// the scene's own check at open (`checkScene`), evaluated by the line module's own `evaluate`, and drawn by its
// drawing into the draw recorder: the route's dash and a line's own colour, width and dash reach the canvas, scaled
// by the frame. The model's side (the fallback, the joins, the refusals) is `../model/looks.test.ts`.
import { describe, expect, test } from 'vitest';
import type { Frame } from '../../../adapters/render/layers';
import { Recorder } from '../../../adapters/render/recorder';
import type { Style } from '../../../adapters/render/context';
import { checkScene, newLine, newPoint, newRoute, newScene, type Route } from '../../../core/model/scene';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { LINE } from '../model/line';
import { LINE_DRAWINGS } from './line';

type LineLook = Pick<Route['lines'][number], 'colour' | 'width' | 'dash'>;
type RouteLook = Partial<Route['settings']['line']>;

const BLUE = '#0072b2';

/** The draw recorder, which keeps a browser context's state, noting the colour, width and dash of each stroke. */
class StrokeRecorder extends Recorder {
  readonly strokes: { colour: Style; width: number; dash: number[] }[] = [];

  override stroke(): void {
    this.strokes.push({ colour: this.strokeStyle, width: this.lineWidth, dash: this.getLineDash() });
    super.stroke();
  }
}

/** One route of four stops in a row joined by three lines, shown whole, saved as JSON and opened as a file is. */
function opened(routeLook: RouteLook, lineLooks: readonly Partial<LineLook>[]): Route {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [0.1, 0.3, 0.5, 0.7].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = points.slice(1).map((point, i) => ({ ...newLine(nextId, points[i]?.id ?? '', point.id), ...lineLooks[i] }));
  const plain = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  const route = { ...plain, settings: { ...plain.settings, line: { ...plain.settings.line, appearance: 'whole' as const, ...routeLook } } };
  const saved: unknown = JSON.parse(JSON.stringify({ ...newScene(nextId), routes: [route] }));
  const verdict = checkScene(saved);
  if (!verdict.ok) throw new Error(JSON.stringify(verdict.problems));
  const [only] = verdict.value.routes;
  if (only === undefined) throw new Error('no route opened');
  return only;
}

/** The line's strokes once the lead has finished, through the module's own `evaluate`. */
function strokesOf(route: Route) {
  const timeline = composeTimeline(route, 1);
  const shape = { points: route.points, lines: route.lines, leadStart: route.leadStart, marks: route.marks };
  const input = { route: { shape, timeline }, seed: 1, scale: 1, timeMs: 60_000, lead: leadAt(timeline, 60_000) };
  const result = LINE.evaluate({ ...input, settings: LINE.select(route.settings) });
  if (!result.ok) throw new Error(result.reason);
  return result.value.strokes;
}

describe('the drawing shows each look', () => {
  test('the route’s dash and a line’s own colour, width and dash reach the canvas, scaled by the frame', () => {
    const context = new StrokeRecorder();
    const frame: Frame = {
      size: { width: 200, height: 100 },
      bounds: { x: 0, y: 0, width: 200, height: 100, scale: 1 },
      picture: null,
      scale: 2,
      view: null,
      images: new Map(),
    };
    const route = opened({ dash: 'dashed' }, [{}, { colour: BLUE, width: 6, dash: 'dotted' }]);
    LINE_DRAWINGS.lines?.(context, { strokes: strokesOf(route) }, frame);
    expect(context.strokes).toEqual([
      { colour: '#d55e00', width: 6, dash: [20, 10] },
      { colour: BLUE, width: 12, dash: [4, 12] },
      { colour: '#d55e00', width: 6, dash: [20, 10] },
    ]);
  });
});
