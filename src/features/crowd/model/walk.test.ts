// FEAT-04 stage 2: where dots are at a moment. v3's movement, journey ends and respawning
// (v3/tests/swarmEngine.test.js:260–327, 467–823, crowdArrival.test.js:172–262), and its own positions for one crowd;
// walk.property.test.ts has the walk over made networks. Held here and left open by v3's test (:641): DEF-95, a
// repeating dot's sway, which v3 let run on from lap to lap (A24). Not ported: `waitForCrowdMs` and `lastArrivalMs`,
// for a wait v3 itself retired (CROWD-06.1), and crowds of several emitters, which v4 has as several crowds (A30).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../../../core/config/limits';
import type { Route } from '../../../core/model/scene';
import { draw } from './hash';
import { AT_ONCE, crowd, EVEN, OVER_1_S, routeOf, seen, type Dot } from './standins';
import { ROUND, type JourneyEnd } from './walk';

const near = (dots: readonly Dot[], digits = 8) =>
  dots.map(([dot, x, y]): unknown => [dot, expect.closeTo(x, digits), expect.closeTo(y, digits)]);

/** A line across the picture, 0.8 of it long, as v3's tests have. */
const LINE = routeOf('a>b', { places: { a: [0.1, 0.3], b: [0.9, 0.3] } });

