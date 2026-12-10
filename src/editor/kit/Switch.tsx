// CORE-05, stage 5: a switch for a setting that is on or off, over Carbon's `Toggle` (1.118): a `<button
// role="switch">` with `aria-checked`, named by its visible label, its "On" or "Off" beside it shown and hidden from a
// screen reader. Two things are added:
// - The target. Carbon draws the button visually hidden (one pixel; `_toggle.scss` 43) and lets its label take the
//   press, so the switch's own box is far under the house's 44 CSS px. Here the button is laid, transparent, over the
//   whole switch (label, track and "On"/"Off"), at least 44 px high: the box a pointer presses and the box that has
//   focus are one, and Carbon's focus ring on the track still shows, since it follows the button's focus.
// - Its help: the sentence under it, tied to the button by `aria-describedby`, so it is read with the switch, its lines
//   kept short enough to read (WCAG's 1.4.8 asks for 80 characters at most: `HELP_LINE`).
// It holds no value of its own: it shows `on` and says when it is pressed (`onChange`). With no one state to show (stops
// that differ, CORE-12), `state` stands in its "On"/"Off" and is read with it, and `disabled` holds it while there is
// nothing to change; a refusal's words (`problem`) show under it and are read with it.
// CORE-12, stage 3 (FINDING-266, option A; an assumption that stands unless the owner objects): the "On"/"Off" words
// are drawn by the kit, beside the track as before and hidden from a screen reader as before, but outside the
// `<label>`: they show a state and are no part of the label, so the label a sighted user reads ("Show image") is the
// switch's name (WCAG 2.5.3), where Carbon's own words inside the label made it read "Show image On". Carbon's are
// passed as empty. And the ring of keyboard focus is drawn round the whole switch, the box that has focus (2.4.13),
// with Carbon's on the track kept (switchLook.css).
// CORE-12, stage 3 (FINDING-271, option A; the owner's "Show the words (Recommended)"): the refusal's words under it
// are shown, in Carbon's red 70 (switchLook.css): Carbon hides a `.cds--form-requirement` unless it follows a control
// of its own kinds marked `data-invalid`, which the switch's button is not.
import { Toggle } from '@carbon/react';
import type { CSSProperties } from 'react';
import './switchLook.css';

export interface SwitchProps {
  /** The button's id; its help's id is made from it. */
  readonly id: string;
  /** The visible label. */
  readonly labelText: string;
  /** The sentence under it, in plain words: what turning it off stops and what keeps working. */
  readonly help: string;
  readonly on: boolean;
  readonly onChange: (on: boolean) => void;
  /** Words in place of "On"/"Off", such as "Mixed", while there is no one state to show. */
  readonly state?: string;
  readonly disabled?: boolean;
  /** Why the last press changed nothing, or null. */
  readonly problem?: string | null;
}

/** The house's target size (CSS px), as the accessibility run's `houseTarget` measures it. */
const TARGET_PX = 44;

const AROUND: CSSProperties = { minBlockSize: TARGET_PX, minInlineSize: TARGET_PX };
/** The help's longest line: 60 widths of the digit 0, under 80 characters of running text. */
const HELP_LINE: CSSProperties = { maxInlineSize: '60ch' };
/** Over the visually hidden button: the whole switch, transparent, above the label. */
const OVER: CSSProperties = {
  clip: 'auto', margin: 0, inset: 0, inlineSize: '100%', blockSize: '100%', opacity: 0, zIndex: 1, cursor: 'pointer',
};

/** A labelled switch with its help under it. */
export function Switch({ id, labelText, help, on, onChange, state, disabled, problem = null }: SwitchProps) {
  const helpId = `${id}-help`;
  const stateId = `${id}-state`;
  const problemId = `${id}-problem`;
  const describedBy = [helpId, state === undefined ? null : stateId, problem === null ? null : problemId].filter((each) => each !== null);
  const words = state ?? (on ? 'On' : 'Off');
  return (
    <div>
      <div className="rp-switch" style={AROUND}>
        <Toggle
          id={id}
          labelText={labelText}
          toggled={on}
          onToggle={onChange}
          aria-describedby={describedBy.join(' ')}
          style={OVER}
          disabled={disabled}
          labelA=""
          labelB=""
        />
        <span className={disabled ? 'rp-switch__state rp-switch__state--off' : 'rp-switch__state'} aria-hidden="true">{words}</span>
      </div>
      {state === undefined ? null : <span id={stateId} className="cds--visually-hidden">{state}</span>}
      <p id={helpId} className="cds--form__helper-text" style={HELP_LINE}>{help}</p>
      {problem === null ? null : <p id={problemId} className="cds--form-requirement">{problem}</p>}
    </div>
  );
}
