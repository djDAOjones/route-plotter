// CORE-05, stage 5: the one way the editor opens a dialog, over Carbon's `Modal`. It is always handed its opener (the
// element focus goes back to when it closes), its heading and its content, and whether it is open; it says when it
// asks to close. Carbon gives the rest, and it is leaned on as Carbon 1.118 has it:
// - focus moves in when it opens (Modal.js 262 to 275), to what carries `data-modal-primary-focus`: here the start of
//   its content, a wrapper focusable by script only (`tabIndex` -1), not Carbon's default, the close button. While the
//   content fits, from its start Tab goes on to its first control and Shift+Tab back to Close. When it does not fit
//   (Help with three tables at 1280 by 800), Carbon makes the content a scrollable `region`, named by the heading and
//   in the Tab order, which comes between: Shift+Tab from the start reaches that region first, and Close on a second
//   press (FINDING-123). A reader hears the dialog's name, then its content from the top;
// - Tab is kept inside by Carbon's wrap without sentinels (the `enable-focus-wrap-without-sentinels` flag, Modal.js
//   106 and 121), so no hidden "Focus sentinel" link joins the page's reading or Tab order;
// - Escape closes it (Modal.js 207 to 215, a keydown listener on `document` while it is open, which cancels the key),
//   one press wherever focus is inside it (D206, the owner's choice of 24 Nov). Carbon leaves one place out: with focus
//   on Close, that button's tooltip is open and its trigger's React `onKeyDown` stops Escape (Tooltip.js 72 to 77),
//   which stops the native event at React's root, so Modal's listener never hears it and the first Escape would only
//   hide the tooltip. So the dialog takes Escape first there, in the capture phase on Carbon's outer box (`TAKE_ESCAPE`,
//   with the rest of its props, Modal.js 477): only when the key's target is inside Close, so every other control in a
//   dialog keeps its own Escape (a kit slider's open drag, a field's typed text; keydown.ts's order). It cancels the key,
//   stops it there (so neither the tooltip nor Modal's listener hears it as well) and closes as Close's click does. With
//   the tooltip shown by hover and focus elsewhere, Modal's listener closes it as before;
// - focus goes back to the opener when it closes, and the kit does that itself. Carbon's own return
//   (`launcherButtonRef`) runs by a `setTimeout` only when a mounted modal turns from open to closed (Modal.js 239),
//   and on unmount only when presence is enabled (Modal.js 251), which this kit does not enable. Here a closed dialog
//   is unmounted (below), so Carbon's call does not run: the kit closes it synchronously (`flushSync`; the unmount
//   takes Carbon's blur trap, Modal.js 135, with it) and then focuses the opener at once, never leaving focus on a
//   control that has gone.
// - A press outside it closes it, but only one that began outside (CORE-11 stage 3). Text dragged out of a dialog and
//   let go beyond its edge ends in a click on the backdrop, the nearest box that holds both ends, and Carbon's Modal
//   reads only that click's target (Modal.js 127 to 130), so it closed and lost the selection. Its ComposedModal does
//   ask where the press began. So the dialog notes that, in the capture phase, and cancels such a click before Carbon's
//   own handler, which skips a cancelled one (Modal.js 480, events.js). A click that ends inside is never touched: its
//   link or button is its own. Each press is noted afresh: one let go outside the window leaves nothing to the next.
//   Only the primary button's press is noted, as only its click closes: another button pressed outside while text is
//   being dragged says nothing of where the drag began.
// - A press outside it leaves focus, and any selection, where they were in it (CORE-11 stage 3b; WCAG 2.4.3). Not every
//   such press closes it: a right or middle one does not, nor a left one let go beyond the browser window's edge. A
//   press on what cannot take focus gives it to the page's body, and Carbon brings focus back only from another element
//   (Modal.js 131 on), so Shift+Tab then reached a control behind the dialog, and Enter worked it. So the press on the
//   backdrop is refused its default, whichever button, also while text is being dragged. Only `mousedown` is refused:
//   the click still follows and closes as above, a touch's too, and the browser's menu comes by its own event. A press
//   inside keeps its default: a field takes focus, text is selected, a scrollbar is dragged.
// - It does not fade: Carbon's `.cds--modal` fades out over 240 ms with `visibility 0s linear 0.24s`, so for that time
//   after Escape it is still visible to a reader and to the accessibility run's dialog check. Its own transition is
//   switched off here (one rule, `NO_FADE`, on the element Carbon spreads the rest of its props onto, Modal.js 481), so
//   it shows and hides at once.
// - While its content itself has focus, as a scrollable region, the dialog's own box wears the ring (dialogLook.css,
//   CORE-11 stage 3b; WCAG 2.4.7): on the content, Carbon's other fade, the mask at the foot of what scrolls, took it.
// Closed, it draws nothing: Carbon would keep a closed modal mounted and hidden, and the accessibility run counts a
// control hidden so as one it cannot find again (its state-cue check). Should one be drawn closed, the shell's listener
// still counts it open only by Carbon's `is-visible` (keydown.ts, `isOpen`).
//
// No `<fieldset disabled>` inside a dialog, ever (UI-06.6). Carbon finds where Tab goes by two lists that need not
// agree: the wrap without sentinels uses the `tabbable` package, which leaves out a control inside a disabled
// fieldset, and the blur fallback Carbon's own `selectorTabbable` (internal/keyboard/navigation.js 29 to 34), which
// leaves out only a control that carries `disabled` itself; so the fallback could send focus to a control in such a
// fieldset that cannot take it. A control that is off carries `disabled` itself. Dialog.test.ts holds this for the kit's own
// drawing (a fixture's content); Help's content is held by Help.test.ts.
import { FeatureFlags, Modal } from '@carbon/react';
import { useRef } from 'react';
import { flushSync } from 'react-dom';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import './dialogLook.css';

