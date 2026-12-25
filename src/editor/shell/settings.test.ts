// CORE-05, stage 4: the kit's slider and number field on the real store, through the shell's fitting. These are the
// logic halves of DEF-97 and DEF-20.1 and the item's check "a slider dragged and paused makes one undo entry"; their
// page halves (a real input, a real thumb) are stage 4's second chat's and stage 5's accessibility run.
import { describe, expect, expectTypeOf, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { RETIRED_WORDS } from '../../adapters/io/fixtures';
import { HIDDEN_LINE, newLine, newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createChoice, createColour, createToggle, heldOf, heldWords } from '../kit/choices';
import { createNumberField, createSlider, type Begun, type Setting } from '../kit/controls';
import { addRoute, removeRoute, setPointSetting, setRouteSetting } from '../store/command';
import { createStore, type Store } from '../store/store';
import { lineShownSetting, routeSetting, sceneSetting, stopSetting, videoSizeSettings, WORDS } from './settings';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A store on one route of two stops, its line 3 pixels thick (the default). */
function oneRoute(seed = 'seed'): { project: Project; route: string } {
  const nextId = counter(seed);
  const a = newPoint(nextId, { x: 0.2, y: 0.2, kind: 'stop' });
  const b = newPoint(nextId, { x: 0.8, y: 0.8, kind: 'stop' });
  const route = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  return { project: { scene: { ...newScene(nextId), routes: [route] }, images: [] }, route: route.id };
}

function made(): { store: Store; route: string } {
  const { project, route } = oneRoute();
  return { store: createStore({ project, nextId: counter('new') }), route };
}

const thickness = (store: Store): number | undefined => store.getState().project.scene.routes[0]?.settings.line.thickness;
const steps = (store: Store) => ({ undo: store.getState().undo, redo: store.getState().redo, gesture: store.getState().gesture });

describe('a slider on the store', () => {
  it('a slider dragged and paused makes one undo entry: Undo gives back the value the drag found, Redo the one it left', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    expect(slider.start()).toEqual({ ok: true, changed: false });
    for (const value of [4, 6, 9, 12, 15]) {
      expect(slider.move(value)).toEqual({ ok: true, changed: true });
      expect(slider.shown()).toBe(value);
    }
    // A pause is nothing: no timer exists, so a test cannot wait and need not.
    expect(slider.end()).toEqual({ ok: true, changed: true });
    expect(steps(store)).toEqual({ undo: 'Change the line settings', redo: null, gesture: null });
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect([thickness(store), slider.shown(), store.getState().undo]).toEqual([3, 3, null]);
    expect(store.redo()).toEqual({ ok: true, changed: true });
    expect([thickness(store), slider.shown()]).toEqual([15, 15]);
  });

  it('a drag that ends where it began makes no step, and Redo is kept', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    slider.nudge(8);
    store.undo();
    slider.start();
    slider.move(20);
    slider.move(3);
    expect(slider.end()).toEqual({ ok: true, changed: false });
    expect(steps(store)).toEqual({ undo: null, redo: 'Change the line settings', gesture: null });
  });

  it('a drag given up puts back the value held and makes no step', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    slider.start();
    slider.move(30);
    expect(store.getState().gesture).toBe('Change the line settings');
    expect(slider.giveUp()).toEqual({ ok: true, changed: true });
    expect([thickness(store), slider.shown()]).toEqual([3, 3]);
    expect(steps(store)).toEqual({ undo: null, redo: null, gesture: null });
  });

  it('a value the model refuses during a drag changes nothing, says why in its words, and the drag goes on', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    slider.start();
    slider.move(10);
    expect(slider.move(41)).toEqual({ ok: false, why: 'Enter a number from 1 to 40 pixels.' });
    expect([thickness(store), slider.dragging()]).toEqual([10, true]);
    slider.end();
    expect(store.getState().undo).toBe('Change the line settings');
  });

  it('a nudge is one step', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    expect(slider.nudge(4)).toEqual({ ok: true, changed: true });
    expect(slider.nudge(5)).toEqual({ ok: true, changed: true });
    store.undo();
    expect(thickness(store)).toBe(4);
  });
});

