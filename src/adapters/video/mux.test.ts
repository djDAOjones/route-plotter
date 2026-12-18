import { describe, expect, it, vi } from 'vitest';
import { loadMediabunny } from '#mediabunny';
import { encodeVideo } from './encode';
import type { EncoderInit, EncodeParts } from './encode';
import { framePlan } from './framePlan';
import { mediabunnyMuxer } from './mux';
import type { ChunkLike } from './mux';

/** The part of mediabunny's reader these tests use to read a finished file back. */
interface Reader {
  Input: new (options: { source: object; formats: unknown }) => { getPrimaryVideoTrack(): Promise<Track | null> };
  BufferSource: new (bytes: Uint8Array) => object;
  ALL_FORMATS: unknown;
  EncodedPacketSink: new (track: Track) => { packets(): AsyncIterable<Packet> };
}
interface Track { codec: string; codedWidth: number; codedHeight: number }
interface Packet { timestamp: number; type: string; data: Uint8Array }

/** A finished file's track and packets, as mediabunny reads them. */
async function readBack(bytes: Uint8Array) {
  const media = await vi.importActual<Reader>('mediabunny');
  const input = new media.Input({ source: new media.BufferSource(bytes), formats: media.ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error('no video track');
  const packets: { ms: number; type: string; data: number[] }[] = [];
  for await (const { timestamp, type, data } of new media.EncodedPacketSink(track).packets()) {
    packets.push({ ms: Math.round(timestamp * 1000), type, data: [...data] });
  }
  return { codec: track.codec, size: [track.codedWidth, track.codedHeight], packets };
}

/** An encoded chunk as WebCodecs hands one out: bytes copied out on request. */
function chunk(index: number, bytes: readonly number[]): ChunkLike {
  return {
    type: index === 0 ? 'key' : 'delta',
    timestamp: index * 40_000,
    duration: 40_000,
    byteLength: bytes.length,
    copyTo: (to) => {
      if (ArrayBuffer.isView(to)) new Uint8Array(to.buffer, to.byteOffset, to.byteLength).set(bytes);
    },
  };
}
/** A VP8 key frame's first bytes, 4 by 4. */
const VP8 = [0x10, 0x02, 0, 0x9d, 0x01, 0x2a, 4, 0, 4, 0];
/** H.264 in AVC format: a NAL unit behind its length, an IDR slice and then a plain one. */
const H264 = [[0, 0, 0, 3, 0x65, 0x88, 0x84], [0, 0, 0, 3, 0x41, 0x9a, 0x24]] as const;
const avcDescription = new Uint8Array([
  1, 0x64, 0, 0x33, 0xff, 0xe1, 0, 4, 0x67, 0x64, 0, 0x33, 1, 0, 4, 0x68, 0xee, 0x3c, 0x80,
]);

describe('the muxer: mediabunny, loaded only when an export asks for it', () => {
  it('writes a WebM file from VP8 chunks, each frame kept with its time', async () => {
    const muxer = await mediabunnyMuxer({ format: 'webm', muxCodec: 'vp8', frameRate: 25 });
    await muxer.add(chunk(0, VP8), { decoderConfig: { codec: 'vp8', codedWidth: 4, codedHeight: 4 } });
    for (const i of [1, 2]) await muxer.add(chunk(i, VP8));
    const bytes = await muxer.finalize();
    expect([...bytes.slice(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]); // EBML
    const read = await readBack(bytes);
    expect(read).toMatchObject({ codec: 'vp8', size: [4, 4] });
    expect(read.packets.map((p) => p.ms)).toEqual([0, 40, 80]);
  });

  it('writes an MP4 file from H.264 chunks, each frame kept with its time', async () => {
    const muxer = await mediabunnyMuxer({ format: 'mp4', muxCodec: 'avc', frameRate: 25 });
    const decoderConfig = { codec: 'avc1.640033', codedWidth: 4, codedHeight: 4, description: avcDescription };
    await muxer.add(chunk(0, H264[0]), { decoderConfig });
    await muxer.add(chunk(1, H264[1]));
    const bytes = await muxer.finalize();
    expect(new TextDecoder().decode(bytes.slice(4, 8))).toBe('ftyp');
    expect(await readBack(bytes)).toEqual({ codec: 'avc', size: [4, 4], packets: [
      { ms: 0, type: 'key', data: [...H264[0]] },
      { ms: 40, type: 'delta', data: [...H264[1]] },
    ] });
  });

  it('the loop writes a whole WebM through the real muxer, and Cancel part-way leaves it quiet', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const decoderConfig = { codec: 'vp8', codedWidth: 4, codedHeight: 4 };
    const parts: EncodeParts<{ close: () => void; index: number }> = {
      makeEncoder: ({ output }: EncoderInit) => ({
        encodeQueueSize: 0,
        configure: () => {},
        encode: ({ index }) => { output(chunk(index, VP8), index === 0 ? { decoderConfig } : undefined); },
        flush: () => Promise.resolve(),
        close: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
      makeFrame: ({ frameIndex }) => ({ index: frameIndex, close: () => {} }),
      loadMuxer: (choice) => mediabunnyMuxer(choice),
      wait: () => Promise.resolve(),
    };
    const plan = framePlan({ frameRate: 25, lengthMs: 400 });
    const probe = {
      ok: true, format: 'webm', mimeType: 'video/webm', muxCodec: 'vp8', label: 'VP8',
      config: { codec: 'vp8', width: 4, height: 4 },
    } as const;
    const made = await encodeVideo({ format: 'webm', plan, probe, draw: () => {} }, parts);
    if (made.kind !== 'done') throw new Error(made.kind);
    const read = await readBack(made.bytes);
    expect(read.packets.map((p) => p.ms)).toEqual([...plan.samples()].map((s) => s.timestampUs / 1000));

    const stop = new AbortController();
    const draw = ({ frameIndex }: { frameIndex: number }) => { if (frameIndex === 5) stop.abort(); };
    const cancelled = await encodeVideo({ format: 'webm', plan, probe, draw, signal: stop.signal }, parts);
    expect(cancelled).toEqual({ kind: 'cancelled' });
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('a file being finalized, or finished, may still be cancelled, as Cancel then does', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const muxer = await mediabunnyMuxer({ format: 'webm', muxCodec: 'vp8', frameRate: 25 });
    await muxer.add(chunk(0, VP8), { decoderConfig: { codec: 'vp8', codedWidth: 4, codedHeight: 4 } });
    const finishing = muxer.finalize();
    await muxer.cancel();
    expect(warn).not.toHaveBeenCalled();
    expect((await finishing).length).toBeGreaterThan(0);
    await expect(muxer.cancel()).resolves.toBeUndefined();
    // A file already finished is cancelled quietly but for mediabunny's own warning, which says so.
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0]?.[0])).toContain('Output has already been finalized');
    warn.mockRestore();
  });

  it('a file that cannot be started is cancelled, and the error that stopped it is the one thrown', async () => {
    const real = await loadMediabunny();
    const broke = new Error('could not start');
    const cancelled = vi.fn();
    class Output extends real.Output {
      override start() { return Promise.reject(broke); }
      override cancel() { cancelled(); return Promise.reject(new Error('could not cancel')); }
    }
    const load = () => Promise.resolve({ ...real, Output });
    await expect(mediabunnyMuxer({ format: 'webm', muxCodec: 'vp8', frameRate: 25 }, load)).rejects.toBe(broke);
    expect(cancelled).toHaveBeenCalledOnce();
  });

  it('loads mediabunny when a muxer is asked for, not before, and a cancelled muxer finalizes nothing', async () => {
    const real = await loadMediabunny();
    const load = vi.fn(() => Promise.resolve(real));
    expect(load).not.toHaveBeenCalled();
    const muxer = await mediabunnyMuxer({ format: 'webm', muxCodec: 'vp8', frameRate: 25 }, load);
    expect(load).toHaveBeenCalledOnce();
    await muxer.cancel();
    await expect(muxer.finalize()).rejects.toThrow();
  });
});