export interface DialogProps {
  /** The element that opened it: focus goes back to it on close, however the dialog was opened. */
  readonly opener: RefObject<HTMLElement | null>;
  /** The short heading it shows and is named by. */
  readonly heading: string;
  readonly open: boolean;
  /** Asked to close: by Escape, its close button or a press that begins outside it. */
  readonly onClose: () => void;
  readonly children: ReactNode;
}

/** Carbon's fade switched off: shown and hidden at once (see the header). */
const NO_FADE: CSSProperties = { transition: 'none' };

/**
 * Escape with focus on Close, taken before Close's tooltip stops it (see the header): the key cancelled and stopped,
 * the dialog closed. Any other key, or Escape anywhere else in the dialog, goes on as before.
 */
export function takeEscape(
  event: {
    readonly key: string;
    /** The key's target, if an element (only its `closest` is read). */
    readonly target: { closest(selector: string): unknown } | null;
    readonly defaultPrevented: boolean;
    preventDefault(): void;
    stopPropagation(): void;
  },
  close: () => void,
): void {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  if (event.target === null || event.target.closest('.cds--modal-close') === null) return;
  event.preventDefault();
  event.stopPropagation();
  close();
}

/** Whether an event's target is in the dialog's own box, not on the backdrop round it (see the header). */
export function isInside(target: { closest(selector: string): unknown } | null): boolean {
  return target !== null && target.closest('.cds--modal-container') !== null;
}

/** Whether the press a click will end began inside, after this press: only the primary button's says so (header). */
export function notePress(
  beganInside: boolean,
  press: { readonly button: number; readonly target: { closest(selector: string): unknown } | null },
): boolean {
  return press.button === 0 ? isInside(press.target) : beganInside;
}

/**
 * A click that ends on the backdrop though its press began inside, cancelled so that Carbon does not close the dialog
 * for it (see the header). Any other click goes on as before.
 */
export function keepOpen(
  beganInside: boolean,
  click: { readonly target: { closest(selector: string): unknown } | null; preventDefault(): void },
): void {
  if (beganInside && !isInside(click.target)) click.preventDefault();
}

/**
 * A press on the backdrop, refused its default so that focus and any selection stay where they were in the dialog (see
 * the header): whichever button it is, as each would move them. A press inside goes on as before.
 */
export function holdFocus(
  press: { readonly target: { closest(selector: string): unknown } | null; preventDefault(): void },
): void {
  if (!isInside(press.target)) press.preventDefault();
}

/** A dialog with a heading, a close button and its content; no buttons of its own beyond closing. */
export function Dialog({ opener, heading, open, onClose, children }: DialogProps) {
  const beganInside = useRef(false);
  if (!open) return null;
  const close = () => {
    flushSync(onClose);
    opener.current?.focus();
  };
  return (
    <FeatureFlags enableFocusWrapWithoutSentinels>
      <Modal
        style={NO_FADE}
        open={open}
        passiveModal
        modalHeading={heading}
        launcherButtonRef={opener}
        onRequestClose={close}
        onMouseDownCapture={(event) => {
          const target = event.target instanceof Element ? event.target : null;
          beganInside.current = notePress(beganInside.current, { button: event.button, target });
          holdFocus({
            target,
            preventDefault: () => {
              event.preventDefault();
            },
          });
        }}
        onClick={(event) => {
          keepOpen(beganInside.current, {
            target: event.target instanceof Element ? event.target : null,
            preventDefault: () => {
              event.preventDefault();
            },
          });
          beganInside.current = false;
        }}
        onKeyDownCapture={(event) => {
          takeEscape(
            {
              key: event.key,
              target: event.target instanceof Element ? event.target : null,
              defaultPrevented: event.defaultPrevented,
              preventDefault: () => {
                event.preventDefault();
              },
              stopPropagation: () => {
                event.stopPropagation();
              },
            },
            close,
          );
        }}
      >
        <div tabIndex={-1} data-modal-primary-focus>
          {children}
        </div>
      </Modal>
    </FeatureFlags>
  );
}
