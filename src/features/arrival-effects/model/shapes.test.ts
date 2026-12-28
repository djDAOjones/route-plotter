// FEAT-10 stages 1 and 1b: the ripple's and the glow's shapes over their own time, ported from v3's beacons with their
// tests (v3/tests/sceneEnd.test.js:221–254, the glow's and the ripple's rows), the ripple's three rings in the time
// v3's four took, and the bound on flashes (WCAG 2.3.2) at speeds sampled over all a scene can be played at
// (FEAT-10.A11).
import { describe, expect, test } from 'vitest';
import { SETTINGS } from './settings';
import { glowAt, GLOW_MS, rippleAt, rippleMs } from './shapes';

describe('the ripple: three equal rings, one after another, at one speed whatever its size', () => {
  test('it lasts four seconds for each 1,000% of its size, whatever its count of rings (v3’s row: 1,500%, 6 s)', () => {
    expect(rippleMs(1000)).toBe(4000);
    expect(rippleMs(1500)).toBe(6000);
    expect(rippleMs(SETTINGS.rippleSize.max)).toBe(16_000);
  });

  test('its time is what four rings took, to the last bit, at every size: the wait and the scene’s end hold', () => {
    const { min, max } = SETTINGS.rippleSize;
    for (let size = min; size <= max; size += 1) expect(rippleMs(size), `${size}%`).toBe(4 * ((size / 1000) * 1000));
  });

  // A 750% ripple lasts three seconds, so each of its three rings lasts one.
  test('a ring grows evenly to the size set, solid for its first half and fading smoothly over its second', () => {
    expect(rippleAt(250, 750)).toEqual({ radius: 1.875, opacity: 1 });
    expect(rippleAt(500, 750)).toEqual({ radius: 3.75, opacity: 1 });
    // v3's smooth step, t²(3 − 2t), a quarter, a half and three quarters of the way through the fade.
    expect(rippleAt(625, 750)?.opacity).toBeCloseTo(1 - 0.15625, 12);
    expect(rippleAt(750, 750)).toEqual({ radius: 5.625, opacity: 0.5 });
    expect(rippleAt(875, 750)?.opacity).toBeCloseTo(0.15625, 12);
  });

  test('each of the three rings is the first again, and there is no fourth', () => {
    for (const ring of [1, 2]) expect(rippleAt(ring * 1000 + 750, 750)).toEqual(rippleAt(750, 750));
    expect(rippleAt(3250, 750)).toBeNull();
  });

  test('nothing shows before it starts, at the moment a ring starts, or once the last has gone', () => {
    for (const ms of [-1, 0, 1000, 2000, 3000, 1e9]) expect(rippleAt(ms, 750)).toBeNull();
    expect(rippleAt(2980, 750)).toBeNull(); // v3 draws no ring at a hundredth or less.
    expect(rippleAt(2950, 750)).not.toBeNull();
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

describe('no effect flashes more than three times in any real second (WCAG 2.3.2)', () => {
  type Shown = (ms: number) => boolean;
  const WAYS = ['forwards', 'backwards'] as const;
  type Way = (typeof WAYS)[number];

  /** Speeds sampled a tenth apart from the transport's SLOWEST to its FASTEST (src/player/transport/transport.ts, which
   *  no feature may import), and two between. Those a control offers are among them: an exported page's 0.25, 0.5, 1,
   *  1.5 and 2, and the preview's 1, 2 and 4. */
  const SPEEDS = [0.25, 1.25, ...Array.from({ length: 160 }, (_, i) => (i + 1) / 10)];
  const { min, max } = SETTINGS.rippleSize;
  const SIZES = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  /** When an effect comes into view, in scene time from the first moment played, played either way: found by reading
   *  every 5 ms, then halved down to far under HAIR_MS, since a moment 5 ms out can move a ring into another second. */
  function comings(shown: Shown, lengthMs: number, way: Way): number[] {
    const at = (played: number) => shown(way === 'forwards' ? played : lengthMs - played);
    const found: number[] = [];
    let before = false;
    for (let played = 0; played <= lengthMs; played += 5) {
      const now = at(played);
      if (now && !before) {
        let [unseen, seen] = [played - 5, played];
        for (let halving = 0; halving < 40; halving += 1) {
          const middle = (unseen + seen) / 2;
          if (at(middle)) seen = middle;
          else unseen = middle;
        }
        found.push(seen);
      }
      before = now;
    }
    return found;
  }

  /** A conservative allowance for rounding, which parts two moments by far less. At a whole size and a speed of SPEEDS,
   *  moments that truly lie more than a real second apart do so by far more. */
  const HAIR_MS = 1e-6;

  /** The most of those within any one real second, both its ends included, at a speed: measured in scene time. */
  const mostInASecond = (found: readonly number[], speed: number): number =>
    Math.max(0, ...found.map((from) => found.filter((ms) => ms >= from && ms - from <= 1000 * speed + HAIR_MS).length));

  const ripple = (size: number): Shown => (ms) => rippleAt(ms, size) !== null;
  /** Whether the ripple showed until stage 1b, by the sums it was drawn with: four rings, a second for each 1,000%. */
  const fourRings = (size: number): Shown => (ms) => {
    const ringMs = (size / 1000) * 1000;
    if (!(ms > 0 && ms < 4 * ringMs)) return false;
    const share = (ms % ringMs) / ringMs;
    const fade = share * 2 - 1;
    const opacity = share <= 0.5 ? 1 : 1 - fade * fade * (3 - 2 * fade);
    return share !== 0 && opacity > 0.01;
  };

  /** The most flashes in a real second over every size, sampled speed and way. */
  function worst(shape: (size: number) => Shown): number {
    let most = 0;
    for (const size of SIZES) {
      for (const way of WAYS) {
        const found = comings(shape(size), rippleMs(size), way);
        for (const speed of SPEEDS) most = Math.max(most, mostInASecond(found, speed));
      }
    }
    return most;
  }

  /** The most flashes in a real second of one shape at one size, played one way at one speed. */
  const flashes = (shape: (size: number) => Shown, size: number, speed: number, way: Way): number =>
    mostInASecond(comings(shape(size), rippleMs(size), way), speed);

  // The ripple's rings are evenly spaced, so its counts are the same either way and cannot tell the two apart.
  test('an effect played backwards comes into view where it went out of it, measured from the end', () => {
    const shown: Shown = (ms) => ms >= 10 && ms <= 30;
    expect(comings(shown, 100, 'forwards')).toEqual([expect.closeTo(10, 6)]);
    expect(comings(shown, 100, 'backwards')).toEqual([expect.closeTo(70, 6)]);
  });

  test.each(WAYS)('the count is of one real second, not of the ripple’s whole life, played %s', (way) => {
    expect(flashes(ripple, 500, 1, way), '500% at 1×: rings 667 ms apart').toBe(2);
    expect(flashes(ripple, 1000, 1, way), '1000% at 1×: rings 1,333 ms apart').toBe(1);
  });

  // The first and third appearances are 1,000.889 real ms apart, each found to within the halving of comings.
  test.each(WAYS)('a moment is found finely enough to tell a second from a hair over one, played %s', (way) => {
    expect(flashes(ripple, 563, 1.5, way)).toBe(2);
  });

  test('the second slides: the most may lie in one that starts after the first appearance', () => {
    expect(mostInASecond([0, 1100, 1600, 2100], 1)).toBe(3);
  });

  test('the second holds both its ends, whatever the division rounds to', () => {
    expect(mostInASecond([35, 1185, 2335], 2.3)).toBe(3); // 2300 / 2.3 is 1000.0000000000001.
    expect(mostInASecond([35, 1185, 2336], 2.3)).toBe(2);
    for (const way of WAYS) {
      expect(flashes(ripple, 862, 2.3, way), way).toBe(3);
      // The old shape's first and fourth rings are 1,500 ms apart at 500%: at 1.5×, exactly one real second.
      expect(flashes(fourRings, 500, 1.5, way), `the old shape, ${way}`).toBe(4);
    }
  });

  test('the allowance for rounding is needed, and is too small to take in a ring truly outside the second', () => {
    // The old shape's first and third rings are 5,900 ms apart: exactly one real second, but for rounding.
    expect(flashes(fourRings, 2950, 5.9, 'backwards'), 'the old shape').toBe(3);
    // Rings 1,250.667 ms apart, where a real second is 1,250.
    expect(flashes(ripple, 938, 1.25, 'forwards')).toBe(1);
  });

  test('the old shape is the old one: its own fade, to v3’s hundredth, and its own time', () => {
    expect(fourRings(500)(485)).toBe(true); // Its opacity there is 0.010368.
    expect(fourRings(500)(486)).toBe(false);
    for (const way of WAYS) expect(flashes(fourRings, 667, 2, way), way).toBe(3); // 2,001 ms of scene time.
  });

  test.each([
    { size: 500, speed: 2, where: 'an exported page’s fastest' },
    { size: 1000, speed: 4, where: 'the preview’s fastest' },
  ])(
    'a $size% ripple at $speed×, $where, which flashed four times with four rings (FEAT-10.A11)',
    ({ size, speed }) => {
      for (const way of WAYS) {
        expect(mostInASecond(comings(fourRings(size), rippleMs(size), way), speed), `before, ${way}`).toBe(4);
        expect(mostInASecond(comings(ripple(size), rippleMs(size), way), speed), way).toBe(3);
      }
    },
  );

  test('a ripple comes into view three times in all, at every size, either way: so three at most at any speed', () => {
    for (const size of SIZES) {
      expect(comings(ripple(size), rippleMs(size), 'forwards'), `${size}%`).toHaveLength(3);
      expect(comings(ripple(size), rippleMs(size), 'backwards'), `${size}%, backwards`).toHaveLength(3);
    }
  });

  test('a ripple, at every size and the sampled speeds, played either way; four rings can exceed the bound', () => {
    expect(worst(ripple)).toBe(3);
    expect(worst(fourRings)).toBe(4);
  });

  test('a glow, once, at the sampled speeds and either way', () => {
    for (const way of WAYS) {
      const found = comings((ms) => glowAt(ms) !== null, GLOW_MS, way);
      for (const speed of SPEEDS) expect(mostInASecond(found, speed), `${speed}×, ${way}`).toBe(1);
    }
  });
});
