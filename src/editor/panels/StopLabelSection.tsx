// CORE-12, stage 5a: the stop panel's Label control, its one label control in the first view (Joe's answer 2, "Marker,
// colour, label, pause, More"), so M5's count of 15 holds from 5a. It stands here, in the panel's folder, only for 5a:
// the labels' editor part, src/features/labels/editor/LabelSection.tsx with Label's More controls, is stage 5b's
// (DESIGN-289, section 5), which moves this control into it and lists that section in the catalogue in its place. It
// is handed a setting and never the store, as a feature's section is. Over stops it draws "As route" and Reset to
// route as each stop control does (the kit's stopControls.tsx); with no stop chosen, the route's own appearance.
import { SettingChoice } from '../kit/SettingChoice';
import { asRouteOf, StopReset, useWhose, type StopOrRoute } from '../kit/stopControls';

/** The words shown for each way a label shows, in the declaration's order (LABEL_SETTINGS.appearance). */
const LABEL_CHOICES = [
  { value: 'off', text: 'Off' },
  { value: 'on', text: 'On' },
  { value: 'fade in', text: 'Fade in' },
  { value: 'fade in and out', text: 'Fade in and out' },
] as const;

type Appearance = (typeof LABEL_CHOICES)[number]['value'];

const APPEARANCE_ID = 'stop-label-appearance';
const LABEL = 'Label';

/** The Label control of the stop panel's first view: how the stops' labels show. */
export function StopLabelSection({ appearance }: { readonly appearance: StopOrRoute<Appearance> }) {
  const whose = useWhose(appearance);
  return (
    <div className="stop-panel__control">
      <SettingChoice
        id={APPEARANCE_ID}
        labelText={LABEL}
        setting={appearance}
        choices={LABEL_CHOICES}
        {...asRouteOf(whose)}
      />
      <StopReset controlId={APPEARANCE_ID} labelText={LABEL} setting={appearance} />
    </div>
  );
}
