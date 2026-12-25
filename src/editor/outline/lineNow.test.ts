// CORE-07 stage 6: the lines of the chosen point, each named from it, and the join of two chosen points, on real
// routes: a fork, a join, a two-way line, a bend, a point with no lines, a hidden line, and a line gone.
import { describe, expect, it, vi } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { HIDDEN_LINE, newLine, newPoint, newRoute, type IdSource, type Route } from '../../core/model/scene';
import { joinOf, linesOf } from './lineNow';

const ids = ((): IdSource => {
  let n = 0;
  return () => `n${String((n += 1))}`;
})();

/**
 * A route of stops A, C, D and E and a bend B. A goes to B, B to C; A forks to D as well; D joins C; E stands alone.
 * The lead's travel from A: A, B, C, then D, then E, each named by its row: Stop 1, Bend 2, Stop 3, Stop 4, Stop 5.
 */
function forked(change: (lines: Route['lines']) => Route['lines'] = (lines) => lines): Route {
  const point = (id: string, kind: 'stop' | 'bend') => ({ ...newPoint(ids, { x: 0.5, y: 0.5, kind }), id });
  const points = [point('A', 'stop'), point('B', 'bend'), point('C', 'stop'), point('D', 'stop'), point('E', 'stop')];
  const line = (id: string, from: string, to: string) => ({ ...newLine(ids, from, to), id });
  const lines = [line('ab', 'A', 'B'), line('bc', 'B', 'C'), line('ad', 'A', 'D'), line('dc', 'D', 'C')];
  return { ...newRoute(ids), id: 'R', points, lines: change(lines), leadStart: 'A' };
}
const words = (route: Route, point: string) => linesOf(route, point).map((line) => `${line.id}: ${line.words}`);

describe('the lines of the chosen point', () => {
  it('a fork: each line that leaves it, named by where it goes, in the route’s own order', () => {
    expect(words(forked(), 'A')).toEqual(['ab: To Bend 2', 'ad: To Stop 4']);
  });

  it('a join: each line that reaches it, named by where it comes from; a bend has one of each', () => {
    expect(words(forked(), 'C')).toEqual(['bc: From Bend 2', 'dc: From Stop 4']);
    expect(words(forked(), 'B')).toEqual(['ab: From Stop 1', 'bc: To Stop 3']);
  });

  it('a two-way line says both ways from either end, and a hidden line says so', () => {
    const route = forked((lines) =>
      lines.map((line) => {
        if (line.id === 'ab') return { ...line, direction: 'both ways' };
        return line.id === 'ad' ? { ...line, colour: HIDDEN_LINE } : line;
      }),
    );
    expect(words(route, 'A')).toEqual(['ab: To and from Bend 2', 'ad: To Stop 4, hidden']);
    expect(words(route, 'B')).toEqual(['ab: To and from Stop 1', 'bc: To Stop 3']);
  });

  it('a point with no lines, or one no longer on the route, has none; a line gone is no longer listed', () => {
    // With the line to the bend gone the lead goes A, D, C, so D's row is Stop 2.
    expect(linesOf(forked(), 'E')).toEqual([]);
    expect(linesOf(forked(), 'gone')).toEqual([]);
    expect(words(forked((lines) => lines.filter((line) => line.id !== 'ab')), 'A')).toEqual(['ad: To Stop 2']);
  });

  it('once a line is reversed its words turn round, under the same id', () => {
    const route = forked((lines) => lines.map((line) => (line.id === 'ad' ? { ...line, from: 'D', to: 'A' } : line)));
    expect(words(route, 'A')).toEqual(['ab: To Bend 2', 'ad: From Stop 4']);
  });
});

// Codex's checkpoint on stage 6: each line's far end was searched for among all the route's points, and again in its
// travel order, so a project's 10,000 points on one hub took some 100 million looks. Looks are counted, never timed.
describe('a point with many lines', () => {
  /** What naming the lines of a new hub's middle takes: reads of a point's id, and searches of any list. */
  function looksOf(spokes: number) {
    let reads = 0;
    const point = (id: string) =>
      Object.defineProperty(newPoint(ids, { x: 0.5, y: 0.5, kind: 'stop' }), 'id', {
        enumerable: true,
        get: () => {
          reads += 1;
          return id;
        },
      });
    const far = Array.from({ length: spokes }, (_, index) => `P${String(index)}`);
    const lines = far.map((id) => ({ ...newLine(ids, 'hub', id), id: `to ${id}` }));
    const hub: Route = { ...newRoute(ids), points: ['hub', ...far].map(point), lines, leadStart: 'hub' };
    const spies = (['indexOf', 'find', 'findIndex'] as const).map((name) => vi.spyOn(Array.prototype, name));
    const named = linesOf(hub, 'hub');
    const searches = spies.reduce((count, spy) => count + spy.mock.calls.length, 0);
    for (const spy of spies) spy.mockRestore();
    expect(new Set(named.map((line) => line.words)).size).toBe(spokes);
    return { reads, searches };
  }

  it('names them all in looks that grow with the lines, not with the lines times the points', () => {
    const [few, many] = [looksOf(100), looksOf(400)];
    expect(many.reads).toBeLessThanOrEqual(few.reads * 4);
    expect(many.searches).toBe(few.searches);
  });
});

describe('the join of two chosen points', () => {
  it('runs from the point chosen first to the second, and is named so', () => {
    const ea = joinOf(forked(), ['E', 'A'], 4);
    expect(ea).toEqual({ from: 'E', to: 'A', words: 'Join Stop 5 to Stop 1', reason: null });
    const bd = joinOf(forked(), ['B', 'D'], 4);
    expect(bd).toEqual({ from: 'B', to: 'D', words: 'Join Bend 2 to Stop 4', reason: null });
  });

  it('is off, with why, for two points joined already, either way round', () => {
    const reason = 'Stop 1 and Stop 4 are joined already.';
    expect(joinOf(forked(), ['A', 'D'], 4)).toEqual({ from: 'A', to: 'D', words: 'Join Stop 1 to Stop 4', reason });
    expect(joinOf(forked(), ['D', 'A'], 4)).toMatchObject({
      words: 'Join Stop 4 to Stop 1',
      reason: 'Stop 4 and Stop 1 are joined already.',
    });
  });

  it('is off, with why, once the project holds its most lines; two joined already say so first', () => {
    const reason = 'A project holds at most 20,000 lines.';
    expect(joinOf(forked(), ['E', 'A'], LIMITS.lines - 1)?.reason).toBeNull();
    expect(joinOf(forked(), ['E', 'A'], LIMITS.lines)?.reason).toBe(reason);
    expect(joinOf(forked(), ['A', 'D'], LIMITS.lines)?.reason).toBe('Stop 1 and Stop 4 are joined already.');
  });

  it('is there only for exactly two points of the route', () => {
    expect(joinOf(forked(), [], 4)).toBeNull();
    expect(joinOf(forked(), ['A'], 4)).toBeNull();
    expect(joinOf(forked(), ['A', 'B', 'C'], 4)).toBeNull();
    expect(joinOf(forked(), ['A', 'gone'], 4)).toBeNull();
  });
});
