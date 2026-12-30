// CORE-12, stage 5b: the labels' editor part, the stop panel's Label controls (the plan's §8, rule 3; DESIGN-289,
// section 1). It is handed one setting for each of the eight label fields and, over stops, where each slider rests
// while they differ; never the store. It takes the place of stage 5a's Label control in the panel's own folder
// (CORE-12.A82, undone here).
// - The first view (`LabelSection`): Label, a choice of how the label shows (Joe's answer 2, "Marker, colour, label,
//   pause, More").
// - More stop settings (`LabelMore`): Label size, a number field in whole pixels; Label width, Label across and Label
//   down, sliders in whole percents of the picture; Label text colour and Label background, swatches; Label
//   background opacity, a slider in whole percents. The same controls in both views (Joe's answer 3, "Yes, same as
//   Marker"): with no stop chosen they set the route's own label values, over stops each stop's.
// - Over stops, every control says "As route" and is drawn faint while the stops show the route's value (a colour,
//   "As route: Near black #1A1A1A"), and has Reset to route under it while they hold their own value or a mix (the
//   kit's stopControls.tsx). With no stop chosen, the settings are the route's own: neither.
// - While the video's switch "Text labels" is off no label shows, whatever Label says, so Label's help says so in both
//   views, after "As route" where that stands (CORE-08.27). Label still works and keeps its value.
// - The colours offer the route's own default first, named, then the Okabe-Ito eight, as the head colour does (its
//   near black), so a new label's colours are named swatches and not bare hexes.
// - A label size outside 16 to 48 pixels, or with a fraction, is refused in the design's words before the store is
//   asked, never clamped (as Marker size is, CORE-12.A83).
import { useCallback, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { LABEL_SETTINGS } from '../../../core/config/settings';
import type { Swatch } from '../../../editor/kit/choices';
import type { Scale, Watched } from '../../../editor/kit/controls';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingColour } from '../../../editor/kit/SettingColour';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import {
  AS_ROUTE,
  asRouteOf,
  StopReset,
  useWhose,
  withinRange,
  type StopOrRoute,
  type Whose,
} from '../../../editor/kit/stopControls';
import { OKABE_ITO } from '../../../editor/kit/swatches';

type Appearance = (typeof LABEL_SETTINGS.appearance.choices)[number];

/** What the Label section is handed: settings only, so the section never reaches the store. */
export interface LabelSectionProps {
  readonly settings: {
    readonly appearance: StopOrRoute<Appearance>;
    readonly size: StopOrRoute<number>;
    /** The label's width, in whole percents of the picture's width. */
    readonly width: StopOrRoute<number>;
    /** How far right of its stop the label sits, in whole percents of the picture's width; less than 0, left. */
    readonly offsetX: StopOrRoute<number>;
    /** How far below its stop the label sits, in whole percents of the picture's height; less than 0, above. */
    readonly offsetY: StopOrRoute<number>;
    readonly textColour: StopOrRoute<string>;
    readonly backgroundColour: StopOrRoute<string>;
    /** How solid the label's background is, 0 to 1. */
    readonly backgroundOpacity: StopOrRoute<number>;
    /** Over stops, where each slider rests while they differ (CORE-12.A69); null with no stop chosen. */
    readonly firsts: {
      readonly [K in 'width' | 'offsetX' | 'offsetY' | 'backgroundOpacity']: () => number | undefined;
    } | null;
    /** The switch "Text labels" under Video export, read only: while it is off, no label shows. */
    readonly textLabels: Watched<boolean>;
  };
}

/** The words shown for each way a label shows, in the declaration's order (LABEL_SETTINGS.appearance). */
const APPEARANCE_CHOICES = [
  { value: 'off', text: 'Off' },
  { value: 'on', text: 'On' },
  { value: 'fade in', text: 'Fade in' },
  { value: 'fade in and out', text: 'Fade in and out' },
] as const satisfies readonly { readonly value: Appearance; readonly text: string }[];

const { size, width, offsetX, offsetY, textColour, backgroundColour } = LABEL_SETTINGS;

/** What a label size outside its range is refused with (DESIGN-289, section 1). */
export const LABEL_SIZE_RANGE = `A label is ${String(size.min)} to ${String(size.max)} pixels.`;

/** What a label size with a fraction is refused with: a size is whole pixels, as a marker's is (CORE-12.A83). */
export const LABEL_SIZE_WHOLE = 'A label is a whole number of pixels, such as 20.';

/**
 * The text colour's swatches: the route's default first, named, as the head colour offers its near black, so a new
 * label's colour is a named swatch and not a bare hex; then White, #ffffff as the background's, for light text on a
 * dark background (CORE-12.A88, the owner's "Accept, White in next stage"); then the Okabe-Ito eight.
 */
