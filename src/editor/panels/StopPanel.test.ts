// CORE-12, stage 5a: the stop panel's frame drawn to markup (no page, no jsdom) on the real store and the catalogue's
// stop sections (DESIGN-289, section 5's tests): on a new route of two waypoints with the second selected, exactly five
// controls, fifteen with the route panel's ten (M5 at most 15, A39 "Keep 10"); the no-stop view sets the route's own
// values and draws no Pause, no "As route" and no Reset; the stops view's as-route controls drawn faint with "As
// route"; Reset to route only for own and mixed, emptying every selected stop as one undo step and handing focus on;
// "Mixed" in a choice, a colour, a field and a slider; each refusal shown and said once, as essential; the Pause
// total in hours and minutes. What the panel shows of a selection with bends is proved on `stopsShown`.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { newLine, newPoint, newScene, type IdSource } from '../../core/model/scene';
import { EDITOR_SECTIONS } from '../../features/catalogue.editor';
import type { Announce } from '../kit/announce';
import {
  createChoice,
  createColour,
  fieldRefusal,
  FOLLOW,
  MIXED,
  NOT_A_COLOUR,
  notAChoice,
  pickChoice,
  pickColour,
} from '../kit/choices';
import { createNumberField, editOfOne } from '../kit/controls';
import type { Around } from '../kit/handFocus';
import { pressReset } from '../kit/ResetToRoute';
import { OKABE_ITO } from '../kit/swatches';
import { PAUSE_RANGE, pauseTotalWords } from '../shell/settings';
import { setPointSetting, setStopPauses } from '../store/command';
import { createStore, type Store } from '../store/store';
import { RoutePanel } from './RoutePanel';
import {
  CHOOSE_A_STOP,
  EVERY_STOP,
  MORE_ID,
  MORE_STOP_SETTINGS,
  STOP_SETTINGS,
  STOP_SETTINGS_ID,
  StopPanel,
  stopsShown,
} from './StopPanel';
import { stopFittedOf } from './stopSections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A store on a new route of `count` waypoints (stops, each line to the next), and its points' ids. */
function routeOf(count = 2, kinds: readonly ('stop' | 'bend')[] = []): { store: Store; route: string; ids: string[] } {
  const nextId = counter('seed');
  const scene = newScene(nextId);
  const [first] = scene.routes;
  if (first === undefined) throw new Error('a new scene holds a route');
  const points = Array.from({ length: count }, (_, n) =>
    newPoint(nextId, { x: (n + 1) / (count + 1), y: 0.5, kind: kinds[n] ?? 'stop' }),
  );
  const lines = points.slice(1).map((point, n) => newLine(nextId, points[n]?.id ?? '', point.id));
  const route = { ...first, points, lines, leadStart: points[0]?.id ?? null };
  const project: Project = { scene: { ...scene, routes: [route] }, images: [] };
  return {
    store: createStore({ project, nextId: counter('new') }),
    route: route.id,
    ids: points.map((each) => each.id),
  };
}

const choose = (store: Store, route: string, points: readonly string[]) => {
  expect(store.select({ route, points }).ok).toBe(true);
};
const drawn = (store: Store) =>
  renderToStaticMarkup(createElement(StopPanel, { store, sections: EDITOR_SECTIONS.stop })).replace(
    / style="[^"]*"/g,
    '',
  );
