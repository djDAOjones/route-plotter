// CORE-24 stage 2, part 4: the rule that limits flashing (CORE-24's contract, clauses C10, F1 to F3, F5 and F10), at
// the window the app counts in, with small makers written here. The makers the features have come with stage 3.
import fc from 'fast-check';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { countAfresh, type Charge } from './count';
import type { Cue } from './cue';
import { flashLimit, type Made, type Maker } from './flashLimit';
import { WINDOW_MS } from './window';

/** While `blind`, the running tally says yes to everything, so that only the last count can find a fourth. */
const tally = vi.hoisted(() => ({ blind: false }));
vi.mock('./count', async (original) => {
  const count = await original<typeof import('./count')>();
  return {
    ...count,
    createTally: (lengthMs: number) => (tally.blind ? { admit: () => null } : count.createTally(lengthMs)),
  };
});

const CEILING = 1_000_000;

type Span = { readonly fromMs: number; readonly toMs: number };
type Change = { readonly place: string; readonly rise: Span | null; readonly fall: Span | null };
type Form = { readonly pieces: number; readonly changes: readonly Change[]; readonly proved: boolean };

const rise = (fromMs: number, toMs = fromMs, place = 'here'): Change => ({ place, rise: { fromMs, toMs }, fall: null });
const fall = (fromMs: number, toMs = fromMs, place = 'here'): Change => ({ place, rise: null, fall: { fromMs, toMs } });
const form = (...changes: readonly Change[]): Form => ({ pieces: 0, changes, proved: true });
const unproved = (...changes: readonly Change[]): Form => ({ ...form(...changes), proved: false });
/** A form that takes this many units in all: its pieces, its changes and its end. */
const costing = (units: number, ...changes: readonly Change[]): Form =>
  ({ ...form(...changes), pieces: units - changes.length - 1 });

/** A cue of the feature `drawn`, whose values are its forms. */
const cue = (id: string, firstLightMs: number, ...forms: readonly Form[]): Cue => ({
  id, feature: 'drawn', element: `element of ${id}`, route: 'route', stop: null, firstLightMs, order: [0],
  values: { forms },
});
/** A cue that rises once, at a moment, and has no other form. */
const at = (id: string, ms: number): Cue => cue(id, ms, form(rise(ms)));

const isForms = (value: unknown): value is readonly Form[] => Array.isArray(value);
/** The forms in a cue's values. */
const formsOf = (values: Cue['values'] | undefined): readonly Form[] => {
  const forms: unknown = values?.['forms'];
  return isForms(forms) ? forms : [];
};

/** What the makers have given since the test began. */
const given: { things: number; joins: object[] } = { things: 0, joins: [] };
beforeEach(() => {
  given.things = 0;
  given.joins = [];
  tally.blind = false;
});

function* drawn(values: Cue['values']): Generator<Made, void, undefined> {
  const give = (made: Made): Made => {
    given.things += 1;
    return made;
  };
  for (const { pieces, changes, proved } of formsOf(values)) {
    for (let piece = 0; piece < pieces; piece += 1) yield give({ kind: 'piece' });
    for (const [index, change] of changes.entries()) yield give({ kind: 'charge', event: String(index), ...change });
    const joins = {};
    given.joins.push(joins);
    yield give({ kind: 'form', joins, proved });
  }
}

const limit = (cues: readonly Cue[], more: Readonly<Record<string, Maker>> = {}) =>
  flashLimit({ cues, makers: new Map([['drawn', drawn], ...Object.entries(more)]), windowMs: WINDOW_MS });
type Limited = ReturnType<typeof limit>;

const keptIn = ({ schedule }: Limited) => schedule.map(({ id, form: number }) => [id, number]);
const toldIn = ({ reports }: Limited) => reports.map(({ id, change, reason }) => [id, change, reason]);

