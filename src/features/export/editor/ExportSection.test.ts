// CORE-12, stage 3: the Video export section drawn to markup (no page, no jsdom), on settings that hold fixed values:
// one control for each field the model declares and no other, each named by its visible label, the frame rate over the
// model's own range.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Setting } from '../../../editor/kit/controls';
import { EXPORT } from '../model/export';
import { ExportSection } from './ExportSection';

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
const drawn = (width: number, height: number, frameRate: number) =>
  renderToStaticMarkup(createElement(ExportSection, { settings: { width: fixed(width), height: fixed(height), frameRate: fixed(frameRate) } })).replace(/ style="[^"]*"/g, "");

describe('the Video export section', () => {
  it('draws Width, Height and Frames a second in that order: one control for each field the model declares', () => {
    const html = drawn(1920, 1080, 25);
    const ids = [...html.matchAll(/<(?:button|input|select)[^>]* id="([^"]+)"/g)].map((found) => found[1]);
    expect(ids).toEqual(['export-width', 'export-height', 'export-frame-rate']);
    expect(ids.length).toBe(Object.keys(EXPORT.settings).length);
    expect(html).toMatch(/<label for="export-width"[^>]*>Width \(pixels\)<\/label>/);
    expect(html).toMatch(/<label for="export-height"[^>]*>Height \(pixels\)<\/label>/);
    expect(html).toMatch(/<label[^>]*for="export-frame-rate"[^>]*>Frames a second<\/label>/);
  });

  it('shows the size held at its limits, as typed text the browser does not correct', () => {
    const { width, height } = EXPORT.settings;
    const html = drawn(width.max, height.min, 25);
    // Carbon's large size, 48 px, over the house's 44 px target (FINDING-264): the class is the kit's field asking for it.
    expect(html).toContain(`<input id="export-width" type="text" class="cds--text-input cds--text-input--lg cds--layout--size-lg" inputMode="decimal" value="${String(width.max)}"/>`);
    expect(html).toContain(`<input id="export-height" type="text" class="cds--text-input cds--text-input--lg cds--layout--size-lg" inputMode="decimal" value="${String(height.min)}"/>`);
  });

  it('gives the frame rate the model’s own range, at each limit', () => {
    const { frameRate } = EXPORT.settings;
    for (const held of [frameRate.min, frameRate.max]) {
      expect(drawn(1920, 1080, held)).toContain(
        [
          `id="export-frame-rate" class="setting-slider__input" type="range" min="${String(frameRate.min)}"`,
          `max="${String(frameRate.max)}" step="1" aria-valuetext="${String(held)}"`,
          `aria-describedby="export-frame-rate-value" value="${String(held)}"`,
        ].join(' '),
      );
    }
  });
});
