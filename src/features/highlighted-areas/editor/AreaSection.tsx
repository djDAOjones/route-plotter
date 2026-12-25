// FEAT-02 stage 2: the areas' editor part, the stop panel's Highlighted area controls (the plan's §8, rule 3). It is
// handed one setting for each field of the chosen stops' area and never the store, as the labels' section is. Nothing
// draws it yet: the panel draws an added feature's section at FEAT-08's stage 3.
// - The first view (`AreaSection`): Highlighted area, the shape or None.
// - More stop settings (`AreaMore`): the shape's own sizes, then its fill, its edge, when it shows and its fades; none
//   of it while the stops have no area. Stops of different shapes have every size, so each can be set.
// - Sizes, the edge's width and the fades are number fields (the item's criterion: "by number fields as well as by
//   drawing"); the fill's opacity is a slider in whole percents, as the label background's is.
// - An area is a stop's own, with no route value: no "As route" and no Reset to route, as for a pause (CORE-12.A63).
//   Where the area stands has no control here yet: one press must set both its centres (STATUS-feat-02's ask).
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { FOLLOW, type Follow } from '../../../editor/kit/choices';
import type { Begun, Scale, Setting } from '../../../editor/kit/controls';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingColour } from '../../../editor/kit/SettingColour';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { withinRange } from '../../../editor/kit/stopControls';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { NO_COLOUR, type Values } from '../../../core/schema/field';
import { AREA_SETTINGS } from '../model/settings';

type Area = Values<typeof AREA_SETTINGS>;

/** What the section is handed over the chosen stops: settings only, so it never reaches the store. */
type AreaSettings = { readonly [K in Exclude<keyof Area, 'centreX' | 'centreY'>]: Setting<Area[K]> } & {
  /** Where the slider rests while the stops differ: the first stop's value (CORE-12.A69). */
  readonly firsts: { readonly fillOpacity: () => number | undefined };
};

/** The section's props: the chosen stops' settings, or none with no stop chosen. */
export interface AreaSectionProps {
  readonly settings: AreaSettings | null;
}

type Choices<K extends 'shape' | 'edgeStyle' | 'appearance'> = readonly {
  readonly value: Area[K];
  readonly text: string;
}[];

/** The words shown for each shape, in the declaration's order. */
export const SHAPE_CHOICES: Choices<'shape'> = [
  { value: 'none', text: 'None' },
  { value: 'circle', text: 'Circle' },
  { value: 'rectangle', text: 'Rectangle' },
];

/** The words shown for each way an edge is drawn, in the declaration's order. */
export const EDGE_STYLE_CHOICES: Choices<'edgeStyle'> = [
  { value: 'solid', text: 'Solid' },
  { value: 'dashed', text: 'Dashed' },
  { value: 'dotted', text: 'Dotted' },
  { value: 'none', text: 'None' },
];

/** The words shown for when an area shows: the markers' own (MarkerSection), so one thing has one name. */
export const APPEARANCE_CHOICES: Choices<'appearance'> = [
  { value: 'always', text: 'Always' },
  { value: 'from arrival', text: 'From arrival' },
  { value: 'until arrival', text: 'Until arrival' },
  { value: 'at arrival', text: 'At arrival' },
  { value: 'never', text: 'Never' },
];

const rangeOf = (name: 'radius' | 'width' | 'height' | 'edgeWidth') =>
  `${String(AREA_SETTINGS[name].min)} to ${String(AREA_SETTINGS[name].max)}`;

/** Each size's field: its id, its label with its unit, what the unit is a share of, and what it is refused with. */
export const SIZES = {
  radius: {
    id: 'stop-area-radius',
    label: 'Area radius (%)',
    help: 'Of the picture’s diagonal.',
    range: `An area’s radius is ${rangeOf('radius')}% of the picture’s diagonal.`,
  },
  width: {
    id: 'stop-area-width',
    label: 'Area width (%)',
    help: 'Of the picture’s width.',
    range: `An area’s width is ${rangeOf('width')}% of the picture’s width.`,
  },
  height: {
    id: 'stop-area-height',
    label: 'Area height (%)',
    help: 'Of the picture’s height.',
    range: `An area’s height is ${rangeOf('height')}% of the picture’s height.`,
  },
  edgeWidth: {
    id: 'stop-area-edge-width',
    label: 'Area edge width (pixels)',
    help: undefined,
    range: `An area’s edge is ${rangeOf('edgeWidth')} pixels wide.`,
  },
} as const;

type Size = keyof typeof SIZES;

/** `setting` refusing a size outside its range in the section's words, never clamping it. */
export const sized = (setting: Setting, name: Size): Setting =>
  withinRange(setting, AREA_SETTINGS[name].min, AREA_SETTINGS[name].max, SIZES[name].range);

/** No fill, offered first among the fill's colours, with no chip of its own. */
export const NO_FILL: Follow = { name: 'None' };

/** `setting`'s edit with each value turned into the model's by `turned`, or refused by it with words. */
function turnedEdit<V>(setting: Setting<V>, turned: (value: V) => V | { readonly why: string }): Begun<V> {
  const begun = setting.begin();
  if (!begun.ok) return begun;
  const { edit } = begun;
  return {
    ok: true,
    edit: {
      set: (value) => {
        const next = turned(value);
        return typeof next === 'object' && next !== null && 'why' in next ? { ok: false, ...next } : edit.set(next);
      },
      commit: () => edit.commit(),
      cancel: () => edit.cancel(),
    },
  };
}

