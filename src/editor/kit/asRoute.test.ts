// CORE-12, stage 5a: the kit's line under a number field (`help`), its "Mixed" line for stops that differ, and the
// faint "as route" style (`asRoute`, CORE-12.A59, A60) on the field, the choice, the colour and the slider, drawn to
// markup (no page, no jsdom): the line tied by `aria-describedby`, the error in its place while refused; the class on
// the value's element only when asked, every existing caller's markup as it was; and the look in `text-secondary`,
// fighting nothing in forced colours.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MIXED } from './choices';
import { createNumberField, type Setting } from './controls';
import { SettingChoice } from './SettingChoice';
import { SettingColour } from './SettingColour';
import { NumberFieldView, SettingField } from './SettingField';
import { SettingSlider } from './SettingSlider';

function fixed<V>(value: V | undefined, mixed = false): Setting<V> {
  return {
    read: () => value,
    mixed: () => mixed,
    subscribe: () => () => undefined,
    begin: () => ({ ok: false, why: 'unused' }),
  };
}

const field = (props: { setting: Setting; help?: string; asRoute?: boolean }) =>
  renderToStaticMarkup(createElement(SettingField, { id: 'pause', labelText: 'Pause (seconds)', ...props }));
/** The `<input>` of a drawn field. */
const input = (html: string) => /<input [^>]*>/.exec(html)?.[0] ?? '';

describe('a number field’s line (help) and its mix', () => {
  it('draws the line as Carbon’s helper text, tied to the input by aria-describedby, not in its name', () => {
    const html = field({ setting: fixed(1.5), help: 'As route' });
    expect(html).toContain('<div id="pause-helper-text" class="cds--form__helper-text" dir="auto">As route</div>');
    expect(input(html)).toContain('aria-describedby="pause-helper-text"');
    expect(html).toMatch(/<label for="pause" class="cds--label" dir="auto">Pause \(seconds\)<\/label>/);
  });

  it('with no line, draws as before: no helper, nothing described at rest', () => {
    const html = field({ setting: fixed(1.5) });
    expect(html).not.toContain('helper-text');
    expect(input(html)).not.toContain('aria-describedby');
    expect(html).toContain('<div class="cds--form-item rp-number-field cds--text-input-wrapper">');
  });

  it('stops that differ: the field is empty with "Mixed" as its line, in place of any other line', () => {
    for (const help of [undefined, 'As route']) {
      const html = field({ setting: fixed<number>(undefined, true), ...(help === undefined ? {} : { help }) });
      expect(input(html)).toContain('value=""');
      expect(html).toContain(`<div id="pause-helper-text" class="cds--form__helper-text" dir="auto">${MIXED}</div>`);
      expect(input(html)).toContain('aria-describedby="pause-helper-text"');
    }
  });

  it('a setting gone (no mix) is empty with no "Mixed"', () => {
    const html = field({ setting: fixed<number>(undefined, false) });
    expect(input(html)).toContain('value=""');
    expect(html).not.toContain(MIXED);
  });

  it('refused, the input is described by the error, which Carbon draws in the line’s place', () => {
    const setting: Setting = {
      read: () => 1.5,
      subscribe: () => () => undefined,
      begin: () => ({ ok: false, why: 'A pause is 0 to 600 seconds (10 minutes).' }),
    };
    const logic = createNumberField(setting);
    logic.type('700');
    logic.commit();
    const html = renderToStaticMarkup(
      createElement(NumberFieldView, { id: 'pause', labelText: 'Pause (seconds)', field: logic, help: 'As route' }),
    );
    expect(input(html)).toContain('aria-describedby="pause-error-msg"');
    expect(html).toContain('id="pause-error-msg"');
    expect(html).toContain('A pause is 0 to 600 seconds (10 minutes).');
  });
});

