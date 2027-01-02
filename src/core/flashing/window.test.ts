// CORE-24 stage 2, part 1: the window is long enough for every output (the item's W1 and W2). Each sum is written out
// by hand, so a wrong number in the code cannot make itself right here. The video's is run through the real frame plan:
// a test of the core may reach an adapter, where the core's own code may not (`.dependency-cruiser.cjs`).
import { describe, expect, it } from 'vitest';
import { framePlan, type FramePlan } from '../../adapters/video/framePlan';
import { EXPORT_SETTINGS } from '../config/settings';
import { WINDOW_MS } from './window';

/** One second of a video, in the microseconds its frames are stamped in. */
const SECOND_US = 1_000_000;

/** Every whole frame rate a video can be set to. */
const { min: SLOWEST_RATE, max: FASTEST_RATE } = EXPORT_SETTINGS.frameRate;
const RATES = Array.from({ length: FASTEST_RATE - SLOWEST_RATE + 1 }, (_, index) => SLOWEST_RATE + index);

/**
 * The most of the scene, in milliseconds, that one closed second of a video can cover. A change is charged whole, so a
 * second's first frame brings with it all that changed since the frame before it, where there is one.
 */
function mostShown(plan: FramePlan): number {
  const frames = [...plan.samples()];
  let most = 0;
  frames.forEach((first, index) => {
    const before = frames[index - 1] ?? first;
    for (const last of frames.slice(index)) {
      if (last.timestampUs - first.timestampUs > SECOND_US) break;
      most = Math.max(most, last.sceneMs - before.sceneMs);
    }
  });
  return most;
}

/** The same for the longest scene that a video of this many frames can show. */
function mostInOneSecond(frameRate: number, frameCount: number): number {
  // The longest scene that gives this many frames. Where the division rounds up, the plan makes one frame more, so the
  // longest is the next number down.
  const lengthMs = (frameCount * 1000) / frameRate;
  const whole = framePlan({ frameRate, lengthMs });
  const plan = whole.frameCount === frameCount
    ? whole
    : framePlan({ frameRate, lengthMs: lengthMs * (1 - Number.EPSILON) });
  expect(plan.frameCount).toBe(frameCount);
  return mostShown(plan);
}

describe('the window flashes are counted in', () => {
  it('is 2,400 ms of the scene, the most the preview can paint in one real second at 2×', () => {
    // 2 × (1,000 + 100 + 100): the second, the step before its first picture, and the tick the canvas is late by.
    expect(WINDOW_MS).toBe(2400);
  });

  it('is no shorter than an exported page needs, which paints each advance at once', () => {
    // 2 × (1,000 + 100): the second, and the step before its first picture.
    expect(WINDOW_MS).toBeGreaterThanOrEqual(2200);
  });

  it('is no shorter than a video needs, whose closed second never covers more than 1,200 ms at any rate', () => {
    expect(RATES).toHaveLength(51);
    const reached: string[] = [];
    for (const frameRate of RATES) {
      // Two frames are the fewest a video has; past the rate plus two, a second no longer holds the whole scene.
      for (let frameCount = 2; frameCount <= frameRate + 5; frameCount += 1) {
        const most = mostInOneSecond(frameRate, frameCount);
        const scene = `${String(frameCount)} frames at ${String(frameRate)} a second`;
        expect(most, scene).toBeLessThanOrEqual(1200);
        if (most === 1200) reached.push(scene);
      }
    }
    // 12 frames over 1,200 ms: the second from the second frame to the last, and the step before it.
    expect(reached).toEqual(['12 frames at 10 a second']);
    expect(WINDOW_MS).toBeGreaterThanOrEqual(1200);
  });

  it('is measured on a frame plan that rounds up: a scene a millisecond too long for 12 frames has 13', () => {
    // At 10 frames a second. Twelve would spread 1,201 ms over 11 steps, all of it within one closed second.
    const plan = framePlan({ frameRate: 10, lengthMs: 1201 });
    expect(plan.frameCount).toBe(13);
    expect(mostShown(plan)).toBeLessThanOrEqual(1200);
  });
});
