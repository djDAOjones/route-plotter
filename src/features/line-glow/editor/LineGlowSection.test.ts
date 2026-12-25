// FEAT-09 stage 2: the Line edge section drawn to markup (no page, no jsdom), on settings that hold fixed values, as the
// Line section's test draws it: its three controls in reading order, each over the model's own range, and what each
// reads out. The keys, the pointer and Undo are the page's run to prove, once the panel can show an added section.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { defaultsOf } from '../../../core/schema/field';
import type { Setting } from '../../../editor/kit/controls';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { LINE_GLOW } from '../model/lineGlow';
import { besideWords, LineGlowSection, softnessWords } from './LineGlowSection';

const FIELDS = LINE_GLOW.settings.of;
const NEW = defaultsOf(FIELDS);

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}

/** The section's markup on an edge, its inline styles left out unless `styled` (a swatch's chip shows its colour). */
function drawn(edge: Partial<typeof NEW> = {}, styled = false): string {
  const { colour, beyond, softness } = { ...NEW, ...edge };
  const settings = { colour: fixed(colour), beyond: fixed(beyond), softness: fixed(softness) };
  const html = renderToStaticMarkup(createElement(LineGlowSection, { settings }));
  return styled ? html : html.replace(/ style="[^"]*"/g, '');
}

/** The start of a slider's markup: its id, its range from the model, and the words it is read out with. */
const slider = (id: string, { min, max }: { readonly min: number; readonly max: number }, words: string) =>
  `id="${id}" class="setting-slider__input" type="range" min="${String(min)}" max="${String(max)}" step="1" ` +
  `aria-valuetext="${words}"`;

describe('the Line edge section', () => {
  it('shows every setting the edge has, in reading order, each label saying Edge', () => {
    const html = drawn();
    const ids = [...html.matchAll(/<(?:fieldset|input|select) id="([^"]+)"/g)].map((found) => found[1]);
    expect(ids).toEqual(['line-edge-colour', 'line-edge-width', 'line-edge-softness']);
    expect(ids).toHaveLength(Object.keys(FIELDS).length);
    expect(html).toMatch(/<legend[^>]*>Edge colour<\/legend>/);
    expect(html).toMatch(/<label[^>]*for="line-edge-width"[^>]*>Edge width<\/label>/);
    expect(html).toMatch(/<label[^>]*for="line-edge-softness"[^>]*>Edge softness<\/label>/);
  });

  it('offers White, a new edge’s colour, picked and by name, then the Okabe-Ito eight', () => {
    const radios = [...drawn({}, true).matchAll(/<span role="radio"[^>]*><span class="rp-swatch__chip"[^>]*>/g)].map(
      ([tag]) => tag,
    );
    const shown = radios.map((tag) => ({
      hex: /background-color:(#[0-9a-f]{6})/i.exec(tag)?.[1],
      name: / aria-label="([^"]*)"/.exec(tag)?.[1],
    }));
    expect(shown).toEqual([{ hex: NEW.colour, name: 'White' }, ...OKABE_ITO]);
    expect(radios.map((tag) => tag.includes('aria-checked="true"'))).toEqual(shown.map((_, i) => i === 0));
  });

  it('gives Edge width the model’s range in whole pixels, and says it is on each side of the line', () => {
    const html = drawn({ beyond: 3 });
    expect(html).toContain(slider('line-edge-width', FIELDS.beyond, '3 pixels each side'));
    expect(html).toMatch(/__end">1 pixel<\/span><input id="line-edge-width"[^>]*\/><span [^>]*__end">14 pixels</);
    expect(besideWords(1)).toBe('1 pixel each side');
  });

  it('gives Edge softness the model’s range in percents, and names its two ends: clean, and a full glow', () => {
    const html = drawn({ softness: 40 });
    expect(html).toContain(slider('line-edge-softness', FIELDS.softness, '40%'));
    expect(html).toMatch(/__end">0%<\/span><input id="line-edge-softness"[^>]*\/><span [^>]*__end">100%</);
    expect([0, 1, 99, 100].map(softnessWords)).toEqual(['0%, clean', '1%', '99%', '100%, a full glow']);
    expect(drawn()).toContain('aria-valuetext="0%, clean"');
  });
});
