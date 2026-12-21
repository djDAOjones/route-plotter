// Codex round 1 of CORE-19: the stop panel's hand-back of focus as a control goes, moved here from the Marker section
// so the line's switches hand focus back the same way without reaching another feature (the boundaries' rule 4). The
// hand-over itself, and when it acts, is handFocus.ts's.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { handFocusOn } from './handFocus';

/**
 * Controls shown only while another allows it, or while what they set is there; as they go, focus held in them is
 * handed to the control `to`, or, when that has gone with them, to `orElse` (Marker angle goes with Marker turns as
 * the marker stops being a picture; the last "Line to …" switch goes as an Undo takes its way out away).
 */
export function HandsBack({
  to,
  orElse,
  children,
}: {
  readonly to: string;
  readonly orElse?: string;
  readonly children: ReactNode;
}) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      handFocusOn(held, to);
      // Looked at after `to`'s look, and only if focus is still on the page's body, so `to` found is never overridden.
      if (orElse !== undefined) handFocusOn(held, orElse);
    };
  }, [to, orElse]);
  return (
    <div ref={around} className="stop-panel__control">
      {children}
    </div>
  );
}