/** The ids of the controls drawn, in reading order, as RoutePanel.test.ts counts them (one swatch group as one). */
const controls = (html: string) =>
  [...html.matchAll(/<(?:button|fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);
const at = (ids: readonly string[], n: number): string => ids[n] ?? '';
const points = (store: Store) => store.getState().project.scene.routes[0]?.points ?? [];

/** What was said, with how. */
function announcer() {
  const said: { message: string; essential: boolean }[] = [];
  const announce: Announce = (message, _priority, options) => {
    said.push({ message, essential: options?.essential === true });
  };
  return { said, announce };
}

describe('the stop panel’s count (M5, DESIGN-289 section 2)', () => {
  it('on a new route of two waypoints, the second selected: exactly five, fifteen with the route panel', () => {
    const { store, route, ids } = routeOf();
    choose(store, route, [at(ids, 1)]);
    const stop = controls(drawn(store));
    expect(stop).toEqual(['stop-marker-style', 'stop-marker-colour', 'stop-label-appearance', 'stop-pause', MORE_ID]);
    const both = [
      ...controls(renderToStaticMarkup(createElement(RoutePanel, { store, sections: EDITOR_SECTIONS.route }))),
      ...stop,
    ];
    expect(both).toHaveLength(15);
    expect(new Set(both).size).toBe(15);
  });

  it('heads the view "Stop 2", draws More stop settings closed and holding nothing, and no Reset', () => {
    const { store, route, ids } = routeOf();
    choose(store, route, [at(ids, 1)]);
    const html = drawn(store);
    expect(html).toContain(
      `<div id="${STOP_SETTINGS_ID}" class="stop-panel" role="group" aria-label="${STOP_SETTINGS}" ` +
        'tabindex="-1">',
    );
    expect(html).toContain('<h3 id="stop-heading" class="panel__heading">Stop 2</h3>');
    expect(html).toMatch(
      /<button aria-controls="[^"]+" aria-expanded="false" class="cds--accordion__heading"[^>]*id="stop-more">/,
    );
    expect(html).toContain(`<div class="cds--accordion__title" dir="auto">${MORE_STOP_SETTINGS}</div>`);
    expect(html).toMatch(/<div id="[^"]+" class="cds--accordion__content"><\/div>/);
    expect(html).not.toContain('Reset to route');
    expect(html).not.toContain(CHOOSE_A_STOP);
  });

  it('with no route chosen draws an empty group, the route panel saying to choose one', () => {
    const { store } = routeOf();
    expect(drawn(store)).toBe(
      `<div id="${STOP_SETTINGS_ID}" class="stop-panel" role="group" aria-label="${STOP_SETTINGS}" ` +
        'tabindex="-1"></div>',
    );
  });
});

describe('the no-stop view, "Every stop"', () => {
  it('draws the route’s values: no Pause, no "As route", no Reset; "Line’s colour" first', () => {
    const { store, route } = routeOf();
    choose(store, route, []);
    const html = drawn(store);
    expect(html).toContain(`<h3 id="stop-heading" class="panel__heading">${EVERY_STOP}</h3>`);
    expect(html).toContain(`<p class="stop-panel__line">${CHOOSE_A_STOP}</p>`);
    expect(CHOOSE_A_STOP).toBe('Choose a stop to set its pause.');
    expect(controls(html)).toEqual(['stop-marker-style', 'stop-marker-colour', 'stop-label-appearance', MORE_ID]);
    expect(html).not.toContain('stop-pause');
    expect(html).not.toContain('As route');
    expect(html).not.toContain('rp-as-route');
    expect(html).not.toContain('Reset to route');
    // Line's colour is the colour group's first radio, before the eight swatches.
    const colour = /<fieldset id="stop-marker-colour"[\s\S]*?<\/fieldset>/.exec(html)?.[0] ?? '';
    expect(colour.indexOf('Line’s colour')).toBeGreaterThan(-1);
    expect(colour.indexOf('Line’s colour')).toBeLessThan(colour.indexOf('aria-label="Black"'));
  });

  it('sets the route’s own values, never a stop’s', () => {
    const { store, route } = routeOf();
    const fitted = stopFittedOf(store, route, []);
    expect(fitted.pause).toBeNull();
    expect(editOfOne(fitted.markers.style, 'square')).toEqual({ ok: true, changed: true });
    expect(editOfOne(fitted.markers.colour, FOLLOW)).toEqual({ ok: true, changed: true });
    expect(editOfOne(fitted.labels.appearance, 'on')).toEqual({ ok: true, changed: true });
    const held = store.getState().project.scene.routes[0];
    expect(held?.settings.markers.style).toBe('square');
    expect(held?.settings.markers.colourFrom).toBe('line');
    expect(held?.settings.labels.appearance).toBe('on');
    expect(points(store).every((point) => point.markerStyle === null && point.labelAppearance === null)).toBe(true);
  });
});

describe('the stops view', () => {
  it('a stop showing the route’s value: each control faint with "As route"; Pause never', () => {
    const { store, route, ids } = routeOf();
    choose(store, route, [at(ids, 1)]);
    const html = drawn(store);
    expect(html).toMatch(/<div class="cds--form-item rp-as-route">(?:(?!<\/select>)[\s\S])*id="stop-marker-style"/);
    expect(html).toContain(
      '<div id="stop-marker-style-helper-text" class="cds--form__helper-text" dir="auto">As route</div>',
    );
    expect(html).toContain(
      '<p id="stop-marker-colour-value" class="cds--form__helper-text rp-as-route">As route: Vermillion #D55E00</p>',
    );
    expect(html).not.toContain('stop-marker-colour-help');
    expect(html).toContain(
      '<div id="stop-label-appearance-helper-text" class="cds--form__helper-text" dir="auto">As route</div>',
    );
    expect(html).toMatch(
      /<div class="cds--form-item rp-number-field cds--text-input-wrapper">(?:(?!<\/label>)[\s\S])*for="stop-pause"/,
    );
  });

  it('a route whose markers follow the line: a stop’s colour says "As route: Line’s colour"', () => {
    const { store, route, ids } = routeOf();
    expect(editOfOne(stopFittedOf(store, route, []).markers.colour, FOLLOW).ok).toBe(true);
    choose(store, route, [at(ids, 1)]);
    expect(drawn(store)).toContain(
      '<p id="stop-marker-colour-value" class="cds--form__helper-text rp-as-route">As route: Line’s colour</p>',
    );
  });

  it('Reset to route only while the stops hold their own value or a mix', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    choose(store, route, both);
    expect(drawn(store)).not.toContain('Reset to route');
    // A mix: one stop's own style, the other's the route's.
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'markerStyle', 'flag'));
    let html = drawn(store);
    expect(html).toContain('id="stop-marker-style-reset"');
    expect(html).not.toContain('id="stop-marker-colour-reset"');
    expect(html).toContain('<option class="cds--select-option" value="" disabled="" selected="">Mixed</option>');
    // Their own, the same on both.
    store.dispatch(setPointSetting(route, both, 'markerStyle', 'flag'));
    html = drawn(store);
    expect(html).toContain('id="stop-marker-style-reset"');
    expect(html).not.toMatch(/rp-as-route">(?:(?!<\/select>)[\s\S])*id="stop-marker-style"/);
    expect(controls(html)).toEqual([
      'stop-marker-style',
      'stop-marker-style-reset',
      'stop-marker-colour',
      'stop-label-appearance',
      'stop-pause',
      MORE_ID,
    ]);
  });

  it('Reset empties every selected stop as ONE undo step, hands focus to its control and says so', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    store.dispatch(setPointSetting(route, both, 'markerColour', '#0072b2'));
    const before = store.getState().project;
    const { said, announce } = announcer();
    const focused: string[] = [];
    const body = { name: 'body' };
    const button = { name: 'Reset to route' };
    const document = {
      activeElement: button as { name: string } | null,
      body,
      getElementById: (id: string) => ({ focus: () => focused.push(id) }),
    };
    const around: Around<{ name: string }> = { ownerDocument: document, contains: (node) => node === button };
    const looks: (() => void)[] = [];
    const { reset } = stopFittedOf(store, route, both).markers.colour;
    if (reset === undefined) throw new Error('a stop’s colour resets');
    const look = (each: () => void) => looks.push(each);
    expect(pressReset({ reset }, 'Marker colour', null, announce, around, 'stop-marker-colour', look)).toBeNull();
    expect(points(store).map((point) => point.markerColour)).toEqual([null, null]);
    document.activeElement = body;
    looks.forEach((look) => look());
    expect(focused).toEqual(['stop-marker-colour']);
    expect(said).toEqual([{ message: 'Marker colour reset to route', essential: false }]);
    expect(store.getState().undo).toBe('Reset to route');
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toBe(before);
  });

  it('an edit sets every selected stop as one undo step', () => {
    const { store, route, ids } = routeOf(3);
    const chosen = [at(ids, 0), at(ids, 2)];
    const fitted = stopFittedOf(store, route, chosen);
    const before = store.getState().project;
    expect(editOfOne(fitted.markers.style, 'square')).toEqual({ ok: true, changed: true });
    expect(points(store).map((point) => point.markerStyle)).toEqual(['square', null, 'square']);
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toBe(before);
  });
});

