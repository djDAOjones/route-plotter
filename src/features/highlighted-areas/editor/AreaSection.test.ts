// FEAT-02 stage 2: the Highlighted area section on stand-in settings, drawn to markup (no page, no jsdom; a feature's
// test reaches no store: the boundaries' rule 4): which controls a stop's shape brings, their words, a mix, and what
// each edit asks of the setting, in the model's own units. Every value a control offers is one the model opens (the
// plan's §15, rule 6); that a project saves and opens them is the editor's own test, once FEAT-08 hands sections in.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { defaultsOf, holdsValues, type Values } from '../../../core/schema/field';
import { createColour, FOLLOW, MIXED } from '../../../editor/kit/choices';
import { createNumberField, type Setting } from '../../../editor/kit/controls';
import { AREA_SETTINGS } from '../model/settings';
import {
  APPEARANCE_CHOICES,
  AreaMore,
  AreaSection,
  EDGE_STYLE_CHOICES,
  fadeInSeconds,
  noneAsOption,
  NO_FILL,
  sized,
  SHAPE_CHOICES,
  SIZES,
  type AreaSectionProps,
} from './AreaSection';

type Area = Values<typeof AREA_SETTINGS>;

const DEFAULTS: Area = defaultsOf(AREA_SETTINGS);

/** A stand-in setting holding `value`, none while `mixed`, that keeps what its edits set. */
function held<V>(value: V, mixed = false): Setting<V> & { readonly asked: V[] } {
  const asked: V[] = [];
  return {
    asked,
    read: () => (mixed ? undefined : (asked.at(-1) ?? value)),
    mixed: () => mixed,
    subscribe: () => () => undefined,
    begin: () => ({
      ok: true,
      edit: {
        set: (next) => (asked.push(next), { ok: true, changed: true }),
        commit: () => ({ ok: true, changed: true }),
        cancel: () => ({ ok: true, changed: false }),
      },
    }),
  };
}

/** The section's props over stops that all hold `area`, or that differ in the fields named. */
function propsOf(area: Partial<Area> = {}, mixed: readonly (keyof Area)[] = []): AreaSectionProps {
  const all = { ...DEFAULTS, ...area };
  const of = <K extends keyof Area>(name: K): Setting<Area[K]> => held(all[name], mixed.includes(name));
  return {
    settings: {
      shape: of('shape'),
      radius: of('radius'),
      width: of('width'),
      height: of('height'),
      fillColour: of('fillColour'),
      fillOpacity: of('fillOpacity'),
      edgeColour: of('edgeColour'),
      edgeWidth: of('edgeWidth'),
      edgeStyle: of('edgeStyle'),
      appearance: of('appearance'),
      fadeInMs: of('fadeInMs'),
      fadeOutMs: of('fadeOutMs'),
      firsts: { fillOpacity: () => 0.4 },
    },
  };
}

