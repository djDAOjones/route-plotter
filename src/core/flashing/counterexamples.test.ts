// CORE-24, stage 1: the counterexamples that come before the rule. Each shows a count that looks reasonable passing a
// sequence that flashes four times in a second, then one adjustment, chosen by hand, that brings it to three.
//
// Nothing here is the rule. The counter is slow and plain so that it can be checked by eye, and it lives in this file,
// unexported, so that no other code can come to rely on it. The adjustments are examples, not a policy: how the product
// softens a sequence, and what it does with a fourth cue, are settled elsewhere.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

/** What one place shows at one painted frame: real milliseconds, and a strength from 0 (not lit) to 1. */
interface Sample {
  readonly atMs: number;
  readonly strength: number;
}

/** The samples of every place, by the place's name. */
type Trace = Readonly<Record<string, readonly Sample[]>>;

interface Events {
  readonly beginnings: readonly number[];
  readonly endings: readonly number[];
}

interface Count {
  readonly beginnings: number;
  readonly endings: number;
}

/** One crossing written by hand: the first frame that is stronger, and the first after it that is weaker. */
type Crossing = readonly [fromMs: number, toMs: number];

const SECOND_MS = 1000;

/**
 * A place's beginnings and endings. A beginning is the first frame of a rise, from nothing or from a dip; an ending is
 * the first frame of a fall, to nothing or to a dip. A level stretch is neither, so a rise in steps is one beginning.
 */
function eventsOf(samples: readonly Sample[]): Events {
  const painted = [...samples].sort((a, b) => a.atMs - b.atMs);
  // Whether a place already lit in its first frame has begun is an open question of the item, so no trace may ask it.
  if (painted[0]?.strength !== 0) throw new Error('a trace starts with a frame in which the place is not lit');
  const beginnings: number[] = [];
  const endings: number[] = [];
  let last = painted[0];
  let heading: 'up' | 'down' = 'down';
  for (const sample of painted) {
    if (sample.atMs === last.atMs && sample.strength !== last.strength) {
      throw new Error(`two strengths at ${String(sample.atMs)} ms`);
    }
    if (sample.strength > last.strength && heading === 'down') {
      beginnings.push(sample.atMs);
      heading = 'up';
    } else if (sample.strength < last.strength && heading === 'up') {
      endings.push(sample.atMs);
      heading = 'down';
    }
    last = sample;
  }
  return { beginnings, endings };
}

/** How many of the times lie in the window, both of its ends included. */
function within(times: readonly number[], fromMs: number, lengthMs: number): number {
  return times.filter((atMs) => atMs >= fromMs && atMs <= fromMs + lengthMs).length;
}

/** The most beginnings, and apart from them the most endings, at any one place in any window from a sample on. */
function worst(trace: Trace, lengthMs = SECOND_MS): Count {
  let beginnings = 0;
  let endings = 0;
  for (const samples of Object.values(trace)) {
    const events = eventsOf(samples);
    for (const { atMs } of samples) {
      beginnings = Math.max(beginnings, within(events.beginnings, atMs, lengthMs));
      endings = Math.max(endings, within(events.endings, atMs, lengthMs));
    }
  }
  return { beginnings, endings };
}

/** One element in one painted frame: its two sides and the camera's place in the scene's units, and its strength. */
interface Drawn {
  readonly atMs: number;
  readonly left: number;
  readonly right: number;
  readonly strength: number;
  readonly cameraX: number;
}

/** What a probe fixed on the screen shows: the camera's place is taken from the element's. */
function onScreen(probe: number, frames: readonly Drawn[]): readonly Sample[] {
  return frames.map(({ atMs, left, right, strength, cameraX }) => ({
    atMs,
    strength: left - cameraX <= probe && probe <= right - cameraX ? strength : 0,
  }));
}

/** The inadequate reading: a probe fixed in the scene, as if there were no camera. */
function inScene(probe: number, frames: readonly Drawn[]): readonly Sample[] {
  return onScreen(
    probe,
    frames.map((frame) => ({ ...frame, cameraX: 0 })),
  );
}

/** A frame every 20 ms, from 0 to 1,000: a closed second. */
const FRAMES = Array.from({ length: 51 }, (_, index) => index * 20);

/** Goes from one end to the other and back, 200 ms each way, twice; then stays where it began. */
function toAndFro(atMs: number, start: number, end: number): number {
  if (atMs >= 800) return start;
  const leg = Math.floor(atMs / 200);
  const share = (atMs % 200) / 200;
  return leg % 2 === 0 ? start + (end - start) * share : end + (start - end) * share;
}

/** Holds the trace to the crossings written by hand, its beginnings and its endings apart. */
function expectCrossings(samples: readonly Sample[], crossings: readonly Crossing[]): void {
  const events = eventsOf(samples);
  expect(events.beginnings).toEqual(crossings.map(([fromMs]) => fromMs));
  expect(events.endings).toEqual(crossings.map(([, toMs]) => toMs));
}

