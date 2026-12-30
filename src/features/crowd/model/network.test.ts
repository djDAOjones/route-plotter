// FEAT-04 stage 1: starts, ends and the ways on, on the plan's own examples (§3) and v3's cases
// (v3/tests/swarmEngine.test.js:383–435, crowdArrival.test.js:436–531, graphRouting.test.js:10–44). v3's test of the
// weight shown at a two-way line (networkEdit.test.js:997) is held the other way round: DEF-77.3.
import { describe, expect, it } from 'vitest';
import { newPoint, type Route } from '../../../core/model/scene';
import { anyJourneyEnds, networkOf, sharesOn, startShares, type Weights } from './network';
import { routeOf } from './standins';

const EVEN: Weights = { starts: new Map(), lines: new Map() };
const lineWeights = (lines: Readonly<Record<string, number>>): Weights => ({
  ...EVEN,
  lines: new Map(Object.entries(lines)),
});
const read = (route: Route, weights = EVEN) => networkOf(route, weights);
const startsAndEnds = (route: Route) => {
  const { starts, ends } = read(route);
  return [starts.join(' '), [...ends].sort().join(' ')];
};

describe('where dots start and where journeys end', () => {
  it('a simple line: its first point and its last', () => {
    expect(startsAndEnds(routeOf('a>b b>c'))).toEqual(['a', 'a c']);
  });

  it('a fork that rejoins, and two starts that join', () => {
    expect(startsAndEnds(routeOf('A>B B>C B>D C>E D>E E>F'))).toEqual(['A', 'A F']);
    expect(startsAndEnds(routeOf('S1>J S2>J J>E'))).toEqual(['S1 S2', 'E S1 S2']);
  });

  it('a loop reached by a line has a start, and no end', () => {
    const route = routeOf('A>B B>C C>D D>B');
    expect(startsAndEnds(route)).toEqual(['A', 'A']);
    expect(anyJourneyEnds(read(route))).toBe(false);
  });

  it('two-way lines alone: the lead’s start, and the points with one line', () => {
    expect(startsAndEnds(routeOf('a-b b-c'))).toEqual(['a', 'a c']);
    expect(startsAndEnds(routeOf('a-b b-c', { leadStart: 'b' }))).toEqual(['b', 'a c']);
  });

  it('a ring alone: the lead’s start, and no end', () => {
    expect(startsAndEnds(routeOf('a>b b>c c>a', { leadStart: 'c' }))).toEqual(['c', '']);
  });

  it('no point left unentered, and a lead that starts where nothing leads on: the first point with a way on', () => {
    expect(startsAndEnds(routeOf('a>b b>a b>c', { leadStart: 'c' }))).toEqual(['a', 'c']);
  });

  it('a marked start stands alone; a marked end adds one, and dots turn back at a two-way line’s far point', () => {
    expect(startsAndEnds(routeOf('a>b b>c c>d', { starts: ['c'], ends: ['b'] }))).toEqual(['c', 'b d']);
    expect(startsAndEnds(routeOf('a-b b-c', { starts: ['c'], ends: ['b'] }))).toEqual(['c', 'b']);
  });

  it('a point no line touches is neither, unless marked', () => {
    const route = routeOf('a>b');
    const apart = { ...route, points: [...route.points, newPoint(() => 'apart', { x: 0, y: 0, kind: 'stop' })] };
    expect(startsAndEnds(apart)).toEqual(['a', 'a b']);
    const marked = { ...apart, marks: [{ point: 'apart', end: 'start' as const }] };
    expect(startsAndEnds(marked)).toEqual(['apart', 'a b']);
  });

  it('with any start marked, dots set off from the marked ones alone, in the order of the route’s points', () => {
    expect(startsAndEnds(routeOf('a>b b>c x>b', { starts: ['b'] }))).toEqual(['b', 'a c x']);
    const three = routeOf('S1>J S2>J S3>J J>E', { starts: ['S3', 'S1'] });
    expect(startsAndEnds(three)).toEqual(['S1 S3', 'E S1 S2 S3']);
  });

  it('a start marked where no line leads on is the only start', () => {
    expect(startsAndEnds(routeOf('a>b b>c', { starts: ['c'] }))).toEqual(['c', 'a c']);
  });

  it('a start marked on a ring or on two-way lines is the only start, wherever the lead starts', () => {
    expect(startsAndEnds(routeOf('a>b b>c c>a', { starts: ['b'], leadStart: 'c' }))).toEqual(['b', '']);
    expect(startsAndEnds(routeOf('a-b b-c', { starts: ['b'], leadStart: 'a' }))).toEqual(['b', 'a c']);
  });

  it('journeys end at the same points, whatever starts are marked', () => {
    for (const specs of ['a>b b>c c>d', 'a-b b-c', 'a>b b>c c>a', 'a>c b>c c-d']) {
      const ends = (starts: string[], marked: string[]) =>
        [...read(routeOf(specs, { starts, ends: marked })).ends].sort();
      for (const marked of [[], ['b']]) {
        for (const starts of [['a'], ['b'], ['c'], ['a', 'c']]) expect(ends(starts, marked)).toEqual(ends([], marked));
      }
    }
  });

  it('a route with no lines lets nobody out, marked or not', () => {
    const alone = { ...routeOf('a>b', { starts: ['a'] }), lines: [] };
    expect(read(alone).starts).toEqual([]);
    expect(anyJourneyEnds(read(alone))).toBe(false);
  });
});

