// FEAT-04 stage 2: the walk over made networks, held to a plain one that goes point by point and keeps nothing, and to
// itself: a frame is the same whatever was asked before it.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { pointAt } from '../../../core/geometry/path';
import type { Route } from '../../../core/model/scene';
import { composeTimeline } from '../../../core/timing/timeline';
import { draw } from './hash';
import { ENDS, firstLeg, FORKS, legAfter, startFor } from './legs';
import { networkOf } from './network';
import { CALM, crowd, EVEN, OVER_1_S, routeOf, seen } from './standins';
import { placeDots, ROUND, roomFor, type Crowd, type JourneyEnd, type Walking } from './walk';

/**
 * The walk done the plain way: every point, every time, every journey from the first, with nothing kept. `gone` for a
 * dot no longer there, `anywhere` for one that never gets on, as all its lines from there have no length.
 */
function plainly(
  route: Route,
  walking: Walking,
  dot: number,
  sinceMs: number,
): readonly [number, number] | 'gone' | 'anywhere' {
  const network = networkOf(route, EVEN);
  const { walk, shapes, places } = composeTimeline(route, 1);
  const entered = new Map(walk.walked.map((line) => [line.lineId, line.from]));
  const { seed, speed, paceVariation, journeyEnd } = walking;
  const placeOf = (id: string) => places.get(id) ?? { x: NaN, y: NaN };
  let leftMs = sinceMs;
  for (let journey = 0; journey <= ROUND || leftMs < sinceMs; journey += 1) {
    const alike = journeyEnd === 'repeat' || journey === 0 ? 0 : ((journey - 1) % ROUND) + 1;
    const channel = (n: number) => draw(seed, dot, alike * 0x10000 + n);
    const strays = 2 * draw(seed, dot, alike === 0 ? -2 : -5 - (alike - 1) * 3) - 1;
    const rate = (speed * (1 + paceVariation * strays)) / 1000;
    let at = network.starts[Math.floor(channel(0) * network.starts.length)] ?? '';
    let [came, fork] = ['', 1];
    for (let still = 0; ; still += 1) {
      // Round and round between points in one place, no time passes.
      if (still > 5000) return 'anywhere';
      if (came !== '' && network.ends.has(at)) break;
      const all = (network.on.get(at)?.ways ?? []).flatMap((way) => network.ways[way] ?? []);
      const onward = all.filter((way) => way.lineId !== came);
      const ways = onward.length > 0 ? onward : all;
      if (ways.length === 0) break;
      const chosen = came === '' || ways.length > 1 ? Math.floor(channel(fork++) * ways.length) : 0;
      const way = ways[chosen];
      const shape = shapes.get(way?.lineId ?? '');
      if (!way || !shape) throw new Error('No way on');
      const lastsMs = shape.lengthWidths / rate;
      if (leftMs < lastsMs) {
        const gone = leftMs / lastsMs;
        const forward = (entered.get(way.lineId) ?? route.lines.find(({ id }) => id === way.lineId)?.from) === way.from;
        const { x, y } = pointAt(shape.samples, forward ? gone : 1 - gone) ?? { x: NaN, y: NaN };
        return [x, y];
      }
      leftMs -= lastsMs;
      if (lastsMs > 0) still = 0;
      [at, came] = [way.to, way.lineId];
    }
    if (journeyEnd === 'disappear') return 'gone';
    if (journeyEnd === 'collect') return [placeOf(at).x, placeOf(at).y];
  }
  return 'anywhere';
}

