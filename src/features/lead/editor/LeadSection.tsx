// CORE-12, stage 4: the lead's editor part, the route panel's Lead section (the plan's §8, rule 3). It is handed one
// `Setting` for each of the lead's settings, the head's colour as one setting over two fields (D296), and the line's
// colour, read only, for the chip of "Line’s colour"; never the store. In reading order: Show lead, a switch; while
// the lead shows, Head, a choice, and Head colour, "Line’s colour" first, then v3's near black and the Okabe-Ito
// eight; Timed by, a choice; Speed or Total time, a number field, whichever Timed by names; Starts at, a number field.
// - A control that does nothing is not shown: a hidden lead draws no head, so Head and Head colour go with it, and
//   only the timing chosen has its field. The fields are in the model's own units, so a refusal's words (the
//   declaration's own) and the field agree (CORE-12.A6).
// - "Your own picture" is listed only while it is the head held, since no command adds a picture yet: a head that
//   came with its picture in a project keeps its word, and no one picks a head that has none.
// - As Head and Head colour go while one has focus (an Undo of Show lead, say), focus goes to Show lead; as Speed or
//   Total time goes, to Timed by: the control that took it away, never the page's body (the kit's `handFocusOn`).
// - The head's size, rotation, turn and picture are not shown here (a wish for a later stage).
import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import type { Route } from '../../../core/model/scene';
import type { Setting } from '../../../editor/kit/controls';
import { handFocusOn } from '../../../editor/kit/handFocus';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingColour } from '../../../editor/kit/SettingColour';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSwitch } from '../../../editor/kit/SettingSwitch';
import { LINES_COLOUR, OKABE_ITO } from '../../../editor/kit/swatches';
import { LEAD } from '../model/lead';

type Values = Route['settings']['lead'];

/** What the Lead section is handed: settings only, so the section never reaches the store. */
export interface LeadSectionProps {
  /** One setting for each of the lead's fields, made by the panel's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
  /** The head's colour as one control sees it: "Line’s colour" (FOLLOW) or its own, one step a pick (D296). */
  readonly headColour: Setting<string>;
  /** The line's colour, only read, so the chip of "Line’s colour" shows the colour the head follows now. */
  readonly lineColour: Setting<string>;
}

/** The words shown for the heads a user can pick, in the declaration's order: every head but a picture of one's own. */
export const HEAD_CHOICES = [
  { value: 'dot', text: 'Dot' },
  { value: 'arrow', text: 'Arrow' },
  { value: 'drone', text: 'Drone' },
] as const;

/** The heads listed while the head held is a picture of one's own, so the head held is always among those listed. */
export const HEAD_CHOICES_WITH_PICTURE = [...HEAD_CHOICES, { value: 'custom', text: 'Your own picture' }] as const;

/** The words shown for each way the lead is timed, in the declaration's order. */
export const TIMING_CHOICES = [
  { value: 'speed', text: 'Speed' },
  { value: 'total time', text: 'Total time' },
] as const;

/**
 * The head colour's swatches: v3's near black first, the colour a new head is drawn in (the model's default), so a new
 * head's colour is a named swatch and not a bare hex; then the Okabe-Ito eight, as the line's colour offers them.
 */
export const HEAD_SWATCHES = [{ hex: LEAD.settings.headColour.default, name: 'Near black' }, ...OKABE_ITO] as const;

const VISIBLE_ID = 'lead-visible';
const TIMING_ID = 'lead-timing';

/** `setting`'s value read each time it changes, so a section draws what is held now. */
function useHeld<V>(setting: Setting<V>): V | undefined {
  return useSyncExternalStore(
    (listener) => setting.subscribe(listener),
    () => setting.read(),
    () => setting.read(),
  );
}

/** Controls shown only while another allows it; as they go, focus held in them is handed to the control `to`. */
function HandsBack({ to, children }: { readonly to: string; readonly children: ReactNode }) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      handFocusOn(held, to);
    };
  }, [to]);
  return <div ref={around}>{children}</div>;
}

/** The Lead section's controls, in reading order. */
export function LeadSection({ settings, headColour, lineColour }: LeadSectionProps) {
  const shows = useHeld(settings.visible) === true;
  const head = useHeld(settings.headStyle);
  const byTotalTime = useHeld(settings.timing) === 'total time';
  const lineHex = useHeld(lineColour);
  const follow = useMemo(() => ({ name: LINES_COLOUR, hex: lineHex }), [lineHex]);
  return (
    <>
      <SettingSwitch
        id={VISIBLE_ID}
        labelText="Show lead"
        help="Off hides the head. The route keeps its timing."
        setting={settings.visible}
      />
      {shows ? (
        <HandsBack to={VISIBLE_ID}>
          <SettingChoice
            id="lead-head"
            labelText="Head"
            setting={settings.headStyle}
            choices={head === 'custom' ? HEAD_CHOICES_WITH_PICTURE : HEAD_CHOICES}
          />
        </HandsBack>
      ) : null}
      {shows ? (
        <HandsBack to={VISIBLE_ID}>
          <SettingColour
            id="lead-head-colour"
            labelText="Head colour"
            setting={headColour}
            swatches={HEAD_SWATCHES}
            follow={follow}
          />
        </HandsBack>
      ) : null}
      <SettingChoice id={TIMING_ID} labelText="Timed by" setting={settings.timing} choices={TIMING_CHOICES} />
      {byTotalTime ? (
        <HandsBack key="total-time" to={TIMING_ID}>
          <SettingField id="lead-total-time" labelText="Total time (milliseconds)" setting={settings.totalTimeMs} />
        </HandsBack>
      ) : (
        <HandsBack key="speed" to={TIMING_ID}>
          <SettingField id="lead-speed" labelText="Speed (image widths a second)" setting={settings.speed} />
        </HandsBack>
      )}
      <SettingField id="lead-starts-at" labelText="Starts at (milliseconds)" setting={settings.startsAtMs} />
    </>
  );
}
