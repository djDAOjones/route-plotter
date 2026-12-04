// CORE-12, stage 2: the kit's `Switch` (Carbon's `Toggle`, 44 px, its help tied by `aria-describedby`) for a setting
// that is on or off, thin over choices.ts: it shows the setting, read each time it draws, and a press is one step.
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { createToggle } from './choices';
import type { Setting } from './controls';
import { Switch } from './Switch';

export interface SettingSwitchProps {
  readonly id: string;
  readonly labelText: string;
  /** The sentence under it: what turning it off stops and what keeps working; "as route" for a stop. */
  readonly help: string;
  readonly setting: Setting<boolean>;
}

/** A switch for `setting`; off while there is none to show. */
export function SettingSwitch({ id, labelText, help, setting }: SettingSwitchProps) {
  const toggle = useMemo(() => createToggle(setting), [setting]);
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useCallback(() => setting.read(), [setting]);
  const on = useSyncExternalStore(subscribe, read, read) ?? false;
  return <Switch id={id} labelText={labelText} help={help} on={on} onChange={(next) => void toggle.set(next)} />;
}
