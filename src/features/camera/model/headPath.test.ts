// FEAT-06 stage 1: the main head's own path, read once, against the core's `leadAt`, which sets out every line at each
// call. The two must be one answer: the picture draws the lead by the core's, and the camera follows it by this one.
import { describe, expect, test } from 'vitest';
import { newLine, newPoint, newRoute, type Route } from '../../../core/model/scene';
import { leadAt, routeTimeline } from '../../../core/timing/timeline';
import { headPath, placeOn } from './headPath';

type Kind = 'stop' | 'bend';
type Place = readonly [x: number, y: number, pauseMs?: number, kind?: Kind];

/** A route through `places`, joined by `lines`, each a pair of their places in the list, in the saved order given. */
function routeOf(places: readonly Place[], lines: readonly (readonly [number, number])[], startsAtMs = 0): Route {
  let n = 0;
  const id = () => `id${++n}`;
  const points = places.map(([x, y, pauseMs = 0, kind = 'stop']) => ({ ...newPoint(id, { x, y, kind }), pauseMs }));
  const plain = newRoute(id);
  const lead = { ...plain.settings.lead, timing: 'speed' as const, speed: 0.2, startsAtMs };
  return {
    ...plain,
    points,
    lines: lines.map(([from, to]) => newLine(id, points[from]?.id ?? '', points[to]?.id ?? '')),
    leadStart: points[0]?.id ?? null,
    settings: { ...plain.settings, lead },
  };
}

const ROUTES: Record<string, Route> = {
  'a late start, a pause and a bend': routeOf(
    [[0.1, 0.1], [0.3, 0.4, 700], [0.5, 0.2, 0, 'bend'], [0.7, 0.6, 400]],
    [[0, 1], [1, 2], [2, 3]],
    350,
  ),
  'a fork whose first way ends early': routeOf(
    [[0.5, 0.9], [0.5, 0.6], [0.4, 0.5], [0.9, 0.1]],
    [[0, 1], [1, 2], [1, 3]],
  ),
  'a fork that rejoins and goes on': routeOf(
    [[0.1, 0.5], [0.3, 0.5], [0.4, 0.5, 250], [0.7, 0.5], [0.3, 0.1]],
    [[0, 1], [1, 2], [2, 3], [1, 4], [4, 2]],
  ),
  'two points in one place, a line that takes no time': routeOf(
    [[0.2, 0.2], [0.4, 0.2], [0.4, 0.2, 300], [0.4, 0.5]],
    [[0, 1], [1, 2], [2, 3]],
  ),
  'a loop, whose closing line is not walked': routeOf([[0.2, 0.2], [0.5, 0.2], [0.5, 0.5]], [[0, 1], [1, 2], [2, 0]]),
  'one point, with nowhere to go': routeOf([[0.3, 0.3]], []),
};

describe('the main head’s path', () => {
  test.each(Object.entries(ROUTES))('puts the head where the core’s lead is, every 10 ms: %s', (_, route) => {
    const timeline = routeTimeline(route, 0.5625);
    const path = headPath(timeline);
    if (path === null) throw new Error('a path');
    const times = [...timeline.points.values()].flatMap(({ arriveMs, departMs }) => [arriveMs, departMs]);
    for (let ms = -20; ms <= timeline.endMs + 700; ms += 10) times.push(ms);
    for (const ms of [...times, Number.NaN]) {
      expect(placeOn(path, ms), `${ms} ms`).toEqual(leadAt(timeline, ms).main?.at);
    }
  });

  test('a route with no points has none', () => {
    expect(headPath(routeTimeline(newRoute(() => 'empty'), 1))).toBeNull();
  });
});
