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
import { Switch } from './Switch';

function fixed<V>(value: V | undefined, mixed = false): Setting<V> {
  return { read: () => value, mixed: () => mixed, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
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
      createElement(SettingChoice<'dot' | 'flag'>, { id: 'style', labelText: 'Style', setting: fixed<'dot' | 'flag'>(undefined, true), choices: CHOICES }),
    );
    expect(html).toMatch(/<option[^>]*value="" disabled=""[^>]*>Mixed<\/option>/);
  });

  it('a choice with nothing there says Not available, never Mixed', () => {
    const html = renderToStaticMarkup(
      createElement(SettingChoice<'dot' | 'flag'>, { id: 'style', labelText: 'Style', setting: fixed<'dot' | 'flag'>(undefined), choices: CHOICES }),
    );
    expect(html).toMatch(/<option[^>]*value="" disabled=""[^>]*>Not available<\/option>/);
    expect(html).not.toContain('Mixed');
  });

  it('a colour is a named group of named swatch radios, the held one checked, its help described', () => {
    const swatches = [
      { hex: '#ffffff', name: 'White' },
      { hex: '#d55e00', name: 'Vermillion' },
    ];
    const html = renderToStaticMarkup(
      createElement(SettingColour, { id: 'tint', labelText: 'Colour', setting: fixed('#D55E00'), swatches, help: 'As route' }),
    );
    expect(html).toMatch(/<fieldset id="tint"[^>]*aria-describedby="tint-value tint-help"/);
    expect(html).toContain('<p id="tint-value" class="cds--form__helper-text">Vermillion, #d55e00</p>');
    expect(html).not.toContain('disabled');
    expect(html).toContain('<legend class="cds--label">Colour</legend>');
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).toMatch(/aria-label="Vermillion"[^>]*checked=""/);
    expect(html).not.toMatch(/aria-label="White"[^>]*checked=""/);
    expect(html).toContain('<p id="tint-help" class="cds--form__helper-text">As route</p>');
  });

  it('a colour no swatch is, or a mix, picks no swatch and says the colour or Mixed; nothing there is held', () => {
    const swatches = [{ hex: '#d55e00', name: 'Vermillion' }];
    const draw = (setting: Setting<string>) => renderToStaticMarkup(createElement(SettingColour, { id: 'tint', labelText: 'Colour', setting, swatches }));
    for (const [setting, words] of [[fixed('#336699'), '#336699'], [fixed<string>(undefined, true), 'Mixed']] as const) {
      const html = draw(setting);
      expect(html).not.toContain('checked');
      expect(html).toContain(`<p id="tint-value" class="cds--form__helper-text">${words}</p>`);
    }
    expect(draw(fixed<string>(undefined))).toMatch(/<fieldset id="tint"[^>]*disabled=""[\s\S]*>Not available<\/p>/);
  });

  it('a switch shows the setting held, on, with its help described', () => {
    const html = renderToStaticMarkup(
      createElement(SettingSwitch, { id: 'loop', labelText: 'Loop', help: 'As route', setting: fixed(true) }),
    );
    expect(html).toMatch(/role="switch"[^>]*aria-checked="true"|aria-checked="true"[^>]*role="switch"/);
    expect(html).toContain('aria-describedby="loop-help"');
    expect(html).not.toContain('Mixed');
  });

  it('a switch over stops that differ says Mixed, not Off, read with it, and can still be pressed', () => {
    const html = renderToStaticMarkup(createElement(SettingSwitch, { id: 'loop', labelText: 'Loop', help: 'As route', setting: fixed<boolean>(undefined, true) }));
    expect(html).toContain('aria-describedby="loop-help loop-state"');
    expect(html).toContain('<span id="loop-state" class="cds--visually-hidden">Mixed</span>');
    expect(html).not.toMatch(/>Off</);
    expect(html).not.toContain('disabled');
  });

  it('a switch with nothing there says Not available and is held', () => {
    const html = renderToStaticMarkup(createElement(SettingSwitch, { id: 'loop', labelText: 'Loop', help: 'As route', setting: fixed<boolean>(undefined) }));
    expect(html).toContain('>Not available</span>');
    expect(html).toMatch(/<button[^>]*disabled=""/);
    expect(html).not.toMatch(/>Off</);
  });

  it('a switch shows a refusal’s words under it, read with it', () => {
    const html = renderToStaticMarkup(createElement(Switch, { id: 's', labelText: 'Loop', help: 'As route', on: false, onChange: () => undefined, problem: 'No.' }));
    expect(html).toContain('aria-describedby="s-help s-problem"');
    expect(html).toContain('<p id="s-problem" class="cds--form-requirement">No.</p>');
  });
});

