// CORE-06, chat E1 (briefs 109 and 112): the canvas's binding (dom.ts) with the DOM stood in for: the geometry the frame
// was drawn with, in the pointer's CSS pixels; the pen's tap; every listener removed at unmount with its original
// callback (v3's "destroy removes every Pointer Events listener with its original callback",
// v3/tests/interactionPointer.test.js); a tap is one point though a compatibility click follows (v3's "%s tap creates
// one waypoint even if a compatibility click follows"); nothing on the down; and Escape's branch for the selection.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import type { Screen } from '../../adapters/render/overlays';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Route } from '../../core/model/scene';
import { composeTimeline } from '../../core/timing/timeline';
import { NOTHING_SELECTED } from '../store/selection';
import { movePoints, penStep } from './commands';
import { createStore, type Store } from '../store/store';
import { bindCanvas, cancelDrag, chooseTap, workedRoute, deleteSelected, dragOpen, duplicateSelected, editKey, endNudge, escapeClears, holdOnPicture, selectAll, inCssPixels, MARKER_HALF, NUDGE, NUDGE_FURTHER, NUDGE_QUIET_MS, penTap, recordGeometry, toggleTap, zoomNow, type CanvasElement, type Geometry, type PointerFields } from './dom';
import { isMenuKey, openMenuByKey, type LineMenuOpen, type MenuOpen } from './dom';
import { cancelMove, moveWaiting, startMove, watchMove } from './dom';
import { MOVE_WORDS } from './words';
import type { Tap } from './gesture';
import { createHover, type Hover } from './hover';
import type { Modifiers, Under } from './pointer';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

const NONE: Modifiers = { alt: false, shift: false, meta: false };
const stop = (x: number, y: number) => ({ x, y, kind: 'stop' as const });

/** A route a → b, with c joined to nothing; a at (0.2, 0.2), b at (0.6, 0.6), c at (0.9, 0.1); and a second route. */
function scene() {
  const nextId = counter('seed');
  const [a, b, c] = [stop(0.2, 0.2), stop(0.6, 0.6), stop(0.9, 0.1)].map((each) => newPoint(nextId, each));
  if (a === undefined || b === undefined || c === undefined) throw new Error('three points');
  const route: Route = { ...newRoute(nextId), points: [a, b, c], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
  const lone = newPoint(nextId, stop(0.4, 0.8));
  const other: Route = { ...newRoute(nextId), points: [lone], lines: [], leadStart: lone.id };
  const project: Project = { scene: { ...newScene(nextId), routes: [route, other] }, images: [] };
  const store = createStore({ project, nextId: counter('new') });
  return { store, route, other, a: a.id, b: b.id, c: c.id };
}

const routeOf = (store: Store, index = 0): Route => {
  const found = store.getState().project.scene.routes[index];
  if (found === undefined) throw new Error('no route');
  return found;
};

const tap = (under: Under, place = { x: 0.3, y: 0.7 }, modifiers = NONE): Tap => ({ at: { x: 0, y: 0 }, place, under, modifiers });

describe('the geometry the frame was drawn with', () => {
  const { route } = scene();
  const timeline = composeTimeline(route, 1000 / 800);
  const screen: Screen = {
    zoom: 2,
    place: (point) => ({ x: 100 + point.x * 800, y: 50 + point.y * 600 }),
    routes: new Map([[route.id, { shape: route, timeline, settings: route.settings }]]),
  };

  it('takes the image\'s bounds from where the frame\'s transform places its corners, its scale with the zoom, and each route as drawn', () => {
    const geometry = recordGeometry({ bounds: { x: 0, y: 0, width: 1, height: 1, scale: 0.5 }, scale: 1.5 }, screen);
    expect(geometry?.bounds).toEqual({ x: 100, y: 50, width: 800, height: 600, scale: 1 });
    expect(geometry?.routes).toHaveLength(1);
    expect(geometry?.routes[0]?.route).toEqual({ id: route.id, points: route.points, lines: route.lines });
    expect(geometry?.routes[0]?.timeline).toBe(timeline);
    expect(geometry?.routes[0]?.markerHalf).toBe(MARKER_HALF * 1.5 * 2);
    expect(MARKER_HALF * 2).toBe(30);
    // The screen's zoom is kept as it is, for the nudge (point 8): its step is divided by it.
    expect(geometry?.zoom).toBe(2);
  });

  it('is nothing when the transform places no corner', () => {
    expect(recordGeometry({ bounds: { x: 0, y: 0, width: 1, height: 1, scale: 1 }, scale: 1 }, { ...screen, place: () => null })).toBeNull();
  });

  it('is divided by the pixel ratio for the pointer\'s CSS pixels', () => {
    const geometry = recordGeometry({ bounds: { x: 0, y: 0, width: 1, height: 1, scale: 0.5 }, scale: 1.5 }, screen);
    if (geometry === null) throw new Error('a geometry');
    const css = inCssPixels(geometry, 2);
    expect(css.bounds).toEqual({ x: 50, y: 25, width: 400, height: 300, scale: 0.5 });
    expect(css.routes[0]?.markerHalf).toBe(22.5);
    expect(css.routes[0]?.timeline).toBe(timeline);
    expect(css.zoom).toBe(2);
  });
});

describe('the pen\'s tap', () => {
  it('on nothing with nothing selected places one point, joined to nothing, and selects it', () => {
    const { store, route } = scene();
    store.select(NOTHING_SELECTED);
    const command = penTap(store.getState(), tap(null));
    expect(command).not.toBeNull();
    if (command) expect(store.dispatch(command).ok).toBe(true);
    const after = routeOf(store);
    expect(after.points).toHaveLength(4);
    expect(after.points[3]).toMatchObject({ x: 0.3, y: 0.7, kind: 'stop' });
    expect(after.lines).toHaveLength(1);
    expect(store.getState().selection).toEqual({ route: route.id, points: [after.points[3]?.id] });
  });

  it('on nothing with one point selected places a point joined from it, and selects the new point alone', () => {
    const { store, route, c } = scene();
    store.select({ route: route.id, points: [c] });
    const command = penTap(store.getState(), tap(null));
    if (command) store.dispatch(command);
    const after = routeOf(store);
    const added = after.points[3]?.id;
    expect(after.lines.at(-1)).toMatchObject({ from: c, to: added });
    expect(store.getState().selection).toEqual({ route: route.id, points: [added] });
  });

  it('two taps on nothing: two points and one line, the second selected', () => {
    const { store, route } = scene();
    store.select(NOTHING_SELECTED);
    for (const place of [{ x: 0.1, y: 0.9 }, { x: 0.3, y: 0.9 }]) {
      const command = penTap(store.getState(), tap(null, place));
      if (command) store.dispatch(command);
    }
    const after = routeOf(store);
    const [first, second] = [after.points[3]?.id, after.points[4]?.id];
    expect(after.points).toHaveLength(5);
    expect(after.lines).toHaveLength(2);
    expect(after.lines[1]).toMatchObject({ from: first, to: second });
    expect(store.getState().selection).toEqual({ route: route.id, points: [second] });
  });

  it('with two points selected stands on none: the point placed is joined to nothing', () => {
    const { store, route, a, c } = scene();
    store.select({ route: route.id, points: [a, c] });
    const command = penTap(store.getState(), tap(null));
    if (command) store.dispatch(command);
    expect(routeOf(store).lines).toHaveLength(1);
  });

  it('on a point joins it from the pen, and selects it; on a point with no pen selects it; two joined points are not joined again', () => {
    const { store, route, a, b, c } = scene();
    store.select({ route: route.id, points: [c] });
    const join = penTap(store.getState(), tap({ kind: 'point', route: route.id, id: a }));
    if (join) store.dispatch(join);
    expect(routeOf(store).lines.at(-1)).toMatchObject({ from: c, to: a });
    expect(store.getState().selection).toEqual({ route: route.id, points: [a] });

    store.select(NOTHING_SELECTED);
    const pick = penTap(store.getState(), tap({ kind: 'point', route: route.id, id: b }));
    if (pick) store.dispatch(pick);
    expect(routeOf(store).lines).toHaveLength(2);
    expect(store.getState().selection).toEqual({ route: route.id, points: [b] });

    const again = penTap(store.getState(), tap({ kind: 'point', route: route.id, id: a }));
    if (again) store.dispatch(again);
    expect(routeOf(store).lines).toHaveLength(2);
    expect(store.getState().selection).toEqual({ route: route.id, points: [a] });
  });

  it('means nothing on a line off its "+", on another route\'s point, or with a modifier held', () => {
    const { store, route, other } = scene();
    const line = route.lines[0]?.id ?? '';
    expect(penTap(store.getState(), tap({ kind: 'line', route: route.id, id: line }))).toBeNull();
    expect(penTap(store.getState(), tap({ kind: 'point', route: other.id, id: other.points[0]?.id ?? '' }))).toBeNull();
    for (const held of [{ ...NONE, alt: true }, { ...NONE, shift: true }, { ...NONE, meta: true }]) {
      expect(penTap(store.getState(), tap(null, { x: 0.5, y: 0.5 }, held))).toBeNull();
    }
  });

  // Brief 120, ruling Z: a tap on the "+" of the first route's line inserts a bend there (v3's minor waypoint), selected
  // alone, one step; a, b and their line a → b, its "+" at (0.4, 0.4) by the hit test.
  it('on a line\'s "+" inserts a bend at the "+"\'s place, not the tap\'s, selected alone, one undo step, whatever the pen stood on', () => {
    const { store, route, a, b, c } = scene();
    store.select({ route: route.id, points: [c] });
    const line = route.lines[0]?.id ?? '';
    const command = penTap(store.getState(), tap({ kind: 'line', route: route.id, id: line, plus: { x: 0.4, y: 0.4 } }, { x: 0.41, y: 0.42 }));
    expect(command).not.toBeNull();
    if (command) expect(store.dispatch(command).ok).toBe(true);
    const after = routeOf(store);
    expect(after.points).toHaveLength(4);
    const added = after.points.find((point) => ![a, b, c].includes(point.id));
    expect(added).toMatchObject({ x: 0.4, y: 0.4, kind: 'bend' });
    expect(after.lines.map(({ from, to }) => [from, to])).toEqual([[a, added?.id], [added?.id, b]]);
    expect(store.getState().selection).toEqual({ route: route.id, points: [added?.id] });
    expect(store.undo().ok).toBe(true);
    expect(routeOf(store)).toEqual(route);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
  });

  // Brief 121, ruling AE (CODEX-LIST-CORE-06 line 33): the "+" inserts only where it is drawn, on the selected route
  // (point 4d draws it for a hovered line of the selected route only): any points of it selected, or none.
  it('on a line\'s "+" inserts while its route is selected, with several of its points selected or none', () => {
    for (const picked of ['several', 'none'] as const) {
      const { store, route, a, b, c } = scene();
      store.select({ route: route.id, points: picked === 'several' ? [a, c] : [] });
      const line = route.lines[0]?.id ?? '';
      const command = penTap(store.getState(), tap({ kind: 'line', route: route.id, id: line, plus: { x: 0.4, y: 0.4 } }, { x: 0.4, y: 0.4 }));
      expect(command, picked).not.toBeNull();
      if (command) expect(store.dispatch(command).ok).toBe(true);
      const added = routeOf(store).points.find((point) => ![a, b, c].includes(point.id));
      expect(added, picked).toMatchObject({ x: 0.4, y: 0.4, kind: 'bend' });
      expect(store.getState().selection).toEqual({ route: route.id, points: [added?.id] });
    }
  });

  it('on a line\'s "+" means nothing with nothing selected, or with another route selected', () => {
    const { store, route, other } = scene();
    const line = route.lines[0]?.id ?? '';
    const plus = { x: 0.4, y: 0.4 };
    const onPlus = tap({ kind: 'line', route: route.id, id: line, plus }, plus);
    store.select(NOTHING_SELECTED);
    expect(penTap(store.getState(), onPlus)).toBeNull();
    store.select({ route: other.id, points: [other.points[0]?.id ?? ''] });
    expect(penTap(store.getState(), onPlus)).toBeNull();
    store.select({ route: other.id, points: [] });
    expect(penTap(store.getState(), onPlus)).toBeNull();
  });

  it('on a line\'s "+" with a modifier held, or on another route\'s line, means nothing', () => {
    const { store, route, other } = scene();
    const line = route.lines[0]?.id ?? '';
    const plus = { x: 0.4, y: 0.4 };
    for (const held of [{ ...NONE, alt: true }, { ...NONE, shift: true }, { ...NONE, meta: true }]) {
      expect(penTap(store.getState(), tap({ kind: 'line', route: route.id, id: line, plus }, plus, held))).toBeNull();
    }
    expect(penTap(store.getState(), tap({ kind: 'line', route: other.id, id: line, plus }, plus))).toBeNull();
  });

  it('a "+" on a line beyond the picture adds its point there, D278', () => {
    const { store, route } = scene();
    store.select({ route: route.id, points: [] });
    const line = route.lines[0]?.id ?? '';
    const command = penTap(store.getState(), tap({ kind: 'line', route: route.id, id: line, plus: { x: -0.1, y: 1.2 } }, { x: 0.5, y: 0.5 }));
    if (command) store.dispatch(command);
    expect(routeOf(store).points[3]).toMatchObject({ x: -0.1, y: 1.2, kind: 'bend' });
  });

  it('holds a place beyond the picture to its edge (D237)', () => {
    const { store } = scene();
    store.select(NOTHING_SELECTED);
    const command = penTap(store.getState(), tap(null, { x: -0.2, y: 1.3 }));
    if (command) store.dispatch(command);
    expect(routeOf(store).points[3]).toMatchObject({ x: 0, y: 1 });
  });

  it('draws on the scene\'s first route, and means nothing on a scene with none', () => {
    const { store } = scene();
    const empty = { ...store.getState(), project: { ...store.getState().project, scene: { ...store.getState().project.scene, routes: [] } } };
    expect(penTap(empty, tap(null))).toBeNull();
  });
});

type Listener = (event: PointerFields) => void;

/** A stand-in event target: every listener added and removed, by type and callback. */
function target() {
  const added: [string, Listener][] = [];
  const removed: [string, Listener][] = [];
  const live = new Map<string, Set<Listener>>();
  return {
    added,
    removed,
    live,
    addEventListener(type: string, listener: Listener) {
      added.push([type, listener]);
      live.set(type, (live.get(type) ?? new Set()).add(listener));
    },
    removeEventListener(type: string, listener: Listener) {
      removed.push([type, listener]);
      live.get(type)?.delete(listener);
    },
    fire(type: string, event: Partial<PointerFields> = {}) {
      const full: PointerFields = { pointerId: 1, isPrimary: true, button: 0, clientX: 0, clientY: 0, altKey: false, shiftKey: false, metaKey: false, ctrlKey: false, ...event };
      for (const listener of [...(live.get(type) ?? [])]) listener(full);
    },
    count: () => [...live.values()].reduce((sum, set) => sum + set.size, 0),
  };
}

/** A canvas 2000 device pixels wide drawn 1000 CSS pixels wide (ratio 2), its top left at (10, 20) on the page. */
function canvasStandIn() {
  const events = target();
  const captured = new Set<number>();
  const canvas: CanvasElement<PointerFields> & typeof events & { captured: Set<number> } = {
    ...events,
    captured,
    width: 2000,
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 1000 }),
    setPointerCapture: (id) => captured.add(id),
    releasePointerCapture: (id) => captured.delete(id),
    hasPointerCapture: (id) => captured.has(id),
  };
  return canvas;
}

