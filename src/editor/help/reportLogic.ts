// CORE-11 stage 3: the words and the small rules of "Report a bug", apart from how it is drawn (BugReport.tsx) and from
// the browser it reads (pageReport.ts), so Node proves them.
//
// Its claim:
// 1. This page does not send the report: opening it makes one text and shows it, and that is all. The help beside the
//    text names each fact it holds, and a copy or a download says that it does not send it.
// 2. That one text is what is shown, copied and downloaded (src/adapters/diagnostics/report.ts, point 4).
// 3. A copy that is refused, and a download the page cannot hand over, are said, with what to do instead; the text
//    stays on the page to be selected. A download handed over may still be cancelled or blocked, which no browser tells
//    the page, so its words say only that the browser was asked to save it, and what to do if no file comes.
// 4. Each press is answered anew: the line empties first, so the same words twice are two changes, and only the latest
//    press's answer is shown.
import { REPOSITORY } from './words';

/** The report's words, kept in one place so that the tests read the promises an author reads before sharing. */
export const REPORT_WORDS = Object.freeze({
  open: 'Report a bug',
  heading: 'Report a bug',
  how:
    'This page does not send your report. Copy or download the technical information below, open a report on GitHub, ' +
    'and add it there with what you did, what you expected and what happened instead. GitHub may ask you to sign in. ' +
    'Support is best effort, with no guaranteed response time.',
  warning:
    'Reports on GitHub Issues are public. Leave out confidential projects, personal details and passwords. If you ' +
    'have found a security problem, report it privately instead.',
  label: 'Technical information',
  help:
    'The report lists what your browser says about itself and your system, the window size, pixel ratio and browser ' +
    'features for video export and autosave. It gives the time, report format number and, when known, Route ' +
    'Plotter’s version and build. It takes nothing from your project. Read it through before you share it.',
  copy: 'Copy',
  copied: 'Copied. This does not send it.',
  notCopied: 'Could not copy. Select the text in the box and copy it, or choose Download.',
  download: 'Download',
  downloaded: (name: string) =>
    `Your browser was asked to save ${name}. If no file appears, choose Copy. This does not send it.`,
  notDownloaded:
    'Could not download the technical information. Choose Copy, or select the text in the box and copy it.',
  links: [
    { words: 'Report a bug on GitHub Issues (opens in a new tab)', address: `${REPOSITORY}/issues/new` },
    {
      words: 'Report a security problem privately on GitHub (opens in a new tab)',
      address: `${REPOSITORY}/security/advisories/new`,
    },
  ],
});

/** What the report needs of the browser, each asked only by the author's own press. */
export interface ReportParts {
  /** The report's one text, made as the report opens. */
  readonly make: () => string;
  readonly copy: (text: string) => Promise<void>;
  /** Hands the text to the browser as a file. */
  readonly download: (text: string, name: string) => void;
  readonly now: () => Date;
}

const two = (value: number) => String(value).padStart(2, '0');

/** A report's file name, in local time to the second, as a saved project's is (src/editor/shell/saveLogic.ts). */
export const reportName = (at: Date): string =>
  `route-plotter-diagnostics-${String(at.getFullYear())}-${two(at.getMonth() + 1)}-${two(at.getDate())}-` +
  `${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}.json`;

/** Every answer a press can have, so that the window keeps the longest one's room before any is said. */
export const REPORT_ANSWERS: readonly string[] = [
  REPORT_WORDS.copied,
  REPORT_WORDS.notCopied,
  REPORT_WORDS.downloaded(reportName(new Date(2000, 0, 1))),
  REPORT_WORDS.notDownloaded,
];

/** Copies the text, and gives the words for what came of it (point 3). */
export async function copyReport(parts: Pick<ReportParts, 'copy'>, text: string): Promise<string> {
  try {
    await parts.copy(text);
    return REPORT_WORDS.copied;
  } catch {
    return REPORT_WORDS.notCopied;
  }
}

/** Downloads the text, and gives the words for what came of it (point 3). */
export function downloadReport(parts: Pick<ReportParts, 'download' | 'now'>, text: string): string {
  try {
    const name = reportName(parts.now());
    parts.download(text, name);
    return REPORT_WORDS.downloaded(name);
  } catch {
    return REPORT_WORDS.notDownloaded;
  }
}

/**
 * One line that answers presses (point 4). `show` writes the line; `later` waits long enough for a screen reader to
 * have met it empty. The work itself starts at once, inside the press, since a browser allows a copy only there.
 */
export function answerLine(
  show: (words: string) => void,
  later: (call: () => void) => void,
): (work: () => string | Promise<string>) => Promise<void> {
  let latest = 0;
  return async (work) => {
    latest += 1;
    const mine = latest;
    show('');
    const words = await work();
    later(() => {
      if (mine === latest) show(words);
    });
  };
}
