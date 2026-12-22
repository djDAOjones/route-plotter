// CORE-08 stage 3: Export video's rule, as logic with no page. It holds the Format chosen, starts one export at a
// time through the job (exportJob.ts), tells its progress, and ends it as a download, a Cancel or a refusal in words.
// Nothing here names a browser global: the store, `announce`, `canPlay`, the job, the download and the clock are
// handed in, so Node proves it with stand-ins; the page hands in its own (session.ts, pageParts.ts). ExportVideo.tsx
// draws it.
//
// Its claim (one exporter made once a session, `createExporter`):
// 1. `start(format)` with nothing to play (`canPlay()` false: the one rule the Play button asks) starts nothing: the
//    job is not called, and the state is a refusal in words that say what to do (`EXPORTER_WORDS.nothingToPlay`).
// 2. A start while an export runs starts nothing and changes nothing of the one running: v3's
//    videoExportConcurrency (a double click, a second press). It is said, as v3 said it
//    (`EXPORTER_WORDS.alreadyRunning`), marked essential, and the state stays the running export's.
// 3. Otherwise the job is run once, with its own AbortController, on the store handed in (the job reads it once, so
//    the author goes on editing: nothing here is modal, and the store is never locked). The start is said
//    (`EXPORTER_WORDS.started`) and the state is `running`, its percent 0.
// 4. Progress: the state's percent is the job's last told; the line "Exporting <format> <mark>%" is said politely at
//    25, 50 and 75 (v3's VIDEO_EXPORT.SPOKEN_PROGRESS), each at most once, a jump said at the highest mark passed, as
//    v3's exporting.js did. Each is said under the export's own key, and what of it still waits is withdrawn (when a
//    `withdraw` is handed in) before the ending is said, so no progress is read after the end.
// 5. A size rounded down to even (the job's `onRounded`) is said, marked essential, and its words are held with the
//    running export and shown with its end. The author did not ask for the change, and edits said straight after it
//    would push a routine message out of the queue unheard (WCAG 4.1.3). It is said under a key of its own, so a
//    refusal takes back a notice still waiting: with no video made, "The video is..." heard after the refusal's alert
//    would be untrue. A copy another export's notice merged into stays (announce.ts).
// 6. `cancel()` aborts the export running (and does nothing otherwise); its answer `cancelled` is said
//    ("Video export cancelled", v3's), marked essential for point 5's reason, and held. A job's failure stands though
//    Cancel came after it (exportJob.ts, point 7). An earlier "cancelled" still waiting is withdrawn first: the queue
//    would merge this one into it, ahead of this export's "Starting...", which would then be the last thing heard with
//    nothing running. So one export's messages are heard in the order they happened: start, size, progress, end.
// 7. `done`: the bytes are handed to `download` once, with the file's type and v3's name
//    (`route-animation-<ISO time, : and . as ->`, its first 19 characters, then `.mp4` or `.webm`;
//    v3/src/services/VideoExporter.js:526); the end is said with the name, marked essential, and held: the
//    author edits while a video is made, and edits said straight after the end would push a routine message out of the
//    queue unheard (WCAG 4.1.3). A download that throws is a refusal in words.
// 8. `failed`: a refusal in words, always with a way out (Nielsen 9): the job's own refusals (`ExportRefusal`: the
//    probe's `VIDEO_WORDS`, the job's `EXPORT_WORDS`) are shown as they are, each already saying what to do; any other
//    error is shown inside `EXPORTER_WORDS.failed`, which adds one. A refusal is not said through the queue: the page
//    shows it as an alert, which is heard (as Open's refusal is, Open.tsx point 6).
// 9. A frame's reports (a module that drew nothing) are gathered, each different line once, and handed to `report`
//    once the export ends, however it ends, as one error (the page's `reportError`, as the preview's are); the video
//    goes on meanwhile.
// 10. Only the export running may change the state: anything its job tells after it has ended is dropped. The state is
//    one frozen object until something changes; each listener is called in its own `try`, as the opener's are.
// 11. Held for stage 4: v3's dialog offering a smaller MP4 or a WebM when H.264 cannot take the size
//    (v3/src/controllers/UIController.js:1100-1160, 720-760). An MP4 refused for its size is refused in the probe's
//    own words (`VIDEO_WORDS.noEncoder`), which say to choose a smaller size or the other format.
import type { VideoFormat } from '../../adapters/video/codecs';
import type { FrameReport } from '../../player/compose';
import type { Announce } from '../kit/announce';
import { ExportRefusal, type ExportAnswer, type ExportRequest } from './exportJob';

/** The formats' names as the author reads them: v3's FORMAT_LABELS. */
export const FORMAT_LABELS: Readonly<Record<VideoFormat, string>> = Object.freeze({ mp4: 'MP4', webm: 'WebM' });

