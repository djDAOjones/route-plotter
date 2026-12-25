// FEAT-10: a stop whose marker is at no size stays in the markers' evaluation and is passed over by the drawing, so
// that an arrival effect may give it a size there (FEAT-08's contact point, `Frame.markerScales`).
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

function drawn(drawing: MarkersDrawing, frame: Frame = FRAME): string[] {
  const recorder = new Recorder();
  MARKER_DRAWINGS.markers?.(recorder, drawing, frame);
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

describe('a size an added feature gives a stop’s marker', () => {
  const given = (...scales: readonly (readonly [string, number])[]): Frame => ({ ...FRAME, markerScales: new Map(scales) });
  const sized = (drawing: MarkersDrawing, scale: number) => ({
    markers: drawing.markers.map((marker, i) => (i === 1 ? { ...marker, scale } : marker)),
  });
  const always = evaluated(routeOf('always'), 0);
  const middle = always.markers[1]?.pointId ?? '';

  test('takes the place of the marker’s own scale, whatever that is, and is never multiplied by it', () => {
    for (const own of [0, 0.5, 1]) {
      expect(drawn(sized(always, own), given([middle, 1.5]))).toEqual(drawn(sized(always, 1.5)));
    }
    expect(drawn(always, given([middle, 1.5]))).not.toEqual(drawn(always));
  });

  test('at 0 hides it, though its own scale would show it', () => {
    expect(drawn(always, given([middle, 0]))).toEqual(drawn(sized(always, 0)));
  });

  test('leaves every stop it does not name as it was', () => {
    expect(drawn(always, given())).toEqual(drawn(always));
    expect(drawn(always, given(['a stop of another route', 3]))).toEqual(drawn(always));
  });
});
