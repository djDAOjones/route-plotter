// FEAT-08: the schema's `added` kind: settings kept by feature id, under a key that is there only while something is
// added. Its type, its check, its fill and what a new entity holds are proved here, on a declaration made for the test.
import { describe, expect, expectTypeOf, it } from 'vitest';
import { check } from './check';
import { added, boolean, defaultsOf, group, holdsAll, list, number, text } from './field';
import type { AddedValues, Rule, Values } from './field';
import { filled } from './fill';

const size = number({ default: 4, min: 1, max: 9, description: 'size', unit: 'pixels' });
const WAVE = { low: number({ default: 1, min: 0, max: 9, description: 'low', unit: 'count' }), high: size };
const IN_ORDER: Rule<Values<typeof WAVE>> = {
  breaches: ({ low, high }) =>
    low > high ? [{ at: 'low', rule: 'order', expected: 'at most `high`', received: `${low}` }] : [],
};
const FEATURES = {
  wave: group({ of: WAVE, rules: [IN_ORDER], description: 'wave' }),
  look: group({ of: { shown: boolean({ default: true, description: 'shown' }) }, description: 'look' }),
};
const POINT = {
  name: text({ default: '', maxLength: 9, description: 'name' }),
  features: added({ of: FEATURES, description: 'features' }),
};
const HOLDER = group({
  of: { ...POINT, points: list({ of: POINT, max: 3, description: 'points' }) },
  description: 'holder',
});

const holder = (features?: unknown, points: unknown[] = []) =>
  features === undefined ? { name: 'a', points } : { name: 'a', features, points };

/** Each problem as `path rule`, or `opens` when there is none. */
function broken(value: unknown): string[] {
  const result = check(HOLDER, value);
  return result.ok ? ['opens'] : result.problems.map(({ path, rule }) => `${path} ${rule}`);
}

describe('the type', () => {
  it('has an optional key, and every other field as it was', () => {
    expectTypeOf<Values<typeof POINT>['name']>().toEqualTypeOf<string>();
    expectTypeOf<Values<typeof POINT>['features']>().toEqualTypeOf<AddedValues | undefined>();
    expectTypeOf<{ name: string }>().toExtend<Values<typeof POINT>>();
    expectTypeOf<{ features: AddedValues }>().not.toExtend<Values<typeof POINT>>();
    expectTypeOf<Values<typeof HOLDER.of>['points'][number]>().toEqualTypeOf<Values<typeof POINT>>();
  });
});

describe('a new entity', () => {
  it('holds no key at all, at any depth', () => {
    expect(defaultsOf(HOLDER.of)).toStrictEqual({ name: '', points: [] });
    expect(Object.keys(defaultsOf(POINT))).toEqual(['name']);
  });
});

describe('the check', () => {
  it('opens a value with no key, and its copy has none', () => {
    const result = check(HOLDER, holder(undefined, [{ name: 'p' }]));
    expect(result).toStrictEqual({ ok: true, value: { name: 'a', points: [{ name: 'p' }] } });
  });

  it('opens what is added, on the holder and on an item of its list, and nothing for what is not', () => {
    const value = holder({ wave: { low: 2, high: 3 } }, [{ name: 'p', features: { look: { shown: false } } }]);
    expect(check(HOLDER, value)).toStrictEqual({ ok: true, value });
  });

  it('refuses a feature it was not given, by its path, and one of an inherited name', () => {
    expect(broken(holder({ camera: {} }))).toEqual(['features.camera unknown']);
    expect(broken(holder({ look: { shown: true }, toString: {} }, [{ name: 'p', features: { crowd: {} } }])))
      .toEqual(['features.toString unknown', 'points[0].features.crowd unknown']);
    expect(broken(holder(JSON.parse('{"__proto__": {}}')))).toEqual(['features.__proto__ unknown']);
  });

  it('checks each added setting as a group: its range, a missing and an unknown field, and its rules', () => {
    expect(broken(holder({ wave: { low: 2, high: 99 } }))).toEqual(['features.wave.high range']);
    expect(broken(holder({ wave: { low: 2 } }))).toEqual(['features.wave.high missing']);
    expect(broken(holder({ look: { shown: true, hue: 1 } }))).toEqual(['features.look.hue unknown']);
    expect(broken(holder({ look: 3 }))).toEqual(['features.look type']);
    expect(broken(holder({ wave: { low: 8, high: 3 } }))).toEqual(['features.wave.low order']);
  });

  it('refuses a key that holds nothing, so that nothing added is written one way only', () => {
    expect(broken(holder({}))).toEqual(['features unknown']);
    expect(broken({ name: 'a', points: [], features: undefined })).toEqual(['features type']);
    for (const value of [null, [], 'wave', 3]) expect(broken(holder(value))).toEqual(['features type']);
  });

  it('runs no getter', () => {
    let ran = false;
    const get = () => ((ran = true), { shown: true });
    const inside = Object.defineProperty({}, 'look', { get, enumerable: true });
    expect(broken(holder(inside))).toEqual(['features.look type']);
    expect(broken(Object.defineProperty(holder(), 'features', { get, enumerable: true }))).toEqual(['features type']);
    expect(ran).toBe(false);
  });

  it('is what holdsAll proves', () => {
    expect(holdsAll(POINT, { name: 'a' })).toBe(true);
    expect(holdsAll(POINT, { name: 'a', features: { look: { shown: true } } })).toBe(true);
    for (const features of [undefined, {}, { look: {} }, { camera: {} }]) {
      expect(holdsAll(POINT, { name: 'a', features })).toBe(false);
    }
  });
});

describe('the fill', () => {
  it('fills inside an id that is there, and never adds a key or an id', () => {
    const given = { features: { wave: { low: 2 } }, points: [{ name: 'p' }, { features: { look: {} } }] };
    const before = structuredClone(given);
    expect(filled(HOLDER, given)).toStrictEqual({
      name: '',
      features: { wave: { low: 2, high: 4 } },
      points: [{ name: 'p' }, { name: '', features: { look: { shown: true } } }],
    });
    expect(given).toEqual(before);
  });

  it('leaves what is not plain data, or not declared, for the check to refuse', () => {
    for (const features of [null, {}, 'wave', { camera: { zoom: 2 } }, { look: null }]) {
      expect(filled(HOLDER, holder(features))).toStrictEqual(holder(features));
    }
  });
});
