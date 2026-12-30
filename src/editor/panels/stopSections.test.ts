// CORE-12, stage 5a: the stop panel's fitting (stopSections.ts) on the real store, drawn through the catalogue's stop
// sections to markup (no page, no jsdom): the Marker section's first view and its part of More stop settings in both
// views; "As route" and Reset to route over stops; "Mixed" in the slider (CORE-12.A69) and the field; "Your own
// picture" and the picture's choice only while the marker is your own picture; the angle only while the picture turns
// with the route; the size refused in the design's words, said once. The section's own words and its picture's
// choices are MarkerSection.test.ts's, with stand-ins (a feature's test reaches no store: the boundaries' rule 4).
import { createElement, Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { HIDDEN_LINE, newLine, newPoint, newScene, type IdSource, type Route } from '../../core/model/scene';
import { EDITOR_SECTIONS } from '../../features/catalogue.editor';
import type { Announce } from '../kit/announce';
import {
  createChoice,
  createColour,
  createToggle,
  fieldRefusal,
  MIXED,
  NOT_A_COLOUR,
  notAChoice,
  pickChoice,
  pickColour,
  refusalShown,
  refusalUnder,
} from '../kit/choices';
import { setLinesHidden, splitLine } from '../canvas/commands';
import { createNumberField, editOfOne } from '../kit/controls';
import type { Around } from '../kit/handFocus';
import { pressReset } from '../kit/ResetToRoute';
import { withinRange } from '../kit/stopControls';
import { setPointSetting, setSceneSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import { stopFittedOf, waysFrom, type StopFitted, type StopSection } from './stopSections';

/** What the Marker section refuses a size outside its range with (DESIGN-289, section 1). */
const SIZE_RANGE = 'A marker is 4 to 16 pixels.';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A store on a new route of two waypoints, with `images` pictures, and its points' ids. */
function routeOf(images = 0): { store: Store; route: string; ids: string[] } {
  const nextId = counter('seed');
  const scene = newScene(nextId);
  const [first] = scene.routes;
  if (first === undefined) throw new Error('a new scene holds a route');
  const points = [0.3, 0.7].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = [newLine(nextId, points[0]?.id ?? '', points[1]?.id ?? '')];
  const route = { ...first, points, lines, leadStart: points[0]?.id ?? null };
  const project: Project = {
    scene: { ...scene, routes: [route] },
    images: Array.from({ length: images }, (_, n) => ({
      id: `image-${String(n + 1)}`,
      type: 'image/png' as const,
      bytes: new Uint8Array(),
    })),
  };
  return {
    store: createStore({ project, nextId: counter('new') }),
    route: route.id,
    ids: points.map((each) => each.id),
  };
}

const MARKERS: StopSection | undefined = EDITOR_SECTIONS.stop.find((section) => section.id === 'markers');
const markup = (node: ReactNode) => renderToStaticMarkup(createElement(Fragment, null, node));
const first = (fitted: StopFitted) => markup(MARKERS?.first(fitted));
const more = (fitted: StopFitted) => markup(MARKERS?.more?.(fitted));
/** Part of the line in place of Marker turns (MarkerSection.tsx's NO_TURN_YET; a panel's test imports no feature). */
const NO_TURN_YET_WORDS = 'a dot does not turn, so there is no turn to set yet';
const controls = (html: string) =>
  [...html.matchAll(/<(?:button|fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);
const at = (ids: readonly string[], n: number): string => ids[n] ?? '';
const routeIn = (store: Store): Route => {
  const route = store.getState().project.scene.routes[0];
  if (route === undefined) throw new Error('the route is there');
  return route;
};

describe('the Marker section, no stop chosen (the route’s own values)', () => {
  it('first view: Marker and Marker colour with "Line’s colour" first; no "As route", no Reset', () => {
    const { store, route } = routeOf();
    const html = first(stopFittedOf(store, route, []));
    expect(controls(html)).toEqual(['stop-marker-style', 'stop-marker-colour']);
    expect(html).toContain('<span class="rp-swatch__text">Line’s colour</span>');
    expect(html).not.toContain('As route');
    expect(html).not.toContain('Reset to route');
    expect(html).not.toContain('Your own picture');
  });

  it('More: Marker shows and Marker size; no turns or angle (a stop’s alone)', () => {
    const { store, route } = routeOf();
    const html = more(stopFittedOf(store, route, []));
    expect(controls(html)).toEqual(['stop-marker-appearance', 'stop-marker-size']);
    expect(html).toContain('<label for="stop-marker-appearance" class="cds--label" dir="auto">Marker shows</label>');
    expect(html).toMatch(/<input id="stop-marker-size"[^>]* value="8"\/>/);
    expect(html).not.toContain('rp-as-route');
  });

  it('your own picture: listed while the route’s markers are it, and its picture chosen from the project’s', () => {
    const { store, route } = routeOf(2);
    const fitted = stopFittedOf(store, route, []);
    expect(editOfOne(fitted.markers.style, 'custom').ok).toBe(true);
    expect(first(fitted)).toContain(
      '<option class="cds--select-option" value="custom" selected="">Your own picture</option>',
    );
    const html = more(fitted);
    expect(controls(html)).toEqual(['stop-marker-appearance', 'stop-marker-size', 'stop-marker-picture']);
    expect(html).toContain('<option class="cds--select-option" value="" selected="">None</option>');
    expect(html).toContain('<option class="cds--select-option" value="image-2">Picture 2</option>');
    expect(editOfOne(fitted.markers.picture, 'image-2').ok).toBe(true);
    expect(more(fitted)).toContain('<option class="cds--select-option" value="image-2" selected="">Picture 2</option>');
  });
});

describe('the Marker section over stops', () => {
  it('a new route’s stop: each control faint with "As route", no Reset; a Dot, so no turns or angle', () => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    expect(first(fitted)).toContain('As route: Vermillion #D55E00');
    const html = more(fitted);
    expect(controls(html)).toEqual(['stop-marker-size']);
    expect(html).toContain('<div class="cds--form-item rp-number-field rp-as-route cds--text-input-wrapper">');
    expect(html).toContain(
      '<div id="stop-marker-size-helper-text" class="cds--form__helper-text" dir="auto">As route</div>',
    );
    expect(html).not.toContain('Reset to route');
    // Wish CORE-12.43: turns only while the marker is a picture, the one marker the drawing turns, and (Codex round 1
    // of CORE-19) only while the preview draws that picture: until then a line says why there is no turn to set.
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerStyle', 'custom'));
    expect(fitted.picturesDrawn).toBe(false);
    expect(controls(more(fitted))).toEqual(['stop-marker-size', 'stop-marker-picture']);
    expect(more(fitted)).toContain(NO_TURN_YET_WORDS);
    const drawn = { ...fitted, picturesDrawn: true };
    expect(controls(more(drawn))).toEqual(['stop-marker-size', 'stop-marker-picture', 'stop-marker-rotation']);
    expect(more(drawn)).not.toContain(NO_TURN_YET_WORDS);
  });

  // Wish CORE-12.44 (the owner: "Yes, start it next (Recommended)"): the route has no turns or angle of its own, so
  // these two say no "As route" and offer no Reset to route, which would do nothing; they show what the drawing uses.
  it('Marker turns and Marker angle show their real value: Fixed and 0° when empty, no "As route", no Reset', () => {
    const { store, route, ids } = routeOf();
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerStyle', 'custom'));
    // As the preview will once it draws a marker's own picture (wish CORE-13.4).
    const fitted = { ...stopFittedOf(store, route, [at(ids, 1)]), picturesDrawn: true };
    // Marker turns and the angle under it, the last of Marker's More; Marker picture before them keeps "As route".
    const turnsPart = (html: string) =>
      html.slice(html.lastIndexOf('<div class="stop-panel__control">', html.indexOf('id="stop-marker-rotation"')));
    let html = more(fitted);
    expect(controls(html)).toEqual(['stop-marker-size', 'stop-marker-picture', 'stop-marker-rotation']);
    expect(turnsPart(html)).toContain('<option class="cds--select-option" value="fixed" selected="">Fixed</option>');
    expect(turnsPart(html)).not.toContain('As route');
    expect(turnsPart(html)).not.toContain('rp-as-route');
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerRotation', 'auto'));
    html = more(fitted);
    expect(controls(html)).toEqual([
      'stop-marker-size',
      'stop-marker-picture',
      'stop-marker-rotation',
      'stop-marker-turn',
    ]);
    expect(/<input id="stop-marker-turn"[^>]*>/.exec(html)?.[0]).toContain(' aria-valuetext="0°"');
    expect(turnsPart(html)).not.toContain('As route');
    expect(turnsPart(html)).not.toContain('rp-as-route');
    expect(turnsPart(html)).not.toContain('Reset to route');
  });

  it('the angle while the picture turns with the route, in degrees; no Reset for the stop’s own turn', () => {
    const { store, route, ids } = routeOf();
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerStyle', 'custom'));
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerRotation', 'auto'));
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerTurn', 45));
    const html = more({ ...stopFittedOf(store, route, [at(ids, 1)]), picturesDrawn: true });
    expect(controls(html)).toEqual([
      'stop-marker-size',
      'stop-marker-picture',
      'stop-marker-rotation',
      'stop-marker-turn',
    ]);
    const input = /<input id="stop-marker-turn"[^>]*>/.exec(html)?.[0] ?? '';
    expect(input).toContain(' min="-180" max="180" step="1"');
    expect(input).toContain(' aria-valuetext="45°"');
    expect(input).toContain(' value="45"');
  });

  it('a slider over stops that differ rests at the first stop’s value, "Mixed" its value text and line', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    store.dispatch(setPointSetting(route, both, 'markerStyle', 'custom'));
    store.dispatch(setPointSetting(route, both, 'markerRotation', 'auto'));
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'markerTurn', 30));
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerTurn', -45));
    const fitted = { ...stopFittedOf(store, route, both), picturesDrawn: true };
    expect([fitted.markers.turn?.read(), fitted.markers.turnFirst?.()]).toEqual([undefined, 30]);
    const html = more(fitted);
    const input = /<input id="stop-marker-turn"[^>]*>/.exec(html)?.[0] ?? '';
    expect(input).toContain(' value="30"');
    expect(input).toContain(` aria-valuetext="${MIXED}"`);
    expect(input).toContain(' aria-describedby="stop-marker-turn-value stop-marker-turn-help"');
    expect(html).toContain(`<p id="stop-marker-turn-help" class="cds--form__helper-text">${MIXED}</p>`);
    expect(html).not.toContain('id="stop-marker-turn-reset"');
    // A move sets every stop as one step.
    const turn = fitted.markers.turn;
    if (turn === null) throw new Error('stops have a turn');
    expect(editOfOne(turn, 10).ok).toBe(true);
    expect(routeIn(store).points.map((point) => point.markerTurn)).toEqual([10, 10]);
  });

  it('a field over stops that differ: empty with "Mixed" as its line, and Reset', () => {
    const { store, route, ids } = routeOf();
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'markerSize', 12));
    const html = more(stopFittedOf(store, route, [at(ids, 0), at(ids, 1)]));
    expect(html).toMatch(/<input id="stop-marker-size"[^>]* value=""/);
    expect(html).toContain(
      `<div id="stop-marker-size-helper-text" class="cds--form__helper-text" dir="auto">${MIXED}</div>`,
    );
    expect(html).toContain('id="stop-marker-size-reset"');
  });

  it('a stop’s own picture: "None" only while it is what shows', () => {
    const { store, route, ids } = routeOf(1);
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    expect(editOfOne(fitted.markers.style, 'custom').ok).toBe(true);
    let html = more(fitted);
    expect(html).toContain('<option class="cds--select-option" value="" selected="">None</option>');
    expect(editOfOne(fitted.markers.picture, 'image-1').ok).toBe(true);
    html = more(fitted);
    expect(html).not.toContain('>None</option>');
    expect(html).toContain('<option class="cds--select-option" value="image-1" selected="">Picture 1</option>');
    expect(html).toContain('id="stop-marker-picture-reset"');
  });
});