/** The frame drawn over the whole canvas: the image 2000 by 1600 canvas pixels, so 1000 by 800 CSS pixels. */
function drawnOf(store: Store): Geometry {
  const route = routeOf(store);
  return {
    bounds: { x: 0, y: 0, width: 2000, height: 1600, scale: 2 },
    routes: [{ route, timeline: composeTimeline(route, 1000 / 800), markerHalf: 30 }],
    zoom: 1,
  };
}

function bound(geometry: (store: Store) => Geometry | null = drawnOf, mac = true) {
  const made = scene();
  const canvas = canvasStandIn();
  const win = target();
  const unbind = bindCanvas({ canvas, win, store: made.store, geometry: () => geometry(made.store), refresh: () => true, mac });
  return { ...made, canvas, win, unbind };
}

/**
 * Bound to a frame held as it was painted (Codex line 18): the geometry is what the last paint recorded, and only
 * `refresh` (the page's paint now) records it again, so a tap before the next frame sees the frame, not the store.
 */
function boundHeld() {
  const made = scene();
  const canvas = canvasStandIn();
  const win = target();
  let painted = drawnOf(made.store);
  let paints = 0;
  let failing = false;
  const refresh = () => {
    paints += 1;
    if (failing) return false;
    painted = drawnOf(made.store);
    return true;
  };
  const unbind = bindCanvas({ canvas, win, store: made.store, geometry: () => painted, refresh, mac: true });
  return { ...made, canvas, win, unbind, paints: () => paints, fail: (now: boolean) => { failing = now; } };
}

/** The page's place of an image point: CSS pixels plus the canvas's offset. */
const client = (x: number, y: number) => ({ clientX: 10 + x * 1000, clientY: 20 + y * 800 });

describe('the canvas\'s binding', () => {
  it('listens on the canvas for the five pointer events and on the window for up, cancel and blur, and no click', () => {
    const { canvas, win, unbind } = bound();
    expect(canvas.added.map(([type]) => type)).toEqual(['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']);
    expect(win.added.map(([type]) => type)).toEqual(['pointerup', 'pointercancel', 'blur']);
    expect([...canvas.added, ...win.added].some(([type]) => type === 'click')).toBe(false);
    unbind();
  });

  it('removes every listener at unmount with its original callback; mounted twice (strict mode), one binding is left', () => {
    const { canvas, win, unbind, store } = bound();
    unbind();
    for (const each of [canvas, win]) {
      expect(each.removed).toEqual(each.added);
      expect(each.count()).toBe(0);
    }
    const again = bindCanvas({ canvas, win, store, geometry: () => drawnOf(store), refresh: () => true, mac: true });
    expect(canvas.count()).toBe(5);
    expect(win.count()).toBe(3);
    again();
    expect(canvas.count() + win.count()).toBe(0);
  });

  it('a tap on nothing places one point on the up, none on the down, though a compatibility click follows', () => {
    const { canvas, store, unbind } = bound();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(3);
    expect(canvas.captured.has(1)).toBe(true);
    canvas.fire('pointerup', client(0.3, 0.7));
    canvas.fire('click', client(0.3, 0.7));
    const after = routeOf(store);
    expect(after.points).toHaveLength(4);
    expect(after.points[3]?.x).toBeCloseTo(0.3);
    expect(after.points[3]?.y).toBeCloseTo(0.7);
    expect(canvas.captured.has(1)).toBe(false);
    unbind();
  });

  it('the up the canvas heard and the window heard again places one point, not two', () => {
    const { canvas, win, store, unbind } = bound();
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    win.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(4);
    unbind();
  });

  it('a press moved past the threshold and released places nothing; an up beyond the canvas\'s box, heard only by the window, ends the press', () => {
    const { canvas, win, store, unbind } = bound();
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointermove', { clientX: 10 + 300 + 40, clientY: 20 + 560 });
    canvas.fire('pointerup', { clientX: 10 + 300 + 40, clientY: 20 + 560 });
    expect(routeOf(store).points).toHaveLength(3);
    // The canvas's box is (10, 20) to (1010, 820) on the page: this up is beyond its right edge and below it.
    canvas.fire('pointerdown', client(0.3, 0.7));
    win.fire('pointerup', { clientX: 1010 + 50, clientY: 820 + 50 });
    expect(routeOf(store).points).toHaveLength(3);
    expect(canvas.captured.size).toBe(0);
    expect(store.getState().gesture).toBeNull();
    // The press is over: the next tap is heard as a tap.
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(4);
    unbind();
  });

  it('hit-tests the down in CSS pixels against the frame drawn: a tap on a point selects it, a tap beside it adds one', () => {
    const { canvas, store, unbind, c, route } = bound();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.9, 0.1));
    canvas.fire('pointerup', client(0.9, 0.1));
    expect(routeOf(store).points).toHaveLength(3);
    expect(store.getState().selection).toEqual({ route: route.id, points: [c] });
    // c is drawn at (900, 80) CSS pixels, its marker 15 CSS pixels from its centre: 40 to its right is beside it.
    canvas.fire('pointerdown', { clientX: 10 + 940, clientY: 20 + 80 });
    canvas.fire('pointerup', { clientX: 10 + 940, clientY: 20 + 80 });
    const after = routeOf(store);
    expect(after.points).toHaveLength(4);
    const added = after.points[3];
    expect(added?.x).toBeCloseTo(0.94);
    expect(added?.y).toBeCloseTo(0.1);
    expect(after.lines.some((line) => line.from === c && line.to === added?.id)).toBe(true);
    expect(store.getState().selection).toEqual({ route: route.id, points: [added?.id] });
    unbind();
  });

  it('takes no down before a frame is drawn', () => {
    const { canvas, store, unbind } = bound(() => null);
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(3);
    expect(canvas.captured.size).toBe(0);
    unbind();
  });

  it('a cancel or a blur during a press places nothing', () => {
    const { canvas, win, store, unbind } = bound();
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointercancel', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    canvas.fire('pointerdown', client(0.3, 0.7));
    win.fire('blur');
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(3);
    unbind();
  });

  it('unbound mid-drag, cancels the drag first: nothing moved, no gesture open, no step, capture released; bound again, an edit is taken (Codex line 17)', () => {
    const { canvas, win, store, unbind } = bound();
    store.select(NOTHING_SELECTED);
    const before = store.getState().project;
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', { clientX: 10 + 600 + 20, clientY: 20 + 480 });
    expect(dragOpen()).toBe(true);
    expect(store.getState().gesture).toBe('Move point');
    unbind();
    expect(dragOpen()).toBe(false);
    expect(store.getState().gesture).toBeNull();
    expect(store.getState().project).toEqual(before);
    expect(canvas.captured.size).toBe(0);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
    const again = bindCanvas({ canvas, win, store, geometry: () => drawnOf(store), refresh: () => true, mac: true });
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(4);
    again();
  });

  it('two taps on the same empty place before the next frame: one point, the second tap on it (Codex line 18)', () => {
    const { canvas, store, unbind, paints } = boundHeld();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(4);
    // No frame between the taps: only the binding's own refresh may record the store's point.
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    const after = routeOf(store);
    expect(after.points).toHaveLength(4);
    expect(after.lines).toHaveLength(1);
    expect(paints()).toBeGreaterThan(0);
    unbind();
  });

  it('a good frame, a store edit, then a refresh that does not record: the down places nothing and joins nothing; once a paint records, a tap on another empty place adds its point and line (Codex lines 22 and 27)', () => {
    const { canvas, store, unbind, fail } = boundHeld();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(4);
    fail(true);
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).points).toHaveLength(4);
    expect(routeOf(store).lines).toHaveLength(1);
    expect(canvas.captured.size).toBe(0);
    const placed = routeOf(store).points[3];
    expect(placed).toMatchObject({ x: 0.3, y: 0.7 });
    fail(false);
    canvas.fire('pointerdown', client(0.5, 0.3));
    canvas.fire('pointerup', client(0.5, 0.3));
    const after = routeOf(store);
    expect(after.points).toHaveLength(5);
    const added = after.points[4];
    expect(added).toMatchObject({ x: 0.5, y: 0.3 });
    expect(after.lines).toHaveLength(2);
    expect(after.lines[1]).toMatchObject({ from: placed?.id, to: added?.id });
    expect(store.getState().selection.points).toEqual([added?.id]);
    unbind();
  });

  for (const mac of [true, false]) {
    it(`a tap with any modifier held places nothing, ${mac ? 'on a Mac' : 'elsewhere'}: Ctrl, Meta, Alt or Shift (Codex line 19)`, () => {
      const { canvas, store, unbind } = bound(drawnOf, mac);
      store.select(NOTHING_SELECTED);
      for (const held of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { shiftKey: true }]) {
        canvas.fire('pointerdown', { ...client(0.3, 0.7), ...held });
        canvas.fire('pointerup', { ...client(0.3, 0.7), ...held });
        expect(routeOf(store).points, JSON.stringify(held)).toHaveLength(3);
      }
      canvas.fire('pointerdown', client(0.3, 0.7));
      canvas.fire('pointerup', client(0.3, 0.7));
      expect(routeOf(store).points).toHaveLength(4);
      unbind();
    });
  }
});

/** Where a point of the first route is now. */
const placeOf = (store: Store, id: string) => {
  const point = routeOf(store).points.find((each) => each.id === id);
  return point === undefined ? undefined : { x: point.x, y: point.y };
};