describe('every control shows the value it holds (DEF-20.1, its logic half)', () => {
  it('after Open, after Undo and after another control commits, with no call to bring it into step', () => {
    const { store, route } = made();
    const setting = routeSetting(store, route, 'line', 'thickness');
    const slider = createSlider(setting);
    const field = createNumberField(setting);
    const clock = createNumberField(sceneSetting(store, 'clock', 'fixedLengthMs'));
    const shown = () => [slider.shown(), field.shown().text];
    expect(shown()).toEqual([3, '3']);

    const other = createNumberField(setting);
    other.type('11');
    expect(other.commit()).toEqual({ ok: true, changed: true });
    expect(shown()).toEqual([11, '11']);

    store.undo();
    expect(shown()).toEqual([3, '3']);

    const { project } = oneRoute();
    const opened = structuredClone(project);
    const first = opened.scene.routes[0];
    if (first === undefined) throw new Error('the project has a route');
    first.settings.line.thickness = 27;
    opened.scene.settings.clock.fixedLengthMs = 4_000;
    expect(store.open(opened)).toEqual({ ok: true, changed: true });
    expect([...shown(), clock.shown().text]).toEqual([27, '27', '4000']);
  });

  it('a control of a route since removed shows nothing and begins nothing, and shows it again on Undo', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    const field = createNumberField(routeSetting(store, route, 'line', 'thickness'));
    store.dispatch(removeRoute(route));
    expect([slider.shown(), field.shown().text]).toEqual([undefined, '']);
    expect(slider.start()).toEqual({ ok: false, why: WORDS.missing });
    field.type('5');
    expect(field.commit()).toEqual({ ok: false, why: WORDS.missing });
    expect(steps(store).gesture).toBeNull();
    store.undo();
    expect(slider.shown()).toBe(3);
  });
});

describe('text typed is never lost (DEF-97, its logic half)', () => {
  it('stays as typed through Undo, another control’s commit and Open', () => {
    const { store, route } = made();
    const setting = routeSetting(store, route, 'line', 'thickness');
    const field = createNumberField(setting);
    createSlider(setting).nudge(9);
    field.type('17');
    store.undo();
    expect(field.shown().text).toBe('17');
    createSlider(setting).nudge(22);
    expect(field.shown().text).toBe('17');
    expect(store.open(oneRoute('other').project)).toEqual({ ok: true, changed: true });
    expect(field.shown()).toEqual({ text: '17', typing: true, problem: null });
  });

  it('a commit that is not a number, one the model refuses and one refused because a drag is open each keep the text and say why', () => {
    const { store, route } = made();
    const setting = routeSetting(store, route, 'line', 'thickness');
    const field = createNumberField(setting);

    field.type('twelve');
    expect(field.commit().ok).toBe(false);
    expect(field.shown()).toMatchObject({ text: 'twelve', typing: true });

    field.type('2.5');
    expect(field.commit()).toEqual({ ok: true, changed: true });
    field.type('0');
    expect(field.commit()).toEqual({ ok: false, why: 'Enter a number from 1 to 40 pixels.' });
    expect(field.shown()).toEqual({ text: '0', typing: true, problem: 'Enter a number from 1 to 40 pixels.' });
    expect(steps(store)).toEqual({ undo: 'Change the line settings', redo: null, gesture: null });

    const drag = createSlider(secondRoute(store));
    drag.start();
    field.type('8');
    expect(field.commit()).toEqual({ ok: false, why: WORDS.gestureOpen });
    expect(field.shown()).toEqual({ text: '8', typing: true, problem: WORDS.gestureOpen });
    drag.end();
    expect(field.commit()).toEqual({ ok: true, changed: true });
    expect(field.shown()).toEqual({ text: '8', typing: false, problem: null });
  });

  it('the model’s check keeps an integer setting whole', () => {
    const { store } = made();
    const field = createNumberField(sceneSetting(store, 'clock', 'fixedLengthMs'));
    field.type('2500.5');
    const result = field.commit();
    expect(result.ok).toBe(false);
    expect(field.shown().text).toBe('2500.5');
  });

  it('Escape gives the text up and shows the value held', () => {
    const { store, route } = made();
    const field = createNumberField(routeSetting(store, route, 'line', 'thickness'));
    field.type('19');
    expect(field.escape()).toEqual({ ok: true, changed: false });
    expect(field.shown()).toEqual({ text: '3', typing: false, problem: null });
    expect(steps(store)).toEqual({ undo: null, redo: null, gesture: null });
  });

  it('committing the value already held makes no step and keeps Redo', () => {
    const { store, route } = made();
    const setting = routeSetting(store, route, 'line', 'thickness');
    createSlider(setting).nudge(6);
    store.undo();
    const field = createNumberField(setting);
    field.type('3.0');
    expect(field.commit()).toEqual({ ok: true, changed: false });
    expect(steps(store)).toEqual({ undo: null, redo: 'Change the line settings', gesture: null });
  });
});