describe('over made networks', () => {
  const name = fc.constantFrom(...'abcdef');
  // On a grid, so points are in one place or well apart.
  const coordinate = fc.integer({ min: 0, max: 10 }).map((tenths) => tenths / 10);
  const routes = fc
    .record({
      lines: fc.uniqueArray(fc.tuple(name, name, fc.constantFrom('>', '-')), {
        minLength: 1,
        maxLength: 9,
        selector: ([from, to, way]) => `${from}${way}${to}`,
      }),
      places: fc.array(fc.tuple(coordinate, coordinate), { minLength: 6, maxLength: 6 }),
      starts: fc.uniqueArray(name, { maxLength: 2 }),
      ends: fc.uniqueArray(name, { maxLength: 2 }),
    })
    .map(({ lines, places, starts, ends }) => {
      const specs = lines.flatMap(([from, to, way]) => (from === to ? [] : [`${from}${way}${to}`]));
      const at = Object.fromEntries([...'abcdef'].map((id, i) => [id, places[i] ?? ([0, 0] as const)]));
      return { specs: specs.length > 0 ? specs : ['a>b'], options: { places: at, starts, ends } };
    });
  const journeyEnds = fc.constantFrom<JourneyEnd>('disappear', 'collect', 'respawn', 'repeat');
  const walks = fc.record({ seed: fc.nat(0xffffffff), journeyEnd: journeyEnds });
  const moments = fc.array(fc.double({ min: 0, max: 60_000, noNaN: true }), { minLength: 1, maxLength: 5 });

  it('each dot is where walking plainly, point by point, puts it', () => {
    fc.assert(
      fc.property(routes, walks, moments, ({ specs, options }, own, at) => {
        const route = routeOf(specs.join(' '), options);
        const walking = { ...CALM, ...own, count: 3, speed: 0.15, paceVariation: 0.5 };
        const made = crowd(route, walking);
        for (const atMs of at) {
          const there = new Map(seen(made, atMs).map(([dot, x, y]) => [dot, [x, y]]));
          for (let dot = 0; dot < 3; dot += 1) {
            const plain = plainly(route, walking, dot, atMs);
            const place = there.get(dot);
            if (plain === 'anywhere') expect(place).toBeDefined();
            else if (plain === 'gone' || place === undefined) expect(place ?? 'gone').toBe(plain);
            else expect(Math.hypot((place[0] ?? NaN) - plain[0], (place[1] ?? NaN) - plain[1])).toBeLessThan(1e-6);
          }
        }
      }),
      { numRuns: 250 },
    );
  });

  it('a moment shows the same dots, to the bit, whatever was asked before it', () => {
    fc.assert(
      fc.property(routes, walks, moments, ({ specs, options }, own, at) => {
        const route = routeOf(specs.join(' '), options);
        const make = () => crowd(route, { ...own, count: 5, paceVariation: 0.5, sway: 1 }, { release: OVER_1_S });
        const asked = make();
        const room = roomFor(asked);
        // Every moment there and back, with the very moments that a dot's journeys end among them.
        const lastsMs = (dot: number, journey: number) => asked.journeysMs[dot * (ROUND + 1) + journey] ?? NaN;
        // A respawning dot's second journey is measured once it is asked for.
        const firstEnds = [...asked.releasedMs].map((outMs, dot) => outMs + lastsMs(dot, 0));
        for (const atMs of firstEnds.filter(Number.isFinite)) seen(asked, atMs, room);
        const next = own.journeyEnd === 'respawn' ? 1 : 0;
        const ends = firstEnds.flatMap((ms, dot) => [ms, ms + lastsMs(dot, next)]).filter(Number.isFinite);
        for (const atMs of [...at, ...ends, ...[...at].reverse()]) {
          expect(seen(asked, atMs, room)).toEqual(seen(make(), atMs));
        }
      }),
      { numRuns: 100 },
    );
  });

  /** The leg a dot sets off on. */
  const firstOf = ({ course: { map }, walking: { seed } }: Crowd, dot: number) =>
    firstLeg(map, startFor(map, seed, dot, 0), seed, dot, 0);
  /** How far into its first journey a dot comes to the end of each line, up to ten legs on, twice round a ring. */
  const cornersOf = (made: Crowd, dot: number): number[] => {
    const { map, ends, widths } = made.course;
    const { seed } = made.walking;
    const corners: number[] = [];
    let leg = firstOf(made, dot);
    let [begins, fork] = [0, 2];
    for (let on = 0; on < 10 && leg >= 0; on += 1) {
      for (const end of ends[leg] ?? []) corners.push(begins + end);
      begins += widths[leg] ?? NaN;
      const [from, follows] = [map.legs[leg], map.follows[leg] ?? ENDS];
      leg = follows === FORKS && from ? legAfter(map, from, seed, dot, 0, fork++) : follows;
    }
    return corners;
  };

  // One moment a corner is left out, `CLOSE` before it, where a dot turns: some moment must divide the two (`lapped`).
  it('no corner, fork or end is a matter of rounding: at each, moments a hair or laps apart show one place', () => {
    // Two points stand in one place or a thousandth apart: nearer, a corner could fall on the hair itself.
    const side = fc.integer({ min: 0, max: 1000 }).map((n) => n / 1000);
    const place = fc.tuple(side, side);
    const spots = fc.tuple(place, place, place, place, place, place);
    // Points in a row; with lines that join it, a way off at each, or both; a ring, joined, and with ways in to it.
    const chain = 'a>b b>c c>d d>e';
    const nets = fc.constantFrom(
      ...['', 'x>b x>c x>d', 'b>x c>x d>x', 'x>b x>c b>e', 'e>a', 'e>a x>b x>d', 'e>b', 'e>b x>c x>e'].map((more) =>
        `${chain} ${more}`.trim(),
      ),
    );
    const own = fc.record({
      seed: fc.integer({ min: 0, max: 1000 }),
      speed: fc.double({ min: 0.02, max: 5, noNaN: true }),
      journeyEnd: fc.constantFrom<JourneyEnd>('repeat', 'respawn', 'collect', 'disappear'),
    });
    fc.assert(
      fc.property(nets, spots, own, (specs, [a, b, c, d, e, x], set) => {
        const route = routeOf(specs, { places: { a, b, c, d, e, x } });
        const made = crowd(route, { ...set, count: 3, paceVariation: 0.5, sway: 1 });
        const { rings } = made.course;
        const room = roomFor(made);
        // What differs is gathered and asked about once, as an `expect` for each moment would take most of the time.
        const apart: unknown[] = [];
        for (let dot = 0; dot < 3; dot += 1) {
          /** Its place at a moment, or one off the map where it is gone. */
          const at = (ms: number): readonly [number, number] => {
            placeDots(made, ms, room);
            const i = room.dots.subarray(0, room.count).indexOf(dot);
            return [room.x[i] ?? 9, room.y[i] ?? 9];
          };
          const rate = (set.speed * (1 + 0.5 * (2 * draw(set.seed, dot, -2) - 1))) / 1000;
          const journeyMs = made.journeysMs[dot * (ROUND + 1)] ?? NaN;
          const ends = Number.isFinite(journeyMs);
          const lapMs = ends ? journeyMs : Math.max(...rings) / rate;
          // A repeating dot's laps are one and the same, and so are the rounds of one that sets off on a ring.
          const alike = ends ? set.journeyEnd === 'repeat' : (rings[firstOf(made, dot)] ?? -1) >= 0;
          for (const corner of cornersOf(made, dot)) {
            const once = at(corner / rate);
            for (const lap of [0, 1, 506, 9999]) {
              const atMs = corner / rate + lap * lapMs;
              // A scene's times go no further than a day.
              if (atMs > 86_400_000) continue;
              const there = at(atMs);
              for (const other of [at(atMs - 3e-8), at(atMs + 3e-8), alike ? once : there]) {
                const far = Math.hypot(there[0] - other[0], there[1] - other[1]);
                if (!(far < 1e-5)) apart.push({ dot, lap, atMs, there, other });
              }
            }
          }
        }
        expect(apart).toEqual([]);
      }),
      { numRuns: 400 },
    );
  });

  it('so does the very moment a dot passes a fork, come to from before or after', () => {
    const places = { a: [0, 0], b: [0.5, 0], c: [0.5, 0.5], d: [1, 0] } as const;
    // A width a millisecond, so a moment is a distance, exactly.
    const make = () => crowd(routeOf('a>b b>c b>d', { places }), { count: 9, speed: 1000, sway: 1 });
    const asked = make();
    const fork = asked.course.widths[0] ?? NaN;
    for (const atMs of [fork * 1.3, fork, fork * 0.7, fork]) expect(seen(asked, atMs)).toEqual(seen(make(), atMs));
  });
});
