// CORE-12, stage 4: the route panel's frame drawn to markup (no page, no jsdom) on the real store and the catalogue's
// route sections: with no route selected, one line in a container that takes focus; for the route selected, its
// sections under real headings whose ids never meet the scene panel's, drawn again for another route once the
// selection changes; its contents keyed by the route's id; and a new route's ten controls, the owner's count (criterion
// 6, M5 at most 15). The focus rule as the route changes is proved on its own functions, with stand-ins for the page,
// since there is no page here; the page's run proves it on a page.
import { createElement, createRef, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { EDITOR_SECTIONS } from '../../features/catalogue.editor';
import { editOfOne } from '../kit/controls';
import { createPictureChooser } from '../shell/pictureLogic';
import { createStore, type Store } from '../store/store';
import {
  contentsOf,
  focusAgain,
  focusHeldIn,
  NO_ROUTE,
  ROUTE_SETTINGS,
  RoutePanel,
  routeShown,
  stopsFor,
  type Container,
  type Contents,
} from './RoutePanel';
import { routeFittedOf } from './routeSections';
import { ScenePanel } from './ScenePanel';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}
/** A store holding a scene of two new routes, `route-1` and `route-2`, nothing selected. */
function storeOf(): Store {
  const ids = counter('route');
  const scene = newScene(ids);
  return createStore({
    project: { scene: { ...scene, routes: [...scene.routes, newRoute(ids)] }, images: [] },
    nextId: counter('new'),
  });
}
const drawn = (store: Store) =>
  renderToStaticMarkup(createElement(RoutePanel, { store, sections: EDITOR_SECTIONS.route }))
    .replace(/ style="[^"]*"/g, '');
