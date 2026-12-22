// CORE-21: a value's absent fields filled from their declarations, and nothing else touched.
import { describe, expect, it } from 'vitest';
import { boolean, defaultsOf, group, id, isRecord, list, number, optional, reference } from './field';
import { filled } from './fill';

const POINT = {
  id: id({ maxLength: 8, description: 'id' }),
  size: number({ default: 4, min: 1, max: 9, description: 'size', unit: 'pixels' }),
  look: group({ of: { shown: boolean({ default: true, description: 'shown' }) }, description: 'look' }),
};
const ROUTE = group({
  of: {
    id: id({ maxLength: 8, description: 'id' }),
    start: reference({ list: 'points', description: 'start' }),
    points: list({ of: POINT, max: 9, description: 'points' }),
    width: optional({
      of: number({ default: 2, min: 1, max: 9, description: 'width', unit: 'pixels' }),
      description: 'w',
    }),
    look: group({ of: { shown: boolean({ default: true, description: 'shown' }) }, description: 'look' }),
  },
  description: 'route',
});

describe('filled', () => {
  it('gives each absent field its default at every depth, in groups and in each item of a list', () => {
    expect(filled(ROUTE, { id: 'r', start: 'p', points: [{ id: 'p' }, { id: 'q', look: {} }] })).toEqual({
      id: 'r',
      start: 'p',
      points: [
        { id: 'p', size: 4, look: { shown: true } },
        { id: 'q', size: 4, look: { shown: true } },
      ],
      width: null,
      look: defaultsOf(ROUTE.of.look.of),
    });
    expect(filled(ROUTE, {})).toEqual({ points: [], width: null, look: { shown: true } });
  });

  it('leaves an id and a reference missing, keeps every value held however wrong, and changes nothing given', () => {
    const given = { points: [{ size: 99, look: 'none' }], width: 'wide', look: null, extra: 1 };
    const before = structuredClone(given);
    expect(filled(ROUTE, given)).toEqual({ points: [{ size: 99, look: 'none' }], width: 'wide', look: null, extra: 1 });
    expect(given).toEqual(before);
    for (const value of [null, 3, 'x', [1]]) expect(filled(ROUTE, value)).toBe(value);
  });

  it('runs no getter, and keeps a hole in a list for the check to refuse', () => {
    let ran = false;
    const value = Object.defineProperty({}, 'look', { get: () => ((ran = true), {}), enumerable: true });
    const out = filled(ROUTE, value);
    expect(ran).toBe(false);
    const look = typeof out === 'object' && out !== null ? Object.getOwnPropertyDescriptor(out, 'look') : undefined;
    expect(look !== undefined && 'get' in look && typeof look.get === 'function').toBe(true);
    // eslint-disable-next-line no-sparse-arrays
    const route = filled(ROUTE, { points: [, { id: 'p' }] });
    const points = isRecord(route) && Array.isArray(route.points) ? route.points : [];
    expect(0 in points).toBe(false);
    expect(points[1]).toEqual({ id: 'p', size: 4, look: { shown: true } });
  });

  it('fills a frozen value like any other, and changes nothing given', () => {
    const given = Object.freeze({ id: 'r', points: Object.freeze([Object.freeze({ id: 'p' })]) });
    expect(filled(ROUTE, given)).toEqual({
      id: 'r',
      points: [{ id: 'p', size: 4, look: { shown: true } }],
      width: null,
      look: { shown: true },
    });
    expect(given).toEqual({ id: 'r', points: [{ id: 'p' }] });
  });

  it('leaves a list longer than its declaration allows as it is, its items unfilled, for the check to refuse', () => {
    const points = Array.from({ length: ROUTE.of.points.max + 1 }, () => ({ id: 'p' }));
    const route = filled(ROUTE, { points });
    expect(isRecord(route) && route.points).toBe(points);
    const most = filled(ROUTE, { points: points.slice(1) });
    const held: unknown = isRecord(most) ? most.points : undefined;
    const first: unknown = Array.isArray(held) ? held[0] : undefined;
    expect(first).toEqual({ id: 'p', size: 4, look: { shown: true } });
  });
});