describe('a point\'s drag (point 5; brief 115, ruling T)', () => {
  it('a press on a point moved and released moves it there, selected, as one step; no point placed, nothing joined', () => {
    const { canvas, store, unbind, route, b } = bound();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.62, 0.58));
    canvas.fire('pointermove', client(0.7, 0.45));
    canvas.fire('pointerup', client(0.7, 0.45));
    const after = placeOf(store, b);
    expect(after?.x).toBeCloseTo(0.7, 9);
    expect(after?.y).toBeCloseTo(0.45, 9);
    expect(routeOf(store).points).toHaveLength(3);
    expect(routeOf(store).lines).toHaveLength(1);
    expect(store.getState().selection).toEqual({ route: route.id, points: [b] });
    expect(store.getState().gesture).toBeNull();
    expect(canvas.captured.size).toBe(0);
    expect(store.getState().undo).toBe('Move point');
    expect(store.undo().ok).toBe(true);
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    unbind();
  });

  it('Escape mid-drag (`cancelDrag`): the place and the selection put back, nothing to undo, capture released, and the later move and up do nothing', () => {
    const { canvas, store, unbind, route, a, b } = bound();
    const picked = { route: route.id, points: [a] };
    store.select(picked);
    const before = store.getState().project;
    expect(cancelDrag()).toBe(false);
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.7, 0.45));
    expect(dragOpen()).toBe(true);
    expect(placeOf(store, b)?.x).toBeCloseTo(0.7, 9);
    expect(canvas.captured.size).toBe(1);
    expect(cancelDrag()).toBe(true);
    expect(dragOpen()).toBe(false);
    expect(store.getState().project).toEqual(before);
    expect(store.getState().selection).toEqual(picked);
    expect(store.getState().gesture).toBeNull();
    expect(canvas.captured.size).toBe(0);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
    canvas.fire('pointermove', client(0.8, 0.3));
    canvas.fire('pointerup', client(0.8, 0.3));
    expect(store.getState().project).toEqual(before);
    expect(store.getState().selection).toEqual(picked);
    expect(cancelDrag()).toBe(false);
    unbind();
  });

  it('is held to the picture as the tap\'s place is (D237): a point dragged beyond an edge stops at it', () => {
    const { canvas, store, unbind, b } = bound();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(1.3, -0.2));
    canvas.fire('pointerup', client(1.3, -0.2));
    expect(placeOf(store, b)).toEqual({ x: 1, y: 0 });
    unbind();
  });

  it('holds a group\'s whole movement so every point stays on the picture, each axis on its own, the group keeping its shape', () => {
    const starts = [{ id: 'p', x: 0.2, y: 0.5 }, { id: 'q', x: 0.9, y: 0.4 }];
    const right = holdOnPicture(starts, 0.3, 0.1);
    expect(right.dx).toBeCloseTo(0.1, 12);
    expect(right.dy).toBe(0.1);
    expect(holdOnPicture(starts, -0.5, -0.6)).toEqual({ dx: -0.2, dy: -0.4 });
    expect(holdOnPicture(starts, 0.05, 0.7)).toEqual({ dx: 0.05, dy: 0.5 });
    expect(holdOnPicture([], 3, -3)).toEqual({ dx: 3, dy: -3 });
  });
});

// Brief 122, ruling AH: a tap on a point of the first route with the platform's command key held, and no Alt and no
// Shift, toggles it in or out of the selection (v3's Cmd/Ctrl+click, InteractionHandler.js:668-672); never a step.
describe('the command key\'s toggle (point 2; brief 122, ruling AH)', () => {
  const COMMAND: Modifiers = { ...NONE, meta: true };
  const on = (route: string, id: string, modifiers = COMMAND) => tap({ kind: 'point', route, id }, { x: 0.5, y: 0.5 }, modifiers);

  it('adds a point of the selected route at the end', () => {
    const { store, route, a, b } = scene();
    store.select({ route: route.id, points: [a] });
    expect(toggleTap(store.getState(), on(route.id, b))).toEqual({ route: route.id, points: [a, b] });
    store.select({ route: route.id, points: [] });
    expect(toggleTap(store.getState(), on(route.id, b))).toEqual({ route: route.id, points: [b] });
  });

  it('takes a selected point out, the others\' order kept', () => {
    const { store, route, a, b, c } = scene();
    store.select({ route: route.id, points: [c, b, a] });
    expect(toggleTap(store.getState(), on(route.id, b))).toEqual({ route: route.id, points: [c, a] });
  });

  it('takes out the last selected point: its route stays chosen, as Escape leaves it (CORE-07 stage 5)', () => {
    const { store, route, b } = scene();
    store.select({ route: route.id, points: [b] });
    expect(toggleTap(store.getState(), on(route.id, b))).toEqual({ route: route.id, points: [] });
  });

  it('with nothing selected, or another route selected, selects that point alone', () => {
    const { store, route, other, b } = scene();
    store.select(NOTHING_SELECTED);
    expect(toggleTap(store.getState(), on(route.id, b))).toEqual({ route: route.id, points: [b] });
    store.select({ route: other.id, points: [other.points[0]?.id ?? ''] });
    expect(toggleTap(store.getState(), on(route.id, b))).toEqual({ route: route.id, points: [b] });
  });

  it('means nothing with Shift or Alt held beside the command key, or with no command key', () => {
    const { store, route, a, b } = scene();
    store.select({ route: route.id, points: [a] });
    for (const held of [{ ...COMMAND, shift: true }, { ...COMMAND, alt: true }, { ...NONE, shift: true }, { ...NONE, alt: true }, NONE]) {
      expect(toggleTap(store.getState(), on(route.id, b, held)), JSON.stringify(held)).toBeNull();
    }
  });

  it('means nothing on nothing, on a line or on its "+"', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    const line = route.lines[0]?.id ?? '';
    const plus = { x: 0.4, y: 0.4 };
    expect(toggleTap(store.getState(), tap(null, plus, COMMAND))).toBeNull();
    expect(toggleTap(store.getState(), tap({ kind: 'line', route: route.id, id: line }, plus, COMMAND))).toBeNull();
    expect(toggleTap(store.getState(), tap({ kind: 'line', route: route.id, id: line, plus }, plus, COMMAND))).toBeNull();
  });

  // CORE-07 stage 3: the owner's "The chosen route (Recommended)": another route's point chooses that route.
  it('on another route\'s point chooses that route, that point alone selected', () => {
    const { store, route, other, a } = scene();
    const lone = other.points[0]?.id ?? '';
    store.select({ route: route.id, points: [a] });
    expect(toggleTap(store.getState(), on(other.id, lone))).toEqual({ route: other.id, points: [lone] });
  });

  for (const mac of [true, false]) {
    const command = mac ? { metaKey: true } : { ctrlKey: true };
    const notCommand = mac ? { ctrlKey: true } : { metaKey: true };
    it(`on the page ${mac ? 'on a Mac, Cmd' : 'elsewhere, Ctrl'} toggles a point with no step; ${mac ? 'Ctrl' : 'Meta'}, Shift and Alt beside it, and taps off a point, do nothing`, () => {
      const { canvas, store, unbind, route, a, b } = bound(drawnOf, mac);
      store.select({ route: route.id, points: [a] });
      const project = store.getState().project;
      const tapAt = (x: number, y: number, held: Partial<PointerFields>) => {
        canvas.fire('pointerdown', { ...client(x, y), ...held });
        canvas.fire('pointerup', { ...client(x, y), ...held });
      };
      for (const held of [notCommand, { ...command, shiftKey: true }, { ...command, altKey: true }]) {
        tapAt(0.6, 0.6, held);
        expect(store.getState().selection, JSON.stringify(held)).toEqual({ route: route.id, points: [a] });
      }
      tapAt(0.3, 0.7, command);
      tapAt(0.4, 0.4, command);
      expect(store.getState().selection).toEqual({ route: route.id, points: [a] });
      tapAt(0.6, 0.6, command);
      expect(store.getState().selection).toEqual({ route: route.id, points: [a, b] });
      tapAt(0.2, 0.2, command);
      expect(store.getState().selection).toEqual({ route: route.id, points: [b] });
      tapAt(0.6, 0.6, command);
      expect(store.getState().selection).toEqual({ route: route.id, points: [] });
      expect(store.getState().project).toBe(project);
      expect(store.getState().undo).toBeNull();
      unbind();
    });
  }

  it('two points picked by the command key move together under a plain drag of one, as one step that one Undo puts back', () => {
    const { canvas, store, unbind, route, a, b } = bound();
    store.select(NOTHING_SELECTED);
    for (const [x, y] of [[0.2, 0.2], [0.6, 0.6]] as const) {
      canvas.fire('pointerdown', { ...client(x, y), metaKey: true });
      canvas.fire('pointerup', { ...client(x, y), metaKey: true });
    }
    expect(store.getState().selection).toEqual({ route: route.id, points: [a, b] });
    expect(store.getState().undo).toBeNull();
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.65, 0.55));
    canvas.fire('pointermove', client(0.7, 0.5));
    canvas.fire('pointerup', client(0.7, 0.5));
    expect(placeOf(store, b)?.x).toBeCloseTo(0.7, 9);
    expect(placeOf(store, b)?.y).toBeCloseTo(0.5, 9);
    expect(placeOf(store, a)?.x).toBeCloseTo(0.3, 9);
    expect(placeOf(store, a)?.y).toBeCloseTo(0.1, 9);
    expect(routeOf(store).points).toHaveLength(3);
    expect(store.getState().undo).toBe('Move points');
    expect(store.undo().ok).toBe(true);
    expect(placeOf(store, a)).toEqual({ x: 0.2, y: 0.2 });
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    expect(store.getState().undo).toBeNull();
    unbind();
  });
});

describe('Escape', () => {
  const escape = { key: 'Escape', defaultPrevented: false };
  const free = { typing: false, dialogOpen: false };

  it('lets go of the points, keeps their route and is taken; with no point selected is not (CORE-07 stage 5)', () => {
    const { store, other } = scene();
    const kept = { route: other.id, points: [] };
    store.select({ route: other.id, points: [other.points[0]?.id ?? ''] });
    expect(escapeClears(escape, free, false, store)).toBe(true);
    expect(store.getState().selection).toEqual(kept);
    expect(escapeClears(escape, free, false, store)).toBe(false);
    expect(store.getState().selection).toEqual(kept);
    store.select(NOTHING_SELECTED);
    expect(escapeClears(escape, free, false, store)).toBe(false);
  });

  it('does nothing for typed text, an open dialog, an open drag, a key already taken or another key', () => {
    const { store, route, b } = scene();
    const picked = { route: route.id, points: [b] };
    store.select(picked);
    expect(escapeClears(escape, { ...free, typing: true }, false, store)).toBe(false);
    expect(escapeClears(escape, { ...free, dialogOpen: true }, false, store)).toBe(false);
    expect(escapeClears(escape, free, true, store)).toBe(false);
    expect(escapeClears({ ...escape, defaultPrevented: true }, free, false, store)).toBe(false);
    expect(escapeClears({ ...escape, key: 'Enter' }, free, false, store)).toBe(false);
    expect(store.getState().selection).toEqual(picked);
  });

  it('after Escape a tap on nothing starts a new point of the route that was chosen (CORE-07 stage 5)', () => {
    const { store, route, other } = scene();
    store.select({ route: other.id, points: [other.points[0]?.id ?? ''] });
    escapeClears(escape, free, false, store);
    const command = penTap(store.getState(), tap(null, { x: 0.3, y: 0.7 }));
    expect(command).not.toBeNull();
    if (command !== null) store.dispatch(command);
    const { routes } = store.getState().project.scene;
    expect(routes.map((each) => each.points.length)).toEqual([route.points.length, other.points.length + 1]);
    expect(store.getState().selection.route).toBe(other.id);
  });

  it('after Escape the next tap on nothing starts a new point joined to nothing', () => {
    const { canvas, store, unbind, route, b } = bound();
    store.select({ route: route.id, points: [b] });
    escapeClears(escape, free, dragOpen(), store);
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    expect(routeOf(store).lines).toHaveLength(1);
    unbind();
  });

  it('a drag of a point is open while it moves: Escape leaves the selection to it', () => {
    const { canvas, store, unbind, route, b } = bound();
    store.select(NOTHING_SELECTED);
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', { clientX: 10 + 600 + 20, clientY: 20 + 480 });
    expect(dragOpen()).toBe(true);
    expect(escapeClears(escape, free, dragOpen(), store)).toBe(false);
    expect(store.getState().selection).toEqual({ route: route.id, points: [b] });
    canvas.fire('pointerup', { clientX: 10 + 600 + 20, clientY: 20 + 480 });
    expect(dragOpen()).toBe(false);
    unbind();
  });
});

