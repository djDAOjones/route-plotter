// CORE-12, stage 5a: the pauses' editor part, the stop panel's Pause field (the plan's §8, rule 3; DESIGN-289, section
// 1; Joe's answer 4, "Several stops and total only"). It is handed the stops' pause in seconds and never the store.
// - A pause is a stop's own, with no route value (design fact 1): with no stop chosen it is handed none and draws
//   nothing (the panel says "Choose a stop to set its pause." under its heading, CORE-12.A63). So it has no "As route"
//   and no Reset to route.
// - Seconds with up to three decimals, whole milliseconds, 0 to 600 (CORE-12.A64): a number past them, or pauses past
//   the route's 24 hours together, is refused in the shell's words (the total in hours and minutes, CORE-12.A65),
//   shown under the field and said once through the panel's announcer, never clamped. Stops that differ show an empty
//   field with "Mixed" as its line (the kit's).
import { SettingField } from '../../../editor/kit/SettingField';
import type { Setting } from '../../../editor/kit/controls';

/** The field's id and its visible label. */
export const PAUSE_ID = 'stop-pause';
export const PAUSE_LABEL = 'Pause (seconds)';

/** What the Pause section is handed: the stops' pause in seconds, or none with no stop chosen. */
export interface PauseSectionProps {
  readonly pause: Setting | null;
}

/** The Pause field over the chosen stops; nothing with no stop chosen. */
export function PauseSection({ pause }: PauseSectionProps) {
  if (pause === null) return null;
  return <SettingField id={PAUSE_ID} labelText={PAUSE_LABEL} setting={pause} />;
}