/** v3's VIDEO_EXPORT.SPOKEN_PROGRESS: the percents at which an export's progress is said. */
const SPOKEN_PROGRESS = [25, 50, 75] as const;

/** Every word of Export video: the exporter's and its control's (ExportVideo.tsx). */
export const EXPORTER_WORDS = Object.freeze({
  /** The Format choice's legend. */
  format: 'Format',
  /** The button. */
  button: 'Export video',
  /** The button that stops an export running. */
  cancel: 'Cancel',
  /** Said, and the state's refusal, when there is nothing to play (point 1). */
  nothingToPlay: 'There is nothing to export yet. Add at least two points to a route, or open a project, then export.',
  /** Said when a second export is asked for while one runs: v3's words (point 2). */
  alreadyRunning: 'A video export is already running.',
  /** Said as an export starts. */
  started: (label: string) => `Starting ${label} video export. Press Cancel to stop it.`,
  /** The progress bar's label, and the line said at 25, 50 and 75: v3's "Exporting MP4 25%". */
  progress: (label: string, percent: number) => `Exporting ${label} ${String(percent)}%`,
  /** Said and shown once the video is downloaded. */
  done: (name: string) => `Video export complete: ${name} downloaded.`,
  /** Said and shown on Cancel: v3's words. */
  cancelled: 'Video export cancelled',
  /** A refusal's title. */
  refusedTitle: 'Video not exported',
  /** The words for an error not the job's own (point 8): what it was, and a way out. */
  failed: (what: string) =>
    `The video could not be made (${what}). Export again; if it fails again, choose the other format or a ` +
    'smaller size.',
  /** A download that the browser refused. */
  notDownloaded: (what: string) => `The video was made but could not be downloaded (${what}). Export again.`,
  /** The refusal's close button's name. */
  close: 'Close',
  /** The refusal's icon's name. */
  error: 'Error',
});

/** Where the exporter is: at rest, exporting, or the last export's ending, shown until the next start or a Close. */
type ExportStatus =
  | { readonly kind: 'idle' }
  | {
      readonly kind: 'running'; readonly format: VideoFormat; readonly percent: number; readonly rounded: string | null;
    }
  | { readonly kind: 'done'; readonly name: string; readonly words: string; readonly rounded: string | null }
  | { readonly kind: 'cancelled'; readonly words: string }
  | { readonly kind: 'refused'; readonly words: string };

/** What the page reads: the Format chosen and the status; the same frozen object until either changes. */
interface ExporterState {
  readonly format: VideoFormat;
  readonly status: ExportStatus;
}

/** Export video's rule (the claim's points 1 to 10). */
export interface Exporter {
  read(): ExporterState;
  /** Calls `listener` when the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
  /** Chooses the format the next export makes; ignored while one runs. */
  choose(format: VideoFormat): void;
  /** Starts one export, in `format` or the one chosen (points 1 to 3); never rejects. */
  start(format?: VideoFormat): Promise<void>;
  /** Stops the export running (point 6). */
  cancel(): void;
  /** Puts an ending shown back at rest (a Close); does nothing while an export runs. */
  dismiss(): void;
}

/** What the exporter is handed: the page's parts, or a test's. */
export interface ExporterOptions {
  /** The store the job reads once, at its start. */
  readonly store: ExportRequest['store'];
  readonly announce: Announce;
  /** The queue's withdrawal of what still waits under a key (point 4); without it, nothing is withdrawn. */
  readonly withdraw?: (key: unknown) => void;
  /** Whether the scene has anything to play: the session's `canPlay`. */
  readonly canPlay: () => boolean;
  /** The job, on the page's parts: `runExport(request, parts)`. */
  readonly run: (request: ExportRequest) => Promise<ExportAnswer>;
  /** Hands the file to the author. */
  readonly download: (bytes: Uint8Array, mimeType: string, name: string) => void;
  /** The time now, for the file's name. */
  readonly now: () => Date;
  /** Where a frame's reports go once the export ends (point 9). */
  readonly report?: (error: Error) => void;
  /** The format chosen at first: v3's default, MP4 (v3/src/app/persistence.js:111). */
  readonly format?: VideoFormat;
}

/** The file's name: v3's (point 7). */
export function fileName(now: Date, mimeType: string): string {
  const stamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `route-animation-${stamp}.${mimeType.includes('mp4') ? 'mp4' : 'webm'}`;
}

/** An error's own words, for the refusal's. */
function whatOf(error: unknown): string {
  if (error instanceof Error && error.message.trim() !== '') return error.message;
  const said = String(error);
  return said.trim() === '' ? 'no reason was given' : said;
}

/** One line for a report, as the preview's (session.ts). */
const reportLine = ({ routeId, featureId, reason }: FrameReport): string =>
  `${featureId}${routeId === null ? '' : ` (route ${routeId})`}: ${reason}`;

/** The key "Video export cancelled" is said under (point 6). */
const CANCELLED = Symbol('an export’s cancel');