export const TEXT_SWATCHES: readonly Swatch[] = [
  { hex: textColour.default, name: 'Near black' },
  { hex: '#ffffff', name: 'White' },
  ...OKABE_ITO,
];

/** The background's swatches: the route's default, white, first and named; then the Okabe-Ito eight. */
export const BACKGROUND_SWATCHES: readonly Swatch[] = [{ hex: backgroundColour.default, name: 'White' }, ...OKABE_ITO];

/**
 * "As route" in a stop colour's words: the route's swatch's name and hex ("As route: Near black #1A1A1A"), or its hex
 * alone when it is no swatch, as the marker's colour says it.
 */
export function asRouteColourWords(routeColour: string | undefined, swatches: readonly Swatch[]): string {
  if (routeColour === undefined) return AS_ROUTE;
  const swatch = swatches.find((each) => each.hex.toLowerCase() === routeColour.toLowerCase());
  const hex = routeColour.toUpperCase();
  return swatch === undefined ? `${AS_ROUTE}: ${hex}` : `${AS_ROUTE}: ${swatch.name} ${hex}`;
}

/** A share of the picture's width: "15% of the picture’s width". */
export function widthWords(percent: number): string {
  return `${String(percent)}% of the picture’s width`;
}

/** How far across: "10% right", "10% left", or "0%" for none, a percent of the picture's width. */
export function acrossWords(percent: number): string {
  return percent > 0 ? `${String(percent)}% right` : percent < 0 ? `${String(-percent)}% left` : '0%';
}

/** How far down: "10% down", "10% up", or "0%" for none, a percent of the picture's height. */
export function downWords(percent: number): string {
  return percent > 0 ? `${String(percent)}% down` : percent < 0 ? `${String(-percent)}% up` : '0%';
}

/** A percent on its own, for a slider's two ends and the opacity: "50%", "-50%". */
const percent = (value: number): string => `${String(value)}%`;

/**
 * The opacity slider's positions are whole percents of the share it holds (0 to 1), a constant as the kit asks (a new
 * scale gives up a drag); rounded both ways, so a position is never a float's near miss (0.29 is 29).
 */
export const OPACITY_PERCENT: Scale = {
  toPosition: (share) => Math.round(share * 100),
  toValue: (position) => Math.round(position) / 100,
};

/** A slider's words over `min` to `max`: the thumb by `words`, each end as a bare percent, short at 320 px. */
function wordsOver(min: number, max: number, words: (value: number) => string) {
  return (value: number, end?: 'start' | 'end'): string =>
    end === 'start' ? percent(min) : end === 'end' ? percent(max) : words(value);
}

const WIDTH_WORDS = wordsOver(width.min, width.max, widthWords);
const ACROSS_WORDS = wordsOver(offsetX.min, offsetX.max, acrossWords);
const DOWN_WORDS = wordsOver(offsetY.min, offsetY.max, downWords);
const OPACITY_WORDS = wordsOver(0, 100, (position) => percent(position));
/** The opacity slider reads its positions, which are percents; its value is a share, made a percent first. */
const OPACITY_READOUT = (value: number, end?: 'start' | 'end'): string =>
  OPACITY_WORDS(OPACITY_PERCENT.toPosition(value), end);

/**
 * `setting`'s value read each time it changes, so a section draws what is held now; subscribed once per setting, as
 * the kit's `useWhose` is, not again on every draw.
 */
function useHeld<V>(setting: { read(): V; subscribe(listener: () => void): () => void }): V {
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useCallback(() => setting.read(), [setting]);
  return useSyncExternalStore(subscribe, read, read);
}

/** One control and its Reset to route, read as one. */
function Owned({ children }: { readonly children: ReactNode }) {
  return <div className="stop-panel__control">{children}</div>;
}

const APPEARANCE_ID = 'stop-label-appearance';
const APPEARANCE = 'Label';

/** Label's help while the video's switch is off, naming the switch and its heading as the page does (CORE-08.27). */
const TEXT_LABELS_OFF = 'Text labels is off under Video export, so no label shows.';

/** Label's look and help: "As route" while the stops show the route's value, then why no label shows, if none does. */
function appearanceSays(whose: Whose | undefined, textLabels: boolean): ReturnType<typeof asRouteOf> {
  const said = asRouteOf(whose);
  if (textLabels) return said;
  return { ...said, help: said.help === undefined ? TEXT_LABELS_OFF : `${said.help}. ${TEXT_LABELS_OFF}` };
}