describe('the Marker section’s refusals', () => {
  it('a size outside 4 to 16 pixels is refused in the design’s words, shown and said once, nothing changed', () => {
    const { store, route, ids } = routeOf();
    const said: { message: string; essential: boolean }[] = [];
    const announce: Announce = (message, _priority, options) => {
      said.push({ message, essential: options?.essential === true });
    };
    const size = stopFittedOf(store, route, [at(ids, 1)]).markers.size;
    const field = createNumberField(withinRange(size, 4, 16, SIZE_RANGE), undefined, fieldRefusal(announce));
    field.type('17');
    expect(field.commit()).toEqual({ ok: false, why: 'A marker is 4 to 16 pixels.' });
    expect(field.commit()).toEqual({ ok: false, why: SIZE_RANGE });
    expect(said).toEqual([{ message: SIZE_RANGE, essential: true }]);
    expect(routeIn(store).points.map((point) => point.markerSize)).toEqual([null, null]);
    field.type('12');
    expect(field.commit()).toEqual({ ok: true, changed: true });
    expect(routeIn(store).points.map((point) => point.markerSize)).toEqual([null, 12]);
  });

  // Codex round 1 of stage 5a: Reset to route put the saved size back, yet the field kept the refused 17 and its words.
  it('Reset to route after a refused size: the route’s size shows again, its words gone, nothing entered', () => {
    const { store, route, ids } = routeOf();
    const size = stopFittedOf(store, route, [at(ids, 1)]).markers.size;
    const asRoute = size.read();
    expect(editOfOne(size, 12).ok).toBe(true);
    const field = createNumberField(withinRange(size, 4, 16, SIZE_RANGE));
    field.type('17');
    expect(field.commit()).toEqual({ ok: false, why: SIZE_RANGE });
    expect(size.reset?.()).toEqual({ ok: true, changed: true });
    expect(field.shown()).toEqual({ text: String(asRoute), typing: false, problem: null });
    expect(field.commit()).toEqual({ ok: true, changed: false });
    expect(routeIn(store).points.map((point) => point.markerSize)).toEqual([null, null]);
  });

  // Codex round 2 of stage 5a (CORE-12.39): a choice's and a colour's refusal stayed shown after a Reset that worked,
  // their own state not following the setting's resets as the number field's does.
  it('Reset to route after a refused choice and a refused colour: both their words go', () => {
    const { store, route, ids } = routeOf();
    const { style, colour } = stopFittedOf(store, route, [at(ids, 1)]).markers;
    expect(editOfOne(style, 'square').ok).toBe(true);
    expect(editOfOne(colour, '#336699').ok).toBe(true);
    const words = ['dot', 'square'] as const;
    const choiceRefused = refusalUnder(pickChoice(createChoice(style, words), 'star', null, undefined), style);
    const colourRefused = refusalUnder(pickColour(createColour(colour, []), 'blue', null, undefined), colour);
    expect(refusalShown(choiceRefused, style.resets?.())).toBe(notAChoice(words));
    expect(refusalShown(colourRefused, colour.resets?.())).toBe(NOT_A_COLOUR);
    expect(style.reset?.()).toEqual({ ok: true, changed: true });
    expect(colour.reset?.()).toEqual({ ok: true, changed: true });
    expect(refusalShown(choiceRefused, style.resets?.())).toBeNull();
    expect(refusalShown(colourRefused, colour.resets?.())).toBeNull();
    expect(routeIn(store).points.map((point) => [point.markerStyle, point.markerColour])).toEqual([
      [null, null],
      [null, null],
    ]);
  });
});

