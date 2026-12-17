// CORE-12 stage 6: a point moved along its own run (D324, "Move along its route"). Each move is tested on a route
// drawn by name, as editing.test.ts draws them: a chain both ways, a fork's run and a join's staying where they are, a
// loop, two-way lines and a point the lead never reaches; a move of several places against the single moves it
// stands for; and, as a property, any move on any route keeps the walk's shape and a scene checkScene accepts, and
// leaves every line from a point the lead never reaches where it was.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { checkScene, newRoute, newScene, type IdSource, type Route } from '../scene';
import { leadWalk } from '../../timing/walk';
import { isOrderRefusal, movePointAlong, runSpan, travelOrder, type OrderRefusal } from './order';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

function frozen<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const inner of Object.values(value)) frozen(inner);
    Object.freeze(value);
  }
  return value;
}

function done(result: Route | OrderRefusal): Route {
  if (isOrderRefusal(result)) throw new Error(`refused: ${JSON.stringify(result)}`);
  return result;
}

const checked = (route: Route) => checkScene({ ...newScene(counter('s')), routes: [route] }).ok;

/** A point's own marker and label fields, each empty (CORE-13 stages 4 and 5). */
const NO_OWN = {
  markerStyle: null, markerSize: null, markerColour: null, markerPicture: null, markerRotation: null, markerTurn: null,
  labelAppearance: null, labelSize: null, labelWidth: null, labelOffsetX: null, labelOffsetY: null,
  labelTextColour: null, labelBackgroundColour: null, labelBackgroundOpacity: null,
} as const;

/**
 * A route of the named points (ids as given, x by place) and lines given as `'A>B'` (one way) or `'A=B'` (both ways),
 * ids `l1`, `l2`, … in the order given; the first point is the lead's start unless `leadStart` says otherwise.
 */
function drawn(points: string, lines: string[], leadStart?: string | null): Route {
  const ids = points.split(' ');
  const route = newRoute(counter('r'));
  return frozen({
    ...route,
    points: ids.map((id, i) => ({ id, x: i / 10, y: 0.5, kind: 'stop' as const, label: id, pauseMs: 0, ...NO_OWN })),
    lines: lines.map((line, i) => {
      const [from = '', to = ''] = line.split(/[>=]/);
      return { id: `l${String(i + 1)}`, from, to, direction: line.includes('=') ? 'both ways' : 'one way',
        speedFactor: 1, colour: null, width: null, dash: null, shape: null };
    }),
    leadStart: leadStart === undefined ? (ids[0] ?? null) : leadStart,
  });
}

/** The route's lines as `id:from>to`, `=` for both ways. */
const shape = (route: Route) =>
  route.lines.map((line) => `${line.id}:${line.from}${line.direction === 'both ways' ? '=' : '>'}${line.to}`);
/** The walk's lines, in order, as `id:from>to`. */
const walked = (route: Route) => leadWalk(route).walked.map((line) => `${line.lineId}:${line.from}>${line.to}`);
/** The places the lead walks through, in order, as each point's x. */
const placesWalked = (route: Route) => {
  const x = new Map(route.points.map((point) => [point.id, point.x]));
  return travelOrder(route).map((id) => x.get(id));
};

describe('the travel order', () => {
  it('is the lead’s first reach of each point, each run together, then the points it never reaches', () => {
    // A fork at B: the walk takes B > C > D first, then B > E; X stands apart, Y only reaches the route.
    const route = drawn('X E D C B A Y', ['A>B', 'B>C', 'C>D', 'B>E', 'Y>A'], 'A');
    expect(travelOrder(route)).toEqual(['A', 'B', 'C', 'D', 'E', 'X', 'Y']);
    expect(travelOrder(drawn('A B', ['A>B'], null))).toEqual(['A', 'B']);
  });
});

