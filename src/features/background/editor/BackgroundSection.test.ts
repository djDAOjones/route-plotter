// CORE-12, stage 3: the Background section drawn to markup (no page, no jsdom), on settings that hold fixed values:
// its three controls in reading order, each named by its visible label, its ranges the model's own, the tint read out
// in words, and the switch's help tied to the switch and read with it (UI-06 J-04: no helper text nothing points at).
// CORE-20: Choose image above them, drawn from a stand-in chooser's state: its line of help while the project has no
// picture, its busy line, and its refusal; what a click, a choice and Close's focus really do is the page's to prove.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Setting } from '../../../editor/kit/controls';
import { BACKGROUND } from '../model/background';
import {
  BackgroundSection, CHOOSE_IMAGE_WORDS, SHOW_IMAGE_HELP, tintWords, type ImageChooser,
} from './BackgroundSection';

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
type ChooserState = ReturnType<ImageChooser['read']>;
const AT_REST: ChooserState = { choosing: false, refusal: null, name: null };

/** A chooser that holds `state` and records what it is handed. */
function chooserOf(state: ChooserState = AT_REST) {
  const chosen: unknown[] = [];
  const chooser: ImageChooser = {
    read: () => state,
    subscribe: () => () => undefined,
    chooseFile: (file) => chosen.push(file),
    dismiss: () => undefined,
  };
  return { chooser, chosen };
}

const drawnWith = (state: ChooserState, pictured: boolean, tint = 0, zoom = 100, showImage = true) =>
  renderToStaticMarkup(
    createElement(BackgroundSection, {
      settings: { showImage: fixed(showImage), tint: fixed(tint), zoom: fixed(zoom) },
      picture: {
        chooser: chooserOf(state).chooser,
        pictured: { read: () => pictured, subscribe: () => () => undefined },
      },
    }),
  ).replace(/ style="[^"]*"/g, '');
const drawn = (tint = 0, zoom = 100, showImage = true) => drawnWith(AT_REST, true, tint, zoom, showImage);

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

  it('draws Choose image, Show image, Tint and Zoom in that order, each named by its visible label', () => {
    const html = drawn();
    const ids = [...html.matchAll(/<(?:button|input|select)[^>]* id="([^"]+)"/g)].map((found) => found[1]);
    expect(ids).toEqual(['background-choose-image', 'background-show-image', 'background-tint', 'background-zoom']);
    expect(html).toMatch(/<button[^>]* id="background-choose-image"[^>]*>Choose image<\/button>/);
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

describe('Choose image, in the Background section (CORE-20)', () => {
  it('is one button, its file input hidden, offering PNG, JPEG and WebP first, for one file', () => {
    const html = drawn();
    expect(html).toContain('<input type="file" hidden="" tabindex="-1" accept=".png,.jpg,.jpeg,.webp"/>');
    expect(html).not.toContain('multiple');
    expect([...html.matchAll(/<button/g)]).toHaveLength(2);
  });

  it('says what to do first, tied to the button, while the project has no picture, and nothing once it has', () => {
    const empty = drawnWith(AT_REST, false);
    expect(empty).toContain('<button id="background-choose-image" aria-describedby="background-choose-image-help"');
    const help = `<p id="background-choose-image-help" class="cds--form__helper-text">${CHOOSE_IMAGE_WORDS.empty}</p>`;
    expect(empty).toContain(help);
    const helpers = [...empty.matchAll(/id="([^"]+-help)"/g)].map((found) => found[1]);
    const pointedAt = [...empty.matchAll(/aria-describedby="([^"]+)"/g)]
      .flatMap((found) => (found[1] ?? '').split(' '));
    expect(helpers.filter((id) => !pointedAt.includes(id ?? ''))).toEqual([]);
    const pictured = drawnWith(AT_REST, true);
    expect(pictured).not.toContain(CHOOSE_IMAGE_WORDS.empty);
    expect(pictured).not.toContain('background-choose-image-help');
  });

  it('draws nothing more at rest: no busy line, no alert, no live region', () => {
    expect(drawn()).not.toMatch(/inline-loading|role="alert"|aria-live/);
  });

  it('while a picture is read and judged, says so with the file’s name, in a polite live region', () => {
    const html = drawnWith({ choosing: true, refusal: null, name: 'map.png' }, false);
    // Codex round 1, finding 3: in `file-notice`, which breaks a long name anywhere at 320 px (frameLook.css).
    expect(html).toMatch(/<div class="cds--inline-loading file-notice" aria-live="polite">/);
    expect(html).toContain('<div class="cds--inline-loading__text">Loading map.png…</div>');
    expect(html).not.toContain('role="alert"');
  });

  it('shows a refusal as an alert naming the file, with io’s words as they stand and one Close', () => {
    const message =
      'This file is not a PNG, JPEG or WebP image. Choose an image saved as one of those. Nothing was changed.';
    const html = drawnWith({ choosing: false, refusal: { message }, name: 'notes.png' }, false);
    const alert = '<div role="alert" class="open-notice cds--inline-notification cds--inline-notification--error">';
    expect(html).toContain(`<div class="file-notice">${alert}`);
    const title = CHOOSE_IMAGE_WORDS.refused('notes.png');
    expect(html).toContain(`<div class="cds--inline-notification__title" dir="auto">${title}</div>`);
    expect(html).toContain(`<div class="cds--inline-notification__subtitle" dir="auto">${message}</div>`);
    expect([...html.matchAll(/aria-label="Close"/g)]).toHaveLength(1);
    expect(html).toContain('<title>Error</title>');
    expect(html).not.toContain('inline-loading');
  });

  it('draws a file’s name as text, never as markup', () => {
    const html = drawnWith({ choosing: true, refusal: null, name: '<b>map</b>.png' }, true);
    expect(html).toContain('Loading &lt;b&gt;map&lt;/b&gt;.png…');
    expect(html).not.toContain('<b>map</b>');
  });

  it('uses the words the item takes: Choose image, Loading <name>…, Could not use <name>', () => {
    expect(CHOOSE_IMAGE_WORDS.button).toBe('Choose image');
    expect(CHOOSE_IMAGE_WORDS.loading('map.png')).toBe('Loading map.png…');
    expect(CHOOSE_IMAGE_WORDS.refused('map.png')).toBe('Could not use map.png');
  });
});
