// CORE-11 stage 1: the diagnostics report, ported from v3's DiagnosticsService
// (v3/src/services/DiagnosticsService.js): the technical facts an author may choose to send with a bug report. It reads
// nothing itself, no page, storage, project or network: the caller hands in each fact, so Node proves what the report
// can and cannot hold.
//
// Its claim:
// 1. Only the fields listed in `TechnicalFacts` are read. Anything else handed in is never looked at, let alone kept.
// 2. No value is made into text to fit a field: a value of another kind reads as `unavailable`, null or false.
// 3. The browser's two free texts, its user agent and its platform, are left out whole (`[redacted]`) when they hold a
//    web address, a place on a disk or a file's name in a form `PRIVATE` knows, since a changed browser can put one
//    there. It is a net, not a proof. It lets through a name straight after a "/" ("photos/map.png"), since a browser's
//    own "Build/AP2A.240805.005.A1" is written so; and an address with no scheme whose host has no ending in letters
//    ("localhost:5173/plan", "192.168.0.1/plan") and a file's ending that begins with a digit ("clip.3gp"), since
//    Firefox writes "rv:133.0". So the author is shown the text before it goes anywhere (point 4).
// 4. There is one text for each report. What the author is shown, copies and downloads is to be that text: the caller
//    makes it once and keeps it (v3 gave the three from one frozen bundle; here the types alone say read-only).
//
// Where it differs from v3's: the version of its shape is 2; it names the commit the page was built from, since a page
// can be open whose version is not known (src/editor/help/version.ts); and in place of v3's MediaRecorder and
// captureStream, which v4 never uses, it says whether the browser has the two things autosave stands on, IndexedDB and
// Web Locks (src/adapters/storage/).

/** The version of the report's shape: v3's was 1. */
const REPORT_VERSION = 2;

/** The type a downloaded report is saved as. */
export const REPORT_TYPE = 'application/json;charset=utf-8';

/** What the report is made from, each handed in and none trusted: a browser may give anything. */
export interface TechnicalFacts {
  /** The version of the page that is open, when it is known. */
  readonly appVersion: unknown;
  /** The commit the page was built from, when it is known. */
  readonly builtFrom: unknown;
  readonly userAgent: unknown;
  readonly platform: unknown;
  readonly viewportWidth: unknown;
  readonly viewportHeight: unknown;
  readonly devicePixelRatio: unknown;
  readonly webCodecs: unknown;
  readonly indexedDb: unknown;
  readonly webLocks: unknown;
}

/** The report: this shape and no more. */
export interface Report {
  readonly schemaVersion: typeof REPORT_VERSION;
  readonly appVersion: string;
  readonly builtFrom: string;
  readonly generatedAt: string;
  readonly environment: {
    readonly userAgent: string;
    readonly platform: string;
    readonly viewport: { readonly width: number | null; readonly height: number | null };
    readonly devicePixelRatio: number | null;
  };
  readonly capabilities: { readonly webCodecs: boolean; readonly indexedDb: boolean; readonly webLocks: boolean };
}

const UNAVAILABLE = 'unavailable';
const REDACTED = '[redacted]';
const LONGEST_VERSION = 64;
const LONGEST_USER_AGENT = 512;
const LONGEST_PLATFORM = 128;

// v3's three, each begun and ended by the marks a text can put round a value too ("(", "[", ":", ";" and their like),
// where v3 asked for a space: "(/Users/ann/map.png)" passed v3's. Any folder counts, where v3 knew six.
const PRIVATE = [
  // A web address, or any other address with a scheme.
  /\b[a-z][a-z0-9+.-]*:\/\/\S+/i,
  // A place on a disk: any folder, a drive or a share.
  /(?:^|[\s("'=;,[<{:])(?:~?\/|[a-z]:[\\/]|\\\\)\S+/i,
  // A file's name, or a web address with no scheme, whose ending begins with a letter.
  /(?:^|[\s("'=;,[<{:])[^/\\\s]+\.[a-z][a-z0-9]{0,9}(?=$|[\s)"';,\]>}:?#/])/i,
];

/** The forms the publishing step gives a version (scripts/publish.mjs): `4.0.0-preview.67`, and `4.0.0` in time. */
const VERSION = /^\d+\.\d+\.\d+(?:-preview\.\d+)?$/;

function versionText(value: unknown): string {
  if (typeof value !== 'string') return UNAVAILABLE;
  const text = value.trim();
  return text.length <= LONGEST_VERSION && VERSION.test(text) ? text : UNAVAILABLE;
}

const commitText = (value: unknown): string =>
  typeof value === 'string' && /^[0-9a-f]{40}$/.test(value) ? value : UNAVAILABLE;

function browserText(value: unknown, longest: number): string {
  if (typeof value !== 'string') return UNAVAILABLE;
  const text = value.replace(/[\p{Cc}\s]+/gu, ' ').trim();
  if (text === '') return UNAVAILABLE;
  return PRIVATE.some((pattern) => pattern.test(text)) ? REDACTED : text.slice(0, longest);
}

const lengthOf = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.round(value) : null;

/** A pixel ratio to three places, judged once rounded: one too small or too large to be a number then is not known. */
function ratioOf(value: unknown): number | null {
  const ratio = typeof value === 'number' ? Math.round(value * 1000) / 1000 : 0;
  return Number.isFinite(ratio) && ratio > 0 ? ratio : null;
}

/** The report made from the facts at `now`; a date that is no date throws, rather than be written down. */
export function reportOf(facts: TechnicalFacts, now: Date): Report {
  return {
    schemaVersion: REPORT_VERSION,
    appVersion: versionText(facts.appVersion),
    builtFrom: commitText(facts.builtFrom),
    generatedAt: now.toISOString(),
    environment: {
      userAgent: browserText(facts.userAgent, LONGEST_USER_AGENT),
      platform: browserText(facts.platform, LONGEST_PLATFORM),
      viewport: { width: lengthOf(facts.viewportWidth), height: lengthOf(facts.viewportHeight) },
      devicePixelRatio: ratioOf(facts.devicePixelRatio),
    },
    capabilities: {
      webCodecs: facts.webCodecs === true,
      indexedDb: facts.indexedDb === true,
      webLocks: facts.webLocks === true,
    },
  };
}

/** The report's one text, made once by the caller for the preview, the copy and the download alike (point 4). */
export const reportText = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`;
