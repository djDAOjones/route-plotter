// CORE-12, stage 3: the Video export section drawn to markup (no page, no jsdom), on settings that hold fixed values:
// one control for each field the model declares, each named by its visible label, the frame rate over the model's own
// range. CORE-08 stage 4: Video size before them, the width and height as one choice, and the sizes it offers.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Setting } from '../../../editor/kit/controls';
import { EXPORT } from '../model/export';
import { EXPORT_SECTION_WORDS, ExportSection, sizeChoices } from './ExportSection';

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
const drawn = (width: number, height: number, frameRate: number, picture: `${number}x${number}` | null = null) =>
  renderToStaticMarkup(createElement(ExportSection, {
    settings: { width: fixed(width), height: fixed(height), frameRate: fixed(frameRate), textLabels: fixed(true) },
    size: fixed<`${number}x${number}`>(`${width}x${height}`),
    pictureSize: { read: () => picture, subscribe: () => () => undefined },
  })).replace(/ style="[^"]*"/g, '');

describe('the Video export section', () => {
  it('draws Video size, then one control for each field the model declares, in reading order', () => {
    const html = drawn(1920, 1080, 25);
    const ids = [...html.matchAll(/<(?:button|input|select)[^>]* id="([^"]+)"/g)].map((found) => found[1]);
    expect(ids).toEqual(['export-size', 'export-width', 'export-height', 'export-frame-rate', 'export-text-labels']);
    expect(ids.length - 1).toBe(Object.keys(EXPORT.settings).length);
    expect(html).toMatch(/<label[^>]*for="export-size"[^>]*>Video size<\/label>/);
    expect(html).toMatch(/<label for="export-width"[^>]*>Width \(pixels\)<\/label>/);
    expect(html).toMatch(/<label for="export-height"[^>]*>Height \(pixels\)<\/label>/);
    expect(html).toMatch(/<label[^>]*for="export-frame-rate"[^>]*>Frames a second<\/label>/);
    expect(html).toContain('Text labels');
    expect(html).toContain(EXPORT_SECTION_WORDS.textLabelsHelp);
    expect(html).toContain(EXPORT_SECTION_WORDS.withoutImage);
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

describe('the sizes Video size offers', () => {
  const PRESETS = ['1920 by 1080 (16:9)', '1080 by 1080 (1:1)', '1080 by 1920 (9:16)'];
  const texts = (...asked: Parameters<typeof sizeChoices>) => sizeChoices(...asked).map(({ text }) => text);

  it('are the three presets alone, with no picture and one of them held', () => {
    expect(texts('1920x1080', null)).toEqual(PRESETS);
    expect(sizeChoices('1920x1080', null).map(({ value }) => value)).toEqual(['1920x1080', '1080x1080', '1080x1920']);
  });

  it('gain the picture’s own size, held or not; a preset that is the picture’s size says so instead', () => {
    expect(texts('1920x1080', '1600x900')).toEqual([...PRESETS, '1600 by 900 (as the image)']);
    expect(texts('1600x900', '1600x900')).toEqual([...PRESETS, '1600 by 900 (as the image)']);
    expect(texts('1920x1080', '3508x4961')).toEqual([...PRESETS, '3054 by 4320 (the image’s shape)']);
    expect(texts('1600x900', '1080x1080')).toEqual([
      '1920 by 1080 (16:9)', '1080 by 1080 (1:1, as the image)', '1080 by 1920 (9:16)', '1600 by 900 (custom)',
    ]);
    expect(texts('1920x1080', '8000x10')).toEqual(PRESETS);
  });

  it('gain any other size only while it is held, so the one held is always there, and each only once', () => {
    expect(texts('1000x500', null)).toEqual([...PRESETS, '1000 by 500 (custom)']);
    for (const held of ['1920x1080', '1080x1920', '1000x500', '1600x900'] as const) {
      for (const picture of [null, '1600x900', '1920x1080', '4000x4000'] as const) {
        const values = sizeChoices(held, picture).map(({ value }) => value);
        expect(values.filter((value) => value === held)).toHaveLength(1);
        expect(new Set(values).size).toBe(values.length);
      }
    }
  });
});
