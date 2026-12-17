// CORE-08 stage 1: the frame plan, ported from v3's createVideoFramePlan (v3/src/services/VideoExporter.js:77). One
// plan says which moment of the scene each frame shows and when it is shown, so the encoder and whatever draws the
// frames agree. Each frame is stamped by its place in the plan, never by a clock, so a tab the browser slows cannot
// stretch the video. v3's start buffer is not ported: Hold at start does that job (the plan's §4), so the plan samples
// the scene's whole length, Hold at start and Hold at end included, as `playLength` gives it (src/core/clock/clock.ts).

/** One frame of the plan. */
export interface FrameSample {
  readonly frameIndex: number;
  /** The frame's number counted from 1, for words such as "frame 3 of 75". */
  readonly ordinal: number;
  /** How far through the scene, 0 at the first frame and 1 at the last. */
  readonly progress: number;
  /** The moment of the scene the frame shows, in milliseconds. */
  readonly sceneMs: number;
  /** When the frame is shown in the video, in microseconds, as WebCodecs takes it. */
  readonly timestampUs: number;
  /** How long the frame is shown, in microseconds: until the next one's time. */
  readonly durationUs: number;
  /** How much of the export is done once this frame is, 0 to 100. */
  readonly percent: number;
}

/** Every frame of one export: how many, how long each is shown, and what each one shows. */
export interface FramePlan {
  readonly frameRate: number;
  readonly lengthMs: number;
  readonly frameCount: number;
  sampleAt(frameIndex: number): FrameSample;
  samples(): Generator<FrameSample, void, undefined>;
}

/**
 * The frames of a scene `lengthMs` long at `frameRate` frames a second: one slot for each frame the length holds, its
 * first and last moment both drawn, and never fewer than two, so a scene shorter than a frame still has both ends.
 */
export function framePlan({ frameRate, lengthMs }: { frameRate: number; lengthMs: number }): FramePlan {
  if (!Number.isFinite(frameRate) || frameRate <= 0) {
    throw new RangeError(`A frame rate must be a positive number, not ${frameRate}.`);
  }
  if (!Number.isFinite(lengthMs) || lengthMs <= 0) {
    throw new RangeError(`A length must be a positive number, not ${lengthMs}.`);
  }
  const frameCount = Math.max(2, Math.ceil((lengthMs / 1000) * frameRate));
  // Rounded from the frame's own place, so no rounding adds up over a long scene (v3 added up a rounded duration).
  const stampUs = (frameIndex: number) => Math.round((frameIndex * 1_000_000) / frameRate);

  const sampleAt = (frameIndex: number): FrameSample => {
    if (!Number.isInteger(frameIndex) || frameIndex < 0 || frameIndex >= frameCount) {
      throw new RangeError(`Frame ${frameIndex} is outside the plan's ${frameCount} frames.`);
    }
    const progress = frameIndex / (frameCount - 1);
    return Object.freeze({
      frameIndex,
      ordinal: frameIndex + 1,
      progress,
      sceneMs: progress * lengthMs,
      timestampUs: stampUs(frameIndex),
      durationUs: stampUs(frameIndex + 1) - stampUs(frameIndex),
      percent: Math.round(progress * 100),
    });
  };

  return Object.freeze({
    frameRate,
    lengthMs,
    frameCount,
    sampleAt,
    *samples() {
      for (let frameIndex = 0; frameIndex < frameCount; frameIndex += 1) yield sampleAt(frameIndex);
    },
  });
}
