// CORE-12, stage 4: the Line section drawn to markup (no page, no jsdom), on settings that hold fixed values, as the
// Timing section's test draws it: on a new route, its four controls in reading order; Trail length there only while
// the line appears as a trail, over the model's own range in hundredths and read out as a percent of the route; no
// control for the line's shape, amplitude or frequency. The focus hand-over as Trail length goes is proved on its own
// function, with stand-ins for the page, in the kit (src/editor/kit/handFocus.test.ts); the page's run proves it on a
// page.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newRoute, type Route } from '../../../core/model/scene';
import type { Setting } from '../../../editor/kit/controls';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { LINE } from '../model/line';
import {
  APPEARANCE_CHOICES,
  DASH_CHOICES,
  HUNDREDTHS,
  LineSection,
  percentWords,
  pixelsWords,
  trailWords,
} from './LineSection';

type Values = Route['settings']['line'];

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
/** A new route's line, as the model makes it. */
const NEW: Values = newRoute(() => 'route-1').settings.line;
/**
 * The section's markup on `line`, its inline styles left out unless `styled` (a swatch's chip shows its colour by
 * one).
 */
const drawn = (line: Partial<Values> = {}, styled = false) => {
  const values: Values = { ...NEW, ...line };
  const settings = {
    colour: fixed(values.colour),
    thickness: fixed(values.thickness),
    appearance: fixed(values.appearance),
    trailLength: fixed(values.trailLength),
    dash: fixed(values.dash),
    shape: fixed(values.shape),
    amplitude: fixed(values.amplitude),
    frequency: fixed(values.frequency),
  };
  const html = renderToStaticMarkup(createElement(LineSection, { settings }));
  return styled ? html : html.replace(/ style="[^"]*"/g, '');
};
/** The ids of the section's controls in reading order: a group of swatches, a slider, a select. */
const controls = (html: string) =>
  [...html.matchAll(/<(?:fieldset|input|select) id="([^"]+)"/g)].map((found) => found[1]);

describe('the Line section', () => {
  it('on a new route shows four controls in reading order: Colour, Width, Dash and Appearance', () => {
    const html = drawn();
    expect(controls(html)).toEqual(['line-colour', 'line-width', 'line-dash', 'line-appearance']);
    expect(html).toMatch(/<legend[^>]*>Colour<\/legend>/);
    expect(html).toMatch(/<label[^>]*for="line-width"[^>]*>Width<\/label>/);
    expect(html).toMatch(/<label[^>]*for="line-dash"[^>]*>Dash<\/label>/);
    expect(html).toMatch(/<label[^>]*for="line-appearance"[^>]*>Appearance<\/label>/);
  });

  it('offers the Okabe-Ito eight as the colour’s swatches, the new route’s vermillion picked', () => {
    const html = drawn({}, true);
    // Each radio with its chip, which is filled with its colour.
    const radios = [...html.matchAll(/<span role="radio"[^>]*><span class="rp-swatch__chip"[^>]*><\/span>/g)].map(
      (found) => found[0],
    );
    const attribute = (tag: string, name: string) => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];
    const hex = (tag: string) => /background-color:(#[0-9a-f]{6})/i.exec(tag)?.[1];
    expect(radios.map((tag) => ({ hex: hex(tag), name: attribute(tag, 'aria-label') }))).toEqual(OKABE_ITO);
    expect(new Set(OKABE_ITO.map((swatch) => swatch.hex.toLowerCase())).size).toBe(8);
    expect(
      radios.filter((tag) => tag.includes('aria-checked="true"')).map((tag) => attribute(tag, 'aria-label')),
    ).toEqual(['Vermillion']);
  });

  it('gives Width the model’s own thickness range in whole pixels, read out in pixels', () => {
    const html = drawn({ thickness: 1 });
    expect(html).toContain(
      `id="line-width" class="setting-slider__input" type="range" min="${String(LINE.settings.thickness.min)}" ` +
        `max="${String(LINE.settings.thickness.max)}" step="1" aria-valuetext="1 pixel" ` +
        'aria-describedby="line-width-value" value="1"',
    );
    expect(html).toMatch(/<span class="setting-slider__end">1 pixel<\/span><input id="line-width"[^>]*\/><span class="setting-slider__end">40 pixels<\/span>/);
    expect(pixelsWords(3)).toBe('3 pixels');
  });

  it('offers every dash and every appearance the model declares, and no other, in its words', () => {
    expect(DASH_CHOICES.map((choice) => choice.value)).toEqual(LINE.settings.dash.choices);
    expect(APPEARANCE_CHOICES.map((choice) => choice.value)).toEqual(LINE.settings.appearance.choices);
    const html = drawn();
    for (const { value, text } of [...DASH_CHOICES, ...APPEARANCE_CHOICES])
      expect(html).toContain(
        `value="${value}"${value === 'solid' || value === 'grows' ? ' selected=""' : ''}>${text}</option>`,
      );
  });

  it('shows Trail length only while the line appears as a trail, after Appearance', () => {
    for (const { value } of APPEARANCE_CHOICES) {
      const html = drawn({ appearance: value });
      const ids = controls(html);
      if (value === 'trail')
        expect(ids).toEqual(['line-colour', 'line-width', 'line-dash', 'line-appearance', 'line-trail-length']);
      else {
        expect(ids, value).not.toContain('line-trail-length');
        expect(html, value).not.toContain('Trail length');
      }
    }
  });

  it(
    'gives Trail length the model’s own range in hundredths, read out as a percent of the route, ' +
      'its ends as bare percents',
    () => {
      const { min, max } = LINE.settings.trailLength;
      const html = drawn({ appearance: 'trail', trailLength: 0.2 });
      expect(html).toContain(
        `id="line-trail-length" class="setting-slider__input" type="range" min="${String(min * 100)}" ` +
          `max="${String(max * 100)}" step="1" aria-valuetext="20% of the route" ` +
          'aria-describedby="line-trail-length-value" value="20"',
      );
      const ends = '<span class="setting-slider__end">4%</span><input id="line-trail-length" [^>]*/>'
        + '<span class="setting-slider__end">80%</span>';
      expect(html).toMatch(new RegExp(ends));
      expect(trailWords(1)).toBe('100% of the route');
      expect(percentWords(0.04)).toBe('4%');
      for (let position = min * 100; position <= max * 100; position += 1) {
        const times = HUNDREDTHS.toValue(position);
        expect(times).toBe(position / 100);
        expect(HUNDREDTHS.toPosition(times)).toBe(position);
      }
    },
  );

  it('shows no control for the line’s shape, amplitude or frequency, under any appearance', () => {
    for (const { value } of APPEARANCE_CHOICES) {
      const html = drawn({ appearance: value, shape: 'squiggle' });
      expect(html).not.toMatch(/shape|amplitude|frequency|Shape|Amplitude|Frequency|squiggle/);
    }
  });
});
