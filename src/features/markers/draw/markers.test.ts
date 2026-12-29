// FEAT-10: a stop whose marker is at no size stays in the markers' evaluation and is passed over by the drawing, so
// that an arrival effect may give it a size there (FEAT-08's contact point). What is drawn does not change.
import { describe, expect, test } from 'vitest';
import type { Frame } from '../../../adapters/render/layers';
import { Recorder } from '../../../adapters/render/recorder';
import { newLine, newPoint, newRoute, type Route } from '../../../core/model/scene';
import { composeTimeline, leadAt } from '../../../core/timing/timeline';
import { MARKERS, type MarkersDrawing } from '../model/markers';
import { MARKER_DRAWINGS } from './markers';

const FRAME: Frame = {
  size: { width: 200, height: 100 },
  bounds: { x: 0, y: 0, width: 200, height: 100, scale: 1 },
  picture: null,
  scale: 1,
  view: null,
  images: new Map(),
};

/** Three stops in a row, their markers shown as `appearance` says. */
function routeOf(appearance: Route['settings']['markers']['appearance']): Route {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const points = [0.1, 0.5, 0.9].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const route = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? null };
  return { ...route, settings: { ...route.settings, markers: { ...route.settings.markers, appearance } } };
}

function evaluated(route: Route, timeMs: number): MarkersDrawing {
  const timeline = composeTimeline(route, 0.5);
  const input = { route: { shape: route, timeline }, seed: 1, scale: 1, timeMs, lead: leadAt(timeline, timeMs) };
  const result = MARKERS.evaluate({ ...input, settings: MARKERS.select(route.settings) });
  if (!result.ok) throw new Error(result.reason);
  return result.value;
}

function drawn(drawing: MarkersDrawing): string[] {
  const recorder = new Recorder();
  MARKER_DRAWINGS.markers?.(recorder, drawing, FRAME);
  return recorder.take();
}

describe('a marker at no size', () => {
  test('is in the evaluation, one for each stop, and draws nothing', () => {
    const drawing = evaluated(routeOf('from arrival'), 0);
    expect(drawing.markers).toHaveLength(3);
    const shown = drawing.markers.filter((marker) => marker.scale > 0);
    expect(shown.length).toBeLessThan(3);
    expect(drawn(drawing)).toEqual(drawn({ markers: shown }));
    const none = drawing.markers.map((marker) => ({ ...marker, scale: 0 }));
    expect(drawn({ markers: none })).toEqual(drawn({ markers: [] }));
  });

  test('but markers set never to show are not there at all, so no effect brings one back', () => {
    expect(evaluated(routeOf('never'), 0).markers).toEqual([]);
  });
});
