// CORE-12, stage 2: a colour for one setting, offered as swatches, thin over choices.ts. Carbon has no colour picker or
// swatch control, so this one is the house's own on Carbon's tokens (the app-opinion digest: a custom control records
// why). It is a group of native radio buttons, one a swatch, so the browser gives it its keys (arrows move and pick,
// Tab leaves) and a screen reader reads each swatch's name and whether it is picked. Each swatch is a 44 px target
// (UI-06 B-01), its edge Carbon's `border-inverse` token, 3:1 or more on Carbon's surfaces so a white or yellow swatch
// keeps its edge (UI-06 B-13; measured in choices.test.ts). The group's name is its legend; "as route" or a reason is
// the line under it, tied by `aria-describedby` (UI-06 B-06, J-21). The colour held is said in words under the swatches
// (its swatch's name and hex, its hex alone when it is no swatch, "Mixed" for stops that differ), so a colour no swatch
// is, or a mix, which leaves every swatch unpicked, is never shown as nothing (the house’s UI standards, palette controls).
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import './swatchLook.css';
import { createColour, heldOf, refusalOf, type Swatch } from './choices';
import type { Setting } from './controls';

export interface SettingColourProps {
  readonly id: string;
  /** The visible legend, the group's name. */
  readonly labelText: string;
  readonly setting: Setting<string>;
  readonly swatches: readonly Swatch[];
  /** The line under it, read with it: "as route", or why it cannot change. */
  readonly help?: string;
}

/** A colour for `setting`, picked from `swatches`. */
export function SettingColour({ id, labelText, setting, swatches, help }: SettingColourProps) {
  const colour = useMemo(() => createColour(setting, swatches), [setting, swatches]);
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useMemo(() => heldOf(setting), [setting]);
  const held = useSyncExternalStore(subscribe, read, read);
  const [problem, setProblem] = useState<string | null>(null);
  const shown = colour.shown();
  const valueId = `${id}-value`;
  const helpId = `${id}-help`;
  const problemId = `${id}-problem`;
  const describedBy = [valueId, help === undefined ? null : helpId, problem === null ? null : problemId].filter((each) => each !== null);
  return (
    <fieldset
      id={id}
      className="cds--fieldset rp-swatches"
      disabled={held.value === undefined && !held.mixed}
      aria-describedby={describedBy.join(' ') || undefined}>
      <legend className="cds--label">{labelText}</legend>
      <div className="rp-swatches__row">
        {swatches.map((swatch) => (
          <label key={swatch.hex} className="rp-swatch" title={swatch.name}>
            <input
              type="radio"
              name={id}
              value={swatch.hex}
              aria-label={swatch.name}
              checked={shown?.swatch?.hex === swatch.hex}
              onChange={() => setProblem(refusalOf(colour.choose(swatch.hex)))}
            />
            <span className="rp-swatch__chip" style={{ backgroundColor: swatch.hex }} />
          </label>
        ))}
      </div>
      <p id={valueId} className="cds--form__helper-text">{colour.said()}</p>
      {help === undefined ? null : <p id={helpId} className="cds--form__helper-text">{help}</p>}
      {problem === null ? null : <p id={problemId} className="cds--form-requirement">{problem}</p>}
    </fieldset>
  );
}
