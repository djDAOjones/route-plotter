// CORE-08 stage 3: Export video's rule, as logic with no page. It holds the Format chosen, starts one export at a
// time through the job (exportJob.ts), tells its progress, and ends it as a download, a Cancel or a refusal in words.
// Nothing here names a browser global: the store, `announce`, `canPlay`, the job, the download and the clock are
// handed in, so Node proves it with stand-ins; the page hands in its own (session.ts, pageParts.ts). ExportVideo.tsx
// draws it.
//
// Its claim (one exporter made once a session, `createExporter`):
// 1. `start(format)` with nothing to play (`canPlay()` false: the one rule the Play button asks) starts nothing: the
//    job is not called, and the state is a refusal in words that say what to do (`EXPORTER_WORDS.nothingToPlay`), said
//    as point 8's are.
// 2. A start while an export runs starts nothing and changes nothing of the one running: v3's
//    videoExportConcurrency (a double click, a second press). It is said, as v3 said it
//    (`EXPORTER_WORDS.alreadyRunning`), and the state stays the running export's.
// 3. Otherwise the job is run once, with its own AbortController, on the store handed in (the job reads it once, so
//    the author goes on editing: nothing here is modal, and the store is never locked). The start is said
//    (`EXPORTER_WORDS.started`) and the state is `running`, its percent 0. A start still waiting to be said, of an
//    export that has ended since, gives way to it, whichever its format.
// 4. Progress: the state's percent is the job's last told; the line "Exporting <format> <mark>%" is said politely at
//    25, 50 and 75 (v3's VIDEO_EXPORT.SPOKEN_PROGRESS), each at most once, a jump said at the highest mark passed, as
//    v3's exporting.js did. Each is said under the export's own key, and what of it still waits is withdrawn (when a
//    `withdraw` is handed in) before the ending is said, so no progress is read after the end.
// 5. A size rounded down to even (the job's `onRounded`) is said, marked essential, and its words are held with the
//    running export and shown with its end. The author did not ask for the change, and edits said straight after it
//    would push a routine message out of the queue unheard (WCAG 4.1.3). It is said under a key of its own, so a
//    refusal takes back a notice still waiting: no video of that size was made. A copy another export's notice merged
//    into stays (announce.ts).
// 6. `cancel()` aborts the export running (and does nothing otherwise); its answer `cancelled` is said
//    ("Video export cancelled", v3's), and held. A job's failure stands though Cancel came after it (exportJob.ts,
//    point 7).
// 7. `done`: the bytes are handed to `download` once, with the file's type and v3's name
//    (`route-animation-<ISO time, : and . as ->`, its first 19 characters, then `.mp4` or `.webm`;
//    v3/src/services/VideoExporter.js:526); the end is said with the name, and held. A download that throws is a
//    refusal in words.
// 8. `failed`: a refusal in words, always with a way out (Nielsen 9): the job's own refusals (`ExportRefusal`: the
//    probe's `VIDEO_WORDS`, the job's `EXPORT_WORDS`) are shown as they are, each already saying what to do; any other
//    error is shown inside `EXPORTER_WORDS.failed`, which adds one. A refusal is said through the queue, its title
//    and its words (`EXPORTER_WORDS.refused`), and the page's notice of it is no live region (ExportVideo.tsx point 5).
//    As an alert it was heard at once, ahead of what still waited: an older "Video export cancelled", or this export's
//    own "Starting...", was then the last thing heard.
// 9. A frame's reports (a module that drew nothing) are gathered, each different line once, and handed to `report`
//    once the export ends, however it ends, as one error (the page's `reportError`, as the preview's are); the video
//    goes on meanwhile.
// 10. Only the export running may change the state: anything its job tells after it has ended is dropped. The state is
//    one frozen object until something changes; each listener is called in its own `try`, as the opener's are.
// 11. So the last thing heard of exports never contradicts what the exporter is doing (WCAG 4.1.3). Each start, second
//    press, cancel, end, refusal and stop (point 13) is told by the kit's `tell` (announce.ts, `createTeller`): polite
//    and essential, so edits said after it cannot push it out of the queue unheard, and after its own words still
//    waiting are taken back, so it is heard in the place it happened. Left to the queue it would merge into them,
//    ahead of what came between: "Starting..." last with nothing running, or "Video export cancelled" last with an
//    export running. News told again before it was heard is therefore heard once, the later telling, and what waits
//    stays short however fast the author presses. Once it is told, a message waits at most 2 s for the one showing and
//    2 s for each ahead of it: 14 s for one export's end with all it can have ahead (three edits, its start, its size
//    and a second press), and 2 s more for each older ending in other words still unheard, or for what Save or Export
//    HTML last said. That has no fixed bound, since each video finished has a name of its own: 30 finished a second
//    apart are all heard, in order, the last 33 s late. Finished 2 s apart or slower they do not add up, unless each
//    also has a size notice of its own: then they do until they are 4 s apart (64 s late after 30 at 2 s apart). The
//    same news again while its words still show (their 2 s) is said once. exporterHeard.test.ts walks every way from
//    each state to the next.
// 12. CORE-08 stage 4: an MP4 the browser cannot make at its size is refused in the probe's own words, or the job's
//    when only a WebM can be offered, and the refusal holds the job's `offers` (exportJob.ts, point 9): v3's dialog's
//    smaller MP4 and WebM (v3/src/controllers/UIController.js:719-757), here in the notice's place, since nothing of an
//    export is modal. They are said after the refusal's words, in the same message. `accept(offer)` is a start like any
//    other (points 1 to 11 and 13), in the offer's format and at its size; the project's size is not changed. One that
//    comes to nothing (refused, cancelled or not downloaded) gives back the format chosen before it, so that "Export
//    video" makes what the author last asked of it; one that is made leaves Format at its own, the format of the file
//    come.
// 13. A press at rest first asks the kit's `enterDraft`, as Save does (kit/draft.ts; dispatch.ts point 3): text typed
//    and corrected is entered, so the video has the value shown; while any field shows a text it refused, nothing
//    starts, `enterDraft` has put focus in that field, and `EXPORTER_WORDS.stopped` is said. The state does not change:
//    the field shows why, as at Save's stop. It comes before point 1's check, and is not asked while an export runs
//    (point 2: none could start whatever the field holds, and "Video not exported" would then be the last heard with
//    one running). The words are told under a key of their own, which the next press that is not stopped takes back:
//    "Correct the value" is not heard after the corrected value has been taken.
import type { VideoFormat } from '../../adapters/video/codecs';
import type { FrameReport } from '../../player/compose';
import { createTeller, type Announce } from '../kit/announce';
import { ExportRefusal, type ExportAnswer, type ExportRequest, type Offer } from './exportJob';

