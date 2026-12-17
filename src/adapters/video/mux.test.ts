import { describe, expect, it, vi } from 'vitest';
import { loadMediabunny } from './mediabunny.js';
import { mediabunnyMuxer } from './mux';
import type { ChunkLike } from './mux';

/** An encoded chunk as WebCodecs hands one out: bytes copied out on request. */
function chunk(index: number): ChunkLike {
  const data = new Uint8Array([0x10, 0x02, 0, 0x9d, 0x01, 0x2a, 4, 0, 4, 0]);
  return { type: index === 0 ? 'key' : 'delta', timestamp: index * 40_000, duration: 40_000, byteLength: data.length, copyTo: (to) => { if (ArrayBuffer.isView(to)) new Uint8Array(to.buffer, to.byteOffset, to.byteLength).set(data); } };
}
const avcDescription = new Uint8Array([1, 0x64, 0, 0x33, 0xff, 0xe1, 0, 4, 0x67, 0x64, 0, 0x33, 1, 0, 4, 0x68, 0xee, 0x3c, 0x80]);

describe('the muxer: mediabunny, loaded only when an export asks for it', () => {
  it('writes a WebM file from VP8 chunks', async () => {
    const muxer = await mediabunnyMuxer({ format: 'webm', muxCodec: 'vp8', frameRate: 25 });
    await muxer.add(chunk(0), { decoderConfig: { codec: 'vp8', codedWidth: 4, codedHeight: 4 } });
    for (const i of [1, 2]) await muxer.add(chunk(i));
    const bytes = await muxer.finalize();
    expect([...bytes.slice(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]); // EBML
  });

  it('writes an MP4 file from H.264 chunks', async () => {
    const muxer = await mediabunnyMuxer({ format: 'mp4', muxCodec: 'avc', frameRate: 25 });
    await muxer.add(chunk(0), { decoderConfig: { codec: 'avc1.640033', codedWidth: 4, codedHeight: 4, description: avcDescription } });
    await muxer.add(chunk(1));
    const bytes = await muxer.finalize();
    expect(new TextDecoder().decode(bytes.slice(4, 8))).toBe('ftyp');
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
