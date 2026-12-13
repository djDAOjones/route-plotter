// CORE-12, stage 2: the kit's `Switch` (Carbon's `Toggle`, 44 px, its help tied by `aria-describedby`) for a setting
// that is on or off, thin over choices.ts: it shows the setting, read each time it draws, and a press is one step. With
// none to show it says so in place of "On"/"Off" ("Mixed" for stops that differ, a press then sets them all; "Not
// available", held, when there is nothing to change), never Off; a refused press shows the refusal's words.
// CORE-12, stage 4 (the owner's objection to CORE-12.A13, 10 Dec 2026, "Object: speak it (Recommended)"): and says them
// once in the shell's one status region, through the announcer the panel hands down to its number fields
// (`FieldAnnouncer`), as a field says its own (`pressSwitch`, choices.ts; CORE-12.A40, A41).
import { useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { createToggle, heldOf, heldWords, pressSwitch } from './choices';
import type { Setting } from './controls';
import { FieldAnnouncer } from './SettingField';
import { Switch } from './Switch';

export interface SettingSwitchProps {
  readonly id: string;
  readonly labelText: string;
  /** The sentence under it: what turning it off stops and what keeps working; "as route" for a stop. */
  readonly help: string;
  readonly setting: Setting<boolean>;
}

/** A switch for `setting`. */
export function SettingSwitch({ id, labelText, help, setting }: SettingSwitchProps) {
  const toggle = useMemo(() => createToggle(setting), [setting]);
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useMemo(() => heldOf(setting), [setting]);
  const held = useSyncExternalStore(subscribe, read, read);
  const on = held.value;
  const [problem, setProblem] = useState<string | null>(null);
  const announce = useContext(FieldAnnouncer);
  const state = on === undefined ? heldWords(held) : undefined;
  return (
    <Switch
      id={id}
      labelText={labelText}
      help={help}
      on={on === true}
      state={state}
      disabled={on === undefined && !held.mixed}
      problem={problem}
      onChange={(next) => setProblem(pressSwitch(toggle, next, problem, announce))}
    />
  );
}
