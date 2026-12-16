// CORE-12, stage 5a (CORE-12.A61, A62): Reset to route, its press proved on its own function with stand-ins for the
// page (no page, no jsdom), as the hand-over of focus is (handFocus.test.ts), and on the real store through the shell's
// stop fitter: a reset taken is one undo step, hands focus held in the going button to its control and says
// "<Label> reset to route" once; a reset refused is shown, said once as essential, and not said again while it shows,
// focus staying. The button is drawn to markup: Carbon's small ghost button, its words, its control's label unseen.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { stopSetting } from '../shell/settings';
import { setPointSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import type { Announce } from './announce';
import type { Result } from './controls';
import type { Around } from './handFocus';
import {
  focusStopOf,
  handsBackAsItGoes,
  pressReset,
  RESET_TO_ROUTE,
  resetSaid,
  ResetToRoute,
  type FocusStop,
} from './ResetToRoute';

/** What was said, with how. */
function announcer() {
  const said: { message: string; priority: string | undefined; essential: boolean }[] = [];
  const announce: Announce = (message, priority, options) => {
    said.push({ message, priority, essential: options?.essential === true });
  };
  return { said, announce };
}

/** A stand-in for the page: focus in the button's box or elsewhere, the ids focused, and the looks put off. */
function page(focusedInside: boolean) {
  const focused: string[] = [];
  const inside = { name: 'Reset to route' };
  const outside = { name: 'another control' };
  const body = { name: 'the body' };
  const document = {
    activeElement: (focusedInside ? inside : outside) as { readonly name: string } | null,
    body,
    getElementById: (id: string) => ({ focus: () => focused.push(id) }),
  };
  const around: Around<{ readonly name: string }> = { ownerDocument: document, contains: (node) => node === inside };
  const looks: (() => void)[] = [];
  const later = (look: () => void) => looks.push(look);
  /** The button has gone and focus fell to the body; the looks run. */
  const gone = () => {
    document.activeElement = body;
    looks.forEach((look) => look());
  };
  return { around, focused, later, gone };
}

const resettable = (result: Result) => ({ calls: 0, reset() { this.calls += 1; return result; } });

describe('a press of Reset to route', () => {
  it('taken: hands focus to its control once the button has gone, and says "<Label> reset to route" once', () => {
    const { said, announce } = announcer();
    const { around, focused, later, gone } = page(true);
    const setting = resettable({ ok: true, changed: true });
    expect(pressReset(setting, 'Marker', null, announce, around, 'marker-style', later)).toBeNull();
    expect(setting.calls).toBe(1);
    expect(focused).toEqual([]);
    gone();
    expect(focused).toEqual(['marker-style']);
    expect(said).toEqual([{ message: 'Marker reset to route', priority: 'polite', essential: false }]);
    expect(resetSaid('Marker colour')).toBe('Marker colour reset to route');
  });

  it('taken with focus elsewhere (a pointer that does not focus): moves no focus, still says the words', () => {
    const { said, announce } = announcer();
    const { around, focused, later, gone } = page(false);
    pressReset(resettable({ ok: true, changed: true }), 'Marker', null, announce, around, 'marker-style', later);
    gone();
    expect(focused).toEqual([]);
    expect(said.map((each) => each.message)).toEqual(['Marker reset to route']);
  });

  it('taken with no change: says nothing and moves nothing', () => {
    const { said, announce } = announcer();
    const { around, focused, later, gone } = page(true);
    const unchanged = resettable({ ok: true, changed: false });
    expect(pressReset(unchanged, 'Marker', null, announce, around, 'm', later)).toBeNull();
    gone();
    expect([said, focused]).toEqual([[], []]);
  });

  it('refused: gives the words to show, says them once as essential, again not while they show; focus stays', () => {
    const { said, announce } = announcer();
    const { around, focused, later, gone } = page(true);
    const why = 'Another change is in progress. Finish it, then try again.';
    const setting = resettable({ ok: false, why });
    expect(pressReset(setting, 'Marker', null, announce, around, 'marker-style', later)).toBe(why);
    expect(pressReset(setting, 'Marker', why, announce, around, 'marker-style', later)).toBe(why);
    gone();
    expect(focused).toEqual([]);
    expect(said).toEqual([{ message: why, priority: 'polite', essential: true }]);
  });

  it('with no announcer, says nothing and still resets', () => {
    const setting = resettable({ ok: true, changed: true });
    expect(pressReset(setting, 'Marker', null, undefined, null, 'marker-style')).toBeNull();
    expect(setting.calls).toBe(1);
  });
});

// REVIEW-291, B1: an Undo or Redo with focus on Reset to route leaves the stops as the route, and the button goes
// unpressed; focus fell to the page's body. As it goes, it hands focus to its control as a press does.
describe('the button going with focus in it, with no press (handsBackAsItGoes)', () => {
  it('hands focus to its control once the button has gone, once', () => {
    const { around, focused, later, gone } = page(true);
    const goes = handsBackAsItGoes(around, 'stop-marker-style', later);
    expect(focused).toEqual([]);
    goes();
    gone();
    expect(focused).toEqual(['stop-marker-style']);
  });

  it('moves nothing when focus is elsewhere as it goes (StrictMode at mount, a change of selection)', () => {
    const { around, focused, later, gone } = page(false);
    handsBackAsItGoes(around, 'stop-marker-style', later)();
    gone();
    expect(focused).toEqual([]);
    expect(() => handsBackAsItGoes(null, 'stop-marker-style', later)()).not.toThrow();
  });

  it('is the button’s layout effect, read through its own box, so it runs as the button goes', () => {
    const text = readText(new URL('ResetToRoute.tsx', import.meta.url));
    expect(text).toMatch(
      /useLayoutEffect\(\(\) => handsBackAsItGoes\(resetAround\(box\.current\), controlId\), \[controlId\]\);/,
    );
  });
});

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A store on one route of three stops. */
function threeStops(): { store: Store; route: string; ids: string[] } {
  const nextId = counter('seed');
  const points = [0.2, 0.5, 0.8].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const route = { ...newRoute(nextId), points, leadStart: points[0]?.id ?? null };
  const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
  return {
    store: createStore({ project, nextId: counter('new') }),
    route: route.id,
    ids: points.map((each) => each.id),
  };
}

describe('Reset to route on the real store', () => {
  it('empties the field on every selected stop as ONE undo step, and the stops show as the route', () => {
    const { store, route, ids } = threeStops();
    store.dispatch(setPointSetting(route, [ids[0] ?? ''], 'markerStyle', 'square'));
    store.dispatch(setPointSetting(route, [ids[1] ?? ''], 'markerStyle', 'flag'));
    const setting = stopSetting(store, route, ids, 'markerStyle', (each) => each.settings.markers.style);
    expect(setting.whose()).toBe('mixed');
    const mixed = store.getState().project;
    const { said, announce } = announcer();
    expect(pressReset(setting, 'Marker', null, announce, null, 'marker-style')).toBeNull();
    expect(setting.whose()).toBe('as route');
    expect(store.getState().undo).toBe('Reset to route');
    expect(said.map((each) => each.message)).toEqual(['Marker reset to route']);
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(store.getState().project).toBe(mixed);
  });
});

describe('the button drawn', () => {
  it('is Carbon’s small ghost button with the words "Reset to route", its control’s label unseen in its name', () => {
    const html = renderToStaticMarkup(
      createElement(ResetToRoute, {
        id: 'marker-style-reset',
        labelText: 'Marker',
        setting: resettable({ ok: true, changed: true }),
        controlId: 'marker-style',
      }),
    );
    expect(RESET_TO_ROUTE).toBe('Reset to route');
    expect(html).toBe(
      '<div class="rp-reset"><button id="marker-style-reset" aria-label="Reset to route (Marker)" ' +
        'class="rp-reset__button cds--btn cds--btn--sm cds--layout--size-sm cds--btn--ghost" type="button">' +
        'Reset to route</button></div>',
    );
    // WALK-291, W-3: no visually hidden span, whose text the page's reflow and spacing checks read as clipped.
    expect(html).not.toContain('cds--visually-hidden');
  });
});

// The tests run in Node, where Vitest hands a stylesheet in empty; Node reads the file itself (no Node types here).
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readText(url: URL): string {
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

describe('the button’s look and wiring (resetLook.css, ResetToRoute.tsx)', () => {
  // Codex round 2 of stage 5a (CORE-12.39): the logic is stopSections.test.ts's, on the real store; this pins that both
  // controls draw their refusal through it, observing the setting's resets as the number field does.
  it('a choice and a colour show their refusal only while no Reset has worked since', () => {
    for (const file of ['SettingChoice.tsx', 'SettingColour.tsx']) {
      const text = readText(new URL(file, import.meta.url));
      expect(text).toContain('useSyncExternalStore(subscribe, readResets, readResets)');
      expect(text).toContain('refusalShown(refusal, resets)');
    }
  });

  it('is at least 44 px each way, over Carbon’s 32 px small size', () => {
    const css = readText(new URL('resetLook.css', import.meta.url)).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toMatch(
      /\.cds--btn\.rp-reset__button \{\s*min-block-size: 2\.75rem;\s*min-inline-size: 2\.75rem;\s*\}/,
    );
  });

  it('presses through pressReset with the panel’s announcer, the words showing and its own box', () => {
    const text = readText(new URL('ResetToRoute.tsx', import.meta.url));
    expect(text).toMatch(/const announce = useContext\(FieldAnnouncer\);/);
    expect(text).toMatch(
      new RegExp(
        /setProblem\(pressReset\(setting, labelText, problem, announce, /.source +
          /resetAround\(box\.current\), controlId\)\);/.source,
      ),
    );
  });
});

// WALK-291, W-2: a colour's id is its fieldset's, which takes no focus, so focus handed to it after its Reset fell to
// the page's body. The hand-over now reads the control's own place for focus.
describe('where focus goes in the control a reset hands it to (focusStopOf)', () => {
  /** A stand-in element: its name, whether it takes focus, and what each selector finds inside it. */
  const element = (name: string, takes: boolean, inside: Record<string, Stand | null> = {}): Stand => ({
    name,
    matches: () => takes,
    querySelector: (selectors) => inside[selectors] ?? null,
  });
  interface Stand extends FocusStop<Stand> {
    readonly name: string;
  }
  it('a control that takes focus itself (a select, a number field) is its own place', () => {
    const select = element('select', true);
    expect(focusStopOf(select)).toBe(select);
  });
  it('a group of swatches gives its picked radio, else its Tab stop, else itself; none gives none', () => {
    const picked = element('Vermillion', false);
    const stop = element('Black', false);
    const checked = element('fieldset', false, { '[role="radio"][aria-checked="true"]': picked });
    expect(focusStopOf(checked)?.name).toBe('Vermillion');
    expect(
      focusStopOf(
        element('fieldset', false, { '[role="radio"][tabindex="0"], input, select, textarea, button': stop }),
      )?.name,
    ).toBe('Black');
    expect(focusStopOf(element('fieldset', false))?.name).toBe('fieldset');
    expect(focusStopOf<Stand>(null)).toBeNull();
  });
});