// CORE-12, stage 5b: the Label section through the catalogue on the real store (DESIGN-289, section 5's tests).
const LABELS: StopSection | undefined = EDITOR_SECTIONS.stop.find((section) => section.id === 'labels');
const labelFirst = (fitted: StopFitted) => markup(LABELS?.first(fitted));
const labelMore = (fitted: StopFitted) => markup(LABELS?.more?.(fitted));
const LABEL_MORE = [
  'stop-label-size',
  'stop-label-width',
  'stop-label-across',
  'stop-label-down',
  'stop-label-text-colour',
  'stop-label-background',
  'stop-label-opacity',
];

/** What the Label section refuses a size outside its range with (DESIGN-289, section 1). */
const LABEL_SIZE_RANGE = 'A label is 16 to 48 pixels.';

describe('Label and the video’s switch "Text labels" (CORE-08.27)', () => {
  const OFF = 'Text labels is off under Video export, so no label shows.';

  it.each([
    ['no stop chosen', 0],
    ['one stop', 1],
    ['several stops', 2],
  ])('%s: the settings already handed out follow the switch, off and on again, telling who watches', (_, chosen) => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, ids.slice(0, chosen));
    const { textLabels } = fitted.labels;
    const asRoute = chosen > 0;
    let told = 0;
    const stop = textLabels.subscribe(() => (told += 1));
    expect(textLabels.read()).toBe(true);
    expect(labelFirst(fitted)).not.toContain(OFF);
    store.dispatch(setSceneSetting('export', 'textLabels', false));
    expect(told).toBe(1);
    expect(textLabels.read()).toBe(false);
    expect(labelFirst(fitted)).toContain(`>${asRoute ? 'As route. ' : ''}${OFF}<`);
    store.dispatch(setSceneSetting('export', 'textLabels', true));
    expect(told).toBe(2);
    expect(textLabels.read()).toBe(true);
    expect(labelFirst(fitted)).not.toContain(OFF);
    expect(labelFirst(fitted).includes('>As route<')).toBe(asRoute);
    stop();
  });

  // The case the wish was written for (CORE-08.27).
  it('a stop’s Label set to On stays On with the switch off, and is still On when it goes on again', () => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    const { appearance } = fitted.labels;
    expect(editOfOne(appearance, 'on')).toEqual({ ok: true, changed: true });
    for (const shows of [false, true]) {
      store.dispatch(setSceneSetting('export', 'textLabels', shows));
      expect(appearance.read()).toBe('on');
      expect(routeIn(store).points.map((point) => point.labelAppearance)).toEqual([null, 'on']);
      expect(labelFirst(fitted)).toContain('value="on" selected=""');
      expect(labelFirst(fitted).includes(`>${OFF}<`)).toBe(!shows);
    }
  });
});

