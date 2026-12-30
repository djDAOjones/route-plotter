// FEAT-04 stage 1: the ways dots take, by counting where they come out (v3/tests/swarmEngine.test.js:383–408 and
// entryWeightEngine.test.js), what a bend changes (nothing), and the legs' own rules on made networks.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Route } from '../../../core/model/scene';
import { firstLeg, legAfter, legsOf, startFor, type Legs } from './legs';
import { networkOf, type Weights } from './network';
import { routeOf } from './standins';

const SEED = 42;
const mapOf = (route: Route, weights: Partial<Weights> = {}) =>
  legsOf(networkOf(route, { starts: new Map(), lines: new Map(), ...weights }));

/** The points a dot passes on a journey, its start first, for at most `most` legs. */
function passed(map: Legs, dot: number, journey = 0, seed = SEED, most = 50): string[] {
  const { network, legs } = map;
  const start = startFor(map, seed, dot, journey);
  const points = [network.starts[start] ?? 'nowhere'];
  let [at, fork] = [firstLeg(map, start, seed, dot, journey), 2];
  for (let steps = 0; at >= 0 && steps < most; steps += 1) {
    const leg = legs[at];
    if (leg === undefined) throw new RangeError(`No leg ${at}`);
    points.push(...leg.ways.map((way) => network.ways[way]?.to ?? 'nowhere'));
    at = legAfter(map, leg, seed, dot, journey, fork);
    if (leg.next !== null && 'fork' in leg.next) fork += 1;
  }
  return points;
}
const counted = (map: Legs, dots: number, of: (points: string[]) => string | undefined) => {
  const counts: Record<string, number> = {};
  for (let dot = 0; dot < dots; dot += 1) {
    const key = of(passed(map, dot)) ?? 'nowhere';
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
};

describe('the ways dots take', () => {
  it('follow the lines’ weights at a fork', () => {
    const map = mapOf(routeOf('a>m m>x m>y'), { lines: new Map([['m>x', 3]]) });
    const { x = 0, y = 0 } = counted(map, 4000, (points) => points.at(-1));
    expect(x + y).toBe(4000);
    expect(x / y).toBeGreaterThan(2.7);
    expect(x / y).toBeLessThan(3.3);
  });

  it('follow the starts’ weights', () => {
    const map = mapOf(routeOf('a>c b>c'), { starts: new Map([['b', 9]]) });
    const { a = 0, b = 0 } = counted(map, 4000, (points) => points[0]);
    expect(b / a).toBeGreaterThan(8);
    expect(b / a).toBeLessThan(10);
  });

  it('DEF-77.3: split evenly between the ways on from a two-way line, and never go back along it', () => {
    const map = mapOf(routeOf('a-j j-b j-c', { starts: ['a'] }));
    const counts = counted(map, 4000, (points) => points.join(' '));
    expect(Object.keys(counts).sort()).toEqual(['a j b', 'a j c']);
    expect(Math.abs((counts['a j b'] ?? 0) - 2000)).toBeLessThan(120);
  });

  it('never run against a one-way line, and turn back where there is no other way on', () => {
    // A dot that sets off where the line only comes in has nowhere to go: its journey is over there.
    const oneWay = mapOf(routeOf('b>a', { starts: ['a', 'b'] }));
    const ways = new Set(Array.from({ length: 40 }, (_, dot) => passed(oneWay, dot).join(' ')));
    expect([...ways].sort()).toEqual(['a', 'b a']);
    const turning = mapOf(routeOf('a-b b-c', { starts: ['b'], ends: ['a'] }));
    const routes = new Set(Array.from({ length: 40 }, (_, dot) => passed(turning, dot).join(' ')));
    expect([...routes].sort()).toEqual(['b a', 'b c b a']);
  });

  it('are drawn afresh for each of a dot’s journeys', () => {
    const map = mapOf(routeOf('a>m b>m m>x m>y'));
    const journeys = new Set(Array.from({ length: 60 }, (_, journey) => passed(map, 3, journey).join(' ')));
    expect([...journeys].sort()).toEqual(['a m x', 'a m y', 'b m x', 'b m y']);
  });
});

describe('a bend, or a stop with one way on', () => {
  it('sends no dot another way, before a fork or between two', () => {
    const plain = mapOf(routeOf('a>m m>n m>y n>x n>z'));
    const bent = mapOf(routeOf('a>p p>q q>m m>r r>n m>y n>x n>z', { bends: ['p', 'q', 'r'] }));
    const forks = (points: string[]) => points.filter((id) => !'pqr'.includes(id)).join(' ');
    for (let dot = 0; dot < 300; dot += 1) expect(forks(passed(bent, dot))).toBe(forks(passed(plain, dot)));
  });

  it('costs a dot no step: ten thousand points in a line are one leg', () => {
    const specs = Array.from({ length: 9999 }, (_, i) => `p${i}>p${i + 1}`);
    const map = mapOf(routeOf(specs.join(' ')));
    expect(map.legs).toHaveLength(1);
    expect(passed(map, 0).at(-1)).toBe('p9999');
  });

  it('a point where five thousand two-way lines meet is worked out in few steps', () => {
    const map = mapOf(routeOf(Array.from({ length: 5000 }, (_, i) => `c-r${i}`).join(' '), { starts: ['r0'] }));
    expect(map.legs.length).toBeLessThanOrEqual(10_000);
    const [, , far] = passed(map, 1);
    expect(far).toMatch(/^r[1-9]\d*$/);
  });
});

describe('legs on any network', () => {
  const NAMES = 'abcdefgh';
  const name = fc.constantFrom(...NAMES);
  const networks = fc
    .record({
      lines: fc.uniqueArray(fc.tuple(name, name, fc.constantFrom('>', '-')), {
        minLength: 1,
        maxLength: 14,
        selector: ([from, to, way]) => `${from}${way}${to}`,
      }),
      starts: fc.uniqueArray(name, { maxLength: 2 }),
      ends: fc.uniqueArray(name, { maxLength: 2 }),
    })
    .map(({ lines, starts, ends }) => ({ starts, ends, specs: lines.filter(([from, to]) => from !== to) }))
    .filter(({ specs }) => specs.length > 0);

  it('each way is in one leg at most, and every dot can go on from wherever it stands until an end', () => {
    fc.assert(
      fc.property(networks, fc.nat(0xffffffff), ({ specs, starts, ends }, seed) => {
        const route = routeOf(specs.map((spec) => `${spec[0]}${spec[2]}${spec[1]}`).join(' '), { starts, ends });
        const map = mapOf(route);
        const { network, legs } = map;
        const used = legs.flatMap((leg) => leg.ways);
        expect(new Set(used).size).toBe(used.length);
        for (let dot = 0; dot < 6; dot += 1) {
          const points = passed(map, dot, 0, seed, 30);
          points.slice(1).forEach((to, i) => {
            const from = points[i];
            const by = network.ways.findIndex((way) => way.from === from && way.to === to);
            expect(by).toBeGreaterThanOrEqual(0);
            // A point that ends journeys is the last one passed.
            if (network.ends.has(to)) expect(i + 2).toBe(points.length);
          });
        }
        for (const leg of legs) {
          if (leg.next === null) expect(network.ends.has(leg.to)).toBe(true);
          if (!leg.reachesEnd) expect(leg.next).not.toBeNull();
        }
      }),
      { numRuns: 400 },
    );
  });

  it('a dot on a leg said to reach no end never does, and one on any other does in time', () => {
    fc.assert(
      fc.property(networks, fc.nat(0xffffffff), ({ specs, ends }, seed) => {
        const route = routeOf(specs.map((spec) => `${spec[0]}${spec[2]}${spec[1]}`).join(' '), { ends });
        const map = mapOf(route);
        for (let dot = 0; dot < 4; dot += 1) {
          const start = startFor(map, seed, dot, 0);
          const first = map.legs[firstLeg(map, start, seed, dot, 0)];
          if (first === undefined) continue;
          const last = passed(map, dot, 0, seed, 3000).at(-1) ?? '';
          const ended = passed(map, dot, 0, seed, 3001).length === passed(map, dot, 0, seed, 3000).length;
          expect(ended && map.network.ends.has(last) ? 'ends' : 'goes on').toBe(
            reaches(map, dot, seed) ? 'ends' : 'goes on',
          );
        }
      }),
      { numRuns: 60 },
    );
  });

  /** Whether every leg a dot took could still reach an end: once one could not, none after it can. */
  function reaches(map: Legs, dot: number, seed: number): boolean {
    let [at, fork] = [firstLeg(map, startFor(map, seed, dot, 0), seed, dot, 0), 2];
    for (let steps = 0; at >= 0 && steps < 3000; steps += 1) {
      const leg = map.legs[at];
      if (leg === undefined || !leg.reachesEnd) return false;
      at = legAfter(map, leg, seed, dot, 0, fork);
      if (leg.next !== null && 'fork' in leg.next) fork += 1;
    }
    return at < 0;
  }
});
