// CORE-01: the model's properties (the plan's §19 checks). Every value is drawn from the schema's own declarations, so
// a setting added to one is covered without a test changing; the shape (ids, the lines' and marks' points, leadStart)
// is drawn here, and a structural field added to a declaration fails the first property until it is drawn too. The
// draws reach v3's limits where a run can afford it: up to 32 routes, and a label at its full length at times. The
// totals' exact boundaries are in scene.test.ts.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../config/limits';
import { check } from '../schema/check';
import { boolean, defaultsOf, group, NO_COLOUR, number, type Field, type Fields } from '../schema/field';
import type { Added } from './added';
import { ROUTE_FIELDS, SCENE, checkScene, newScene, sceneOf } from './scene';

const RUNS = 100;

/** A text up to its full length, mostly short, now and then exactly at `maxLength`. */
function textOf(maxLength: number): fc.Arbitrary<string> {
  const full = fc.string({ minLength: 1, maxLength: 3 }).map((unit) => unit.repeat(maxLength).slice(0, maxLength));
  return fc.oneof({ arbitrary: fc.string({ maxLength: 40 }), weight: 30 }, { arbitrary: full, weight: 1 });
}

/** A colour in v3's grammar, `#rrggbb`, each digit in either case; drawn from numbers, a pattern is slow. */
const colourOf = fc.tuple(fc.integer({ min: 0, max: 0xffffff }), fc.array(fc.boolean(), { minLength: 6, maxLength: 6 }))
  .map(([rgb, upper]) => [...rgb.toString(16).padStart(6, '0')].map((d, i) => (upper[i] ? d.toUpperCase() : d)))
  .map((digits) => `#${digits.join('')}`);

/** The id of the one picture each drawn scene is checked with, so a drawn reference to the pictures resolves. */
const PICTURE = 'picture';

const some = group({
  of: {
    share: number({ default: 100, min: 0, max: 100, unit: 'percent', description: 'share' }),
    shown: boolean({ default: true, description: 'shown' }),
  },
  description: 'settings made for these tests',
});

/** Added features made for these tests (FEAT-08): two of a route, one of the scene, holding settings where each may. */
const KNOWN: Added = {
  route: {
    crowd: { settings: some, pointSettings: some, lineSettings: some },
    edge: { settings: some, lineSettings: some },
  },
  scene: { camera: { settings: some, pointSettings: some } },
};
const FIELDS = sceneOf(KNOWN).of;
const ROUTE = FIELDS.routes.of;

type Holder = Record<string, unknown> & { features?: Record<string, unknown> };

/** `holder` keeping only the added settings `allows` lets it, and no key at all when none is left. */
function pruned(holder: Holder, allows: (featureId: string) => boolean): Holder {
  const { features, ...rest } = holder;
  const left = Object.entries(features ?? {}).filter(([featureId]) => allows(featureId));
  return left.length === 0 ? rest : { ...rest, features: Object.fromEntries(left) };
}

/** Any value the field accepts, for a field holding a value or a group of them; the shape is drawn by hand. */
function valueOf(field: Field): fc.Arbitrary<unknown> | null {
  switch (field.kind) {
    case 'number':
      return field.integer
        ? fc.integer({ min: Math.ceil(field.min), max: Math.floor(field.max) })
        : fc.double({ min: field.min, max: field.max, noNaN: true, noDefaultInfinity: true });
    case 'boolean':
      return fc.boolean();
    case 'choice':
      return fc.constantFrom(...field.choices);
    case 'colour':
      // A line's own colour may be v3's "None" (CORE-13.8): drawn now and then where the field takes it.
      return field.none === true
        ? fc.oneof({ arbitrary: colourOf, weight: 4 }, { arbitrary: fc.constant(NO_COLOUR), weight: 1 })
        : colourOf;
    case 'text':
      return textOf(field.maxLength);
    case 'group':
      return valuesOf(field.of);
    case 'optional': {
      // A field that may be empty (CORE-13's line looks): empty, or any value its own field accepts.
      const held = valueOf(field.of);
      return held === null ? null : fc.option(held, { nil: null });
    }
    case 'reference':
      // A reference to the project's pictures (CORE-13 stage 3b's head picture): the one picture every drawn scene is
      // checked with. A reference to points is the shape's, drawn by hand.
      return field.list === 'images' ? fc.constant(PICTURE) : null;
    case 'added': {
      // Each added feature there or not; `scenesOf` takes away what belongs to one not added where it must be.
      const drawn = Object.entries(field.of).map(([id, each]) => [id, valuesOf(each.of)] as const);
      return fc.record(Object.fromEntries(drawn), { requiredKeys: [] });
    }
    default:
      return null;
  }
}

