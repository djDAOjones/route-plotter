// CORE-12, stage 5a: the pause over the selected stops on the real store through the shell's fitting, and the field
// drawn over it: one edit sets every selected stop as one undo step; stops that differ read as a mix; the field shows
// seconds while the model holds milliseconds; one stop's range and the route's total are refused in the panel's words,
// the total in hours and minutes from the model's own numbers, and nothing changes.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createNumberField, editOfOne } from '../kit/controls';
import { removeRoute, setStopPauses } from '../store/command';
import { createStore, type Store } from '../store/store';
import {
  inSeconds,
  PAUSE_PRECISION,
  PAUSE_RANGE,
  pauseSecondsSetting,
  pauseSetting,
  pauseTotalWords,
  WORDS,
} from './settings';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A store on one route of `count` stops, each at the default pause (1,500 ms). */
function stopsOf(count: number): { store: Store; route: string; ids: string[] } {
  const nextId = counter('seed');
  const points = Array.from({ length: count }, (_, n) => newPoint(nextId, { x: n / count, y: 0.5, kind: 'stop' }));
  const route = { ...newRoute(nextId), points, leadStart: points[0]?.id ?? null };
  const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
  return {
    store: createStore({ project, nextId: counter('new') }),
    route: route.id,
    ids: points.map((each) => each.id),
  };
}

const pauses = (store: Store) => store.getState().project.scene.routes[0]?.points.map((point) => point.pauseMs);

describe('the pause over the selected stops', () => {
  it('reads the pause they share; an edit sets every one as ONE undo step', () => {
    const { store, route, ids } = stopsOf(3);
    const chosen = [ids[0] ?? '', ids[2] ?? ''];
    const setting = pauseSetting(store, route, chosen);
    expect([setting.read(), setting.mixed()]).toEqual([1_500, false]);
    const first = store.getState().project;
    expect(editOfOne(setting, 3_000)).toEqual({ ok: true, changed: true });
    expect(pauses(store)).toEqual([3_000, 1_500, 3_000]);
    expect(store.getState().undo).toBe('Change the selected stops');
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(store.getState().project).toBe(first);
  });

  it('stops that differ read as a mix, and one edit sets them all the same', () => {
    const { store, route, ids } = stopsOf(2);
    store.dispatch(setStopPauses(route, [ids[1] ?? ''], 9_000));
    const setting = pauseSetting(store, route, ids);
    expect([setting.read(), setting.mixed()]).toEqual([undefined, true]);
    expect(editOfOne(setting, 2_000)).toEqual({ ok: true, changed: true });
    expect([setting.read(), setting.mixed(), pauses(store)]).toEqual([2_000, false, [2_000, 2_000]]);
  });

  it('holds nothing, and is no mix, while the route or a stop is gone or no stop is chosen', () => {
    const { store, route, ids } = stopsOf(2);
    for (const setting of [pauseSetting(store, route, []), pauseSetting(store, route, [ids[0] ?? '', 'gone'])]) {
      expect([setting.read(), setting.mixed()]).toEqual([undefined, false]);
      expect(setting.begin()).toEqual({ ok: false, why: WORDS.missing });
    }
    const setting = pauseSetting(store, route, ids);
    store.dispatch(removeRoute(route));
    expect([setting.read(), setting.mixed()]).toEqual([undefined, false]);
  });

  it('says the route’s total past 24 hours in hours and minutes, from the model’s numbers, and changes nothing', () => {
    const { store, route, ids } = stopsOf(151);
    const before = store.getState().project;
    const words = 'Stops’ pauses on a route add up to at most 24 hours; this would make 25 h 10 min.';
    expect(editOfOne(pauseSetting(store, route, ids), LIMITS.pauseMs)).toEqual({ ok: false, why: words });
    expect(editOfOne(pauseSecondsSetting(store, route, ids), 600)).toEqual({ ok: false, why: words });
    expect(store.getState().project).toBe(before);
    expect(store.getState().undo).toBeNull();
  });

  it('words a total in whole hours and minutes, rounding up so a total just past the limit never reads as it', () => {
    expect(pauseTotalWords(90_600_000)).toBe(
      'Stops’ pauses on a route add up to at most 24 hours; this would make 25 h 10 min.',
    );
    expect(pauseTotalWords(LIMITS.routePausesMs + 1)).toMatch(/this would make 24 h 1 min\.$/);
    expect(pauseTotalWords(30 * 3_600_000)).toMatch(/this would make 30 h 0 min\.$/);
  });

  it('refuses one stop’s pause past 10 minutes in the field’s words, in milliseconds too', () => {
    const { store, route, ids } = stopsOf(2);
    expect(PAUSE_RANGE).toBe('A pause is 0 to 600 seconds (10 minutes).');
    expect(editOfOne(pauseSetting(store, route, ids), LIMITS.pauseMs + 1)).toEqual({ ok: false, why: PAUSE_RANGE });
    expect(store.getState().undo).toBeNull();
  });
});

