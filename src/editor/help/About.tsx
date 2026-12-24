// CORE-11 stage 2: Help's last two sections, About and Privacy, after the switch for single-key shortcuts. They can be
// read with no project open, as Help can. Their words are words.ts's; the version is told by the page's one holder of
// it (siteRecord.ts), read as the page opens, so that a version published while the page is open is never taken for it.
// Each link stands on a line of its own, a full target, and says that it opens a new tab, so that no work is left.
import { Button, Link } from '@carbon/react';
import { useSyncExternalStore } from 'react';
import { REPORT_WORDS } from './reportLogic';
import { ABOUT_WORDS, PRIVACY_WORDS, versionWords } from './words';
import type { KeptVersion } from './version';
import './helpLook.css';

interface AboutProps {
  readonly version: KeptVersion;
  /** Asked to open the bug report (BugReport.tsx). */
  readonly onReport: () => void;
}

/** Which version is open, its licence, where it comes from, and the way to report a bug in it. */
export function About({ version, onReport }: AboutProps) {
  const open = useSyncExternalStore(version.subscribe, version.read, version.read);
  return (
    <section className="help-section" aria-labelledby="help-about">
      <h3 id="help-about">{ABOUT_WORDS.heading}</h3>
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

/** What leaves the browser, what a file holds, and what the browser keeps. */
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