/** A second route's thickness, so a drag on it is open while a field on the first commits. */
function secondRoute(store: Store) {
  store.dispatch(addRoute());
  const added = store.getState().project.scene.routes[1];
  if (added === undefined) throw new Error('a route was added');
  return routeSetting(store, added.id, 'line', 'thickness');
}

describe('the orders of events on the store (the claim’s point 4)', () => {
  it('a start refused while another drag is open changes nothing, and touches nothing of the drag open', () => {
    const { store, route } = made();
    const setting = routeSetting(store, route, 'line', 'thickness');
    const first = createSlider(setting);
    const second = createSlider(setting);
    first.start();
    first.move(10);
    expect(second.start()).toEqual({ ok: false, why: WORDS.gestureOpen });
    expect([second.move(30), second.end(), second.giveUp()].every((result) => result.ok && !result.changed)).toBe(true);
    expect([thickness(store), store.getState().gesture]).toEqual([10, 'Change the line settings']);
    first.end();
    expect([thickness(store), steps(store).undo, steps(store).gesture]).toEqual([10, 'Change the line settings', null]);
  });

  it('a move with no start, two ends and an end after a give-up make no step and leave no gesture open', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    slider.move(9);
    expect(steps(store)).toEqual({ undo: null, redo: null, gesture: null });
    slider.start();
    slider.move(9);
    slider.end();
    expect(slider.end()).toEqual({ ok: true, changed: false });
    slider.start();
    slider.move(12);
    slider.giveUp();
    expect(slider.end()).toEqual({ ok: true, changed: false });
    expect([thickness(store), steps(store)]).toEqual([9, { undo: 'Change the line settings', redo: null, gesture: null }]);
    store.undo();
    expect(store.getState().undo).toBeNull();
  });

  it('a drag that Open closes ends refused, its edit ended once, and the next drag begins', () => {
    const { store, route } = made();
    const slider = createSlider(routeSetting(store, route, 'line', 'thickness'));
    slider.start();
    slider.move(9);
    store.open(oneRoute().project);
    expect(slider.move(10)).toEqual({ ok: false, why: WORDS.gestureClosed });
    expect(slider.end()).toEqual({ ok: false, why: WORDS.gestureClosed });
    expect([slider.dragging(), store.getState().undo]).toEqual([false, null]);
    expect(slider.start()).toEqual({ ok: true, changed: false });
    slider.end();
  });
});

describe('a page learns of a change', () => {
  it('a setting calls its listener after a change made elsewhere, until stopped', () => {
    const { store, route } = made();
    let calls = 0;
    const stop = routeSetting(store, route, 'line', 'thickness').subscribe(() => (calls += 1));
    store.dispatch(setRouteSetting(route, 'line', 'thickness', 9));
    store.undo();
    stop();
    store.redo();
    expect(calls).toBe(2);
  });
});

