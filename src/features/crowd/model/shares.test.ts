// FEAT-04 stage 1: weights as shares and as choices (v3/tests/graphRouting.test.js:46–77 and
// entryWeightEngine.test.js:44–107), and the option left out, which v3 had no choice for.
import { describe, expect, it } from 'vitest';
import { choiceOf, choose, percentsOf, sharesOf } from './shares';

const HUGE = Number.MAX_VALUE;
const DRAWS = [0, 0.1, 0.24999999999999997, 0.25, 0.25000000000000006, 0.5, 0.75, 0.9999999997671694];

/** The option `r` falls on, by adding shares up one by one: the rule itself, with none of the code under test. */
function expected(weights: readonly number[], r: number): number {
  const largest = Math.max(...weights);
  const total = weights.reduce((sum, weight) => sum + weight / largest, 0);
  let bound = 0;
  for (const [i, weight] of weights.entries()) {
    bound += weight / largest;
    if (r * total < bound) return i;
  }
  return weights.length - 1;
}

describe('sharesOf and percentsOf', () => {
  it('gives exact shares, and whole percentages that add up to 100', () => {
    expect(sharesOf([3, 1])).toEqual([0.75, 0.25]);
    expect(percentsOf(sharesOf([3, 1]))).toEqual([75, 25]);
    expect(sharesOf([1, 2, 3, 4])).toEqual([0.1, 0.2, 0.3, 0.4].map((share): unknown => expect.closeTo(share, 12)));
    expect(percentsOf(sharesOf([1, 2, 3, 4]))).toEqual([10, 20, 30, 40]);
  });

  it('gives what rounding leaves to the first of equal remainders', () => {
    expect(percentsOf(sharesOf([1, 1, 1]))).toEqual([34, 33, 33]);
    expect(percentsOf(sharesOf(new Array<number>(7).fill(2)))).toEqual([15, 15, 14, 14, 14, 14, 14]);
  });

  it('keeps weights in proportion where their sum would overflow', () => {
    expect(sharesOf([1e308, 5e307])).toEqual([2 / 3, 1 / 3]);
    expect(percentsOf(sharesOf([HUGE, HUGE]))).toEqual([50, 50]);
  });

  it('counts a weight that is no positive number as the least one', () => {
    expect(sharesOf([0, -4, Number.NaN, Number.POSITIVE_INFINITY])).toEqual([0.25, 0.25, 0.25, 0.25]);
    expect(sharesOf([0.02, 0])).toEqual(sharesOf([0.02, 0.01]));
  });

  it('has nothing to share among none', () => {
    expect(sharesOf([])).toEqual([]);
    expect(choose(choiceOf([]), 0.5)).toBe(-1);
  });
});

describe('choose', () => {
  it('cuts equal weights into equal parts, a draw on a boundary to the later one', () => {
    for (const weight of [0.01, 1, 17, HUGE]) {
      expect(choose(choiceOf(new Array<number>(100).fill(weight)), 0.5)).toBe(50);
      expect(DRAWS.map((r) => choose(choiceOf([weight, weight, weight, weight]), r))).toEqual([0, 0, 0, 1, 1, 2, 3, 3]);
    }
  });

  it.each([[[1, 3]], [[2, 3, 5]], [[HUGE, HUGE / 2, 0.01]], [[0.01, HUGE]], [[HUGE, 0.01]], [[5, 1, 1, 9, 2]]])(
    'gives each of %j its share of the draws',
    (weights) => {
      for (const r of DRAWS) expect(choose(choiceOf(weights), r)).toBe(expected(weights, r));
    },
  );

  it.each([[[1, 1, 1]], [[1, 3, 6]], [[5, 1, 1, 9, 2]], [[4, 4]], [[2, 7]]])(
    'leaves one of %j out as though it were not there',
    (weights) => {
      weights.forEach((_, without) => {
        const others = weights.filter((_weight, i) => i !== without);
        for (let step = 0; step < 1000; step += 1) {
          const r = (step + 0.37) / 1000;
          const among = expected(others, r);
          expect(choose(choiceOf(weights), r, without)).toBe(among < without ? among : among + 1);
        }
      });
    },
  );

  it('keeps the others in proportion beside a far heavier one left out', () => {
    for (const [weights, without] of [[[1e300, 3, 1], 0], [[3, 1e300, 1], 1], [[3, 1, 1e300], 2]] as const) {
      const [three, one] = [0, 1, 2].filter((i) => i !== without);
      expect(choose(choiceOf(weights), 0.7499, without)).toBe(three);
      expect(choose(choiceOf(weights), 0.7501, without)).toBe(one);
    }
  });

  it('has nothing left once the only option is left out', () => {
    expect(choose(choiceOf([3]), 0.5, 0)).toBe(-1);
  });
});
