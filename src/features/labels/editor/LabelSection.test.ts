// CORE-12, stage 5b: the Label section on stand-in settings (a feature's test reaches no store: the boundaries' rule
// 4), drawn to markup (no page, no jsdom): what a stop's empty label field draws, as the stop panel reads it, is the
// route's own (src/player/labelsModule.test.ts proves the labels' model draws a stop with none as the route); the
// first view's one control and More's seven in each view; "As route" and the colours' words; Reset to route only for
// own and mixed; "Mixed" in each kit control, a slider resting at the first stop's value; the section's words; what
// Label's help says while the video's labels are off (CORE-08.27). The same section on the real store, through the
// panel's fitting, is src/editor/panels/stopSections.test.ts's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newRoute, type IdSource } from '../../../core/model/scene';
import { MIXED } from '../../../editor/kit/choices';
import type { Result } from '../../../editor/kit/controls';
import type { StopOrRoute } from '../../../editor/kit/stopControls';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { AS_ROUTE_OF } from '../../../editor/panels/stopLooks';
import {
  acrossWords,
  asRouteColourWords,
  BACKGROUND_SWATCHES,
  downWords,
  LABEL_SIZE_RANGE,
  LABEL_SIZE_WHOLE,
  LabelMore,
  LabelSection,
  OPACITY_PERCENT,
  TEXT_SWATCHES,
  widthWords,
  type LabelSectionProps,
} from './LabelSection';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

type Whose = 'own' | 'as route' | 'mixed';

/** A stand-in setting holding `value` (none while mixed); `whose` given, a stop's. */
function held<V>(value: V | undefined, whose?: Whose): StopOrRoute<V> {
  return {
    read: () => (whose === 'mixed' ? undefined : value),
    mixed: () => whose === 'mixed',
    subscribe: () => () => undefined,
    begin: () => ({
      ok: true,
      edit: {
        set: (): Result => ({ ok: true, changed: true }),
        commit: () => ({ ok: true, changed: true }),
        cancel: () => ({ ok: true, changed: false }),
      },
    }),
    ...(whose === undefined ? {} : { whose: () => whose, reset: (): Result => ({ ok: true, changed: true }) }),
  };
}

/** Where each slider rests over stops that differ: the first stop's values. */
const FIRSTS = { width: () => 20, offsetX: () => -10, offsetY: () => 30, backgroundOpacity: () => 0.4 };

/**
 * The section's props: the route's own (no `whose`), or the stops' (`whose`), at a new route's values, with the
 * video's switch "Text labels" on unless `textLabels` says otherwise.
 */
function propsOf(whose?: Whose, textLabels = true): LabelSectionProps {
  return {
    settings: {
      appearance: held<'off' | 'on' | 'fade in' | 'fade in and out'>('fade in', whose),
      size: held(16, whose),
      width: held(15, whose),
      offsetX: held(0, whose),
      offsetY: held(0, whose),
      textColour: held('#1a1a1a', whose),
      backgroundColour: held('#ffffff', whose),
      backgroundOpacity: held(0.85, whose),
      firsts: whose === undefined ? null : FIRSTS,
      textLabels: { read: () => textLabels, subscribe: () => () => undefined },
    },
  };
}

