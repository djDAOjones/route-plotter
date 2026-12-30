// FEAT-04 stage 2, CROWD-05.2: how much work a crowd's first walk is, by count, which no slow machine can upset.
import { expect, it, vi } from 'vitest';
import { AT_ONCE, crowd, EVEN, OVER_1_S, routeOf, seen } from './standins';
import { crowdOf } from './walk';

const draws = vi.hoisted(() => ({ count: 0 }));
vi.mock('./hash', async (original) => {
  const hash = await original<typeof import('./hash')>();
  return {
    ...hash,
    draw: (...of: Parameters<typeof hash.draw>) => {
      draws.count += 1;
      return hash.draw(...of);
    },
  };
});

const looks = vi.hoisted(() => ({ count: 0 }));
vi.mock('../../../core/geometry/item', async (original) => {
  const { item } = await original<typeof import('../../../core/geometry/item')>();
  return {
    item: (...of: Parameters<typeof item>) => {
      looks.count += 1;
      return item(...of);
    },
  };
});

/** Points `across` by `across`, each joined to its neighbours both ways, so every one is a fork. */
function grid(across: number): string {
  const lines: string[] = [];
  for (let y = 0; y < across; y += 1) {
    for (let x = 0; x < across; x += 1) {
      if (x + 1 < across) lines.push(`p${x}_${y}-p${x + 1}_${y}`);
      if (y + 1 < across) lines.push(`p${x}_${y}-p${x}_${y + 1}`);
    }
  }
  return lines.join(' ');
}

it('is at most 2,048 forks a dot, however large the route and however rare its way out', () => {
  const rare = new Map([
    ['c>e', 1e-9],
    ['c>d', 100],
  ]);
  const routes = [
    { route: routeOf('a>b b>c c>d d>a c>e'), weights: { ...EVEN, lines: rare } },
    { route: routeOf(grid(4), { starts: ['p0_0'], ends: ['p3_3'] }), weights: EVEN },
    // 5,040 ways, more than the forks a dot may pass.
    { route: routeOf(grid(36), { starts: ['p0_0'], ends: ['p35_35'] }), weights: EVEN },
  ];
  const most = routes.map(({ route, weights }) => {
    draws.count = 0;
    crowd(route, { count: 20, journeyEnd: 'disappear' }, { weights });
    return draws.count / 20;
  });
  // A dot's start, release and pace are three draws more.
  for (const each of most) expect(each).toBeLessThanOrEqual(2048 + 3);
  // The first does come to that bound, so it is the bound that holds it.
  expect(most[0]).toBeGreaterThan(2000);
});

it('is not walked again for each frame, long after a repeating dot’s lap was ended for it', () => {
  const eight = crowd(routeOf('a>b b>a a>c c>a'), { count: 20, journeyEnd: 'repeat' });
  seen(eight, 1e8);
  draws.count = 0;
  for (let frame = 1; frame <= 10; frame += 1) seen(eight, 1e8 + frame * 16);
  // A dot's pace is one draw a frame, and few pass a fork in so short a time; walked again, each would draw thousands.
  expect(draws.count / 20 / 10).toBeLessThan(5);
});

/** Counts how often the lists it is given are read, item by item. */
function counter() {
  let count = 0;
  const counted = <T extends object>(list: T): T =>
    new Proxy(list, {
      get: (from, key) => {
        if (typeof key === 'string' && /^\d+$/.test(key)) count += 1;
        return Reflect.get(from, key, from) as unknown;
      },
    });
  return { counted, reads: () => count };
}

it('steps from fork to fork, however many lines join the way between', () => {
  // A ring of 100 points, a side line into each but the first, whose rare way out most dots never take. Leg by leg, a
  // dot would take 100 steps from fork to fork: 200,000 in all, and 5,000 dots 4 s.
  const specs = ['r0>x', 'r0>r1'];
  for (let i = 1; i < 100; i += 1) specs.push(`r${i}>r${(i + 1) % 100}`, `s${i}>r${i}`);
  const lines = new Map([
    ['r0>x', 1e-9],
    ['r0>r1', 100],
  ]);
  const ring = routeOf(specs.join(' '), { starts: ['r0'] });
  const { course, walking } = crowd(ring, { count: 1 }, { weights: { ...EVEN, lines } });
  const { counted, reads } = counter();
  const map = { ...course.map, legs: counted(course.map.legs), follows: counted(course.map.follows) };
  const many = crowdOf({ ...walking, count: 20 }, AT_ONCE, { ...course, map }, { points: new Map(), endMs: 0 });
  // Two reads a fork.
  const made = reads();
  expect(made / 20).toBeGreaterThan(2048);
  expect(made / 20).toBeLessThan(2048 * 3);
  // Nor when first asked where its dots are, long after.
  seen(many, 1e9);
  expect((reads() - made) / 20).toBeLessThan(2048 * 4);
});