describe('the Editing keys (point 7; brief 123, ruling AO)', () => {
  /** A store whose project's scene holds `routes` (none, or one empty route). */
  const bare = (routes: 'none' | 'empty') => {
    const nextId = counter('bare');
    const made = newScene(nextId);
    const project: Project = { scene: { ...made, routes: routes === 'none' ? [] : made.routes }, images: [] };
    return createStore({ project, nextId: counter('new') });
  };
  const at = (store: Store, id: string) => placeOf(store, id) ?? { x: Number.NaN, y: Number.NaN };

  it('Delete: the selected points of the route deleted as one step, the route kept selected; one Undo puts them back with their lines', () => {
    const { store, route, a, b, c } = scene();
    store.select({ route: route.id, points: [a] });
    const before = store.getState().project;
    expect(editKey('deleteSelection', false, store, false)).toBe(true);
    expect(routeOf(store).points.map(({ id }) => id)).toEqual([b, c]);
    expect(routeOf(store).lines).toHaveLength(0);
    expect(store.getState().selection).toEqual({ route: route.id, points: [] });
    expect(store.getState().undo).toBe('Delete point');
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toEqual(before);
  });

  it('Delete of a point between two lines closes them up (the command’s own rule)', () => {
    const { store, route, a, b, c } = scene();
    expect(store.dispatch(penStep(route.id, b, { point: c })).ok).toBe(true);
    store.select({ route: route.id, points: [b] });
    expect(editKey('deleteSelection', false, store, false)).toBe(true);
    expect(routeOf(store).lines.map(({ from, to }) => [from, to])).toEqual([[a, c]]);
  });

  it('Delete of several: one step, "Delete points"', () => {
    const { store, route, a, b } = scene();
    store.select({ route: route.id, points: [a, b] });
    expect(editKey('deleteSelection', false, store, false)).toBe(true);
    expect(routeOf(store).points).toHaveLength(1);
    expect(store.getState().undo).toBe('Delete points');
    expect(store.undo().ok).toBe(true);
    expect(routeOf(store).points).toHaveLength(3);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
  });

  it('Duplicate: copies 2% right and down, with the lines between them, become the selection; one gesture, one step, one Undo', () => {
    const { store, route, a, b } = scene();
    store.select({ route: route.id, points: [a, b] });
    const before = store.getState().project;
    expect(editKey('duplicate', false, store, false)).toBe(true);
    const copies = store.getState().selection.points;
    expect(store.getState().selection.route).toBe(route.id);
    expect(copies).toHaveLength(2);
    expect(routeOf(store).points).toHaveLength(5);
    expect(routeOf(store).lines.map(({ from, to }) => [from, to])).toContainEqual([copies[0], copies[1]]);
    expect(at(store, copies[0] ?? '').x).toBeCloseTo(0.22, 9);
    expect(at(store, copies[0] ?? '').y).toBeCloseTo(0.22, 9);
    expect(at(store, copies[1] ?? '').x).toBeCloseTo(0.62, 9);
    expect(store.getState().gesture).toBeNull();
    expect(store.getState().undo).toBe('Duplicate');
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toEqual(before);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
  });

  it('Duplicate at the picture’s edge: a copy of a point at x 0.99 is held at 1, not 1.01; still one step, one Undo', () => {
    const { store, route, c } = scene();
    expect(store.dispatch(movePoints(route.id, [c], 0.09, 0)).ok).toBe(true);
    store.select({ route: route.id, points: [c] });
    const before = store.getState().project;
    expect(editKey('duplicate', false, store, false)).toBe(true);
    const [copy] = store.getState().selection.points;
    expect(at(store, copy ?? '').x).toBeCloseTo(1, 9);
    expect(at(store, copy ?? '').y).toBeCloseTo(0.12, 9);
    expect(store.getState().undo).toBe('Duplicate');
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toEqual(before);
    expect(store.getState().undo).toBe('Move point');
  });

  it('Duplicate of a group of two at the right edge keeps their spacing (held as a group, D237)', () => {
    const { store, route, b, c } = scene();
    expect(store.dispatch(movePoints(route.id, [c], 0.09, 0)).ok).toBe(true);
    store.select({ route: route.id, points: [b, c] });
    expect(editKey('duplicate', false, store, false)).toBe(true);
    const [copyB, copyC] = store.getState().selection.points;
    expect(at(store, copyC ?? '').x).toBeCloseTo(1, 9);
    expect(at(store, copyB ?? '').x).toBeCloseTo(0.61, 9);
    expect(at(store, copyB ?? '').y).toBeCloseTo(0.62, 9);
    expect(at(store, copyC ?? '').y).toBeCloseTo(0.12, 9);
  });

  it('Duplicate while a gesture is open: begin is refused, nothing changes, and the key is still taken', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    const begun = store.begin('Other');
    const before = store.getState().project;
    expect(editKey('duplicate', false, store, false)).toBe(true);
    expect(store.getState().project).toBe(before);
    expect(store.getState().gesture).toBe('Other');
    if (begun.ok) begun.gesture.cancel();
  });

  it('Select all: every point of the route selected in its order, never a step; taken again when all are selected', () => {
    const { store, route, a, b, c } = scene();
    store.select(NOTHING_SELECTED);
    expect(editKey('selectAll', false, store, false)).toBe(true);
    expect(store.getState().selection).toEqual({ route: route.id, points: [a, b, c] });
    expect(editKey('selectAll', false, store, false)).toBe(true);
    expect(store.getState().selection).toEqual({ route: route.id, points: [a, b, c] });
    expect(store.getState().undo).toBeNull();
  });

  it('Select all with nothing selected selects every point of the first route', () => {
    const { store, route, a, b, c } = scene();
    store.select(NOTHING_SELECTED);
    expect(selectAll(store, false)).toBe(true);
    expect(store.getState().selection).toEqual({ route: route.id, points: [a, b, c] });
  });

  it('with nothing selected, Delete and Duplicate are not taken and nothing changes', () => {
    const { store } = scene();
    store.select(NOTHING_SELECTED);
    const before = store.getState();
    expect(editKey('deleteSelection', false, store, false)).toBe(false);
    expect(editKey('duplicate', false, store, false)).toBe(false);
    expect(store.getState()).toBe(before);
  });

  it('the route selected with none of its points: Delete and Duplicate are not taken', () => {
    const { store, route } = scene();
    store.select({ route: route.id, points: [] });
    expect(deleteSelected(store, false)).toBe(false);
    expect(duplicateSelected(store, false)).toBe(false);
    expect(store.getState().undo).toBeNull();
  });

  it('Select all is not taken when the scene has no route or its route no point', () => {
    for (const routes of ['none', 'empty'] as const) {
      const store = bare(routes);
      const before = store.getState();
      expect(editKey('selectAll', false, store, false)).toBe(false);
      expect(store.getState()).toBe(before);
    }
  });

  it('none acts while a drag is open, and none is taken then', () => {
    const { canvas, store, unbind, route, a, b } = bound();
    store.select({ route: route.id, points: [a, b] });
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.7, 0.45));
    expect(dragOpen()).toBe(true);
    const during = store.getState();
    for (const action of ['deleteSelection', 'duplicate', 'selectAll'] as const) {
      expect(editKey(action, false, store, dragOpen()), action).toBe(false);
    }
    expect(store.getState()).toBe(during);
    canvas.fire('pointerup', client(0.7, 0.45));
    unbind();
  });

  it('a held key’s repeat acts no more, and is taken exactly when its first press would be', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    const before = store.getState();
    for (const action of ['deleteSelection', 'duplicate', 'selectAll'] as const) expect(editKey(action, true, store, false), action).toBe(true);
    expect(store.getState()).toBe(before);
    store.select(NOTHING_SELECTED);
    expect(editKey('deleteSelection', true, store, false)).toBe(false);
    expect(editKey('duplicate', true, store, false)).toBe(false);
    expect(editKey('selectAll', true, store, false)).toBe(true);
    expect(store.getState().selection).toEqual(NOTHING_SELECTED);
  });

  it('Select all says its one line when it changes the selection, and nothing when it changes nothing (brief 133, CT)', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    const say = vi.fn();
    expect(editKey('selectAll', false, store, false, '', 1, say)).toBe(true);
    // Which route's, where the project has several (CORE-07 stage 5).
    expect(say.mock.calls).toEqual([['All 3 points of Route 1 selected']]);
    expect(editKey('selectAll', false, store, false, '', 1, say)).toBe(true);
    expect(say).toHaveBeenCalledTimes(1);
    store.select(NOTHING_SELECTED);
    expect(selectAll(store, false, false, say)).toBe(true);
    expect(say.mock.calls).toEqual([['All 3 points of Route 1 selected'], ['All 3 points of Route 1 selected']]);
  });

  it('a held Select all’s repeat says nothing, though it is taken (brief 133, CT)', () => {
    const { store } = scene();
    store.select(NOTHING_SELECTED);
    const say = vi.fn();
    expect(editKey('selectAll', true, store, false, '', 1, say)).toBe(true);
    expect(say).not.toHaveBeenCalled();
    expect(store.getState().selection).toEqual(NOTHING_SELECTED);
  });

  it('a Select all not taken says nothing: no route, a route with no point, a drag open (brief 133, CT)', () => {
    const say = vi.fn();
    for (const routes of ['none', 'empty'] as const) expect(editKey('selectAll', false, bare(routes), false, '', 1, say)).toBe(false);
    const { store } = scene();
    store.select(NOTHING_SELECTED);
    expect(selectAll(store, true, false, say)).toBe(false);
    expect(say).not.toHaveBeenCalled();
  });
});