describe('a dot on its way', () => {
  it('stands where v3’s own engine put it, for the same seed, pace, sway and release', () => {
    const own = { count: 4, seed: 11, speed: 0.4, paceVariation: 0.5, sway: 0.6 };
    const goes = crowd(LINE, { ...own, journeyEnd: 'disappear' }, { release: OVER_1_S });
    expect(seen(goes, 900)).toEqual(
      near([
        [0, 0.380854561, 0.288440448],
        [1, 0.310254095, 0.30857965],
        [2, 0.220699299, 0.311468233],
        [3, 0.173618226, 0.299742553],
      ]),
    );
    const again = crowd(LINE, { ...own, journeyEnd: 'respawn' }, { release: OVER_1_S });
    // In a later journey, in the second round of them, and in the hundredth or so.
    expect(seen(again, 5000)).toEqual(
      near([
        [0, 0.413673691, 0.308642657],
        [1, 0.337679903, 0.289222225],
        [2, 0.684742816, 0.289500998],
        [3, 0.87836408, 0.309700045],
      ]),
    );
    expect(seen(again, 5_000_000)).toEqual(
      near(
        [
          [0, 0.631266627, 0.295851001],
          [1, 0.612734677, 0.289576327],
          [2, 0.237588013, 0.296086353],
          [3, 0.69707456, 0.289804213],
        ],
        6,
      ),
    );
  });

  it('goes at the crowd’s speed in image widths a second, down a tall picture as across it', () => {
    expect(seen(crowd(LINE), 2000)).toEqual(near([[0, 0.3, 0.3]]));
    const down = routeOf('a>b', { places: { a: [0.5, 0], b: [0.5, 1] } });
    expect(seen(crowd(down, {}, { aspect: 2 }), 2000)).toEqual(near([[0, 0.5, 0.1]]));
  });

  it('has its own pace where that varies, never slower than a twentieth of the crowd’s', () => {
    const xs = seen(crowd(LINE, { count: 200, paceVariation: 1 }), 3000).map(([, x]) => x - 0.1);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0.3 * 0.05 - 1e-9);
    expect(Math.max(...xs)).toBeLessThan(0.6);
    expect(new Set(xs).size).toBeGreaterThan(190);
  });

  it('is out from its release on, and not before', () => {
    const later = crowd(LINE, { count: 4 }, { release: { ...AT_ONCE, startsAtMs: 1000, lastsMs: 400 } });
    expect([0, 1049, 1050, 1149, 1250, 9000].map((at) => seen(later, at).length)).toEqual([0, 0, 1, 1, 3, 4]);
    expect(seen(later, 1250).map(([dot]) => dot)).toEqual([0, 1, 2]);
    expect(seen(later, Number.NaN)).toEqual([]);
  });

  it('follows a line whichever way the lead walks it, and one the lead never walks', () => {
    // The lead goes a, b, c and leaves out c-a, which closes the ring; dots set off from c, all by c-a or c-b.
    const places = { a: [0.1, 0.1], b: [0.5, 0.1], c: [0.5, 0.5] } as const;
    const ring = routeOf('a-b b-c c-a', { places, starts: ['c'], ends: ['b'] });
    // A tenth of the picture on from c, to the nearest tenth: up towards b, or aslant towards a.
    const near = seen(crowd(ring, { count: 60 }), 1000).map(([, x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);
    expect(new Set(near)).toEqual(new Set(['0.5 0.4', '0.4 0.4']));
  });

  it('follows a route off the picture, as far as a point may stand (DEF-35)', () => {
    const off = routeOf('a>b', { places: { a: [-0.5, 1.25], b: [0.3, 1.25] } });
    expect(seen(crowd(off), 1000)).toEqual(near([[0, -0.4, 1.25]]));
    const { coordinateMin } = LIMITS;
    const edge = routeOf('a>b', { places: { a: [coordinateMin, 0.1], b: [coordinateMin, 0.9] } });
    const along = crowd(edge, { count: 8, sway: 1, journeyEnd: 'respawn' }, { release: OVER_1_S });
    const xs = seen(along, 6000).map(([, x]) => x);
    expect(Math.min(...xs)).toBe(coordinateMin);
    expect(Math.max(...xs)).toBeGreaterThan(coordinateMin);
    const foot = routeOf('a>b', { places: { a: [0.1, LIMITS.coordinateMax], b: [0.9, LIMITS.coordinateMax] } });
    const ys = seen(crowd(foot, { count: 8, sway: 1 }, { release: OVER_1_S }), 6000).map(([, , y]) => y);
    expect(Math.max(...ys)).toBe(LIMITS.coordinateMax);
    expect(Math.min(...ys)).toBeLessThan(LIMITS.coordinateMax);
  });
});

describe('sway', () => {
  it('keeps to its line without any, and within a fiftieth of the picture’s width with all of it', () => {
    const at = (sway: number, aspect: number) =>
      seen(crowd(LINE, { count: 100, sway }, { aspect, release: OVER_1_S }), 4000);
    for (const [, , y] of at(0, 1)) expect(y).toBeCloseTo(0.3, 12);
    for (const aspect of [0.5, 1, 3]) {
      const off = at(1, aspect).map(([, , y]) => (y - 0.3) * aspect);
      expect(Math.max(...off)).toBeGreaterThan(0.018);
      expect(Math.min(...off)).toBeLessThan(-0.018);
      expect(Math.max(...off.map(Math.abs))).toBeLessThanOrEqual(0.02 + 1e-9);
    }
  });

  it('is square to the line as it looks on the picture, not as its fractions stand', () => {
    const slope = routeOf('a>b', { places: { a: [0, 0], b: [0.8, 0.2] } });
    const aspect = 2;
    const [plain, swayed] = [0, 1].map((sway) => seen(crowd(slope, { count: 50, sway }, { aspect }), 3000));
    plain?.forEach(([, x, y], i) => {
      const [, sx = 0, sy = 0] = swayed?.[i] ?? [];
      expect((sx - x) * 0.8 + (sy - y) * aspect * (0.2 * aspect)).toBeCloseTo(0, 9);
    });
  });

  it('goes by the dot’s own way, so it is the same whichever way the lead walks the line', () => {
    const places = { a: [0.1, 0.5], b: [0.9, 0.5] } as const;
    const from = (leadStart: string) => routeOf('a-b', { places, leadStart, starts: ['a'], ends: ['b'] });
    const [one, other] = ['a', 'b'].map((start) => seen(crowd(from(start), { count: 20, sway: 1 }), 2500));
    expect(one).toEqual(near(other ?? []));
  });
});

describe('when a journey ends', () => {
  const at = (journeyEnd: JourneyEnd, atMs: number) => seen(crowd(LINE, { journeyEnd }), atMs);

  it('Disappear takes the dot away at that moment', () => {
    expect(at('disappear', 7999)).toHaveLength(1);
    expect(at('disappear', 8001)).toEqual([]);
  });

  it('Collect leaves it exactly on the point, without sway', () => {
    const stays = crowd(LINE, { sway: 1 });
    expect(seen(stays, 8001)).toEqual([[0, 0.9, 0.3]]);
    expect(seen(stays, 80_000_000)).toEqual([[0, 0.9, 0.3]]);
  });

  it('DEF-95: Repeat walks the same lap again, sway included, however late', () => {
    const laps = crowd(LINE, { count: 6, sway: 0.6, paceVariation: 0, journeyEnd: 'repeat' });
    for (const atMs of [700, 2300, 7100]) {
      for (const lap of [1, 2, 500]) expect(seen(laps, atMs + lap * 8000)).toEqual(near(seen(laps, atMs)));
    }
  });

  it('Respawn sets off again at the very moment a journey ends, however late, and so where Repeat does', () => {
    // Codex's case: journeys of two thirds of a second, dots out every 200 ms, so many a frame is some journey's end.
    const short = routeOf('a>b', { places: { a: [0.1, 0.3], b: [0.2, 0.3] } });
    const release = { ...AT_ONCE, startsAtMs: 100, lastsMs: 5000 };
    const walks = (journeyEnd: JourneyEnd, speed: number) =>
      crowd(short, { count: 25, speed, journeyEnd }, { release });
    expect(seen(walks('respawn', 0.15), 4200)[0]).toEqual([0, 0.1, 0.3].map((n): unknown => expect.closeTo(n, 8)));
    for (const speed of [0.15, 0.3, 0.6, 0.7]) {
      const [again, laps] = [walks('respawn', speed), walks('repeat', speed)];
      for (const fromMs of [0, 60_000, 43_200_000]) {
        for (let atMs = fromMs; atMs < fromMs + 12_000; atMs += 100) {
          const near = seen(laps, atMs).map((dot) => dot.map((n): unknown => expect.closeTo(n, 7)));
          expect(seen(again, atMs)).toEqual(near);
        }
      }
    }
  });

  it('a journey is over, and a dot is out, at that very moment, when rounding could fall either way', () => {
    const short = routeOf('a>b', { places: { a: [0.1, 0.3], b: [0.2, 0.3] } });
    const walks = (startsAtMs: number, speed: number, journeyEnd: JourneyEnd) =>
      crowd(short, { count: 1, speed, journeyEnd }, { release: { ...AT_ONCE, startsAtMs } });
    for (let tenth = 1; tenth < 400; tenth += 1) {
      for (const speed of [0.1, 0.15, 0.3, 0.7]) {
        const outMs = tenth / 10;
        const endMs = (tenth * speed + 1000) / (10 * speed);
        expect(seen(walks(outMs, speed, 'disappear'), endMs)).toEqual([]);
        expect(seen(walks(outMs, speed, 'respawn'), endMs)[0]?.[1]).toBeCloseTo(0.1, 8);
        // The same moment by another sum: a tenth at a time.
        const summed = Array.from({ length: tenth }).reduce((sum: number) => sum + 0.1, 0);
        expect(seen(walks(outMs, speed, 'collect'), summed)).toHaveLength(1);
      }
    }
  });

  it('sways up to the very moment its journey ends, never on its bare point a billionth of a second before', () => {
    const slant = routeOf('a>b', { places: { a: [0, 0], b: [0.3, 0.3] } });
    for (const journeyEnd of ['disappear', 'repeat', 'respawn'] as const) {
      for (const speed of [0.02, 0.07, 0.1, 0.13, 0.3]) {
        const walks = crowd(slant, { count: 1, speed, sway: 1, journeyEnd });
        const endMs = walks.journeysMs[0] ?? NaN;
        const before = seen(walks, endMs - 1e-4)[0]?.map((n): unknown => expect.closeTo(n, 5));
        for (const byMs of [5e-6, 3e-6, 1.6e-6]) expect(seen(walks, endMs - byMs)[0]).toEqual(before);
      }
    }
  });

  it('DEF-95: at the greatest speed, half a day in, the end of a lap is its beginning', () => {
    const short = routeOf('a>b', { places: { a: [0.1, 0.3], b: [0.2, 0.3] } });
    const laps = crowd(short, { count: 1, speed: 1000, journeyEnd: 'repeat' });
    for (let lap = 0; lap < 50; lap += 1) expect(seen(laps, 43_200_000 + lap / 10)[0]?.[1]).toBeCloseTo(0.1, 7);
    // And of a round, where a swaying dot turns from the last line to the first.
    const places = { a: [0.1, 0.1], b: [0.5, 0.1], c: [0.5, 0.4] } as const;
    const round = crowd(routeOf('a>b b>c c>a', { places }), { count: 1, sway: 1, speed: 1000, journeyEnd: 'repeat' });
    const first = seen(round, 0)[0]?.map((n): unknown => expect.closeTo(n, 5));
    const lapMs = round.course.rings[0] ?? NaN;
    for (let lap = 36_000_000; lap < 36_000_200; lap += 1) expect(seen(round, lap * lapMs)[0]).toEqual(first);
  });

  it('DEF-95: to the bit, at the very moment a lap ends too, when rounding could fall either way', () => {
    // Codex's case: a lap of 250 ms, dots out at even moments, so many a frame is the very end of some dot's lap.
    const short = routeOf('a>b', { places: { a: [0.1, 0.3], b: [0.2, 0.3] } });
    const release = { ...AT_ONCE, startsAtMs: 100, lastsMs: 5000 };
    const laps = crowd(short, { count: 50, speed: 0.4, journeyEnd: 'repeat' }, { release });
    const first = seen(laps, 5100);
    expect(first[3]).toEqual([3, 0.1 + 0.4 * 0.15, 0.3].map((n): unknown => expect.closeTo(n, 9)));
    for (let ms = 0; ms < 250; ms += 10) {
      const once = seen(laps, 5100 + ms);
      for (const lap of [1, 2, 3, 7, 4000]) expect(seen(laps, 5100 + ms + lap * 250)).toEqual(once);
    }
  });

  it('DEF-95: to the bit at a corner, where a swaying dot turns, on a line of its own or a ring', () => {
    const places = { a: [0.1, 0.1], b: [0.5, 0.1], c: [0.5, 0.4], d: [0.2, 0.7] } as const;
    for (const specs of ['a>b b>c c>d', 'a>b b>c c>d d>a', 'a>b b>c c>d d>b']) {
      const laps = crowd(routeOf(specs, { places }), { count: 20, sway: 1, paceVariation: 0.5, journeyEnd: 'repeat' });
      const { ends, rings, toGo } = laps.course;
      const round = Math.max(...rings);
      for (let dot = 0; dot < 20; dot += 1) {
        const rate = (laps.walking.speed * (1 + 0.5 * (2 * draw(laps.walking.seed, dot, -2) - 1))) / 1000;
        const before = round < 0 || rings[0] === round ? 0 : (toGo[0] ?? NaN);
        const lapMs = (round < 0 ? (toGo[0] ?? NaN) : round) / rate;
        // The first round, then each corner on it.
        for (const corner of ends.flatMap((each) => [...each])) {
          const atMs = (before + corner) / rate;
          const once = seen(laps, atMs + lapMs)[dot];
          for (const lap of [2, 3, 50, 1001]) expect(seen(laps, atMs + lap * lapMs)[dot]).toEqual(once);
        }
      }
    }
  });

  it('DEF-95: at a corner a swaying dot is on the same line in every lap, wherever rounding puts the corner', () => {
    // Codex's case, its third dot's lap 506 laps on.
    const [a, b, c] = [[0.379, 0.539], [0.003, 0.174], [0.714, 0.653]] as const;
    const chain = routeOf('a>b b>c c>d d>e', { places: { a, b, c, d: [0.004, 0.216], e: [0.565, 0.781] } });
    const laps = crowd(chain, { count: 4, speed: 2, paceVariation: 0.5, sway: 1, journeyEnd: 'repeat' });
    const once = seen(laps, 1515.6788975805596)[3]?.map((n): unknown => expect.closeTo(n, 6));
    expect(seen(laps, 527373.3087566745)[3]).toEqual(once);
  });

  it('DEF-95: round a ring each round is a lap, sway included, and none begins with a jump aside', () => {
    // 0.4 round at a tenth a second, so 4,000 ms.
    const places = { b: [0.1, 0.5], c: [0.3, 0.5] } as const;
    const ring = crowd(routeOf('b>c c>b', { places }), { count: 30, sway: 1, journeyEnd: 'repeat' });
    for (const atMs of [100, 1900, 3700]) {
      for (const round of [1, 2, 500]) expect(seen(ring, atMs + round * 4000)).toEqual(near(seen(ring, atMs), 6));
    }
    // How far aside, whichever side: this ring turns straight back at its points, and right of the line with it.
    const [before, after] = [3999.99, 4000.01].map((atMs) => seen(ring, atMs).map(([, , y]) => Math.abs(y - 0.5)));
    before?.forEach((aside, i) => expect(Math.abs(aside - (after?.[i] ?? NaN))).toBeLessThan(1e-4));
  });

  it('DEF-95: with paces of their own each dot’s lap is still its own first one', () => {
    const laps = crowd(LINE, { count: 40, sway: 1, paceVariation: 0.5, journeyEnd: 'repeat' });
    for (let dot = 0; dot < 40; dot += 1) {
      const lapMs = laps.journeysMs[dot * (ROUND + 1)] ?? NaN;
      expect(seen(laps, 1500 + 3 * lapMs)[dot]).toEqual(near(seen(laps, 1500))[dot]);
    }
  });

  it('Respawn sets off again at a pace and sway of its own (DEF-77)', () => {
    const own = { count: 12, speed: 0.4, paceVariation: 0.2 };
    const [again, same] = (['respawn', 'repeat'] as const).map((journeyEnd) => crowd(LINE, { ...own, journeyEnd }));
    if (!again || !same) throw new Error('No crowd');
    expect(seen(again, 1000)).toEqual(seen(same, 1000));
    for (const atMs of [4000, 6500, 9000]) {
      seen(again, atMs).forEach(([, x], i) => {
        expect(Math.abs(x - (seen(same, atMs)[i]?.[1] ?? x))).toBeGreaterThan(1e-4);
      });
    }
    // No variation leaves the places along the line alike, and sway still differs.
    const [swayed, alike] = (['respawn', 'repeat'] as const).map((journeyEnd) =>
      seen(crowd(LINE, { count: 6, speed: 0.4, sway: 0.6, journeyEnd }), 5000),
    );
    swayed?.forEach(([, x, y], i) => {
      expect(x).toBeCloseTo(alike?.[i]?.[1] ?? NaN, 9);
      expect(Math.abs(y - (alike?.[i]?.[2] ?? y))).toBeGreaterThan(1e-5);
    });
  });

  it('a journey of no length is over at once, and leaves the dot standing or gone', () => {
    const together = { a: [0.4, 0.6], b: [0.4, 0.6] } as const;
    // The other point is elsewhere, so a dot that set off from it would be seen there.
    const apart = { a: [0.4, 0.6], b: [0.9, 0.1] } as const;
    // Two points in one place; and a start marked where no line leads on.
    for (const route of [
      routeOf('a>b', { places: together }),
      routeOf('b>a', { places: apart, starts: ['a'], leadStart: 'a' }),
    ]) {
      const all = (journeyEnd: JourneyEnd) => crowd(route, { count: 3, journeyEnd, sway: 1 });
      expect(seen(all('disappear'), 0)).toEqual([]);
      expect(all('disappear').lastEndMs).toBe(0);
      for (const end of ['collect', 'respawn', 'repeat'] as const) {
        expect(seen(all(end), 5000)).toEqual([0, 1, 2].map((dot) => [dot, 0.4, 0.6]));
      }
    }
  });
});

describe('a moment that never comes', () => {
  it('shows no dot, whatever the crowd: the end of one that has none, or no number at all', () => {
    const ring = routeOf('a>b b>c c>a');
    for (const route of [LINE, ring]) {
      for (const journeyEnd of ['disappear', 'collect', 'respawn', 'repeat'] as const) {
        const walks = crowd(route, { count: 3, journeyEnd });
        for (const never of [Infinity, -Infinity, NaN]) expect(seen(walks, never)).toEqual([]);
      }
    }
  });
});

describe('a crowd at no speed', () => {
  it('stands where its dots set off, and a journey of no length is over there too', () => {
    expect(seen(crowd(LINE, { speed: 0, journeyEnd: 'disappear' }), 9000)).toEqual([[0, 0.1, 0.3]]);
    const nowhere = routeOf('a>b', { places: { a: [0.4, 0.6], b: [0.4, 0.6] } });
    expect(seen(crowd(nowhere, { speed: 0, journeyEnd: 'disappear' }), 9000)).toEqual([]);
  });
});

describe('lastEndMs', () => {
  it('is the moment the last dot is gone: some are left just before it, none at it', () => {
    fc.assert(
      fc.property(fc.nat(0xffffffff), fc.integer({ min: 1, max: 30 }), (seed, count) => {
        const goes = crowd(routeOf('a>b b>c b>d'), { seed, count, paceVariation: 0.8, journeyEnd: 'disappear' }, {
          release: OVER_1_S,
        });
        expect(seen(goes, goes.lastEndMs)).toEqual([]);
        expect(seen(goes, goes.lastEndMs - 0.001).length).toBeGreaterThan(0);
      }),
    );
  });

  it('waits for the dots that end, where others never do, as v3 did', () => {
    // From a, 0.2 to an end; from r, round a ring for ever.
    const places = { a: [0, 0], b: [0.2, 0], r: [0.5, 0.5], s: [0.6, 0.5] } as const;
    const both = routeOf('a>b r>s s>r', { places, starts: ['a', 'r'] });
    const goes = crowd(both, { count: 20, journeyEnd: 'disappear' });
    expect(goes.lastEndMs).toBeCloseTo(2000, 6);
    const left = seen(goes, goes.lastEndMs).length;
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(20);
    expect(seen(goes, 1e9)).toHaveLength(left);
  });

  it('TST-16.1: a crowd that repeats, respawns or can never end has none; one of no dots is over at once', () => {
    const ends = (route: Route, journeyEnd: JourneyEnd, count = 3) => crowd(route, { journeyEnd, count }).lastEndMs;
    expect(ends(LINE, 'repeat')).toBe(Number.POSITIVE_INFINITY);
    expect(ends(LINE, 'respawn')).toBe(Number.POSITIVE_INFINITY);
    expect(ends(routeOf('a>b b>c c>b'), 'disappear')).toBe(Number.POSITIVE_INFINITY);
    expect(ends(LINE, 'collect')).toBeCloseTo(8000, 6);
    expect(ends(LINE, 'repeat', 0)).toBe(0);
    const alone = crowd({ ...LINE, lines: [] }, { count: 3 });
    expect([alone.lastEndMs, seen(alone, 5000)]).toEqual([0, []]);
  });
});

describe('a journey with no end', () => {
  it('goes round a ring for ever, however late the moment', () => {
    // 0.1 to the ring, then 0.4 round it, in two parts as dots join it at two points.
    const places = { a: [0, 0], b: [0.1, 0], c: [0.3, 0], z: [0.3, 0.1] } as const;
    const ring = crowd(routeOf('a>b b>c c>b z>c', { places }), { count: 40, journeyEnd: 'disappear' });
    const [early, half] = [2500, 4500].map((atMs) => seen(ring, atMs));
    // Half way round later, a dot on its way out is on its way back.
    expect(new Set(early?.map(([, x]) => x.toFixed(3)))).toEqual(new Set(['0.250', '0.150']));
    half?.forEach(([, x], i) => expect(x).toBeCloseTo(0.4 - (early?.[i]?.[1] ?? NaN), 9));
    expect(seen(ring, 2500 + 4000 * 20_000)).toEqual(near(early ?? [], 6));
  });

  it('on rings of no length, stands there, forks or none', () => {
    const here = [0.4, 0.6] as const;
    const places = { a: here, b: here, c: here };
    for (const specs of ['a>b b>a', 'a>b b>a a>c c>a']) {
      const still = crowd(routeOf(specs, { places }), { count: 2, journeyEnd: 'disappear' });
      expect(seen(still, 5000)).toEqual([0, 1].map((dot) => [dot, 0.4, 0.6]));
    }
  });

  it('through points in one place, and lines of no length, goes on to those with some', () => {
    const places = { a: [0.1, 0.5], b: [0.3, 0.5], c: [0.3, 0.5], d: [0.7, 0.5] } as const;
    // Half way or so: samples are dense by the two points, so it slows there.
    expect(seen(crowd(routeOf('a>b b>c c>d', { places })), 4000)).toEqual(near([[0, 0.5, 0.5]], 1));
    // v3's own case: round b and c, in one place, until a rare way out is drawn.
    const lines = new Map([['c>d', 0.01]]);
    const rare = crowd(routeOf('a>b b>c c>b c>d', { places }), { count: 50 }, { weights: { ...EVEN, lines } });
    // As the lead has it, a line between two such points inside a curve takes a sliver of time, so ask long after.
    expect(seen(rare, 10_000_000)).toEqual(near(Array.from({ length: 50 }, (_, dot) => [dot, 0.7, 0.5] as const)));
  });

  it('sways on a ring as on any line', () => {
    const places = { b: [0.1, 0.5], c: [0.3, 0.5] } as const;
    const ring = crowd(routeOf('b>c c>b', { places }), { count: 60, sway: 1, journeyEnd: 'disappear' });
    const off = seen(ring, 9000).map(([, , y]) => Math.abs(y - 0.5));
    expect(Math.max(...off)).toBeGreaterThan(0.018);
  });

  it('joins a ring with no jump aside', () => {
    // 0.33 along to b, straight on into the ring; the walk there is 3,300 ms.
    const places = { a: [0, 0.5], b: [0.33, 0.5], c: [0.6, 0.5] } as const;
    const joins = crowd(routeOf('a>b b>c c>b', { places }), { count: 30, sway: 1, journeyEnd: 'disappear' });
    const joinsMs = (joins.course.widths[0] ?? NaN) * 10_000;
    const [before, after] = [-0.01, 0.01].map((ms) => seen(joins, joinsMs + ms));
    before?.forEach(([, , y], i) => expect(Math.abs(y - (after?.[i]?.[2] ?? NaN))).toBeLessThan(1e-4));
  });

  it('through forks, stops after 2,048 of them where it is, as v3 did after as many points', () => {
    // Two rings that meet at a, 0.2 and 0.4 round.
    const places = { a: [0.5, 0.5], b: [0.6, 0.5], c: [0.7, 0.5] } as const;
    const eight = crowd(routeOf('a>b b>a a>c c>a', { places }), { count: 5, journeyEnd: 'disappear' });
    expect(eight.lastEndMs).toBe(Number.POSITIVE_INFINITY);
    expect(seen(eight, 2048 * 4000)).toEqual([0, 1, 2, 3, 4].map((dot) => [dot, 0.5, 0.5]));
    expect(seen(eight, 1_234_567).some(([, x]) => x !== 0.5)).toBe(true);
  });

  it('through forks, Repeat walks its first 2,048 again and again, as v3 did', () => {
    const places = { a: [0.5, 0.5], b: [0.6, 0.5], c: [0.7, 0.5] } as const;
    const make = () => crowd(routeOf('a>b b>a a>c c>a', { places }), { count: 5, sway: 1, journeyEnd: 'repeat' });
    const eight = make();
    // Past where each lap ends, which is 2,048 rings of 2 or 4 s on.
    const late = 2048 * 4000 + 700;
    seen(eight, late);
    const laps = [...eight.lastOn.lap].map((widths) => widths * 10_000);
    laps.forEach((lapMs, dot) => {
      expect(lapMs).toBeGreaterThan(2048 * 2000);
      expect(lapMs).toBeLessThan(2048 * 4000);
      for (const atMs of [700, 123_456, lapMs - 900]) {
        const first = near(seen(make(), atMs), 5)[dot];
        expect(seen(eight, atMs + lapMs)[dot]).toEqual(first);
        expect(seen(eight, atMs + 7 * lapMs)[dot]).toEqual(first);
      }
    });
    // To the bit, whatever was asked before, at the very end of a lap too.
    for (const atMs of [late, laps[0] ?? NaN, 900, 3 * late, (laps[0] ?? NaN) * 2, late]) {
      expect(seen(eight, atMs)).toEqual(seen(make(), atMs));
    }
  });

  it('through forks, a lap so ended is of 2,048 ways, no fewer', () => {
    // Two rings, each 0.2 round.
    const places = { a: [0.5, 0.5], b: [0.6, 0.5], c: [0.4, 0.5] } as const;
    const even = crowd(routeOf('a>b b>a a>c c>a', { places }), { count: 3, journeyEnd: 'repeat' });
    seen(even, 1e7);
    for (const lap of even.lastOn.lap) expect(lap).toBeCloseTo(2048 * 0.2, 6);
  });

  it('with a way out too rare to be found, it stops there too, and has no end', () => {
    const lines = new Map([['b>x', 1e-6]]);
    const route = routeOf('a>b b>a b>x');
    const rare = crowd(route, { count: 2, journeyEnd: 'disappear' }, { weights: { ...EVEN, lines } });
    expect(rare.lastEndMs).toBe(Number.POSITIVE_INFINITY);
    const stopped = seen(rare, 1e9);
    expect(stopped).toHaveLength(2);
    expect(seen(rare, 2e9)).toEqual(stopped);
    const points = route.points.map(({ x, y }) => `${x} ${y}`);
    for (const [, x, y] of stopped) expect(points).toContain(`${x} ${y}`);
  });

  it('is not cut short on a route of more points than v3 would walk', () => {
    const specs = Array.from({ length: 3000 }, (_, i) => `p${i}>p${i + 1}`).join(' ');
    const places = Object.fromEntries(Array.from({ length: 3001 }, (_, i) => [`p${i}`, [i / 3000, 0.5] as const]));
    const far = crowd(routeOf(specs, { places }), {});
    expect(far.lastEndMs).toBeCloseTo(10_000, 3);
    expect(seen(far, 9000)).toEqual(near([[0, 0.9, 0.5]], 4));
    expect(seen(far, 20_000)).toEqual([[0, 1, 0.5]]);
  });
});

describe('a respawning dot, long after', () => {
  const one = crowd(LINE, { speed: 0.4, paceVariation: 0.5, sway: 1, journeyEnd: 'respawn' });
  seen(one, 1e9);
  const lasts = (journey: number) => one.journeysMs[journey] ?? NaN;
  const round = Array.from({ length: ROUND }, (_, i) => lasts(i + 1)).reduce((sum, ms) => sum + ms, 0);

  it('takes its journeys’ paces again after a round of 64, and never their sway', () => {
    const early = seen(one, lasts(0) + 100);
    const later = seen(one, lasts(0) + round + 100);
    expect(later[0]?.[1]).toBeCloseTo(early[0]?.[1] ?? NaN, 6);
    expect(Math.abs((later[0]?.[2] ?? 0) - (early[0]?.[2] ?? 0))).toBeGreaterThan(1e-5);
    expect(new Set(Array.from({ length: ROUND }, (_, i) => lasts(i + 1).toFixed(6))).size).toBe(ROUND);
  });
});

describe('CROWD-05.2: a large crowd’s first walk', () => {
  it('of 5,000 dots round a loop with a rare way out is far under v3’s second and more', () => {
    const lines = new Map([['c>e', 0.01]]);
    const started = performance.now();
    const many = crowd(
      routeOf('a>b b>c c>d d>a c>e'),
      { count: 5000, seed: 7, paceVariation: 0.3, journeyEnd: 'disappear' },
      { weights: { ...EVEN, lines }, release: OVER_1_S },
    );
    // About 30 ms on the owner's Mac, where v3 takes 1,450; the bound is loose, as CI's machines are slower.
    expect(performance.now() - started).toBeLessThan(500);
    expect(Number.isFinite(many.lastEndMs)).toBe(true);
    expect(seen(many, 60_000).length).toBeGreaterThan(4000);
  });
});
