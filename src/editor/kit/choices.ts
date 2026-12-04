// CORE-12, stage 2: the logic of a choice, a colour and a switch, with no page, as controls.ts holds a slider's and a
// number field's. Each is handed a `Setting` of its own kind (a word, a colour, on or off) and keeps no copy of the
// value held (controls.ts, point 1): what it shows is read each time it is asked. A pick is an edit of one, begun, set
// and committed at once, so it is one undo step, and none when it picks what is held (the store's rule, D170). A pick
// the control cannot take is refused in words a field can show, and nothing changes.
import { editOfOne, type Result, type Setting } from './controls';

/** The words a choice shows when it is handed a word that is not one of its choices. */
export function notAChoice(choices: readonly string[]): string {
  return `Choose one of: ${choices.join(', ')}.`;
}

export interface Choice<C extends string> {
  /** The word held now, or undefined when there is none to show. */
  shown(): C | undefined;
  /** Picks `word`: refused, changing nothing, when it is not one of the choices. */
  choose(word: string): Result;
}

/** A choice of one word from `choices` (a choice field's declared words) for `setting`. */
export function createChoice<C extends string>(setting: Setting<C>, choices: readonly C[]): Choice<C> {
  const isChoice = (word: string): word is C => choices.some((each) => each === word);
  return {
    shown: () => setting.read(),
    choose: (word) => (isChoice(word) ? editOfOne(setting, word) : { ok: false, why: notAChoice(choices) }),
  };
}

/** A colour the model saves: `#` and six hex digits. */
const HEX = /^#[0-9a-f]{6}$/i;

/** The words a colour control shows when it is handed something that is not a colour the model saves. */
export const NOT_A_COLOUR = 'Choose a swatch, or enter a colour as # and six hex digits, such as #336699.';

/** One swatch: its colour and its name, the name a screen reader reads and a sighted user hovers. */
export interface Swatch {
  readonly hex: string;
  readonly name: string;
}

export interface Colour {
  /** The colour held now and the swatch that is it (null when none is), or undefined when there is none to show. */
  shown(): { readonly hex: string; readonly swatch: Swatch | null } | undefined;
  /** Picks `hex`: refused, changing nothing, when it is not `#` and six hex digits. */
  choose(hex: string): Result;
}

/** A colour for `setting`, offered as `swatches`; any colour the model saves may be held, a swatch or not. */
export function createColour(setting: Setting<string>, swatches: readonly Swatch[]): Colour {
  return {
    shown: () => {
      const hex = setting.read();
      if (hex === undefined) return undefined;
      return { hex, swatch: swatches.find((each) => each.hex.toLowerCase() === hex.toLowerCase()) ?? null };
    },
    choose: (hex) => (HEX.test(hex) ? editOfOne(setting, hex.toLowerCase()) : { ok: false, why: NOT_A_COLOUR }),
  };
}

/** The relative luminance of `hex` (WCAG 2.2's definition, for its contrast ratio). */
function luminance(hex: string): number {
  const channel = (at: number): number => {
    const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG 2.2's contrast ratio of two `#rrggbb` colours, from 1 to 21. */
export function contrastRatio(one: string, other: string): number {
  const [a, b] = [luminance(one), luminance(other)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export interface Toggle {
  /** On or off now, or undefined when there is none to show. */
  shown(): boolean | undefined;
  /** Turns it on or off. */
  set(on: boolean): Result;
}

/** A switch for `setting`, a setting that is on or off. */
export function createToggle(setting: Setting<boolean>): Toggle {
  return { shown: () => setting.read(), set: (on) => editOfOne(setting, on) };
}
