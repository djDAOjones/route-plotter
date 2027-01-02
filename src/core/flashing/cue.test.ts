// CORE-24 stage 2, part 3: the cues' details, their order and their repeats (the item's C10 and F3; D7 and D8 of the
// settled design). Every order and every reason is written by hand; the last test shuffles and repeats.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { readCues, type Cue, type LeftOut } from './cue';

/** The window the contract settles, in the scene's own time (W1). */
const LENGTH_MS = 2400;

const FEATURES: ReadonlySet<string> = new Set(['areas', 'arrivals']);

/** A good cue, apart from what it is told. */
function cue(id: string, told: Partial<Cue> = {}): Cue {
  return {
    id,
    feature: 'areas',
    element: 'area 1',
    route: 'route 1',
    stop: 'stop 1',
    firstLightMs: 1000,
    order: [0, 1],
    values: { fadeMs: 200, shape: { kind: 'polygon', points: [{ x: 0, y: 0.5 }] } },
    ...told,
  };
}

const read = (cues: readonly unknown[], lengthMs = LENGTH_MS) => readCues(cues, FEATURES, lengthMs);
/** The same, given what its types would refuse. */
const readAny = (...given: readonly unknown[]): unknown => Reflect.apply(readCues, undefined, given);
const keptIds = (cues: readonly unknown[]) => read(cues).kept.map(({ id }) => id);

/** The report of a cue left out, with the names `cue` gives it. */
function report(id: string | null, reason: LeftOut['reason'], told: Partial<LeftOut> = {}): LeftOut {
  return { id, feature: 'areas', element: 'area 1', route: 'route 1', stop: 'stop 1', ...told, reason };
}

/** What is reported of something with no names to read. */
const NAMELESS = report(null, 'wrong-detail', { feature: null, element: null, route: null, stop: null });

describe('the order', () => {
  it.each<[string, Cue, Cue]>([
    ['numbers of the key as numbers', cue('b', { order: [0, 1, 2] }), cue('a', { order: [0, 1, 10] })],
    ['the shorter key first', cue('b', { order: [0, 1] }), cue('a', { order: [0, 1, 0] })],
    ['an earlier number before a shorter key', cue('b', { order: [0, 1, 9] }), cue('a', { order: [0, 2] })],
    ['equal keys by name', cue('a'), cue('b')],
    ['names by character, not as a language sorts them', cue('B'), cue('a')],
    ['names by character, accents too', cue('z'), cue('é')],
    ['an earlier first light before any key', cue('b', { firstLightMs: 900, order: [9] }), cue('a', { order: [0] })],
    ['first light as a number', cue('b', { firstLightMs: 999.5 }), cue('a', { firstLightMs: 1000 })],
  ])('%s', (_, first, second) => {
    expect(read([first, second])).toEqual({ kept: [first, second], leftOut: [] });
    expect(read([second, first])).toEqual({ kept: [first, second], leftOut: [] });
  });

  it('has nothing to say of no cues', () => {
    expect(read([])).toEqual({ kept: [], leftOut: [] });
  });
});

/** Something wrong in one detail: what the detail is given as, the reason, and the names the report then lacks. */
type Wrong = [detail: keyof Cue, given: unknown, reason: LeftOut['reason'], lacks?: Partial<LeftOut>];

const WRONG: Wrong[] = [
  ['id', undefined, 'wrong-detail', { id: null }],
  ['id', 7, 'wrong-detail', { id: null }],
  ['id', null, 'wrong-detail', { id: null }],
  ['feature', undefined, 'wrong-detail', { feature: null }],
  ['feature', null, 'wrong-detail', { feature: null }],
  ['feature', 'sparkles', 'no-maker', { feature: 'sparkles' }],
  ['element', undefined, 'wrong-detail', { element: null }],
  ['element', null, 'wrong-detail', { element: null }],
  ['route', undefined, 'wrong-detail', { route: null }],
  ['route', 1, 'wrong-detail', { route: null }],
  ['stop', undefined, 'wrong-detail', { stop: null }],
  ['stop', {}, 'wrong-detail', { stop: null }],
  ['firstLightMs', undefined, 'wrong-detail'],
  ['firstLightMs', '1000', 'wrong-detail'],
  ['firstLightMs', null, 'wrong-detail'],
  ['firstLightMs', NaN, 'not-finite'],
  ['firstLightMs', Infinity, 'not-finite'],
  ['firstLightMs', -Infinity, 'not-finite'],
  ['order', undefined, 'wrong-detail'],
  ['order', 3, 'wrong-detail'],
  ['order', '0,1', 'wrong-detail'],
  ['order', [0, '1'], 'wrong-detail'],
  ['order', new Array<number>(2), 'wrong-detail'],
  ['order', [0, NaN], 'not-finite'],
  ['order', [Infinity], 'not-finite'],
  ['values', undefined, 'wrong-detail'],
  ['values', null, 'wrong-detail'],
  ['values', 'fade', 'wrong-detail'],
  ['values', { deep: [{ x: undefined }] }, 'wrong-detail'],
  ['values', { deep: [{ x: NaN }] }, 'wrong-detail'],
  ['values', { deep: [() => 1] }, 'wrong-detail'],
  ['values', { deep: new Map() }, 'wrong-detail'],
  ['values', { deep: 1n }, 'wrong-detail'],
];