/**
 * The fill's colour for the kit's colour control, which takes a colour or its one option that is none (FOLLOW, a word
 * it never takes for a colour): the model's "none" is that option.
 */
export function noneAsOption(setting: Setting<string>): Setting<string> {
  return {
    ...setting,
    read: () => (setting.read() === NO_COLOUR ? FOLLOW : setting.read()),
    begin: () => turnedEdit(setting, (value) => (value === FOLLOW ? NO_COLOUR : value)),
  };
}

const { min: FADE_LEAST, max: FADE_MOST } = AREA_SETTINGS.fadeInMs;

/** What a fade past its range is refused with. */
const FADE_RANGE = `A fade is ${String(FADE_LEAST / 1000)} to ${String(FADE_MOST / 1000)} seconds.`;

/** What a fade finer than the model's whole milliseconds is refused with, as a pause is, so none is rounded unseen. */
const FADE_PRECISION = 'A fade is in seconds to at most three decimal places, such as 1.5 or 0.25.';

/** A fade, held in milliseconds, in seconds: past its range or finer than a millisecond, refused in words. */
export function fadeInSeconds(setting: Setting): Setting {
  return {
    ...setting,
    read: () => {
      const ms = setting.read();
      return ms === undefined ? undefined : ms / 1000;
    },
    begin: () =>
      turnedEdit(setting, (seconds) => {
        if (seconds * 1000 < FADE_LEAST || seconds * 1000 > FADE_MOST) return { why: FADE_RANGE };
        // As the pause's seconds are read (src/editor/shell/settings.ts): exact, so 1.005 is taken. `+ 0`: no minus 0.
        const ms = Math.round(seconds * 1000) + 0;
        return ms / 1000 === seconds ? ms : { why: FADE_PRECISION };
      }),
  };
}

/** The opacity slider's positions are whole percents of the share held, a constant as the kit asks. */
const OPACITY_PERCENT: Scale = {
  toPosition: (share) => Math.round(share * 100),
  toValue: (position) => Math.round(position) / 100,
};

const opacityWords = (share: number, end?: 'start' | 'end'): string =>
  end === 'start' ? '0%' : end === 'end' ? '100%' : `${String(OPACITY_PERCENT.toPosition(share))}%`;

/** The first view: Highlighted area, the stop's shape or None. */
export function AreaSection({ settings }: AreaSectionProps) {
  if (settings === null) return null;
  return (
    <SettingChoice
      id="stop-area-shape"
      labelText="Highlighted area"
      setting={settings.shape}
      choices={SHAPE_CHOICES}
    />
  );
}

function SizeField({ name, setting }: { readonly name: Size; readonly setting: Setting }) {
  const { id, label, help } = SIZES[name];
  const within = useMemo(() => sized(setting, name), [setting, name]);
  return <SettingField id={id} labelText={label} setting={within} {...(help === undefined ? {} : { help })} />;
}

function FadeField({ id, label, setting }: { readonly id: string; readonly label: string; readonly setting: Setting }) {
  const seconds = useMemo(() => fadeInSeconds(setting), [setting]);
  return <SettingField id={id} labelText={label} setting={seconds} />;
}

function FillColour({ setting }: { readonly setting: Setting<string> }) {
  const fill = useMemo(() => noneAsOption(setting), [setting]);
  return (
    <SettingColour id="stop-area-fill" labelText="Area fill" setting={fill} swatches={OKABE_ITO} follow={NO_FILL} />
  );
}

/** The section's part of More stop settings, over stops with an area. */
function AreaFields({ settings }: { readonly settings: AreaSettings }) {
  const { shape } = settings;
  const subscribe = useCallback((listener: () => void) => shape.subscribe(listener), [shape]);
  // A mix and a stop since removed both read as nothing; only a mix has areas to set.
  const read = useCallback(() => shape.read() ?? (shape.mixed?.() === true ? 'mixed' : 'none'), [shape]);
  const now = useSyncExternalStore(subscribe, read, read);
  if (now === 'none') return null;
  return (
    <>
      {now === 'rectangle' ? null : <SizeField name="radius" setting={settings.radius} />}
      {now === 'circle' ? null : (
        <>
          <SizeField name="width" setting={settings.width} />
          <SizeField name="height" setting={settings.height} />
        </>
      )}
      <FillColour setting={settings.fillColour} />
      <SettingSlider
        id="stop-area-fill-opacity"
        labelText="Area fill opacity"
        setting={settings.fillOpacity}
        min={0}
        max={100}
        step={1}
        scale={OPACITY_PERCENT}
        readout={opacityWords}
        mixedAt={settings.firsts.fillOpacity}
      />
      <SettingChoice
        id="stop-area-edge"
        labelText="Area edge"
        setting={settings.edgeStyle}
        choices={EDGE_STYLE_CHOICES}
      />
      <SettingColour
        id="stop-area-edge-colour"
        labelText="Area edge colour"
        setting={settings.edgeColour}
        swatches={OKABE_ITO}
      />
      <SizeField name="edgeWidth" setting={settings.edgeWidth} />
      <SettingChoice
        id="stop-area-shows"
        labelText="Area shows"
        setting={settings.appearance}
        choices={APPEARANCE_CHOICES}
      />
      <FadeField id="stop-area-fade-in" label="Area fade in (seconds)" setting={settings.fadeInMs} />
      <FadeField id="stop-area-fade-out" label="Area fade out (seconds)" setting={settings.fadeOutMs} />
    </>
  );
}

/** The section's part of More stop settings; nothing with no stop chosen. */
export function AreaMore({ settings }: AreaSectionProps) {
  return settings === null ? null : <AreaFields settings={settings} />;
}
