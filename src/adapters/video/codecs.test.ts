import { describe, expect, it, vi } from 'vitest';
import { probeCodec, VIDEO_WORDS } from './codecs';
import type { IsSupported } from './codecs';

const size = { width: 1920, height: 1080, frameRate: 25 };
const all: IsSupported = (config) => Promise.resolve({ supported: true, config });

describe('the codec probe (v3 _testWebCodecsConfig, VideoExporter.js:321), locked to the format asked for', () => {
  it('MP4 is H.264 only, in AVC byte format, and the first config the browser takes wins', async () => {
    const asked = vi.fn(all);
    const probe = await probeCodec({ format: 'mp4', ...size }, asked);
    expect(probe).toMatchObject({ ok: true, format: 'mp4', mimeType: 'video/mp4', muxCodec: 'avc' });
    if (!probe.ok) throw new Error('refused');
    expect(probe.config).toMatchObject({ codec: 'avc1.640033', width: 1920, height: 1080, framerate: 25 });
    expect(probe.config).toMatchObject({ avc: { format: 'avc' } });
    expect(asked).toHaveBeenCalledOnce();
  });

  it('WebM tries VP9 then VP8, and never offers H.264', async () => {
    const asked: string[] = [];
    const vp8Only: IsSupported = (config) => {
      asked.push(config.codec);
      return Promise.resolve({ supported: config.codec === 'vp8', config });
    };
    const probe = await probeCodec({ format: 'webm', ...size }, vp8Only);
    expect(probe).toMatchObject({ ok: true, format: 'webm', mimeType: 'video/webm', muxCodec: 'vp8' });
    expect(asked.every((codec) => !codec.startsWith('avc1'))).toBe(true);
    expect(asked[0]).toMatch(/^vp09\./);
  });

  it('an MP4 the browser cannot encode is refused, never answered with WebM', async () => {
    const webmOnly: IsSupported = (config) => Promise.resolve({ supported: !config.codec.startsWith('avc1'), config });
    const probe = await probeCodec({ format: 'mp4', ...size }, webmOnly);
    expect(probe).toEqual({ ok: false, format: 'mp4', reason: VIDEO_WORDS.noEncoder('MP4') });
  });

  it('a candidate whose check throws is passed over, not fatal', async () => {
    const throwsFirst: IsSupported = vi.fn<IsSupported>()
      .mockRejectedValueOnce(new Error('bad config'))
      .mockImplementation(all);
    const probe = await probeCodec({ format: 'mp4', ...size }, throwsFirst);
    expect(probe).toMatchObject({ ok: true, label: 'H.264 Main L5.0, hardware' });
  });

  it('a browser without WebCodecs, or a format not offered, is refused in words', async () => {
    const { noWebCodecs, unknownFormat } = VIDEO_WORDS;
    expect(await probeCodec({ format: 'webm', ...size }, null))
      .toEqual({ ok: false, format: 'webm', reason: noWebCodecs });
    expect(await probeCodec({ format: 'gif', ...size }, all))
      .toEqual({ ok: false, format: 'gif', reason: unknownFormat('gif') });
  });

  it('CORE-08 stage 3: once its signal is aborted it tries no further setting and answers cancelled', async () => {
    const stop = new AbortController();
    const asked: string[] = [];
    const cancelOnFirst: IsSupported = (config) => {
      asked.push(config.codec);
      stop.abort();
      return Promise.resolve({ supported: false, config });
    };
    const probe = await probeCodec({ format: 'webm', ...size, signal: stop.signal }, cancelOnFirst);
    expect(probe).toEqual({ ok: false, format: 'webm', reason: VIDEO_WORDS.cancelled });
    expect(asked).toHaveLength(1);

    const never = vi.fn(all);
    expect(await probeCodec({ format: 'mp4', ...size, signal: stop.signal }, never))
      .toEqual({ ok: false, format: 'mp4', reason: VIDEO_WORDS.cancelled });
    expect(never).not.toHaveBeenCalled();
  });

  it("asks the browser's own VideoEncoder when none is handed in", async () => {
    const isConfigSupported = vi.fn(all);
    vi.stubGlobal('VideoEncoder', { isConfigSupported });
    try {
      expect(await probeCodec({ format: 'webm', ...size })).toMatchObject({ ok: true });
      expect(isConfigSupported).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(await probeCodec({ format: 'webm', ...size })).toMatchObject({ ok: false, reason: VIDEO_WORDS.noWebCodecs });
  });
});
