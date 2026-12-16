// CORE-12, stage 2: a colour for one setting, offered as swatches, thin over choices.ts. Carbon has no colour picker or
// swatch control, so this one is the house's own on Carbon's tokens (the app-opinion digest: a custom control records
// why). Each swatch is a 44 px target (UI-06 B-01), its edge Carbon's `border-inverse` token, 3:1 or more on Carbon's
// surfaces so a white or yellow swatch keeps its edge (UI-06 B-13; measured in choices.test.ts). The group's name is
// its legend; "as route" or a reason is the line under it, tied by `aria-describedby` (UI-06 B-06, J-21). The colour
// held is said in words under the swatches (its swatch's name and hex, its hex alone when it is no swatch, "Mixed" for
// stops that differ), so a colour no swatch is, or a mix, which leaves every swatch unpicked, is never shown as nothing
// (the house’s UI standards, palette controls).
// PROBE-282 (WCAG 2.1.1): the swatches are ARIA radios in a radio group, WAI-ARIA's radio group pattern with a roving
// tabindex, not native radios. Native radios sharing a name are one Tab stop, so a check that counts every enabled
// input as a stop of its own found each unpicked swatch unreached; an ARIA radio out of the Tab order is not counted.
// The fieldset and its legend stay, the legend naming the radio group (the swatches' row, `aria-labelledby`), which the
// words under it describe; the fieldset itself is no role of its own, so the page holds one group, not a group in a
// group (the lint's strict set will not let a fieldset be a radio group). The keys are the native ones (choices.ts,
// `radioKey`): the arrows move to the next or the one before, round at the ends, and pick what they reach; Space picks
// the one focused; Home and End go to the first and the last; Tab enters on the picked radio, else the first
// (`radioTabStop`), and leaves the group. A click picks and focuses. A screen reader reads the group by its legend,
// each swatch's name and whether it is picked. With nothing held (a setting since removed) every radio is marked
// disabled, out of the Tab order and deaf to keys and the pointer, as a disabled fieldset's native radios were; the
// fieldset keeps `disabled` so its look is as it was. Each swatch sits in a cell (`rp-swatch`) its radio fills, so the
// box pressed and the box focused are one; the page's checks name swatches by it.
// CORE-12, stage 4: given `follow`, the group's first radio follows another colour (D296, the owner's criterion 4: the
// head's colour "offers 'Line's colour', worded as such"). Its name is its visible text, beside a chip filled with the
// colour it follows now, so the words said and the words seen are one (WCAG 2.5.3); it is checked while FOLLOW is held,
// and it is a 44 px target with the swatches' picked and focus rings, as each swatch is.
// CORE-12, stage 4 (Codex round 2, WCAG 4.1.3; the owner's "Speak it now, lane chat (Recommended)"; CORE-12.A48): a
// refused pick's words, shown under the swatches, are also said once through the panel's announcer
// (`pickColour`, choices.ts), as a switch's are by `pressSwitch` (CORE-12.A40), focus left on the radio.
// CORE-12, stage 5a: `asRoute` draws the value line in the kit's faint style (`rp-as-route`, settingFieldLook.css), for
// a stop showing the route's colour, and the line then says `help`, the words "As route: <colour>", which carry the
// meaning (WCAG 1.4.1), in place of the colour's own words: one line (WALK-291, W-4).
import { useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import './swatchLook.css';
import {
  createColour,
  FOLLOW,
  heldOf,
  pickColour,
  radioKey,
  radioTabStop,
  refusalShown,
  refusalUnder,
  type Follow,
  type Refusal,
  type Swatch,
} from './choices';
import type { Setting } from './controls';
import { FieldAnnouncer } from './SettingField';
import './settingFieldLook.css';

export interface SettingColourProps {
  readonly id: string;
  /** The visible legend, the group's name. */
  readonly labelText: string;
  readonly setting: Setting<string>;
  readonly swatches: readonly Swatch[];
  /** The line under it, read with it: "as route", or why it cannot change. */
  readonly help?: string;
  /**
   * The option first in the group that follows another colour, such as the line's: its visible name and the colour it
   * fills its chip with.
   */
  readonly follow?: Follow;
  /** The colour shown is the route's, not the stop's own (CORE-12 stage 5a): its value line in the faint style. */
  readonly asRoute?: boolean;
}

/**
 * One radio of the group: what picking it chooses, its name, its chip's colour, and whether it is the follow
 * option.
 */
interface Option {
  readonly value: string;
  readonly name: string;
  readonly hex: string | undefined;
  readonly follows: boolean;
}

/** A colour for `setting`, picked from `swatches`, or following another colour first when `follow` is given. */
export function SettingColour({ id, labelText, setting, swatches, help, follow, asRoute = false }: SettingColourProps) {
  const colour = useMemo(() => createColour(setting, swatches, follow), [setting, swatches, follow]);
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useMemo(() => heldOf(setting), [setting]);
  const held = useSyncExternalStore(subscribe, read, read);
  // Codex round 2 of stage 5a (CORE-12.39): a refusal is shown only until a Reset to route works, as the number
  // field's is; the Reset may leave the colour shown as it was, so its count is observed to draw again.
  const readResets = useCallback(() => setting.resets?.(), [setting]);
  const resets = useSyncExternalStore(subscribe, readResets, readResets);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const problem = refusalShown(refusal, resets);
  const announce = useContext(FieldAnnouncer);
  const radios = useRef<(HTMLElement | null)[]>([]);
  const shown = colour.shown();
  const disabled = held.value === undefined && !held.mixed;
  const options: readonly Option[] = [
    ...(follow === undefined ? [] : [{ value: FOLLOW, name: follow.name, hex: follow.hex, follows: true }]),
    ...swatches.map((swatch) => ({ value: swatch.hex, name: swatch.name, hex: swatch.hex, follows: false })),
  ];
  const picked = options.findIndex(
    (option) => (option.follows ? held.value === FOLLOW : shown?.swatch?.hex === option.value),
  );
  const stop = radioTabStop(picked);
  const valueId = `${id}-value`;
  const helpId = `${id}-help`;
  const problemId = `${id}-problem`;
  const legendId = `${id}-legend`;
  // A stop showing the route's colour says so in its value line alone ("As route: Vermillion #D55E00", `help`), one
  // paragraph, not the colour's words with the help as a second under it (WALK-291, W-4: two paragraphs with no space
  // between them, under WCAG 1.4.8's spacing; DESIGN-289 put the words in the value line).
  const helpLine = asRoute ? undefined : help;
  const describedBy = [valueId, helpLine === undefined ? null : helpId, problem === null ? null : problemId].filter(
    (each) => each !== null,
  );
  // As a native radio: picking the one picked does nothing, so a refusal's words stay until another is picked.
  const pick = (at: number): void => {
    const option = options[at];
    if (disabled || option === undefined || at === picked) return;
    setRefusal(refusalUnder(pickColour(colour, option.value, problem, announce), setting));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>, at: number): void => {
    const act = radioKey(event, at, options.length, disabled);
    if (act === null) return;
    // Taken, so Space and the arrows do not scroll the page and the editor's own keys (keydown.ts) leave them alone
    // (`defaultPrevented`).
    event.preventDefault();
    if (act.focus !== null) radios.current[act.focus]?.focus();
    pick(act.pick);
  };
  return (
    <fieldset id={id} className="cds--fieldset rp-swatches" role="none" disabled={disabled}>
      <legend id={legendId} className="cds--label">{labelText}</legend>
      <div
        className="rp-swatches__row"
        role="radiogroup"
        aria-labelledby={legendId}
        aria-describedby={describedBy.join(' ') || undefined}>
        {options.map((option, at) => (
          <span
            key={option.value}
            className={option.follows ? 'rp-swatch rp-swatch--follow' : 'rp-swatch'}
            title={option.follows ? undefined : option.name}>
            <span
              ref={(element) => {
                radios.current[at] = element;
              }}
              role="radio"
              className="rp-swatch__radio"
              aria-checked={at === picked}
              aria-label={option.follows ? undefined : option.name}
              aria-disabled={disabled ? true : undefined}
              tabIndex={!disabled && at === stop ? 0 : -1}
              onKeyDown={(event) => onKeyDown(event, at)}
              onMouseDown={(event) => {
                // A disabled radio takes no focus from the pointer, as a disabled native radio takes none.
                if (disabled) event.preventDefault();
              }}
              onClick={() => {
                if (disabled) return;
                radios.current[at]?.focus();
                pick(at);
              }}>
              <span
                className="rp-swatch__chip"
                style={option.hex === undefined ? undefined : { backgroundColor: option.hex }}
              />
              {option.follows ? <span className="rp-swatch__text">{option.name}</span> : null}
            </span>
          </span>
        ))}
      </div>
      <p id={valueId} className={asRoute ? 'cds--form__helper-text rp-as-route' : 'cds--form__helper-text'}>
        {asRoute && help !== undefined ? help : colour.said()}
      </p>
      {helpLine === undefined ? null : <p id={helpId} className="cds--form__helper-text">{helpLine}</p>}
      {problem === null ? null : <p id={problemId} className="cds--form-requirement">{problem}</p>}
    </fieldset>
  );
}