describe('one shape moving within one place', () => {
  // 16 wide and never faded, it goes from 20 to 80 and back, twice, and so covers a probe at 50 on each of four ways.
  const frames = FRAMES.map((atMs): Drawn => {
    const centre = toAndFro(atMs, 20, 80);
    return { atMs, left: centre - 8, right: centre + 8, strength: 1, cameraX: 0 };
  });

  it('is one element, so a count of elements says one, while a probe is crossed four times in a second', () => {
    const elementsLit = [frames].filter((element) => element.some(({ strength }) => strength > 0)).length;
    expect(elementsLit).toBe(1);

    const probe = onScreen(50, frames);
    expectCrossings(probe, [
      [80, 140],
      [280, 340],
      [480, 540],
      [680, 740],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
  });

  it('is three when, from its second crossing to its third, it stays spread over the ground it has covered', () => {
    const spread = frames.map((frame) =>
      frame.atMs >= 280 && frame.atMs < 540 ? { ...frame, left: 12, right: 88 } : frame,
    );
    const probe = onScreen(50, spread);
    expectCrossings(probe, [
      [80, 140],
      [280, 540],
      [680, 740],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 3, endings: 3 });
  });
});

describe('a dip that does not reach nothing', () => {
  const probe: readonly Sample[] = [
    { atMs: 0, strength: 0 },
    { atMs: 100, strength: 1 },
    { atMs: 200, strength: 0.4 },
    { atMs: 300, strength: 1 },
    { atMs: 400, strength: 0.4 },
    { atMs: 500, strength: 1 },
    { atMs: 600, strength: 0.4 },
    { atMs: 700, strength: 1 },
    { atMs: 800, strength: 0 },
  ];

  it('is one to a count of falls to nothing, while the place grows brighter four times in a second', () => {
    const fallsToNothing = probe.filter(
      ({ strength }, index) => strength === 0 && (probe[index - 1]?.strength ?? 0) > 0,
    );
    expect(fallsToNothing).toHaveLength(1);

    expectCrossings(probe, [
      [100, 200],
      [300, 400],
      [500, 600],
      [700, 800],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
  });

  it('is three when the middle dip is held at full strength', () => {
    const held = probe.map((sample) => (sample.atMs === 400 ? { ...sample, strength: 1 } : sample));
    expectCrossings(held, [
      [100, 200],
      [300, 600],
      [700, 800],
    ]);
    expect(worst({ probe: held })).toEqual({ beginnings: 3, endings: 3 });
  });
});

describe('a narrow edge carried across a probe by the camera', () => {
  // The edge never moves from 50 in the scene, and is lit from the second frame on. The camera goes from -30 to 30 and
  // back, twice, so on the screen the edge goes from 80 to 20 and back, right across a probe at 50 each time.
  const frames = FRAMES.map(
    (atMs): Drawn => ({
      atMs,
      left: 49,
      right: 51,
      strength: atMs === 0 ? 0 : 1,
      cameraX: toAndFro(atMs, -30, 30),
    }),
  );

  it("is one beginning and no ending in the scene's own coordinates, and four of each on the screen", () => {
    expect(worst({ probe: inScene(50, frames) })).toEqual({ beginnings: 1, endings: 0 });

    const probe = onScreen(50, frames);
    expectCrossings(probe, [
      [100, 120],
      [300, 320],
      [500, 520],
      [700, 720],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
  });

  it('is three when, from its second crossing to its third, it is widened by as far as the camera travels', () => {
    const widened = frames.map((frame) => (frame.atMs >= 300 && frame.atMs < 520 ? { ...frame, left: 19 } : frame));
    const probe = onScreen(50, widened);
    expectCrossings(probe, [
      [100, 120],
      [300, 520],
      [700, 720],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 3, endings: 3 });
  });
});

/** A place lit at full strength for each crossing and not lit between them, sampled only where it changes. */
function pulses(crossings: readonly Crossing[]): readonly Sample[] {
  return [
    { atMs: 0, strength: 0 },
    ...crossings.flatMap(([fromMs, toMs]) => [
      { atMs: fromMs, strength: 1 },
      { atMs: toMs, strength: 0 },
    ]),
  ];
}

describe('the edges of the count', () => {
  const three: readonly Crossing[] = [
    [600, 650],
    [900, 950],
    [1600, 1650],
  ];
  const four: readonly Crossing[] = [...three, [1300, 1350]];

  it('finds exactly three in a closed second, and a fourth put among them', () => {
    expect(worst({ probe: pulses(three) })).toEqual({ beginnings: 3, endings: 3 });
    expect(worst({ probe: pulses(four) })).toEqual({ beginnings: 4, endings: 4 });
  });

  it('counts an event on either end of the window, and not one a millisecond outside it', () => {
    const { beginnings, endings } = eventsOf(pulses(four));
    expect([599, 600, 601].map((fromMs) => within(beginnings, fromMs, SECOND_MS))).toEqual([3, 4, 3]);
    expect([649, 650, 651].map((fromMs) => within(endings, fromMs, SECOND_MS))).toEqual([3, 4, 3]);
  });

  it('counts beginnings and endings apart: either can reach four while the other stays at three', () => {
    const steady: readonly Crossing[] = [
      [100, 200],
      [400, 500],
      [700, 800],
    ];
    expect(worst({ probe: pulses([...steady, [1100, 1201]]) })).toEqual({ beginnings: 4, endings: 3 });
    expect(worst({ probe: pulses([...steady, [1101, 1200]]) })).toEqual({ beginnings: 3, endings: 4 });
  });

  it('takes a rise in steps as one beginning, and a fall in steps as one ending', () => {
    const strengths = [0, 0.3, 0.3, 1, 0.6, 0.6, 0];
    const events = eventsOf(strengths.map((strength, index) => ({ atMs: index * 100, strength })));
    expect(events).toEqual({ beginnings: [100], endings: [400] });
  });

  it('keeps places apart: three at one and three at another in the same second are three', () => {
    const later = three.map(([fromMs, toMs]): Crossing => [fromMs + 100, toMs + 100]);
    expect(worst({ here: pulses(three), there: pulses(later) })).toEqual({ beginnings: 3, endings: 3 });
  });

  it('gives the same answer when the samples are shuffled and repeated', () => {
    const inOrder = pulses(four);
    const twice = [...inOrder, ...inOrder];
    fc.assert(
      fc.property(fc.shuffledSubarray(twice, { minLength: twice.length }), (shuffled) => {
        expect(worst({ probe: shuffled })).toEqual({ beginnings: 4, endings: 4 });
      }),
    );
  });
});

describe('an adjustment that looks safe until the camera is counted', () => {
  // The narrow edge again, still at 50, now lit only for the three frames about each of the camera's four passages.
  const frames = FRAMES.map(
    (atMs): Drawn => ({
      atMs,
      left: 49,
      right: 51,
      strength: atMs < 800 && [80, 100, 120].includes(atMs % 200) ? 1 : 0,
      cameraX: toAndFro(atMs, -30, 30),
    }),
  );
  const held = frames.map((frame) => (frame.atMs >= 280 && frame.atMs < 540 ? { ...frame, strength: 1 } : frame));

  it('is three in the scene once its strength is held, and still four on the screen', () => {
    expect(worst({ probe: inScene(50, frames) })).toEqual({ beginnings: 4, endings: 4 });
    expectCrossings(inScene(50, held), [
      [80, 140],
      [280, 540],
      [680, 740],
    ]);
    expect(worst({ probe: inScene(50, held) })).toEqual({ beginnings: 3, endings: 3 });

    // The camera carries the edge off the probe and back while its strength is held, so the adjusted drawing has to be
    // counted again as it is seen.
    const probe = onScreen(50, held);
    expectCrossings(probe, [
      [100, 120],
      [300, 320],
      [500, 520],
      [700, 720],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
  });
});

describe('one painted second at double speed', () => {
  // Worked by hand from the preview's order of drawing, as the contract's position D5 records it: each paint shows the
  // tick before. The clock here is a list, not the transport, so these are arithmetic and not proof of what is
  // painted. NEITHER CASE ESTABLISHES THE FINAL WINDOW: each shows only that 2,200 ms of the scene is too short a one.
  const SPEED = 2;
  const PULSE_MS = 200;
  const TOO_SHORT_MS = 2200;

  const cases = [
    {
      name: 'rises 735 ms apart, a second that covers 2,220 ms of the scene',
      ticks: [-200, -100, 0, 100, 190, 280, 370, 460, 550, 640, 730, 820, 910, 1000],
      offsets: [5, 740, 1475, 2210],
      covers: 2220,
      beginnings: [0, 280, 640, 1000],
      endings: [100, 370, 730],
    },
    {
      name: 'rises 749 ms apart, a second that covers 2,300 ms of the scene',
      ticks: [-200, -100, 0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 1000],
      offsets: [5, 754, 1503, 2252],
      covers: 2300,
      beginnings: [0, 300, 700, 1000],
      endings: [100, 400, 800],
    },
  ];

  it.each(cases)('shows four: $name', ({ ticks, offsets, covers, beginnings, endings }) => {
    // The offsets are measured from the scene's time at the first tick, the last picture shown before the second.
    const sceneStart = -200 * SPEED;
    const rises = offsets.map((offset) => sceneStart + offset);
    const painted = ticks.slice(1).map((atMs, index) => ({ atMs, sceneMs: (ticks[index] ?? Number.NaN) * SPEED }));
    expect(painted[0]).toEqual({ atMs: -100, sceneMs: sceneStart });
    expect((painted.at(-1)?.sceneMs ?? Number.NaN) - sceneStart).toBe(covers);

    // A count of the scene's own time, over a window that looks long enough, finds three.
    expect(Math.max(...rises.map((rise) => within(rises, rise, TOO_SHORT_MS)))).toBe(3);

    const probe = painted.map(({ atMs, sceneMs }) => ({
      atMs,
      strength: rises.some((rise) => sceneMs >= rise && sceneMs < rise + PULSE_MS) ? 1 : 0,
    }));
    expect(eventsOf(probe)).toEqual({ beginnings, endings });
    expect(within(beginnings, 0, SECOND_MS)).toBe(4);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 3 });
  });
});
