// FEAT-04 stage 1: v3's hash, to the bit (v3/tests/swarmEngine.test.js:70–95).
import { describe, expect, it } from 'vitest';
import { draw } from './hash';

describe('draw', () => {
  it('gives the same number, from 0 up to 1, for the same seed, dot and channel', () => {
    for (let dot = 0; dot < 200; dot += 1) {
      const value = draw(123, dot, 7);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(draw(123, dot, 7)).toBe(value);
    }
  });

  it('gives v3’s exact numbers, the lowest there is among them', () => {
    expect(draw(0, 0, 0)).toBeCloseTo(0.096537693636491895, 15);
    expect(draw(42, 1, 2)).toBeCloseTo(0.50684719881974161, 15);
    expect(draw(0xffffffff, 99, -1)).toBeCloseTo(0.30740235978737473, 15);
    expect(draw(2166136261, 0, 0)).toBe(0);
    expect(draw(3612955045, 0, 0)).toBe(0.5);
  });

  it('sets neighbouring dots and channels apart', () => {
    const values = new Set<number>();
    for (let dot = 0; dot < 50; dot += 1) for (let at = -4; at < 6; at += 1) values.add(draw(7, dot, at));
    expect(values.size).toBe(500);
  });
});