describe('a cue beside those already kept', () => {
  it('keeps three rises in a window as authored, and reports nothing', () => {
    const limited = limit([at('a', 0), at('b', 600), at('c', 1200)]);
    expect(keptIn(limited)).toEqual([['a', 1], ['b', 1], ['c', 1]]);
    expect(limited.reports).toEqual([]);
  });

  it('leaves out a fourth within the window, and says what it was, where and when', () => {
    const limited = limit([cue('a', 0, form(rise(0, 100))), at('b', 600), at('c', 1200), at('d', 2500)]);
    expect(keptIn(limited)).toEqual([['a', 1], ['b', 1], ['c', 1]]);
    expect(limited.reports).toEqual([{
      id: 'd', feature: 'drawn', element: 'element of d', route: 'route', stop: null,
      change: 'left-out', reason: 'fourth', fourth: { place: 'here', atMs: 2500 },
    }]);
  });

  it('keeps a fourth that begins just past the window', () => {
    const limited = limit([cue('a', 0, form(rise(0, 100))), at('b', 600), at('c', 1200), at('d', 2500.001)]);
    expect(keptIn(limited)).toHaveLength(4);
    expect(limited.reports).toEqual([]);
  });

  it('counts endings too, apart from beginnings', () => {
    const ends = (id: string, ms: number) => cue(id, ms, form(fall(ms)));
    const limited = limit([at('a', 0), ends('b', 1), ends('c', 2), ends('d', 3), at('e', 4), at('f', 5), ends('g', 6)]);
    expect(toldIn(limited)).toEqual([['g', 'left-out', 'fourth']]);
  });

  it('counts a later cue without the one left out', () => {
    const limited = limit([at('a', 0), at('b', 600), at('c', 1200), at('d', 1800), at('e', 2401)]);
    expect(keptIn(limited)).toEqual([['a', 1], ['b', 1], ['c', 1], ['e', 1]]);
    expect(toldIn(limited)).toEqual([['d', 'left-out', 'fourth']]);
  });

  it('takes cues by first light, never as they arrive', () => {
    expect(toldIn(limit([at('d', 3), at('c', 2), at('b', 1), at('a', 0)]))).toEqual([['d', 'left-out', 'fourth']]);
  });

  it('takes cues that first light together by their stored key, and not by name', () => {
    // By name the one left out would be d.
    const keyed = ['d', 'c', 'b', 'a'].map((id, index) => ({ ...at(id, 0), order: [index] }));
    for (const cues of [keyed, [...keyed].reverse()]) {
      const limited = limit(cues);
      expect(keptIn(limited)).toEqual([['d', 1], ['c', 1], ['b', 1]]);
      expect(toldIn(limited)).toEqual([['a', 'left-out', 'fourth']]);
    }
  });

  it('keeps neither of two different cues given under one name, whichever came last', () => {
    const [early, late, other] = [at('twin', 0), at('twin', 5000), at('other', 1)];
    for (const cues of [[early, other, late], [late, other, early]]) {
      const limited = limit(cues);
      expect(keptIn(limited)).toEqual([['other', 1]]);
      expect(toldIn(limited)).toEqual([['twin', 'left-out', 'name-conflict']]);
    }
  });
});

describe('the forms of a cue', () => {
  const three = [at('a', 0), at('b', 600), at('c', 1200)];

  it('keeps the first that passes, asks for no more, and hands back its very joins', () => {
    const limited = limit([...three, cue('d', 1800, form(rise(1800)), form(rise(3000)), form(rise(4000)))]);
    expect(keptIn(limited).at(-1)).toEqual(['d', 2]);
    expect(given.joins).toHaveLength(5);
    expect(limited.schedule.at(-1)?.joins).toBe(given.joins[4]);
    expect(limited.reports).toMatchObject([
      { id: 'd', change: 'softened', reason: 'fourth', fourth: { place: 'here', atMs: 1800 } },
    ]);
  });

  it('leaves out a cue that passes only unproved', () => {
    const limited = limit([cue('a', 0, unproved(rise(0)))]);
    expect(limited.schedule).toEqual([]);
    expect(limited.reports).toMatchObject([{ id: 'a', change: 'left-out', reason: 'unproved', fourth: null }]);
  });

  it('passes over a form not proved for the next, without its charges', () => {
    const limited = limit([cue('a', 0, unproved(rise(0), rise(1), rise(2)), form(rise(3))), at('b', 4), at('c', 5)]);
    expect(keptIn(limited)).toEqual([['a', 2], ['b', 1], ['c', 1]]);
    expect(toldIn(limited)).toEqual([['a', 'softened', 'unproved']]);
  });

  it('tells of a cue softened to its third form as of one softened to its second', () => {
    const limited = limit([cue('a', 0, unproved(rise(0)), unproved(rise(1)), form(rise(2)))]);
    expect(keptIn(limited)).toEqual([['a', 3]]);
    expect(toldIn(limited)).toEqual([['a', 'softened', 'unproved']]);
  });

  it('leaves out whole a cue that fails in every form, and tells of it as authored', () => {
    const over = (ms: number) => form(rise(ms), rise(ms + 1), rise(ms + 2), rise(ms + 3));
    const limited = limit([cue('a', 0, over(0), over(100), unproved()), at('b', 200), at('c', 201), at('d', 202)]);
    expect(keptIn(limited)).toEqual([['b', 1], ['c', 1], ['d', 1]]);
    expect(limited.reports).toMatchObject([
      { id: 'a', change: 'left-out', reason: 'fourth', fourth: { place: 'here', atMs: 3 } },
    ]);
  });

  it('refuses a form safe at one place and a fourth at another, at both', () => {
    const limited = limit([
      ...three,
      cue('d', 1800, form(rise(1800, 1800, 'there'), rise(1800))),
      ...['e', 'f', 'g'].map((id) => cue(id, 1900, form(rise(1900, 1900, 'there')))),
    ]);
    expect(keptIn(limited).map(([id]) => id)).toEqual(['a', 'b', 'c', 'e', 'f', 'g']);
    expect(limited.reports).toMatchObject([{ id: 'd', fourth: { place: 'here', atMs: 1800 } }]);
  });

  it('keeps a charge as it was given, whatever its maker does to it later', () => {
    function* oneObject(): Generator<Made, void, undefined> {
      const span = { fromMs: 0, toMs: 0 };
      const charge = { kind: 'charge' as const, event: '', place: 'here', rise: span, fall: null };
      for (const ms of [0, 1, 2, 3]) {
        span.fromMs = span.toMs = ms;
        charge.event = String(ms);
        yield charge;
      }
      span.fromMs = span.toMs = 9000;
      charge.event = 'one and the same';
      yield { kind: 'form', joins: null, proved: true };
    }
    const limited = limit([{ ...at('a', 0), feature: 'odd' }], { odd: oneObject });
    expect(limited.reports).toMatchObject([{ id: 'a', reason: 'fourth', fourth: { place: 'here', atMs: 3 } }]);
  });
});