const first = (props: LabelSectionProps) => renderToStaticMarkup(createElement(LabelSection, props));
const more = (props: LabelSectionProps) => renderToStaticMarkup(createElement(LabelMore, props));
const controls = (html: string) =>
  [...html.matchAll(/<(?:button|fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);
const MORE_IDS = [
  'stop-label-size',
  'stop-label-width',
  'stop-label-across',
  'stop-label-down',
  'stop-label-text-colour',
  'stop-label-background',
  'stop-label-opacity',
];
const input = (html: string, id: string) => new RegExp(`<input id="${id}"[^>]*>`).exec(html)?.[0] ?? '';

describe('what a stop’s empty label field draws, as the labels’ model reads it', () => {
  it('is the route’s own value, each of the eight', () => {
    const route = newRoute(counter('route'));
    const { labels } = route.settings;
    expect(AS_ROUTE_OF.labelAppearance(route)).toBe(labels.appearance);
    expect(AS_ROUTE_OF.labelSize(route)).toBe(labels.size);
    expect(AS_ROUTE_OF.labelWidth(route)).toBe(labels.width);
    expect(AS_ROUTE_OF.labelOffsetX(route)).toBe(labels.offsetX);
    expect(AS_ROUTE_OF.labelOffsetY(route)).toBe(labels.offsetY);
    expect(AS_ROUTE_OF.labelTextColour(route)).toBe(labels.textColour);
    expect(AS_ROUTE_OF.labelBackgroundColour(route)).toBe(labels.backgroundColour);
    expect(AS_ROUTE_OF.labelBackgroundOpacity(route)).toBe(labels.backgroundOpacity);
  });

  it('a new route’s label colours are the swatches offered first, so each is named', () => {
    const { labels } = newRoute(counter('route')).settings;
    expect(TEXT_SWATCHES[0]).toEqual({ hex: labels.textColour, name: 'Near black' });
    expect(BACKGROUND_SWATCHES[0]).toEqual({ hex: labels.backgroundColour, name: 'White' });
  });

  it('Label text colour offers White after "Near black", for light text on a dark background (A88, CORE-12.48)', () => {
    const { labels } = newRoute(counter('route')).settings;
    const white = { hex: '#ffffff', name: 'White' };
    expect(TEXT_SWATCHES).toEqual([{ hex: labels.textColour, name: 'Near black' }, white, ...OKABE_ITO]);
  });
});

describe('Label’s help while the video’s switch "Text labels" is on, and off (CORE-08.27)', () => {
  const OFF = 'Text labels is off under Video export, so no label shows.';
  const select = (html: string) => /<select\b[^>]*\sid="stop-label-appearance"[^>]*>/.exec(html)?.[0] ?? '';
  /** The words of the help the select is described by: the element its `aria-describedby` names, or none. */
  const helpOf = (html: string) => {
    const id = / aria-describedby="([^"]+)"/.exec(select(html))?.[1];
    return id === undefined ? undefined : new RegExp(`<div id="${id}"[^>]*>([^<]*)</div>`).exec(html)?.[1];
  };

  it('on: "As route" over stops showing the route’s value, and otherwise nothing', () => {
    expect(helpOf(first(propsOf('as route')))).toBe('As route');
    for (const whose of [undefined, 'own', 'mixed'] as const) {
      const html = first(propsOf(whose));
      expect(select(html)).not.toBe('');
      expect(helpOf(html)).toBeUndefined();
      expect(html).not.toContain('Text labels');
    }
  });

  it('off: the line after "As route", or alone, with no stop chosen too; the select is described by it', () => {
    expect(helpOf(first(propsOf('as route', false)))).toBe(`As route. ${OFF}`);
    for (const whose of [undefined, 'own', 'mixed'] as const) expect(helpOf(first(propsOf(whose, false)))).toBe(OFF);
  });

  it('off: Label works as before, its value, faint style and Reset kept, and only Label says it', () => {
    for (const whose of [undefined, 'as route', 'own', 'mixed'] as const) {
      const html = first(propsOf(whose, false));
      expect(controls(html)).toEqual(controls(first(propsOf(whose))));
      expect(html.includes('rp-as-route')).toBe(whose === 'as route');
      expect(select(html)).not.toContain('disabled');
      expect(html).toContain(whose === 'mixed' ? 'selected="">Mixed<' : 'value="fade in" selected=""');
      expect(more(propsOf(whose, false))).toBe(more(propsOf(whose)));
    }
  });
});

