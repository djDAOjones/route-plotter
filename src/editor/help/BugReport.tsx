// CORE-11 stage 3: "Report a bug", the dialog Help's button opens in Help's place: how a report is made, that it is
// public, the whole of the technical information in a box that can be read, selected and scrolled but not changed, and
// Copy and Download. What came of a press is one line under them, a status of the dialog's own: the page's one status
// region is behind the dialog, where a screen reader may not go. Every answer it can give is drawn unseen in its place
// from the start, so the longest one's room is kept at any width and font, and the links under it never move. The words
// and the rules are reportLogic.ts's.
import { Button, Link, TextArea } from '@carbon/react';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Dialog } from '../kit/Dialog';
import { answerLine, copyReport, downloadReport, REPORT_ANSWERS, REPORT_WORDS, type ReportParts } from './reportLogic';
import './helpLook.css';

/** How long the line stands empty between two answers. */
const EMPTY_MS = 100;

/** Whether the reader still waits where they asked: `asked` is the button last pressed, `focused` what has focus. */
export function isAwaited(asked: object | null, focused: object | null): boolean {
  return asked !== null && asked === focused;
}

/** The dialog's content, made anew at each opening, so its text is of that moment and nothing said before stays. */
function Content({ parts }: { readonly parts: ReportParts }) {
  const [text] = useState(parts.make);
  const [outcome, setOutcome] = useState('');
  const [answer] = useState(() => answerLine(setOutcome, (call) => {
    setTimeout(call, EMPTY_MS);
  }));
  const line = useRef<HTMLParagraphElement>(null);
  const asked = useRef<HTMLElement>(null);
  // In a short window the line is under the fold of the dialog's scrolled content: what came of a press is brought up,
  // but only for who still waits on its button. A late answer never scrolls a reader back from where they have gone.
  useLayoutEffect(() => {
    if (outcome !== '' && isAwaited(asked.current, document.activeElement)) {
      line.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [outcome]);
  return (
    <div className="help-section help-report">
      <p>{REPORT_WORDS.how}</p>
      <p>{REPORT_WORDS.warning}</p>
      <TextArea
        id="report-text"
        labelText={REPORT_WORDS.label}
        helperText={REPORT_WORDS.help}
        value={text}
        readOnly
        rows={6}
        spellCheck={false}
      />
      <div className="help-report__buttons">
        <Button
          id="report-copy"
          kind="primary"
          onClick={(event) => {
            asked.current = event.currentTarget;
            void answer(() => copyReport(parts, text));
          }}
        >
          {REPORT_WORDS.copy}
        </Button>
        <Button
          id="report-download"
          kind="secondary"
          onClick={(event) => {
            asked.current = event.currentTarget;
            void answer(() => downloadReport(parts, text));
          }}
        >
          {REPORT_WORDS.download}
        </Button>
      </div>
      <div className="help-report__outcome">
        {REPORT_ANSWERS.map((words) => (
          <p key={words} className="help-report__room" aria-hidden="true">{words}</p>
        ))}
        <p id="report-outcome" ref={line} role="status" aria-live="polite">{outcome}</p>
      </div>
      {REPORT_WORDS.links.map(({ words, address }) => (
        <Link key={address} className="help-link" href={address} target="_blank" rel="noopener noreferrer">
          {words}
        </Link>
      ))}
    </div>
  );
}

interface BugReportProps {
  /** The Help button: focus goes back to it when the report closes, since Help, which opened it, has gone. */
  readonly opener: RefObject<HTMLElement | null>;
  readonly open: boolean;
  readonly onClose: () => void;
  readonly parts: ReportParts;
}

/** The report: nothing is made, copied, downloaded or sent until the author asks. */
export function BugReport({ opener, open, onClose, parts }: BugReportProps) {
  return (
    <Dialog opener={opener} heading={REPORT_WORDS.heading} open={open} onClose={onClose}>
      <Content parts={parts} />
    </Dialog>
  );
}