const first = (props: AreaSectionProps) => renderToStaticMarkup(createElement(AreaSection, props));
const more = (props: AreaSectionProps) => renderToStaticMarkup(createElement(AreaMore, props));
const controls = (html: string) =>
  [...html.matchAll(/<(?:fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);
const input = (html: string, id: string) => new RegExp(`<input id="${id}"[^>]*>`).exec(html)?.[0] ?? '';

const LOOK = [
  'stop-area-fill',
  'stop-area-fill-opacity',
  'stop-area-edge',
  'stop-area-edge-colour',
  'stop-area-edge-width',
  'stop-area-shows',
  'stop-area-fade-in',
  'stop-area-fade-out',
];

test('no stop chosen: nothing in either view, since a route holds no area of its own', () => {
  expect(first({ settings: null }) + more({ settings: null })).toBe('');
});

test('the first view is the shape alone; More opens with the shape’s own sizes, and is empty with no area', () => {
  expect(controls(first(propsOf()))).toEqual(['stop-area-shape']);
  expect(more(propsOf())).toBe('');
  expect(controls(more(propsOf({ shape: 'circle' })))).toEqual(['stop-area-radius', ...LOOK]);
  expect(controls(more(propsOf({ shape: 'rectangle' })))).toEqual(['stop-area-width', 'stop-area-height', ...LOOK]);
});

test('stops of different shapes: “Mixed”, and every size, so each shape among them can be set', () => {
  const props = propsOf({}, ['shape']);
  expect(first(props)).toContain(MIXED);
  expect(controls(more(props))).toEqual(['stop-area-radius', 'stop-area-width', 'stop-area-height', ...LOOK]);
});

test('each control shows what is held, in words and units a person reads', () => {
  const html = more(propsOf({ shape: 'circle', radius: 12.5, fadeInMs: 1_250 }));
  expect(input(html, 'stop-area-radius')).toContain(' value="12.5"');
  expect(html).toContain('Of the picture’s diagonal.');
  expect(input(html, 'stop-area-fade-in')).toContain(' value="1.25"');
  expect(input(html, 'stop-area-fade-out')).toContain(' value="0.5"');
  expect(input(html, 'stop-area-fill-opacity')).toContain(' aria-valuetext="30%"');
  expect(html).toContain('Sky blue, #56b4e9');
  expect(html).toContain('Blue, #0072b2');
  // An area has no route's value to follow, so nothing to reset to.
  expect(html).not.toMatch(/As route|Reset to route/);
});

test('stops that differ: each control says “Mixed”, and the slider rests at the first stop’s value', () => {
  const names = ['radius', 'fillColour', 'fillOpacity', 'edgeStyle', 'edgeColour', 'edgeWidth', 'appearance'] as const;
  const html = more(propsOf({ shape: 'circle' }, [...names, 'fadeInMs', 'fadeOutMs']));
  expect(input(html, 'stop-area-radius')).toContain(' value=""');
  expect(html).toContain(`<div id="stop-area-radius-helper-text" class="cds--form__helper-text" dir="auto">${MIXED}<`);
  expect(input(html, 'stop-area-fill-opacity')).toMatch(/ value="40"/);
  expect(html.split(`>${MIXED}<`).length - 1).toBeGreaterThanOrEqual(names.length + 2);
});

test('no fill is an option of the fill’s own colours: shown as None, and picked as the model’s none', () => {
  expect(more(propsOf({ shape: 'circle', fillColour: 'none' }))).toContain(NO_FILL.name);
  const fill = held<string>('#56b4e9');
  const colour = createColour(noneAsOption(fill), [], NO_FILL);
  expect(colour.choose(FOLLOW)).toMatchObject({ ok: true });
  expect(fill.asked).toEqual(['none']);
  expect(colour.said()).toBe('None');
  expect(colour.choose('#D55E00')).toMatchObject({ ok: true });
  expect(fill.asked).toEqual(['none', '#d55e00']);
});

test('fades are typed in seconds and kept in whole milliseconds; past 10 s or finer is refused, never rounded', () => {
  const ms = held(500);
  const typed = (text: string) => {
    const field = createNumberField(fadeInSeconds(ms));
    field.type(text);
    return field.commit();
  };
  expect(typed('1.005')).toMatchObject({ ok: true });
  expect(typed('10')).toMatchObject({ ok: true });
  expect(typed('0')).toMatchObject({ ok: true });
  expect(ms.asked).toEqual([1_005, 10_000, 0]);
  expect(typed('10.001')).toEqual({ ok: false, why: 'A fade is 0 to 10 seconds.' });
  expect(typed('-1')).toEqual({ ok: false, why: 'A fade is 0 to 10 seconds.' });
  const finer = 'A fade is in seconds to at most three decimal places, such as 1.5 or 0.25.';
  expect(typed('0.0005')).toEqual({ ok: false, why: finer });
  expect(ms.asked).toHaveLength(3);
});

test('a size opens at both ends of its range, and past either is refused in words that say the range', () => {
  for (const name of ['radius', 'width', 'height', 'edgeWidth'] as const) {
    const { min, max } = AREA_SETTINGS[name];
    const setting = held(5);
    const typed = (value: number) => {
      const field = createNumberField(sized(setting, name));
      field.type(String(value));
      return field.commit();
    };
    for (const value of [min, max]) {
      expect(typed(value), name).toMatchObject({ ok: true });
      expect(holdsValues(AREA_SETTINGS, { ...DEFAULTS, [name]: value })).toBe(true);
    }
    for (const value of [min - 0.1, max + 0.1]) expect(typed(value)).toEqual({ ok: false, why: SIZES[name].range });
    expect(SIZES[name].range).toContain(`${String(min)} to ${String(max)}`);
    expect(setting.asked).toEqual([min, max]);
  }
});

test('every word the model takes is offered, once, and no other', () => {
  const values = (choices: readonly { readonly value: string }[]) => choices.map(({ value }) => value);
  expect(values(SHAPE_CHOICES)).toEqual(AREA_SETTINGS.shape.choices);
  expect(values(EDGE_STYLE_CHOICES)).toEqual(AREA_SETTINGS.edgeStyle.choices);
  expect(values(APPEARANCE_CHOICES)).toEqual(AREA_SETTINGS.appearance.choices);
});
