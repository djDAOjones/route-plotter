// CORE-24 stage 2, part 2: the count of what shares a window (the item's C1 and W1 to W3). Every example is asked of
// the running tally and of the count made afresh, which must agree, and its numbers are written by hand.
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';
import { countAfresh, createTally, type Charge, type Fourth } from './count';

/** The window the contract settles, in the scene's own time (W1). */
const LENGTH_MS = 2400;

/** When a rise or a fall could be happening. */
type Times = readonly [fromMs: number, toMs: number];

/** A cue's one rise at a place; each is its own cue unless it says otherwise. */
function rise([fromMs, toMs]: Times, cue: string, { event = 'showing', place = 'here' } = {}): Charge {
  return { cue, event, place, rise: { fromMs, toMs }, fall: null };
}

/** Rises at one place, each of a cue of its own. */
const rises = (...times: readonly Times[]) => times.map((time, index) => rise(time, `cue ${String(index)}`));

/** The same charges played the other way, in a scene of this length: a rise is a fall, its two ends changed over. */
function turned(charges: readonly Charge[], sceneMs: number): Charge[] {
  const about = (span: Charge['rise']) => span && { fromMs: sceneMs - span.toMs, toMs: sceneMs - span.fromMs };
  return charges.map((charge) => ({ ...charge, rise: about(charge.fall), fall: about(charge.rise) }));
}

/** The fourth to share a window, if there is one: as the count afresh says, and the tally, given all or one by one. */
function fourth(charges: readonly Charge[], lengthMs = LENGTH_MS): Fourth | null {
  const afresh = countAfresh(charges, lengthMs);
  expect(createTally(lengthMs).admit(charges), 'the tally, given all at once').toEqual(afresh);
  const tally = createTally(lengthMs);
  expect(charges.some((charge) => tally.admit([charge]) !== null), 'the tally, one by one').toBe(afresh !== null);
  return afresh;
}

/** Whether four share a window, which must be the same played either way. */
function tooMany(charges: readonly Charge[], lengthMs = LENGTH_MS): boolean {
  const found = fourth(charges, lengthMs) !== null;
  expect(fourth(turned(charges, 70_000), lengthMs) !== null, 'turned about').toBe(found);
  return found;
}

/** Every order of a list. */
function orders<T>(items: readonly T[]): T[][] {
  if (items.length < 2) return [[...items]];
  return items.flatMap((item, index) =>
    orders([...items.slice(0, index), ...items.slice(index + 1)]).map((rest) => [item, ...rest]));
}

