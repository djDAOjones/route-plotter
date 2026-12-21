// CORE-12, stage 3: the Background section drawn to markup (no page, no jsdom), on settings that hold fixed values:
// its three controls in reading order, each named by its visible label, its ranges the model's own, the tint read out
// in words, and the switch's help tied to the switch and read with it (UI-06 J-04: no helper text nothing points at).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Setting } from '../../../editor/kit/controls';
import { BACKGROUND } from '../model/background';
import { BackgroundSection, SHOW_IMAGE_HELP, tintWords } from './BackgroundSection';

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
const drawn = (tint = 0, zoom = 100, showImage = true) =>
  renderToStaticMarkup(createElement(BackgroundSection, { settings: { showImage: fixed(showImage), tint: fixed(tint), zoom: fixed(zoom) } })).replace(/ style="[^"]*"/g, "");

describe('the Background section', () => {
  it('reads the tint out in words at its limits, at none and between, and names each end of its range', () => {
    expect(tintWords(BACKGROUND.settings.tint.min)).toBe('60% darker');
    expect(tintWords(-1)).toBe('1% darker');
    expect(tintWords(0)).toBe('No tint');
    expect(tintWords(40)).toBe('40% lighter');
    expect(tintWords(BACKGROUND.settings.tint.max)).toBe('60% lighter');
    expect(tintWords(40, 'start')).toBe('Darker');
    expect(tintWords(-40, 'end')).toBe('Lighter');
  });

  it('draws Show image, Tint and Zoom in that order, each named by its visible label', () => {
    const html = drawn();
    const ids = [...html.matchAll(/<(?:button|input|select)[^>]* id="([^"]+)"/g)].map((found) => found[1]);
    expect(ids).toEqual(['background-show-image', 'background-tint', 'background-zoom']);
    expect(html).toMatch(/<label[^>]*for="background-show-image"[^>]*><span[^>]*>Show image<\/span>/);
    expect(html).toMatch(/<label[^>]*for="background-tint"[^>]*>Tint<\/label>/);
    expect(html).toMatch(/<label[^>]*for="background-zoom"[^>]*>Zoom<\/label>/);
  });

  it('gives each slider the model’s own range, and the thumb its words', () => {
    const { tint, zoom } = BACKGROUND.settings;
    const html = drawn(tint.min, zoom.max);
    expect(html).toContain(
      [
        `id="background-tint" class="setting-slider__input" type="range" min="${String(tint.min)}"`,
        `max="${String(tint.max)}" step="1" aria-valuetext="60% darker" aria-describedby="background-tint-value"`,
        `value="${String(tint.min)}"`,
      ].join(' '),
    );
    expect(html).toContain(
      [
        `id="background-zoom" class="setting-slider__input" type="range" min="${String(zoom.min)}"`,
        `max="${String(zoom.max)}" step="1" aria-valuetext="400%" aria-describedby="background-zoom-value"`,
        `value="${String(zoom.max)}"`,
      ].join(' '),
    );
  });

  it('ties the switch’s help to the switch, and holds no help that nothing points at', () => {
    const html = drawn(0, 100, false);
    expect(html).toMatch(/<button aria-describedby="background-show-image-help" id="background-show-image"[^>]*role="switch"[^>]*aria-checked="false"/);
    expect(html).toContain(`<p id="background-show-image-help" class="cds--form__helper-text">${SHOW_IMAGE_HELP}</p>`);
    const helpers = [...html.matchAll(/id="([^"]+-help)"/g)].map((found) => found[1]);
    const pointedAt = [...html.matchAll(/aria-describedby="([^"]+)"/g)].flatMap((found) => (found[1] ?? '').split(' '));
    expect(helpers.filter((id) => !pointedAt.includes(id ?? ''))).toEqual([]);
  });
});
