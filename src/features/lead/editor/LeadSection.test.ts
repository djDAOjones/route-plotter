// CORE-12, stage 4: the Lead section drawn to markup (no page, no jsdom), on settings that hold fixed values, as the
// Line section's test draws it: on a new route, its six controls in reading order; Head and Head colour only while the
// lead shows; "Your own picture" listed only while it is the head held; Speed or Total time as Timed by says; Head
// colour's first option "Line’s colour", its chip in the line's colour now; no control for the head's size, rotation,
// turn or picture. The focus hand-over as a control goes is the kit's (src/editor/kit/handFocus.test.ts); the page's
// run proves it on a page.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newRoute, type Route } from '../../../core/model/scene';
import { FOLLOW } from '../../../editor/kit/choices';
import type { Setting } from '../../../editor/kit/controls';
import { OKABE_ITO } from '../../../editor/kit/swatches';
import { LEAD } from '../model/lead';
import { HEAD_CHOICES, HEAD_CHOICES_WITH_PICTURE, HEAD_SWATCHES, LeadSection, TIMING_CHOICES } from './LeadSection';

type Values = Route['settings']['lead'];

function fixed<V>(value: V): Setting<V> {
  return { read: () => value, subscribe: () => () => undefined, begin: () => ({ ok: false, why: 'unused' }) };
}
/** A new route's lead, as the model makes it. */
const NEW: Values = newRoute(() => 'route-1').settings.lead;
/** The section drawn over `lead`, its head's colour `head` (FOLLOW or a hex) and its line's colour `line`. */
const drawn = (lead: Partial<Values> = {}, head: string = FOLLOW, line = '#d55e00') => {
  const values: Values = { ...NEW, ...lead };
  const settings = {
    visible: fixed(values.visible),
    timing: fixed(values.timing),
    speed: fixed(values.speed),
    totalTimeMs: fixed(values.totalTimeMs),
    startsAtMs: fixed(values.startsAtMs),
    headSize: fixed(values.headSize),
    headStyle: fixed(values.headStyle),
    headColour: fixed(values.headColour),
    headColourFrom: fixed(values.headColourFrom),
    headRotation: fixed(values.headRotation),
    headTurn: fixed(values.headTurn),
    headPicture: fixed(values.headPicture),
  };
  return renderToStaticMarkup(
    createElement(LeadSection, { settings, headColour: fixed(head), lineColour: fixed(line) }),
  );
};
/** The ids of the section's controls in reading order: a switch, a select, a group of swatches, a field. */
const controls = (html: string) =>
  [...html.matchAll(/<(?:button|fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);
/** The options of the select `id`, as value and words. */
const options = (html: string, id: string) => {
  const select = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`).exec(html)?.[1] ?? '';
  return [...select.matchAll(/<option\b[^>]* value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map((found) => ({
    value: found[1],
    text: found[2],
  }));
};

describe('the Lead section', () => {
  it(
    'on a new route shows six controls in reading order: Show lead, Head, Head colour, Timed by, Speed and Starts at',
    () => {
      const html = drawn();
      expect(controls(html)).toEqual([
        'lead-visible', 'lead-head', 'lead-head-colour', 'lead-timing', 'lead-speed', 'lead-starts-at',
      ]);
      expect(html).toMatch(/<label[^>]*for="lead-visible"[^>]*><span[^>]*>Show lead<\/span>/);
      expect(html).toContain(
        '<p id="lead-visible-help" class="cds--form__helper-text" style="max-inline-size:60ch">' +
          'Off hides the head. The route keeps its timing.</p>',
      );
      expect(html).toMatch(/<label[^>]*for="lead-head"[^>]*>Head<\/label>/);
      expect(html).toMatch(/<legend[^>]*>Head colour<\/legend>/);
      expect(html).toMatch(/<label[^>]*for="lead-timing"[^>]*>Timed by<\/label>/);
      expect(html).toMatch(/<label[^>]*for="lead-speed"[^>]*>Speed \(image widths a second\)<\/label>/);
      expect(html).toMatch(/<label[^>]*for="lead-starts-at"[^>]*>Starts at \(milliseconds\)<\/label>/);
      expect(html).toContain(
        '<input id="lead-speed" type="text" class="cds--text-input cds--text-input--lg cds--layout--size-lg" ' +
          'inputMode="decimal" value="0.2"/>',
      );
    },
  );

  it('shows Head and Head colour only while the lead shows, and the timing’s controls either way', () => {
    expect(controls(drawn({ visible: true }))).toEqual([
      'lead-visible', 'lead-head', 'lead-head-colour', 'lead-timing', 'lead-speed', 'lead-starts-at',
    ]);
    const hidden = drawn({ visible: false });
    expect(controls(hidden)).toEqual(['lead-visible', 'lead-timing', 'lead-speed', 'lead-starts-at']);
    expect(hidden).not.toMatch(/>Head<|>Head colour<|Line’s colour/);
  });

  it('lists Dot, Arrow and Drone, and “Your own picture” only while it is the head held', () => {
    expect(HEAD_CHOICES_WITH_PICTURE.map((choice) => choice.value)).toEqual(LEAD.settings.headStyle.choices);
    for (const value of ['dot', 'arrow', 'drone'] as const) {
      const html = drawn({ headStyle: value });
      expect(options(html, 'lead-head'), value).toEqual(
        HEAD_CHOICES.map(({ value: each, text }) => ({ value: each, text })),
      );
      expect(html, value).not.toContain('Your own picture');
    }
    expect(options(drawn({ headStyle: 'custom' }), 'lead-head')).toEqual([
      { value: 'dot', text: 'Dot' },
      { value: 'arrow', text: 'Arrow' },
      { value: 'drone', text: 'Drone' },
      { value: 'custom', text: 'Your own picture' },
    ]);
  });

  it('shows Speed while timed by speed and Total time while timed by total time, never both', () => {
    expect(TIMING_CHOICES.map((choice) => choice.value)).toEqual(LEAD.settings.timing.choices);
    expect(options(drawn(), 'lead-timing')).toEqual([
      { value: 'speed', text: 'Speed' },
      { value: 'total time', text: 'Total time' },
    ]);
    const bySpeed = controls(drawn({ timing: 'speed' }));
    expect(bySpeed).toContain('lead-speed');
    expect(bySpeed).not.toContain('lead-total-time');
    const byTime = drawn({ timing: 'total time', totalTimeMs: 9000 });
    expect(controls(byTime)).toEqual([
      'lead-visible', 'lead-head', 'lead-head-colour', 'lead-timing', 'lead-total-time', 'lead-starts-at',
    ]);
    expect(byTime).toMatch(/<label[^>]*for="lead-total-time"[^>]*>Total time \(milliseconds\)<\/label>/);
    expect(byTime).toContain(
      '<input id="lead-total-time" type="text" class="cds--text-input cds--text-input--lg cds--layout--size-lg" ' +
        'inputMode="decimal" value="9000"/>',
    );
    expect(byTime).not.toContain('Speed (image widths a second)');
  });

  it(
    'offers “Line’s colour” first, its chip in the line’s colour now, then near black and the Okabe-Ito eight',
    () => {
      const html = drawn({}, FOLLOW, '#009e73');
      const group = /<fieldset id="lead-head-colour"[^>]*>(.*?)<\/fieldset>/.exec(html)?.[1] ?? '';
      // Each radio and its chip: the follow option named by its words, each swatch by its aria-label, its chip its
      // colour.
      const radios = [
        ...group.matchAll(
          /<span role="radio"[^>]*>(?:<span[^>]*><\/span>)(?:<span class="rp-swatch__text">[^<]*<\/span>)?/g,
        ),
      ].map((found) => found[0]);
      const hex = (tag: string) => /background-color:(#[0-9a-f]{6})/i.exec(tag)?.[1];
      expect(radios.slice(1).map(hex)).toEqual(['#111111', ...OKABE_ITO.map((swatch) => swatch.hex)]);
      expect(radios.slice(1).map((tag) => / aria-label="([^"]*)"/.exec(tag)?.[1])).toEqual(
        HEAD_SWATCHES.map((swatch) => swatch.name),
      );
      expect(radios[0]).toContain('aria-checked="true"');
      expect(group).toMatch(/^<legend[^>]*>Head colour<\/legend><div class="rp-swatches__row" role="radiogroup"[^>]*><span class="rp-swatch rp-swatch--follow"><span role="radio" class="rp-swatch__radio" aria-checked="true" tabindex="0"><span class="rp-swatch__chip" style="background-color:#009e73"><\/span><span class="rp-swatch__text">Line’s colour<\/span><\/span><\/span>/);
      expect(HEAD_SWATCHES[0]).toEqual({ hex: LEAD.settings.headColour.default, name: 'Near black' });
      expect(LEAD.settings.headColour.default).toBe('#111111');
      // A head with its own colour picks its swatch, and "Line’s colour" is not picked.
      const own = drawn({}, '#111111');
      expect(own).toMatch(/<span role="radio" class="rp-swatch__radio" aria-checked="true" aria-label="Near black" tabindex="0"><span class="rp-swatch__chip" style="background-color:#111111"><\/span><\/span>/);
      expect(own).toMatch(/<span role="radio" class="rp-swatch__radio" aria-checked="false" tabindex="-1"><span class="rp-swatch__chip"[^>]*><\/span><span class="rp-swatch__text">Line’s colour<\/span>/);
    },
  );

  it('shows no control for the head’s size, rotation, turn or picture, under any head or timing', () => {
    for (const headStyle of LEAD.settings.headStyle.choices) {
      for (const timing of LEAD.settings.timing.choices) {
        const html = drawn({ headStyle, timing, headPicture: 'picture-1' });
        expect(controls(html).filter((id) => /size|rotation|turn|picture/i.test(id ?? ''))).toEqual([]);
        const names = [...html.matchAll(/<(?:label|legend)\b[^>]*>(?:<span[^>]*>)?([^<]*)</g)]
          .map((found) => found[1])
          .filter((name) => name !== '');
        expect(names).toEqual([
          'Show lead',
          'Head',
          'Head colour',
          'Timed by',
          timing === 'speed' ? 'Speed (image widths a second)' : 'Total time (milliseconds)',
          'Starts at (milliseconds)',
        ]);
        expect(html).not.toMatch(/[Rr]otation|[Tt]urn|picture-1/);
      }
    }
  });
});