describe('the faint "as route" style on the kit’s controls (asRoute)', () => {
  it('a number field: rp-as-route on Carbon’s form item, whose input the look colours', () => {
    const html = field({ setting: fixed(4), help: 'As route', asRoute: true });
    expect(html).toContain('<div class="cds--form-item rp-number-field rp-as-route cds--text-input-wrapper">');
    expect(field({ setting: fixed(4), asRoute: false })).not.toContain('rp-as-route');
  });

  it('a choice: rp-as-route on Carbon’s form item, whose select the look colours; none unless asked', () => {
    const choices = [{ value: 'dot', text: 'Dot' }] as const;
    const draw = (asRoute?: boolean) =>
      renderToStaticMarkup(
        createElement(SettingChoice<'dot'>, {
          id: 'marker-style',
          labelText: 'Marker',
          setting: fixed<'dot'>('dot'),
          choices,
          help: 'As route',
          ...(asRoute === undefined ? {} : { asRoute }),
        }),
      );
    expect(draw(true)).toMatch(/^<div class="cds--form-item rp-as-route"><div class="cds--select/);
    expect(draw()).toMatch(/^<div class="cds--form-item"><div class="cds--select/);
  });

  it('a colour: rp-as-route on its value line alone; none unless asked', () => {
    const swatches = [{ hex: '#d55e00', name: 'Vermillion' }];
    const draw = (asRoute?: boolean) =>
      renderToStaticMarkup(
        createElement(SettingColour, {
          id: 'marker-colour',
          labelText: 'Marker colour',
          setting: fixed('#d55e00'),
          swatches,
          help: 'As route',
          ...(asRoute === undefined ? {} : { asRoute }),
        }),
      );
    // WALK-291, W-4: one line, its words the help's, so no second paragraph stands under it with no space between.
    expect(draw(true)).toContain('<p id="marker-colour-value" class="cds--form__helper-text rp-as-route">As route</p>');
    expect(draw(true)).not.toContain('marker-colour-help');
    expect(draw(true)).toContain('aria-describedby="marker-colour-value"');
    expect(draw()).toContain('<p id="marker-colour-value" class="cds--form__helper-text">Vermillion, #d55e00</p>');
    expect(draw()).not.toContain('rp-as-route');
  });

  const slider = 'a slider: rp-as-route on its input (the knob), and its line tied by aria-describedby';
  it(`${slider}; neither unless asked`, () => {
    const draw = (extra: { help?: string; asRoute?: boolean }) =>
      renderToStaticMarkup(
        createElement(SettingSlider, {
          id: 'turn',
          labelText: 'Marker angle',
          setting: fixed(0),
          min: -180,
          max: 180,
          step: 1,
          ...extra,
        }),
      );
    const html = draw({ help: 'As route', asRoute: true });
    expect(input(html)).toContain('class="setting-slider__input rp-as-route"');
    expect(input(html)).toContain('aria-describedby="turn-value turn-help"');
    expect(html).toContain('<p id="turn-help" class="cds--form__helper-text">As route</p></div>');
    const plain = draw({});
    expect(input(plain)).toContain('class="setting-slider__input"');
    expect(input(plain)).toContain('aria-describedby="turn-value"');
    expect(plain).not.toMatch(/rp-as-route|turn-help/);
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
  ) {
    return '';
  }
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}
const uncommented = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('the faint look (settingFieldLook.css, settingSliderLook.css)', () => {
  const field = uncommented(readText(new URL('settingFieldLook.css', import.meta.url)));
  const slider = uncommented(readText(new URL('settingSliderLook.css', import.meta.url)));

  it('colours only the value’s element in Carbon’s text-secondary, which the theme makes #393939', () => {
    expect(field).toMatch(
      new RegExp(
        /\.cds--form-item\.rp-as-route \.cds--text-input,\s*\.cds--form-item\.rp-as-route \.cds--select-input,/.source +
          /\s*\.rp-swatches \.cds--form__helper-text\.rp-as-route \{\s*color: var\(--cds-text-secondary\);\s*\}/.source,
      ),
    );
    const theme = readText(new URL('../../ui/theme.scss', import.meta.url));
    expect(theme).toMatch(/text-secondary:\s*#393939/);
  });

  const forced = 'fights nothing in forced colours: no forced-color-adjust in the field look';
  it(`${forced}, the knob’s faint step unforced only`, () => {
    expect(field).not.toContain('forced-color-adjust');
    expect(slider).toMatch(
      new RegExp(
        /@media \(forced-colors: none\) \{\s*\.setting-slider__input\.rp-as-route:not\(:focus\) \{\s*/.source +
          /--knob: var\(--cds-text-secondary\);\s*\}\s*\}/.source,
      ),
    );
  });
});
