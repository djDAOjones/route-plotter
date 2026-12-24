// FEAT-04 stage 1: v3's busyness curve (v3/tests/busynessEnvelope.test.js:12–43), and curves that release nothing.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { busynessOf, releasedAt, type Handle } from './busyness';

const handle = (time: number, value: number, transition: Handle['transition'] = 'gradual') => {
  return { time, value, transition };
};
const at = (handles: readonly Handle[], share: number) => releasedAt(busynessOf(handles), share);

describe('releasedAt', () => {
  it('leaves a flat curve even', () => {
    expect(at([handle(0, 1), handle(1, 1)], 0.37)).toBeCloseTo(0.37, 12);
    expect(at([handle(0, 0.2), handle(1, 0.2)], 0.37)).toBeCloseTo(0.37, 12);
  });

  it('gathers quiet, busy, quiet about the middle', () => {
    const handles = [handle(0, 0), handle(0.5, 1), handle(1, 0)];
    expect(at(handles, 0.25)).toBeCloseTo(Math.sqrt(0.125), 5);
    expect(at(handles, 0.5)).toBeCloseTo(0.5, 5);
    expect(at(handles, 0.75)).toBeCloseTo(1 - Math.sqrt(0.125), 5);
  });

  it('holds a sudden span’s own busyness until the next handle', () => {
    expect(at([handle(0, 0.2, 'step'), handle(0.5, 1), handle(1, 1)], 0.05)).toBeCloseTo(0.15, 12);
  });

  it('finds the span a share falls in, among several', () => {
    // Areas 0.2, 0.05, 0.05 and 0.1: a share of 0.5625 ends half way through the second, 0.6875 through the third.
    const steps = [handle(0, 0.8, 'step'), handle(0.25, 0.2, 'step'), handle(0.5, 0.2, 'step'), handle(0.75, 0.4, 'step')];
    const handles = [...steps, handle(1, 0)];
    expect(at(handles, 0.25)).toBeCloseTo(0.125, 12);
    expect(at(handles, 0.5625)).toBeCloseTo(0.375, 12);
    expect(at(handles, 0.6875)).toBeCloseTo(0.625, 12);
    expect(at(handles, 0.875)).toBeCloseTo(0.875, 12);
  });

  it('releases nobody in a span of none, and the last dot by the end of the last busy one', () => {
    const handles = [handle(0, 0, 'step'), handle(0.4, 1, 'step'), handle(0.6, 0, 'step'), handle(1, 0)];
    expect(at(handles, 0)).toBeCloseTo(0.4, 12);
    expect(at(handles, 1)).toBeCloseTo(0.6, 12);
  });

  it('leaves the release even where the curve releases nothing, or is none', () => {
    expect(at([handle(0, 0, 'step'), handle(1, 0)], 0.37)).toBe(0.37);
    expect(at([], 0.37)).toBe(0.37);
  });

  it('never sends a later share out earlier, nor outside the window', () => {
    const value = fc.double({ min: 0, max: 1, noNaN: true });
    const curve = fc.array(fc.tuple(value, value, fc.constantFrom('gradual' as const, 'step' as const)), {
      minLength: 2,
      maxLength: 8,
    });
    fc.assert(
      fc.property(curve, (rows) => {
        const handles = rows.map(([, busy, transition], i) => handle(i / (rows.length - 1), busy, transition));
        const times = Array.from({ length: 41 }, (_, i) => at(handles, i / 40));
        for (const [i, time] of times.entries()) {
          expect(time).toBeGreaterThanOrEqual((times[i - 1] ?? 0) - 1e-9);
          expect(time).toBeLessThanOrEqual(1);
        }
      }),
    );
  });
});