describe('stops that differ: "Mixed" in each kit control', () => {
  it('a choice, a colour and a field (the first view); a slider is MarkerSection.test.ts’s', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'markerStyle', 'flag'));
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'markerColour', '#0072b2'));
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'labelAppearance', 'on'));
    store.dispatch(setStopPauses(route, [at(ids, 0)], 9_000));
    choose(store, route, both);
    const html = drawn(store);
    expect(html).toContain('<h3 id="stop-heading" class="panel__heading">2 stops</h3>');
    // The choices: Carbon's disabled "Mixed" item, picked.
    expect(html).toMatch(
      /id="stop-marker-style"[^>]*>(?:(?!<\/select>)[\s\S])*value="" disabled="" selected="">Mixed</,
    );
    expect(html).toMatch(
      /id="stop-label-appearance"[^>]*>(?:(?!<\/select>)[\s\S])*value="" disabled="" selected="">Mixed</,
    );
    // The colour: no swatch picked, "Mixed" in its value line.
    const colour = /<fieldset id="stop-marker-colour"[\s\S]*?<\/fieldset>/.exec(html)?.[0] ?? '';
    expect(colour).not.toContain('aria-checked="true"');
    expect(colour).toContain(`<p id="stop-marker-colour-value" class="cds--form__helper-text">${MIXED}</p>`);
    // The pause field: empty, "Mixed" its line; no "As route", no Reset.
    expect(html).toMatch(/<input id="stop-pause"[^>]* value=""/);
    expect(html).toContain(`<div id="stop-pause-helper-text" class="cds--form__helper-text" dir="auto">${MIXED}</div>`);
    expect(html).not.toContain('stop-pause-reset');
    for (const id of ['stop-marker-style', 'stop-marker-colour', 'stop-label-appearance']) {
      expect(html).toContain(`id="${id}-reset"`);
    }
  });
});

