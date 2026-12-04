// CORE-12, stage 2: the choice, colour and switch components drawn to markup (as settingControls.test.ts draws the
// slider and the field; no page, no jsdom): each named by its visible label, its help tied by `aria-describedby` and
// never in its name (UI-06 B-06, J-21), and what it shows read from the setting it is handed.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Setting } from './controls';
import { SettingChoice } from './SettingChoice';
import { SettingColour } from './SettingColour';
import { SettingSwitch } from './SettingSwitch';

function fixed<V>(value: V | undefined): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}

const CHOICES = [
  { value: 'dot', text: 'Dot' },
  { value: 'flag', text: 'Flag' },
] as const;

describe('the choice, colour and switch components', () => {
  it('a choice is Carbon’s large select, the word held picked, its help described and not named', () => {
    const html = renderToStaticMarkup(
      createElement(SettingChoice<'dot' | 'flag'>, { id: 'style', labelText: 'Style', setting: fixed<'dot' | 'flag'>('flag'), choices: CHOICES, help: 'As route' }),
    );
    expect(html).toMatch(/<label for="style"[^>]*>Style<\/label>/);
    expect(html).toContain('cds--select--lg');
    expect(html).toMatch(/<option[^>]*value="flag"[^>]*selected=""/);
    expect(html).toMatch(/aria-describedby="[^"]+"/);
    expect(html).not.toContain('Mixed');
  });

  it('a choice over stops that differ shows "Mixed", which cannot be picked', () => {
    const html = renderToStaticMarkup(
      createElement(SettingChoice<'dot' | 'flag'>, { id: 'style', labelText: 'Style', setting: fixed<'dot' | 'flag'>(undefined), choices: CHOICES }),
    );
    expect(html).toMatch(/<option[^>]*disabled=""[^>]*>Mixed<\/option>|<option[^>]*value=""[^>]*disabled=""/);
  });

  it('a colour is a named group of named swatch radios, the held one checked, its help described', () => {
    const swatches = [
      { hex: '#ffffff', name: 'White' },
      { hex: '#d55e00', name: 'Vermillion' },
    ];
    const html = renderToStaticMarkup(
      createElement(SettingColour, { id: 'tint', labelText: 'Colour', setting: fixed('#D55E00'), swatches, help: 'As route' }),
    );
    expect(html).toMatch(/<fieldset id="tint"[^>]*aria-describedby="tint-help"/);
    expect(html).toContain('<legend class="cds--label">Colour</legend>');
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).toMatch(/aria-label="Vermillion"[^>]*checked=""/);
    expect(html).not.toMatch(/aria-label="White"[^>]*checked=""/);
    expect(html).toContain('<p id="tint-help" class="cds--form__helper-text">As route</p>');
  });

  it('a switch shows the setting held, on, with its help described', () => {
    const html = renderToStaticMarkup(
      createElement(SettingSwitch, { id: 'loop', labelText: 'Loop', help: 'As route', setting: fixed(true) }),
    );
    expect(html).toMatch(/role="switch"[^>]*aria-checked="true"|aria-checked="true"[^>]*role="switch"/);
    expect(html).toContain('aria-describedby="loop-help"');
  });
});
