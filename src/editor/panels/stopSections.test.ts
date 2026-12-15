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
import { newLine, newPoint, newScene, type IdSource, type Route } from '../../core/model/scene';
import { EDITOR_SECTIONS } from '../../features/catalogue.editor';
import type { Announce } from '../kit/announce';
import {
  createChoice,
  createColour,
  fieldRefusal,
  MIXED,
  NOT_A_COLOUR,
  notAChoice,
  pickChoice,
  pickColour,
  refusalShown,
  refusalUnder,
} from '../kit/choices';
import { createNumberField, editOfOne } from '../kit/controls';
import { withinRange } from '../kit/stopControls';
import { setPointSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import { stopFittedOf, type StopFitted, type StopSection } from './stopSections';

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
  it('a new route’s stop: each control faint with "As route", no Reset; turns Fixed, so no angle', () => {
    const { store, route, ids } = routeOf();
    const fitted = stopFittedOf(store, route, [at(ids, 1)]);
    expect(first(fitted)).toContain('As route: Vermillion #D55E00');
    const html = more(fitted);
    expect(controls(html)).toEqual(['stop-marker-size', 'stop-marker-rotation']);
    expect(html).toContain('<div class="cds--form-item rp-number-field rp-as-route cds--text-input-wrapper">');
    expect(html).toContain(
      '<div id="stop-marker-size-helper-text" class="cds--form__helper-text" dir="auto">As route</div>',
    );
    expect(html).toContain(
      '<div id="stop-marker-rotation-helper-text" class="cds--form__helper-text" dir="auto">As route</div>',
    );
    expect(html).not.toContain('Reset to route');
  });

  it('the angle while the picture turns with the route, in degrees, with Reset for the stop’s own turn', () => {
    const { store, route, ids } = routeOf();
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerRotation', 'auto'));
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerTurn', 45));
    const html = more(stopFittedOf(store, route, [at(ids, 1)]));
    expect(controls(html)).toEqual([
      'stop-marker-size',
      'stop-marker-rotation',
      'stop-marker-rotation-reset',
      'stop-marker-turn',
      'stop-marker-turn-reset',
    ]);
    const input = /<input id="stop-marker-turn"[^>]*>/.exec(html)?.[0] ?? '';
    expect(input).toContain(' min="-180" max="180" step="1"');
    expect(input).toContain(' aria-valuetext="45°"');
    expect(input).toContain(' value="45"');
  });

  it('a slider over stops that differ rests at the first stop’s value, "Mixed" its value text and line', () => {
    const { store, route, ids } = routeOf();
    const both = [at(ids, 0), at(ids, 1)];
    store.dispatch(setPointSetting(route, both, 'markerRotation', 'auto'));
    store.dispatch(setPointSetting(route, [at(ids, 0)], 'markerTurn', 30));
    store.dispatch(setPointSetting(route, [at(ids, 1)], 'markerTurn', -45));
    const fitted = stopFittedOf(store, route, both);
    expect([fitted.markers.turn?.read(), fitted.markers.turnFirst?.()]).toEqual([undefined, 30]);
    const html = more(fitted);
    const input = /<input id="stop-marker-turn"[^>]*>/.exec(html)?.[0] ?? '';
    expect(input).toContain(' value="30"');
    expect(input).toContain(` aria-valuetext="${MIXED}"`);
    expect(input).toContain(' aria-describedby="stop-marker-turn-help"');
    expect(html).toContain(`<p id="stop-marker-turn-help" class="cds--form__helper-text">${MIXED}</p>`);
    expect(html).toContain('id="stop-marker-turn-reset"');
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