describe('an event', () => {
  it('is known by the name its maker gives it, so one charged twice in a form is one', () => {
    function* named(): Generator<Made, void, undefined> {
      for (const [ms, event] of ['x', 'y', 'z', 'x'].entries()) yield { kind: 'charge', event, ...rise(ms) };
      yield { kind: 'form', joins: null, proved: true };
    }
    const limited = limit([{ ...at('a', 0), feature: 'named' }], { named });
    expect(keptIn(limited)).toEqual([['a', 1]]);
    expect(limited.reports).toEqual([]);
  });
});

describe('a wrong thing a maker gives', () => {
  const charge = (span: Span): Made => ({ kind: 'charge', event: '', place: 'here', rise: null, fall: span });
  /** A thing with one detail no type would let a maker give. */
  const broken = (made: Made, detail: string, value: unknown): Made => {
    Reflect.set(made, detail, value);
    return made;
  };
  const fine: Span = { fromMs: 0, toMs: 1 };
  const end: Made = { kind: 'form', joins: null, proved: true };
  const giving = (...things: readonly Made[]): Maker => function* () {
    yield* things;
  };
  const joinless = { ...end };
  Reflect.deleteProperty(joinless, 'joins');
  const cases: readonly (readonly [string, string, Maker])[] = [
    ['a start that is not a number', 'not-finite', giving(charge({ fromMs: NaN, toMs: 1 }), end)],
    ['an end that never comes', 'not-finite', giving(charge({ fromMs: 0, toMs: Infinity }), end)],
    ['a span that ends before it starts', 'ends-before-start', giving(charge({ fromMs: 2, toMs: 1 }), end)],
    ['a fall before the scene starts', 'before-scene', giving(charge({ fromMs: -3000, toMs: 1 }), end)],
    ['a rise before the scene starts', 'before-scene',
      giving({ kind: 'charge', event: '', ...rise(-3000) }, end)],
    ['a rise that ends before the scene starts', 'before-scene',
      giving({ kind: 'charge', event: '', ...rise(0, -1) }, end)],
    ['a fall that ends before the scene starts', 'before-scene', giving(charge({ fromMs: 0, toMs: -1 }), end)],
    ['a span undefined, which is not "none"', 'maker-failed', giving(broken(charge(fine), 'fall', undefined), end)],
    ['a thing of no known kind', 'maker-failed', giving(broken(charge(fine), 'kind', 'other'), end)],
    ['nothing at all', 'no-form', giving()],
    ['charges, and no end of a form', 'no-form', giving(charge(fine))],
    ['a throw part way', 'maker-failed', function* () {
      yield charge(fine);
      throw new Error('planted');
    }],
    ['a throw at once', 'maker-failed', () => {
      throw new Error('planted');
    }],
    ['no generator', 'maker-failed', new Proxy(drawn, { apply: () => undefined })],
    ['an event whose name is no text', 'maker-failed', giving(broken(charge(fine), 'event', 7), end)],
    ['an event named by an object', 'maker-failed', giving(broken(charge(fine), 'event', Object('a')), end)],
    ['a place named by an object', 'maker-failed', giving(broken(charge(fine), 'place', Object('here')), end)],
    ['a place that is a symbol', 'maker-failed', giving(broken(charge(fine), 'place', Symbol('here')), end)],
    ['a proof that is a word', 'maker-failed', giving(charge(fine), broken({ ...end }, 'proved', 'false'))],
    ['a proof that is an object', 'maker-failed', giving(charge(fine), broken({ ...end }, 'proved', Object(false)))],
    ['a form with no joins', 'maker-failed', giving(charge(fine), joinless)],
    ['joins undefined, which is not "none"', 'maker-failed',
      giving(charge(fine), broken({ ...end }, 'joins', undefined))],
  ];

  it.each(cases)('%s: that cue alone goes', (_, reason, odd) => {
    const ends = (id: string) => cue(id, 2, form(fall(1)));
    const limited = limit([at('a', 0), { ...at('odd', 1), feature: 'odd' }, ends('x'), ends('y'), ends('z')], { odd });
    expect(keptIn(limited).map(([id]) => id)).toEqual(['a', 'x', 'y', 'z']);
    expect(limited.reports).toMatchObject([{ id: 'odd', change: 'left-out', reason, fourth: null }]);
  });

  it.each<[string, Maker]>([
    ['a time that is not a number', giving(charge({ fromMs: NaN, toMs: 1 }), end)],
    ['a span that ends before it starts', giving(charge({ fromMs: 2, toMs: 1 }), end)],
    ['a span undefined', giving(broken(charge(fine), 'fall', undefined), end)],
    ['a thing of no known kind', giving(broken(charge(fine), 'kind', 'other'), end)],
  ])('spends one of the ceiling all the same: %s', (_, odd) => {
    const after = (units: number) => limit(
      [cue('a', 0, costing(units)), { ...at('odd', 1), feature: 'odd' }, at('b', 2)], { odd },
    );
    // The good cue takes two, and has one: what is wrong gives nothing back.
    const short = after(CEILING - 2);
    expect(keptIn(short)).toEqual([['a', 1]]);
    expect(short.reports).toMatchObject([{ id: 'odd' }, { id: 'b', change: 'left-out', reason: 'ceiling' }]);
    expect(keptIn(after(CEILING - 3)), 'with one unit more').toEqual([['a', 1], ['b', 1]]);
  });

  it('is not a form whose joins are null: it has nothing to join, and says so', () => {
    const limited = limit([{ ...at('odd', 0), feature: 'odd' }], { odd: giving(charge(fine), end) });
    expect(limited).toEqual({ schedule: [{ id: 'odd', form: 1, joins: null }], reports: [] });
  });

  it('is told of before why the first form failed, which a later form might have put right', () => {
    const odd: Maker = function* () {
      yield* [charge(fine), { ...end, proved: false }];
      throw new Error('planted');
    };
    const limited = limit([{ ...at('odd', 0), feature: 'odd' }], { odd });
    expect(toldIn(limited)).toEqual([['odd', 'left-out', 'maker-failed']]);
  });

  it('tells of the cues that were wrong before any maker was asked', () => {
    const limited = limit([at('a', 0), { ...at('b', 1), feature: 'unknown' }]);
    expect(keptIn(limited)).toEqual([['a', 1]]);
    expect(limited.reports).toMatchObject([{ id: 'b', change: 'left-out', reason: 'no-maker', fourth: null }]);
  });

  it('takes no four charges for good because each names its one place by an object of its own', () => {
    const four = [0, 1, 2, 3].map((ms): Made =>
      broken({ kind: 'charge', event: String(ms), ...rise(ms) }, 'place', Object('here')));
    const limited = limit([{ ...at('odd', 0), feature: 'odd' }], { odd: giving(...four, end) });
    expect(toldIn(limited)).toEqual([['odd', 'left-out', 'maker-failed']]);
  });

  /** The rule, given what its types would refuse. */
  const limitAny = (scene: unknown): Limited => {
    const asked = { scene: { cues: two, makers, windowMs: WINDOW_MS } };
    Reflect.set(asked, 'scene', scene);
    return flashLimit(asked.scene);
  };
  const makers = new Map([['drawn', drawn]]);
  const two = [at('a', 0), at('b', 1)];
  const notToBeRead = () => {
    throw new Error('not to be read');
  };

  const noWindows = [1n, Symbol('2400'), '2400', {}, null, NaN, Infinity];
  it.each(noWindows)('counts nothing in a window given as %o', (windowMs) => {
    const limited = limitAny({ cues: two, makers, windowMs });
    expect(limited.schedule).toEqual([]);
    expect(toldIn(limited)).toEqual([['a', 'left-out', 'wrong-span'], ['b', 'left-out', 'wrong-span']]);
    expect(given.things).toBe(0);
  });

  it('reports each cue alone where the makers cannot be read, or its own cannot', () => {
    for (const unreadable of [new Proxy(makers, {}), null, undefined, {}, new Proxy(makers, { get: notToBeRead })]) {
      const limited = limitAny({ cues: two, makers: unreadable, windowMs: WINDOW_MS });
      expect(limited.schedule).toEqual([]);
      expect(toldIn(limited)).toEqual([['a', 'left-out', 'no-maker'], ['b', 'left-out', 'no-maker']]);
    }
    const some = { get: (feature: string) => (feature === 'drawn' ? drawn : notToBeRead()) };
    const cues = [two[0], { ...at('odd', 1), feature: 'odd' }];
    const limited = limitAny({ cues, makers: some, windowMs: WINDOW_MS });
    expect(keptIn(limited)).toEqual([['a', 1]]);
    expect(toldIn(limited)).toEqual([['odd', 'left-out', 'no-maker']]);
  });

  it('looks up each maker once, so none that a maker then takes away is missed', () => {
    const cues = [{ ...at('odd', 0), feature: 'odd' }, at('a', 1)];
    for (const given of [cues, [...cues].reverse()]) {
      const some = new Map<string, Maker>(makers);
      some.set('odd', () => {
        some.delete('drawn');
        throw new Error('planted');
      });
      const limited = limitAny({ cues: given, makers: some, windowMs: WINDOW_MS });
      expect(keptIn(limited)).toEqual([['a', 1]]);
      expect(toldIn(limited)).toEqual([['odd', 'left-out', 'maker-failed']]);
    }
  });

  it('looks up each maker once for all its cues, so they fare alike in whatever order they come', () => {
    for (const given of [two, [...two].reverse()]) {
      let asked = 0;
      const once = { get: () => (asked++ === 0 ? drawn : notToBeRead()) };
      const limited = limitAny({ cues: given, makers: once, windowMs: WINDOW_MS });
      expect(keptIn(limited)).toEqual([['a', 1], ['b', 1]]);
      expect(limited.reports).toEqual([]);
      const late = { get: () => (asked++ === 1 ? notToBeRead() : drawn) };
      const none = limitAny({ cues: given, makers: late, windowMs: WINDOW_MS });
      expect(toldIn(none)).toEqual([['a', 'left-out', 'no-maker'], ['b', 'left-out', 'no-maker']]);
    }
  });

  it('looks up the makers in an order of its own, so two features fare alike in whatever order their cues come', () => {
    const cues = [at('a', 0), { ...at('b', 1), feature: 'other' }];
    for (const given of [cues, [...cues].reverse()]) {
      let asked = 0;
      const once = { get: () => (asked++ === 0 ? drawn : notToBeRead()) };
      const limited = limitAny({ cues: given, makers: once, windowMs: WINDOW_MS });
      expect(keptIn(limited)).toEqual([['a', 1]]);
      expect(toldIn(limited)).toEqual([['b', 'left-out', 'no-maker']]);
    }
  });

  it('has no maker for a feature where what stands for it cannot be called', () => {
    const limited = limitAny({
      cues: [...two, { ...at('odd', 2), feature: 'odd' }], makers: new Map<string, unknown>([...makers, ['odd', {}]]),
      windowMs: WINDOW_MS,
    });
    expect(keptIn(limited)).toEqual([['a', 1], ['b', 1]]);
    expect(toldIn(limited)).toEqual([['odd', 'left-out', 'no-maker']]);
  });

  it('throws nothing where the scene cannot be read: none, or any one thing of it', () => {
    const scene = { cues: two, makers, windowMs: WINDOW_MS };
    for (const none of [undefined, null, 7, {}]) expect(limitAny(none).schedule).toEqual([]);
    const reasons = {
      cues: ['wrong-detail'], makers: ['no-maker', 'no-maker'], windowMs: ['wrong-span', 'wrong-span'],
    };
    for (const [key, expected] of Object.entries(reasons)) {
      const limited = limitAny(Object.defineProperty({ ...scene }, key, { get: notToBeRead }));
      expect(limited.schedule, key).toEqual([]);
      expect(limited.reports.map(({ reason }) => reason), key).toEqual(expected);
    }
  });

  it('leaves out every cue where the window is wrong, and asks no maker', () => {
    const limited = flashLimit({ cues: [at('a', 0), at('b', 1)], makers: new Map([['drawn', drawn]]), windowMs: 0 });
    expect(limited.schedule).toEqual([]);
    expect(toldIn(limited)).toEqual([['a', 'left-out', 'wrong-span'], ['b', 'left-out', 'wrong-span']]);
    expect(given.things).toBe(0);
  });
});