describe('a wrong cue', () => {
  const good = [cue('a'), cue('b'), cue('c')] as const;

  it.each(WRONG)('goes alone: %s given as %o', (detail, given, reason, lacks) => {
    const wrong = { ...cue('wrong'), [detail]: given };
    const expected = { kept: good, leftOut: [report('wrong', reason, lacks)] };
    expect(read([good[2], wrong, good[0], good[1]])).toEqual(expected);
    expect(read([wrong, good[1], good[0], good[2], wrong]), 'given twice, and told of once').toEqual(expected);
  });

  it('goes alone with a detail not there at all', () => {
    for (const detail of Object.keys(cue('wrong'))) {
      const wrong = Object.fromEntries(Object.entries(cue('wrong')).filter(([key]) => key !== detail));
      const { kept, leftOut } = read([good[2], wrong, good[0], good[1]]);
      expect(kept, detail).toEqual(good);
      expect(leftOut.map(({ reason }) => reason), detail).toEqual(['wrong-detail']);
    }
  });

  it('may have no route and no stop', () => {
    const scene = cue('scene', { route: null, stop: null });
    expect(read([scene])).toEqual({ kept: [scene], leftOut: [] });
  });

  it.each([null, undefined, 5, 'cue', [], () => 1, new Map()])('is anything that is no cue: %o', (given) => {
    expect(read([good[1], given, good[0]])).toEqual({ kept: [good[0], good[1]], leftOut: [NAMELESS] });
  });

  it('never throws: a detail that cannot be read, one that holds itself, one without end', () => {
    const unreadable = Object.defineProperty({ ...cue('unreadable') }, 'values', {
      enumerable: true,
      get: () => {
        throw new Error('not to be read');
      },
    });
    const ring: Record<string, unknown> = {};
    ring.ring = ring;
    let deep: unknown = 0;
    for (let level = 0; level < 100_000; level += 1) deep = [deep];
    const { proxy, revoke } = Proxy.revocable({}, {});
    revoke();
    const wrong = [unreadable, { ...cue('ring'), values: ring }, { ...cue('deep'), values: { deep } }, proxy];
    const { kept, leftOut } = read([...wrong, good[0]]);
    expect(kept).toEqual([good[0]]);
    expect(leftOut).toHaveLength(4);
    for (const id of ['unreadable', 'ring', 'deep']) expect(leftOut).toContainEqual(report(id, 'wrong-detail'));
    expect(leftOut).toContainEqual(NAMELESS);
  });

  it('never throws: no list of cues, no features', () => {
    expect(readAny(null, FEATURES, LENGTH_MS)).toEqual({ kept: [], leftOut: [NAMELESS] });
    expect(readAny([cue('a')], null, LENGTH_MS)).toEqual({ kept: [], leftOut: [report('a', 'no-maker')] });
  });
});