/** The Label section's first view: Label, how the stops' labels show. */
export function LabelSection({ settings }: LabelSectionProps) {
  const { appearance } = settings;
  const whose = useWhose(appearance);
  const textLabels = useHeld(settings.textLabels);
  return (
    <Owned>
      <SettingChoice
        id={APPEARANCE_ID}
        labelText={APPEARANCE}
        setting={appearance}
        choices={APPEARANCE_CHOICES}
        {...appearanceSays(whose, textLabels)}
      />
      <StopReset controlId={APPEARANCE_ID} labelText={APPEARANCE} setting={appearance} />
    </Owned>
  );
}

/** Label size, a number field in whole pixels, refused outside its range in the design's words. */
function LabelSize({ setting }: { readonly setting: StopOrRoute<number> }) {
  const sized = useMemo(
    () => withinRange(setting, size.min, size.max, LABEL_SIZE_RANGE, LABEL_SIZE_WHOLE),
    [setting],
  );
  const whose = useWhose(setting);
  const id = 'stop-label-size';
  const label = 'Label size (pixels)';
  return (
    <Owned>
      <SettingField id={id} labelText={label} setting={sized} {...asRouteOf(whose)} />
      <StopReset controlId={id} labelText={label} setting={setting} />
    </Owned>
  );
}

/** What a label slider is drawn with. */
interface SliderProps {
  readonly id: string;
  readonly label: string;
  readonly setting: StopOrRoute<number>;
  readonly min: number;
  readonly max: number;
  readonly readout: (value: number, end?: 'start' | 'end') => string;
  readonly scale?: Scale;
  /** Where it rests while the stops differ; null with no stop chosen. */
  readonly first: (() => number | undefined) | null;
}

/** A label slider in whole steps and its Reset to route. */
function LabelSlider({ id, label, setting, min, max, readout, scale, first }: SliderProps) {
  const whose = useWhose(setting);
  return (
    <Owned>
      <SettingSlider
        id={id}
        labelText={label}
        setting={setting}
        min={min}
        max={max}
        step={1}
        readout={readout}
        {...(scale === undefined ? {} : { scale })}
        {...(first === null ? {} : { mixedAt: first })}
        {...asRouteOf(whose)}
      />
      <StopReset controlId={id} labelText={label} setting={setting} />
    </Owned>
  );
}

/** A label colour, its swatches and its Reset to route; over stops showing the route's, its "As route" words. */
function LabelColour({
  id,
  label,
  setting,
  swatches,
}: {
  readonly id: string;
  readonly label: string;
  readonly setting: StopOrRoute<string>;
  readonly swatches: readonly Swatch[];
}) {
  const whose = useWhose(setting);
  const shown = useHeld(setting);
  return (
    <Owned>
      <SettingColour
        id={id}
        labelText={label}
        setting={setting}
        swatches={swatches}
        {...asRouteOf(whose, asRouteColourWords(shown, swatches))}
      />
      <StopReset controlId={id} labelText={label} setting={setting} />
    </Owned>
  );
}

/** The Label section's part of More stop settings, in reading order. */
export function LabelMore({ settings }: LabelSectionProps) {
  const { firsts } = settings;
  return (
    <>
      <LabelSize setting={settings.size} />
      <LabelSlider
        id="stop-label-width"
        label="Label width"
        setting={settings.width}
        min={width.min}
        max={width.max}
        readout={WIDTH_WORDS}
        first={firsts?.width ?? null}
      />
      <LabelSlider
        id="stop-label-across"
        label="Label across"
        setting={settings.offsetX}
        min={offsetX.min}
        max={offsetX.max}
        readout={ACROSS_WORDS}
        first={firsts?.offsetX ?? null}
      />
      <LabelSlider
        id="stop-label-down"
        label="Label down"
        setting={settings.offsetY}
        min={offsetY.min}
        max={offsetY.max}
        readout={DOWN_WORDS}
        first={firsts?.offsetY ?? null}
      />
      <LabelColour
        id="stop-label-text-colour"
        label="Label text colour"
        setting={settings.textColour}
        swatches={TEXT_SWATCHES}
      />
      <LabelColour
        id="stop-label-background"
        label="Label background"
        setting={settings.backgroundColour}
        swatches={BACKGROUND_SWATCHES}
      />
      <LabelSlider
        id="stop-label-opacity"
        label="Label background opacity"
        setting={settings.backgroundOpacity}
        min={0}
        max={100}
        readout={OPACITY_READOUT}
        scale={OPACITY_PERCENT}
        first={firsts?.backgroundOpacity ?? null}
      />
    </>
  );
}