describe('the words', () => {
  it('each refusal a field can show is plain, none of its words retired', () => {
    for (const [name, words] of Object.entries(WORDS)) expect(words, name).not.toMatch(RETIRED_WORDS);
  });

  it('each refusal says, word for word, what was agreed (D181)', () => {
    expect(WORDS).toEqual({
      gestureOpen: 'Another change is in progress. Finish it, then try again.',
      gestureClosed: 'That change was ended elsewhere, so nothing was kept.',
      missing: 'This setting is no longer there.',
      nothingToUndo: 'There is nothing to undo.',
      nothingToRedo: 'There is nothing to redo.',
      notAPlayback: 'That is not a position or speed the player can take.',
    });
  });

  it('the model’s problem reaches the field in its declaration’s words, and another change in progress in the agreed words', () => {
    const { store, route } = made();
    const field = createNumberField(routeSetting(store, route, 'line', 'thickness'));
    field.type('0');
    expect(field.commit()).toEqual({ ok: false, why: 'Enter a number from 1 to 40 pixels.' });
    const slider = createSlider(sceneSetting(store, 'clock', 'fixedLengthMs'));
    slider.start();
    field.type('8');
    expect(field.commit()).toEqual({ ok: false, why: 'Another change is in progress. Finish it, then try again.' });
    expect(field.shown().problem).toBe('Another change is in progress. Finish it, then try again.');
    slider.giveUp();
  });
});

describe('the fitter for any field kind (CORE-12 stage 2)', () => {
  it('fits a choice and a colour on the route, each pick one step', () => {
    const { project, route } = oneRoute();
    const store = createStore({ project, nextId: counter('new') });
    const style = createChoice(routeSetting(store, route, 'markers', 'style'), ['dot', 'square', 'flag', 'custom', 'none']);
    expect(style.choose('square')).toEqual({ ok: true, changed: true });
    const colour = createColour(routeSetting(store, route, 'line', 'colour'), []);
    expect(colour.choose('#336699')).toEqual({ ok: true, changed: true });
    const settings = store.getState().project.scene.routes[0]?.settings;
    expect([settings?.markers.style, settings?.line.colour]).toEqual(['square', '#336699']);
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(store.getState().project).toEqual(project);
  });

  it('passes the model’s refusal of a word outside the declared choices on, in its words', () => {
    const { project } = oneRoute();
    const store = createStore({ project, nextId: counter('new') });
    // Widened to any word, as a panel's choice hands on what its select reports.
    const setting: Setting<string> = sceneSetting(store, 'clock', 'length');
    const begun = setting.begin();
    if (!begun.ok) throw new Error(begun.why);
    // A word outside the type: the model's check (`checkScene`) refuses it, as the store gives it.
    const set = begun.edit.set('forever');
    expect(set).toEqual({ ok: false, why: expect.stringMatching(/^Enter one of /) as unknown });
    begun.edit.cancel();
    expect(store.getState().project).toEqual(project);
  });
});

