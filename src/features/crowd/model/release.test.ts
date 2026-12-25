// FEAT-04 stage 1: when dots set off. v3's numbers (v3/tests/crowdArrival.test.js:27–56, swarmEngine.test.js:191–258,
// routeAnchors.test.js), in milliseconds, and its pins of DEF-12 and DEF-79 the other way round: v3's tests held a
// release set by the lead at 500 ms early under an intro and 1,250 ms late under a comet trail
// (crowdArrival.test.js:339, :354), and moved by an export's size (dotsDomain.test.js:204). v3 also cut a window short
// at the scene's end (swarmEngine.test.js:206, routeAnchors.test.js:298), which nothing here does (DEF-90).
import { describe, expect, it } from 'vitest';
import { aspectOf } from '../../../core/geometry/units';
import type { Route } from '../../../core/model/scene';
import { composeTimeline } from '../../../core/timing/timeline';
import { releaseStartMs, releaseTimes, type LeadMoment, type Release } from './release';
import { routeOf } from './standins';

const EVEN: Release = {
  startsAtMs: 0,
  startsWith: null,
  lastsMs: 1000,
  unevenness: 0,
  bias: 0,
  busyness: [
    { time: 0, value: 1, transition: 'gradual' },
    { time: 1, value: 1, transition: 'gradual' },
  ],
};
const NO_LEAD = { points: new Map(), endMs: 0 };
const times = (release: Partial<Release>, count = 4, seed = 11) => [
  ...releaseTimes({ ...EVEN, ...release }, count, seed, NO_LEAD),
];
const near = (values: readonly number[]) => values.map((value): unknown => expect.closeTo(value, 8));

describe('releaseTimes', () => {
  it('spreads dots evenly, each in the middle of its own part of the window', () => {
    expect(times({})).toEqual([125, 375, 625, 875]);
    expect(times({ startsAtMs: 5000, lastsMs: 200 })).toEqual([5025, 5075, 5125, 5175]);
  });

  it('gives v3’s own times for the same seed, uneven, biased and through a busyness curve', () => {
    expect(times({ unevenness: 0.2 })).toEqual(
      near([219.077090360, 325.661383941, 659.685107367, 747.639110079]),
    );
    expect(times({ unevenness: 0.6, bias: 0.5 })).toEqual(
      near([549.406862661, 372.103444609, 810.040978816, 623.997320871]),
    );
    expect(times({ unevenness: 0.6, bias: -0.6 })).toEqual(
      near([237.544944337, 93.237980193, 603.138116527, 322.432299171]),
    );
    const busyness = [
      { time: 0, value: 0.1, transition: 'step' as const },
      { time: 0.4, value: 1, transition: 'gradual' as const },
      { time: 1, value: 0.2, transition: 'gradual' as const },
    ];
    expect(times({ unevenness: 1, bias: -0.6, busyness })).toEqual(
      near([549.346081878, 149.713208416, 698.369329212, 400.286024296]),
    );
  });

  it('DEF-90: is as long as it is set, however soon the lead’s walk ends', () => {
    const lead = composeTimeline(routeOf('a>b'), 1);
    const long = releaseTimes({ ...EVEN, startsAtMs: 0, lastsMs: 600_000 }, 2, 1, lead);
    expect(lead.endMs).toBeLessThan(150_000);
    expect([...long]).toEqual([150_000, 450_000]);
  });

  it('lets every dot out together when the window has no length', () => {
    expect(times({ startsAtMs: 400, lastsMs: 0, unevenness: 1, bias: 1 })).toEqual([400, 400, 400, 400]);
  });

  it('keeps every dot inside its window, however uneven', () => {
    const all = times({ startsAtMs: 100, unevenness: 1 }, 500);
    expect(Math.min(...all)).toBeGreaterThanOrEqual(100);
    expect(Math.max(...all)).toBeLessThanOrEqual(1100);
    expect(new Set(all).size).toBe(500);
  });
});

/** Straight, a tenth of a width a second: the lead reaches b 4 s after it sets off, waits there 2 s, and c 4 s on. */
function walked(lead: Partial<Route['settings']['lead']> = {}, line: Partial<Route['settings']['line']> = {}) {
  const route = routeOf('a>b b>c c>d', { places: { a: [0, 0.5], b: [0.4, 0.5], c: [0.8, 0.5], d: [0.9, 0.5] } });
  const points = route.points.map((point) => ({ ...point, pauseMs: point.id === 'b' ? 2000 : 0 }));
  const settings = {
    ...route.settings,
    lead: { ...route.settings.lead, timing: 'speed' as const, speed: 0.1, startsAtMs: 0, ...lead },
    line: { ...route.settings.line, ...line },
  };
  return { ...route, points, settings };
}
const startWith = (startsWith: LeadMoment, route: Route, aspect = 1) =>
  releaseStartMs({ startsAtMs: 300, startsWith }, composeTimeline(route, aspect));

describe('releaseStartMs: a start set by the lead', () => {
  it('is the moment the lead reaches the point, goes on from it, or ends', () => {
    expect(startWith({ pointId: 'b', at: 'arrival' }, walked())).toBeCloseTo(4000, 6);
    expect(startWith({ pointId: 'b', at: 'departure' }, walked())).toBeCloseTo(6000, 6);
    expect(startWith({ at: 'end' }, walked())).toBeCloseTo(11_000, 6);
  });

  it('DEF-12: is still that moment when the lead sets off later, as after v3’s intro', () => {
    const route = walked({ startsAtMs: 1000 });
    expect(startWith({ pointId: 'b', at: 'arrival' }, route)).toBeCloseTo(5000, 6);
    expect(startWith({ pointId: 'b', at: 'arrival' }, route)).toBe(composeTimeline(route, 1).points.get('b')?.arriveMs);
  });

  it('DEF-12 and DEF-78: is not moved by a comet trail or any other look of the line', () => {
    const comet = walked({}, { appearance: 'trail', trailLength: 0.8, thickness: 9 });
    for (const moment of [{ pointId: 'b', at: 'arrival' }, { at: 'end' }] as const) {
      expect(startWith(moment, comet)).toBe(startWith(moment, walked()));
    }
  });

  it('DEF-79: goes by the picture’s proportions, all it is told of it, so no size or canvas can move it', () => {
    const tall = walked();
    const down = { ...tall, points: tall.points.map((point) => ({ ...point, x: 0.5, y: point.x })) };
    const starts = [[1000, 2000], [1920, 3840], [37, 74]].map(([width = 0, height = 0]) =>
      startWith({ pointId: 'b', at: 'arrival' }, down, aspectOf({ width, height })),
    );
    expect(starts[0]).toBeCloseTo(8000, 6);
    expect(new Set(starts).size).toBe(1);
    expect(startWith({ pointId: 'b', at: 'arrival' }, down, 1)).toBeCloseTo(4000, 6);
  });

  it('falls back to the time the author set when the lead never reaches the point, or it has gone', () => {
    expect(startWith({ pointId: 'gone', at: 'arrival' }, walked())).toBe(300);
    const apart = routeOf('a>b c>b', { leadStart: 'a' });
    expect(startWith({ pointId: 'c', at: 'departure' }, apart)).toBe(300);
  });

  it('TST-09.4: may be before the lead sets off, where the author sets a time', () => {
    const late = composeTimeline(walked({ startsAtMs: 9000 }), 1);
    expect([...releaseTimes(EVEN, 2, 1, late)]).toEqual([250, 750]);
  });
});