/** The formats' names as the author reads them: v3's FORMAT_LABELS. */
export const FORMAT_LABELS: Readonly<Record<VideoFormat, string>> = Object.freeze({ mp4: 'MP4', webm: 'WebM' });

/** v3's VIDEO_EXPORT.SPOKEN_PROGRESS: the percents at which an export's progress is said. */
const SPOKEN_PROGRESS = [25, 50, 75] as const;

/** What a refusal's title says, and the first words said of it. */
const REFUSED_TITLE = 'Video not exported';

/** An offer as the author reads it: "MP4 at 4000 by 2250". */
const offerLabel = ({ format, size }: Offer): string =>
  `${FORMAT_LABELS[format]} at ${String(size.width)} by ${String(size.height)}`;

/** Every word of Export video: the exporter's and its control's (ExportVideo.tsx). */
export const EXPORTER_WORDS = Object.freeze({
  /** The Format choice's legend. */
  format: 'Format',
  /** The button. */
  button: 'Export video',
  /** The button that stops an export running. */
  cancel: 'Cancel',
  /** The state's refusal when there is nothing to play (point 1). */
  nothingToPlay: 'There is nothing to export yet. Add at least two points to a route, or open a project, then export.',
  /** Said when a second export is asked for while one runs: v3's words (point 2). */
  alreadyRunning: 'A video export is already running.',
  /** Said, beside the field's own refusal, when a text it refused stopped an export: Save's words, of a video. */
  stopped: `${REFUSED_TITLE}. Correct the value in the field, then export again.`,
  /** Said as an export starts. */
  started: (label: string) => `Starting ${label} video export. Press Cancel to stop it.`,
  /** The progress bar's label, and the line said at 25, 50 and 75: v3's "Exporting MP4 25%". */
  progress: (label: string, percent: number) => `Exporting ${label} ${String(percent)}%`,
  /** Said and shown once the video is downloaded. */
  done: (name: string) => `Video export complete: ${name} downloaded.`,
  /** Said and shown on Cancel: v3's words. */
  cancelled: 'Video export cancelled',
  /** A refusal's title. */
  refusedTitle: REFUSED_TITLE,
  /** Said when an export is refused or fails: the refusal's title and its words, as the page shows them (point 8). */
  refused: (words: string) => `${REFUSED_TITLE}. ${words}`,
  /** The button that takes an offer (point 12). */
  accept: (offer: Offer) => `Export ${offerLabel(offer)}`,
  /** Said after a refusal's words when something is offered instead: what the buttons under it say. */
  offered: (offers: readonly Offer[]) => `You can export ${offers.map(offerLabel).join(', or ')} instead.`,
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
  /** `offers` only when there is something to offer (point 12). */
  | { readonly kind: 'refused'; readonly words: string; readonly offers?: readonly Offer[] };

/** What the page reads: the Format chosen and the status; the same frozen object until either changes. */
interface ExporterState {
  readonly format: VideoFormat;
  readonly status: ExportStatus;
}

/** Export video's rule (the claim's points 1 to 13). */
export interface Exporter {
  read(): ExporterState;
  /** Calls `listener` when the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
  /** Chooses the format the next export makes; ignored while one runs. */
  choose(format: VideoFormat): void;
  /** Starts one export, in `format` or the one chosen, unless a refused text stops it (points 1 to 3, 13). */
  start(format?: VideoFormat): Promise<void>;
  /** Starts one export of a video offered in place of one refused (point 12), as `start` does. */
  accept(offer: Offer): Promise<void>;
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
  /** The queue's withdrawal of what still waits under a key (points 4, 5 and 11); without it, nothing is withdrawn. */
  readonly withdraw?: (key: unknown) => void;
  /** Whether the scene has anything to play: the session's `canPlay`. */
  readonly canPlay: () => boolean;
  /**
   * The kit's `enterDraft`: enters what is typed; false, with focus put in the field, while one shows a refused text
   * (point 13).
   */
  readonly enterDraft: () => boolean;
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

/** An exported file's name, stamped with the time as v3's were (point 7); Export HTML's page is named by it too. */
export function stampedName(now: Date, extension: string): string {
  const stamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `route-animation-${stamp}.${extension}`;
}

/** The video's file name (point 7). */
export function fileName(now: Date, mimeType: string): string {
  return stampedName(now, mimeType.includes('mp4') ? 'mp4' : 'webm');
}

/** An error's own words, for the refusal's. */
export function whatOf(error: unknown): string {
  if (error instanceof Error && error.message.trim() !== '') return error.message;
  const said = String(error);
  return said.trim() === '' ? 'no reason was given' : said;
}

/** One line for a report, as the preview's (session.ts). */
const reportLine = ({ routeId, featureId, reason }: FrameReport): string =>
  `${featureId}${routeId === null ? '' : ` (route ${routeId})`}: ${reason}`;

/** The key every export's start is said under, whichever its format (point 3). */
const STARTED = Symbol('an export’s start');
/** The key a stop is said under, so the next press that is not stopped takes it back (point 13). */
const STOPPED = Symbol('an export stopped');

const IDLE: ExportStatus = Object.freeze({ kind: 'idle' });

/** Export video's rule over the job: one export at a time, its progress told, its ending held in words. */
export function createExporter({
  store, announce, withdraw, canPlay, enterDraft, run, download, now, report, format: first = 'mp4',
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

  // `tell` says what has happened to an export, in its place and never lost (point 11); its own words are its key.
  const { say, takeBack, tell } = createTeller(announce, withdraw);

  const refuse = (words: string, offers: readonly Offer[] = [], format = state.format): void => {
    const none = offers.length === 0;
    hold({ format, status: Object.freeze({ kind: 'refused', words, ...(none ? {} : { offers }) }) });
    tell(EXPORTER_WORDS.refused(none ? words : `${words} ${EXPORTER_WORDS.offered(offers)}`));
  };

  const begin = async (asked: VideoFormat, offer?: Offer): Promise<void> => {
    if (running !== null) {
      tell(EXPORTER_WORDS.alreadyRunning);
      return;
    }
    if (!enterDraft()) {
      tell(EXPORTER_WORDS.stopped, STOPPED);
      return;
    }
    takeBack(STOPPED);
    if (!canPlay()) {
      refuse(EXPORTER_WORDS.nothingToPlay);
      return;
    }
    const mine = { stop: new AbortController() };
    running = mine;
    // An offer that comes to nothing gives back the format the author had chosen (point 12).
    const refusedTo = offer === undefined ? asked : state.format;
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
    tell(EXPORTER_WORDS.started(label), STARTED);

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
        ...(offer === undefined ? {} : { offer }),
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
      hold({ format: refusedTo, status: Object.freeze({ kind: 'cancelled', words: EXPORTER_WORDS.cancelled }) });
      tell(EXPORTER_WORDS.cancelled);
      return;
    }
    if (answer.kind === 'failed') {
      const { error } = answer;
      takeBack(sizeKey);
      if (error instanceof ExportRefusal) refuse(error.message, error.offers, refusedTo);
      else refuse(EXPORTER_WORDS.failed(whatOf(error)), [], refusedTo);
      return;
    }
    const name = fileName(now(), answer.mimeType);
    try {
      download(answer.bytes, answer.mimeType, name);
    } catch (error) {
      takeBack(sizeKey);
      refuse(EXPORTER_WORDS.notDownloaded(whatOf(error)), [], refusedTo);
      return;
    }
    const words = EXPORTER_WORDS.done(name);
    hold({ status: Object.freeze({ kind: 'done', name, words, rounded: answer.rounded?.words ?? null }) });
    tell(words);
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
    start: (format: VideoFormat = state.format) => begin(format),
    accept: (offer: Offer) => begin(offer.format, offer),
    cancel: () => {
      running?.stop.abort();
    },
    dismiss: () => {
      if (running === null && state.status.kind !== 'idle') hold({ status: IDLE });
    },
  });
}