describe('the stop fitter: "as route", several stops, "reset to route" (CORE-12 stage 2, D301)', () => {
  const setUp = () => {
    const { project, route } = oneRoute();
    const store = createStore({ project, nextId: counter('new') });
    const ids = project.scene.routes[0]?.points.map((point) => point.id) ?? [];
    const size = stopSetting(store, route, ids, 'markerSize', (each) => each.settings.markers.size);
    return { store, route, ids, size, routeSize: project.scene.routes[0]?.settings.markers.size };
  };

  it('shows the route’s value while no stop holds one, and follows the route', () => {
    const { store, route, size, routeSize } = setUp();
    expect([size.read(), size.whose()]).toEqual([routeSize, 'as route']);
    store.dispatch(setRouteSetting(route, 'markers', 'size', 14));
    expect([size.read(), size.whose()]).toEqual([14, 'as route']);
  });

  it('sets the field on every selected stop as one step, then reads it as their own', () => {
    const { store, size } = setUp();
    expect(createSlider(size).nudge(12)).toEqual({ ok: true, changed: true });
    expect(store.getState().project.scene.routes[0]?.points.map((point) => point.markerSize)).toEqual([12, 12]);
    expect([size.read(), size.whose()]).toEqual([12, 'own']);
    expect(store.getState().undo).toBe('Change the selected stops');
    store.undo();
    expect(size.whose()).toBe('as route');
  });

  it('shows nothing for mixed values, and a pick sets them all alike', () => {
    const { store, route, ids, size } = setUp();
    store.dispatch(setPointSetting(route, [ids[0] ?? ''], 'markerSize', 6));
    expect([size.read(), size.whose()]).toEqual([undefined, 'mixed']);
    expect(createSlider(size).nudge(9)).toEqual({ ok: true, changed: true });
    expect([size.read(), size.whose()]).toEqual([9, 'own']);
  });

  it('resets to the route as one step, and a reset with nothing set makes none', () => {
    const { store, size, routeSize } = setUp();
    expect(size.reset()).toEqual({ ok: true, changed: false });
    createSlider(size).nudge(12);
    expect(size.reset()).toEqual({ ok: true, changed: true });
    expect([size.read(), size.whose()]).toEqual([routeSize, 'as route']);
    expect(store.getState().undo).toBe('Reset to route');
  });

  // Codex round 2 of stage 5a (CORE-12.40): a reset that changed nothing still raised the count while the store was
  // asked, so whatever read it then might drop a field's typed text though nothing was reset.
  it('a reset that changes nothing counts none, even while the store is asked; one that changes counts first', () => {
    const { store, route, ids } = setUp();
    const seen: number[] = [];
    const watched: Store = {
      ...store,
      dispatch: (command) => {
        seen.push(size.resets());
        return store.dispatch(command);
      },
    };
    const size = stopSetting(watched, route, ids, 'markerSize', (each) => each.settings.markers.size);
    expect(size.reset()).toEqual({ ok: true, changed: false });
    expect([size.resets(), seen]).toEqual([0, [0]]);
    expect(createSlider(size).nudge(12)).toEqual({ ok: true, changed: true });
    seen.length = 0;
    const told: number[] = [];
    const stop = store.subscribe(() => told.push(size.resets()));
    expect(size.reset()).toEqual({ ok: true, changed: true });
    stop();
    expect([size.resets(), seen, told]).toEqual([1, [1], [1]]);
  });

  it('refuses out-of-range values in the model’s words, and shows nothing once a stop is gone', () => {
    const { store, route, size } = setUp();
    expect(createSlider(size).nudge(17)).toEqual({ ok: false, why: 'Enter a whole number from 4 to 16 pixels, or null; a whole number from 4 to 16 pixels, or null.' });
    const gone = stopSetting(store, route, ['gone'], 'markerSize', (each) => each.settings.markers.size);
    expect([gone.read(), gone.whose(), gone.begin()]).toEqual([undefined, undefined, { ok: false, why: WORDS.missing }]);
    expect(gone.reset()).toEqual({ ok: false, why: WORDS.missing });
  });

  it('tells a mix from "as route" and own, and fits a slider as any setting of numbers', () => {
    const { store, route, ids, size } = setUp();
    expectTypeOf(size).toExtend<Setting>();
    expect(size.mixed()).toBe(false);
    store.dispatch(setPointSetting(route, [ids[0] ?? ''], 'markerSize', 6));
    expect(size.mixed()).toBe(true);
    store.dispatch(setPointSetting(route, ids, 'markerSize', 6));
    expect([size.mixed(), size.whose()]).toEqual([false, 'own']);
  });

  it('shows a stop’s picture as none while neither it nor the route has one, and still begins an edit', () => {
    const { store, route, ids } = setUp();
    const picture = stopSetting(store, route, ids, 'markerPicture', (each) => each.settings.markers.picture);
    expectTypeOf<ReturnType<typeof picture.read>>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<ReturnType<typeof picture.begin>>().toEqualTypeOf<Begun<string>>();
    expect([picture.read(), picture.whose(), picture.mixed()]).toEqual([null, 'as route', false]);
    const begun = picture.begin();
    expect(begun.ok).toBe(true);
    if (begun.ok) expect(begun.edit.cancel()).toEqual({ ok: true, changed: false });
    expect(store.getState().undo).toBeNull();
  });

  it('shows nothing, no mix, and refuses an edit and a reset with its route removed or no stop selected', () => {
    const { store, route, ids } = setUp();
    const none = stopSetting(store, route, [], 'markerSize', (each) => each.settings.markers.size);
    const kept = stopSetting(store, route, ids, 'markerSize', (each) => each.settings.markers.size);
    expect(store.getState().project.scene.routes.map((each) => each.id)).toEqual([route]);
    expect([none.read(), none.whose(), none.mixed(), none.begin()]).toEqual([undefined, undefined, false, { ok: false, why: WORDS.missing }]);
    expect(none.reset()).toEqual({ ok: false, why: WORDS.missing });
    expect(store.getState().undo).toBeNull();
    store.dispatch(removeRoute(route));
    for (const each of [none, kept]) {
      expect([each.read(), each.whose(), each.mixed(), each.begin()]).toEqual([undefined, undefined, false, { ok: false, why: WORDS.missing }]);
      expect(each.reset()).toEqual({ ok: false, why: WORDS.missing });
    }
  });

  it('gives a control a new snapshot when a mix ends or comes back while the value reads as none (remove the route, undo)', () => {
    const { store, route, ids, size } = setUp();
    store.dispatch(setPointSetting(route, [ids[0] ?? ''], 'markerSize', 6));
    const snapshot = heldOf(size);
    const mixed = snapshot();
    expect([mixed, heldWords(mixed)]).toEqual([{ value: undefined, mixed: true }, 'Mixed']);
    expect(snapshot()).toBe(mixed);
    store.dispatch(removeRoute(route));
    const gone = snapshot();
    expect(gone).not.toBe(mixed);
    expect([gone, heldWords(gone)]).toEqual([{ value: undefined, mixed: false }, 'Not available']);
    expect(snapshot()).toBe(gone);
    store.undo();
    const back = snapshot();
    expect(back).not.toBe(gone);
    expect([back, heldWords(back)]).toEqual([{ value: undefined, mixed: true }, 'Mixed']);
  });
});