describe('the most one call may be given', () => {
  it('is no part of the ceiling: past it one good cue, given again and again, is told of once, as too many', () => {
    const limited = limit(new Array<Cue>(1_000_001).fill(at('a', 0)));
    expect(limited.schedule).toEqual([]);
    expect(limited.reports).toEqual([{
      id: null, feature: null, element: null, route: null, stop: null,
      change: 'left-out', reason: 'too-many-given', fourth: null,
    }]);
    expect(given.things).toBe(0);
  });
});

describe('the ceiling', () => {
  it('keeps a cue finished with the last unit, and asks no maker again', () => {
    const limited = limit([cue('a', 0, costing(CEILING, rise(0))), at('b', 1), at('c', 2)]);
    expect(keptIn(limited)).toEqual([['a', 1]]);
    expect(toldIn(limited)).toEqual([['b', 'left-out', 'ceiling'], ['c', 'left-out', 'ceiling']]);
    expect(given.things).toBe(CEILING);
  });

  it('leaves out a cue one thing longer, and every later one', () => {
    const limited = limit([cue('a', 0, costing(CEILING + 1, rise(0))), at('b', 1), at('c', 2)]);
    expect(limited.schedule).toEqual([]);
    expect(toldIn(limited).map(([id, , reason]) => [id, reason])).toEqual(
      [['a', 'ceiling'], ['b', 'ceiling'], ['c', 'ceiling']],
    );
    expect(given.things).toBe(CEILING);
  });

  describe('a form that ends at the last unit, beside three rises', () => {
    const three = [at('a', 0), at('b', 600), at('c', 1200)];
    const spent = 3 * 2;
    const last = (units: number, ms: number, ...more: readonly Form[]) =>
      limit([...three, cue('d', 1800, costing(units, rise(ms)), ...more), at('e', 9000)]);

    it('is kept where it passes', () => {
      const limited = last(CEILING - spent, 2401);
      expect(given.things).toBe(CEILING);
      expect(keptIn(limited).at(-1)).toEqual(['d', 1]);
      expect(toldIn(limited)).toEqual([['e', 'left-out', 'ceiling']]);
    });

    it('is left out where it proves a fourth there, and a form that would pass is not asked for', () => {
      const limited = last(CEILING - spent, 1800, form(rise(4000)));
      expect(given.things).toBe(CEILING);
      expect(keptIn(limited).map(([id]) => id)).toEqual(['a', 'b', 'c']);
      expect(toldIn(limited)).toEqual([['d', 'left-out', 'ceiling'], ['e', 'left-out', 'ceiling']]);
      expect(limited.reports.map(({ fourth }) => fourth)).toEqual([null, null]);
    });

    it('is told of as the fourth it is with one unit to spare, since the maker can then say it has no more', () => {
      const limited = last(CEILING - spent - 1, 1800);
      expect(toldIn(limited)).toEqual([['d', 'left-out', 'fourth'], ['e', 'left-out', 'ceiling']]);
    });
  });

  it.each([[0, ['x', 'z']], [1, ['x']]])('spends what is made, failed forms too: with %i more', (more, ids) => {
    const over = [rise(0), rise(1), rise(2), rise(3)];
    const limited = limit([
      cue('w', 0, costing(200_000, ...over), { ...costing(100_000), proved: false }),
      cue('x', 1, costing(300_000)),
      cue('y', 2),
      cue('z', 3, costing(400_000 + more)),
    ]);
    expect(keptIn(limited).map(([id]) => id)).toEqual(ids);
    expect(given.things).toBe(CEILING);
  });

  it('does not give back what a maker spent before it threw, so a good cue after it can go too', () => {
    const spends: Maker = function* () {
      for (let piece = 0; piece < CEILING - 1; piece += 1) yield { kind: 'piece' };
      throw new Error('planted');
    };
    const limited = limit([{ ...at('a', 0), feature: 'spends' }, at('b', 1)], { spends });
    expect(toldIn(limited)).toEqual([['a', 'left-out', 'maker-failed'], ['b', 'left-out', 'ceiling']]);
  });

  it('makes a repeated cue once, however many charges it has', () => {
    const places = Array.from({ length: 150_000 }, (_, index) => rise(0, 0, String(index)));
    const long = cue('a', 0, { pieces: 449_999, changes: places, proved: true });
    const limited = limit([long, { ...long }, at('b', 1)]);
    expect(keptIn(limited)).toEqual([['a', 1], ['b', 1]]);
    expect(limited.reports).toEqual([]);
    expect(given.things).toBe(600_002);
  });
});