describe('the nudge (point 8; brief 125, rulings AX and AY)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    endNudge();
    vi.useRealTimers();
  });
  const at = (store: Store, id: string) => placeOf(store, id) ?? { x: Number.NaN, y: Number.NaN };
  const nudge = (store: Store, key: string, { further = false, zoom = 1, drag = false, repeat = false } = {}) =>
    editKey(further ? 'nudgeFurther' : 'nudge', repeat, store, drag, key, zoom);

  it('v3’s sizes: 0.5% of the picture a press, 2% with Shift, up minus y, the selected points moved as a group', () => {
    expect([NUDGE, NUDGE_FURTHER, NUDGE_QUIET_MS]).toEqual([0.005, 0.02, 400]);
    const { store, route, a, b, c } = scene();
    store.select({ route: route.id, points: [a, b] });
    expect(nudge(store, 'ArrowRight')).toBe(true);
    expect(at(store, a).x).toBeCloseTo(0.205, 10);
    expect(at(store, b).x).toBeCloseTo(0.605, 10);
    expect(nudge(store, 'ArrowUp', { further: true })).toBe(true);
    expect(at(store, a).y).toBeCloseTo(0.18, 10);
    expect(at(store, b).y).toBeCloseTo(0.58, 10);
    expect(nudge(store, 'ArrowLeft', { further: true })).toBe(true);
    expect(nudge(store, 'ArrowDown')).toBe(true);
    expect(at(store, a).x).toBeCloseTo(0.185, 10);
    expect(at(store, a).y).toBeCloseTo(0.185, 10);
    expect(at(store, b).x - at(store, a).x).toBeCloseTo(0.4, 10);
    expect(at(store, b).y - at(store, a).y).toBeCloseTo(0.4, 10);
    expect(at(store, c)).toEqual({ x: 0.9, y: 0.1 });
    expect(store.getState().selection).toEqual({ route: route.id, points: [a, b] });
  });

  it('divides the step by the screen’s zoom (v3’s), and reads the zoom of the frame a bound canvas last drew, 1 with none', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    nudge(store, 'ArrowRight', { zoom: 2 });
    expect(at(store, a).x).toBeCloseTo(0.2025, 10);
    nudge(store, 'ArrowDown', { further: true, zoom: 0.5 });
    expect(at(store, a).y).toBeCloseTo(0.24, 10);
    expect(zoomNow()).toBe(1);
    const zoomed = bound((each) => ({ ...drawnOf(each), zoom: 4 }));
    expect(zoomNow()).toBe(4);
    zoomed.unbind();
    expect(zoomNow()).toBe(1);
  });

  it('holds the group on the picture as a drag is (D237): at the edge it stops, the spacing kept', () => {
    const { store, route, a, c } = scene();
    store.select({ route: route.id, points: [a, c] });
    for (let n = 0; n < 8; n += 1) nudge(store, 'ArrowRight', { further: true });
    expect(at(store, c).x).toBe(1);
    expect(at(store, a).x).toBeCloseTo(0.3, 10);
    for (let n = 0; n < 8; n += 1) nudge(store, 'ArrowUp', { further: true });
    expect(at(store, c).y).toBe(0);
    expect(at(store, a).y).toBeCloseTo(0.1, 10);
  });

  it('a press that would move nothing (held at the edge) changes nothing and makes no step, but is taken', () => {
    const { store, route, c } = scene();
    store.dispatch(movePoints(route.id, [c], 0.1, 0));
    store.select({ route: route.id, points: [c] });
    const before = store.getState();
    expect(nudge(store, 'ArrowRight')).toBe(true);
    expect(nudge(store, 'ArrowRight', { further: true })).toBe(true);
    expect(store.getState()).toBe(before);
    vi.advanceTimersByTime(NUDGE_QUIET_MS);
    expect(store.getState()).toBe(before);
    expect(store.getState().gesture).toBeNull();
  });

  it('three quick presses are one step, "Nudge", open until 400 ms after the last; one Undo puts back all three', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    const before = store.getState().project;
    const undoBefore = store.getState().undo;
    for (let n = 0; n < 3; n += 1) {
      expect(nudge(store, 'ArrowRight')).toBe(true);
      vi.advanceTimersByTime(NUDGE_QUIET_MS - 1);
    }
    expect(store.getState().gesture).toBe('Nudge');
    expect(store.getState().undo).toBe(undoBefore);
    vi.advanceTimersByTime(1);
    expect(store.getState().gesture).toBeNull();
    expect(store.getState().undo).toBe('Nudge');
    expect(at(store, a).x).toBeCloseTo(0.215, 10);
    expect(store.undo().ok).toBe(true);
    expect(store.getState().project).toEqual(before);
    expect(store.getState().undo).toBe(undoBefore);
  });

  it('a held key’s repeats move within the burst, as presses do', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    nudge(store, 'ArrowDown');
    nudge(store, 'ArrowDown', { repeat: true });
    nudge(store, 'ArrowDown', { repeat: true });
    expect(at(store, a).y).toBeCloseTo(0.215, 10);
    vi.advanceTimersByTime(NUDGE_QUIET_MS);
    expect(store.undo().ok).toBe(true);
    expect(at(store, a)).toEqual({ x: 0.2, y: 0.2 });
  });

  it('two presses 500 ms apart are two steps', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    nudge(store, 'ArrowRight');
    vi.advanceTimersByTime(500);
    expect(store.getState().gesture).toBeNull();
    nudge(store, 'ArrowRight');
    vi.advanceTimersByTime(500);
    expect(at(store, a).x).toBeCloseTo(0.21, 10);
    store.undo();
    expect(at(store, a).x).toBeCloseTo(0.205, 10);
    store.undo();
    expect(at(store, a).x).toBe(0.2);
  });

  it('Undo during a burst: the store refuses it while the burst is open, so the burst is closed first (`endNudge`), and Undo puts back the whole burst', () => {
    const { store, route, a } = scene();
    store.select({ route: route.id, points: [a] });
    nudge(store, 'ArrowRight');
    nudge(store, 'ArrowRight');
    expect(store.undo().ok).toBe(false);
    expect(endNudge()).toBe(true);
    expect(store.getState().gesture).toBeNull();
    expect(store.undo().ok).toBe(true);
    expect(at(store, a)).toEqual({ x: 0.2, y: 0.2 });
    expect(endNudge()).toBe(false);
    // The timer of the closed burst closes nothing later.
    nudge(store, 'ArrowLeft');
    vi.advanceTimersByTime(NUDGE_QUIET_MS - 1);
    expect(store.getState().gesture).toBe('Nudge');
  });

  it('a blur of the window closes the burst at once, and so does a pointer press on the preview', () => {
    const { store, route, a, win, canvas, unbind } = bound();
    store.select({ route: route.id, points: [a] });
    nudge(store, 'ArrowRight');
    expect(store.getState().gesture).toBe('Nudge');
    win.fire('blur');
    expect(store.getState().gesture).toBeNull();
    expect(store.getState().undo).toBe('Nudge');
    nudge(store, 'ArrowRight');
    expect(store.getState().gesture).toBe('Nudge');
    canvas.fire('pointerdown', client(0.5, 0.95));
    expect(store.getState().gesture).toBeNull();
    canvas.fire('pointerup', client(0.5, 0.95));
    expect(at(store, a).x).toBeCloseTo(0.21, 10);
    unbind();
  });

  it('is not taken, and changes nothing, with nothing selected on the route, while a drag is open, or when the store refuses to begin', () => {
    const { store, route, a } = scene();
    const before = store.getState();
    expect(nudge(store, 'ArrowRight')).toBe(false);
    store.select({ route: route.id, points: [] });
    expect(nudge(store, 'ArrowRight')).toBe(false);
    store.select({ route: route.id, points: [a] });
    const selected = store.getState();
    expect(nudge(store, 'ArrowRight', { drag: true })).toBe(false);
    expect(store.getState()).toBe(selected);
    const begun = store.begin('Other');
    expect(nudge(store, 'ArrowRight')).toBe(false);
    expect(store.getState().gesture).toBe('Other');
    expect(at(store, a)).toEqual({ x: 0.2, y: 0.2 });
    if (begun.ok) begun.gesture.cancel();
    expect(before.project).toBe(store.getState().project);
  });

  it('a press held at the edge still keeps an open burst open 400 ms more, applying nothing (Codex on c3ce190, 1)', () => {
    const { store, route, c } = scene();
    store.dispatch(movePoints(route.id, [c], 0.095, 0));
    store.select({ route: route.id, points: [c] });
    const undoBefore = store.getState().undo;
    expect(nudge(store, 'ArrowRight')).toBe(true);
    expect(at(store, c).x).toBe(1);
    vi.advanceTimersByTime(300);
    const held = store.getState();
    expect(nudge(store, 'ArrowRight')).toBe(true);
    expect(store.getState()).toBe(held);
    vi.advanceTimersByTime(200);
    expect(store.getState().gesture).toBe('Nudge');
    expect(nudge(store, 'ArrowLeft', { further: true })).toBe(true);
    expect(at(store, c).x).toBeCloseTo(0.98, 10);
    vi.advanceTimersByTime(NUDGE_QUIET_MS);
    expect(store.getState().gesture).toBeNull();
    expect(store.getState().undo).toBe('Nudge');
    expect(store.undo().ok).toBe(true);
    expect(at(store, c).x).toBeCloseTo(0.995, 10);
    expect(store.getState().undo).toBe(undoBefore);
  });

  it('at the edge, with another gesture open, the arrow is not taken; with none open it is taken and makes no step (Codex on c3ce190, 2)', () => {
    const { store, route, c } = scene();
    store.dispatch(movePoints(route.id, [c], 0.1, 0));
    store.select({ route: route.id, points: [c] });
    const begun = store.begin('Other');
    const before = store.getState();
    expect(nudge(store, 'ArrowRight')).toBe(false);
    expect(store.getState()).toBe(before);
    if (begun.ok) begun.gesture.cancel();
    expect(nudge(store, 'ArrowRight')).toBe(true);
    expect(store.getState().gesture).toBeNull();
  });

  it('a nudge on another store first commits the old store’s live burst there, one step (Codex on c3ce190, 3)', () => {
    const one = scene();
    const two = scene();
    one.store.select({ route: one.route.id, points: [one.a] });
    two.store.select({ route: two.route.id, points: [two.a] });
    nudge(one.store, 'ArrowRight');
    nudge(two.store, 'ArrowDown');
    expect(one.store.getState().gesture).toBeNull();
    expect(one.store.getState().undo).toBe('Nudge');
    expect(two.store.getState().gesture).toBe('Nudge');
    vi.advanceTimersByTime(NUDGE_QUIET_MS);
    expect(two.store.getState().gesture).toBeNull();
    expect(one.store.undo().ok).toBe(true);
    expect(at(one.store, one.a)).toEqual({ x: 0.2, y: 0.2 });
    expect(two.store.undo().ok).toBe(true);
    expect(at(two.store, two.a)).toEqual({ x: 0.2, y: 0.2 });
  });

  it('a nudge on another store leaves alone that store’s gesture when its burst was already closed there (Codex on c3ce190, 3)', () => {
    const one = scene();
    const two = scene();
    one.store.select({ route: one.route.id, points: [one.a] });
    two.store.select({ route: two.route.id, points: [two.a] });
    nudge(one.store, 'ArrowRight');
    one.store.open(one.store.getState().project);
    const begun = one.store.begin('Other');
    const held = one.store.getState();
    expect(nudge(two.store, 'ArrowDown')).toBe(true);
    expect(one.store.getState()).toBe(held);
    expect(one.store.getState().gesture).toBe('Other');
    expect(two.store.getState().gesture).toBe('Nudge');
    if (begun.ok) begun.gesture.cancel();
  });
});

/** Bound with a hover holder (point 6): what it is told, and how often the page was asked to paint. */
function hovering(geometry: (store: Store) => Geometry | null = drawnOf) {
  const made = scene();
  const canvas = canvasStandIn();
  const win = target();
  const hover = createHover();
  const told: Hover[] = [];
  hover.subscribe(() => told.push(hover.held()));
  let paints = 0;
  const refresh = () => ((paints += 1), true);
  const unbind = bindCanvas({ canvas, win, store: made.store, geometry: () => geometry(made.store), refresh, mac: true, hover });
  return { ...made, canvas, win, hover, told, unbind, paints: () => paints };
}

const mouse = (x: number, y: number) => ({ ...client(x, y), pointerType: 'mouse' });

describe('the hover (point 6; brief 118, ruling S)', () => {
  it('an idle mouse or pen move holds the point, the line or nothing under it, and asks for no paint and no step', () => {
    const { canvas, store, hover, route, a, paints, unbind } = hovering();
    const before = store.getState();
    canvas.fire('pointermove', mouse(0.2, 0.2));
    expect(hover.held()).toEqual({ routeId: route.id, pointId: a });
    canvas.fire('pointermove', mouse(0.4, 0.4));
    // (0.4, 0.4) is the line's middle, where its "+" stands (brief 120).
    expect(hover.held()).toEqual({ routeId: route.id, lineId: route.lines[0]?.id, onPlus: true });
    canvas.fire('pointermove', mouse(0.8, 0.3));
    expect(hover.held()).toBeNull();
    canvas.fire('pointermove', { ...client(0.2, 0.2), pointerType: 'pen' });
    expect(hover.held()).toEqual({ routeId: route.id, pointId: a });
    expect(paints()).toBe(0);
    expect(store.getState()).toBe(before);
    unbind();
  });

  it('the same point or line under a moving pointer tells the subscribers once', () => {
    const { canvas, told, route, unbind } = hovering();
    // Along the line, off its "+" at (0.4, 0.4).
    canvas.fire('pointermove', mouse(0.3, 0.3));
    canvas.fire('pointermove', mouse(0.31, 0.31));
    canvas.fire('pointermove', mouse(0.32, 0.32));
    expect(told).toEqual([{ routeId: route.id, lineId: route.lines[0]?.id, onPlus: false }]);
    canvas.fire('pointermove', mouse(0.8, 0.3));
    canvas.fire('pointermove', mouse(0.85, 0.3));
    expect(told).toHaveLength(2);
    unbind();
  });

  it('a pointerleave on the canvas, a blur and the binding\'s removal each clear it', () => {
    const { canvas, win, hover, told, unbind } = hovering();
    expect(canvas.added.map(([type]) => type)).toContain('pointerleave');
    canvas.fire('pointermove', mouse(0.4, 0.4));
    canvas.fire('pointerleave', mouse(1.2, 0.4));
    expect(hover.held()).toBeNull();
    canvas.fire('pointermove', mouse(0.4, 0.4));
    win.fire('blur');
    expect(hover.held()).toBeNull();
    canvas.fire('pointermove', mouse(0.4, 0.4));
    unbind();
    expect(hover.held()).toBeNull();
    expect(told.filter((each) => each === null)).toHaveLength(3);
    expect(canvas.count()).toBe(0);
  });

  it('nothing is hovered while a press or a drag is open; after the up, an idle move hovers again', () => {
    const { canvas, hover, route, a, c, unbind } = hovering();
    canvas.fire('pointermove', mouse(0.2, 0.2));
    expect(hover.held()).toEqual({ routeId: route.id, pointId: a });
    canvas.fire('pointerdown', mouse(0.2, 0.2));
    expect(hover.held()).toBeNull();
    // Over the line, then far enough to drag the point: still nothing hovered.
    canvas.fire('pointermove', mouse(0.4, 0.4));
    expect(hover.held()).toBeNull();
    canvas.fire('pointermove', mouse(0.3, 0.25));
    expect(hover.held()).toBeNull();
    canvas.fire('pointerup', mouse(0.3, 0.25));
    canvas.fire('pointermove', mouse(0.9, 0.1));
    expect(hover.held()).toEqual({ routeId: route.id, pointId: c });
    unbind();
  });

  it('a touch never hovers, and before a frame is drawn nothing is hovered', () => {
    const touched = hovering();
    touched.canvas.fire('pointermove', { ...client(0.2, 0.2), pointerType: 'touch' });
    expect(touched.hover.held()).toBeNull();
    expect(touched.told).toEqual([]);
    touched.unbind();
    const early = hovering(() => null);
    early.canvas.fire('pointermove', mouse(0.2, 0.2));
    expect(early.hover.held()).toBeNull();
    expect(early.told).toEqual([]);
    early.unbind();
  });

  it('only a mouse or a pen hovers: an empty, a missing or any other pointer type never does (Codex list line 29)', () => {
    for (const event of [{ ...client(0.2, 0.2), pointerType: '' }, client(0.2, 0.2), { ...client(0.2, 0.2), pointerType: 'stylus' }]) {
      const made = hovering();
      made.canvas.fire('pointermove', event);
      expect(made.hover.held()).toBeNull();
      expect(made.told).toEqual([]);
      made.unbind();
    }
  });
});

