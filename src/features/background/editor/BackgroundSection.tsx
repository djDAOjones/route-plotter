// CORE-12, stage 3: the background's editor part, the scene panel's Background section (the plan's §8, rule 3). It is
// handed one `Setting` for each of the background's settings and never the store; the panel's frame (src/editor/panels/)
// draws its heading. Its ranges are the model's own declarations, so the control and the open check keep one range
// (DEF-20.2's rule). Three controls: Show image, a switch whose help says what off stops and what stays; Tint, a slider
// read out in words (darker, lighter, none), never as a signed number; Zoom, a slider in per cent. No load control: no
// command sets the project's picture yet, so there is nothing here for a load to fail in (FINDING-263, UI-06 B-16).
import type { Scene } from '../../../core/model/scene';
import type { Setting } from '../../../editor/kit/controls';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { SettingSwitch } from '../../../editor/kit/SettingSwitch';
import { BACKGROUND } from '../model/background';

type Values = Scene['settings']['background'];

/** What the Background section is handed: the background's settings, so it never reaches the store. */
export interface BackgroundSectionProps {
  /** One setting for each of the background's fields, made by the shell's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
}

/**
 * The tint in words, so no one has to read a minus sign as "darker": the thumb's value, or, with `end`, the word at
 * that end of the range.
 */
export function tintWords(value: number, end?: 'start' | 'end'): string {
  if (end === 'start') return 'Darker';
  if (end === 'end') return 'Lighter';
  if (value === 0) return 'No tint';
  return value < 0 ? `${String(-value)}% darker` : `${String(value)}% lighter`;
}

/** What the switch's help says: what turning it off stops, and what keeps working. */
export const SHOW_IMAGE_HELP = 'Off hides the image while editing, playing and in exports. Routes stay where they are.';

const { tint, zoom } = BACKGROUND.settings;

/** The Background section's controls, in reading order. */
export function BackgroundSection({ settings }: BackgroundSectionProps) {
  return (
    <>
      <SettingSwitch id="background-show-image" labelText="Show image" help={SHOW_IMAGE_HELP} setting={settings.showImage} />
      <SettingSlider id="background-tint" labelText="Tint" setting={settings.tint} min={tint.min} max={tint.max} step={1} readout={tintWords} />
      <SettingSlider id="background-zoom" labelText="Zoom" setting={settings.zoom} min={zoom.min} max={zoom.max} step={1} unit="%" />
    </>
  );
}
