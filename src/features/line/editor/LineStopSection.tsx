// CORE-13.8 (D308, the owner's answer of 17 Dec 2026, "Yes, add it that way (Recommended)"): the line's part of the
// stop panel, the keyboard's way to what a line's right-click menu hides. With exactly one stop chosen, a switch for
// each way out of it, "Line to Stop 3", over every line of that way up to the next stop: on while they show, "Mixed"
// while they differ (the kit's), a press setting them all as one undo step. It is handed the ways, read live, and
// never the store; with no stop or several chosen it draws nothing. As a switch goes with focus in it (an Undo taking
// its way out away while the stop stays chosen: Codex round 1 of CORE-19), focus goes to the first switch left, else
// to `orElse`, the control before them (the stop's Pause).
import { useCallback, useSyncExternalStore } from 'react';
import type { LineWay, Watched } from '../../../editor/kit/controls';
import { HandsBack } from '../../../editor/kit/HandsBack';
import { SettingSwitch } from '../../../editor/kit/SettingSwitch';

/** Each switch's help: what turning it off stops and what keeps working. */
export const LINE_SHOWN_HELP = 'Off hides this stretch of line and the lead along it. The lead keeps its timing.';

export interface LineStopSectionProps {
  /** The chosen stop's ways out; none unless exactly one stop is chosen. */
  readonly lines: Watched<readonly LineWay[]> | null;
  /** The id of the control focus goes to as the last switch goes with focus in it. */
  readonly orElse: string;
}

/** The first switch's id, where focus goes as another goes with it: the stop panel's fitting numbers them from 1. */
const FIRST_SWITCH = 'stop-line-1';

/** The switches, read again as the ways change. */
function Ways({ lines, orElse }: { readonly lines: Watched<readonly LineWay[]>; readonly orElse: string }) {
  const subscribe = useCallback((listener: () => void) => lines.subscribe(listener), [lines]);
  const read = useCallback(() => lines.read(), [lines]);
  const ways = useSyncExternalStore(subscribe, read, read);
  return ways.map((way) => (
    <HandsBack key={way.key} to={FIRST_SWITCH} orElse={orElse}>
      <SettingSwitch id={way.id} labelText={way.name} help={LINE_SHOWN_HELP} setting={way.setting} />
    </HandsBack>
  ));
}

/** A switch for each way out of the chosen stop; nothing unless exactly one stop is chosen. */
export function LineStopSection({ lines, orElse }: LineStopSectionProps) {
  return lines === null ? null : <Ways lines={lines} orElse={orElse} />;
}