describe('each refusal shown and said once, as essential', () => {
  it('a choice and a colour', () => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    const { said, announce } = announcer();
    const words = ['dot', 'square', 'flag', 'none'] as const;
    const choice = createChoice(fitted.markers.style, words);
    const why = pickChoice(choice, 'star', null, announce);
    expect(why).toBe(notAChoice(words));
    expect(pickChoice(choice, 'star', why, announce)).toBe(why);
    const colour = createColour(fitted.markers.colour, OKABE_ITO);
    expect(pickColour(colour, 'red', null, announce)).toBe(NOT_A_COLOUR);
    expect(said).toEqual([
      { message: notAChoice(words), essential: true },
      { message: NOT_A_COLOUR, essential: true },
    ]);
  });

  it('Pause past 600 seconds: shown under the field and said once; nothing changes', () => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    const { said, announce } = announcer();
    const pause = fitted.pause;
    if (pause === null) throw new Error('stops have a pause');
    const field = createNumberField(pause, undefined, fieldRefusal(announce));
    field.type('601');
    expect(field.commit()).toEqual({ ok: false, why: PAUSE_RANGE });
    expect(field.commit()).toEqual({ ok: false, why: PAUSE_RANGE });
    expect(field.shown().problem).toBe(PAUSE_RANGE);
    expect(said).toEqual([{ message: PAUSE_RANGE, essential: true }]);
    expect(points(store).map((point) => point.pauseMs)).toEqual([1_500, 1_500]);
  });

  it('the route’s pauses past 24 hours: worded in hours and minutes, said once, nothing changes', () => {
    const count = Math.ceil(LIMITS.routePausesMs / LIMITS.pauseMs) + 1;
    const { store, route, ids } = routeOf(count);
    const pause = stopFittedOf(store, route, ids).pause;
    if (pause === null) throw new Error('stops have a pause');
    const { said, announce } = announcer();
    const field = createNumberField(pause, undefined, fieldRefusal(announce));
    field.type('600');
    const words = pauseTotalWords(count * LIMITS.pauseMs);
    expect(words).toBe(
      `Stops’ pauses on a route add up to at most 24 hours; this would make 24 h ${String(count * 10 - 1440)} min.`,
    );
    expect(field.commit()).toEqual({ ok: false, why: words });
    expect(said).toEqual([{ message: words, essential: true }]);
    expect(points(store).every((point) => point.pauseMs === 1_500)).toBe(true);
  });
});

