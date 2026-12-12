// CORE-12, stage 4: the line's editor part, the route panel's Line section (the plan's §8, rule 3). It is handed one
// `Setting` for each of the line's settings and never the store. In reading order: Colour, the Okabe-Ito eight as
// swatches; Width, a slider in whole pixels over the model's own range (the model's `thickness`, "how thick", shown
// as the word a user reaches for); Dash, a choice; Appearance, a choice; and Trail length, a slider shown only while
// the line appears as a trail, since a control that does nothing is not shown.
// - Trail length is held as a share of the route's walk (0.04 to 4 "times"); its slider stands in hundredths of that,
//   which is a whole percent, and reads out as a percent of the route, so 0.2 reads "20% of the route"; its two ends
//   are labelled "4%" and "400%" alone, so the track keeps its width on a 320 px page (PROBE-279, W-2).
// - When Trail length goes while it has focus (an Undo of the appearance, say), focus goes to Appearance, the control
//   that took it away, and never falls to the page's body (the Timing section's Fixed length does the same), by the
//   kit's `handFocusOn` (src/editor/kit/handFocus.ts), which the Lead section shares.
// - The line's shape, amplitude and frequency are not shown here (a wish for a later stage).
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { Route } from '../../../core/model/scene';
import type { Scale, Setting } from '../../../editor/kit/controls';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingColour } from '../../../editor/kit/SettingColour';
import { handFocusOn } from '../../../editor/kit/handFocus';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { LINE } from '../model/line';

type Values = Route['settings']['line'];

/** What the Line section is handed: the line's settings, so the section never reaches the store. */
export interface LineSectionProps {
  /** One setting for each of the line's fields, made by the panel's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
}

/** The words shown for each way the line is drawn, in the declaration's order. */
export const DASH_CHOICES = [
  { value: 'solid', text: 'Solid' },
  { value: 'dashed', text: 'Dashed' },
  { value: 'dotted', text: 'Dotted' },
] as const;

/** The words shown for each way the line appears over time, in the declaration's order. */
export const APPEARANCE_CHOICES = [
  { value: 'whole', text: 'Whole' },
  { value: 'grows', text: 'Grows behind the lead' },
  { value: 'shrinks', text: 'Shrinks' },
  { value: 'trail', text: 'Trail' },
  { value: 'hidden', text: 'Hidden' },
] as const;

const { thickness, trailLength } = LINE.settings;

/** A width in words: "1 pixel", "3 pixels". */
export function pixelsWords(pixels: number): string {
  return `${String(pixels)} ${pixels === 1 ? 'pixel' : 'pixels'}`;
}

/** A trail's length in words, as a percent of the route: 0.2 reads "20% of the route", 4 "400% of the route". */
export function trailWords(times: number): string {
  return `${String(Math.round(times * 10_000) / 100)}% of the route`;
}

/** A slider's words over `range`: the thumb's value, or, with `end`, the range's own value at that end. */
function wordsOver(range: { readonly min: number; readonly max: number }, words: (value: number) => string) {
  return (value: number, end?: 'start' | 'end'): string =>
    words(end === 'start' ? range.min : end === 'end' ? range.max : value);
}
const WIDTH_WORDS = wordsOver(thickness, pixelsWords);

/** A trail's length as a bare percent, for the slider's two ends: 0.04 reads "4%". */
export function percentWords(times: number): string {
  return `${String(Math.round(times * 10_000) / 100)}%`;
}

/**
 * The trail slider's words: the thumb reads "20% of the route"; its two ends, drawn beside the track, "4%" and "400%"
 * (PROBE-279, finding W-2: "4% of the route" and "400% of the route" left the track 12 px wide on a 320 px page, under
 * the 44 px target; the thumb's own words still say what the percent is of).
 */
const TRAIL_WORDS = (value: number, end?: 'start' | 'end'): string =>
  end === 'start' ? percentWords(trailLength.min) : end === 'end' ? percentWords(trailLength.max) : trailWords(value);

/**
 * The trail slider's positions are hundredths of the share it holds, so a whole percent each; a constant, as the kit
 * asks (a new scale gives up a drag). Rounded both ways so a position is never a float's near miss (0.29 is 29).
 */
export const HUNDREDTHS: Scale = {
  toPosition: (times) => Math.round(times * 10_000) / 100,
  toValue: (position) => Math.round(position) / 100,
};

const APPEARANCE_ID = 'line-appearance';

/** The Trail length slider; as it goes, focus held inside it is handed to Appearance. */
function TrailLength({ setting }: { readonly setting: Setting }) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      handFocusOn(held, APPEARANCE_ID);
    };
  }, []);
  return (
    <div ref={around}>
      <SettingSlider
        id="line-trail-length"
        labelText="Trail length"
        setting={setting}
        min={HUNDREDTHS.toPosition(trailLength.min)}
        max={HUNDREDTHS.toPosition(trailLength.max)}
        step={1}
        readout={TRAIL_WORDS}
        scale={HUNDREDTHS}
      />
    </div>
  );
}

/** The Line section's controls, in reading order. */
export function LineSection({ settings }: LineSectionProps) {
  const { appearance } = settings;
  const trail = useSyncExternalStore(
    (listener) => appearance.subscribe(listener),
    () => appearance.read() === 'trail',
    () => appearance.read() === 'trail',
  );
  return (
    <>
      <SettingColour id="line-colour" labelText="Colour" setting={settings.colour} swatches={OKABE_ITO} />
      <SettingSlider
        id="line-width"
        labelText="Width"
        setting={settings.thickness}
        min={thickness.min}
        max={thickness.max}
        step={1}
        readout={WIDTH_WORDS}
      />
      <SettingChoice id="line-dash" labelText="Dash" setting={settings.dash} choices={DASH_CHOICES} />
      <SettingChoice id={APPEARANCE_ID} labelText="Appearance" setting={appearance} choices={APPEARANCE_CHOICES} />
      {trail ? <TrailLength setting={settings.trailLength} /> : null}
    </>
  );
}
