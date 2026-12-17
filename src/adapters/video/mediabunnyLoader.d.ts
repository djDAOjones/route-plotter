// CORE-08 stage 1 (CORE-08.A2, A4): the parts of mediabunny 1.55.3 the muxer uses, typed here for the loader
// mediabunny.js, which package.json's `imports` names '#mediabunny'. The package's own types are not read (see
// mediabunny.js). An ambient module, as jszip.d.ts is, so knip reads it as a declaration and not as an unused file.
declare module '#mediabunny' {
  export interface Mediabunny {
    BufferTarget: new () => { readonly buffer: ArrayBuffer | null };
    Mp4OutputFormat: new () => object;
    WebMOutputFormat: new () => object;
    Output: new (options: { format: object; target: InstanceType<Mediabunny['BufferTarget']> }) => {
      addVideoTrack(source: object, metadata: { frameRate: number }): void;
      start(): Promise<void>;
      finalize(): Promise<void>;
      cancel(): Promise<void>;
    };
    EncodedVideoPacketSource: new (codec: 'avc' | 'vp9' | 'vp8') => {
      add(packet: object, meta?: EncodedVideoChunkMetadata): Promise<void>;
    };
    EncodedPacket: new (
      data: Uint8Array, type: 'key' | 'delta', timestampSeconds: number, durationSeconds: number,
    ) => object;
  }

  /** Imports mediabunny; the editor's bundle carries it in a chunk of its own, fetched on the first export. */
  export function loadMediabunny(): Promise<Mediabunny>;
}