/** Bound with a menu handed (point 9): what it was opened on, each time. */
function boundMenu() {
  const made = scene();
  const canvas = canvasStandIn();
  const win = target();
  const opened: MenuOpen[] = [];
  const unbind = bindCanvas({ canvas, win, store: made.store, geometry: () => drawnOf(made.store), refresh: () => true, mac: true, menu: (open) => opened.push(open) });
  /** A right-click's menu event at an image place: whether the browser's own menu was cancelled. */
  const rightClick = (x: number, y: number): boolean => {
    let prevented = false;
    canvas.fire('contextmenu', { ...client(x, y), button: 2, preventDefault: () => { prevented = true; } });
    return prevented;
  };
  return { ...made, canvas, win, unbind, opened, rightClick };
}

describe('the point\'s menu\'s opener (point 9, brief 130, CB and CE (e))', () => {
  it('is listened for only with a menu handed', () => {
    const plain = bound();
    expect(plain.canvas.added.some(([type]) => type === 'contextmenu')).toBe(false);
    plain.unbind();
    const { canvas, unbind } = boundMenu();
    expect(canvas.added.map(([type]) => type)).toContain('contextmenu');
    unbind();
    expect(canvas.count()).toBe(0);
  });

  it('a right-click on a point opens its menu at the pointer, selects it alone, and cancels the browser\'s menu', () => {
    const { route, b, store, opened, rightClick, unbind } = boundMenu();
    store.select(NOTHING_SELECTED);
    expect(rightClick(0.6, 0.6)).toBe(true);
    expect(opened).toEqual([{ route: route.id, point: b, at: { x: 10 + 600, y: 20 + 480 } }]);
    expect(store.getState().selection).toEqual({ route: route.id, points: [b] });
    expect(store.getState().undo).toBeNull();
    unbind();
  });

  it('a right-click on a point already in the selection keeps the selection as it is', () => {
    const { route, a, b, store, opened, rightClick, unbind } = boundMenu();
    store.select({ route: route.id, points: [b, a] });
    const held = store.getState().selection;
    expect(rightClick(0.6, 0.6)).toBe(true);
    expect(opened.map((each) => each.point)).toEqual([b]);
    expect(store.getState().selection).toBe(held);
    unbind();
  });

  it('with no line\'s menu handed, a right-click on empty picture or on a line opens nothing and leaves the browser\'s menu alone', () => {
    const { store, opened, rightClick, unbind } = boundMenu();
    const before = store.getState();
    expect(rightClick(0.1, 0.9)).toBe(false);
    expect(rightClick(0.3, 0.3)).toBe(false);
    expect(rightClick(0.5, 0.5)).toBe(false);
    expect(opened).toEqual([]);
    expect(store.getState()).toBe(before);
    unbind();
  });

  it('opens nothing during a drag, by right-click or by key, and cancels nothing', () => {
    const { route, a, store, canvas, opened, rightClick, unbind } = boundMenu();
    store.select({ route: route.id, points: [a] });
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.7, 0.45));
    expect(dragOpen()).toBe(true);
    expect(rightClick(0.2, 0.2)).toBe(false);
    expect(openMenuByKey()).toBe(false);
    expect(opened).toEqual([]);
    cancelDrag();
    unbind();
  });

  it('opens nothing while another gesture holds the store (a nudge burst ended first by the page)', () => {
    const { route, a, store, opened, rightClick, unbind } = boundMenu();
    store.select({ route: route.id, points: [a] });
    const begun = store.begin('Elsewhere');
    expect(begun.ok).toBe(true);
    expect(rightClick(0.2, 0.2)).toBe(false);
    expect(openMenuByKey()).toBe(false);
    expect(opened).toEqual([]);
    if (begun.ok) begun.gesture.cancel();
    unbind();
  });

  it('by key, with nothing selected opens nothing; with points selected, the last-selected, just right of its marker', () => {
    const { route, a, b, store, opened, unbind } = boundMenu();
    store.select(NOTHING_SELECTED);
    expect(openMenuByKey()).toBe(false);
    // The route still selected but its selected point deleted (the store drops what went): nothing either.
    store.select({ route: route.id, points: [a] });
    expect(editKey('deleteSelection', false, store, false)).toBe(true);
    expect(store.getState().selection).toEqual({ route: route.id, points: [] });
    expect(openMenuByKey()).toBe(false);
    expect(opened).toEqual([]);
    store.undo();
    store.select({ route: route.id, points: [a, b] });
    const held = store.getState().selection;
    expect(openMenuByKey()).toBe(true);
    // b at (0.6, 0.6) of an image 1000 by 800 CSS pixels at (10, 20); its marker 30 canvas pixels half-wide, 15 in CSS.
    expect(opened).toEqual([{ route: route.id, point: b, at: { x: 10 + 600 + 15, y: 20 + 480 } }]);
    expect(store.getState().selection).toBe(held);
    unbind();
    expect(openMenuByKey()).toBe(false);
  });

  it('by key, a canvas bound without a menu opens nothing', () => {
    const { route, a, store, unbind } = bound();
    store.select({ route: route.id, points: [a] });
    expect(openMenuByKey()).toBe(false);
    unbind();
  });

  it('the menu\'s key is the ContextMenu key or Shift+F10 alone', () => {
    const press = (key: string, held: Partial<Record<'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey', boolean>> = {}) =>
      isMenuKey({ key, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, ...held });
    expect(press('ContextMenu')).toBe(true);
    expect(press('F10', { shiftKey: true })).toBe(true);
    expect(press('F10')).toBe(false);
    expect(press('F10', { shiftKey: true, ctrlKey: true })).toBe(false);
    expect(press('F10', { shiftKey: true, altKey: true })).toBe(false);
    expect(press('F10', { shiftKey: true, metaKey: true })).toBe(false);
    expect(press('Enter', { shiftKey: true })).toBe(false);
  });
});

/** Every binding `boundLineMenu` made, undone after each test, so a failing one leaves nothing bound (unbinding twice is harmless). */
const lineCleanups: (() => void)[] = [];

/** Bound with a line's menu handed (point 9), and the point's menu unless `pointMenu` is false: what each opened on. */
function boundLineMenu(pointMenu = true) {
  const made = scene();
  const canvas = canvasStandIn();
  const win = target();
  const opened: MenuOpen[] = [];
  const lines: LineMenuOpen[] = [];
  const unbind = bindCanvas({
    canvas, win, store: made.store, geometry: () => drawnOf(made.store), refresh: () => true, mac: true,
    ...(pointMenu ? { menu: (open: MenuOpen) => opened.push(open) } : {}),
    lineMenu: (open) => lines.push(open),
  });
  lineCleanups.push(unbind);
  const rightClick = (x: number, y: number): boolean => {
    let prevented = false;
    canvas.fire('contextmenu', { ...client(x, y), button: 2, preventDefault: () => { prevented = true; } });
    return prevented;
  };
  const line = made.route.lines[0]?.id;
  if (line === undefined) throw new Error('a line');
  return { ...made, canvas, win, unbind, opened, lines, rightClick, line };
}

describe('a line\'s menu\'s opener (point 9, brief 140, ED; D271 (a))', () => {
  afterEach(() => {
    for (const undo of lineCleanups.splice(0).reverse()) undo();
  });

  it('is listened for with a line\'s menu handed alone', () => {
    const { canvas, unbind } = boundLineMenu(false);
    expect(canvas.added.map(([type]) => type)).toContain('contextmenu');
    unbind();
    expect(canvas.count()).toBe(0);
  });

  it('a right-click on a line opens its menu at the pointer, cancels the browser\'s menu, and selects nothing', () => {
    const { route, line, store, opened, lines, rightClick, unbind } = boundLineMenu();
    store.select(NOTHING_SELECTED);
    const before = store.getState();
    expect(rightClick(0.3, 0.3)).toBe(true);
    expect(lines).toEqual([{ route: route.id, line, at: { x: 10 + 300, y: 20 + 240 } }]);
    expect(opened).toEqual([]);
    expect(store.getState()).toBe(before);
    unbind();
  });

  it('a right-click on a line\'s "+" opens the same menu, the selection held as it was', () => {
    const { route, line, a, store, lines, rightClick, unbind } = boundLineMenu(false);
    store.select({ route: route.id, points: [a] });
    const before = store.getState();
    expect(rightClick(0.4, 0.4)).toBe(true);
    expect(lines).toEqual([{ route: route.id, line, at: { x: 10 + 400, y: 20 + 320 } }]);
    expect(store.getState()).toBe(before);
    unbind();
  });

  it('a right-click on a point opens the point\'s menu, not the line\'s; on empty picture neither, the browser\'s menu left alone', () => {
    const { b, opened, lines, rightClick, unbind } = boundLineMenu();
    expect(rightClick(0.6, 0.6)).toBe(true);
    expect(opened.map((each) => each.point)).toEqual([b]);
    expect(rightClick(0.1, 0.9)).toBe(false);
    expect(lines).toEqual([]);
    unbind();
  });

  it('opens nothing during a drag or while another gesture holds the store', () => {
    const { route, a, store, canvas, lines, rightClick, unbind } = boundLineMenu();
    store.select({ route: route.id, points: [a] });
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.7, 0.45));
    expect(dragOpen()).toBe(true);
    expect(rightClick(0.3, 0.3)).toBe(false);
    cancelDrag();
    const begun = store.begin('Elsewhere');
    expect(begun.ok).toBe(true);
    expect(rightClick(0.3, 0.3)).toBe(false);
    if (begun.ok) begun.gesture.cancel();
    expect(lines).toEqual([]);
    unbind();
  });

  it('has no keyboard way: with a line\'s menu alone handed, the menu\'s key opens nothing', () => {
    const { route, a, store, lines, unbind } = boundLineMenu(false);
    store.select({ route: route.id, points: [a] });
    expect(openMenuByKey()).toBe(false);
    expect(lines).toEqual([]);
    unbind();
  });
});

/** Bound with a menu (so the menu's event and the leave are heard), and what the status area was told. */
/** What each "Move" test leaves bound or watching, undone after it whether it passed or failed (Codex list line 19). */
const moveCleanups: Array<() => void> = [];

function boundMove() {
  const made = boundMenu();
  moveCleanups.push(made.unbind);
  const said: string[] = [];
  const say = (words: string) => said.push(words);
  /** A primary press and release at image places: the press at `from`, the release at `to` (on the canvas). */
  const click = (from: readonly [number, number], to: readonly [number, number] = from) => {
    made.canvas.fire('pointerdown', client(...from));
    if (to !== from) made.canvas.fire('pointermove', client(...to));
    made.canvas.fire('pointerup', client(...to));
    made.win.fire('pointerup', client(...to));
  };
  return { ...made, said, say, click };
}

