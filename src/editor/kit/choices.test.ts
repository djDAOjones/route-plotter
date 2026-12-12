// CORE-12, stage 2: the choice, colour and switch logic at its limits (CORE-12 criterion 5's groundwork), on a setting
// held in memory that counts its steps as the store does (a step only when the value changes, D170).
import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  createChoice,
  createColour,
  createToggle,
  MIXED,
  NOT_A_COLOUR,
  NOT_AVAILABLE,
  notAChoice,
  pickChoice,
  pickColour,
  pressSwitch,
  refusalOf,
  unheldWords,
} from './choices';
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

/** Stops that differ: nothing to show, yet a pick sets them all (the stop fitter's mix). */
function mixed(): { setting: Setting<string>; sets: string[] } {
  const sets: string[] = [];
  const setting: Setting<string> = {
    read: () => (sets.length === 0 ? undefined : sets.at(-1)),
    mixed: () => sets.length === 0,
    subscribe: () => () => undefined,
    begin: () => ({
      ok: true,
      edit: {
        set: (next) => (sets.push(next), { ok: true, changed: true }),
        commit: () => ({ ok: true, changed: true }),
        cancel: () => ({ ok: true, changed: false }),
      },
    }),
  };
  return { setting, sets };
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

  it('picking the colour held, in another case, keeps it as spelt and makes no step', () => {
    const { setting, log } = held('#D55E00');
    const colour = createColour(setting, SWATCHES);
    expect(colour.choose('#d55e00')).toEqual({ ok: true, changed: false });
    expect(colour.choose('#D55E00')).toEqual({ ok: true, changed: false });
    expect(setting.read()).toBe('#D55E00');
    expect(log.steps).toBe(0);
  });

  it('over stops that differ, a pick sets them all to it', () => {
    const { setting, sets } = mixed();
    expect(createColour(setting, SWATCHES).choose('#D55E00')).toEqual({ ok: true, changed: true });
    expect(sets).toEqual(['#d55e00']);
  });

  it('says the colour in words: swatch and hex, hex alone, Mixed, or not available', () => {
    expect(createColour(held('#D55E00').setting, SWATCHES).said()).toBe(`${SWATCHES[2]?.name ?? ''}, #d55e00`);
    expect(createColour(held('#336699').setting, SWATCHES).said()).toBe('#336699');
    expect(createColour(mixed().setting, SWATCHES).said()).toBe(MIXED);
    expect(createColour(held<string>(undefined).setting, SWATCHES).said()).toBe(NOT_AVAILABLE);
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

describe('words for none and for a refusal', () => {
  it('says Mixed for stops that differ and Not available for nothing there', () => {
    expect([MIXED, NOT_AVAILABLE]).toEqual(['Mixed', 'Not available']);
    expect(unheldWords(mixed().setting)).toBe(MIXED);
    expect(unheldWords(held<string>(undefined).setting)).toBe(NOT_AVAILABLE);
  });

  it('gives a refusal’s words and none for a change', () => {
    expect(refusalOf({ ok: false, why: 'No.' })).toBe('No.');
    expect(refusalOf({ ok: true, changed: false })).toBeNull();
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

  // CORE-12.A40 (the owner's objection to A13): a refused press is said once, as a number field's refusal is.
  it(
    'a refused press says its words once through the announcer, not again while they show, ' +
      'and a taken one says nothing',
    () => {
      const { setting, log } = held(false, (on) => !on);
      const toggle = createToggle(setting);
      const said: string[] = [];
      const announce = (message: string) => {
        said.push(message);
      };
      const shown = pressSwitch(toggle, true, null, announce);
      expect(shown).toBe('refused');
      expect(said).toEqual(['refused']);
      expect(pressSwitch(toggle, true, shown, announce)).toBe('refused');
      expect(said).toEqual(['refused']);
      expect(pressSwitch(toggle, false, shown, announce)).toBeNull();
      expect(said).toEqual(['refused']);
      expect(log.steps).toBe(0);
      expect(pressSwitch(toggle, true, null, undefined)).toBe('refused');
    },
  );
});

// CORE-12 stage 4 (Codex round 2, WCAG 4.1.3; CORE-12.A48): a refused pick of a colour is said once, as a switch's is.
describe('a colour pick refused', () => {
  it('says its words once through the announcer, not again while they show, and a taken pick says nothing', () => {
    let open = true;
    const { setting, log } = held('#336699', () => !open);
    const colour = createColour(setting, SWATCHES);
    const said: string[] = [];
    const announce = (message: string) => {
      said.push(message);
    };
    const other = '#f0e442';
    const third = '#d55e00';
    const shown = pickColour(colour, other, null, announce);
    expect(shown).toBe('refused');
    expect(said).toEqual(['refused']);
    expect(pickColour(colour, third, shown, announce)).toBe('refused');
    expect(said).toEqual(['refused']);
    expect(pickColour(colour, other, null, undefined)).toBe('refused');
    open = false;
    expect(pickColour(colour, other, shown, announce)).toBeNull();
    expect(said).toEqual(['refused']);
    expect(log.steps).toBe(1);
  });
});

// CORE-12 stage 4 (Codex round 3, WCAG 4.1.3; CORE-12.A54): a refused pick of a word is said once, as a colour's is.
describe('a choice pick refused', () => {
  it('says its words once through the announcer, not again while they show, and a taken pick says nothing', () => {
    let open = true;
    const { setting, log } = held<'solid' | 'dashed' | 'dotted'>('solid', () => !open);
    const choice = createChoice(setting, ['solid', 'dashed', 'dotted']);
    const said: string[] = [];
    const announce = (message: string) => {
      said.push(message);
    };
    const shown = pickChoice(choice, 'dashed', null, announce);
    expect(shown).toBe('refused');
    expect(said).toEqual(['refused']);
    expect(pickChoice(choice, 'dotted', shown, announce)).toBe('refused');
    expect(said).toEqual(['refused']);
    expect(pickChoice(choice, 'dashed', null, undefined)).toBe('refused');
    expect(pickChoice(choice, 'wavy', shown, announce)).toBe(notAChoice(['solid', 'dashed', 'dotted']));
    expect(said).toEqual(['refused', notAChoice(['solid', 'dashed', 'dotted'])]);
    open = false;
    expect(pickChoice(choice, 'dashed', 'refused', announce)).toBeNull();
    expect(said).toEqual(['refused', notAChoice(['solid', 'dashed', 'dotted'])]);
    expect(setting.read()).toBe('dashed');
    expect(log.steps).toBe(1);
  });
});
