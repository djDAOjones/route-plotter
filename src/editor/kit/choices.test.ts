// CORE-12, stage 2: the choice, colour and switch logic at its limits (CORE-12 criterion 5's groundwork), on a setting
// held in memory that counts its steps as the store does (a step only when the value changes, D170).
import { describe, expect, it } from 'vitest';
import { contrastRatio, createChoice, createColour, createToggle, NOT_A_COLOUR, notAChoice } from './choices';
import type { Setting } from './controls';

function held<V>(start: V | undefined, accept: (value: V) => boolean = () => true) {
  let value = start;
  const log = { steps: 0 };
  const setting: Setting<V> = {
    read: () => value,
    subscribe: () => () => undefined,
    begin: () => {
      if (value === undefined) return { ok: false, why: 'This setting is no longer there.' };
      const from = value;
      return {
        ok: true,
        edit: {
          set: (next) => (accept(next) ? ((value = next), { ok: true, changed: true }) : { ok: false, why: 'refused' }),
          commit: () => {
            const changed = value !== from;
            if (changed) log.steps += 1;
            return { ok: true, changed };
          },
          cancel: () => ((value = from), { ok: true, changed: false }),
        },
      };
    },
  };
  return { setting, log };
}

const STYLES = ['dot', 'square', 'flag'] as const;

describe('a choice', () => {
  it('picks a word as one step, and the word held as none', () => {
    const { setting, log } = held<(typeof STYLES)[number]>('dot');
    const choice = createChoice(setting, STYLES);
    expect(choice.choose('flag')).toEqual({ ok: true, changed: true });
    expect(choice.shown()).toBe('flag');
    expect(choice.choose('flag')).toEqual({ ok: true, changed: false });
    expect(log.steps).toBe(1);
  });

  it('refuses a word not among its choices, naming them, and changes nothing', () => {
    const { setting, log } = held<(typeof STYLES)[number]>('dot');
    const choice = createChoice(setting, STYLES);
    expect(choice.choose('star')).toEqual({ ok: false, why: notAChoice(STYLES) });
    expect(notAChoice(STYLES)).toBe('Choose one of: dot, square, flag.');
    expect(choice.shown()).toBe('dot');
    expect(log.steps).toBe(0);
  });

  it('shows nothing and refuses a pick when there is nothing held', () => {
    const choice = createChoice(held<(typeof STYLES)[number]>(undefined).setting, STYLES);
    expect(choice.shown()).toBeUndefined();
    expect(choice.choose('dot')).toEqual({ ok: false, why: 'This setting is no longer there.' });
  });

  it('passes on the setting’s own refusal and keeps what was held', () => {
    const { setting } = held<(typeof STYLES)[number]>('dot', (value) => value !== 'square');
    const choice = createChoice(setting, STYLES);
    expect(choice.choose('square')).toEqual({ ok: false, why: 'refused' });
    expect(choice.shown()).toBe('dot');
  });
});

const SWATCHES = [
  { hex: '#ffffff', name: 'White' },
  { hex: '#f0e442', name: 'Yellow' },
  { hex: '#d55e00', name: 'Vermillion' },
];

describe('a colour', () => {
  it('picks a swatch as one step and names the swatch held, whatever its case', () => {
    const { setting, log } = held('#D55E00');
    const colour = createColour(setting, SWATCHES);
    expect(colour.shown()).toEqual({ hex: '#D55E00', swatch: SWATCHES[2] });
    expect(colour.choose('#F0E442')).toEqual({ ok: true, changed: true });
    expect(colour.shown()).toEqual({ hex: '#f0e442', swatch: SWATCHES[1] });
    expect(log.steps).toBe(1);
  });

  it('holds a colour that is no swatch, naming none', () => {
    const colour = createColour(held('#336699').setting, SWATCHES);
    expect(colour.shown()).toEqual({ hex: '#336699', swatch: null });
  });

  it('refuses anything but # and six hex digits, in words, and changes nothing', () => {
    const { setting, log } = held('#ffffff');
    const colour = createColour(setting, SWATCHES);
    for (const bad of ['', 'red', '#fff', '#1234567', '336699', '#ggffff']) {
      expect(colour.choose(bad)).toEqual({ ok: false, why: NOT_A_COLOUR });
    }
    expect(colour.shown()?.hex).toBe('#ffffff');
    expect(log.steps).toBe(0);
  });
});

describe('a swatch’s edge (UI-06 B-13)', () => {
  it('measures contrast as WCAG 2.2 does, at its ends', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });

  it('border-inverse is 3:1 or more on Carbon’s surfaces, where the old chip edge was not', () => {
    // Carbon 11's tokens (@carbon/themes): border-inverse #161616 on the white and g10 themes' background and layers.
    for (const surface of ['#ffffff', '#f4f4f4', '#e8e8e8']) expect(contrastRatio('#161616', surface)).toBeGreaterThanOrEqual(3);
    // UI-06 B-13: v3's chip edge, rgba(0,0,0,.18) over #f4f4f4, was #c8c8c8, 1.52:1.
    expect(contrastRatio('#c8c8c8', '#f4f4f4')).toBeLessThan(3);
  });
});

describe('a switch', () => {
  it('turns on and off as one step each, and the state held as none', () => {
    const { setting, log } = held(false);
    const toggle = createToggle(setting);
    expect(toggle.set(true)).toEqual({ ok: true, changed: true });
    expect(toggle.shown()).toBe(true);
    expect(toggle.set(true)).toEqual({ ok: true, changed: false });
    expect(toggle.set(false)).toEqual({ ok: true, changed: true });
    expect(log.steps).toBe(2);
  });
});
