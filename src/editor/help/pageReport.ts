// CORE-11 stage 3: the browser's part of "Report a bug": the ten facts read from this browser, the clipboard and the
// download. A page file: it names the browser's globals, so no Node test imports it. Each fact is one the report's own
// list names (src/adapters/diagnostics/report.ts); nothing of the project, its files or the browser's storage is read.
import { REPORT_TYPE, reportOf, reportText } from '../../adapters/diagnostics/report';
import { download } from '../export/pageParts';
import type { ReportParts } from './reportLogic';
import { pageVersion } from './siteRecord';

/** The one place the report meets the browser, so that its rules and its window can be tested without one. */
export const pageReport: ReportParts = {
  make: () => {
    const { version, commit } = pageVersion().read();
    return reportText(
      reportOf(
        {
          appVersion: version,
          builtFrom: commit,
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio,
          webCodecs: 'VideoEncoder' in window,
          indexedDb: 'indexedDB' in window,
          webLocks: 'locks' in navigator,
        },
        new Date(),
      ),
    );
  },
  copy: (text) => navigator.clipboard.writeText(text),
  download: (text, name) => {
    download(new TextEncoder().encode(text), REPORT_TYPE, name);
  },
  now: () => new Date(),
};