describe('whether an end can be reached', () => {
  it('not when the only end is on a part no start leads to (v3’s triangle, DEF-77 and DEF-93)', () => {
    const triangle = 'a-b b-c c-a';
    expect(anyJourneyEnds(read(routeOf(triangle, { starts: ['a'] })))).toBe(false);
    expect(anyJourneyEnds(read(routeOf(`${triangle} x-y`, { starts: ['a'], ends: ['y'] })))).toBe(false);
    expect(anyJourneyEnds(read(routeOf(`${triangle} x-y`, { starts: ['a', 'x'], ends: ['y'] })))).toBe(true);
    expect(anyJourneyEnds(read(routeOf(`${triangle} c>y`, { starts: ['a'], ends: ['y'] })))).toBe(true);
  });

  it('is exact where only turning back would lead there', () => {
    // From s dots go to j and round the ring; the way back to the end s is left out at j, as j has another way on.
    const route = routeOf('s-j j>k k>m m>k', { starts: ['s'], ends: ['s'] });
    const { ways, reachesEnd } = read(route);
    expect(anyJourneyEnds(read(route))).toBe(false);
    expect(ways.flatMap((way, i) => (reachesEnd[i] ? [`${way.from} to ${way.to}`] : []))).toEqual(['j to s']);
  });

  it('counts a start with no way on as an end reached at once', () => {
    expect(anyJourneyEnds(read(routeOf('a>b', { starts: ['b'], leadStart: 'b' })))).toBe(true);
  });
});

describe('sharesOn', () => {
  const rows = (route: Route, pointId: string, cameBy: string | null, weights = EVEN) =>
    sharesOn(read(route, weights), pointId, cameBy).map(({ lineId, to, percent }) => `${lineId} to ${to}: ${percent}`);

  it('follows the lines’ directions, in their saved order', () => {
    expect(rows(routeOf('i>j j>a b-j'), 'j', 'i>j')).toEqual(['j>a to a: 50', 'b-j to b: 50']);
  });

  it('DEF-77.3: the way back is no choice, so two others share evenly, not 34, 33 and 33', () => {
    const route = routeOf('a-j j-b j-c');
    expect(rows(route, 'j', 'a-j')).toEqual(['j-b to b: 50', 'j-c to c: 50']);
    expect(rows(route, 'j', 'j-b')).toEqual(['a-j to a: 50', 'j-c to c: 50']);
    // Dots that set off there came by no line, so all three are theirs to take.
    expect(rows(route, 'j', null)).toEqual(['a-j to a: 34', 'j-b to b: 33', 'j-c to c: 33']);
  });

  it('DEF-77.3: v3’s own case, weights of 1 and 3: nobody who came by the first line is said to go back', () => {
    const route = routeOf('a-b b-c');
    expect(rows(route, 'b', 'a-b', lineWeights({ 'b-c': 3 }))).toEqual(['b-c to c: 100']);
    expect(rows(route, 'b', null, lineWeights({ 'b-c': 3 }))).toEqual(['a-b to a: 25', 'b-c to c: 75']);
  });

  it('gives the way back where it is the only way, and nothing at an end', () => {
    const route = routeOf('a-b b-c', { ends: ['b'], starts: ['a'] });
    expect(rows(route, 'c', 'b-c')).toEqual(['b-c to b: 100']);
    expect(rows(route, 'b', 'a-b')).toEqual([]);
    expect(rows(route, 'nowhere', null)).toEqual([]);
    // Dots that set off from an end still have their ways on.
    expect(rows(route, 'b', null)).toEqual(['a-b to a: 50', 'b-c to c: 50']);
  });
});

describe('startShares', () => {
  it('gives each start its share by weight, one with no way on included (v3 counted it too)', () => {
    const starts = new Map(Object.entries({ a: 1, b: 2, c: 3, z: 4 }));
    const network = read(routeOf('a>z b>z c>z', { starts: ['c', 'z', 'b', 'a'] }), { ...EVEN, starts });
    expect(startShares(network).map(({ pointId, percent }) => [pointId, percent])).toEqual([
      ['a', 10],
      ['z', 40],
      ['b', 20],
      ['c', 30],
    ]);
  });

  it('shares the dots among marked starts alone, whatever weight another point has', () => {
    const starts = new Map(Object.entries({ a: 4, b: 1, c: 3 }));
    const network = read(routeOf('a>z b>z c>z', { starts: ['b', 'c'] }), { ...EVEN, starts });
    expect(startShares(network).map(({ pointId, percent }) => [pointId, percent])).toEqual([
      ['b', 25],
      ['c', 75],
    ]);
  });
});