describe('the Label section, no stop chosen (the route’s own values)', () => {
  it('Label in the first view, its seven in More; no "As route", no Reset', () => {
    const { store, route } = routeOf();
    const fitted = stopFittedOf(store, route, []);
    expect(controls(labelFirst(fitted))).toEqual(['stop-label-appearance']);
    const html = labelFirst(fitted) + labelMore(fitted);
    expect(controls(labelMore(fitted))).toEqual(LABEL_MORE);
    expect(html).not.toContain('As route');
    expect(html).not.toContain('Reset to route');
  });

  it('sets the route’s own label values, each of the eight, never a stop’s', () => {
    const { store, route } = routeOf();
    const { labels } = stopFittedOf(store, route, []);
    expect(labels.firsts).toBeNull();
    const done = [
      editOfOne(labels.appearance, 'on'),
      editOfOne(labels.size, 32),
      editOfOne(labels.width, 40),
      editOfOne(labels.offsetX, -50),
      editOfOne(labels.offsetY, 50),
      editOfOne(labels.textColour, '#0072b2'),
      editOfOne(labels.backgroundColour, '#f0e442'),
      editOfOne(labels.backgroundOpacity, 0.4),
    ];
    expect(done.every((result) => result.ok && result.changed)).toBe(true);
    expect(routeIn(store).settings.labels).toEqual({
      appearance: 'on',
      size: 32,
      width: 40,
      offsetX: -50,
      offsetY: 50,
      textColour: '#0072b2',
      backgroundColour: '#f0e442',
      backgroundOpacity: 0.4,
    });
    const own = routeIn(store).points.flatMap((point) => [
      point.labelAppearance,
      point.labelSize,
      point.labelWidth,
      point.labelOffsetX,
      point.labelOffsetY,
      point.labelTextColour,
      point.labelBackgroundColour,
      point.labelBackgroundOpacity,
    ]);
    expect(own.every((value) => value === null)).toBe(true);
  });
});