describe('a name given more than once', () => {
  const other = cue('other');

  it('is one cue where everything is the same', () => {
    expect(read([cue('twin'), other, cue('twin'), cue('twin')])).toEqual({ kept: [other, cue('twin')], leftOut: [] });
  });

  it('is one cue whatever order its values come in, and is given back the same', () => {
    const one = cue('twin', { values: { fadeMs: 200, at: { x: 1, y: 2 } } });
    const turned = cue('twin', { values: { at: { y: 2, x: 1 }, fadeMs: 200 } });
    expect(read([one, turned])).toEqual({ kept: [one], leftOut: [] });
    expect(JSON.stringify(read([one, turned]))).toBe(JSON.stringify(read([turned, one])));
  });

  it.each<[string, Partial<Cue>, Partial<LeftOut>?]>([
    ['feature', { feature: 'arrivals' }, { feature: 'arrivals' }],
    ['element', { element: 'area 2' }, { element: 'area 2' }],
    ['route', { route: null }, { route: null }],
    ['stop', { stop: 'stop 2' }, { stop: 'stop 2' }],
    ['first light', { firstLightMs: 1000.5 }],
    ['key', { order: [0, 2] }],
    ['key, longer', { order: [0, 1, 0] }],
    ['one value deep inside', { values: { fadeMs: 200, shape: { kind: 'polygon', points: [{ x: 0, y: 0.6 }] } } }],
    ['one value more', { values: { ...cue('twin').values, more: null } }],
  ])('goes whole where the %s differs', (_, told, names) => {
    const different = cue('twin', told);
    const leftOut = names
      ? [report('twin', 'name-conflict'), report('twin', 'name-conflict', names)]
      : [report('twin', 'name-conflict')];
    for (const given of [
      [cue('twin'), other, different],
      [different, other, cue('twin')],
      [cue('twin'), different, other, cue('twin')],
      [cue('twin'), cue('twin'), other, different],
    ]) {
      const answer = read(given);
      expect(answer.kept).toEqual([other]);
      expect(answer.leftOut).toHaveLength(leftOut.length);
      expect(answer.leftOut).toEqual(expect.arrayContaining(leftOut));
      expect(answer.leftOut, 'in one order, however given').toEqual(read([...given].reverse()).leftOut);
    }
  });

  it('goes whole where one of them is wrong, each with its own reason', () => {
    const wrong = cue('twin', { firstLightMs: NaN });
    const leftOut = [report('twin', 'name-conflict'), report('twin', 'not-finite')];
    expect(read([cue('twin'), wrong, other])).toEqual({ kept: [other], leftOut });
    expect(read([wrong, other, cue('twin')])).toEqual({ kept: [other], leftOut });
  });
});

describe('a wrong window', () => {
  it.each([0, -0, -1, NaN, Infinity, -Infinity, '2400', null, undefined])('leaves out every cue: %o', (given) => {
    const cues = [cue('b'), cue('wrong', { firstLightMs: NaN }), cue('a')];
    expect(readAny(cues, FEATURES, given)).toEqual({
      kept: [],
      leftOut: [report('a', 'wrong-window'), report('b', 'wrong-window'), report('wrong', 'wrong-window')],
    });
  });
});

/** Frozen all the way down, so that any change made to it would be refused. */
function frozen<T>(value: T): T {
  if (typeof value === 'object' && value !== null) Object.values(value).forEach(frozen);
  return Object.freeze(value);
}

describe('however the cues arrive', () => {
  /** Few names, times and keys, so that many are equal, many clash and some are wrong. */
  const someCue = fc.record({
    id: fc.constantFrom('a', 'b', 'B', 'c', 'd', 'é'),
    feature: fc.constantFrom('areas', 'areas', 'areas', 'arrivals', 'sparkles'),
    element: fc.constant('area 1'),
    route: fc.constantFrom('route 1', null),
    stop: fc.constantFrom('stop 1', null),
    firstLightMs: fc.constantFrom(0, -0, 1000, 1000, NaN),
    order: fc.constantFrom([0, 1], [0, 1, 2], [0, 1, 10]),
    values: fc.constantFrom({ x: 1, y: [2] }, { y: [2], x: 1 }, { x: 1, y: [3] }),
  });
  /** Good cues that are always there, so that there is always an order to keep. */
  const always = ['p', 'q', 'r'].map((id, index) => cue(id, { order: [0, 10 - index] }));
  const arrivals = fc.array(someCue, { maxLength: 8 }).chain((some) => {
    const cues = [...always, ...some];
    const again = fc.array(fc.constantFrom(...cues), { maxLength: 6 });
    const shuffled = again.chain((more) => {
      const all = [...cues, ...more];
      return fc.shuffledSubarray(all, { minLength: all.length });
    });
    return fc.record({ cues: fc.constant(cues), shuffled });
  });

  it('answers the same, shuffled and repeated, and leaves what it is given as it was', () => {
    fc.assert(
      fc.property(arrivals, ({ cues, shuffled }) => {
        const before = structuredClone(shuffled);
        const answer = read(frozen(shuffled));
        expect(shuffled).toEqual(before);
        expect(answer).toEqual(read(cues));
        expect(keptIds(shuffled).filter((id) => 'pqr'.includes(id))).toEqual(['r', 'q', 'p']);
      }),
    );
  });
});