/** Every value field of `fields`, each drawn as `valueOf` draws it. */
function valuesOf(fields: Fields): fc.Arbitrary<Record<string, unknown>> {
  const drawn = Object.entries(fields).flatMap(([name, field]) => {
    const value = valueOf(field);
    return value === null ? [] : [[name, value] as const];
  });
  return fc.record(Object.fromEntries(drawn));
}

function linesOf(r: number, pair: fc.Arbitrary<[number, number]>) {
  return fc.array(fc.tuple(pair, valuesOf(ROUTE.lines.of)), { maxLength: 12 }).map((lines) =>
    lines.map(([[a, b], values], l) => ({ id: `r${r}l${l}`, from: `r${r}p${a}`, to: `r${r}p${b}`, ...values })),
  );
}

/** A route of up to eight points joined by any lines between distinct points: forks, joins, loops, two ways. */
function routeOf(r: number) {
  return fc.integer({ min: 0, max: 8 }).chain((size) => {
    const ids = Array.from({ length: size }, (_, p) => `r${r}p${p}`);
    const index = fc.integer({ min: 0, max: Math.max(0, size - 1) });
    const pair = fc.tuple(index, index).filter(([a, b]) => a !== b);
    const kinds = ROUTE_FIELDS.marks.of.end.choices;
    return fc.record({
      id: fc.constant(`r${r}`),
      points: fc.tuple(...ids.map((id) => valuesOf(ROUTE.points.of).map((values) => ({ id, ...values })))),
      lines: size < 2 ? fc.constant([]) : linesOf(r, pair),
      marks: fc.subarray(ids.flatMap((point) => kinds.map((end) => ({ point, end })))),
      leadStart: size === 0 ? fc.constant(null) : fc.constantFrom(...ids),
      settings: valuesOf(ROUTE_FIELDS.settings.of),
      features: valuesOf({ features: ROUTE.features }),
    });
  });
}

/** Scenes as the schema allows them; with `added`, any of the test's features added to the scene and to each route. */
const scenesOf = (added: boolean) => fc.integer({ min: 0, max: LIMITS.routes }).chain((count) =>
  fc.record({
    routes: fc.tuple(...Array.from({ length: count }, (_, r) => routeOf(r))),
    settings: valuesOf(SCENE.of.settings.of),
    features: valuesOf({ features: FIELDS.features }),
  }),
).map(({ routes, settings, features }) => {
  const scene = pruned({ settings, ...features }, () => added);
  const inScene = (id: string) => Object.hasOwn(scene.features ?? {}, id);
  return {
    ...scene,
    routes: routes.map(({ features: drawn, points, lines, ...rest }) => {
      const route = pruned({ ...rest, ...drawn }, () => added);
      const here = (id: string) => inScene(id) || Object.hasOwn(route.features ?? {}, id);
      const keep = (each: Holder) => pruned(each, here);
      return { ...route, points: points.map(keep), lines: [...lines].map(keep) };
    }),
  };
});

describe('the model’s properties', () => {
  it('every scene the schema allows is valid, and opens unchanged', () => {
    fc.assert(
      fc.property(scenesOf(false), (scene) => {
        expect(JSON.stringify(scene)).not.toContain('"features"');
        expect(checkScene(scene, [PICTURE])).toEqual({ ok: true, value: scene });
      }),
      { numRuns: RUNS },
    );
  });

  it('every scene with added features opens unchanged for a caller that knows them, and for no other', () => {
    let held = 0;
    fc.assert(
      fc.property(scenesOf(true), (scene) => {
        expect(checkScene(scene, [PICTURE], KNOWN)).toEqual({ ok: true, value: scene });
        const holds = JSON.stringify(scene).includes('"features"');
        if (holds) held += 1;
        expect(checkScene(scene, [PICTURE]).ok).toBe(!holds);
      }),
      { numRuns: RUNS },
    );
    expect(held).toBeGreaterThan(RUNS / 2);
  });

  it('the defaults are valid: every group’s, and a new scene’s with any ids', () => {
    expect(check(ROUTE_FIELDS.settings, defaultsOf(ROUTE_FIELDS.settings.of)).ok).toBe(true);
    expect(check(SCENE.of.settings, defaultsOf(SCENE.of.settings.of)).ok).toBe(true);
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: LIMITS.idLength }), (id) => {
        expect(checkScene(newScene(() => id)).ok).toBe(true);
      }),
      { numRuns: RUNS },
    );
  });
});
