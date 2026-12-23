// CORE-08 stage 1: the codec probe, ported from v3's _testWebCodecsConfig (v3/src/services/VideoExporter.js:321). It
// asks the browser which encoder settings it can take for the format asked for, and answers only in that format: an
// MP4 is H.264 or nothing, a WebM is VP9 or VP8 (v3's format lock). There is no MediaRecorder fallback: v4 is
// Chromium-only (the plan's A21). The browser's check is handed in, so Node tests the choice. CORE-08 stage 3: a probe
// handed a signal tries no further setting once it is aborted, and answers that it was cancelled (the export's own
// answer is then `cancelled`, and these words are not shown).

/** The two formats an export makes. */
export type VideoFormat = 'mp4' | 'webm';
/** The codec names mediabunny's packet source takes. */
export type MuxCodec = 'avc' | 'vp9' | 'vp8';

/** The browser's `VideoEncoder.isConfigSupported`, or a stand-in. */
export type IsSupported = (config: VideoEncoderConfig) => Promise<{ supported?: boolean; config?: VideoEncoderConfig }>;

/** The browser's answer for one format: the settings to encode with, or why it cannot. */
export type Probe =
  | {
      readonly ok: true;
      readonly format: VideoFormat;
      readonly mimeType: `video/${VideoFormat}`;
      readonly muxCodec: MuxCodec;
      /** Which candidate was taken, for a log or a bug report. */
      readonly label: string;
      /** The settings the encoder is configured with, as the browser confirmed them. */
      readonly config: VideoEncoderConfig;
    }
  | { readonly ok: false; readonly format: string; readonly reason: string };

/** What the author is told when a video cannot be made, each with what to do. */
export const VIDEO_WORDS = {
  noWebCodecs: 'This browser cannot encode video here. Video export needs a recent Chrome or Edge.',
  noEncoder: (format: string) =>
    `This browser has no ${format} encoder for this video size. Choose a smaller size, or the other format.`,
  unknownFormat: (format: string) => `“${format}” is not a video format this export makes. Choose MP4 or WebM.`,
  cancelled: 'The video export was cancelled before an encoder was chosen. Export again when you are ready.',
} as const;

/** v3's 20 Mbps (v3/src/config/constants.js:32). */
const DEFAULT_BITRATE = 20_000_000;

interface Candidate {
  readonly codec: string;
  readonly hardwareAcceleration: HardwareAcceleration;
  readonly muxCodec: MuxCodec;
  readonly label: string;
}

// v3's candidates and order (VideoExporter.js:330-340): hardware first, then software.
const CANDIDATES: Record<VideoFormat, readonly Candidate[]> = {
  mp4: [
    {
      codec: 'avc1.640033', hardwareAcceleration: 'prefer-hardware', muxCodec: 'avc',
      label: 'H.264 High L5.1, hardware',
    },
    {
      codec: 'avc1.4D0032', hardwareAcceleration: 'prefer-hardware', muxCodec: 'avc',
      label: 'H.264 Main L5.0, hardware',
    },
    {
      codec: 'avc1.640033', hardwareAcceleration: 'prefer-software', muxCodec: 'avc',
      label: 'H.264 High L5.1, software',
    },
  ],
  webm: [
    {
      codec: 'vp09.00.31.08', hardwareAcceleration: 'prefer-hardware', muxCodec: 'vp9',
      label: 'VP9 Profile 0, hardware',
    },
    {
      codec: 'vp09.00.31.08', hardwareAcceleration: 'prefer-software', muxCodec: 'vp9',
      label: 'VP9 Profile 0, software',
    },
    {
      codec: 'vp8', hardwareAcceleration: 'prefer-hardware', muxCodec: 'vp8',
      label: 'VP8, hardware',
    },
    {
      codec: 'vp8', hardwareAcceleration: 'prefer-software', muxCodec: 'vp8',
      label: 'VP8, software',
    },
  ],
};

function isVideoFormat(format: string): format is VideoFormat {
  return format === 'mp4' || format === 'webm';
}

function browserCheck(): IsSupported | null {
  const encoder = (globalThis as { VideoEncoder?: { isConfigSupported?: IsSupported } }).VideoEncoder;
  return typeof encoder?.isConfigSupported === 'function' ? encoder.isConfigSupported.bind(encoder) : null;
}

/**
 * The first encoder setting the browser takes for `format` at this size and rate. `isSupported` defaults to the
 * browser's own check; `null` stands for a browser without WebCodecs. Once `signal` is aborted no further setting is
 * tried, and the answer is `VIDEO_WORDS.cancelled`.
 */
export async function probeCodec(
  request: {
    format: VideoFormat | (string & {}); width: number; height: number; frameRate: number; bitrate?: number;
    signal?: AbortSignal;
  },
  isSupported: IsSupported | null = browserCheck(),
): Promise<Probe> {
  const { format, width, height, frameRate, bitrate = DEFAULT_BITRATE, signal } = request;
  if (!isVideoFormat(format)) return { ok: false, format, reason: VIDEO_WORDS.unknownFormat(format) };
  const candidates = CANDIDATES[format];
  if (!isSupported) return { ok: false, format, reason: VIDEO_WORDS.noWebCodecs };
  for (const candidate of candidates) {
    if (signal?.aborted) return { ok: false, format, reason: VIDEO_WORDS.cancelled };
    const config: VideoEncoderConfig = {
      codec: candidate.codec,
      width,
      height,
      bitrate,
      framerate: frameRate,
      hardwareAcceleration: candidate.hardwareAcceleration,
      latencyMode: 'realtime',
      // H.264 in an MP4 is stored in AVC byte format, not Annex B.
      ...(candidate.muxCodec === 'avc' ? { avc: { format: 'avc' as const } } : {}),
    };
    try {
      const answer = await isSupported(config);
      if (signal?.aborted) return { ok: false, format, reason: VIDEO_WORDS.cancelled };
      if (answer.supported) {
        const { muxCodec, label } = candidate;
        const confirmed = { ...config, ...answer.config };
        return { ok: true, format, mimeType: `video/${format}`, muxCodec, label, config: confirmed };
      }
    } catch {
      // A setting the browser cannot even check is one it cannot take: try the next.
    }
  }
  return { ok: false, format, reason: VIDEO_WORDS.noEncoder(format.toUpperCase()) };
}
