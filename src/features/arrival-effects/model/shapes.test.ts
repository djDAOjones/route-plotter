// FEAT-10 stage 1: the ripple's and the glow's shapes over their own time, ported from v3's beacons with their tests
// (v3/tests/sceneEnd.test.js:221–254, the glow's and the ripple's rows), and the bound on flashes
// (WCAG 2.3.2) at normal speed alone: played faster, a ripple can pass it (FEAT-10.A11, wish FEAT-10.4).
import { describe, expect, test } from 'vitest';
import { SETTINGS } from './settings';
import { glowAt, GLOW_MS, rippleAt, rippleMs } from './shapes';

describe('the ripple: four rings, one after another, at one speed whatever its size', () => {
  test('a ring lasts a second for each 1,000% it grows, so four take four times that (v3’s row: 1,500%, 6 s)', () => {
    expect(rippleMs(1000)).toBe(4000);
    expect(rippleMs(1500)).toBe(6000);
    expect(rippleMs(SETTINGS.rippleSize.max)).toBe(16_000);
  });

  test('a ring grows evenly to the size set, solid for its first half and fading smoothly over its second', () => {
    expect(rippleAt(250, 1000)).toEqual({ radius: 2.5, opacity: 1 });
    expect(rippleAt(500, 1000)).toEqual({ radius: 5, opacity: 1 });
    // v3's smooth step, t²(3 − 2t), a quarter, a half and three quarters of the way through the fade.
    expect(rippleAt(625, 1000)?.opacity).toBeCloseTo(1 - 0.15625, 12);
    expect(rippleAt(750, 1000)).toEqual({ radius: 7.5, opacity: 0.5 });
    expect(rippleAt(875, 1000)?.opacity).toBeCloseTo(0.15625, 12);
  });

  test('each of the four rings is the first again, and there is no fifth', () => {
    for (const ring of [1, 2, 3]) expect(rippleAt(ring * 1000 + 750, 1000)).toEqual(rippleAt(750, 1000));
    expect(rippleAt(4250, 1000)).toBeNull();
  });

  test('nothing shows before it starts, at the moment a ring starts, or once the last has gone', () => {
    for (const ms of [-1, 0, 1000, 4000, 1e9]) expect(rippleAt(ms, 1000)).toBeNull();
    expect(rippleAt(3980, 1000)).toBeNull(); // v3 draws no ring at a hundredth or less.
    expect(rippleAt(3950, 1000)).not.toBeNull();
  });
});

describe('the glow: it blooms for a second and fades over two', () => {
  test('its reach eases in to eight sizes past the marker, then holds while it fades evenly', () => {
    expect(glowAt(0)).toEqual({ reach: 0, opacity: 1 });
    expect(glowAt(500)).toEqual({ reach: 2, opacity: 1 });
    expect(glowAt(1000)).toEqual({ reach: 8, opacity: 1 });
    expect(glowAt(2000)).toEqual({ reach: 8, opacity: 0.5 });
  });

  test('it is over three seconds after it starts (v3’s row), and not there before', () => {
    expect(GLOW_MS).toBe(3000);
    expect(glowAt(2950)).not.toBeNull();
    for (const ms of [-1, 3000, 1e9]) expect(glowAt(ms)).toBeNull();
  });
});

describe('at normal speed, no effect flashes more than three times in any second (WCAG 2.3.2)', () => {
  /** The most times an effect comes into view within any one second, read every 5 ms. */
  function flashes(shown: (ms: number) => boolean, lengthMs: number): number {
    const starts: number[] = [];
    for (let ms = 0; ms <= lengthMs; ms += 5) if (shown(ms) && !shown(ms - 5)) starts.push(ms);
    return Math.max(0, ...starts.map((from) => starts.filter((ms) => ms >= from && ms <= from + 1000).length));
  }

  test('a ripple, at sizes 100% apart from its least to its most: the smallest is the fastest', () => {
    const { min, max } = SETTINGS.rippleSize;
    for (let size = min; size <= max; size += 100) {
      expect(flashes((ms) => rippleAt(ms, size) !== null, rippleMs(size)), `${size}%`).toBeLessThanOrEqual(3);
    }
    // Not vacuous: it counts the rings, and a size below the least one allowed would break the bound.
    expect(flashes((ms) => rippleAt(ms, min) !== null, rippleMs(min))).toBeGreaterThanOrEqual(2);
    expect(flashes((ms) => rippleAt(ms, 250) !== null, rippleMs(250))).toBeGreaterThan(3);
  });

  test('a glow, once', () => {
    expect(flashes((ms) => glowAt(ms) !== null, GLOW_MS)).toBe(1);
  });
});