describe('"Move" then a click (point 10; brief 138, DB; D270)', () => {
  // A failing test stops at its first failed assertion, before its own `unbind()`; its binding would stay in dom.ts's
  // `live` map and act on later tests' clicks (same route and point ids). Unbinding twice is harmless.
  afterEach(() => {
    for (const undo of moveCleanups.splice(0).reverse()) undo();
  });

  it('a click on empty picture moves the point there, on the release, as one step "Move point"; no point added, nothing joined, the selection kept; the wait ends', () => {
    const { canvas, store, route, b, said, say, click, unbind } = boundMove();
    store.select({ route: route.id, points: [b] });
    const selected = store.getState().selection;
    expect(startMove({ route: route.id, point: b, points: [b] }, say)).toBe(true);
    expect(moveWaiting()).toBe(true);
    expect(said).toEqual([MOVE_WORDS.one]);
    expect(store.getState().project.scene.routes[0]).toEqual(route);
    click([0.3, 0.7]);
    expect(placeOf(store, b)?.x).toBeCloseTo(0.3, 9);
    expect(placeOf(store, b)?.y).toBeCloseTo(0.7, 9);
    expect(routeOf(store).points).toHaveLength(3);
    expect(routeOf(store).lines).toHaveLength(1);
    expect(store.getState().selection).toEqual(selected);
    expect(store.getState().gesture).toBeNull();
    expect(canvas.captured.size).toBe(0);
    expect(moveWaiting()).toBe(false);
    expect(store.getState().undo).toBe('Move point');
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    expect(store.getState().undo).toBeNull();
    // The wait over, a tap on nothing is the pen's again.
    click([0.3, 0.7]);
    expect(routeOf(store).points).toHaveLength(4);
    unbind();
  });

  it('takes the place on the release, not the press, and no drag starts from the press however far it slides (2.5.2)', () => {
    const { canvas, store, route, b, say, unbind } = boundMove();
    startMove({ route: route.id, point: b, points: [b] }, say);
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointermove', client(0.4, 0.6));
    canvas.fire('pointermove', client(0.5, 0.5));
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    expect(dragOpen()).toBe(false);
    expect(canvas.captured.size).toBe(0);
    expect(moveWaiting()).toBe(true);
    canvas.fire('pointerup', client(0.5, 0.5));
    expect(placeOf(store, b)?.x).toBeCloseTo(0.5, 9);
    expect(placeOf(store, b)?.y).toBeCloseTo(0.5, 9);
    expect(store.getState().undo).toBe('Move point');
    unbind();
  });

  it('a press that leaves the canvas, is cancelled, or is released beyond it places nothing, and the wait goes on', () => {
    const { canvas, win, store, route, b, say, click, unbind } = boundMove();
    startMove({ route: route.id, point: b, points: [b] }, say);
    const before = store.getState().project;
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerleave', client(1.2, 0.7));
    win.fire('pointerup', client(1.2, 0.7));
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointercancel', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    canvas.fire('pointerdown', client(0.3, 0.7));
    win.fire('pointerup', client(1.2, 0.7));
    expect(store.getState().project).toBe(before);
    expect(moveWaiting()).toBe(true);
    click([0.3, 0.7]);
    expect(placeOf(store, b)?.x).toBeCloseTo(0.3, 9);
    expect(moveWaiting()).toBe(false);
    unbind();
  });

  it('a press with another button, or a second pointer, places nothing', () => {
    const { canvas, store, route, b, say, unbind } = boundMove();
    startMove({ route: route.id, point: b, points: [b] }, say);
    const before = store.getState().project;
    canvas.fire('pointerdown', { ...client(0.3, 0.7), button: 1 });
    canvas.fire('pointerup', { ...client(0.3, 0.7), button: 1 });
    canvas.fire('pointerdown', { ...client(0.3, 0.7), pointerId: 7, isPrimary: false });
    canvas.fire('pointerup', { ...client(0.3, 0.7), pointerId: 7, isPrimary: false });
    expect(store.getState().project).toBe(before);
    expect(moveWaiting()).toBe(true);
    cancelMove();
    unbind();
  });

  it('a click on another point or on a line moves the point there and selects, joins or inserts nothing', () => {
    const { store, route, a, b, c, say, click, unbind } = boundMove();
    store.select({ route: route.id, points: [c] });
    startMove({ route: route.id, point: c, points: [c] }, say);
    click([0.2, 0.2]);
    expect(placeOf(store, c)?.x).toBeCloseTo(0.2, 9);
    expect(placeOf(store, c)?.y).toBeCloseTo(0.2, 9);
    expect(routeOf(store).lines).toHaveLength(1);
    expect(routeOf(store).points).toHaveLength(3);
    expect(store.getState().selection).toEqual({ route: route.id, points: [c] });
    startMove({ route: route.id, point: c, points: [c] }, say);
    click([0.4, 0.4]);
    expect(placeOf(store, c)?.x).toBeCloseTo(0.4, 9);
    expect(routeOf(store).points).toHaveLength(3);
    expect(routeOf(store).lines).toHaveLength(1);
    expect(store.getState().selection).toEqual({ route: route.id, points: [c] });
    expect(placeOf(store, a)).toEqual({ x: 0.2, y: 0.2 });
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    unbind();
  });

  it('a selection moves whole, keeping its shape, as one step "Move points", the group\'s prompt said; held on the picture as a group drag is (D237)', () => {
    const { store, route, a, b, said, say, click, unbind } = boundMove();
    store.select({ route: route.id, points: [a, b] });
    expect(startMove({ route: route.id, point: b, points: [a, b] }, say)).toBe(true);
    expect(said).toEqual([MOVE_WORDS.group]);
    click([0.7, 0.5]);
    expect(placeOf(store, b)?.x).toBeCloseTo(0.7, 9);
    expect(placeOf(store, b)?.y).toBeCloseTo(0.5, 9);
    expect(placeOf(store, a)?.x).toBeCloseTo(0.3, 9);
    expect(placeOf(store, a)?.y).toBeCloseTo(0.1, 9);
    expect(store.getState().undo).toBe('Move points');
    expect(store.getState().selection).toEqual({ route: route.id, points: [a, b] });
    store.undo();
    // b clicked to (0.1, 0.1) would put a at (-0.3, -0.3): the group stops with a at the edge, its spacing kept.
    startMove({ route: route.id, point: b, points: [a, b] }, say);
    click([0.1, 0.1]);
    expect(placeOf(store, a)?.x).toBeCloseTo(0, 9);
    expect(placeOf(store, a)?.y).toBeCloseTo(0, 9);
    expect(placeOf(store, b)?.x).toBeCloseTo(0.4, 9);
    expect(placeOf(store, b)?.y).toBeCloseTo(0.4, 9);
    unbind();
  });

  it('Escape (`cancelMove`) cancels: "Move cancelled", nothing changed, nothing to undo, and the next click is the pen\'s', () => {
    const { store, route, b, said, say, click, unbind } = boundMove();
    store.select({ route: route.id, points: [b] });
    const before = store.getState();
    expect(cancelMove()).toBe(false);
    startMove({ route: route.id, point: b, points: [b] }, say);
    expect(cancelMove()).toBe(true);
    expect(said).toEqual([MOVE_WORDS.one, MOVE_WORDS.cancelled]);
    expect(moveWaiting()).toBe(false);
    expect(store.getState().project).toBe(before.project);
    expect(store.getState().selection).toEqual(before.selection);
    expect(store.getState().gesture).toBeNull();
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
    expect(cancelMove()).toBe(false);
    click([0.3, 0.7]);
    expect(routeOf(store).points).toHaveLength(4);
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    unbind();
  });

  it('a right-click on the canvas cancels with "Move cancelled", and neither the browser\'s menu nor the point\'s opens on that press', () => {
    const { canvas, store, route, b, said, say, opened, unbind } = boundMove();
    startMove({ route: route.id, point: b, points: [b] }, say);
    const before = store.getState().project;
    canvas.fire('pointerdown', { ...client(0.6, 0.6), button: 2 });
    let prevented = false;
    canvas.fire('contextmenu', { ...client(0.6, 0.6), button: 2, preventDefault: () => { prevented = true; } });
    canvas.fire('pointerup', { ...client(0.6, 0.6), button: 2 });
    expect(prevented).toBe(true);
    expect(opened).toEqual([]);
    expect(said).toEqual([MOVE_WORDS.one, MOVE_WORDS.cancelled]);
    expect(moveWaiting()).toBe(false);
    expect(store.getState().project).toBe(before);
    expect(store.getState().gesture).toBeNull();
    unbind();
  });

  it('a menu event alone (no press heard first) cancels too; and the next right-click opens the point\'s menu as before', () => {
    const { store, route, b, said, say, opened, rightClick, unbind } = boundMove();
    startMove({ route: route.id, point: b, points: [b] }, say);
    expect(rightClick(0.6, 0.6)).toBe(true);
    expect(opened).toEqual([]);
    expect(said).toEqual([MOVE_WORDS.one, MOVE_WORDS.cancelled]);
    expect(moveWaiting()).toBe(false);
    expect(store.getState().gesture).toBeNull();
    expect(rightClick(0.6, 0.6)).toBe(true);
    expect(opened).toHaveLength(1);
    unbind();
  });

  it('the window\'s blur and the binding\'s removal cancel, saying nothing; nothing changed, nothing to undo', () => {
    const first = boundMove();
    startMove({ route: first.route.id, point: first.b, points: [first.b] }, first.say);
    const before = first.store.getState().project;
    first.win.fire('blur');
    expect(moveWaiting()).toBe(false);
    expect(first.said).toEqual([MOVE_WORDS.one]);
    expect(first.store.getState().project).toBe(before);
    expect(first.store.getState().gesture).toBeNull();
    first.unbind();
    const second = boundMove();
    startMove({ route: second.route.id, point: second.b, points: [second.b] }, second.say);
    second.unbind();
    expect(moveWaiting()).toBe(false);
    expect(second.said).toEqual([MOVE_WORDS.one]);
    expect(second.store.getState().gesture).toBeNull();
    expect(second.store.undo()).toEqual({ ok: false, refusal: { why: 'nothing-to-undo' } });
  });

  it('while it waits the editing keys, Undo, the menu\'s key and a drag\'s cancel do nothing, as while a drag is open', () => {
    const { store, route, a, b, say, unbind } = boundMove();
    store.dispatch(movePoints(route.id, [a], 0.01, 0));
    store.select({ route: route.id, points: [b] });
    startMove({ route: route.id, point: b, points: [b] }, say);
    const before = store.getState();
    const held = moveWaiting();
    expect(held).toBe(true);
    for (const action of ['deleteSelection', 'duplicate', 'selectAll'] as const) expect(editKey(action, false, store, held)).toBe(false);
    expect(editKey('nudge', false, store, held, 'ArrowLeft')).toBe(false);
    // The wait holds the store's gesture, so a nudge or an edit is refused even if handed no guard.
    expect(editKey('nudge', false, store, false, 'ArrowLeft')).toBe(false);
    expect(store.undo()).toEqual({ ok: false, refusal: { why: 'gesture-open' } });
    expect(store.redo().ok).toBe(false);
    expect(openMenuByKey()).toBe(false);
    expect(cancelDrag()).toBe(false);
    expect(store.getState().project).toBe(before.project);
    expect(store.getState().selection).toEqual(before.selection);
    expect(moveWaiting()).toBe(true);
    cancelMove();
    unbind();
  });

  it('starts only on a bound canvas, with no drag nor gesture open, on a point of the route; else nothing is said', () => {
    const said: string[] = [];
    const say = (words: string) => said.push(words);
    const { store, canvas, route, b, unbind } = boundMove();
    expect(startMove({ route: route.id, point: 'nowhere', points: ['nowhere'] }, say)).toBe(false);
    expect(startMove({ route: 'nowhere', point: b, points: [b] }, say)).toBe(false);
    const begun = store.begin('Other');
    expect(startMove({ route: route.id, point: b, points: [b] }, say)).toBe(false);
    if (begun.ok) begun.gesture.cancel();
    canvas.fire('pointerdown', client(0.6, 0.6));
    canvas.fire('pointermove', client(0.7, 0.45));
    expect(dragOpen()).toBe(true);
    expect(startMove({ route: route.id, point: b, points: [b] }, say)).toBe(false);
    cancelDrag();
    unbind();
    expect(startMove({ route: route.id, point: b, points: [b] }, say)).toBe(false);
    expect(said).toEqual([]);
    expect(moveWaiting()).toBe(false);
  });

  it('a project opened under the wait ends it silently, and the watchers are told as it starts and ends', () => {
    const { store, route, b, said, say, unbind } = boundMove();
    const told: boolean[] = [];
    const unwatch = watchMove((waiting) => told.push(waiting));
    moveCleanups.push(unwatch);
    startMove({ route: route.id, point: b, points: [b] }, say);
    store.open(store.getState().project);
    expect(moveWaiting()).toBe(false);
    expect(said).toEqual([MOVE_WORDS.one]);
    startMove({ route: route.id, point: b, points: [b] }, say);
    cancelMove();
    unwatch();
    startMove({ route: route.id, point: b, points: [b] }, say);
    cancelMove();
    expect(told).toEqual([true, false, true, false]);
    unbind();
  });
});


const playCleanups: Array<() => void> = [];

/**
 * Bound as the page binds it (a hover, both menus and `pause`, point 11), the store playing unless `playing` is false.
 * `pause` stands in for the page's: it counts, and pauses the store as the transport would.
 */
function boundPlaying(playing = true) {
  const made = scene();
  const canvas = canvasStandIn();
  const win = target();
  const hover = createHover();
  const opened: MenuOpen[] = [];
  const lines: LineMenuOpen[] = [];
  let pauses = 0;
  const pause = () => {
    pauses += 1;
    made.store.setPlayback({ ...made.store.playback(), playing: false });
  };
  made.store.setPlayback({ playing, atMs: 0, speed: 1 });
  const unbind = bindCanvas({
    canvas, win, store: made.store, geometry: () => drawnOf(made.store), refresh: () => true, mac: true, hover,
    menu: (open) => opened.push(open), lineMenu: (open) => lines.push(open), pause,
  });
  playCleanups.push(unbind);
  /** A press and release at an image place, with `button` (0, or 2 for a right-click): whether the down was cancelled. */
  const press = (x: number, y: number, button = 0): boolean => {
    let prevented = false;
    canvas.fire('pointerdown', { ...client(x, y), button, pointerType: 'mouse', preventDefault: () => { prevented = true; } });
    canvas.fire('pointerup', { ...client(x, y), button, pointerType: 'mouse' });
    win.fire('pointerup', { ...client(x, y), button, pointerType: 'mouse' });
    return prevented;
  };
  /** The menu event alone at an image place: whether the browser's menu was cancelled. */
  const menuEvent = (x: number, y: number): boolean => {
    let prevented = false;
    canvas.fire('contextmenu', { ...client(x, y), button: 2, preventDefault: () => { prevented = true; } });
    return prevented;
  };
  const play = () => { made.store.setPlayback({ ...made.store.playback(), playing: true }); };
  return { ...made, canvas, win, hover, opened, lines, unbind, press, menuEvent, play, pauses: () => pauses };
}