describe('the Label section over stops', () => {
  it('a new route’s stop: each control faint with "As route", the colours’ words, no Reset', () => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    const html = labelFirst(fitted) + labelMore(fitted);
    expect(controls(html)).toEqual(['stop-label-appearance', ...LABEL_MORE]);
    expect(html).toContain('<div class="cds--form-item rp-number-field rp-as-route cds--text-input-wrapper">');
    expect(html).toContain('As route: Near black #1A1A1A');
    expect(html).toContain('As route: White #FFFFFF');
    expect(html.match(/>As route</g)).toHaveLength(6);
    expect(html).not.toContain('Reset to route');
  });

  it('several stops set in one step: one undo puts every label field back', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    const { labels } = stopFittedOf(store, route, both);
    const before = store.getState().project;
    expect(editOfOne(labels.width, 30)).toEqual({ ok: true, changed: true });
    expect(routeIn(store).points.map((point) => point.labelWidth)).toEqual([30, 30]);
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toBe(before);
    expect(editOfOne(labels.backgroundColour, '#009e73').ok).toBe(true);
    expect(routeIn(store).points.map((point) => point.labelBackgroundColour)).toEqual(['#009e73', '#009e73']);
  });

  it('Reset only while own or mixed; it empties every selected stop as ONE undo, hands focus on, says so', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'labelOffsetX', 20));
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'labelOffsetX', -20));
    const fitted = stopFittedOf(store, route, both);
    const html = labelMore(fitted);
    expect(controls(html)).toEqual([...LABEL_MORE.slice(0, 3), 'stop-label-across-reset', ...LABEL_MORE.slice(3)]);
    const before = store.getState().project;
    const said: { message: string; essential: boolean }[] = [];
    const announce: Announce = (message, _priority, options) => {
      said.push({ message, essential: options?.essential === true });
    };
    const focused: string[] = [];
    const button = { name: 'Reset to route' };
    const document = {
      activeElement: button as { name: string } | null,
      body: { name: 'body' },
      getElementById: (id: string) => ({ focus: () => focused.push(id) }),
    };
    const around: Around<{ name: string }> = { ownerDocument: document, contains: (node) => node === button };
    const { reset } = fitted.labels.offsetX;
    if (reset === undefined) throw new Error('a stop’s label across resets');
    const looks: (() => void)[] = [];
    const later = (each: () => void) => looks.push(each);
    expect(pressReset({ reset }, 'Label across', null, announce, around, 'stop-label-across', later)).toBeNull();
    expect(routeIn(store).points.map((point) => point.labelOffsetX)).toEqual([null, null]);
    document.activeElement = document.body;
    looks.forEach((look) => look());
    expect(focused).toEqual(['stop-label-across']);
    expect(said).toEqual([{ message: 'Label across reset to route', essential: false }]);
    expect(labelMore(fitted)).not.toContain('Reset to route');
    expect(store.getState().undo).toBe('Reset to route');
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toBe(before);
    expect(routeIn(store).points.map((point) => point.labelOffsetX)).toEqual([20, -20]);
  });

  it('a slider over stops that differ rests at the first stop’s value, "Mixed" its value text and line', () => {
    const { store, route, ids } = routeOf();
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'labelBackgroundOpacity', 0.3));
    const fitted = stopFittedOf(store, route, [at(ids, 0), at(ids, 1)]);
    const { backgroundOpacity, firsts } = fitted.labels;
    expect([backgroundOpacity.read(), firsts?.backgroundOpacity()]).toEqual([undefined, 0.3]);
    const html = labelMore(fitted);
    const input = /<input id="stop-label-opacity"[^>]*>/.exec(html)?.[0] ?? '';
    expect(input).toContain(' value="30"');
    expect(input).toContain(` aria-valuetext="${MIXED}"`);
    expect(html).toContain(`<p id="stop-label-opacity-help" class="cds--form__helper-text">${MIXED}</p>`);
    expect(html).toContain('id="stop-label-opacity-reset"');
    // Over a stop with none of its own, the first stop's value is the route's.
    expect(stopFittedOf(store, route, [at(ids, 1), at(ids, 0)]).labels.firsts?.width()).toBe(15);
  });

  it('a label size outside 16 to 48 pixels is refused in the design’s words, shown and said once, none set', () => {
    const { store, route, ids } = routeOf();
    const said: { message: string; essential: boolean }[] = [];
    const announce: Announce = (message, _priority, options) => {
      said.push({ message, essential: options?.essential === true });
    };
    const size = stopFittedOf(store, route, [at(ids, 1)]).labels.size;
    const field = createNumberField(withinRange(size, 16, 48, LABEL_SIZE_RANGE), undefined, fieldRefusal(announce));
    field.type('49');
    expect(field.commit()).toEqual({ ok: false, why: LABEL_SIZE_RANGE });
    expect(field.shown().problem).toBe(LABEL_SIZE_RANGE);
    expect(field.commit()).toEqual({ ok: false, why: LABEL_SIZE_RANGE });
    expect(said).toEqual([{ message: LABEL_SIZE_RANGE, essential: true }]);
    expect(routeIn(store).points.map((point) => point.labelSize)).toEqual([null, null]);
    field.type('48');
    expect(field.commit()).toEqual({ ok: true, changed: true });
    expect(routeIn(store).points.map((point) => point.labelSize)).toEqual([null, 48]);
  });
});