describe('moving a point along its run', () => {
  it('swaps it with the point before or after it, relabelling the lines, the lead’s start and the marks', () => {
    const before = drawn('A B C D', ['A>B', 'B=C', 'C>D']);
    const slow = frozen({
      ...before,
      lines: before.lines.map((l) => (l.id === 'l2' ? { ...l, speedFactor: 0.5 } : l)),
      marks: [{ point: 'A', end: 'start' as const }, { point: 'C', end: 'end' as const }],
    });
    const up = done(movePointAlong(slow, 'C', -1));
    expect(shape(up)).toEqual(['l1:A>C', 'l2:C=B', 'l3:B>D']);
    expect(up.lines[1]).toEqual({ ...slow.lines[1], from: 'C', to: 'B' });
    expect(up.lines[1]?.speedFactor).toBe(0.5);
    expect(up.marks).toEqual([{ point: 'A', end: 'start' }, { point: 'B', end: 'end' }]);
    expect(up.marks[0]).toBe(slow.marks[0]);
    expect(travelOrder(up)).toEqual(['A', 'C', 'B', 'D']);
    // Each point keeps its own place, kind, label and settings, and `points` its order.
    expect(up.points).toBe(slow.points);
    for (const key of ['settings', 'id'] as const) expect(up[key]).toBe(slow[key]);
    expect(checked(up)).toBe(true);
    // Down from the lead's start: the start and its mark follow the place, so B is now where the lead begins.
    const down = done(movePointAlong(slow, 'A', 1));
    expect(shape(down)).toEqual(['l1:B>A', 'l2:A=C', 'l3:C>D']);
    expect(down.leadStart).toBe('B');
    expect(down.marks).toEqual([{ point: 'B', end: 'start' }, { point: 'C', end: 'end' }]);
    expect(travelOrder(down)).toEqual(['B', 'A', 'C', 'D']);
    // The same swap back is the route again.
    expect(done(movePointAlong(down, 'A', -1))).toEqual(slow);
  });

  it('keeps the walk’s shape: the same lines walked in the same order, the two names swapped', () => {
    const route = drawn('A B C D E', ['A>B', 'B>C', 'C>D', 'D>E', 'E>B']);
    const moved = done(movePointAlong(route, 'C', 1));
    const swap = (id: string) => (id === 'C' ? 'D' : id === 'D' ? 'C' : id);
    const swapped = (line: string) =>
      line.replace(/:(\w+)>(\w+)$/, (_, a: string, b: string) => `:${swap(a)}>${swap(b)}`);
    expect(walked(moved)).toEqual(walked(route).map(swapped));
    expect(leadWalk(moved).leftOut).toEqual(leadWalk(route).leftOut);
    // The places walked: C's place now comes after D's.
    expect(placesWalked(route)).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
    expect(placesWalked(moved)).toEqual([0, 0.1, 0.3, 0.2, 0.4]);
  });

  it('gives back the same route for a move of no places, and refuses a number of places that is not whole', () => {
    const route = drawn('A B C', ['A>B', 'B>C']);
    expect(movePointAlong(route, 'B', 0)).toBe(route);
    for (const steps of [0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(movePointAlong(route, 'B', steps)).toEqual({ refused: 'not-whole-steps', steps });
    }
  });

  it('refuses the first point up and the last down, and a point the route does not hold', () => {
    const route = drawn('A B C', ['A>B', 'B>C']);
    expect(movePointAlong(route, 'A', -1)).toEqual({ refused: 'end-of-run', id: 'A', side: 'before' });
    expect(movePointAlong(route, 'C', 1)).toEqual({ refused: 'end-of-run', id: 'C', side: 'after' });
    expect(movePointAlong(route, 'Z', 1)).toEqual({ refused: 'no-such-point', id: 'Z' });
  });

  it('refuses a point the lead never reaches, and every point of a route with no lead start', () => {
    const route = drawn('A B C X Y', ['A>B', 'B>C', 'X>Y']);
    expect(movePointAlong(route, 'Y', -1)).toEqual({ refused: 'not-reached', id: 'Y' });
    expect(movePointAlong(route, 'X', 1)).toEqual({ refused: 'not-reached', id: 'X' });
    expect(movePointAlong(drawn('A B', ['A>B'], null), 'B', -1)).toEqual({ refused: 'not-reached', id: 'B' });
  });
});

describe('a fork’s run stays where it was', () => {
  // A > B, then B forks to C > D and to E > F.
  const fork = drawn('A B C D E F', ['A>B', 'B>C', 'C>D', 'B>E', 'E>F']);

  it('refuses the fork itself, either way', () => {
    expect(movePointAlong(fork, 'B', -1)).toEqual({ refused: 'branch', id: 'B', branch: 'fork' });
    expect(movePointAlong(fork, 'B', 1)).toEqual({ refused: 'branch', id: 'B', branch: 'fork' });
  });

  it('refuses a point next to the fork towards it, and moves it along its own run away from it', () => {
    for (const id of ['A', 'C', 'E']) {
      const side = id === 'A' ? 'after' : 'before';
      expect(movePointAlong(fork, id, side === 'after' ? 1 : -1)).toEqual({
        refused: 'next-to-branch', id: 'B', side, branch: 'fork',
      });
    }
    const moved = done(movePointAlong(fork, 'C', 1));
    expect(shape(moved)).toEqual(['l1:A>B', 'l2:B>D', 'l3:D>C', 'l4:B>E', 'l5:E>F']);
    expect(travelOrder(moved)).toEqual(['A', 'B', 'D', 'C', 'E', 'F']);
  });

  it('refuses a join and the points next to it the same way, as a join', () => {
    // A forks to B and C, which meet again at D, then D > E.
    const join = drawn('A B C D E', ['A>B', 'B>D', 'A>C', 'C>D', 'D>E']);
    expect(movePointAlong(join, 'D', 1)).toEqual({ refused: 'branch', id: 'D', branch: 'join' });
    const next = (id: string, side: 'before' | 'after', branch: 'fork' | 'join') =>
      ({ refused: 'next-to-branch', id, side, branch }) as const;
    expect(movePointAlong(join, 'E', -1)).toEqual(next('D', 'before', 'join'));
    expect(movePointAlong(join, 'B', 1)).toEqual(next('D', 'after', 'join'));
    expect(movePointAlong(join, 'B', -1)).toEqual(next('A', 'before', 'fork'));
  });

  it('counts a point three lines touch as a branch, though the lead walks two: a join, or a fork where two lead ' +
    'on', () => {
    // D > B closes a loop at B: three lines touch B, the lead walking two of them.
    const loop = drawn('A B C D', ['A>B', 'B>C', 'C>D', 'D>B']);
    expect(movePointAlong(loop, 'B', 1)).toEqual({ refused: 'branch', id: 'B', branch: 'join' });
    // B > A closes a loop back to the start: two ways lead on from B besides the line the lead came by.
    const back = drawn('A B C D', ['A>B', 'B>C', 'C>D', 'B>A']);
    expect(movePointAlong(back, 'B', 1)).toEqual({ refused: 'branch', id: 'B', branch: 'fork' });
  });

  it('counts every line into a point, whatever the lead reaches: a join with one arm the lead never walks', () => {
    // Codex round 1 on stage 6: A > B < C, the lead starting at A, never reaches C; B is still a join, and C's line
    // must stay at B's place rather than follow it.
    const join = drawn('A B C', ['A>B', 'C>B']);
    expect(checked(join)).toBe(true);
    expect(movePointAlong(join, 'B', -1)).toEqual({ refused: 'branch', id: 'B', branch: 'join' });
    expect(movePointAlong(join, 'B', 1)).toEqual({ refused: 'branch', id: 'B', branch: 'join' });
    expect(movePointAlong(join, 'A', 1)).toEqual({ refused: 'next-to-branch', id: 'B', side: 'after', branch: 'join' });
    // The same where the lead comes to the join over a two-way line, and where the unreached arm meets its start.
    const twoWay = drawn('A B C', ['A>B', 'B=C'], 'C');
    expect(movePointAlong(twoWay, 'B', -1)).toEqual({ refused: 'branch', id: 'B', branch: 'join' });
    // Where the unreached arm meets the lead's start, one line comes in and one goes out: no join, but a reason of its
    // own (the owner's "Reword in stage 7 (Recommended)", 17 Dec), and the start still does not move.
    const atStart = drawn('A B C', ['A>B', 'C>A']);
    expect(movePointAlong(atStart, 'A', 1)).toEqual({ refused: 'branch', id: 'A', branch: 'from-unreached' });
  });

  it('refuses the lead\'s start mid-chain, which a line from a point it never reaches comes into, as no join', () => {
    // The review of #266, finding 1: A > B > C with the lead starting at B. One line comes into B and one leaves it,
    // so B is neither fork nor join; it keeps its place, so A's line stays at B's, with a reason of its own.
    const mid = drawn('A B C', ['A>B', 'B>C'], 'B');
    expect(checked(mid)).toBe(true);
    const own = { refused: 'branch', id: 'B', branch: 'from-unreached' };
    expect(movePointAlong(mid, 'B', 1)).toEqual(own);
    expect(movePointAlong(mid, 'B', -1)).toEqual(own);
    expect(movePointAlong(mid, 'C', -1)).toEqual({
      refused: 'next-to-branch', id: 'B', side: 'before', branch: 'from-unreached',
    });
    // A true join at the start stays a join: a loop's closing line comes in beside the unreached point's.
    const loop = drawn('A B C D', ['A>B', 'B>C', 'C>D', 'D>B'], 'B');
    expect(movePointAlong(loop, 'B', 1)).toEqual({ refused: 'branch', id: 'B', branch: 'join' });
  });

  it('refuses a fork, its mirror A < B > C, and the points next to it', () => {
    const fork = drawn('A B C', ['B>A', 'B>C'], 'B');
    expect(movePointAlong(fork, 'B', 1)).toEqual({ refused: 'branch', id: 'B', branch: 'fork' });
    expect(movePointAlong(fork, 'A', -1)).toEqual({
      refused: 'next-to-branch', id: 'B', side: 'before', branch: 'fork',
    });
    expect(movePointAlong(fork, 'C', -1)).toEqual({
      refused: 'next-to-branch', id: 'B', side: 'before', branch: 'fork',
    });
  });

  it('lets a loop’s closing line follow its ends, one way or both ways', () => {
    const loop = drawn('A B C', ['A=B', 'B=C', 'C=A']);
    expect(shape(done(movePointAlong(loop, 'C', -1)))).toEqual(['l1:A=C', 'l2:C=B', 'l3:B=A']);
  });
});

describe('loops and two-way lines', () => {
  it('moves along a loop, the loop’s closing line following, and refuses its closing end down', () => {
    const loop = drawn('A B C D', ['A>B', 'B>C', 'C>D', 'D>A']);
    // D's line back to A closes the loop and is never walked: D is the last point on its run, A the first.
    expect(movePointAlong(loop, 'D', 1)).toEqual({ refused: 'end-of-run', id: 'D', side: 'after' });
    expect(movePointAlong(loop, 'A', -1)).toEqual({ refused: 'end-of-run', id: 'A', side: 'before' });
    const moved = done(movePointAlong(loop, 'D', -1));
    expect(shape(moved)).toEqual(['l1:A>B', 'l2:B>D', 'l3:D>C', 'l4:C>A']);
    expect(leadWalk(moved).leftOut).toEqual(['l4']);
    expect(checked(moved)).toBe(true);
  });

  it('moves along two-way lines, each keeping its saved ends’ order and its direction', () => {
    const route = drawn('A B C', ['B=A', 'C=B']);
    const moved = done(movePointAlong(route, 'B', 1));
    expect(shape(moved)).toEqual(['l1:C=A', 'l2:B=C']);
    expect(travelOrder(moved)).toEqual(['A', 'C', 'B']);
  });
});

describe('a move of several places', () => {
  const chain = drawn('A B C D E F', ['A>B', 'B>C', 'C>D', 'D>E', 'E>F', 'F>C'], 'A');
  const repeated = (route: Route, id: string, steps: number) => {
    let now = route;
    for (let i = 0; i < Math.abs(steps); i += 1) {
      const next = movePointAlong(now, id, Math.sign(steps));
      if (isOrderRefusal(next)) return next;
      now = next;
    }
    return now;
  };

  it('is the single moves it stands for, either way', () => {
    const route = drawn('A B C D E', ['A>B', 'B=C', 'C>D', 'D>E']);
    for (const [id, steps] of [['A', 4], ['E', -4], ['B', 2], ['D', -2], ['C', 1]] as const) {
      expect(movePointAlong(route, id, steps)).toEqual(repeated(route, id, steps));
    }
    expect(travelOrder(done(movePointAlong(route, 'A', 4)))).toEqual(['B', 'C', 'D', 'E', 'A']);
  });

  it('is refused whole, by the step that would be refused, leaving the route the same object', () => {
    // C is a join (F > C closes onto it): D may move down two places, and no further, nor up past C.
    expect(runSpan(chain, 'D')).toEqual({
      up: [], down: ['E', 'F'],
      upStop: { refused: 'next-to-branch', id: 'C', side: 'before', branch: 'join' },
      downStop: { refused: 'end-of-run', id: 'D', side: 'after' },
    });
    expect(movePointAlong(chain, 'D', 3)).toEqual(repeated(chain, 'D', 3));
    expect(movePointAlong(chain, 'D', 3)).toEqual({ refused: 'end-of-run', id: 'D', side: 'after' });
    expect(movePointAlong(chain, 'B', -2)).toEqual({ refused: 'end-of-run', id: 'B', side: 'before' });
    expect(movePointAlong(chain, 'D', -1)).toEqual(repeated(chain, 'D', -1));
  });

  it('gives a point that cannot move a span of none, each way saying why', () => {
    const own = { refused: 'branch', id: 'C', branch: 'join' } as const;
    expect(runSpan(chain, 'C')).toEqual({ up: [], down: [], upStop: own, downStop: own });
    expect(runSpan(chain, 'Z')).toMatchObject({ up: [], down: [], upStop: { refused: 'no-such-point' } });
    expect(runSpan(chain, 'A')).toMatchObject({ up: [], down: ['B'] });
  });
});

describe('a move, as a property', () => {
  const RUNS = 300;
  // A route of up to eight points and up to ten lines between them, each one way or both ways, its start any point.
  const routeOf = fc
    .record({
      count: fc.integer({ min: 1, max: 8 }),
      lines: fc.array(fc.record({ a: fc.nat(7), b: fc.nat(7), both: fc.boolean() }), { maxLength: 10 }),
      start: fc.nat(7),
      marks: fc.array(fc.record({ at: fc.nat(7), end: fc.constantFrom('start' as const, 'end' as const) }), {
        maxLength: 3,
      }),
    })
    .map(({ count, lines, start, marks }) => {
      const ids = Array.from({ length: count }, (_, i) => `P${String(i)}`);
      const joins = lines
        .map(({ a, b, both }) => ({ from: ids[a % count] ?? '', to: ids[b % count] ?? '', both }))
        .filter((line) => line.from !== line.to);
      const route = drawn(ids.join(' '), joins.map((line) => `${line.from}${line.both ? '=' : '>'}${line.to}`),
        ids[start % count]);
      const kept = new Map(marks.map((mark) => [`${mark.end} ${String(mark.at % count)}`, mark]));
      return frozen({
        ...route,
        marks: [...kept.values()].map((mark) => ({ point: ids[mark.at % count] ?? '', end: mark.end })),
      });
    });

  it('keeps every route a scene checkScene accepts, the walk the same length and order, or refuses whole', () => {
    const reached = { moved: 0, refused: new Set<OrderRefusal['refused']>() };
    fc.assert(
      fc.property(routeOf, fc.nat(7), fc.integer({ min: -4, max: 4 }), (route, at, steps) => {
        const id = route.points[at % route.points.length]?.id ?? '';
        const result = movePointAlong(route, id, steps);
        const leadReaches = new Set([route.leadStart, ...leadWalk(route).walked.map((line) => line.to)]);
        // The review of #266, finding 5: work out from the lines alone which points are branches. Sure: two one-way
        // lines in, two out, or three lines touching. Possible: the same, a two-way line counting either way.
        const ends = route.points.map((point) => {
          const touching = route.lines.filter((line) => line.from === point.id || line.to === point.id);
          const oneWay = touching.filter((line) => line.direction !== 'both ways');
          const twoWay = touching.length - oneWay.length;
          const into = oneWay.filter((line) => line.to === point.id).length;
          const out = oneWay.length - into;
          return {
            id: point.id,
            sure: into >= 2 || out >= 2 || touching.length >= 3,
            possible: into + twoWay >= 2 || out + twoWay >= 2 || touching.length >= 3,
          };
        });
        if (isOrderRefusal(result)) {
          reached.refused.add(result.refused);
          // A refusal for a branch names only a point the lines make a branch, or the lead's start that a line from a
          // point it never reaches comes into, and that only as such.
          if (result.refused === 'branch' || result.refused === 'next-to-branch') {
            const at = result.id;
            if (result.branch === 'from-unreached') {
              expect(at).toBe(route.leadStart);
              expect(route.lines.some((line) => line.to === at && !leadReaches.has(line.from))).toBe(true);
            } else expect(ends.find((end) => end.id === at)?.possible).toBe(true);
          }
          return;
        }
        if (steps === 0) {
          expect(result).toBe(route);
          return;
        }
        reached.moved += 1;
        expect(checked(result)).toBe(true);
        const [was, now] = [leadWalk(route), leadWalk(result)];
        expect(now.walked.map((line) => line.lineId)).toEqual(was.walked.map((line) => line.lineId));
        expect(now.leftOut).toEqual(was.leftOut);
        expect(now.joins.size).toBe(was.joins.size);
        // The point stands `steps` rows from where it stood, the points' own order and fields untouched.
        expect(travelOrder(result).indexOf(id) - travelOrder(route).indexOf(id)).toBe(steps);
        expect(result.points).toBe(route.points);
        // A line from a point the lead never reaches keeps both its ends: no arm the lead does not walk moves (Codex
        // round 1 on stage 6).
        route.lines.forEach((line, i) => {
          if (!leadReaches.has(line.from)) expect(result.lines[i]).toBe(line);
        });
        // A sure branch keeps every line end it had: it stays where it is, and so do the runs that leave or meet it.
        for (const end of ends.filter((point) => point.sure)) {
          route.lines.forEach((line, i) => {
            if (line.from === end.id) expect(result.lines[i]?.from).toBe(end.id);
            if (line.to === end.id) expect(result.lines[i]?.to).toBe(end.id);
          });
        }
      }),
      // GATE-06's lesson: an example of each refusal and of a move runs first, so the reach checks below hold whatever
      // the random runs draw; fast-check counts them among numRuns.
      {
        numRuns: RUNS + 5,
        examples: [
          [drawn('A B C', ['A>B', 'B>C']), 1, 1],
          [drawn('A B C', ['A>B', 'B>C']), 0, -1],
          [drawn('A B C', ['A>B', 'A>C']), 0, 1],
          [drawn('A B C', ['A>B', 'A>C']), 1, -1],
          [drawn('A B C', ['A>B']), 2, 1],
          [drawn('A B C', ['A>B', 'C>B']), 1, -1],
          [drawn('A B C', ['A>B', 'B>C'], 'B'), 1, 1],
        ],
      },
    );
    expect(reached.moved).toBeGreaterThan(0);
    expect([...reached.refused].sort()).toEqual(['branch', 'end-of-run', 'next-to-branch', 'not-reached']);
  });
});
