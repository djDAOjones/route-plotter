import { describe, expect, it } from 'vitest';
import { framePlan } from './framePlan';

describe('the frame plan (v3 createVideoFramePlan, VideoExporter.js:77)', () => {
  it('samples a whole scene end to end, both ends included, one sample a frame', () => {
    const plan = framePlan({ frameRate: 25, lengthMs: 1000 });
    const samples = [...plan.samples()];
    expect(plan.frameCount).toBe(25);
    expect(samples).toHaveLength(plan.frameCount);
    expect(samples.map((s) => s.frameIndex)).toEqual(Array.from({ length: 25 }, (_, i) => i));
    expect(samples[0]).toMatchObject({ ordinal: 1, progress: 0, sceneMs: 0, timestampUs: 0, percent: 0 });
    expect(samples.at(-1)).toMatchObject({ ordinal: 25, progress: 1, sceneMs: 1000, percent: 100 });
  });

  it('timestamps each frame by its place, not by the clock, so a slow tab cannot stretch the video', () => {
    const plan = framePlan({ frameRate: 30, lengthMs: 2000 });
    expect(plan.sampleAt(3).timestampUs).toBe(100_000);
    expect(plan.sampleAt(59).sceneMs).toBe(2000);
  });

  it('keeps time over an hour at any rate, with no gap between two frames', () => {
    // v3 added up a rounded duration: after an hour, 36 ms early at 30 frames a second and 72 ms late at 60.
    for (const frameRate of [24, 25, 30, 50, 60]) {
      const plan = framePlan({ frameRate, lengthMs: 3_600_000 });
      const last = plan.sampleAt(plan.frameCount - 1);
      expect(Math.abs(last.timestampUs + last.durationUs - 3_600_000_000)).toBeLessThanOrEqual(1);
      for (const i of [0, 1, 2, 1000, plan.frameCount - 2]) {
        const { timestampUs, durationUs } = plan.sampleAt(i);
        expect(timestampUs + durationUs).toBe(plan.sampleAt(i + 1).timestampUs);
      }
    }
  });

  it('a scene shorter than one frame still has its first and last moment', () => {
    const plan = framePlan({ frameRate: 25, lengthMs: 1 });
    expect(plan.frameCount).toBe(2);
    expect([...plan.samples()].map((s) => s.sceneMs)).toEqual([0, 1]);
  });

  it('refuses a rate or length that is not a positive number, and a frame outside the plan', () => {
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => framePlan({ frameRate: bad, lengthMs: 1000 })).toThrow(RangeError);
      expect(() => framePlan({ frameRate: 25, lengthMs: bad })).toThrow(RangeError);
    }
    const plan = framePlan({ frameRate: 25, lengthMs: 1000 });
    for (const bad of [-1, 25, 1.5]) expect(() => plan.sampleAt(bad)).toThrow(RangeError);
  });
});
