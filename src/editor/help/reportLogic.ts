// CORE-11 stage 3: the words and the small rules of "Report a bug", apart from how it is drawn (BugReport.tsx) and from
// the browser it reads (pageReport.ts), so Node proves them.
//
// Its claim:
// 1. Nothing leaves by itself: opening the report makes one text and shows it, and that is all.
// 2. That one text is what is shown, copied and downloaded (src/adapters/diagnostics/report.ts, point 4).
// 3. A copy or a download that fails is said, with what to do instead; the text stays on the page to be selected.
import { REPOSITORY } from './words';

/** The report's words. */
export const REPORT_WORDS = Object.freeze({
  open: 'Report a bug',
  heading: 'Report a bug',
  how:
    'Nothing is sent from here. Copy or download the technical information below, open a report on GitHub, and add ' +
    'it there with what you did, what you expected and what happened instead. GitHub asks you to sign in.',
  warning:
    'Reports on GitHub Issues are public. Leave out confidential projects, personal details and passwords. If you ' +
    'have found a security problem, report it privately instead.',
  label: 'Technical information',
  help:
    'About your browser and this version of Route Plotter. It holds nothing from your project, and leaves out any ' +
    'web address, file location or file name.',
  copy: 'Copy',
  copied: 'Copied. Nothing has been sent.',
  notCopied: 'Could not copy. Select the text in the box and copy it, or choose Download.',
  download: 'Download',
  downloaded: (name: string) => `Report downloaded: ${name}. Nothing has been sent.`,
  notDownloaded: 'Could not download the report. Choose Copy, or select the text in the box and copy it.',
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