describe('four that share a window', () => {
  it('are too many where the last begins 2,400 ms after the first finishes, and not a microsecond later', () => {
    expect(tooMany(rises([0, 100], [500, 600], [1000, 1100], [2500, 2600]))).toBe(true);
    expect(tooMany(rises([0, 100], [500, 600], [1000, 1100], [2500.001, 2600]))).toBe(false);
  });

  it('are too many as falls where they are as rises, by one count', () => {
    const falls = (lastMs: number): Charge[] =>
      rises([0, 100], [500, 600], [1000, 1100], [lastMs, 2600]).map((charge) =>
        ({ ...charge, rise: null, fall: charge.rise }));
    expect(tooMany(falls(2500))).toBe(true);
    expect(tooMany(falls(2500.001))).toBe(false);
  });

  it('are measured from the first to finish, which need not be the first to begin', () => {
    expect(tooMany(rises([0, 500], [830, 840], [1660, 1670], [2500, 2510]))).toBe(true);
    // The one at 50 is over at 60, and 2,500 is 2,440 after that.
    expect(tooMany(rises([0, 500], [50, 60], [1660, 1670], [2500, 2510]))).toBe(false);
  });

  it('are any four, not neighbours by their starts alone, in whatever order they come', () => {
    const long: Times = [0, 3300];
    const others: readonly Times[] = [[100, 110], [3000, 3010], [3100, 3110], [3200, 3210]];
    const five = orders(rises(long, ...others));
    expect(five).toHaveLength(120);
    for (const order of five) expect(tooMany(order)).toBe(true);
    for (const order of orders(rises(...others))) expect(tooMany(order)).toBe(false);
  });

  it('are too many where they nest, the last beginning long before the first to finish', () => {
    // The last begins at 300 and the first to finish does so at 9,700: 9,400 before, not after.
    for (const order of orders(rises([0, 10_000], [100, 9900], [200, 9800], [300, 9700]))) {
      expect(tooMany(order)).toBe(true);
    }
  });

  it('are counted in the window given, whatever its length', () => {
    const four = rises([0, 0], [300, 300], [600, 600], [1000.001, 1000.001]);
    expect(tooMany(four)).toBe(true);
    expect(tooMany(four, 1000)).toBe(false);
    expect(tooMany(four, 1000.001)).toBe(true);
  });

  it('are named by the fourth: where it is, and when it begins', () => {
    const there = [[4000, 4010], [4100, 4110], [4200, 4210], [4300, 4310]] as const;
    const two = [
      ...there.map((time, index) => rise(time, `late ${String(index)}`, { place: 'there' })),
      ...rises([0, 10], [100, 110], [200, 210], [300, 310], [400, 410]),
    ];
    expect(fourth(two)).toEqual({ place: 'here', atMs: 300 });
    expect(fourth([...two].reverse())).toEqual({ place: 'here', atMs: 300 });
    expect(fourth(two.slice(0, 4))).toEqual({ place: 'there', atMs: 4300 });
  });

  it('are named by the first place by name where two fourths begin at once, whichever came first', () => {
    const times: readonly Times[] = [[0, 10], [100, 110], [200, 210], [300, 310]];
    const at = (place: string) => times.map((time, index) => rise(time, `${place} ${String(index)}`, { place }));
    const falling = at('a').map((charge): Charge => ({ ...charge, rise: null, fall: charge.rise }));
    for (const first of [at('a'), falling]) {
      expect(fourth([...at('z'), ...first])).toEqual({ place: 'a', atMs: 300 });
      expect(fourth([...first, ...at('z')])).toEqual({ place: 'a', atMs: 300 });
    }
  });
});

