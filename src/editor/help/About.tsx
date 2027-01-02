// CORE-11 stage 2: Help's last two sections, About and Privacy, after the switch for single-key shortcuts. They can be
// read with no project open, as Help can. Their words are words.ts's; the version is told by the page's one holder of
// it (siteRecord.ts), read as the page opens, so that a version published while the page is open is never taken for it.
// If the answer comes while Help is open, the change is heard too (heard.ts), in an empty region that is there first.
// Each link stands on a line of its own, a full target, and says that it opens a new tab, so that no work is left. A
// link or the button that a key gives focus to is brought whole into view, as in the report (BugReport.tsx).
import { Button, Link } from '@carbon/react';
import { useCallback, useSyncExternalStore } from 'react';
import { keepsWhole } from './BugReport';
import { tellLateVersion } from './heard';
import { REPORT_WORDS } from './reportLogic';
import { ABOUT_WORDS, PRIVACY_WORDS, versionWords } from './words';
import type { KeptVersion } from './version';
import './helpLook.css';

interface AboutProps {
  readonly version: KeptVersion;
  /** Asked to open the report in Help's place: the page holds both, and one dialog is open at a time. */
  readonly onReport: () => void;
}

/**
 * Which version is open, its licence and where it comes from, so that an author can name what they are using, and the
 * way to report a bug in it.
 */
export function About({ version, onReport }: AboutProps) {
  const open = useSyncExternalStore(version.subscribe, version.read, version.read);
  const region = useCallback((element: HTMLDivElement | null) => {
    if (element === null) return undefined;
    return tellLateVersion(version, element, (callback, ms) => setTimeout(callback, ms));
  }, [version]);
  return (
    <section className="help-section" aria-labelledby="help-about" ref={keepsWhole}>
      <h3 id="help-about">{ABOUT_WORDS.heading}</h3>
      <div role="status" aria-live="polite" className="cds--visually-hidden" ref={region} />
      <p id="help-version">{versionWords(open)}</p>
      <p>{ABOUT_WORDS.licence}</p>
      {ABOUT_WORDS.links.map(({ words, address }) => (
        <Link key={address} className="help-link" href={address} target="_blank" rel="noopener noreferrer">
          {words}
        </Link>
      ))}
      <Button id="report-a-bug" kind="secondary" onClick={onReport}>
        {REPORT_WORDS.open}
      </Button>
    </section>
  );
}

/** What leaves the browser, what a file holds and what the browser keeps, so that an author can judge what to share. */
export function Privacy() {
  return (
    <section className="help-section" aria-labelledby="help-privacy">
      <h3 id="help-privacy">{PRIVACY_WORDS.heading}</h3>
      {PRIVACY_WORDS.paragraphs.map((words) => (
        <p key={words}>{words}</p>
      ))}
    </section>
  );
}