describe('any scene', () => {
  const TIMES = { min: 0, max: 15 };
  const change = fc.record({
    ms: fc.integer(TIMES), lasts: fc.integer({ min: 0, max: 2 }),
    place: fc.constantFrom('here', 'there'), up: fc.boolean(),
  }).map(({ ms, lasts, place, up }) => (up ? rise : fall)(ms * 400, (ms + lasts) * 400, place));
  const anyForm = fc.record({ pieces: fc.integer({ min: 0, max: 3 }), changes: fc.array(change, { maxLength: 4 }),
    proved: fc.boolean() });
  const scene = fc.array(fc.tuple(fc.integer(TIMES), fc.array(anyForm, { maxLength: 3 })), { maxLength: 12 })
    .map((cues) => cues.map(([ms, forms], index) => cue(`cue ${String(index)}`, ms * 400, ...forms)));
  /** A scene as it is, and again in another order with some of its cues given twice. */
  const mixed = (cues: readonly Cue[]) => fc.tuple(
    fc.constant(cues),
    fc.tuple(fc.shuffledSubarray([...cues], { minLength: cues.length }), fc.subarray([...cues]))
      .map(([all, twice]) => [...twice, ...all]),
  );
  /** The charges one form of a cue comes to, worked out here and not by the rule. */
  const chargesOf = (one: Cue | undefined, number: number): readonly Charge[] =>
    (formsOf(one?.values)[number - 1]?.changes ?? [])
      .map((each, index) => ({ cue: one?.id ?? '', event: String(index), ...each }));

  it('has one answer, in whatever order its cues come and however often', () => {
    fc.assert(fc.property(scene.chain(mixed), ([cues, again]) => {
      expect(limit(again)).toEqual(limit(cues));
    }));
  });

  it('has one answer at the ceiling too', () => {
    const long = fc.tuple(scene, fc.integer(TIMES), fc.integer({ min: 0, max: 40 })).map(([cues, ms, short]) =>
      [...cues, cue('long', ms * 400, costing(CEILING - short))]);
    fc.assert(fc.property(long.chain(mixed), ([cues, again]) => {
      expect(limit(again)).toEqual(limit(cues));
    }), { numRuns: 12 });
  });

  it('keeps of each cue, in order, the first proved form that passes the whole count with those before it', () => {
    fc.assert(fc.property(scene, (cues) => {
      const kept: Charge[] = [];
      const expected: [string, number][] = [];
      const inOrder = [...cues].sort((a, b) => a.firstLightMs - b.firstLightMs || (a.id < b.id ? -1 : 1));
      for (const one of inOrder) {
        const index = formsOf(one.values).findIndex(({ proved }, before) =>
          proved && countAfresh([...kept, ...chargesOf(one, before + 1)], WINDOW_MS) === null);
        if (index < 0) continue;
        kept.push(...chargesOf(one, index + 1));
        expected.push([one.id, index + 1]);
      }
      const limited = limit(cues);
      expect(keptIn(limited)).toEqual(expected);
      const scheduled = limited.schedule.flatMap(({ id, form: number }) =>
        chargesOf(cues.find((one) => one.id === id), number));
      expect(countAfresh(scheduled, WINDOW_MS)).toBeNull();
      const told = [...limited.reports.filter((report) => report.change === 'left-out'), ...limited.schedule];
      expect(told.map(({ id }) => id).sort()).toEqual(cues.map(({ id }) => id).sort());
    }));
  });

  it('leaves what it is given as it was, even by a maker that changes its values', () => {
    const freeze = <T>(value: T): T => {
      if (typeof value === 'object' && value !== null) Object.values(Object.freeze(value)).forEach(freeze);
      return value;
    };
    function* greedy(values: Cue['values']): Generator<Made, void, undefined> {
      // All made first, and the values spoiled before any is given: after a form that passes nothing more is asked for.
      const all = [...drawn(values)];
      for (const one of formsOf(values)) Reflect.set(one, 'changes', []);
      Reflect.set(values, 'forms', []);
      yield* all;
    }
    fc.assert(fc.property(scene, (cues) => {
      const before = structuredClone(cues);
      const limited = limit(freeze(structuredClone(cues)));
      // Not frozen here, or the maker's change would be stopped by that and not by the rule.
      const greedily = flashLimit({ cues, makers: new Map([['drawn', greedy]]), windowMs: WINDOW_MS });
      expect(greedily).toEqual(limited);
      expect(cues).toEqual(before);
    }));
  });
});