const select = (store: Store, route: string | null) => {
  expect(store.select({ route, points: [] }).ok).toBe(true);
};
/** The ids of the controls drawn, in reading order: a switch, a select, a group of swatches, a field or a slider. */
const controls = (html: string) =>
  [...html.matchAll(/<(?:button|fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);

describe('the route panel’s frame', () => {
  it('with no route selected draws one line, in a named group that takes focus and is out of the tab order', () => {
    expect(drawn(storeOf())).toBe(
      `<div class="route-panel" role="group" aria-label="${ROUTE_SETTINGS}" tabindex="-1">` +
        `<p class="route-panel__none">${NO_ROUTE}</p></div>`,
    );
    expect(NO_ROUTE).toBe('Choose a route to see its line and lead');
    // The group focus may land on is named (the cold review's point 2, WCAG 4.1.2).
    expect(ROUTE_SETTINGS).toBe('Route settings');
  });

  it('shows no route when the one selected is gone', () => {
    const routes = [{ id: 'route-1' }];
    expect(routeShown({ project: { scene: { routes } }, selection: { route: 'route-1' } })).toBe('route-1');
    expect(routeShown({ project: { scene: { routes } }, selection: { route: 'route-9' } })).toBeNull();
    expect(routeShown({ project: { scene: { routes } }, selection: { route: null } })).toBeNull();
  });

  it('draws the selected route’s sections, Line then Lead, each a region named by its own heading', () => {
    const store = storeOf();
    select(store, 'route-1');
    const html = drawn(store);
    expect(
      html.startsWith(
        `<div class="route-panel" role="group" aria-label="${ROUTE_SETTINGS}" tabindex="-1"><div>` +
          `<section class="panel__section" aria-labelledby="route-line-heading">` +
          `<h3 id="route-line-heading" class="panel__heading">Line</h3><div class="panel__controls">`,
      ),
    ).toBe(true);
    expect(html).toContain(
      '<section class="panel__section" aria-labelledby="route-lead-heading">' +
        '<h3 id="route-lead-heading" class="panel__heading">Lead</h3><div class="panel__controls">',
    );
    expect(html.indexOf('route-line-heading')).toBeLessThan(html.indexOf('route-lead-heading'));
    expect(html).not.toContain(NO_ROUTE);
  });

  it('draws the route selected now: another route’s values once the selection changes', () => {
    const store = storeOf();
    expect(editOfOne(routeFittedOf(store, 'route-2').line.thickness, 12).ok).toBe(true);
    expect(editOfOne(routeFittedOf(store, 'route-2').lead.startsAtMs, 1500).ok).toBe(true);
    select(store, 'route-1');
    const one = drawn(store);
    expect(one).toMatch(/<input id="line-width"[^>]* value="3"\/>/);
    expect(one).toMatch(/<input id="lead-starts-at"[^>]* value="0"\/>/);
    select(store, 'route-2');
    const two = drawn(store);
    expect(two).toMatch(/<input id="line-width"[^>]* value="12"\/>/);
    expect(two).toMatch(/<input id="lead-starts-at"[^>]* value="1500"\/>/);
    select(store, null);
    expect(drawn(store)).toContain(NO_ROUTE);
  });

  it(
    'keys its contents by the route’s id, so another route’s controls are made afresh, ' +
      'with no text typed carried over',
    () => {
      const store = storeOf();
      const held = createRef<string | null>();
      const one = contentsOf(store, EDITOR_SECTIONS.route, 'route-1', held);
      const two = contentsOf(store, EDITOR_SECTIONS.route, 'route-2', held);
      expect(isValidElement(one) && isValidElement(two)).toBe(true);
      expect(one.key).toBe('route-1');
      expect(two.key).toBe('route-2');
      expect(contentsOf(store, EDITOR_SECTIONS.route, 'route-1', held).key).toBe('route-1');
    },
  );

  it('shows ten controls on a new route: four for its line and six for its lead (criterion 6, M5 at most 15)', () => {
    const store = storeOf();
    select(store, 'route-1');
    const ids = controls(drawn(store));
    expect(ids).toEqual([
      'line-colour',
      'line-width',
      'line-dash',
      'line-appearance',
      'lead-visible',
      'lead-head',
      'lead-head-colour',
      'lead-timing',
      'lead-speed',
      'lead-starts-at',
    ]);
    expect(ids).toHaveLength(10);
  });

  it('gives no id that the scene panel’s sections give, on one page', () => {
    const store = storeOf();
    select(store, 'route-1');
    // CORE-20: the session's chooser, as the page hands it, so Choose image's id is among the scene's.
    const chooser = createPictureChooser({ store, decode: () => Promise.resolve(null) });
    const page = [
      drawn(store),
      renderToStaticMarkup(createElement(ScenePanel, { store, sections: EDITOR_SECTIONS.scene, slot: 'panels', chooser })),
      renderToStaticMarkup(createElement(ScenePanel, { store, sections: EDITOR_SECTIONS.scene, slot: 'exportPanel', chooser })),
    ].join('');
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((found) => found[1]);
    expect(ids.length).toBeGreaterThan(20);
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
  });
});

describe('as the route shown changes', () => {
  /** A stand-in element: its id, its nearest ancestor with an id (itself first), and whether it is in the contents. */
  interface Spot {
    readonly id: string;
    readonly inside: boolean;
    readonly named: Spot | null;
    closest(selectors: string): Spot | null;
  }
  const spot = (id: string, inside: boolean, named: Spot | null = null): Spot => {
    const made: Spot = { id, inside, named, closest: () => (id === '' ? named : made) };
    return made;
  };
  const contents = (active: Spot | null): Contents<Spot> => ({
    ownerDocument: { activeElement: active },
    contains: (node) => node?.inside === true,
  });

  it('keeps the id of the control that held focus in the contents as they went', () => {
    expect(focusHeldIn(contents(spot('lead-speed', true)))).toBe('lead-speed');
    // A swatch's radio has no id of its own: its group's is kept.
    expect(focusHeldIn(contents(spot('', true, spot('lead-head-colour', true))))).toBe('lead-head-colour');
    expect(focusHeldIn(contents(spot('', true)))).toBe('');
  });

  it('keeps nothing when focus was elsewhere, or the contents were never drawn', () => {
    expect(focusHeldIn(contents(spot('clock-length', false)))).toBeNull();
    expect(focusHeldIn(contents(null))).toBeNull();
    expect(focusHeldIn(null)).toBeNull();
  });

  /**
   * A stand-in container: the controls its new contents hold, by the selectors that find them; what took focus, in
   * order.
   */
  function container(found: Readonly<Record<string, string>>, takes = true) {
    const focused: string[] = [];
    let now: unknown = null;
    const element = (name: string) => {
      const made = {
        name,
        focus: () => {
          focused.push(name);
          if (takes) now = made;
        },
      };
      return made;
    };
    const elements = new Map(Object.entries(found).map(([selectors, name]) => [selectors, element(name)]));
    const room: Container<{ focus(): void }> = {
      find: (selectors) => elements.get(selectors) ?? null,
      focus: () => {
        focused.push('the container');
        now = 'the container';
      },
      focused: () => now,
    };
    return { room, focused };
  }

  it('hands focus to the control with the same id in the new route’s contents', () => {
    const { room, focused } = container({ '[id="lead-speed"]:is(input, select, textarea, button)': 'the new Speed' });
    focusAgain(room, 'lead-speed');
    expect(focused).toEqual(['the new Speed']);
  });

  it('hands focus to the radio picked in a group of swatches with that id, else its first control', () => {
    const first = '[id="lead-head-colour"] :is(input, select, textarea, button, [role="radio"][tabindex="0"])';
    expect(stopsFor('lead-head-colour')).toEqual([
      '[id="lead-head-colour"]:is(input, select, textarea, button)',
      '[id="lead-head-colour"] [role="radio"][aria-checked="true"]',
      first,
    ]);
    const picked = container({
      '[id="lead-head-colour"] [role="radio"][aria-checked="true"]': 'the picked swatch',
      [first]: 'the first swatch',
    });
    focusAgain(picked.room, 'lead-head-colour');
    expect(picked.focused).toEqual(['the picked swatch']);
    const mixed = container({ [first]: 'the first swatch' });
    focusAgain(mixed.room, 'lead-head-colour');
    expect(mixed.focused).toEqual(['the first swatch']);
  });

  it(
    'hands focus to the container when the new contents have no control with that id, or it will not take focus',
    () => {
      const none = container({});
      focusAgain(none.room, 'line-trail-length');
      expect(none.focused).toEqual(['the container']);
      const unnamed = container({});
      focusAgain(unnamed.room, '');
      expect(unnamed.focused).toEqual(['the container']);
      const refuses = container(
        { '[id="lead-speed"]:is(input, select, textarea, button)': 'a Speed that takes no focus' },
        false,
      );
      focusAgain(refuses.room, 'lead-speed');
      expect(refuses.focused).toEqual(['a Speed that takes no focus', 'the container']);
    },
  );

  it('moves no focus when it was not in the contents', () => {
    const { room, focused } = container({ '[id="lead-speed"]:is(input, select, textarea, button)': 'the new Speed' });
    focusAgain(room, null);
    expect(focused).toEqual([]);
  });
});