describe('the time between two moments', () => {
  it('is 2,400 ms from 128.0245 to 2,528.0245, though each alone would round another way', () => {
    expect(tooMany(rises([128.0245, 128.0245], [800, 810], [1600, 1610], [2528.0245, 2530]))).toBe(true);
  });

  it('leaves out what is over just before a window starts, before anything is rounded', () => {
    // From 0.0004 to 2,400.0008 rounds to 2,400, but the first is over by then, and from it the last is too late.
    expect(tooMany(rises([0, 0], [0.0004, 0.0004], [800, 800], [2400.0008, 2400.0008]))).toBe(false);
  });

  it('is the same played either way, where the subtraction alone falls on either side of half a microsecond', () => {
    // 70,000 less 67,599.9995 is 2,400.0004999999946 to the machine, and 2,400.0005 less 0 is not.
    const points = rises([0, 0], [800, 800], [1600, 1600], [2400.0005, 2400.0005]);
    expect(fourth(points)).toBeNull();
    expect(fourth(turned(points, 70_000))).toBeNull();
  });

  it('is the same played either way just short of that half, which the nanosecond would round up to', () => {
    const points = rises([100, 100], [900, 900], [1700, 1700], [2500.0004995, 2500.0004995]);
    expect(fourth(points)).not.toBeNull();
    expect(fourth(turned(points, 60_000))).not.toBeNull();
  });

  /** A day, the longest time a scene's settings take (`LIMITS.timeMs`), where a number is at its coarsest. */
  const DAY_MS = 86_400_000;
  /** From 0 to 1, evenly, with as many decimals as a number holds. */
  const share = fc.maxSafeNat().map((most) => most / Number.MAX_SAFE_INTEGER);
  /** Four instants, the last of them this long after the first. */
  const four = (firstMs: number, lastMs: number) =>
    rises([firstMs, firstMs], [firstMs + 800, firstMs + 800], [firstMs + 1600, firstMs + 1600], [lastMs, lastMs]);

  it('is the same played either way for times of seven decimals, in a scene of up to a day', () => {
    const TENTHS_OF_NS = 1e7;
    let crowded = 0;
    let clear = 0;
    fc.assert(
      fc.property(
        fc.integer({ min: 10_000, max: DAY_MS }),
        share,
        fc.integer({ min: 0, max: TENTHS_OF_NS - 1 }),
        // Either side of half a microsecond past the window, where the answer turns.
        fc.integer({ min: -8, max: 8 }),
        (sceneMs, along, decimals, late) => {
          const first = Math.floor(along * (sceneMs - 2402)) * TENTHS_OF_NS + decimals;
          const last = first + 2400.0005 * TENTHS_OF_NS + late;
          const points = four(first / TENTHS_OF_NS, last / TENTHS_OF_NS);
          const found = countAfresh(points, LENGTH_MS) !== null;
          if (found) crowded += 1;
          else clear += 1;
          expect(found).toBe(late < 0);
          expect(countAfresh(turned(points, sceneMs), LENGTH_MS) !== null).toBe(found);
        },
      ),
      { numRuns: 5000, seed: 24 },
    );
    expect(Math.min(crowded, clear)).toBeGreaterThan(1000);
  });

  it('is over the window played the other way too, for any four let through, whatever their times', () => {
    let passed = 0;
    // Close on either side of the window's own end, and as far past it as the answer could turn.
    const late = fc.oneof(share.map((part) => (part - 0.5) * 6e-8), share.map((part) => part * 0.001));
    fc.assert(
      fc.property(
        share.map((part) => 10_000 + part * (DAY_MS - 10_000)),
        share,
        late,
        (sceneMs, along, lateMs) => {
          const firstMs = along * (sceneMs - 2402);
          const lastMs = firstMs + LENGTH_MS + lateMs;
          const points = four(firstMs, lastMs);
          const back = turned(points, sceneMs);
          const backMs = (sceneMs - firstMs) - (sceneMs - lastMs);
          if (countAfresh(points, LENGTH_MS) === null) {
            passed += 1;
            expect(backMs).toBeGreaterThan(LENGTH_MS);
          }
          if (countAfresh(back, LENGTH_MS) === null) expect(lastMs - firstMs).toBeGreaterThan(LENGTH_MS);
        },
      ),
      { numRuns: 5000, seed: 24 },
    );
    expect(passed).toBeGreaterThan(1000);
  });

  /** The time between two moments to the last digit: all the numbers used here are whole ones over 2 ** 100. */
  const exactly = (fromMs: number, toMs: number) => BigInt(toMs * 2 ** 100) - BigInt(fromMs * 2 ** 100);
  const WINDOW = exactly(0, LENGTH_MS);

  it('is over the window, to the last digit, for any four let through in a scene of a day and in longer ones', () => {
    let passed = 0;
    const scenes = fc.constantFrom(DAY_MS, 1e10, 1e13, Number.MAX_SAFE_INTEGER);
    fc.assert(
      fc.property(scenes, share, share, (sceneMs, along, past) => {
        const firstMs = along * (sceneMs - 2410);
        // As near the window's end as the numbers this far into a scene can come, and up to four steps past it.
        const step = Math.max(Number.EPSILON * firstMs, 0.0005);
        const lastMs = firstMs + LENGTH_MS + (past * 5 - 1) * step;
        if (countAfresh(four(firstMs, lastMs), LENGTH_MS) !== null) return;
        passed += 1;
        // Played backwards the clock counts down through the same two moments, so this is the time between them still.
        expect(exactly(firstMs, lastMs) > WINDOW).toBe(true);
      }),
      { numRuns: 5000, seed: 24 },
    );
    expect(passed).toBeGreaterThan(1000);
  });

  it('is not to be had from a very long scene turned about, whose moments are then other moments', () => {
    const points = four(0, 2400.0006);
    expect(countAfresh(points, LENGTH_MS)).toBeNull();
    expect(exactly(0, 2400.0006) > WINDOW).toBe(true);
    // Taken from the far end of 10,000,000,000,000 ms, where numbers stand 0.002 apart, the last comes out 0.0006 off.
    const [, , , last] = turned(points, 1e13);
    expect(1e13 - (last?.fall?.fromMs ?? 0)).toBe(2400);
    expect(countAfresh(turned(points, 1e13), LENGTH_MS)).not.toBeNull();
  });
});