describe('the Label section’s controls', () => {
  it('no stop chosen: Label in the first view, More’s seven; no "As route", no Reset, nothing faint', () => {
    const props = propsOf();
    const html = first(props) + more(props);
    expect(controls(first(props))).toEqual(['stop-label-appearance']);
    expect(controls(more(props))).toEqual(MORE_IDS);
    expect(html).not.toContain('As route');
    expect(html).not.toContain('rp-as-route');
    expect(html).not.toContain('Reset to route');
    expect(input(html, 'stop-label-size')).toContain(' value="16"');
    expect(input(html, 'stop-label-opacity')).toContain(' aria-valuetext="85%"');
  });

  it('over stops showing the route’s value: each faint with "As route", the colours’ words, no Reset', () => {
    const props = propsOf('as route');
    const html = first(props) + more(props);
    expect(controls(html)).toEqual(['stop-label-appearance', ...MORE_IDS]);
    expect(html).toContain(
      '<div id="stop-label-appearance-helper-text" class="cds--form__helper-text" dir="auto">As route</div>',
    );
    expect(html).toContain('<div class="cds--form-item rp-number-field rp-as-route cds--text-input-wrapper">');
    const valueLine = '<p id="stop-label-text-colour-value" class="cds--form__helper-text rp-as-route">';
    expect(html).toContain(`${valueLine}As route: Near black #1A1A1A</p>`);
    expect(html).toContain(
      '<p id="stop-label-background-value" class="cds--form__helper-text rp-as-route">As route: White #FFFFFF</p>',
    );
    for (const id of ['stop-label-width', 'stop-label-across', 'stop-label-down', 'stop-label-opacity']) {
      expect(input(html, id)).toContain(` aria-describedby="${id}-value ${id}-help"`);
      expect(html).toContain(`<p id="${id}-help" class="cds--form__helper-text">As route</p>`);
    }
    // Label, size, and four sliders say it alone; the two colours in their value lines.
    expect(html.match(/>As route</g)).toHaveLength(6);
    expect(html).not.toContain('Reset to route');
  });

  it('over stops holding their own value: Reset to route under each, nothing faint', () => {
    const props = propsOf('own');
    const html = first(props) + more(props);
    expect(controls(html)).toEqual(
      ['stop-label-appearance', ...MORE_IDS].flatMap((id) => [id, `${id}-reset`]),
    );
    expect(html).not.toContain('rp-as-route');
    expect(html).not.toContain('As route');
  });

  it('over stops that differ: "Mixed" in each kit control, each slider at the first stop’s value, and Reset', () => {
    const props = propsOf('mixed');
    const html = first(props) + more(props);
    expect(html).toMatch(
      /id="stop-label-appearance"[^>]*>(?:(?!<\/select>)[\s\S])*value="" disabled="" selected="">Mixed</,
    );
    expect(input(html, 'stop-label-size')).toContain(' value=""');
    expect(html).toContain(
      `<div id="stop-label-size-helper-text" class="cds--form__helper-text" dir="auto">${MIXED}</div>`,
    );
    for (const id of ['stop-label-text-colour', 'stop-label-background']) {
      const colour = new RegExp(`<fieldset id="${id}"[\\s\\S]*?</fieldset>`).exec(html)?.[0] ?? '';
      expect(colour).not.toContain('aria-checked="true"');
      expect(colour).toContain(`<p id="${id}-value" class="cds--form__helper-text">${MIXED}</p>`);
    }
    const rests = { 'stop-label-width': 20, 'stop-label-across': -10, 'stop-label-down': 30, 'stop-label-opacity': 40 };
    for (const [id, at] of Object.entries(rests)) {
      expect(input(html, id), id).toContain(` value="${String(at)}"`);
      expect(input(html, id), id).toContain(` aria-valuetext="${MIXED}"`);
      expect(html).toContain(`<p id="${id}-help" class="cds--form__helper-text">${MIXED}</p>`);
    }
    for (const id of ['stop-label-appearance', ...MORE_IDS]) expect(html).toContain(`id="${id}-reset"`);
  });
});

describe('the Label section’s words', () => {
  it('a label size outside its range or with a fraction, in the design’s words', () => {
    expect(LABEL_SIZE_RANGE).toBe('A label is 16 to 48 pixels.');
    expect(LABEL_SIZE_WHOLE).toBe('A label is a whole number of pixels, such as 20.');
    expect(readFileText(new URL('LabelSection.tsx', import.meta.url))).toContain(
      'withinRange(setting, size.min, size.max, LABEL_SIZE_RANGE, LABEL_SIZE_WHOLE)',
    );
  });

  it('the sliders’ words: a share of the picture, a direction, a percent; the ends bare percents', () => {
    expect(widthWords(15)).toBe('15% of the picture’s width');
    expect([acrossWords(10), acrossWords(-10), acrossWords(0)]).toEqual(['10% right', '10% left', '0%']);
    expect([downWords(10), downWords(-10), downWords(0)]).toEqual(['10% down', '10% up', '0%']);
    expect([OPACITY_PERCENT.toPosition(0.29), OPACITY_PERCENT.toValue(29)]).toEqual([29, 0.29]);
    const html = more(propsOf());
    expect(input(html, 'stop-label-width')).toContain(' min="5" max="50" step="1"');
    expect(input(html, 'stop-label-width')).toContain(' aria-valuetext="15% of the picture’s width"');
    expect(input(html, 'stop-label-across')).toContain(' min="-50" max="50" step="1"');
    expect(input(html, 'stop-label-opacity')).toContain(' min="0" max="100" step="1"');
  });

  it('a stop colour’s "As route" words: the swatch’s name and hex, or the hex alone', () => {
    expect(asRouteColourWords('#1a1a1a', TEXT_SWATCHES)).toBe('As route: Near black #1A1A1A');
    expect(asRouteColourWords('#0072b2', BACKGROUND_SWATCHES)).toBe('As route: Blue #0072B2');
    expect(asRouteColourWords('#123456', TEXT_SWATCHES)).toBe('As route: #123456');
    expect(asRouteColourWords(undefined, TEXT_SWATCHES)).toBe('As route');
  });
});

// The tests run in Node; Node reads the section's own text (no Node types here), as MarkerSection.test.ts does.
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readFileText(url: URL): string {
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
