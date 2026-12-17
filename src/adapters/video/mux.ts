// CORE-08 stage 1: the muxer, which puts encoded frames into an MP4 or WebM file through mediabunny. mediabunny is
// loaded only when an export asks for a muxer, so the editor's first load does not carry it (the plan's §15); the
// player never reaches it (.dependency-cruiser.cjs, NEVER_IN_PLAYER).
import type { MuxCodec, VideoFormat } from './codecs';
import { loadMediabunny } from './mediabunny.js';
import type { Mediabunny } from './mediabunny.js';

/** The part of WebCodecs' `EncodedVideoChunk` the muxer reads. */
export interface ChunkLike {
  readonly type: 'key' | 'delta';
  /** Microseconds. */
  readonly timestamp: number;
  readonly duration: number | null;
  readonly byteLength: number;
  copyTo(destination: AllowSharedBufferSource): void;
}

export interface Muxer {
  /** Adds one encoded frame; the first carries the encoder's decoder config in `meta`. */
  add(chunk: ChunkLike, meta?: EncodedVideoChunkMetadata): Promise<void>;
  /** Ends the file and gives its bytes. */
  finalize(): Promise<Uint8Array>;
  /** Abandons the file; nothing is written. */
  cancel(): Promise<void>;
}

export type LoadMuxer = (choice: { format: VideoFormat; muxCodec: MuxCodec; frameRate: number }) => Promise<Muxer>;

/** A muxer that writes into memory. `load` is mediabunny's own import, handed in only by tests. */
export async function mediabunnyMuxer(
  { format, muxCodec, frameRate }: { format: VideoFormat; muxCodec: MuxCodec; frameRate: number },
  load: () => Promise<Mediabunny> = loadMediabunny,
): Promise<Muxer> {
  const media = await load();
  const target = new media.BufferTarget();
  const output = new media.Output({ format: format === 'mp4' ? new media.Mp4OutputFormat() : new media.WebMOutputFormat(), target });
  const source = new media.EncodedVideoPacketSource(muxCodec);
  output.addVideoTrack(source, { frameRate });
  await output.start();
  return {
    async add(chunk, meta) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      const packet = new media.EncodedPacket(data, chunk.type, chunk.timestamp / 1e6, (chunk.duration ?? 0) / 1e6);
      await source.add(packet, meta);
    },
    async finalize() {
      await output.finalize();
      if (!target.buffer) throw new Error('The video file was finished but holds nothing.');
      return new Uint8Array(target.buffer);
    },
    async cancel() {
      await output.cancel();
    },
  };
}