describe('the pause field in seconds', () => {
  it('shows the milliseconds held as seconds, and sets whole milliseconds on every stop as one step', () => {
    const { store, route, ids } = stopsOf(2);
    const setting = pauseSecondsSetting(store, route, ids);
    expect(setting.read()).toBe(1.5);
    expect(editOfOne(setting, 2.125)).toEqual({ ok: true, changed: true });
    expect(pauses(store)).toEqual([2_125, 2_125]);
    expect(setting.read()).toBe(2.125);
    expect(editOfOne(setting, 0)).toEqual({ ok: true, changed: true });
    expect(editOfOne(setting, 600)).toEqual({ ok: true, changed: true });
    expect(pauses(store)).toEqual([600_000, 600_000]);
    expect(store.undo()).toEqual({ ok: true, changed: true });
    expect(pauses(store)).toEqual([0, 0]);
  });

  it('refuses seconds outside 0 to 600, or finer than a millisecond, in the field’s words; nothing changes', () => {
    const { store, route, ids } = stopsOf(2);
    const setting = pauseSecondsSetting(store, route, ids);
    const before = store.getState().project;
    expect(editOfOne(setting, -0.001)).toEqual({ ok: false, why: PAUSE_RANGE });
    expect(editOfOne(setting, 600.001)).toEqual({ ok: false, why: PAUSE_RANGE });
    expect(editOfOne(setting, 1.0005)).toEqual({ ok: false, why: PAUSE_PRECISION });
    expect(store.getState().project).toBe(before);
    expect(store.getState().undo).toBeNull();
  });

  // Codex round 2 of stage 5a (CORE-12.41): a tolerance for the sum's rounding took 1.0000000001 s and stored 1 s,
  // where A70 refuses anything finer than a millisecond.
  it('refuses seconds a hair off a whole millisecond; takes three decimals as typed, whatever their rounding', () => {
    const { store, route, ids } = stopsOf(1);
    const setting = pauseSecondsSetting(store, route, ids);
    const before = store.getState().project;
    for (const hair of [1.0000000001, 0.0010000001, 599.9999999999]) {
      expect(editOfOne(setting, hair)).toEqual({ ok: false, why: PAUSE_PRECISION });
    }
    expect(store.getState().project).toBe(before);
    const typed: readonly (readonly [string, number])[] = [
      ['1.5', 1_500], ['0.001', 1], ['600', 600_000], ['0.3', 300], ['1.005', 1_005], ['2.675', 2_675],
      ['599.999', 599_999], ['123.456', 123_456], ['0', 0],
    ];
    for (const [text, ms] of typed) {
      expect(editOfOne(setting, Number(text)).ok).toBe(true);
      expect(pauses(store)).toEqual([ms]);
    }
    for (let ms = 1; ms <= LIMITS.pauseMs; ms += 997) {
      expect(editOfOne(setting, ms / 1000)).toEqual({ ok: true, changed: true });
      expect(pauses(store)).toEqual([ms]);
    }
  });

  it('keeps the mix: stops that differ read as none, and say they are a mix', () => {
    const { store, route, ids } = stopsOf(2);
    store.dispatch(setStopPauses(route, [ids[0] ?? ''], 4_000));
    const setting = inSeconds(pauseSetting(store, route, ids));
    expect([setting.read(), setting.mixed()]).toEqual([undefined, true]);
  });

  const inAField = 'in a number field: typed seconds are entered, a mix shows empty';
  it(`${inAField}, a refusal keeps the text and says it once`, () => {
    const { store, route, ids } = stopsOf(151);
    store.dispatch(setStopPauses(route, [ids[0] ?? ''], 4_000));
    const said: string[] = [];
    const field = createNumberField(pauseSecondsSetting(store, route, ids), undefined, (why) => said.push(why));
    expect(field.shown().text).toBe('');
    field.type('700');
    expect(field.commit()).toEqual({ ok: false, why: PAUSE_RANGE });
    expect(field.shown()).toEqual({ text: '700', typing: true, problem: PAUSE_RANGE });
    field.type('600');
    expect(field.commit()).toMatchObject({ ok: false, why: pauseTotalWords(151 * LIMITS.pauseMs) });
    field.type('1.25');
    expect(field.commit()).toEqual({ ok: true, changed: true });
    expect(field.shown().text).toBe('1.25');
    expect(said).toEqual([PAUSE_RANGE, pauseTotalWords(151 * LIMITS.pauseMs)]);
  });
});
