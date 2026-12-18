// CORE-16 (decision 6): a slider on the browser's own range input, thin over the kit's logic
// (controls.ts), styled on Carbon's tokens (settingSliderLook.css). It turns what the input sends into the logic's calls
// and draws the position the logic gives; every rule about values is the logic's.
//
// The browser's range input fires `input` only for the user's own moves (a drag, an arrow key, an assistive
// technology's increment); a value the page sets fires nothing. So it never echoes what it was handed: each position
// the page gives it is told to the logic as a widget drawn there (`drawn()`), which awaits nothing, and the logic's
// awaiting and trail rules (point 3) are never reached. Its `input` is the logic's `report()`: with the pointer down
// (`press()`, on pointerdown, before the browser moves the thumb) a position of the drag, else a key's nudge. The
// pressing pointer let go anywhere is `release()`; it cancelled, and Escape during a drag, give the drag up
// (`giveUp()`). A report the logic refuses or that changes nothing leaves the `value` prop as it was, and React puts
// the input's own value back to it at once (a controlled input): the thumb comes back with no new element.
//
// One element for the slider's life: no key on it, no remount, so focus is never taken away and never put back. A new
// setting or scale makes a new logic, drawn at the position held; the element stays.
//
// Keys: the arrows are the browser's, one step (Shift with them, four steps, as Carbon's slider did); Home, End,
// Page Up and Page Down are the kit's (the claim's point 5, controls.ts; D193), caught on the input with no Control,
// Alt or Meta held, given as a key's nudge; while the pointer is down they move nothing. Their default is cancelled
// either way.
//
// CORE-12, stage 5a: a slider may carry a line under it (`help`, such as "As route"), tied to the input by
// `aria-describedby` as the other controls' lines are; `asRoute` draws its knob in the kit's faint style
// (`rp-as-route`, settingSliderLook.css), for a stop showing the route's value, the words in its line carrying the
// meaning (WCAG 1.4.1).
// CORE-12, stage 5a (CORE-12.A69): a slider over stops that differ (`mixed`) would read nothing and draw nothing; given
// `mixedAt`, its thumb rests at that value (the first selected stop's) with "Mixed" as its value text and its line, so
// the stops' mix is said, never a number they do not share; a move sets every stop. Without `mixedAt` it draws as
// before.
// UI-06 B-06 (CORE-12.8): the value is shown as well as read out, just after the label and outside it, so it is no part
// of the slider's name and the name stays as it is while the value changes; tied to the input by `aria-describedby`
// before the line, as the colour's value line is (SettingColour). Its words are the thumb's `aria-valuetext`, "Mixed"
// included. A screen reader hears the value twice, as its value and in its description, as B-06 accepts.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { MIXED } from './choices';
import { createSlider, IDENTITY, sliderKeyMove, type Scale, type Setting } from './controls';
import { watchRelease } from './pointerRelease';
import { formatUIValue } from './sliderScales';
import './settingSliderLook.css';

export interface SettingSliderProps {
  /** The slider's id; its label is tied to it. */
  readonly id: string;
  /** The visible label. */
  readonly labelText: string;
  /** The setting it shows and edits, made by the shell (src/editor/shell/settings.ts). */
  readonly setting: Setting;
  /** The thumb's range and step, as positions on `scale`. */
  readonly min: number;
  readonly max: number;
  readonly step: number;
  /** Written after the readout's number, as in "%". */
  readonly unit?: string;
  /**
   * Words read out in place of a number and `unit`, when given: for a thumb at `value` (its `aria-valuetext`), and,
   * with `end`, what the label at that end of the range shows, `value` then being the value held.
   */
  readonly readout?: (value: number, end?: 'start' | 'end') => string;
  /** How a position stands for a value; the identity by default. Keep it a constant: a new one gives up a drag. */
  readonly scale?: Scale;
  /** The line under it, read with it (CORE-12 stage 5a): "As route", or why it cannot change. */
  readonly help?: string;
  /** The value shown is the route's, not the stop's own (CORE-12 stage 5a): its knob in the kit's faint style. */
  readonly asRoute?: boolean;
  /**
   * Where the thumb rests while the selected stops differ (CORE-12.A69): the first selected stop's value. Keep it one
   * function for the setting's life: a new one makes a new slider logic.
   */
  readonly mixedAt?: () => number | undefined;
  /** Shows the value after the label (UI-06 B-06); off only where the slider's ends already show it, as the timeline's. */
  readonly valueShown?: boolean;
}

/**
 * `setting` as a mixed slider reads it (CORE-12.A69): its own value where it holds one, else, while the selected stops
 * differ, `mixedAt`'s, so the thumb rests somewhere and a key or a drag moves on from there to set every stop.
 */
export function restingAt(setting: Setting, mixedAt: () => number | undefined): Setting {
  return {
    ...setting,
    read: () => {
      const held = setting.read();
      return held === undefined && setting.mixed?.() === true ? mixedAt() : held;
    },
  };
}

/**
 * The words used when no `readout` is given: each end of the range is labelled with its own value there, never
 * through the thumb's rule, and the thumb reads out through the logic's `readout`; a label handed back is unchanged.
 */
export function plainWords(readoutAt: (at: number) => number, scale: Scale, min: number, max: number, unit: string) {
  return {
    formatLabel: (at: number, label: string | undefined) => label ?? formatUIValue(readoutAt(at), unit),
    minLabel: formatUIValue(scale.toValue(min), unit),
    maxLabel: formatUIValue(scale.toValue(max), unit),
  };
}

