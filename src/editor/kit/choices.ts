// CORE-12, stage 2: the logic of a choice, a colour and a switch, with no page, as controls.ts holds a slider's and a
// number field's. Each is handed a `Setting` of its own kind (a word, a colour, on or off) and keeps no copy of the
// value held (controls.ts, point 1): what it shows is read each time it is asked. A pick is an edit of one, begun, set
// and committed at once, so it is one undo step, and none when it picks what is held (the store's rule, D170). A pick
// the control cannot take is refused in words a field can show, and nothing changes.
// CORE-12, stage 4: a colour may also follow another colour, such as a head in its line's colour (D296, the owner's
// criterion 4): the setting then holds FOLLOW, a word and never a hex, and the control offers it first, by name.
// CORE-12, stage 4 (the owner's objection to CORE-12.A13, 10 Dec 2026, "Object: speak it (Recommended)"): a switch's
// refusal is said as a number field's is (controls.ts, `refused`): its words once, as the refusal begins, through the
// announcer the panel hands down; a press refused again with the same words still showing says nothing (`pressSwitch`).
import type { Announce } from './announce';
import { editOfOne, type Result, type Setting } from './controls';

/** What a control says while the selected stops hold different values (the house’s UI standards, multi-edit controls). */
export const MIXED = 'Mixed';
/** What a control says while there is nothing to show or change, such as a setting of a route since removed. */
export const NOT_AVAILABLE = 'Not available';

/** What a control says in place of a value when `setting` has none to show: a mix, or nothing there. */
export function unheldWords(setting: Setting<unknown>): string {
  return setting.mixed?.() === true ? MIXED : NOT_AVAILABLE;
}

/** What a control draws from: the value held, and whether there is none because the selected stops differ. */
export interface Held<V> {
  readonly value: V | undefined;
  readonly mixed: boolean;
}

/**
 * A page's snapshot of `setting` (for React's `useSyncExternalStore`): the same object while the value and the mix stay
 * as they were, a new one when either changes. A selection that becomes or stops being a mix while its value still
 * reads as none (its route removed, or that undone) is a change, so the control draws "Mixed" or "Not available" anew.
 */
export function heldOf<V>(setting: Setting<V>): () => Held<V> {
  let last: Held<V> | undefined;
  return () => {
    const value = setting.read();
    const mixed = setting.mixed?.() === true;
    if (last === undefined || !Object.is(last.value, value) || last.mixed !== mixed) last = { value, mixed };
    return last;
  };
}

/** What a control says in place of a value when its snapshot `held` has none: a mix, or nothing there. */
export function heldWords(held: Held<unknown>): string {
  return held.mixed ? MIXED : NOT_AVAILABLE;
}

/** The words a field shows for `result`: a refusal's, or none. */
export function refusalOf(result: Result): string | null {
  return result.ok ? null : result.why;
}

/** A refusal a choice or a colour shows, with the setting's count of Resets when it was refused. */
export interface Refusal {
  readonly why: string;
  readonly resets: number | undefined;
}

/**
 * The refusal `why` given now under `setting`, kept with its count of Resets (`resets`, controls.ts); none for no
 * words. Codex round 2 of stage 5a (CORE-12.39): so a choice or a colour gives up its words at a Reset to route that
 * worked, as the number field gives up its typed text and refusal.
 */
export function refusalUnder(why: string | null, setting: Setting<unknown>): Refusal | null {
  return why === null ? null : { why, resets: setting.resets?.() };
}

/**
 * The words to show for `refusal` while the setting has taken `resets` Resets: none once a Reset has worked since it
 * was refused, since the value it was refused over is gone; the same for a setting that counts none.
 */
export function refusalShown(refusal: Refusal | null, resets: number | undefined): string | null {
  return refusal === null || refusal.resets !== resets ? null : refusal.why;
}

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

/**
 * What a colour setting holds while it follows another colour rather than holding its own, such as a head drawn in its
 * line's colour (D296): a word, never a hex, so it can never be taken for a colour the model saves. The setting's
 * fitter turns it into the model's own words (the head's `headColourFrom`, stage 5's marker `colourFrom`).
 */
export const FOLLOW = 'follow';

/**
 * The option, offered before the swatches, that follows another colour: its name, shown and said (such as "Line’s
 * colour"), and the colour it follows now, to fill its chip, undefined when there is none. The caller gives both, so
 * one control serves the head's choice and the marker's alike.
 */
export interface Follow {
  readonly name: string;
  readonly hex?: string | undefined;
}

export interface Colour {
  /**
   * The colour held now and the swatch that is it (null when none is); null while it follows (FOLLOW held), so no
   * swatch is picked; undefined when there is none to show.
   */
  shown(): { readonly hex: string; readonly swatch: Swatch | null } | null | undefined;
  /**
   * The colour in words, for the line under the swatches: its hex and swatch name, the follow option's name, or what
   * stands for none.
   */
  said(): string;
  /** Picks `hex`, or FOLLOW where the colour may follow: refused, changing nothing, when it is neither. */
  choose(hex: string): Result;
}

/**
 * A colour for `setting`, offered as `swatches`; any colour the model saves may be held, a swatch or not. Given
 * `follow`, it may also follow another colour (FOLLOW held); without it, FOLLOW is refused as any other word is.
 */