describe('a stop’s lines out, one switch each (CORE-13.8, D308)', () => {
  /**
   * Stop 1 (a) runs through two bends (p, q) to Stop 4 (c), and both ways to Stop 5 (d); from d one line runs on to a
   * bend at a dead end (Bend 6, e). The points list's rows: a, p, q, c, d, e.
   */
  function branched() {
    const nextId = counter('ways');
    const scene = newScene(nextId);
    const [held] = scene.routes;
    if (held === undefined) throw new Error('a new scene holds a route');
    const kinds = { a: 'stop', p: 'bend', q: 'bend', c: 'stop', d: 'stop', e: 'bend' } as const;
    const points = Object.entries(kinds).map(
      ([name, kind], i) => [name, newPoint(nextId, { x: 0.1 * (i + 1), y: 0.5, kind })] as const,
    );
    const id = (name: string) => points.find(([each]) => each === name)?.[1].id ?? '';
    const line = (from: string, to: string) => ({ ...newLine(nextId, id(from), id(to)), id: `${from}${to}` });
    const twoWay = { ...line('a', 'd'), direction: 'both ways' as const };
    const lines = [line('a', 'p'), line('p', 'q'), line('q', 'c'), twoWay, line('d', 'e')];
    const route = { ...held, points: points.map(([, point]) => point), lines, leadStart: id('a') };
    const project: Project = { scene: { ...scene, routes: [route] }, images: [] };
    return { store: createStore({ project, nextId: counter('new') }), route: route.id, id };
  }
  const LINES: StopSection | undefined = EDITOR_SECTIONS.stop.find((section) => section.id === 'lines');
  const ways = (fitted: StopFitted) => fitted.lines?.read().map(({ id, name }) => [id, name]);

  it('each way out of a stop, through its bends up to the next stop, or to a bend where it ends', () => {
    const { store, id } = branched();
    expect(waysFrom(routeIn(store), id('a'))).toEqual([
      { lineIds: ['ap', 'pq', 'qc'], to: id('c') },
      { lineIds: ['ad'], to: id('d') },
    ]);
    expect(waysFrom(routeIn(store), id('d'))).toEqual([
      { lineIds: ['ad'], to: id('a') },
      { lineIds: ['de'], to: id('e') },
    ]);
    expect(waysFrom(routeIn(store), id('c'))).toEqual([]);
  });

  it('named for the point each reaches, as the points list names it, with one stop chosen; none otherwise', () => {
    const { store, route, id } = branched();
    expect(ways(stopFittedOf(store, route, [id('a')]))).toEqual([
      ['stop-line-1', 'Line to Stop 4'],
      ['stop-line-2', 'Line to Stop 5'],
    ]);
    expect(ways(stopFittedOf(store, route, [id('d')]))).toEqual([
      ['stop-line-1', 'Line to Stop 1'],
      ['stop-line-2', 'Line to Bend 6'],
    ]);
    expect(ways(stopFittedOf(store, route, [id('c')]))).toEqual([]);
    expect(stopFittedOf(store, route, []).lines).toBeNull();
    expect(stopFittedOf(store, route, [id('a'), id('d')]).lines).toBeNull();
  });

  it('a switch over each way: on while it shows, "Mixed" while they differ, a press setting all as one step', () => {
    const { store, route, id } = branched();
    const fitted = stopFittedOf(store, route, [id('a')]);
    const drawn = () => markup(LINES?.first(fitted));
    const colours = () => routeIn(store).lines.map((line) => line.colour);
    expect(drawn()).toMatch(/<button[^>]*id="stop-line-1"[^>]*role="switch"[^>]*aria-checked="true"/);
    expect(drawn()).toContain('Line to Stop 4');
    const [through] = fitted.lines?.read() ?? [];
    if (through === undefined) throw new Error('a way');
    // On, a press hides the way's three lines, one step; off, the switch reads so.
    expect(createToggle(through.setting).set(false)).toEqual({ ok: true, changed: true });
    const hidden = [HIDDEN_LINE, HIDDEN_LINE, HIDDEN_LINE, null, null];
    expect([colours(), store.getState().undo]).toEqual([hidden, 'Hide line']);
    expect(drawn()).toMatch(/<button[^>]*id="stop-line-1"[^>]*aria-checked="false"/);
    store.undo();
    // A mix reads "Mixed" and draws off, so a press shows them all, one step.
    store.dispatch(setLinesHidden(route, ['pq'], true));
    expect(drawn()).toContain(MIXED);
    expect(drawn()).toMatch(/<button[^>]*id="stop-line-1"[^>]*aria-checked="false"/);
    expect(createToggle(through.setting).set(true)).toEqual({ ok: true, changed: true });
    expect([colours(), store.getState().undo]).toEqual([[null, null, null, null, null], 'Show line']);
    store.undo();
    expect(colours()).toEqual([null, HIDDEN_LINE, null, null, null]);
  });

  it('read live: the same list and settings while the ways stay the same; a way an edit changes is read again', () => {
    const { store, route, id } = branched();
    const lines = stopFittedOf(store, route, [id('a')]).lines;
    const before = lines?.read();
    store.dispatch(setLinesHidden(route, ['ad'], true));
    expect(lines?.read()).toBe(before);
    // A bend put into the two-way line: that way now runs through it, its switch over both its lines.
    store.dispatch(splitLine(route, 'ad', { x: 0.5, y: 0.8, kind: 'bend' }));
    const after = lines?.read();
    expect(after).not.toBe(before);
    expect(after?.map(({ name }) => name)).toEqual(['Line to Stop 4', 'Line to Stop 6']);
    expect(after?.[0]?.setting).toBe(before?.[0]?.setting);
    expect(after?.[1]?.setting.read()).toBe(false);
    expect(waysFrom(routeIn(store), id('a'))[1]?.lineIds).toHaveLength(2);
  });
});
