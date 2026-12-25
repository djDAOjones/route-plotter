// FEAT-09 stage 2: the edge's editor part, the route panel's Line edge section (the plan's §8, rule 3). It is handed one
// `Setting` for each of the edge's settings and never the store. In reading order: Edge colour, as swatches; Edge
// width, a slider in whole pixels; Edge softness, a slider in whole percents, from a clean edge to a full glow.
// - Each label says "Edge", because the Line section on the same panel has a Colour and a Width of its own, and a
//   person who speaks to the page, or hears its controls listed, must be able to tell them apart.
// - White comes before the Okabe-Ito eight, as it does for a label's background: it is a new edge's colour, and a name
//   is read more easily than a hex.
// - Adding and removing the feature stand in place of v3's two switches, Path casing and Path glow
//   (v3/index.html:947–960), so there is no switch here.
import type { Swatch } from '../../../editor/kit/choices';
import type { Setting } from '../../../editor/kit/controls';
import { SettingColour } from '../../../editor/kit/SettingColour';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { LINE_GLOW, type Edge } from '../model/lineGlow';

type Values = Omit<Edge, 'widths'>;

/** What the Line edge section is handed: the edge's settings, so the section never reaches the store. */
export interface LineGlowSectionProps {
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
}

const { colour, beyond, softness } = LINE_GLOW.settings.of;

const SWATCHES: readonly Swatch[] = [{ hex: colour.default, name: 'White' }, ...OKABE_ITO];

const pixels = (count: number) => `${String(count)} ${count === 1 ? 'pixel' : 'pixels'}`;
const percent = (value: number) => `${String(value)}%`;

/** How far the edge reaches, in words: "3 pixels each side", since the setting is one side's and not the whole. */
export function besideWords(count: number): string {
  return `${pixels(count)} each side`;
}

/** How soft the edge is, in words, its two ends named by how they look: "0%, clean", "40%", "100%, a full glow". */
export function softnessWords(value: number): string {
  const look = value === softness.min ? ', clean' : value === softness.max ? ', a full glow' : '';
  return `${percent(value)}${look}`;
}

/** A slider's words: the thumb's in full, its two ends short, so the track keeps its width on a 320 px page. */
function wordsOver(
  range: { readonly min: number; readonly max: number },
  full: (value: number) => string,
  short: (value: number) => string,
) {
  return (value: number, end?: 'start' | 'end'): string =>
    end === undefined ? full(value) : short(end === 'start' ? range.min : range.max);
}
const WIDTH_WORDS = wordsOver(beyond, besideWords, pixels);
const SOFTNESS_WORDS = wordsOver(softness, softnessWords, percent);

/** The Line edge section's controls, in reading order. */
export function LineGlowSection({ settings }: LineGlowSectionProps) {
  return (
    <>
      <SettingColour id="line-edge-colour" labelText="Edge colour" setting={settings.colour} swatches={SWATCHES} />
      <SettingSlider
        id="line-edge-width"
        labelText="Edge width"
        setting={settings.beyond}
        min={beyond.min}
        max={beyond.max}
        step={1}
        readout={WIDTH_WORDS}
      />
      <SettingSlider
        id="line-edge-softness"
        labelText="Edge softness"
        setting={settings.softness}
        min={softness.min}
        max={softness.max}
        step={1}
        readout={SOFTNESS_WORDS}
      />
    </>
  );
}
