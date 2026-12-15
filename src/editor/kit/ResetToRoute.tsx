// CORE-12, stage 5a (CORE-12.A61, A62): "Reset to route", the button under a stop's control that empties the stop's own
// value on every selected stop, so each draws as the route again (`StopSetting.reset`, one undo step). Its caller draws
// it only while the stops hold their own value or a mix (`whose()` is `own` or `mixed`), so a new route's stops show
// none and spend none of M5's count. It is Carbon's ghost `Button` in its small size, at least 44 px each way
// (resetLook.css, WCAG 2.5.5). Its name is its visible words with the control's label after them, unseen ("Reset to
// route (Marker)", its `aria-label`), so each Reset in a panel is told apart and the name still begins with the words
// seen (WCAG 2.5.3).
// A reset taken makes the button go, so focus held in it is handed to its control (`handFocusOn`, as A28 and A29), on
// the place in it that takes focus (`focusStopOf`: a colour's picked swatch, WALK-291 W-2), and "<Label> reset to
// route" is said through the panel's announcer (`FieldAnnouncer`), a routine confirmation. The button
// hands focus over the same way whenever it goes with focus in it, pressed or not (`handsBackAsItGoes`, as the Marker
// section's `HandsBack`): an Undo or Redo, or a change of the stops elsewhere, that leaves them as the route takes it
// away too (REVIEW-291, B1; CORE-12.A87). A reset
// refused is shown under the button and said once as essential, as every kit control's refusal is (`pickChoice`,
// `fieldRefusal`, CORE-12.A40 and A57); the button stays and keeps focus.
import { Button } from '@carbon/react';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import type { Announce } from './announce';
import { fieldRefusal, refusalOf } from './choices';
import type { Result } from './controls';
import { handFocusOn, type Around } from './handFocus';
import { FieldAnnouncer } from './SettingField';
import './resetLook.css';

/** The button's visible words (DESIGN-289, section 1). */
export const RESET_TO_ROUTE = 'Reset to route';

/** What a reset is handed: the stop setting's own `reset` (`StopSetting`, src/editor/shell/settings.ts). */
export interface Resettable {
  reset(): Result;
}

/**
 * The button's name: its visible words, then its control's label, unseen ("Reset to route (Marker)"), so each Reset in
 * a panel is told apart and the name begins with the words seen (WCAG 2.5.3). It is the button's `aria-label`, not a
 * visually hidden span: a span clipped to nothing holds text the page's reflow and spacing checks read as clipped
 * (WALK-291, W-3).
 */
export function resetName(labelText: string): string {
  return `${RESET_TO_ROUTE} (${labelText})`;
}

/** What is said once a reset is taken: the control's label and "reset to route", as "Marker reset to route". */
export function resetSaid(labelText: string): string {
  return `${labelText} ${RESET_TO_ROUTE.toLowerCase()}`;
}

/**
 * A press of Reset to route, with no page: resets `setting` (one step) and gives back the refusal's words to show
 * under the button, or null when taken. Taken with a change, "<Label> reset to route" is said through `announce`,
 * polite and routine, and focus held in `around` (the button's own box, about to go) is handed to the control `to`
 * (`handFocusOn`; `later` as it takes it). Refused, the words are said once, essential, unless they already show
 * (`shown`), and focus stays. No announcer, nothing is said.
 */
export function pressReset<N>(
  setting: Resettable,
  labelText: string,
  shown: string | null,
  announce: Announce | undefined,
  around: Around<N> | null,
  to: string,
  later?: (look: () => void) => void,
): string | null {
  const result = setting.reset();
  const why = refusalOf(result);
  if (why !== null) {
    if (why !== shown) fieldRefusal(announce)?.(why);
    return why;
  }
  if (result.ok && result.changed) {
    handFocusOn(around, to, later);
    announce?.(resetSaid(labelText), 'polite');
  }
  return null;
}

