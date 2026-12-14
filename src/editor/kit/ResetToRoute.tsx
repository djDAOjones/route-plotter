// CORE-12, stage 5a (CORE-12.A61, A62): "Reset to route", the button under a stop's control that empties the stop's own
// value on every selected stop, so each draws as the route again (`StopSetting.reset`, one undo step). Its caller draws
// it only while the stops hold their own value or a mix (`whose()` is `own` or `mixed`), so a new route's stops show
// none and spend none of M5's count. It is Carbon's ghost `Button` in its small size, at least 44 px each way
// (resetLook.css, WCAG 2.5.5). Its name is its visible words with the control's label after them, unseen ("Reset to
// route (Marker)"), so each Reset in a panel is told apart and the name still begins with the words seen (WCAG 2.5.3).
// A reset taken makes the button go, so focus held in it is handed to its control (`handFocusOn`, as A28 and A29), and
// "<Label> reset to route" is said through the panel's announcer (`FieldAnnouncer`), a routine confirmation. A reset
// refused is shown under the button and said once as essential, as every kit control's refusal is (`pickChoice`,
// `fieldRefusal`, CORE-12.A40 and A57); the button stays and keeps focus.
import { Button } from '@carbon/react';
import { useContext, useRef, useState } from 'react';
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
  return (
    <div className="rp-reset" ref={box}>
      <Button
        id={id}
        kind="ghost"
        size="sm"
        className="rp-reset__button"
        aria-describedby={problem === null ? undefined : problemId}
        onClick={() => {
          setProblem(pressReset(setting, labelText, problem, announce, box.current, controlId));
        }}>
        {RESET_TO_ROUTE}
        <span className="cds--visually-hidden"> ({labelText})</span>
      </Button>
      {problem === null ? null : (
        <p id={problemId} className="cds--form-requirement">
          {problem}
        </p>
      )}
    </div>
  );
}