/** Carbon's slider moved four steps for Shift with an arrow (its `stepMultiplier`). */
const SHIFT_STEPS = 4;

/** A slider for one setting that holds a number; nothing is drawn while the setting holds none. */
export function SettingSlider({
  id,
  labelText,
  setting: given,
  min,
  max,
  step,
  unit = '',
  scale = IDENTITY,
  readout,
  help,
  asRoute = false,
  mixedAt,
  valueShown = true,
}: SettingSliderProps) {
  // The setting the slider reads: the one handed, or, given `mixedAt`, that one resting there while the stops differ.
  const setting = useMemo(() => (mixedAt === undefined ? given : restingAt(given, mixedAt)), [given, mixedAt]);
  const [owned, own] = useState(() => ({ setting, scale, slider: createSlider(setting, scale) }));
  let current = owned;
  if (owned.setting !== setting || owned.scale !== scale) {
    current = { setting, scale, slider: createSlider(setting, scale) };
    own(current);
  }
  const { slider } = current;
  /** The listeners a press puts on the window, taken off at its release. */
  const letGo = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      letGo.current?.();
      slider.giveUp();
      slider.release();
    },
    [slider],
  );
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useCallback(() => setting.read(), [setting]);
  const held = useSyncExternalStore(subscribe, read, read);
  const readMixed = useCallback(() => setting.mixed?.() === true, [setting]);
  const mixed = useSyncExternalStore(subscribe, readMixed, readMixed);
  const line = mixed ? MIXED : help;
  const position = held === undefined ? undefined : scale.toPosition(held);

  // A layout effect, so the logic hears where the input stands before any further event can reach it. The input says
  // nothing of a position it is handed, so each is a widget drawn there (point 3): nothing awaited, no trail.
  useLayoutEffect(() => {
    if (position !== undefined) slider.drawn(position);
  }, [slider, position]);

  // One pointer owns a press (watchRelease): a second pointer's down while it is held starts nothing, and only the
  // pressing pointer's release or cancellation ends it (Codex's round 1 of CORE-12 stage 3).
  const onPointerDown = (event: PointerEvent<HTMLInputElement>) => {
    if (letGo.current !== null) return;
    slider.press();
    const stop = watchRelease(
      window,
      event.pointerId,
      () => {
        letGo.current = null;
        slider.release();
      },
      () => {
        letGo.current = null;
        slider.giveUp();
        slider.release();
      },
    );
    letGo.current = () => {
      stop();
      letGo.current = null;
    };
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (!slider.dragging()) return;
      slider.giveUp();
      event.stopPropagation();
      event.preventDefault();
      return;
    }
    const at = slider.position();
    if (at === undefined) return;
    if (event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey && event.key.startsWith('Arrow')) {
      event.preventDefault();
      if (slider.pressed()) return;
      const by = (event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1) * step * SHIFT_STEPS;
      const to = Math.min(max, Math.max(min, at + by));
      if (to !== at) slider.nudge(scale.toValue(to));
      return;
    }
    const move = sliderKeyMove(event, at, { min, max, step }, slider.pressed());
    if (!move.taken) return;
    event.preventDefault();
    if (move.to === null) return;
    slider.nudge(scale.toValue(move.to));
  };

  if (held === undefined || position === undefined) return null;
  const words =
    readout === undefined
      ? plainWords((at) => slider.readout(at), scale, min, max, unit)
      : {
          formatLabel: (at: number, label: string | undefined) => label ?? readout(slider.readout(at)),
          minLabel: readout(held, 'start'),
          maxLabel: readout(held, 'end'),
        };
  const valueText = mixed ? MIXED : words.formatLabel(position, undefined);
  const describedBy = [valueShown ? `${id}-value` : null, line === undefined ? null : `${id}-help`].filter(
    (each) => each !== null,
  );
  const fill = max > min ? (Math.min(max, Math.max(min, position)) - min) / (max - min) : 0;
  /** How far the track is filled, for the look's gradient. */
  const fillStyle: CSSProperties & { readonly '--setting-slider-fill': string } = { '--setting-slider-fill': String(fill) };
  return (
    <div className="setting-slider">
      <div className="setting-slider__head">
        <label className="cds--label setting-slider__label" htmlFor={id}>
          {labelText}
        </label>
        {valueShown ? (
          <span id={`${id}-value`} className="setting-slider__value">
            {valueText}
          </span>
        ) : null}
      </div>
      <div className="setting-slider__row">
        <span className="setting-slider__end">{words.formatLabel(min, words.minLabel)}</span>
        <input
          id={id}
          className={asRoute ? 'setting-slider__input rp-as-route' : 'setting-slider__input'}
          type="range"
          min={min}
          max={max}
          step={step}
          value={position}
          aria-valuetext={valueText}
          aria-describedby={describedBy.join(' ') || undefined}
          style={fillStyle}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            slider.report(Number(event.currentTarget.value));
            // Where the report moved nothing drawn (refused, given up, or a value at the same position), React puts the
            // input back at `position` once this handler returns: the widget stands there again.
            const now = setting.read();
            if (now !== undefined && scale.toPosition(now) === position) slider.drawn(position);
          }}
        />
        <span className="setting-slider__end">{words.formatLabel(max, words.maxLabel)}</span>
      </div>
      {line === undefined ? null : (
        <p id={`${id}-help`} className="cds--form__helper-text">
          {line}
        </p>
      )}
    </div>
  );
}
