// CORE-13.8 (D308, the owner's answer of 17 Dec 2026, "Yes, add it that way (Recommended)"): the line's part of the
// stop panel, the keyboard's way to what a line's right-click menu hides. With exactly one stop chosen, a switch for
// each way out of it, "Line to Stop 3", over every line of that way up to the next stop: on while they show, "Mixed"
// while they differ (the kit's), a press setting them all as one undo step. It is handed the ways, read live, and
// never the store; with no stop or several chosen it draws nothing.
import { useCallback, useSyncExternalStore } from 'react';
import type { Setting } from '../../../editor/kit/controls';
import { SettingSwitch } from '../../../editor/kit/SettingSwitch';

/** Each switch's help: what turning it off stops and what keeps working. */
export const LINE_SHOWN_HELP = 'Off hides this stretch of line and the lead along it. The lead keeps its timing.';

/** One way out of the stop: its React key, its switch's id and name, and its lines' setting. */
export interface LineWay {
  readonly key: string;
  readonly id: string;
  readonly name: string;
  readonly setting: Setting<boolean>;
}

/** The stop's ways out, read and watched, never edited. */
interface Watched<T> {
  read(): T;
  subscribe(listener: () => void): () => void;
}

export interface LineStopSectionProps {
  /** The chosen stop's ways out; none unless exactly one stop is chosen. */
  readonly lines: Watched<readonly LineWay[]> | null;
}

/** The switches, read again as the ways change. */
function Ways({ lines }: { readonly lines: Watched<readonly LineWay[]> }) {
  const subscribe = useCallback((listener: () => void) => lines.subscribe(listener), [lines]);
  const read = useCallback(() => lines.read(), [lines]);
  const ways = useSyncExternalStore(subscribe, read, read);
  return ways.map((way) => (
    <SettingSwitch key={way.key} id={way.id} labelText={way.name} help={LINE_SHOWN_HELP} setting={way.setting} />
  ));
}

/** A switch for each way out of the chosen stop; nothing unless exactly one stop is chosen. */
export function LineStopSection({ lines }: LineStopSectionProps) {
  return lines === null ? null : <Ways lines={lines} />;
}