// The tests run in Node, where Vitest hands a stylesheet in empty; Node reads the file itself (no Node types here).
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readText(url: URL): string {
  if (typeof fsModule !== 'object' || fsModule === null || !('readFileSync' in fsModule) || typeof fsModule.readFileSync !== 'function') return '';
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}
const SWATCH_LOOK = readText(new URL('swatchLook.css', import.meta.url));

/** The declarations of the rule for `selector` in swatchLook.css, inside `@media (forced-colors: active)` or outside it. */
function rule(selector: string, forced: boolean): string {
  const css = SWATCH_LOOK.replace(/\/\*[\s\S]*?\*\//g, '');
  const at = css.indexOf('@media (forced-colors: active)');
  const part = forced ? css.slice(at) : css.slice(0, at);
  const found = part.split('}').map((each) => each.split('{')).find((parts) => parts.at(-2)?.trim() === selector);
  return found?.at(-1)?.trim() ?? '';
}

const PROPERTY = /([a-z-]+)\s*:/g;

describe('a swatch picked and focused (swatchLook.css)', () => {
  it('picked and focus paint apart, so a picked swatch with focus shows both', () => {
    const picked = rule('.rp-swatch input:checked + .rp-swatch__chip', false);
    const focus = rule('.rp-swatch input:focus-visible + .rp-swatch__chip', false);
    expect(picked).toMatch(/box-shadow: inset/);
    expect(focus).toMatch(/outline: 2px solid var\(--cds-focus/);
    const painted = (each: string) => new Set([...each.matchAll(PROPERTY)].map((match) => (match[1] ?? '').split('-')[0]));
    expect([...painted(picked)].filter((each) => painted(focus).has(each))).toEqual([]);
  });

  it('forced colours keep the swatch’s colour, its picked ring and a focus ring in system colours', () => {
    expect(rule('.rp-swatch__chip', true)).toMatch(/forced-color-adjust: none/);
    expect(rule('.rp-swatch input:checked + .rp-swatch__chip', true)).toMatch(/CanvasText/);
    expect(rule('.rp-swatch input:focus-visible + .rp-swatch__chip', true)).toMatch(/outline-color: Highlight/);
  });
});

describe('the choice, colour and switch draw from one snapshot of the value and the mix', () => {
  it('each subscribes with heldOf, so a mix that ends or comes back with no value to show redraws it', () => {
    for (const file of ['SettingChoice.tsx', 'SettingColour.tsx', 'SettingSwitch.tsx']) {
      const text = readText(new URL(file, import.meta.url));
      expect(text, file).toMatch(/useMemo\(\(\) => heldOf\(setting\), \[setting\]\)/);
      expect(text, file).not.toMatch(/setting\.read\(\)|setting\.mixed/);
    }
  });
});

// CORE-12.A40, A41 (the owner's objection to CORE-12.A13): the switch presses through pressSwitch (choices.test.ts
// proves it says a refusal once), handed the announcer the panel gives its number fields.
describe('the switch says its refusal through the panel’s announcer', () => {
  it('reads FieldAnnouncer and hands it, with the words showing, to pressSwitch', () => {
    const text = readText(new URL('SettingSwitch.tsx', import.meta.url));
    expect(text).toMatch(/const announce = useContext\(FieldAnnouncer\);/);
    expect(text).toMatch(/onChange=\{\(next\) => setProblem\(pressSwitch\(toggle, next, problem, announce\)\)\}/);
  });
});
