// CORE-09 stage 3: autosave's problem drawn, from autosave's state (autosave.ts) and from nothing else; App.tsx mounts
// it in the frame's notice place, after Open's notice (sub-chat 275). It is said by `sayAutosaveProblems`
// (noticeLogic.ts), through the queue; this draws only.
//
// Its claim (what the markup and the logic's tests show; what contrast, forced colours and its size really are is the
// page's to prove once it is mounted, and is not claimed here):
// 1. With no problem it draws nothing at all: no element, no live region left behind.
// 2. With one it draws Carbon's `InlineNotification`, kind "error", as Open's refusal is (Open.tsx point 5): changes
//    the user made are at risk, not a passing note. Its title says what happened, "Changes not kept in the browser";
//    its text is the problem's own words exactly as autosave holds them. `failed(...)` says what next; `notKept(...)`
//    does not, and stands for the page's life: v4 has no Save to file yet, the next step it should name once it exists
//    (noticeLogic.ts point 4). Its icon is named "Error" (ours, as Open's), said before the title. All its words are
//    `NOTICE_WORDS` (noticeLogic.ts).
// 3. It offers no close button (`hideCloseButton`). The problem stands until autosave clears it (a write that lands),
//    and closing it would hide that the changes are still not kept, with nothing to bring it back; so there is no
//    target of its own to size, and nothing in it takes focus.
// 4. It is no live region. Carbon's `InlineNotification` puts `role` on its box, "status" by default, and its types
//    allow only "alert", "log" and "status", all three live regions: drawn as any of them it would be spoken a second
//    time beside the queue's announcement (noticeLogic.ts), which is the one way it is said (Open uses "alert" because
//    Open's refusal does not go through the queue). Carbon defaults `role` only when it is undefined and React writes
//    no attribute for null, so null is handed in, spread (its types refuse null, and no cast is used): the box is a
//    plain `div`, read in place; the queue's announcement is what meets 4.1.3 (status messages). The test that it
//    carries no live role and no `aria-live` turns red if a later Carbon writes one. Carbon's `Callout` has no role but
//    no "error" kind either (it maps error to "warning"), so it was not used.
// 5. Not `lowContrast`, as Open's is not: on the white theme the box is Carbon's background-inverse #393939 under
//    text-inverse #ffffff, 1.05 / 0.0909 = 11.6:1 by WCAG's luminance, past the 7:1 of 1.4.6. Worked, not measured:
//    the page's accessibility run measures the title and text on that background, and the red icon and left edge
//    against it (non-text, 3:1).
// 6. Forced colours: Carbon draws an outline round the box (its high-contrast-mode 'outline') and the system colours
//    replace the inverse background and white text. Carbon pairs them badly: its box SelectedItem, its words and left
//    edge the browser's CanvasText, its icon left red, so in a dark scheme the words were 1.49:1 (CORE-09 stage 3:
//    measured, sub-chat 275 group 4 round 2). Its own look (noticeLook.css, `.recovery-notice`) draws the box in
//    Canvas and its words, left edge and icon in CanvasText, a pair in every scheme; the page measures it in a light
//    and a dark one (`noticeInk`). The title says "not kept" in words, so the icon carries nothing the words do not.
// 7. Drawn from autosave's state by `useSyncExternalStore`, with the same `read` for the server's render, so Node draws
//    it, as Open's notice and the offer are. The problem's words are drawn as text, never as markup.
import { InlineNotification } from '@carbon/react';
import { useSyncExternalStore } from 'react';
import type { Autosave } from './autosave';
import { NOTICE_WORDS } from './noticeLogic';
// CORE-09 stage 3: the notice's own look with colours forced (point 6).
import './noticeLook.css';

/**
 * No role at all (point 4): Carbon's default, "status", applies only to undefined, and React writes no null. Spread,
 * as an attribute its types do not name, since they allow only the three live roles.
 */
const NO_ROLE: { readonly [attribute: string]: null } = { role: null };

/** What the page hands the notice: only the autosave whose problem it draws, so it can draw nothing else. */
export interface AutosaveNoticeProps {
  /** The page's one autosave, started by the session. */
  readonly autosave: Pick<Autosave, 'read' | 'subscribe'>;
}

/**
 * Why the browser is not keeping this tab's changes, shown while it stands and gone once a write lands, so a user who
 * missed the announcement can still read it; never a live region, as the queue says it.
 */
export function AutosaveNotice({ autosave }: AutosaveNoticeProps) {
  const { problem } = useSyncExternalStore(autosave.subscribe, autosave.read, autosave.read);
  if (problem === null) return null;
  return (
    <InlineNotification
      {...NO_ROLE}
      kind="error"
      className="recovery-notice"
      hideCloseButton
      title={NOTICE_WORDS.title}
      subtitle={problem}
      statusIconDescription={NOTICE_WORDS.error}
    />
  );
}