describe('what counts as one', () => {
  const times: readonly Times[] = [[0, 10], [300, 310], [600, 610], [900, 910]];

  it('is an event known by its cue and its own name together', () => {
    // Four cues that each call theirs the same are four, and so are names that would run together into one.
    expect(tooMany(times.map((time, index) => rise(time, `cue ${String(index)}`, { event: 'ring' })))).toBe(true);
    expect(tooMany(times.map((time, index) => rise(time, 'cue', { event: `ring ${String(index)}` })))).toBe(true);
    const run = [['a', 'bcd'], ['ab', 'cd'], ['abc', 'd'], ['abcd', '']] as const;
    expect(tooMany(run.map(([cue, event]) => rise([0, 10], cue, { event })))).toBe(true);
  });

  const marks = ['/', ':', '.', ',', ' ', '-', '|', '\n', '\0'];
  it.each(marks)('is two where %j in a name would make one of them', (mark) => {
    const two = [rise([0, 10], `a${mark}b`, { event: 'c' }), rise([300, 310], 'a', { event: `b${mark}c` })];
    const four = [...two, ...rises([600, 610], [900, 910])];
    expect(plainly(four)).toEqual({ place: 'here', atMs: 900 });
    expect(fourth(four)).toEqual({ place: 'here', atMs: 900 });
  });

  it('is an event once, however often it is given', () => {
    const three = rises(...times.slice(0, 3));
    expect(tooMany([...three, ...three, ...three])).toBe(false);
    // The same event charged again for other times is still that event.
    expect(tooMany([...three, rise([900, 910], 'cue 0')])).toBe(false);
    expect(tooMany([...three, rise([900, 910], 'cue 3')])).toBe(true);
  });

  it('is at one place: three at each of two are not six', () => {
    // Each has cues of its own: the same three at both places would be three even if places were added together.
    const three = (place: string) =>
      times.slice(0, 3).map((time, index) => rise(time, `${place} ${String(index)}`, { place }));
    expect(tooMany([...three('here'), ...three('there')])).toBe(false);
  });

  it('is of one kind: three rises and three falls are not six, and a null is neither', () => {
    const three = rises(...times.slice(0, 3));
    const falling = three.map((charge): Charge =>
      ({ ...charge, cue: `${charge.cue} falling`, rise: null, fall: charge.rise }));
    expect(tooMany([...three, ...falling])).toBe(false);
    // A light still on at the end has no fall, so played backwards it has no beginning.
    const lasting = rise([900, 910], 'lasting');
    expect(fourth([...three, lasting])).toEqual({ place: 'here', atMs: 900 });
    expect(fourth([...three, { ...lasting, rise: null }])).toBeNull();
    expect(fourth(turned([...three, { ...lasting, rise: null }], 70_000))).toBeNull();
  });
});