const IDLE: ExportStatus = Object.freeze({ kind: 'idle' });

/** Export video's rule over the job: one export at a time, its progress told, its ending held in words. */
export function createExporter({
  store, announce, withdraw, canPlay, run, download, now, report, format: first = 'mp4',
}: ExporterOptions): Exporter {
  let state: ExporterState = Object.freeze({ format: first, status: IDLE });
  /** The export running, or null. */
  let running: { readonly stop: AbortController } | null = null;
  const listeners = new Set<() => void>();

  const hold = (next: Partial<ExporterState>): void => {
    const format = next.format ?? state.format;
    const status = next.status ?? state.status;
    if (format === state.format && status === state.status) return;
    state = Object.freeze({ format, status });
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // dropped: the state is written already, and the others must still be told
      }
    }
  };

  const say: Announce = (...words) => {
    try {
      announce(...words);
    } catch {
      // dropped: the page's queue does not throw, and an export must not stop for its telling
    }
  };

  const takeBack = (key: unknown): void => {
    try {
      withdraw?.(key);
    } catch {
      // dropped, as `announce`'s
    }
  };

  const refuse = (words: string): void => {
    hold({ status: Object.freeze({ kind: 'refused', words }) });
  };

  const start = async (asked: VideoFormat = state.format): Promise<void> => {
    if (running !== null) {
      say(EXPORTER_WORDS.alreadyRunning, 'polite', { essential: true });
      return;
    }
    if (!canPlay()) {
      refuse(EXPORTER_WORDS.nothingToPlay);
      return;
    }
    const mine = { stop: new AbortController() };
    running = mine;
    const label = FORMAT_LABELS[asked];
    const key = Symbol('this export’s progress');
    const sizeKey = Symbol('this export’s size notice');
    let spoken = 0;
    let rounded: string | null = null;
    const reports = new Set<string>();
    const current = () => running === mine;
    const runningAt = (percent: number) =>
      Object.freeze({ kind: 'running' as const, format: asked, percent, rounded });

    hold({ format: asked, status: runningAt(0) });
    say(EXPORTER_WORDS.started(label));

    const onProgress = (percent: number): void => {
      if (!current()) return;
      const at = Math.max(0, Math.min(100, Math.round(percent)));
      const status = state.status;
      if (status.kind === 'running' && status.percent !== at) hold({ status: runningAt(at) });
      const mark = SPOKEN_PROGRESS.filter((each) => at >= each).at(-1) ?? 0;
      if (mark <= spoken) return;
      spoken = mark;
      say(EXPORTER_WORDS.progress(label, mark), 'polite', { key });
    };

    let answer: ExportAnswer;
    try {
      answer = await run({
        store,
        format: asked,
        signal: mine.stop.signal,
        onProgress,
        onRounded: (rounding) => {
          if (!current()) return;
          rounded = rounding.words;
          const status = state.status;
          hold({ status: runningAt(status.kind === 'running' ? status.percent : 0) });
          say(rounding.words, 'polite', { essential: true, key: sizeKey });
        },
        onReports: (_frameIndex, frameReports) => {
          for (const each of frameReports) reports.add(reportLine(each));
        },
      });
    } catch (error) {
      answer = { kind: 'failed', error }; // the job never rejects; a stand-in might
    }
    running = null;
    takeBack(key);
    if (reports.size > 0) {
      try {
        report?.(new Error(`The video could not draw: ${[...reports].join('; ')}`));
      } catch {
        // dropped: the export has ended whatever its reports' telling does
      }
    }

    if (answer.kind === 'cancelled') {
      hold({ status: Object.freeze({ kind: 'cancelled', words: EXPORTER_WORDS.cancelled }) });
      takeBack(CANCELLED);
      say(EXPORTER_WORDS.cancelled, 'polite', { essential: true, key: CANCELLED });
      return;
    }
    if (answer.kind === 'failed') {
      const { error } = answer;
      takeBack(sizeKey);
      refuse(error instanceof ExportRefusal ? error.message : EXPORTER_WORDS.failed(whatOf(error)));
      return;
    }
    const name = fileName(now(), answer.mimeType);
    try {
      download(answer.bytes, answer.mimeType, name);
    } catch (error) {
      takeBack(sizeKey);
      refuse(EXPORTER_WORDS.notDownloaded(whatOf(error)));
      return;
    }
    const words = EXPORTER_WORDS.done(name);
    hold({ status: Object.freeze({ kind: 'done', name, words, rounded: answer.rounded?.words ?? null }) });
    say(words, 'polite', { essential: true });
  };

  return Object.freeze({
    read: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    choose: (format: VideoFormat) => {
      if (running === null) hold({ format });
    },
    start,
    cancel: () => {
      running?.stop.abort();
    },
    dismiss: () => {
      if (running === null && state.status.kind !== 'idle') hold({ status: IDLE });
    },
  });
}