export function createColour(setting: Setting<string>, swatches: readonly Swatch[], follow?: Follow): Colour {
  const same = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();
  const shown = (): ReturnType<Colour['shown']> => {
    const hex = setting.read();
    if (hex === undefined) return undefined;
    if (follow !== undefined && hex === FOLLOW) return null;
    return { hex, swatch: swatches.find((each) => same(each.hex, hex)) ?? null };
  };
  return {
    shown,
    said: () => {
      if (follow !== undefined && setting.read() === FOLLOW) return follow.name;
      const now = shown();
      if (now === undefined || now === null) return unheldWords(setting);
      return now.swatch === null ? now.hex.toLowerCase() : `${now.swatch.name}, ${now.hex.toLowerCase()}`;
    },
    // The colour held, in whatever case, picked again is kept as it is spelt, so it is no step (D170); a mix holds
    // none, so a pick sets every stop. FOLLOW picked while held is no step either: the fitter's edit sets what is held.
    choose: (hex) => {
      if (follow !== undefined && hex === FOLLOW) return editOfOne(setting, FOLLOW);
      if (!HEX.test(hex)) return { ok: false, why: NOT_A_COLOUR };
      const held = setting.read();
      return editOfOne(setting, held !== undefined && same(held, hex) ? held : hex.toLowerCase());
    },
  };
}

/**
 * PROBE-282 (WCAG 2.1.1): a group of radios drawn as ARIA radios (SettingColour) takes the keys native radios take, as
 * WAI-ARIA's radio group pattern has them. From the radio at `at` of `count`, ArrowRight and ArrowDown go to the next,
 * ArrowLeft and ArrowUp to the one before, each round from the end to the start, and Home and End to the first and the
 * last, each picking the radio it reaches; Space picks the one focused. Null when the key is not the group's: any other
 * key, a chord (Undo's among them, which stays the page's), a key while an input method composes, or any key while
 * the group is disabled.
 */
export function radioKey(
  press: {
    readonly key: string;
    readonly altKey: boolean;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
    readonly isComposing?: boolean;
    readonly keyCode?: number;
    readonly nativeEvent?: { readonly isComposing?: boolean };
  },
  at: number,
  count: number,
  disabled: boolean,
): { readonly focus: number | null; readonly pick: number } | null {
  if (disabled || count <= 0 || press.altKey || press.ctrlKey || press.metaKey) return null;
  // Sub-chat 284 (Codex round 1, a named limit): a key an input method is composing with (isComposing, or key code 229
  // where a browser marks it so) is the input method's, as the house's composition rule has it, never a pick.
  // React's event carries the flag on its native event.
  if (press.isComposing === true || press.nativeEvent?.isComposing === true || press.keyCode === 229) return null;
  if (press.key === ' ') return { focus: null, pick: at };
  const next = (step: number): { readonly focus: number; readonly pick: number } => {
    const to = (((at + step) % count) + count) % count;
    return { focus: to, pick: to };
  };
  if (press.key === 'ArrowRight' || press.key === 'ArrowDown') return next(1);
  if (press.key === 'ArrowLeft' || press.key === 'ArrowUp') return next(-1);
  if (press.key === 'Home') return next(-at);
  if (press.key === 'End') return next(count - 1 - at);
  return null;
}

/**
 * The one radio of a group Tab stops on (a roving tabindex): the picked one, else the first, so the group is one Tab
 * stop as native radios sharing a name are, and none is left out when no radio is picked (a colour no swatch is, a
 * mix).
 */
export function radioTabStop(picked: number): number {
  return picked < 0 ? 0 : picked;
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

/**
 * Says a refusal's words through `announce` unless they already show (CORE-12.A40's once-only rule). Sub-chat 288
 * (Codex round 4, WCAG 4.1.3; CORE-12.A57): they are said as essential, so the queue never lets them give way to
 * routine messages (announce.ts); words remembered as shown are then words that reach the live region.
 */
function sayRefusal(why: string | null, shown: string | null, announce: Announce | undefined): void {
  if (why !== null && why !== shown) announce?.(why, 'polite', { essential: true });
}

/**
 * What a number field is handed to say its refusal (`createNumberField`'s `refused`, which says each once itself): the
 * words through `sayRefusal`, essential; nothing without an announcer.
 */
export function fieldRefusal(announce: Announce | undefined): ((why: string) => void) | undefined {
  return announce === undefined ? undefined : (why) => { sayRefusal(why, null, announce); };
}

/**
 * A press of a switch: turns it to `next` and gives back the refusal's words to show under it, or null when taken.
 * Words not already `shown` are said once through `announce`, so a refusal is heard as well as seen (CORE-12.A40);
 * the same words pressed into again are not said again, as a number field's are not. No announcer, nothing is said.
 */
export function pressSwitch(
  toggle: Toggle,
  next: boolean,
  shown: string | null,
  announce: Announce | undefined,
): string | null {
  const why = refusalOf(toggle.set(next));
  sayRefusal(why, shown, announce);
  return why;
}

/**
 * A pick of a colour (CORE-12 stage 4, Codex round 2, WCAG 4.1.3; CORE-12.A48): chooses `value` and gives back the
 * refusal's words to show under the swatches, or null when taken. As a switch's press (`pressSwitch`), words not
 * already `shown` are said once through `announce`; the same words refused again are not said again.
 */
export function pickColour(
  colour: Colour,
  value: string,
  shown: string | null,
  announce: Announce | undefined,
): string | null {
  const why = refusalOf(colour.choose(value));
  sayRefusal(why, shown, announce);
  return why;
}

/**
 * A pick of a word (CORE-12 stage 4, Codex round 3, WCAG 4.1.3; CORE-12.A54): chooses `word` and gives back the
 * refusal's words to show under the select, or null when taken. As a colour's pick (`pickColour`) and a switch's press
 * (`pressSwitch`), words not already `shown` are said once through `announce`; the same words refused again are not
 * said again.
 */
export function pickChoice<C extends string>(
  choice: Choice<C>,
  word: string,
  shown: string | null,
  announce: Announce | undefined,
): string | null {
  const why = refusalOf(choice.choose(word));
  sayRefusal(why, shown, announce);
  return why;
}