describe('whether lines show, one switch over them (CORE-13.8, D308)', () => {
  /** A store on one route of three stops a → b → c, and its two lines' ids. */
  function threeStops() {
    const nextId = counter('lines');
    const [a, b, c] = [0.2, 0.5, 0.8].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
    if (a === undefined || b === undefined || c === undefined) throw new Error('three stops');
    const lines = [newLine(nextId, a.id, b.id), newLine(nextId, b.id, c.id)];
    const route = { ...newRoute(nextId), points: [a, b, c], lines, leadStart: a.id };
    const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
    const store = createStore({ project, nextId: counter('new') });
    return { store, route: route.id, lineIds: lines.map((line) => line.id) };
  }
  const colours = (store: Store) => store.getState().project.scene.routes[0]?.lines.map((line) => line.colour);

  it('on while every line shows; a press hides them all as one step, "Hide line"; one Undo shows them again', () => {
    const { store, route, lineIds } = threeStops();
    const shown = lineShownSetting(store, route, lineIds);
    expect([shown.read(), shown.mixed?.()]).toEqual([true, false]);
    expect(createToggle(shown).set(false)).toEqual({ ok: true, changed: true });
    expect(colours(store)).toEqual([HIDDEN_LINE, HIDDEN_LINE]);
    expect([shown.read(), shown.mixed?.(), store.getState().undo]).toEqual([false, false, 'Hide line']);
    expect(createToggle(shown).set(true)).toEqual({ ok: true, changed: true });
    expect([colours(store), store.getState().undo]).toEqual([[null, null], 'Show line']);
    store.undo();
    store.undo();
    expect(colours(store)).toEqual([null, null]);
    expect(store.getState().undo).toBeNull();
  });

  it('lines that differ read as none, "Mixed"; a press shows them all, "Show line"', () => {
    const { store, route, lineIds } = threeStops();
    const shown = lineShownSetting(store, route, lineIds);
    expect(createToggle(lineShownSetting(store, route, lineIds.slice(1))).set(false).ok).toBe(true);
    expect(store.getState().gesture).toBeNull();
    const held = heldOf(shown)();
    expect([held, heldWords(held)]).toEqual([{ value: undefined, mixed: true }, 'Mixed']);
    expect(createToggle(shown).set(true)).toEqual({ ok: true, changed: true });
    expect([colours(store), store.getState().undo, shown.read()]).toEqual([[null, null], 'Show line', true]);
  });

  // Codex round 1 of CORE-19: each read walked the route's lines once for each line of the way, so a way of 5,000
  // lines took 1.4 to 2.1 s a read, at every store notification, playback's among them. Now the route's lines are
  // looked through once for each route the store holds, and a read of the same route asks nothing more.
  it('a way of 5,000 lines reads in a moment, many times over while the route is unchanged', () => {
    const nextId = counter('long');
    const points = Array.from({ length: 5001 }, (_, i) =>
      newPoint(nextId, { x: i / 5001, y: 0.5, kind: i === 0 || i === 5000 ? 'stop' : 'bend' }),
    );
    const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
    const route = { ...newRoute(nextId), points, lines, leadStart: points[0]?.id ?? '' };
    const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
    const store = createStore({ project, nextId: counter('new') });
    const shown = lineShownSetting(store, route.id, lines.map((line) => line.id));
    const timed = (read: () => void): number => {
      const start = performance.now();
      read();
      return performance.now() - start;
    };
    const many = timed(() => {
      for (let i = 0; i < 100; i += 1) expect([shown.read(), shown.mixed?.()]).toEqual([true, false]);
    });
    expect(createToggle(lineShownSetting(store, route.id, [lines[2500]?.id ?? ''])).set(false).ok).toBe(true);
    const changed = timed(() => expect([shown.read(), shown.mixed?.()]).toEqual([undefined, true]));
    // Generous bounds, so a busy machine passes: the quadratic walk took over a second for each read alone.
    expect([many < 500, changed < 500]).toEqual([true, true]);
  });

  it('a line or route gone reads as none, not mixed, and a press changes nothing, in the shell’s words', () => {
    const { store, route, lineIds } = threeStops();
    const lineGone = lineShownSetting(store, route, [...lineIds, 'nothing']);
    for (const gone of [lineGone, lineShownSetting(store, 'nothing', lineIds), lineShownSetting(store, route, [])]) {
      const none = [undefined, false, { ok: false, why: WORDS.missing }];
      expect([gone.read(), gone.mixed?.(), gone.begin()]).toEqual(none);
    }
    expect(store.getState().undo).toBeNull();
  });
});