describe('the last count', () => {
  it('leaves out every cue where the tally let a fourth through, each told of with that reason', () => {
    tally.blind = true;
    const softened = cue('d', 3, unproved(rise(3)), form(rise(3)));
    const limited = limit([at('a', 0), at('b', 1), at('c', 2), softened, { ...at('e', 4), feature: 'unknown' }]);
    expect(limited.schedule).toEqual([]);
    // As they come: the one wrong in itself first, then the rest in the order they were taken.
    expect(toldIn(limited)).toEqual(['e', 'a', 'b', 'c', 'd'].map((id) => [id, 'left-out', 'last-count']));
    expect(limited.reports.map(({ fourth }) => fourth)).toEqual(Array(5).fill({ place: 'here', atMs: 3 }));
  });

  it('counts falls too, and every charge of a form', () => {
    tally.blind = true;
    const limited = limit([cue('a', 0, form(fall(0, 100), fall(500), fall(900))), cue('b', 2500, form(fall(2500)))]);
    expect(limited.schedule).toEqual([]);
    expect(toldIn(limited)).toEqual([['a', 'left-out', 'last-count'], ['b', 'left-out', 'last-count']]);
    expect(limited.reports.map(({ fourth }) => fourth)).toEqual(Array(2).fill({ place: 'here', atMs: 2500 }));
  });

  it('counts a fall whose charge has a rise as well', () => {
    tally.blind = true;
    const both = (id: string, riseMs: number, fromMs: number, toMs = fromMs) =>
      cue(id, riseMs, form({ place: 'here', rise: { fromMs: riseMs, toMs: riseMs }, fall: { fromMs, toMs } }));
    const limited = limit([
      both('a', 0, 10_000, 10_100), both('b', 3000, 10_500), both('c', 6000, 10_900), both('d', 9000, 12_500),
    ]);
    expect(toldIn(limited)).toEqual(['a', 'b', 'c', 'd'].map((id) => [id, 'left-out', 'last-count']));
    expect(limited.reports.map(({ fourth }) => fourth)).toEqual(Array(4).fill({ place: 'here', atMs: 12_500 }));
  });

  it('counts at every place, each rise to its end, in the window given', () => {
    tally.blind = true;
    const cues = [
      cue('a', 0, form(rise(0, 0, 'there'))), cue('b', 0, form(rise(0, 100))),
      at('c', 500), at('d', 900), at('e', 2600),
    ];
    const limited = flashLimit({ cues, makers: new Map([['drawn', drawn]]), windowMs: 2500 });
    expect(limited.schedule).toEqual([]);
    expect(limited.reports.map(({ reason }) => reason)).toEqual(Array(5).fill('last-count'));
    expect(limited.reports.map(({ fourth }) => fourth)).toEqual(Array(5).fill({ place: 'here', atMs: 2600 }));
  });

  it('is made where the ceiling is spent to the last unit too', () => {
    tally.blind = true;
    const three = [at('a', 0), at('b', 600), at('c', 1200)];
    const limited = limit([...three, cue('d', 1800, costing(CEILING - 3 * 2, rise(1800)))]);
    expect(given.things).toBe(CEILING);
    expect(limited.schedule).toEqual([]);
    expect(toldIn(limited)).toEqual(['a', 'b', 'c', 'd'].map((id) => [id, 'left-out', 'last-count']));
  });

  it('changes nothing where the tally was right', () => {
    tally.blind = true;
    expect(keptIn(limit([at('a', 0), at('b', 1), at('c', 2)]))).toHaveLength(3);
  });
});
