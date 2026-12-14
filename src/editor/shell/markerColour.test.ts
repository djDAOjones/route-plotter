// CORE-12, stage 5a: the markers' colour on the route as one control over two route fields, `colour` and `colourFrom`
// (the stop panel with no stop chosen; CORE-13's D302 answer), on the real store through the shell's fitting, on the
// head colour's pattern: it reads FOLLOW or the own colour; FOLLOW picked sets `colourFrom` alone, the own colour kept;
// a colour picked while following is one undo step setting both.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createColour, FOLLOW } from '../kit/choices';
import { LINES_COLOUR, OKABE_ITO } from '../kit/swatches';
import { removeRoute, setRouteSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import { markerColourSetting, WORDS } from './settings';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

const VERMILLION = '#d55e00';
const BLUE = '#0072b2';

/** A store on one route of one stop, its markers at the model's default (their own colour, Vermillion). */
function made(): { store: Store; route: string } {
  const nextId = counter('seed');
  const a = newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' });
  const route = { ...newRoute(nextId), points: [a], leadStart: a.id };
  const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
  return { store: createStore({ project, nextId: counter('new') }), route: route.id };
}

const markers = (store: Store) => {
  const settings = store.getState().project.scene.routes[0]?.settings.markers;
  return { from: settings?.colourFrom, own: settings?.colour };
};
const colourOf = (store: Store, route: string) =>
  createColour(markerColourSetting(store, route), OKABE_ITO, { name: LINES_COLOUR });

describe('the markers’ colour on the route as one control', () => {
  it('reads the own colour, or FOLLOW while the markers take the line’s colour', () => {
    const { store, route } = made();
    const setting = markerColourSetting(store, route);
    expect(setting.read()).toBe(VERMILLION);
    store.dispatch(setRouteSetting(route, 'markers', 'colourFrom', 'line'));
    expect(setting.read()).toBe(FOLLOW);
  });

  it('FOLLOW picked sets colourFrom alone, as one step, the own colour kept; picked again, no step', () => {
    const { store, route } = made();
    const colour = colourOf(store, route);
    expect(colour.choose(FOLLOW)).toEqual({ ok: true, changed: true });
    expect(markers(store)).toEqual({ from: 'line', own: VERMILLION });
    expect(store.getState().undo).toBe('Change the markers settings');
    expect(colour.said()).toBe('Line’s colour');
    expect(colour.choose(FOLLOW)).toEqual({ ok: true, changed: false });
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(store.getState().undo).toBeNull();
  });

  it('a colour picked while following is ONE undo step setting both; one Undo restores both', () => {
    const { store, route } = made();
    const colour = colourOf(store, route);
    colour.choose(FOLLOW);
    expect(colour.choose(BLUE)).toEqual({ ok: true, changed: true });
    expect(markers(store)).toEqual({ from: 'own', own: BLUE });
    expect(store.getState().undo).toBe('Change the markers settings');
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(markers(store)).toEqual({ from: 'line', own: VERMILLION });
    expect(colour.shown()).toBeNull();
    expect(store.redo()).toEqual({ ok: true, changed: true });
    expect(markers(store)).toEqual({ from: 'own', own: BLUE });
  });

  it('a colour picked while the markers have their own sets it as one step', () => {
    const { store, route } = made();
    expect(colourOf(store, route).choose(BLUE)).toEqual({ ok: true, changed: true });
    expect(markers(store)).toEqual({ from: 'own', own: BLUE });
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect([markers(store), store.getState().undo]).toEqual([{ from: 'own', own: VERMILLION }, null]);
  });

  it('holds nothing once the route is gone', () => {
    const { store, route } = made();
    const setting = markerColourSetting(store, route);
    store.dispatch(removeRoute(route));
    expect(setting.read()).toBeUndefined();
    expect(colourOf(store, route).choose(FOLLOW)).toEqual({ ok: false, why: WORDS.missing });
  });
});
