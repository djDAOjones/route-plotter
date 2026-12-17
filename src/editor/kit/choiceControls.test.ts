// CORE-12, stage 2: the choice, colour and switch components drawn to markup (as settingControls.test.ts draws the
// slider and the field; no page, no jsdom): each named by its visible label, its help tied by `aria-describedby` and
// never in its name (UI-06 B-06, J-21), and what it shows read from the setting it is handed.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { contrastRatio, radioKey, radioTabStop } from './choices';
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
    // One group: the fieldset is no role of its own, its legend names the swatches' row, the radio group.
    expect(html).toMatch(/<fieldset id="tint" class="cds--fieldset rp-swatches" role="none">/);
    expect(html).toContain(
      '<div class="rp-swatches__row" role="radiogroup" aria-labelledby="tint-legend" ' +
        'aria-describedby="tint-value tint-help">',
    );
    expect(html).toContain('<p id="tint-value" class="cds--form__helper-text">Vermillion, #d55e00</p>');
    expect(html).not.toContain('disabled');
    expect(html).toContain('<legend id="tint-legend" class="cds--label">Colour</legend>');
    expect(html.match(/role="radio"/g)).toHaveLength(2);
    expect(html).toMatch(/aria-checked="true" aria-label="Vermillion"/);
    expect(html).toMatch(/aria-checked="false" aria-label="White"/);
    expect(html).toContain('<p id="tint-help" class="cds--form__helper-text">As route</p>');
  });

  it('a colour no swatch is, or a mix, picks no swatch and says the colour or Mixed; nothing there is held', () => {
    const swatches = [{ hex: '#d55e00', name: 'Vermillion' }];
    const draw = (setting: Setting<string>) => renderToStaticMarkup(createElement(SettingColour, { id: 'tint', labelText: 'Colour', setting, swatches }));
    for (const [setting, words] of [[fixed('#336699'), '#336699'], [fixed<string>(undefined, true), 'Mixed']] as const) {
      const html = draw(setting);
      expect(html).not.toContain('aria-checked="true"');
      expect(html).toContain(`<p id="tint-value" class="cds--form__helper-text">${words}</p>`);
    }
    expect(draw(fixed<string>(undefined))).toMatch(/<fieldset id="tint"[^>]*disabled=""[\s\S]*>Not available<\/p>/);
    expect(draw(fixed<string>(undefined))).toMatch(/role="radio"[^>]*aria-disabled="true"/);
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

// PROBE-282 (WCAG 2.1.1): the swatches are ARIA radios with a roving tabindex, one Tab stop a group, taking native
// radios' keys. Drawn to markup, the Tab stop is read; the keys are radioKey's, which the swatches' handler follows.
describe('a colour’s swatches, one Tab stop with native radios’ keys', () => {
  const swatches = [
    { hex: '#ffffff', name: 'White' },
    { hex: '#d55e00', name: 'Vermillion' },
    { hex: '#0072b2', name: 'Blue' },
  ];
  const stops = (setting: Setting<string>) =>
    [
      ...renderToStaticMarkup(
        createElement(SettingColour, { id: 'tint', labelText: 'Colour', setting, swatches }),
      ).matchAll(/<span role="radio"[^>]*>/g),
    ].map(
      (found) => / tabindex="(-?\d+)"/.exec(found[0])?.[1],
    );

  it('has one radio in the Tab order, the picked one, else the first; none while disabled', () => {
    expect(stops(fixed('#D55E00'))).toEqual(['-1', '0', '-1']);
    expect(stops(fixed('#336699'))).toEqual(['0', '-1', '-1']);
    expect(stops(fixed<string>(undefined, true))).toEqual(['0', '-1', '-1']);
    expect(stops(fixed<string>(undefined))).toEqual(['-1', '-1', '-1']);
    expect([radioTabStop(2), radioTabStop(-1)]).toEqual([2, 0]);
  });

  const press = (key: string, chord: Partial<Record<'altKey' | 'ctrlKey' | 'metaKey', boolean>> = {}) => ({
    key,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    ...chord,
  });

  it(
    'the arrows move to the next or the one before, round at the ends, and pick it; Home and End the first and last',
    () => {
      expect(radioKey(press('ArrowRight'), 0, 3, false)).toEqual({ focus: 1, pick: 1 });
      // Sub-chat 284: a key an input method is composing with is not the group's.
      expect(radioKey({ ...press('ArrowRight'), isComposing: true }, 0, 3, false)).toBeNull();
      expect(radioKey({ ...press(' '), keyCode: 229 }, 0, 3, false)).toBeNull();
      expect(radioKey({ ...press('Home'), nativeEvent: { isComposing: true } }, 2, 3, false)).toBeNull();
      expect(radioKey(press('ArrowDown'), 2, 3, false)).toEqual({ focus: 0, pick: 0 });
      expect(radioKey(press('ArrowLeft'), 0, 3, false)).toEqual({ focus: 2, pick: 2 });
      expect(radioKey(press('ArrowUp'), 2, 3, false)).toEqual({ focus: 1, pick: 1 });
      expect(radioKey(press('Home'), 2, 3, false)).toEqual({ focus: 0, pick: 0 });
      expect(radioKey(press('End'), 0, 3, false)).toEqual({ focus: 2, pick: 2 });
    },
  );

  it('Space picks the radio focused and moves nothing', () => {
    expect(radioKey(press(' '), 1, 3, false)).toEqual({ focus: null, pick: 1 });
  });

  it('leaves every other key and chord to the page, and takes no key while disabled', () => {
    expect(radioKey(press('Tab'), 1, 3, false)).toBeNull();
    expect(radioKey(press('Enter'), 1, 3, false)).toBeNull();
    expect(radioKey(press('z', { metaKey: true }), 1, 3, false)).toBeNull();
    expect(radioKey(press('ArrowRight', { ctrlKey: true }), 1, 3, false)).toBeNull();
    expect(radioKey(press('ArrowRight', { altKey: true }), 1, 3, false)).toBeNull();
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' '])
      expect(radioKey(press(key), 1, 3, true)).toBeNull();
  });

  it('the handler follows radioKey, takes what it acts on, and a click picks only while enabled', () => {
    const text = readText(new URL('SettingColour.tsx', import.meta.url));
    expect(text).toMatch(/const act = radioKey\(event, at, options\.length, disabled\);\s+if \(act === null\) return;[\s\S]*?event\.preventDefault\(\);/);
    expect(text).toMatch(/onClick=\{\(\) => \{\s+if \(disabled\) return;/);
    expect(text).toMatch(/onMouseDown=\{\(event\) => \{[\s\S]*?if \(disabled\) event\.preventDefault\(\);/);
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
    const picked = rule('.rp-swatch__radio[aria-checked="true"] .rp-swatch__chip', false);
    const focus = rule('.rp-swatches .rp-swatch__radio:focus-visible', false);
    expect(picked).toMatch(/box-shadow: inset/);
    expect(focus).toMatch(/outline: 2px solid var\(--cds-focus/);
    const painted = (each: string) => new Set([...each.matchAll(PROPERTY)].map((match) => (match[1] ?? '').split('-')[0]));
    expect([...painted(picked)].filter((each) => painted(focus).has(each))).toEqual([]);
  });

  it('forced colours keep the swatch’s colour, its picked ring and a focus ring in system colours', () => {
    expect(rule('.rp-swatch__chip', true)).toMatch(/forced-color-adjust: none/);
    expect(rule('.rp-swatch__radio[aria-checked="true"] .rp-swatch__chip', true)).toMatch(/CanvasText/);
    expect(rule('.rp-swatches .rp-swatch__radio:focus-visible', true)).toMatch(/outline-color: Highlight/);
  });
});

// CORE-12 stage 7, UI-06 B-13: choices.test.ts measures the token; this holds the stylesheet the swatch is drawn by to
// it. The edge a swatch is seen by is the radio's own, 2 px of border-inverse, whose fallback is the colour measured at
// 3:1 or more on Carbon's surfaces; the chip inside draws no edge of its own (v3's 1.52:1 chip edge), and the picked
// ring is border-inverse too. In forced colours the edge is CanvasText. The pixels as a browser draws them are not
// measured here.
describe('a swatch’s edge as its stylesheet draws it (UI-06 B-13)', () => {
  it('is the radio’s 2 px of border-inverse, 3:1 or more on Carbon’s surfaces, and the chip draws none', () => {
    const edge = /(?:^|;)\s*border:\s*2px solid var\(--cds-border-inverse, (#[0-9a-f]{6})\)\s*(?:;|$)/.exec(
      rule('.rp-swatch__radio', false),
    );
    expect(edge?.[1]).toBe('#161616');
    for (const surface of ['#ffffff', '#f4f4f4', '#e8e8e8']) {
      expect(contrastRatio(edge?.[1] ?? '#ffffff', surface), surface).toBeGreaterThanOrEqual(3);
    }
    expect(rule('.rp-swatch__chip', false)).not.toMatch(/border/);
    expect(rule('.rp-swatch__radio[aria-checked="true"] .rp-swatch__chip', false)).toMatch(
      /inset 0 0 0 4px var\(--cds-border-inverse, #161616\)/,
    );
    expect(rule('.rp-swatch__radio', true)).toMatch(/border-color: CanvasText/);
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