/** An element as `focusStopOf` reads it: whether it is a control that takes focus, and the controls inside it. */
export interface FocusStop<E> {
  matches(selectors: string): boolean;
  querySelector(selectors: string): E | null;
}

/** The controls that take focus themselves; a group of swatches is a fieldset, which takes none. */
const TAKES_FOCUS = 'input, select, textarea, button';

/**
 * Where focus goes in the control `control` as its Reset to route goes: the control itself when it takes focus (a
 * select, a number field), else the radio picked in it, else its Tab stop. A colour's id is its fieldset's, which
 * takes no focus: focus handed to it fell to the page's body (WALK-291, W-2), where now it lands on the picked swatch,
 * the route's colour the reset has just shown.
 */
export function focusStopOf<E extends FocusStop<E>>(control: E | null): E | null {
  if (control === null || control.matches(TAKES_FOCUS)) return control;
  return (
    control.querySelector('[role="radio"][aria-checked="true"]') ??
    control.querySelector(`[role="radio"][tabindex="0"], ${TAKES_FOCUS}`) ??
    control
  );
}

/** The button's box as the hand-over reads it (`Around`), the control's id read as the place focus goes in it. */
function resetAround(box: HTMLElement | null): Around<Node> | null {
  if (box === null) return null;
  const page = box.ownerDocument;
  return {
    ownerDocument: {
      get activeElement() {
        return page.activeElement;
      },
      get body() {
        return page.body;
      },
      getElementById: (id) => {
        const stop = focusStopOf<Element>(page.getElementById(id));
        return stop instanceof HTMLElement ? stop : null;
      },
    },
    contains: (node) => box.contains(node),
  };
}

/**
 * What the button does as it goes, pressed or not: the cleanup of its layout effect, which hands focus held in its box
 * `around` to the control `to` (`handFocusOn`, which looks once it has gone and moves only focus left on the page's
 * body). A press hands focus over itself (`pressReset`); an Undo or Redo with focus on the button, or a change of the
 * same stops through the canvas or a list, takes the button away unpressed, and focus fell to the page's body
 * (REVIEW-291, B1). It is harmless where nothing goes with focus: StrictMode's cleanup at mount, or a change of
 * selection, where the panel puts focus back itself first.
 */
export function handsBackAsItGoes<N>(
  around: Around<N> | null,
  to: string,
  later?: (look: () => void) => void,
): () => void {
  return () => {
    handFocusOn(around, to, later);
  };
}

/** What a panel hands Reset to route: the button's id, the control it resets, and that control's setting and label. */
export interface ResetToRouteProps {
  /** The button's id. */
  readonly id: string;
  /** The visible label of the control it resets, as "Marker": said after a reset, and part of the button's name. */
  readonly labelText: string;
  /** The stop setting it resets. */
  readonly setting: Resettable;
  /** The id of the control it resets, which takes focus as the button goes. */
  readonly controlId: string;
}

/** Reset to route under a stop's control; its caller draws it only while the stops hold their own value or a mix. */
export function ResetToRoute({ id, labelText, setting, controlId }: ResetToRouteProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const announce = useContext(FieldAnnouncer);
  const box = useRef<HTMLDivElement>(null);
  const problemId = `${id}-problem`;
  useLayoutEffect(() => handsBackAsItGoes(resetAround(box.current), controlId), [controlId]);
  return (
    <div className="rp-reset" ref={box}>
      <Button
        id={id}
        kind="ghost"
        size="sm"
        className="rp-reset__button"
        aria-label={resetName(labelText)}
        aria-describedby={problem === null ? undefined : problemId}
        onClick={() => {
          setProblem(pressReset(setting, labelText, problem, announce, resetAround(box.current), controlId));
        }}>
        {RESET_TO_ROUTE}
      </Button>
      {problem === null ? null : (
        <p id={problemId} className="cds--form-requirement">
          {problem}
        </p>
      )}
    </div>
  );
}