describe('what the panel shows of a selection', () => {
  it('only stops count: bends are left out, and bends alone show "Every stop"', () => {
    const { store, route, ids } = routeOf(3, ['stop', 'bend', 'stop']);
    choose(store, route, [at(ids, 2), at(ids, 1)]);
    expect(stopsShown(store.getState())).toEqual({ route, stops: [at(ids, 2)], heading: 'Stop 3' });
    choose(store, route, [at(ids, 1)]);
    expect(stopsShown(store.getState())).toEqual({ route, stops: [], heading: EVERY_STOP });
    choose(store, route, [at(ids, 0), at(ids, 1), at(ids, 2)]);
    expect(stopsShown(store.getState())).toEqual({ route, stops: [at(ids, 0), at(ids, 2)], heading: '2 stops' });
    expect(store.select({ route: null, points: [] }).ok).toBe(true);
    expect(stopsShown(store.getState())).toBeNull();
  });

  it('keeps one set of settings for each route and set of stops, for the store’s life', () => {
    const { store, route, ids } = routeOf();
    const one = stopFittedOf(store, route, [at(ids, 1)]);
    expect(stopFittedOf(store, route, [at(ids, 1)])).toBe(one);
    expect(stopFittedOf(store, route, [at(ids, 0)])).not.toBe(one);
    expect(stopFittedOf(store, route, [])).toBe(stopFittedOf(store, route, []));
    expect(one.markers.style.opening?.()).toBe(0);
  });

  // Codex round 1 of stage 5a (blocking, DEF-88): a model id may hold a line break, so "a" and "b" together and
  // "a\nb" alone are two selections, never one set of settings; a pause typed for Stop 3 is Stop 3's alone.
  it('keeps stops "a" and "b" apart from a stop "a\\nb": the pause goes to the stop shown, and no other', () => {
    const { store, route } = routeOf(3);
    const named = ['a', 'b', 'a\nb'];
    const held = store.getState().project;
    const [first] = held.scene.routes;
    if (first === undefined) throw new Error('a new scene holds a route');
    const renamed = new Map(first.points.map((point, n) => [point.id, at(named, n)]));
    const to = (id: string | null) => (id === null ? null : (renamed.get(id) ?? id));
    const routeNamed = {
      ...first,
      points: first.points.map((point) => ({ ...point, id: to(point.id) ?? point.id })),
      lines: first.lines.map((line) => ({ ...line, from: to(line.from) ?? line.from, to: to(line.to) ?? line.to })),
      leadStart: to(first.leadStart),
    };
    const project: Project = { ...held, scene: { ...held.scene, routes: [routeNamed] } };
    const apart = createStore({ project, nextId: counter('n') });
    choose(apart, route, ['a', 'b']);
    const two = stopFittedOf(apart, route, ['a', 'b']);
    choose(apart, route, ['a\nb']);
    expect(stopsShown(apart.getState())).toEqual({ route, stops: ['a\nb'], heading: 'Stop 3' });
    const third = stopFittedOf(apart, route, ['a\nb']);
    expect(third).not.toBe(two);
    if (third.pause === null) throw new Error('a stop has a pause');
    const field = createNumberField(third.pause);
    field.type('9');
    expect(field.commit()).toEqual({ ok: true, changed: true });
    expect(points(apart).map((point) => point.pauseMs)).toEqual([1_500, 1_500, 9_000]);
  });
});

// WALK-291, W-6: a swatch Tabbed to at the window's foot is brought in with room for its ring (2.4.13).
describe('the panels’ look', () => {
  it('keeps 8 px of scroll margin round a focused swatch, as round a field', () => {
    const css = readLook(new URL('panelLook.css', import.meta.url)).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toMatch(
      /\.panel__controls :is\(input, select, button, textarea, \[role="radio"\]\) \{\s*scroll-margin-block: 0\.5rem;/,
    );
  });
});

// The tests run in Node, where Vitest hands a stylesheet in empty; Node reads the file itself (no Node types here).
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readLook(url: URL): string {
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
