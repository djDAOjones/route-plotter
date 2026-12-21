// CORE-12, stage 3: the Timing section drawn to markup (no page, no jsdom), on settings that hold fixed values: its
// controls in reading order, the Fixed length field there only while the length is fixed, the holds over the model's
// own range in tenths of a second and read out in seconds.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Setting } from '../../../editor/kit/controls';
import { CLOCK } from '../model/clock';
import { ClockSection, LENGTH_CHOICES, secondsWords, TENTHS } from './ClockSection';

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
type Length = (typeof LENGTH_CHOICES)[number]['value'];
const drawn = (length: Length, holdAtStartMs = 0, holdAtEndMs = 2000) =>
  renderToStaticMarkup(createElement(ClockSection, { settings: { length: fixed(length), fixedLengthMs: fixed(10_000), holdAtStartMs: fixed(holdAtStartMs), holdAtEndMs: fixed(holdAtEndMs) } })).replace(/ style="[^"]*"/g, "");
const controls = (html: string) => [...html.matchAll(/<(?:button|input|select)[^>]* id="([^"]+)"/g)].map((found) => found[1]);

describe('the Timing section', () => {
  it('says a length of time in seconds, one second in the singular', () => {
    expect(secondsWords(0)).toBe('0 seconds');
    expect(secondsWords(1000)).toBe('1 second');
    expect(secondsWords(1500)).toBe('1.5 seconds');
    expect(secondsWords(1234)).toBe('1.234 seconds');
    expect(secondsWords(10_000)).toBe('10 seconds');
  });

  it('offers every way the model declares of setting the length, and no other', () => {
    expect(LENGTH_CHOICES.map((choice) => choice.value)).toEqual(CLOCK.settings.length.choices);
  });

  it('a hold slider’s positions are tenths of a second, each a whole number of milliseconds', () => {
    for (let position = 0; position <= 100; position += 1) {
      const ms = TENTHS.toValue(position);
      expect(ms).toBe(position * 100);
      expect(Number.isInteger(ms)).toBe(true);
      expect(TENTHS.toPosition(ms)).toBe(position);
    }
  });

  it('while the length is from content, shows no Fixed length field: a control that does nothing is not shown', () => {
    const html = drawn('from content');
    expect(controls(html)).toEqual(['clock-length', 'clock-hold-at-start', 'clock-hold-at-end']);
    expect(html).not.toContain('Fixed length (milliseconds)');
  });

  it('while the length is fixed, shows Fixed length after Scene length, in milliseconds as the model holds it', () => {
    const html = drawn('fixed');
    expect(controls(html)).toEqual(['clock-length', 'clock-fixed-length', 'clock-hold-at-start', 'clock-hold-at-end']);
    expect(html).toMatch(/<label for="clock-fixed-length"[^>]*>Fixed length \(milliseconds\)<\/label>/);
    expect(html).toMatch(/<input id="clock-fixed-length"[^>]*value="10000"/);
    expect(html).toMatch(/<option[^>]*value="fixed" selected="">Fixed length<\/option>/);
  });

  it('gives each hold the model’s own range at its limits, read out in seconds', () => {
    const { holdAtStartMs, holdAtEndMs } = CLOCK.settings;
    const html = drawn('from content', holdAtStartMs.max, holdAtEndMs.min);
    expect(html).toContain(
      [
        `id="clock-hold-at-start" class="setting-slider__input" type="range"`,
        `min="${String(holdAtStartMs.min / 100)}" max="${String(holdAtStartMs.max / 100)}" step="1"`,
        `aria-valuetext="10 seconds" aria-describedby="clock-hold-at-start-value" value="100"`,
      ].join(' '),
    );
    expect(html).toContain(
      [
        `id="clock-hold-at-end" class="setting-slider__input" type="range" min="${String(holdAtEndMs.min / 100)}"`,
        `max="${String(holdAtEndMs.max / 100)}" step="1" aria-valuetext="0 seconds"`,
        `aria-describedby="clock-hold-at-end-value" value="0"`,
      ].join(' '),
    );
    // Each end is labelled with the range's own value there, whatever the thumb holds.
    for (const id of ['clock-hold-at-start', 'clock-hold-at-end']) {
      expect(html).toMatch(new RegExp(`<span class="setting-slider__end">0 seconds</span><input id="${id}"[^>]*/><span class="setting-slider__end">10 seconds</span>`));
    }
  });
});
