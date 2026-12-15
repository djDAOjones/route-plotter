// CORE-12, stage 2: a choice of one word for one setting, on Carbon's own `Select` (a native `<select>`, so its keys
// are the browser's own), thin over choices.ts. Carbon's large size is 48 px high, over the house's 44 px (UI-06 B-01).
// What it shows is the setting's word, read each time it draws; its help ("as route", or why it cannot change) is
// Carbon's helper text, which Carbon ties to the select by `aria-describedby`, so the name stays the visible label and
// never changes with the value or a reason (UI-06 B-06, J-21). A refused pick is shown as Carbon's error text.
// CORE-12, stage 4 (Codex round 3, WCAG 4.1.3; CORE-12.A54): its words are also said once through the panel's
// announcer (`pickChoice`, choices.ts), as a colour's are by `pickColour` and a switch's by `pressSwitch`
// (CORE-12.A40), focus left on the select.
// CORE-12, stage 5a: `asRoute` draws the word shown in the kit's faint style (`rp-as-route`, settingFieldLook.css), for
// a stop showing the route's value; the words "As route" in its line carry the meaning (WCAG 1.4.1).
import { Select, SelectItem } from '@carbon/react';
import { useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { createChoice, heldOf, heldWords, pickChoice, refusalShown, refusalUnder, type Refusal } from './choices';
import type { Setting } from './controls';
import { FieldAnnouncer } from './SettingField';
import './settingFieldLook.css';

export interface SettingChoiceProps<C extends string> {
  readonly id: string;
  /** The visible label, the select's name. */
  readonly labelText: string;
  readonly setting: Setting<C>;
  /** Each word the setting takes and the words shown for it, in order. */
  readonly choices: readonly { readonly value: C; readonly text: string }[];
  /** The line under it, read with it: "as route", or why it cannot change. */
  readonly help?: string;
  /** The word shown is the route's, not the stop's own (CORE-12 stage 5a): drawn in the kit's faint style. */
  readonly asRoute?: boolean;
}

/** A choice of one word for `setting`. */
export function SettingChoice<C extends string>({
  id,
  labelText,
  setting,
  choices,
  help,
  asRoute = false,
}: SettingChoiceProps<C>) {
  const choice = useMemo(() => createChoice(setting, choices.map((each) => each.value)), [setting, choices]);
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useMemo(() => heldOf(setting), [setting]);
  const now = useSyncExternalStore(subscribe, read, read);
  const held = now.value;
  // Codex round 2 of stage 5a (CORE-12.39): a refusal is shown only until a Reset to route works, as the number
  // field's is; the Reset may leave the word shown as it was, so its count is observed to draw again.
  const readResets = useCallback(() => setting.resets?.(), [setting]);
  const resets = useSyncExternalStore(subscribe, readResets, readResets);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const problem = refusalShown(refusal, resets);
  const announce = useContext(FieldAnnouncer);
  return (
    <Select
      id={id}
      className={asRoute ? 'rp-as-route' : undefined}
      labelText={labelText}
      size="lg"
      value={held ?? ''}
      helperText={help}
      invalid={problem !== null}
      invalidText={problem ?? undefined}
      onChange={(event) => {
        setRefusal(refusalUnder(pickChoice(choice, event.target.value, problem, announce), setting));
      }}
    >
      {held === undefined ? <SelectItem value="" text={heldWords(now)} disabled /> : null}
      {choices.map((each) => (
        <SelectItem key={each.value} value={each.value} text={each.text} />
      ))}
    </Select>
  );
}
