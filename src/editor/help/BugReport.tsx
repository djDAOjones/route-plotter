// CORE-11 stage 3: "Report a bug", the dialog Help's button opens in Help's place: how a report is made, that it is
// public, the whole of the technical information in a box that can be read, selected and scrolled but not changed, and
// Copy and Download. What came of a press is one line under them, a status of the dialog's own: the page's one status
// region is behind the dialog, where a screen reader may not go. Every answer it can give is drawn unseen in its place
// from the start, so the longest one's room is kept at any width and font, and the links under it never move. In a
// short window that line is scrolled to, but never so far that the button pressed goes out of sight, and not at all for
// a reader who has gone from that button, by focus or by scrolling. A control that a key gives focus to is brought
// into view, whole where it fits the room, here and in Help's About. The words and the rules are reportLogic.ts's.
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

/** How much of the foot of the dialog's content Carbon's fade, where it is drawn, leaves clear of all ink, in px. */
const FADED = 48;

/** A box that scrolls, as the page measures it: where its outside starts, its upper border, and what is inside both. */
interface Scroller {
  readonly top: number;
  readonly clientTop: number;
  readonly clientHeight: number;
}

/**
 * What a box that scrolls really shows: what lies inside its borders and, where Carbon's fade is drawn, above the part
 * that has no ink. By the box's outside, a button wholly under the border or the fade seemed in sight, and a late
 * answer pulled back a reader who saw nothing of it.
 */
export function whatShows({ top, clientTop, clientHeight }: Scroller, isFaded: boolean): Extent {
  const from = top + clientTop;
  return { top: from, bottom: from + clientHeight - (isFaded ? FADED : 0) };
}

/** The box that scrolls `control`, if any does: the dialog's content, or the dialog itself. */
function scrollerOf(control: HTMLElement): Element | undefined {
  const boxes = ['.cds--modal-content', '.cds--modal-container'].flatMap((box) => control.closest(box) ?? []);
  return whatScrolls(boxes, (box) => getComputedStyle(box).overflowY);
}

/**
 * Brings `line`, the answer, into view, then `button` back to the nearest edge if that took it out (2.4.7, 2.4.11):
 * where both do not fit, the button stays, and the answer is told by its status and is there to be scrolled to. Does
 * nothing for a button already out of sight. Its place is read before anything moves.
 */
function bringUp(line: HTMLElement, button: HTMLElement): void {
  const view = scrollerOf(button);
  if (view !== undefined) {
    const { clientTop, clientHeight } = view, { top } = view.getBoundingClientRect();
    const shown = whatShows({ top, clientTop, clientHeight }, getComputedStyle(view).maskImage !== 'none');
    if (!isInSight(button.getBoundingClientRect(), shown)) return;
  }
  line.scrollIntoView({ block: 'nearest' });
  button.scrollIntoView({ block: 'nearest' });
}

/** The room kept above and below a control with focus, in px, as in helpLook.css: its ring is drawn 5 px outside. */
const CLEAR = 8;

/**
 * Where a control `height` px high goes in a `room` of so many px: to the nearest edge, its ring clear of it; or, where
 * the control and that room at both its ends do not fit, to the middle, so that as much of it is seen as can be.
 */
export function placeIn(height: number, room: number): 'nearest' | 'center' {
  return height + 2 * CLEAR > room ? 'center' : 'nearest';
}

/**
 * Brings the control that a key gave focus to into view (2.4.12): whole, or as much of it as the room holds where it is
 * taller. The browser leaves one that is partly in view where it is, and cuts the end of one almost as high as the
 * room. A control that is pressed stays where it is, or it would go from under the pointer and its click be lost:
 * `:active` tells that, where `:focus-visible` does not, since a text box always matches it.
 */
function bringWhole({ target }: FocusEvent): void {
  if (!(target instanceof HTMLElement) || target.matches(':active')) return;
  const view = scrollerOf(target);
  if (view === undefined) return;
  target.scrollIntoView({ block: placeIn(target.getBoundingClientRect().height, view.clientHeight) });
}

/**
 * Keeps whole every control of `section` that a key gives focus to, for as long as the section is drawn: a `ref` of the
 * section, since it listens for what its controls do and is no control itself. Gives back what stops it.
 */
export function keepsWhole(
  section: Pick<HTMLElement, 'addEventListener' | 'removeEventListener'> | null,
): (() => void) | undefined {
  if (section === null) return undefined;
  section.addEventListener('focusin', bringWhole);
  return () => {
    section.removeEventListener('focusin', bringWhole);
  };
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
    <div className="help-section help-report" ref={keepsWhole}>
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
