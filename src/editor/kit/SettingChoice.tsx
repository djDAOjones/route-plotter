// CORE-12, stage 2: a choice of one word for one setting, on Carbon's own `Select` (a native `<select>`, so its keys
// are the browser's own), thin over choices.ts. Carbon's large size is 48 px high, over the house's 44 px (UI-06 B-01).
// What it shows is the setting's word, read each time it draws; its help ("as route", or why it cannot change) is
// Carbon's helper text, which Carbon ties to the select by `aria-describedby`, so the name stays the visible label and
// never changes with the value or a reason (UI-06 B-06, J-21). A refused pick is shown as Carbon's error text.
import { Select, SelectItem } from '@carbon/react';
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { createChoice, heldOf, heldWords } from './choices';
import type { Setting } from './controls';

export interface SettingChoiceProps<C extends string> {
  readonly id: string;
  /** The visible label, the select's name. */
  readonly labelText: string;
  readonly setting: Setting<C>;
  /** Each word the setting takes and the words shown for it, in order. */
  readonly choices: readonly { readonly value: C; readonly text: string }[];
  /** The line under it, read with it: "as route", or why it cannot change. */
  readonly help?: string;
}

/** A choice of one word for `setting`. */
export function SettingChoice<C extends string>({ id, labelText, setting, choices, help }: SettingChoiceProps<C>) {
  const choice = useMemo(() => createChoice(setting, choices.map((each) => each.value)), [setting, choices]);
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useMemo(() => heldOf(setting), [setting]);
  const now = useSyncExternalStore(subscribe, read, read);
  const held = now.value;
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <Select
      id={id}
      labelText={labelText}
      size="lg"
      value={held ?? ''}
      helperText={help}
      invalid={problem !== null}
      invalidText={problem ?? undefined}
      onChange={(event) => {
        const result = choice.choose(event.target.value);
        setProblem(result.ok ? null : result.why);
      }}
    >
      {held === undefined ? <SelectItem value="" text={heldWords(now)} disabled /> : null}
      {choices.map((each) => (
        <SelectItem key={each.value} value={each.value} text={each.text} />
      ))}
    </Select>
  );
}