describe('the running tally', () => {
  it('keeps nothing of a form that does not fit, and all of one that does', () => {
    const tally = createTally(LENGTH_MS);
    expect(tally.admit(rises([0, 10], [300, 310]))).toBeNull();
    const late = [[600, 610], [900, 910]] as const;
    const form = late.map((time, index) => rise(time, `late ${String(index)}`));
    const elsewhere = rise([600, 610], 'elsewhere', { place: 'there' });
    expect(tally.admit([elsewhere, ...form])).toEqual({ place: 'here', atMs: 900 });
    // What is given again is the same event, so this is the third here, and the next the fourth.
    expect(tally.admit([...form.slice(0, 1), rise([5000, 5010], 'far')])).toBeNull();
    expect(tally.admit([rise([700, 710], 'another')])).toEqual({ place: 'here', atMs: 700 });
  });

  it('has room for as many new events after a form that does not fit as before it, here and there', () => {
    const tally = createTally(LENGTH_MS);
    const there = { place: 'there' };
    expect(tally.admit(rises([0, 10], [300, 310]))).toBeNull();
    const refused = [rise([600, 610], 'x', there), rise([600, 610], 'y'), rise([900, 910], 'z')];
    expect(tally.admit(refused)).toEqual({ place: 'here', atMs: 900 });
    // Had any of it stayed, the third at its place would now be the fourth.
    expect(tally.admit([rise([1000, 1010], 'third here')])).toBeNull();
    for (const ms of [1000, 1100, 1200]) {
      expect(tally.admit([rise([ms, ms], `there ${String(ms)}`, there)]), `there at ${String(ms)}`).toBeNull();
    }
    expect(tally.admit([rise([1300, 1310], 'fourth here')])).toEqual({ place: 'here', atMs: 1300 });
    expect(tally.admit([rise([1300, 1310], 'fourth there', there)])).toEqual({ place: 'there', atMs: 1300 });
  });

  it('remembers that a long form, put in by one pass, has come within reach of what was kept before it', () => {
    const tally = createTally(LENGTH_MS);
    expect(tally.admit(rises([500, 500]))).toBeNull();
    // Nine, so more than are put in one by one. Only the first is near the rise at 500, and it comes before it.
    const far = Array.from({ length: 8 }, (_, index) => rise([3000 * (index + 1), 3000 * (index + 1)], `far ${index}`));
    expect(tally.admit([rise([100, 100], 'before'), ...far])).toBeNull();
    expect(tally.admit([rise([700, 700], 'third')])).toBeNull();
    expect(tally.admit([rise([800, 800], 'fourth')])).toEqual({ place: 'here', atMs: 800 });
  });

  it.each([
    ['given again and again', () => 1],
    ['that begins again a little later each time', (index: number) => 1 + index / 10_000],
  ])('walks past an event once, however many changes it has: one %s', (_, beginsAt) => {
    const tally = createTally(LENGTH_MS);
    const times = Array.from({ length: 1000 }, (_, index) => beginsAt(index));
    const many = times.map((ms) => rise([ms, ms], 'kept', { event: 'x' }));
    const kept = [...many, rise([2, 2], 'kept', { event: 'y' }), rise([3, 3], 'kept', { event: 'z' })];
    expect(tally.admit(kept)).toBeNull();
    // The times reckoned are counted, and not the time taken, which differs from one machine to another.
    const reckoned = vi.spyOn(Math, 'round');
    for (let form = 0; form < 100; form += 1) {
      expect(tally.admit([rise([0, 0], 'tried')])).toEqual({ place: 'here', atMs: 3 });
    }
    const reckonings = reckoned.mock.calls.length;
    reckoned.mockRestore();
    expect(reckonings).toBeLessThan(100 * 20);
  });

  it.each([1, 2, 8, 9, 30])('keeps its list in order where forms of %i come among what is kept', (size) => {
    // Each 3,000 ms from the next, so all are kept; the latest first, each form reaching from one end to the other.
    const slots = Array.from({ length: 60 }, (_, index) => rise([index * 3000, index * 3000], `slot ${String(index)}`));
    const forms = Math.ceil(slots.length / size);
    const tally = createTally(LENGTH_MS);
    for (let form = forms - 1; form >= 0; form -= 1) {
      expect(tally.admit(slots.filter((_, index) => index % forms === form))).toBeNull();
    }
    slots.forEach((_, index) => {
      const near = [1, 2, 3].map((ms) => rise([index * 3000 + ms, index * 3000 + ms], `near ${String(ms)}`));
      const expected = { place: 'here', atMs: index * 3000 + 3 };
      expect(countAfresh([...slots, ...near], LENGTH_MS)).toEqual(expected);
      expect(tally.admit(near)).toEqual(expected);
    });
  });
});

