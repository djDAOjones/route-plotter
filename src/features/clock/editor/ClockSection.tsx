// CORE-12, stage 3: the clock's editor part, the scene panel's Timing section (the plan's §8, rule 3). It is handed one
// `Setting` for each of the clock's settings and never the store. Four controls: Scene length, a choice (from content,
// or fixed); Fixed length, a number field shown only while the length is fixed, since a control that does nothing is
// not shown; Hold at start and Hold at end, sliders in tenths of a second over the model's own range.
// - The field is in milliseconds, as the model holds it, so a refusal's words (the declaration's own) and the field
//   agree (CORE-12.A6).
// - When the field goes while it has focus (an Undo of the choice, say), focus goes to Scene length, the control that
//   took it away, and never falls to the page's body.
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { Scene } from '../../../core/model/scene';
import type { Scale, Setting } from '../../../editor/kit/controls';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { CLOCK } from '../model/clock';

type Values = Scene['settings']['clock'];

/** What the Timing section is handed: the clock's settings, so the section never reaches the store. */
export interface ClockSectionProps {
  /** One setting for each of the clock's fields, made by the shell's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
}

/** The words shown for each way the scene's length is set, in the declaration's order. */
export const LENGTH_CHOICES = [
  { value: 'from content', text: 'From content' },
  { value: 'fixed', text: 'Fixed length' },
] as const;

/** A length of time in seconds, as words: "1 second", "1.5 seconds". */
export function secondsWords(ms: number): string {
  const seconds = Math.round(ms) / 1000;
  return `${String(seconds)} ${seconds === 1 ? 'second' : 'seconds'}`;
}

const { holdAtStartMs, holdAtEndMs } = CLOCK.settings;

/** A hold slider's words: the thumb's value in seconds, or, with `end`, the range's own value at that end. */
function holdWords(range: { readonly min: number; readonly max: number }) {
  return (value: number, end?: 'start' | 'end'): string =>
    secondsWords(end === 'start' ? range.min : end === 'end' ? range.max : value);
}
const START_WORDS = holdWords(holdAtStartMs);
const END_WORDS = holdWords(holdAtEndMs);

/** A hold slider's positions are tenths of a second; a constant, as the kit asks (a new scale gives up a drag). */
export const TENTHS: Scale = { toPosition: (ms) => ms / 100, toValue: (position) => Math.round(position * 100) };

const LENGTH_ID = 'clock-length';

/** The Fixed length field; as it goes, focus held inside it is handed to Scene length. */
function FixedLength({ setting }: { readonly setting: Setting }) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      if (held?.contains(document.activeElement) === true) document.getElementById(LENGTH_ID)?.focus();
    };
  }, []);
  return (
    <div ref={around}>
      <SettingField id="clock-fixed-length" labelText="Fixed length (milliseconds)" setting={setting} />
    </div>
  );
}

/** The Timing section's controls, in reading order. */
export function ClockSection({ settings }: ClockSectionProps) {
  const { length } = settings;
  const fixed = useSyncExternalStore(
    (listener) => length.subscribe(listener),
    () => length.read() === 'fixed',
    () => length.read() === 'fixed',
  );
  return (
    <>
      <SettingChoice id={LENGTH_ID} labelText="Scene length" setting={length} choices={LENGTH_CHOICES} />
      {fixed ? <FixedLength setting={settings.fixedLengthMs} /> : null}
      <SettingSlider id="clock-hold-at-start" labelText="Hold at start" setting={settings.holdAtStartMs} min={TENTHS.toPosition(holdAtStartMs.min)} max={TENTHS.toPosition(holdAtStartMs.max)} step={1} readout={START_WORDS} scale={TENTHS} />
      <SettingSlider id="clock-hold-at-end" labelText="Hold at end" setting={settings.holdAtEndMs} min={TENTHS.toPosition(holdAtEndMs.min)} max={TENTHS.toPosition(holdAtEndMs.max)} step={1} readout={END_WORDS} scale={TENTHS} />
    </>
  );
}
