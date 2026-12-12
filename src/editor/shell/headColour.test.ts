// CORE-12, stage 4: the head's colour as one control over two route fields (D296, the owner's criterion 4), on the
// real store through the shell's fitting: it reads FOLLOW or the own colour; FOLLOW picked sets `headColourFrom` alone,
// the own colour kept; a swatch picked while following is one undo step setting both; and a head that follows is drawn,
// by the lead module's own evaluation, in the line's colour, the new one after the line's colour changes.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Route } from '../../core/model/scene';
import { composeTimeline, leadAt } from '../../core/timing/timeline';
import { CATALOGUE } from '../../features/catalogue';
import { createColour, FOLLOW } from '../kit/choices';
import { LINES_COLOUR } from '../kit/swatches';
import { removeRoute, setRouteSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import { headColourSetting, routeSetting } from './settings';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

const NEAR_BLACK = '#111111';
const VERMILLION = '#d55e00';
const GREEN = '#009e73';
const SWATCHES = [
  { hex: NEAR_BLACK, name: 'Near black' },
  { hex: VERMILLION, name: 'Vermillion' },
];

/** A store on one route of two stops and one line, walked in 9 s by total time, its head at v3's near-black. */
function made(): { store: Store; route: string } {
  const nextId = counter('seed');
  const a = newPoint(nextId, { x: 0.2, y: 0.5, kind: 'stop' });
  const b = newPoint(nextId, { x: 0.8, y: 0.5, kind: 'stop' });
  const plain = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  const lead = { ...plain.settings.lead, timing: 'total time', totalTimeMs: 9_000 } as const;
  const route = { ...plain, settings: { ...plain.settings, lead } };
  const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
  return { store: createStore({ project, nextId: counter('new') }), route: route.id };
}

const lead = (store: Store) => {
  const settings = store.getState().project.scene.routes[0]?.settings.lead;
  return { from: settings?.headColourFrom, own: settings?.headColour };
};
const undoName = (store: Store) => store.getState().undo;

describe('the head’s colour as one control', () => {
  it('reads the own colour, or FOLLOW while the head follows the line', () => {
    const { store, route } = made();
    const setting = headColourSetting(store, route);
    expect(setting.read()).toBe(NEAR_BLACK);
    store.dispatch(setRouteSetting(route, 'lead', 'headColourFrom', 'line'));
    expect(setting.read()).toBe(FOLLOW);
  });

  it(
    'picking FOLLOW sets only headColourFrom, as one step named "Change the lead settings", the own colour kept',
    () => {
      const { store, route } = made();
      const colour = createColour(headColourSetting(store, route), SWATCHES, { name: LINES_COLOUR });
      expect(colour.choose(VERMILLION)).toEqual({ ok: true, changed: true });
      expect(colour.choose(FOLLOW)).toEqual({ ok: true, changed: true });
      expect(lead(store)).toEqual({ from: 'line', own: VERMILLION });
      // The literal label (the cold review's point 4): every lead field's step carries this one name, so comparing with
      // another lead command's label could not fail.
      expect(undoName(store)).toBe('Change the lead settings');
      expect(colour.said()).toBe('Line’s colour');
      expect(colour.choose(FOLLOW)).toEqual({ ok: true, changed: false });
    },
  );

  it(
    'a swatch picked while following is ONE undo step setting both; one Undo restores the following and the own colour',
    () => {
      const { store, route } = made();
      const colour = createColour(headColourSetting(store, route), SWATCHES, { name: LINES_COLOUR });
      store.dispatch(setRouteSetting(route, 'lead', 'headColourFrom', 'line'));
      expect(colour.choose(VERMILLION)).toEqual({ ok: true, changed: true });
      expect(lead(store)).toEqual({ from: 'own', own: VERMILLION });
      expect(undoName(store)).toBe('Change the lead settings');
      expect(store.undo()).toEqual({ ok: true, changed: true });
      expect(lead(store)).toEqual({ from: 'line', own: NEAR_BLACK });
      expect(colour.shown()).toBeNull();
      expect(store.redo()).toEqual({ ok: true, changed: true });
      expect(lead(store)).toEqual({ from: 'own', own: VERMILLION });
    },
  );

  it('picking the colour held while the head has its own is no step, and Redo is kept', () => {
    const { store, route } = made();
    const colour = createColour(headColourSetting(store, route), SWATCHES, { name: LINES_COLOUR });
    colour.choose(VERMILLION);
    store.undo();
    expect(colour.choose(NEAR_BLACK)).toEqual({ ok: true, changed: false });
    expect([undoName(store), store.getState().redo]).toEqual([null, 'Change the lead settings']);
    store.redo();
    expect(colour.choose('#D55E00')).toEqual({ ok: true, changed: false });
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect([lead(store), undoName(store)]).toEqual([{ from: 'own', own: NEAR_BLACK }, null]);
  });

  it('holds nothing once the route is gone', () => {
    const { store, route } = made();
    const setting = headColourSetting(store, route);
    store.dispatch(removeRoute(route));
    expect(setting.read()).toBeUndefined();
    expect(createColour(setting, SWATCHES, { name: LINES_COLOUR }).choose(FOLLOW)).toEqual({
      ok: false,
      why: 'This setting is no longer there.',
    });
  });
});

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** The colour of each head the lead module evaluates for `route` at `ms`, through the catalogue's own lead. */
function headColours(route: Route, ms: number): unknown[] {
  const module = CATALOGUE.route.find((each) => each.id === 'lead');
  if (module === undefined) throw new Error('the catalogue has no lead');
  const timeline = composeTimeline(route, 1);
  const shape = { points: route.points, lines: route.lines, leadStart: route.leadStart, marks: route.marks };
  const input = { route: { shape, timeline }, seed: 1, scale: 1, timeMs: ms, lead: leadAt(timeline, ms) };
  const result = module.evaluate({ ...input, settings: module.select(route.settings) });
  if (!result.ok) throw new Error(result.reason);
  const heads = isObject(result.value) ? result.value.heads : undefined;
  if (!Array.isArray(heads)) throw new Error('the lead drew no heads');
  return heads.map((head: unknown) => (isObject(head) ? head.colour : undefined));
}

describe('a head that follows the line', () => {
  it('is drawn in the line’s colour, and in the new one after the line’s colour changes', () => {
    const { store, route } = made();
    const routeNow = (): Route => {
      const found = store.getState().project.scene.routes[0];
      if (found === undefined) throw new Error('the route is gone');
      return found;
    };
    expect(headColours(routeNow(), 4_500)).toEqual([null]);
    expect(
      createColour(headColourSetting(store, route), SWATCHES, { name: LINES_COLOUR }).choose(FOLLOW).ok,
    ).toBe(true);
    const line = routeNow().settings.line.colour;
    expect(line).not.toBe(GREEN);
    expect(headColours(routeNow(), 4_500)).toEqual([line]);
    expect(createColour(routeSetting(store, route, 'line', 'colour'), []).choose(GREEN)).toEqual({
      ok: true,
      changed: true,
    });
    expect(headColours(routeNow(), 4_500)).toEqual([GREEN]);
  });
});