it('finds a dot on a ring with no way off in few steps, in every frame, however many lines join it', () => {
  const specs = Array.from({ length: 200 }, (_, i) => `r${i}>r${(i + 1) % 200} s${i}>r${i}`).join(' ');
  const made = crowd(routeOf(specs), { count: 50, journeyEnd: 'disappear' });
  const { counted, reads } = counter();
  const { course } = made;
  const round = new Map([...course.round].map(([leg, on]) => [leg, { ...on, ends: counted(on.ends) }]));
  const lists = { widths: counted(course.widths), map: { ...course.map, follows: counted(course.map.follows) } };
  const ring = { ...made, course: { ...course, ...lists, round } };
  seen(ring, 60_000);
  const before = reads();
  for (let frame = 1; frame <= 10; frame += 1) seen(ring, 60_000 + frame * 16);
  expect(reads()).toBeGreaterThan(before);
  // Halving 200 legs takes eight looks.
  expect((reads() - before) / 50 / 10).toBeLessThan(20);
});

it('of 5,000 dots passes the forks its settings come to, once a dot, and twice the dots about twice as many', () => {
  // The crowd that `walk.test.ts` holds to 500 ms, by what it does and not by how long that takes.
  const lines = new Map([['c>e', 0.01]]);
  const route = routeOf('a>b b>c c>d d>a c>e');
  const { course, walking } = crowd(
    route,
    { count: 1, seed: 7, paceVariation: 0.3, journeyEnd: 'disappear' },
    { weights: { ...EVEN, lines }, release: OVER_1_S },
  );
  const workOf = (count: number) => {
    const { counted, reads } = counter();
    const map = { ...course.map, legs: counted(course.map.legs), follows: counted(course.map.follows) };
    draws.count = 0;
    looks.count = 0;
    const made = crowdOf({ ...walking, count }, OVER_1_S, { ...course, map }, { points: new Map(), endMs: 0 });
    // Each dot's first journey is the first of the places the crowd keeps for that dot's.
    const places = made.journeysMs.length / count;
    // The route has a length, so a journey that takes no time was not walked.
    const finished = made.journeysMs.filter((ms, at) => at % places === 0 && ms > 0 && Number.isFinite(ms)).length;
    return { finished, draws: draws.count, reads: reads(), looks: looks.count };
  };
  // The one fork, c, lets a dot out by 0.01 against 1 for the way round: one time in 101. So a dot comes to it 101
  // times on average, and that number strays by about 101 from dot to dot (a wait for a rare thing does), or by
  // 101 x √5,000 over them all. Five times that is room for five such strays, under a tenth of the whole: a seed
  // beyond it is not impossible, only very rare.
  const boundsOf = (count: number) => {
    const forks = count * 101;
    const strays = 5 * 101 * Math.sqrt(count);
    const most = { draws: forks + strays + count * 4, reads: 2 * (forks + strays + count), looks: count * 6 };
    return { leastForks: forks - strays, most };
  };
  const { leastForks, most } = boundsOf(5000);
  const many = workOf(5000);
  // A draw a fork; and four a dot more: its release, its start, its first line (even with one way out) and its pace.
  // Those four are taken off before the least is asked for, or they would hide a walk that passes too few forks.
  expect(many.draws - 5000 * 4).toBeGreaterThan(leastForks);
  expect(many.draws).toBeLessThan(most.draws);
  // Every dot's journey is worked out and has an end, so no work is saved by leaving a dot out.
  expect(many.finished).toBe(5000);
  // Two reads a fork, and two for the line a dot is on before its first, at most: a walk that reads less is better.
  expect(many.reads).toBeGreaterThan(0);
  expect(many.reads).toBeLessThan(most.reads);
  // Looks are calls of `item`, and no other reading: a scan by `[…]` passes this counter unseen. A dot makes five: its
  // release and its kept journey, then its start, that start's way out and the leg that begins. One more is room; the
  // loop over the dots done twice makes two more, though it finds each journey kept.
  expect(many.looks).toBeGreaterThan(0);
  expect(many.looks).toBeLessThanOrEqual(most.looks);
  // Work that grew with the square of the dots would be four times as much.
  const twice = workOf(10_000);
  expect(twice.finished).toBe(10_000);
  // Held by the same sum too, which catches a draw more a dot for each thousand the crowd holds: that grows by about
  // 2.06, less than the 2.2 below. What adds less than about a twentieth to the draws is within the room left for the
  // seed's own straying, and passes.
  const { leastForks: twiceLeast, most: twiceMost } = boundsOf(10_000);
  expect(twice.draws - 10_000 * 4).toBeGreaterThan(twiceLeast);
  expect(twice.draws).toBeLessThan(twiceMost.draws);
  expect(twice.reads).toBeLessThan(twiceMost.reads);
  expect(twice.looks).toBeLessThanOrEqual(twiceMost.looks);
  for (const kind of ['draws', 'reads', 'looks'] as const) {
    expect(twice[kind] / many[kind]).toBeGreaterThan(1.8);
    expect(twice[kind] / many[kind]).toBeLessThan(2.2);
  }
});