/** The answer by looking at every four there are, in whole microseconds: slow, and too plain to be wrong. */
function plainly(charges: readonly Charge[]): Fourth | null {
  const found: Fourth[] = [];
  for (const kind of ['rise', 'fall'] as const) {
    for (const place of ['here', 'there']) {
      const all = charges.flatMap((charge) => {
        const span = charge[kind];
        return span && charge.place === place ? [{ cue: charge.cue, event: charge.event, ...span }] : [];
      });
      const pick = (from: number, four: typeof all): void => {
        if (four.length === 4) {
          const lastMs = Math.max(...four.map(({ fromMs }) => fromMs));
          const firstMs = Math.min(...four.map(({ toMs }) => toMs));
          // The time elapsed is rounded, never each end.
          const apartUs = Math.round((lastMs - firstMs) * 1000);
          if (apartUs <= LENGTH_MS * 1000) found.push({ place, atMs: lastMs });
          return;
        }
        all.forEach((span, index) => {
          // The two names apart, never joined: joined, two events could pass for one.
          const taken = four.some(({ cue, event }) => cue === span.cue && event === span.event);
          if (index >= from && !taken) pick(index + 1, [...four, span]);
        });
      };
      pick(0, []);
    }
  }
  return found.sort((a, b) => a.atMs - b.atMs || (a.place < b.place ? -1 : 1))[0] ?? null;
}

describe('any charges at all', () => {
  it('are judged plainly by the time elapsed, as the count does, where each end alone would be rounded up', () => {
    const four = [128.0245, 900, 1600, 2528.0245].map((ms) => rise([ms, ms], `at ${String(ms)}`));
    expect(plainly(four)).toEqual({ place: 'here', atMs: 2528.0245 });
    expect(fourth(four)).toEqual(plainly(four));
  });

  /** Whole microseconds, given in milliseconds: often a step of 800 ms and up to two microseconds, to meet the edge. */
  const momentMs = fc
    .oneof(
      fc.integer({ min: 0, max: 9_000_000 }),
      fc.tuple(fc.integer({ min: 0, max: 10 }), fc.integer({ min: 0, max: 2 }))
        .map(([step, late]) => step * 800_000 + late),
    )
    .map((us) => us / 1000);
  const spanOf = fc
    .tuple(momentMs, fc.oneof(fc.constant(0), fc.integer({ min: 0, max: 60 }), fc.integer({ min: 1000, max: 7000 })))
    .map(([fromMs, lastsMs]) => ({ fromMs, toMs: Math.round((fromMs + lastsMs) * 1000) / 1000 }));
  const charge: fc.Arbitrary<Charge> = fc.record({
    cue: fc.constantFrom('a', 'b', 'c', 'd', 'e'),
    event: fc.constantFrom('one', 'two'),
    place: fc.constantFrom('here', 'here', 'there'),
    rise: fc.option(spanOf, { freq: 5 }),
    fall: fc.option(spanOf, { freq: 2 }),
  });

  it('are judged as a look at every four of them judges, in any order, with any repeated, played either way', () => {
    let crowded = 0;
    let clear = 0;
    fc.assert(
      fc.property(
        fc.array(charge, { minLength: 5, maxLength: 12 }).chain((charges) =>
          fc.tuple(fc.constant(charges), fc.shuffledSubarray([...charges, ...charges], { minLength: charges.length }))),
        ([charges, mixed]) => {
          const plain = plainly(charges);
          if (plain) crowded += 1;
          else clear += 1;
          expect(fourth(charges)).toEqual(plain);
          expect(fourth([...mixed, ...charges])).toEqual(plain);
          expect(fourth(turned(charges, 20_000)) !== null).toBe(plain !== null);
        },
      ),
      { numRuns: 1000, seed: 24 },
    );
    // Both answers come up often, so neither is proved by never being asked.
    expect(Math.min(crowded, clear)).toBeGreaterThan(200);
  });

  it('are kept or refused form by form as a look at every four of what is kept would have it', () => {
    const form = fc.array(charge, { minLength: 1, maxLength: 3 });
    let kept = 0;
    let refused = 0;
    fc.assert(
      fc.property(fc.array(form, { minLength: 5, maxLength: 12 }), (forms) => {
        const tally = createTally(LENGTH_MS);
        let held: Charge[] = [];
        for (const charges of forms) {
          const plain = plainly([...held, ...charges]);
          expect(tally.admit(charges)).toEqual(plain);
          if (plain) refused += 1;
          else {
            kept += 1;
            held = [...held, ...charges];
          }
        }
        expect(countAfresh(held, LENGTH_MS)).toBeNull();
      }),
      { numRuns: 500, seed: 24 },
    );
    expect(Math.min(kept, refused)).toBeGreaterThan(500);
  });
});
