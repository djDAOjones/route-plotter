// CORE-11 stage 3: "Report a bug", the dialog Help's button opens in Help's place: how a report is made, that it is
// public, the whole of the technical information in a box that can be read, selected and scrolled but not changed, and
// Copy and Download. What came of a press is one line under them, a status of the dialog's own: the page's one status
// region is behind the dialog, where a screen reader may not go. Every answer it can give is drawn unseen in its place
// from the start, so the longest one's room is kept at any width and font, and the links under it never move. In a
// short window that line is scrolled to, but never so far that the button pressed goes out of sight, and not at all for
// a reader who has gone from that button, by focus or by scrolling. The words and the rules are reportLogic.ts's.
import { Button, Link, TextArea } from '@carbon/react';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Dialog } from '../kit/Dialog';
import { answerLine, copyReport, downloadReport, REPORT_ANSWERS, REPORT_WORDS, type ReportParts } from './reportLogic';
import './helpLook.css';

/** Whether the reader still waits where they asked: `asked` is the button last pressed, `focused` what has focus. */
export function isAwaited(asked: object | null, focused: object | null): boolean {
  return asked !== null && asked === focused;
}

/**
 * The first of `boxes`, from the button outwards, that scrolls what it holds, by its `overflow-y`: the dialog's
 * content, or the dialog itself where it scrolls as one in a short window (helpLook.css). There the content is as high
 * as all it holds, so a button in it would always seem in sight, and a late answer would pull the reader back.
 */
export function whatScrolls<B>(boxes: readonly B[], overflowOf: (box: B) => string): B | undefined {
  return boxes.find((box) => overflowOf(box) !== 'visible');
}

/** Where something starts and ends down the window, as `getBoundingClientRect` tells it. */
interface Extent {
  readonly top: number;
  readonly bottom: number;
}

/**
 * Whether any of `button` is within `view`, the scrolled box it is in: with none of it there, the reader has
 * scrolled away. Part of it is enough, since a button half under the edge can still be pressed, and wants its answer.
 */
export function isInSight(button: Extent, view: Extent): boolean {
  return button.bottom > view.top && button.top < view.bottom;
}

/**
 * Brings `line`, the answer, into view, then `button` back to the nearest edge if that took it out (2.4.7, 2.4.11):
 * where both do not fit, the button stays, and the answer is told by its status and is there to be scrolled to. Does
 * nothing for a button already out of sight. Its place is read before anything moves.
 */
function bringUp(line: HTMLElement, button: HTMLElement): void {
  const boxes = ['.cds--modal-content', '.cds--modal-container'].flatMap((box) => button.closest(box) ?? []);
  const view = whatScrolls(boxes, (box) => getComputedStyle(box).overflowY);
  if (view !== undefined && !isInSight(button.getBoundingClientRect(), view.getBoundingClientRect())) return;
  line.scrollIntoView({ block: 'nearest' });
  button.scrollIntoView({ block: 'nearest' });
}

/** The dialog's content, made anew at each opening, so its text is of that moment and nothing said before stays. */
function Content({ parts }: { readonly parts: ReportParts }) {
  const [text] = useState(parts.make);
  const [outcome, setOutcome] = useState('');
  const [answer] = useState(() => answerLine(setOutcome, (call, ms) => {
    setTimeout(call, ms);
  }));
  const line = useRef<HTMLParagraphElement>(null);
  const asked = useRef<HTMLElement>(null);
  // In a short window the line is under the fold of the dialog's scrolled content: what came of a press is brought up,
  // as far as leaves its button in sight, and only for who still waits there: focus on the button, and the button in
  // sight. A late answer never scrolls a reader back from where they have gone, by keyboard or by wheel.
  useLayoutEffect(() => {
    const button = asked.current;
    if (outcome === '' || button === null || line.current === null) return;
    if (isAwaited(button, document.activeElement)) bringUp(line.current, button);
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