describe('a press while playing pauses and does nothing else (point 11; brief 141, FB; D272 (c))', () => {
  afterEach(() => {
    for (const undo of playCleanups.splice(0).reverse()) undo();
  });

  it('a tap on empty picture adds no point, calls `pause` once and cancels the down; the next tap, paused, adds one', () => {
    const { store, press, pauses } = boundPlaying();
    store.select(NOTHING_SELECTED);
    const before = store.getState();
    expect(press(0.3, 0.7)).toBe(true);
    expect(pauses()).toBe(1);
    expect(store.playback().playing).toBe(false);
    expect(store.getState().project).toBe(before.project);
    expect(store.getState().selection).toBe(before.selection);
    expect(store.getState().undo).toBeNull();
    expect(routeOf(store).points).toHaveLength(3);
    // Paused now: the pen works as before, and `pause` is not called again.
    expect(press(0.3, 0.7)).toBe(false);
    expect(routeOf(store).points).toHaveLength(4);
    expect(store.getState().undo).toBe('Add point');
    expect(pauses()).toBe(1);
  });

  it('a tap on a point neither joins nor selects it, nor does a tap on a line\'s "+" insert; a drag moves nothing', () => {
    const { store, route, a, b, c, canvas, win, press, play, pauses } = boundPlaying();
    store.select({ route: route.id, points: [c] });
    const before = store.getState();
    press(0.2, 0.2);
    play();
    press(0.4, 0.4);
    play();
    canvas.fire('pointerdown', { ...client(0.6, 0.6), pointerType: 'mouse' });
    canvas.fire('pointermove', { ...client(0.7, 0.3), pointerType: 'mouse' });
    canvas.fire('pointerup', { ...client(0.7, 0.3), pointerType: 'mouse' });
    win.fire('pointerup', { ...client(0.7, 0.3), pointerType: 'mouse' });
    expect(pauses()).toBe(3);
    expect(store.getState().project).toBe(before.project);
    expect(store.getState().selection).toEqual({ route: route.id, points: [c] });
    expect(placeOf(store, a)).toEqual({ x: 0.2, y: 0.2 });
    expect(placeOf(store, b)).toEqual({ x: 0.6, y: 0.6 });
    expect(store.getState().undo).toBeNull();
    expect(canvas.captured.size).toBe(0);
  });

  it('a right-click on a point or a line opens no menu, changes no selection, cancels the browser\'s menu and pauses once', () => {
    const { store, route, a, opened, lines, press, menuEvent, play, pauses } = boundPlaying();
    store.select(NOTHING_SELECTED);
    expect(press(0.2, 0.2, 2)).toBe(true);
    expect(menuEvent(0.2, 0.2)).toBe(true);
    play();
    press(0.4, 0.4, 2);
    expect(menuEvent(0.4, 0.4)).toBe(true);
    expect(pauses()).toBe(2);
    expect(opened).toEqual([]);
    expect(lines).toEqual([]);
    expect(store.getState().selection).toEqual(NOTHING_SELECTED);
    // The menu event alone while playing (no press before it): the same.
    play();
    expect(menuEvent(0.2, 0.2)).toBe(true);
    expect(pauses()).toBe(3);
    expect(opened).toEqual([]);
    // Paused, the right-click opens the point's menu as before.
    press(0.2, 0.2, 2);
    expect(menuEvent(0.2, 0.2)).toBe(true);
    expect(opened).toEqual([{ route: route.id, point: a, at: { x: 10 + 200, y: 20 + 160 } }]);
    expect(pauses()).toBe(3);
  });

  it('no hover is set while playing, and one held is cleared; paused, a move hovers as before', () => {
    const { canvas, hover, route, a, store, pauses } = boundPlaying(false);
    canvas.fire('pointermove', mouse(0.2, 0.2));
    expect(hover.held()).toEqual({ routeId: route.id, pointId: a });
    store.setPlayback({ ...store.playback(), playing: true });
    canvas.fire('pointermove', mouse(0.2, 0.2));
    expect(hover.held()).toBeNull();
    canvas.fire('pointermove', mouse(0.4, 0.4));
    expect(hover.held()).toBeNull();
    store.setPlayback({ ...store.playback(), playing: false });
    canvas.fire('pointermove', mouse(0.4, 0.4));
    expect(hover.held()).toEqual({ routeId: route.id, lineId: route.lines[0]?.id, onPlus: true });
    expect(pauses()).toBe(0);
  });

  it('paused, `pause` is never called: a tap adds, a tap on a point selects it, a right-click opens its menu', () => {
    const { store, route, b, opened, press, menuEvent, pauses } = boundPlaying(false);
    store.select(NOTHING_SELECTED);
    press(0.3, 0.7);
    expect(routeOf(store).points).toHaveLength(4);
    store.select(NOTHING_SELECTED);
    press(0.6, 0.6);
    expect(store.getState().selection).toEqual({ route: route.id, points: [b] });
    press(0.6, 0.6, 2);
    menuEvent(0.6, 0.6);
    expect(opened).toHaveLength(1);
    expect(pauses()).toBe(0);
  });

  it('while "Move" waits, a click still places, playing or not, and `pause` is not called (point 10 first)', () => {
    const { store, route, b, canvas, win, play, pauses } = boundPlaying(false);
    store.select({ route: route.id, points: [b] });
    expect(startMove({ route: route.id, point: b, points: [b] }, () => undefined)).toBe(true);
    play();
    canvas.fire('pointerdown', client(0.3, 0.7));
    canvas.fire('pointerup', client(0.3, 0.7));
    win.fire('pointerup', client(0.3, 0.7));
    expect(placeOf(store, b)?.x).toBeCloseTo(0.3, 9);
    expect(store.getState().undo).toBe('Move point');
    expect(moveWaiting()).toBe(false);
    expect(pauses()).toBe(0);
    expect(store.playback().playing).toBe(true);
  });
});

// CORE-07 stage 3: the canvas works on the chosen route (the owner's "The chosen route (Recommended)", 21 Dec: "Clicking
// another route's point chooses that route; the pen, Delete, Duplicate, Select all and the nudge act on it"). In
// scene(), Route 1 is a → b with c, and Route 2 ("other") one stop at (0.4, 0.8).
describe('the chosen route', () => {
  const loneOf = (other: Route): string => other.points[0]?.id ?? '';
  /** Route 2 chosen, `points` of it selected. */
  const onOther = (points: 'none' | 'lone') => {
    const made = scene();
    made.store.select({ route: made.other.id, points: points === 'none' ? [] : [loneOf(made.other)] });
    return made;
  };

  it('is the route the selection is on; with none chosen, or one gone, the first; with no route, none', () => {
    const { store, route, other } = scene();
    store.select(NOTHING_SELECTED);
    expect(workedRoute(store.getState())?.id).toBe(route.id);
    store.select({ route: other.id, points: [] });
    expect(workedRoute(store.getState())?.id).toBe(other.id);
    expect(workedRoute({ ...store.getState(), selection: { route: 'gone', points: [] } })?.id).toBe(route.id);
    const { project } = store.getState();
    expect(workedRoute({ project: { ...project, scene: { ...project.scene, routes: [] } }, selection: NOTHING_SELECTED })).toBeUndefined();
  });

  it('the pen draws on Route 2 when it is chosen with no point, and Route 1 is unchanged', () => {
    const { store, route } = onOther('none');
    const command = penTap(store.getState(), tap(null, { x: 0.3, y: 0.3 }));
    expect(command).not.toBeNull();
    if (command) expect(store.dispatch(command).ok).toBe(true);
    expect(routeOf(store, 0)).toEqual(route);
    expect(routeOf(store, 1).points.map(({ x, y }) => [x, y])).toEqual([[0.4, 0.8], [0.3, 0.3]]);
    expect(routeOf(store, 1).lines).toHaveLength(0);
  });

  it('the pen standing on Route 2\'s stop joins the next point from it, on Route 2', () => {
    const { store, route, other } = onOther('lone');
    const command = penTap(store.getState(), tap(null, { x: 0.3, y: 0.3 }));
    if (command) store.dispatch(command);
    const after = routeOf(store, 1);
    expect(routeOf(store, 0)).toEqual(route);
    expect(after.lines.map(({ from, to }) => [from, to])).toEqual([[loneOf(other), after.points[1]?.id]]);
    expect(store.getState().selection).toEqual({ route: other.id, points: [after.points[1]?.id] });
  });

  it('with nothing chosen the pen draws on Route 1, as before', () => {
    const { store, other } = scene();
    store.select(NOTHING_SELECTED);
    const command = penTap(store.getState(), tap(null, { x: 0.3, y: 0.3 }));
    if (command) store.dispatch(command);
    expect(routeOf(store, 0).points).toHaveLength(4);
    expect(routeOf(store, 1)).toEqual(other);
  });

  it('a plain tap on another route\'s point chooses that route, that point alone; the pen makes nothing of it', () => {
    const { store, route, other, a } = scene();
    store.select({ route: route.id, points: [a] });
    const onLone = tap({ kind: 'point', route: other.id, id: loneOf(other) });
    expect(chooseTap(store.getState(), onLone)).toEqual({ route: other.id, points: [loneOf(other)] });
    expect(penTap(store.getState(), onLone)).toBeNull();
    store.select(NOTHING_SELECTED);
    expect(chooseTap(store.getState(), onLone)).toEqual({ route: other.id, points: [loneOf(other)] });
    store.select({ route: other.id, points: [] });
    expect(chooseTap(store.getState(), tap({ kind: 'point', route: route.id, id: a }))).toEqual({ route: route.id, points: [a] });
  });

  it('chooses nothing on the worked route\'s point, on nothing, on another route\'s line, or with a modifier held', () => {
    const { store, route, other, a } = scene();
    store.select({ route: route.id, points: [] });
    const line = route.lines[0]?.id ?? '';
    expect(chooseTap(store.getState(), tap({ kind: 'point', route: route.id, id: a }))).toBeNull();
    expect(chooseTap(store.getState(), tap(null))).toBeNull();
    store.select({ route: other.id, points: [] });
    expect(chooseTap(store.getState(), tap({ kind: 'line', route: route.id, id: line }))).toBeNull();
    for (const held of [{ ...NONE, alt: true }, { ...NONE, shift: true }, { ...NONE, meta: true }]) {
      expect(chooseTap(store.getState(), tap({ kind: 'point', route: route.id, id: a }, undefined, held))).toBeNull();
    }
  });

  it('on the page, a tap on Route 2\'s stop chooses Route 2 with no step, and the next tap draws on it', () => {
    const both = (store: Store): Geometry => ({
      ...drawnOf(store),
      routes: [0, 1].map((index) => {
        const route = routeOf(store, index);
        return { route, timeline: composeTimeline(route, 1000 / 800), markerHalf: 30 };
      }),
    });
    const { canvas, store, unbind, route, other, a } = bound(both);
    store.select({ route: route.id, points: [a] });
    const tapAt = (x: number, y: number) => {
      canvas.fire('pointerdown', client(x, y));
      canvas.fire('pointerup', client(x, y));
    };
    tapAt(0.4, 0.8);
    expect(store.getState().selection).toEqual({ route: other.id, points: [loneOf(other)] });
    expect(store.getState().undo).toBeNull();
    // Off Route 1's line a → b, which runs through (0.3, 0.3).
    tapAt(0.7, 0.3);
    expect(routeOf(store, 0)).toEqual(route);
    expect(routeOf(store, 1).points).toHaveLength(2);
    expect(routeOf(store, 1).lines).toHaveLength(1);
    unbind();
  });

  it('Delete, Duplicate, Select all and the nudge act on Route 2 when it is chosen, and Route 1 is unchanged', () => {
    const { store, route, other } = onOther('lone');
    expect(editKey('duplicate', false, store, false)).toBe(true);
    expect(routeOf(store, 1).points).toHaveLength(2);
    expect(editKey('selectAll', false, store, false)).toBe(true);
    expect(store.getState().selection).toEqual({ route: other.id, points: routeOf(store, 1).points.map((point) => point.id) });
    const before = routeOf(store, 1).points.map(({ x }) => x);
    expect(editKey('nudge', false, store, false, 'ArrowLeft', 1)).toBe(true);
    expect(endNudge()).toBe(true);
    expect(routeOf(store, 1).points.map(({ x }) => x)).toEqual(before.map((x) => x - NUDGE));
    expect(editKey('deleteSelection', false, store, false)).toBe(true);
    expect(routeOf(store, 1).points).toHaveLength(0);
    expect(routeOf(store, 0)).toEqual(route);
  });

  it('Route 2 chosen with no point: Select all selects its points, Delete and Duplicate are not taken', () => {
    const { store, other } = onOther('none');
    const before = store.getState();
    expect(editKey('deleteSelection', false, store, false)).toBe(false);
    expect(editKey('duplicate', false, store, false)).toBe(false);
    expect(store.getState()).toBe(before);
    expect(selectAll(store, false)).toBe(true);
    expect(store.getState().selection).toEqual({ route: other.id, points: [loneOf(other)] });
  });
});