describe('the video’s size as one choice (CORE-08 stage 4)', () => {
  const sized = (store: Store) => {
    const { width, height } = store.getState().project.scene.settings.export;
    return [width, height];
  };

  it('reads the two sides as one word, and a pick sets both in one undo step', () => {
    const { store } = made();
    const { size, width, height } = videoSizeSettings(store);
    expect(size.read()).toBe('1920x1080');
    const choice = createChoice(size, ['1920x1080', '1080x1920']);
    expect(choice.choose('1080x1920')).toEqual({ ok: true, changed: true });
    expect([sized(store), width.read(), height.read()]).toEqual([[1080, 1920], 1080, 1920]);
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect([sized(store), store.getState().undo]).toEqual([[1920, 1080], null]);
    expect(choice.choose('1920x1080')).toEqual({ ok: true, changed: false });
    expect(store.getState().undo).toBeNull();
  });

  it('a pick gives up text typed and refused in either field; a side’s own edit, or a pick refused, does not', () => {
    const { store } = made();
    const { size, width, height } = videoSizeSettings(store);
    const field = createNumberField(height);
    field.type('99999');
    expect(field.commit().ok).toBe(false);
    const wide = createNumberField(width);
    wide.type('1000');
    expect(wide.commit()).toEqual({ ok: true, changed: true });
    expect(field.shown().text).toBe('99999');
    expect(createChoice(size, ['1080x9']).choose('1080x9').ok).toBe(false);
    expect([sized(store), field.shown().text]).toEqual([[1000, 1080], '99999']);
    expect(createChoice(size, ['1080x1080']).choose('1080x1080').ok).toBe(true);
    expect(field.shown()).toEqual({ text: '1080', typing: false, problem: null });
  });
});
