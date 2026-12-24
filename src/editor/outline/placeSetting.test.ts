// CORE-07 stage 5: a point's place typed as a percentage, through the kit's own number field and a real store. v3's
// tests of its outline's place fields, carried by meaning (v3/tests/sceneOutline.test.js, sceneOutlineApp.test.js): two
// places shown and the exact value held, text refused kept with its reason, one undo step for one edit.
import { describe, expect, it } from 'vitest';
import { newPoint, newRoute, newScene } from '../../core/model/scene';
import { createNumberField, NOT_A_NUMBER } from '../kit/controls';
import { WORDS } from '../shell/settings';
import { createStore } from '../store/store';
import { PLACE_RANGE, placeSetting, placeWords } from './placeSetting';

function made() {
  let n = 0;
  const ids = () => `n${String((n += 1))}`;
  const point = { ...newPoint(ids, { x: 0.123456, y: 0.07, kind: 'stop' }), id: 'S' };
  const route = { ...newRoute(ids), id: 'R', points: [point], leadStart: 'S' };
  const store = createStore({ project: { scene: { ...newScene(ids), routes: [route] }, images: [] }, nextId: ids });
  const place = () => {
    const now = store.getState().project.scene.routes[0]?.points[0];
    return now === undefined ? null : [now.x, now.y];
  };
  const fieldOf = (axis: 'x' | 'y') => createNumberField(placeSetting(store, 'R', 'S', axis), placeWords);
  return { store, place, x: fieldOf('x'), y: fieldOf('y') };
}

describe('a point’s place in percent', () => {
  it('is shown to two places while the value held stays exact, whatever is only looked at', () => {
    const { store, place, x, y } = made();
    expect([x.shown().text, y.shown().text]).toEqual(['12.35', '7']);
    expect(x.commit()).toEqual({ ok: true, changed: false });
    expect(place()).toEqual([0.123456, 0.07]);
    expect(store.getState().undo).toBeNull();
    expect([placeWords(-0.001), placeWords(100), placeWords(33.333333)]).toEqual(['0', '100', '33.33']);
  });

  it('entered, moves that one way in one step, which Undo takes back', () => {
    const { store, place, x, y } = made();
    x.type('25');
    expect(x.commit()).toEqual({ ok: true, changed: true });
    expect(place()).toEqual([0.25, 0.07]);
    expect(store.getState().undo).toBe('Move point');
    y.type('-12.5');
    y.commit();
    expect(place()).toEqual([0.25, -0.125]);
    store.undo();
    store.undo();
    expect(place()).toEqual([0.123456, 0.07]);
    expect(store.getState().undo).toBeNull();
    // The number already held, typed again, makes no step.
    y.type('7');
    expect(y.commit()).toEqual({ ok: true, changed: false });
    expect(store.getState().undo).toBeNull();
  });

  it('refuses words and a place out of range, says why in percent and keeps the text; Escape gives it up', () => {
    const { store, place, x } = made();
    const refused = [['half', NOT_A_NUMBER], ['', NOT_A_NUMBER], ['1100.01', PLACE_RANGE], ['-1001', PLACE_RANGE]];
    for (const [text = '', why] of refused) {
      x.type(text);
      expect(x.commit()).toEqual({ ok: false, why });
      expect(x.shown()).toEqual({ text, typing: true, problem: why });
    }
    expect(PLACE_RANGE).toBe('Enter a number from −1,000 to 1,100. 0 to 100 is on the picture.');
    x.escape();
    expect(x.shown().text).toBe('12.35');
    expect(place()).toEqual([0.123456, 0.07]);
    expect(store.getState()).toMatchObject({ undo: null, gesture: null });
    for (const [text, at] of [['1100', 11], ['-1000', -10]] as const) {
      x.type(text);
      expect(x.commit().ok).toBe(true);
      expect(place()?.[0]).toBe(at);
    }
  });

  it('with another change open, or the point gone, enters nothing and says so', () => {
    const { store, place, x } = made();
    const other = store.begin('Move point');
    x.type('25');
    expect(x.commit()).toEqual({ ok: false, why: WORDS.gestureOpen });
    if (other.ok) other.gesture.cancel();
    expect(x.commit().ok).toBe(true);
    expect(place()?.[0]).toBe(0.25);
    const gone = createNumberField(placeSetting(store, 'R', 'nope', 'x'), placeWords);
    expect(gone.shown().text).toBe('');
    gone.type('1');
    expect(gone.commit()).toEqual({ ok: false, why: WORDS.missing });
  });
});
