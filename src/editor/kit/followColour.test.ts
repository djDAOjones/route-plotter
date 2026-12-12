// CORE-12, stage 4: a colour that may follow another colour (D296, the owner's criterion 4), in logic and drawn to
// markup: the follow option is first, named by its visible text, checked while FOLLOW is held; picking it is one step,
// none when held; and without `follow` the colour is as it was, so the scene's colours are unchanged.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createColour, FOLLOW, NOT_A_COLOUR, NOT_AVAILABLE } from './choices';
import type { Setting } from './controls';
import { SettingColour } from './SettingColour';

/** A setting held in memory that counts its steps as the store does (a step only when the value changes, D170). */
function held(start: string | undefined) {
  let value = start;
  const log = { steps: 0 };
  const setting: Setting<string> = {
    read: () => value,
    subscribe: () => () => undefined,
    begin: () => {
      if (value === undefined) return { ok: false, why: 'This setting is no longer there.' };
      const from = value;
      return {
        ok: true,
        edit: {
          set: (next) => ((value = next), { ok: true, changed: true }),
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

const SWATCHES = [
  { hex: '#111111', name: 'Near black' },
  { hex: '#d55e00', name: 'Vermillion' },
];
const LINES = { name: 'Line’s colour', hex: '#0072b2' };

describe('a colour that may follow another', () => {
  it('picking the follow option is one step, and none while it is held', () => {
    const { setting, log } = held('#d55e00');
    const colour = createColour(setting, SWATCHES, LINES);
    expect(colour.choose(FOLLOW)).toEqual({ ok: true, changed: true });
    expect(setting.read()).toBe(FOLLOW);
    expect(colour.choose(FOLLOW)).toEqual({ ok: true, changed: false });
    expect(log.steps).toBe(1);
  });

  it('while following, picks no swatch and says the follow option’s name', () => {
    const colour = createColour(held(FOLLOW).setting, SWATCHES, LINES);
    expect(colour.shown()).toBeNull();
    expect(colour.said()).toBe('Line’s colour');
  });

  it('a colour is still chosen as before, from following too, and said as before', () => {
    const { setting, log } = held(FOLLOW);
    const colour = createColour(setting, SWATCHES, LINES);
    expect(colour.choose('#D55E00')).toEqual({ ok: true, changed: true });
    expect(colour.shown()).toEqual({ hex: '#d55e00', swatch: SWATCHES[1] });
    expect(colour.said()).toBe('Vermillion, #d55e00');
    expect(colour.choose('red')).toEqual({ ok: false, why: NOT_A_COLOUR });
    expect(log.steps).toBe(1);
    expect(createColour(held(undefined).setting, SWATCHES, LINES).said()).toBe(NOT_AVAILABLE);
  });

  it('without `follow`, FOLLOW is refused as any word that is not a colour, and nothing changes', () => {
    const { setting, log } = held('#d55e00');
    expect(createColour(setting, SWATCHES).choose(FOLLOW)).toEqual({ ok: false, why: NOT_A_COLOUR });
    expect([setting.read(), log.steps]).toEqual(['#d55e00', 0]);
  });

  it('FOLLOW is a word, never a colour the model saves', () => {
    expect(FOLLOW).not.toMatch(/^#/);
  });
});

function fixed(value: string | undefined): Setting<string> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}

const draw = (setting: Setting<string>, follow?: { name: string; hex?: string }) =>
  renderToStaticMarkup(
    createElement(SettingColour, {
      id: 'head',
      labelText: 'Head colour',
      setting,
      swatches: SWATCHES,
      ...(follow === undefined ? {} : { follow }),
    }),
  );

describe('the follow option drawn', () => {
  it('is the first radio, named by its visible text, its chip in the colour it follows, checked while held', () => {
    const html = draw(fixed(FOLLOW), LINES);
    expect(html.match(/role="radio"/g)).toHaveLength(3);
    const radios = [...html.matchAll(/<span role="radio"[^>]*>/g)].map((each) => each[0]);
    expect(html).toContain(
      '<div class="rp-swatches__row" role="radiogroup" aria-labelledby="head-legend" aria-describedby="head-value">',
    );
    expect(radios[0]).toMatch(/aria-checked="true"/);
    expect(radios[0]).not.toMatch(/aria-label/);
    expect(html).toMatch(
      /<span class="rp-swatch rp-swatch--follow"><span role="radio" class="rp-swatch__radio" aria-checked="true" tabindex="0"><span class="rp-swatch__chip" style="background-color:#0072b2"><\/span><span class="rp-swatch__text">Line’s colour<\/span><\/span><\/span>/,
    );
    expect(html).not.toMatch(/aria-checked="true" aria-label=/);
    expect(html).toContain('<p id="head-value" class="cds--form__helper-text">Line’s colour</p>');
  });

  it(
    'is unchecked while a colour is held, that colour’s swatch checked, ' +
      'and has a plain chip with no colour to follow',
    () => {
      const html = draw(fixed('#d55e00'), { name: 'Line’s colour' });
      expect(html).toMatch(/<span class="rp-swatch rp-swatch--follow"><span role="radio" class="rp-swatch__radio" aria-checked="false" tabindex="-1"><span class="rp-swatch__chip"><\/span>/);
      expect(html).toMatch(/aria-checked="true" aria-label="Vermillion"/);
    },
  );

  it('is not drawn when `follow` is not given (the scene’s colours unchanged)', () => {
    const html = draw(fixed('#d55e00'));
    expect(html.match(/role="radio"/g)).toHaveLength(2);
    expect(html).not.toContain('follow');
  });
});

// The tests run in Node, where Vitest hands a stylesheet in empty; Node reads the file itself (no Node types here).
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readText(url: URL): string {
  if (
    typeof fsModule !== 'object' ||
    fsModule === null ||
    !('readFileSync' in fsModule) ||
    typeof fsModule.readFileSync !== 'function'
  )
    return '';
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}
const SWATCH_LOOK = readText(new URL('swatchLook.css', import.meta.url)).replace(/\/\*[\s\S]*?\*\//g, '');

/**
 * The declarations of the rule for `selector` in swatchLook.css, inside `@media (forced-colors: active)` or outside
 * it.
 */
function rule(selector: string, forced: boolean): string {
  const at = SWATCH_LOOK.indexOf('@media (forced-colors: active)');
  const part = forced ? SWATCH_LOOK.slice(at) : SWATCH_LOOK.slice(0, at);
  const found = part.split('}').map((each) => each.split('{')).find((parts) => parts.at(-2)?.trim() === selector);
  return found?.at(-1)?.trim() ?? '';
}

describe('the follow option’s look (swatchLook.css)', () => {
  it('is a 44 px target at least, as tall as a swatch, and widens for its text', () => {
    expect(rule('.rp-swatch', false)).toMatch(/block-size: 44px/);
    const follow = rule('.rp-swatch--follow', false);
    expect(follow).toMatch(/min-inline-size: 44px/);
    expect(follow).toMatch(/inline-size: auto/);
    expect(follow).not.toMatch(/block-size/);
  });

  it('draws its focus ring round the whole option, chip and name, and none round its chip alone (2.4.13)', () => {
    // PROBE-282: the radio is the whole option, a swatch's as the follow option's, so one rule rings both.
    expect(rule('.rp-swatches .rp-swatch__radio:focus-visible', false)).toMatch(
      /outline: 2px solid var\(--cds-focus.*outline-offset: 2px/,
    );
    expect(rule('.rp-swatches .rp-swatch__radio:focus-visible', true)).toMatch(/outline-color: Highlight/);
    expect(SWATCH_LOOK).not.toMatch(/\.rp-swatch__chip[^{]*\{[^}]*outline/);
    expect(SWATCH_LOOK).not.toMatch(/focus[^{]*\.rp-swatch__chip/);
  });

  it('its text is system text in forced colours, while its chip keeps the swatches’ forced rules', () => {
    expect(rule('.rp-swatch__text', true)).toMatch(/color: CanvasText/);
    expect(rule('.rp-swatch__text', true)).not.toMatch(/forced-color-adjust: none/);
    expect(rule('.rp-swatch__chip', true)).toMatch(/forced-color-adjust: none/);
  });
});
