// CORE-12, stage 3: the export settings' editor part, the section in the frame's Export region (plan 244, choice 3).
// It is handed one `Setting` for each of the export's settings and never the store. Three controls, one for each field
// the model declares and no other (the model holds no engine-only key): Width and Height, number fields in pixels,
// whose refusals are the declarations' own words; Frames a second, a slider over the model's own range.
import type { Scene } from '../../../core/model/scene';
import type { Setting } from '../../../editor/kit/controls';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { EXPORT } from '../model/export';

type Values = Scene['settings']['export'];

/** What the Video export section is handed: the export's settings, so the section never reaches the store. */
export interface ExportSectionProps {
  /** One setting for each of the export's fields, made by the shell's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
}

const { frameRate } = EXPORT.settings;

/** The Video export section's controls, in reading order. */
export function ExportSection({ settings }: ExportSectionProps) {
  return (
    <>
      <SettingField id="export-width" labelText="Width (pixels)" setting={settings.width} />
      <SettingField id="export-height" labelText="Height (pixels)" setting={settings.height} />
      <SettingSlider id="export-frame-rate" labelText="Frames a second" setting={settings.frameRate} min={frameRate.min} max={frameRate.max} step={1} />
    </>
  );
}
