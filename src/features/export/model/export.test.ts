// CORE-08 stage 4: the video sizes offered, and the one a picture is given, held over every size a picture may have.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { EXPORT_SETTINGS } from '../../../core/config/settings';
import { VIDEO_SIZES, videoSizeFor } from './export';

const { width: w, height: h } = EXPORT_SETTINGS;
const side = fc.integer({ min: 1, max: 8192 });

describe('the video sizes', () => {
  it('are v3’s three presets, in its order, each a size the settings take', () => {
    expect(VIDEO_SIZES.map(({ width, height, shape }) => [shape, width, height])).toEqual([
      ['16:9', 1920, 1080], ['1:1', 1080, 1080], ['9:16', 1080, 1920],
    ]);
    for (const { width, height } of VIDEO_SIZES) {
      expect(width >= w.min && width <= w.max && height >= h.min && height <= h.max).toBe(true);
    }
  });

  it('for a picture is the picture’s own when a video may have it, odd sides down to even', () => {
    expect(videoSizeFor({ width: 1600, height: 900 })).toEqual({ width: 1600, height: 900 });
    expect(videoSizeFor({ width: 1601, height: 901 })).toEqual({ width: 1600, height: 900 });
    expect(videoSizeFor({ width: w.max, height: h.max })).toEqual({ width: w.max, height: h.max });
  });

  it('for a picture too large, or too small, is the nearest of its shape', () => {
    expect(videoSizeFor({ width: 8192, height: 8192 })).toEqual({ width: 4320, height: 4320 });
    expect(videoSizeFor({ width: 6000, height: 8000 })).toEqual({ width: 3240, height: 4320 });
    expect(videoSizeFor({ width: 50, height: 25 })).toEqual({ width: 200, height: 100 });
  });

  it('for a picture too long and thin for any video is none', () => {
    expect(videoSizeFor({ width: 8000, height: 10 })).toBeNull();
    expect(videoSizeFor({ width: 10, height: 8000 })).toBeNull();
  });

  it('is always even, within the settings’ ranges and within two pixels of the picture’s shape', () => {
    fc.assert(fc.property(side, side, (width, height) => {
      const size = videoSizeFor({ width, height });
      if (size === null) {
        expect(Math.max(width / height / (w.max / h.min), height / width / (h.max / w.min))).toBeGreaterThan(1);
        return;
      }
      expect([size.width % 2, size.height % 2]).toEqual([0, 0]);
      expect(size.width >= w.min && size.width <= w.max && size.height >= h.min && size.height <= h.max).toBe(true);
      // One side is the shape's to within 2 px, whichever is the longer.
      const long = width >= height;
      const [a, b] = long ? [size.height, (size.width * height) / width] : [size.width, (size.height * width) / height];
      expect(Math.abs(a - b)).toBeLessThanOrEqual(2.001);
    }), { numRuns: 2000 });
  });
});
