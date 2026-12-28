// CORE-24, stage 1: the counterexamples that come before the rule. Each shows a count that looks reasonable passing a
// sequence that flashes four times in a second, then one adjustment, chosen by hand, that brings it to three.
//
// Nothing here is the rule. The counter is slow and plain so that it can be checked by eye, and it lives in this file,
// unexported, so that no other code can come to rely on it. The adjustments are examples, not a policy: how the product
// softens a sequence, and what it does with a fourth cue, are settled elsewhere.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

/** What one element shows at one place in one painted frame: real milliseconds, and strength from 0 (not lit) to 1. */
interface Sample {
  readonly atMs: number;
  readonly strength: number;
  /** Which element is seen; a trace that names none has one element only. */
  readonly element?: string;
  /** Its turn within the frame: a higher one is painted later, over those before it. */
  readonly order?: number;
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
 * One element's beginnings and endings, its samples given in time order. A beginning is the first frame of a rise,
 * from nothing or from a dip; an ending is the first frame of a fall, to nothing or to a dip. A level stretch is
 * neither, so a rise in steps is one beginning. An element already lit in its first frame begins there: the viewer saw
 * nothing before it.
 */
function eventsOfElement(painted: readonly Sample[]): Events {
  const beginnings: number[] = [];
  const endings: number[] = [];
  let last: Sample | undefined;
  let heading: 'up' | 'down' = 'down';
  for (const sample of painted) {
    if (sample.atMs === last?.atMs) {
      // The same sample again says nothing new; a different one cannot be put in order once the input is shuffled.
      if (sample.strength !== last.strength) throw new Error(`two strengths at ${String(sample.atMs)} ms`);
      if (sample.order !== last.order) throw new Error(`two turns at ${String(sample.atMs)} ms`);
    }
    const before = last?.strength ?? 0;
    if (sample.strength > before && heading === 'down') {
      beginnings.push(sample.atMs);
      heading = 'up';
    } else if (sample.strength < before && heading === 'up') {
      endings.push(sample.atMs);
      heading = 'down';
    }
    last = sample;
  }
  return { beginnings, endings };
}

/**
 * A place's beginnings and endings: those of every element seen there, each followed on its own. What the elements show
 * together is not enough, since one can rise while another falls. The order they are painted in changes no count: it is
 * read only to refuse a frame that gives two elements one turn.
 */
function eventsOf(samples: readonly Sample[]): Events {
  const elements = new Map<string | undefined, Sample[]>();
  const turns = new Map<string, string | undefined>();
  for (const sample of [...samples].sort((a, b) => a.atMs - b.atMs)) {
    const turn = `${String(sample.order ?? 0)} at ${String(sample.atMs)} ms`;
    if (turns.has(turn) && turns.get(turn) !== sample.element) throw new Error(`two elements in one turn, ${turn}`);
    turns.set(turn, sample.element);
    const painted = elements.get(sample.element) ?? [];
    painted.push(sample);
    elements.set(sample.element, painted);
  }
  const events = [...elements.values()].map(eventsOfElement);
  const inTime = (times: readonly number[]): readonly number[] => [...times].sort((a, b) => a - b);
  return {
    beginnings: inTime(events.flatMap(({ beginnings }) => beginnings)),
    endings: inTime(events.flatMap(({ endings }) => endings)),
  };
}

/**
 * Whole microseconds. Frames at 60 a second fall on thirds of a millisecond, and adding a second to one can land just
 * short of the frame a second later (3116.667 + 1000 is 4116.6669999999995). Rounding is chosen over an allowance
 * because then both ends of the window follow one rule and no margin has to be picked.
 */
function toMicros(ms: number): number {
  return Math.round(ms * 1000);
}

/** How many of the times lie in the window, both of its ends included. */
function within(times: readonly number[], fromMs: number, lengthMs: number): number {
  const from = toMicros(fromMs);
  const to = from + toMicros(lengthMs);
  return times.map(toMicros).filter((at) => at >= from && at <= to).length;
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

/** All the time in which one event could cross a place, whichever frames are painted. */
type Span = readonly [startMs: number, endMs: number];

/** How many spans touch the closed window: an event is charged for the whole of its span, not at its beginning. */
function charged(spans: readonly Span[], fromMs: number, lengthMs = SECOND_MS): number {
  const from = toMicros(fromMs);
  const to = from + toMicros(lengthMs);
  return spans.filter(([startMs, endMs]) => toMicros(endMs) >= from && toMicros(startMs) <= to).length;
}

/** The most spans any window touches. The fullest can always start where one of its spans ends, frame or no frame. */
function mostCharged(spans: readonly Span[]): number {
  return Math.max(0, ...spans.map(([, endMs]) => charged(spans, endMs)));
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

/**
 * Every place on the screen that can see something different: each edge an element is painted with, and the middle of
 * each gap between two of them. No edge lies inside a gap, so all of it sees the same, and beyond the outer edges
 * nothing is seen. A count at these places is therefore a count at all of them, for the frames given.
 */
function everyPlace(frames: readonly Drawn[]): readonly number[] {
  const painted = frames.flatMap(({ left, right, cameraX }) => [left - cameraX, right - cameraX]);
  const edges = [...new Set(painted)].sort((a, b) => a - b);
  return edges.flatMap((edge, index) => {
    const next = edges[index + 1];
    return next === undefined ? [edge] : [edge, (edge + next) / 2];
  });
}

/** The worst count at any place on the screen, not only at the probes a test names. */
function worstAnywhere(frames: readonly Drawn[]): Count {
  return worst(Object.fromEntries(everyPlace(frames).map((place) => [String(place), onScreen(place, frames)])));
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

  it('is three at 50, but five at 71, when it jumps to its whole spread and back', () => {
    const jumped = frames.map((frame) =>
      frame.atMs >= 280 && frame.atMs < 540 ? { ...frame, left: 12, right: 88 } : frame,
    );
    const probe = onScreen(50, jumped);
    expectCrossings(probe, [
      [80, 140],
      [280, 540],
      [680, 740],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 3, endings: 3 });

    // The jump itself is seen by the places the shape was not over: safe at the probe is not safe beside it.
    expectCrossings(onScreen(71, jumped), [
      [160, 200],
      [220, 260],
      [280, 540],
      [560, 600],
      [620, 660],
    ]);
    expect(worstAnywhere(jumped)).toEqual({ beginnings: 5, endings: 5 });
  });

  it('is three at every place when, from its first turn to its third, it stays spread to where it turned', () => {
    const spread = frames.map((frame) => (frame.atMs >= 200 && frame.atMs < 600 ? { ...frame, right: 88 } : frame));
    expectCrossings(onScreen(50, spread), [
      [80, 140],
      [280, 540],
      [680, 740],
    ]);
    expectCrossings(onScreen(71, spread), [
      [160, 200],
      [220, 600],
      [620, 660],
    ]);
    expect(worstAnywhere(frames)).toEqual({ beginnings: 4, endings: 4 });
    expect(worstAnywhere(spread)).toEqual({ beginnings: 3, endings: 3 });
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

  it('is one beginning and no ending in scene coordinates, and four of each on the screen', () => {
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

  it('is three at 50, but six at 38 and four at 44, when it is widened in the scene and the camera moves on', () => {
    const widened = frames.map((frame) => (frame.atMs >= 300 && frame.atMs < 520 ? { ...frame, left: 19 } : frame));
    const probe = onScreen(50, widened);
    expectCrossings(probe, [
      [100, 120],
      [300, 520],
      [700, 720],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 3, endings: 3 });

    // The new left side is fixed in the scene, so the camera carries it across these places as it did the edge.
    expectCrossings(onScreen(38, widened), [
      [140, 160],
      [260, 280],
      [300, 380],
      [440, 520],
      [540, 560],
      [660, 680],
    ]);
    expectCrossings(onScreen(44, widened), [
      [120, 140],
      [280, 400],
      [420, 540],
      [680, 700],
    ]);
    expect(worstAnywhere(widened)).toEqual({ beginnings: 6, endings: 6 });
  });

  it('is three at every place when, from its first turn to its third, its left side is held on the screen', () => {
    const widened = frames.map((frame) =>
      frame.atMs >= 200 && frame.atMs < 600 ? { ...frame, left: 19 + frame.cameraX } : frame,
    );
    expectCrossings(onScreen(50, widened), [
      [100, 120],
      [300, 520],
      [700, 720],
    ]);
    expectCrossings(onScreen(38, widened), [
      [140, 160],
      [260, 560],
      [660, 680],
    ]);
    expectCrossings(onScreen(44, widened), [
      [120, 140],
      [280, 540],
      [680, 700],
    ]);
    expect(worstAnywhere(frames)).toEqual({ beginnings: 4, endings: 4 });
    expect(worstAnywhere(widened)).toEqual({ beginnings: 3, endings: 3 });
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

  it('keeps places apart: three at each of two in one second are three, and a fourth at either is four', () => {
    const here: readonly Crossing[] = [
      [100, 150],
      [400, 450],
      [700, 750],
    ];
    const there: readonly Crossing[] = [
      [250, 300],
      [550, 600],
      [850, 900],
    ];
    const fourth: Crossing = [1000, 1050];

    // One second holds all six, so a count that put the two places together would say six.
    const together = eventsOf(pulses([...here, ...there]));
    expect(within(together.beginnings, 100, SECOND_MS)).toBe(6);
    expect(within(together.endings, 100, SECOND_MS)).toBe(6);
    expect(worst({ here: pulses(here), there: pulses(there) })).toEqual({ beginnings: 3, endings: 3 });

    // The fourth is found at either place, whichever of the two is counted first.
    const fourHere = pulses([...here, fourth]);
    const fourThere = pulses([...there, fourth]);
    expect(worst({ here: fourHere, there: pulses(there) })).toEqual({ beginnings: 4, endings: 4 });
    expect(worst({ there: pulses(there), here: fourHere })).toEqual({ beginnings: 4, endings: 4 });
    expect(worst({ here: pulses(here), there: fourThere })).toEqual({ beginnings: 4, endings: 4 });
    expect(worst({ there: fourThere, here: pulses(here) })).toEqual({ beginnings: 4, endings: 4 });
  });

  it('gives the same answer when the samples are shuffled and repeated', () => {
    const once = pulses(four);
    const twice = [...once, ...once];
    fc.assert(
      fc.property(fc.shuffledSubarray(twice, { minLength: twice.length }), (shuffled) => {
        expect(worst({ probe: shuffled })).toEqual({ beginnings: 4, endings: 4 });
      }),
    );
  });
});

describe('a place already lit when the scene opens', () => {
  it('begins at zero, and begins again when it brightens after a dip', () => {
    const probe = [1, 0.4, 1].map((strength, index) => ({ atMs: index * 100, strength }));
    expect(eventsOf(probe)).toEqual({ beginnings: [0, 200], endings: [100] });
  });

  it('begins when a start delay is over, whether or not the frames before it were sampled', () => {
    const late: readonly Sample[] = [
      { atMs: 500, strength: 1 },
      { atMs: 900, strength: 1 },
    ];
    expect(eventsOf([{ atMs: 0, strength: 0 }, ...late])).toEqual({ beginnings: [500], endings: [] });
    expect(eventsOf(late)).toEqual({ beginnings: [500], endings: [] });
  });

  it('is charged once, and not again in every window it stays lit through', () => {
    const steady = Array.from({ length: 31 }, (_, index) => ({ atMs: index * 100, strength: 1, element: 'steady' }));
    const { beginnings } = eventsOf(steady);
    expect(beginnings).toEqual([0]);
    expect([0, 1, 1000, 2000].map((fromMs) => within(beginnings, fromMs, SECOND_MS))).toEqual([1, 0, 0, 0]);

    // Three pulses over it a second later are three: the steady light is not a fourth.
    const over = pulses([
      [1100, 1150],
      [1400, 1450],
      [1700, 1750],
    ]).map((sample) => ({ ...sample, element: 'over', order: 1 }));
    expect(worst({ probe: [...steady, ...over] })).toEqual({ beginnings: 3, endings: 3 });
  });
});

describe('two elements at one place', () => {
  const element = (name: string, order: number, strengths: readonly number[]): readonly Sample[] =>
    strengths.map((strength, index) => ({ atMs: index * 100, strength, element: name, order }));
  const first = [1, 0.4, 1, 0.4, 1];
  const second = [0, 1, 0.4, 1, 0.4];
  const probe = [...element('first', 0, first), ...element('second', 1, second)];

  it('are one beginning to a count of their combined strength, while between them they begin five times', () => {
    // One of the two is at full strength in every frame, so what they show together never changes.
    const combined = first.map((strength, index) => ({
      atMs: index * 100,
      strength: 1 - (1 - strength) * (1 - (second[index] ?? Number.NaN)),
    }));
    expect(combined.map(({ strength }) => strength)).toEqual([1, 1, 1, 1, 1]);
    expect(worst({ probe: combined })).toEqual({ beginnings: 1, endings: 0 });

    expect(eventsOf(probe)).toEqual({ beginnings: [0, 100, 200, 300, 400], endings: [100, 200, 300, 400] });
    expect(worst({ probe })).toEqual({ beginnings: 5, endings: 4 });
  });

  it('are counted alike whichever is painted over the other', () => {
    const swapped = [...element('first', 1, first), ...element('second', 0, second)];
    expect(eventsOf(swapped)).toEqual(eventsOf(probe));
  });

  it('are two events when they rise at the same instant, while one sample given twice is one', () => {
    const together = [...element('first', 0, [0, 1, 0]), ...element('second', 1, [0, 1, 0])];
    expect(eventsOf(together)).toEqual({ beginnings: [100, 100], endings: [200, 200] });
    expect(eventsOf([...together, ...together])).toEqual(eventsOf(together));
  });

  it('are refused when one instant gives an element two strengths or two turns, or gives two elements one turn', () => {
    const lit: Sample = { atMs: 0, strength: 1, element: 'first', order: 0 };
    expect(() => eventsOf([lit, { ...lit, strength: 0.5 }])).toThrow('two strengths');
    expect(() => eventsOf([lit, { ...lit, order: 1 }])).toThrow('two turns');
    expect(() => eventsOf([lit, { ...lit, element: 'second' }])).toThrow('two elements in one turn');
  });
});

describe('the windows a count has to try', () => {
  it('finds four at the ordinary times of 60 frames a second, and three when the last is a microsecond late', () => {
    const rises = [3116.667, 3450, 3783.333, 4116.667];
    expect(within(rises, 3116.667, SECOND_MS)).toBe(4);
    expect(within([...rises.slice(0, 3), 4116.668], 3116.667, SECOND_MS)).toBe(3);
  });

  it('finds four that follow a pulse on its own, where a count from the first rise or fall finds one', () => {
    const probe = pulses([
      [100, 150],
      [1200, 1250],
      [1500, 1550],
      [1800, 1850],
      [2200, 2250],
    ]);
    const { beginnings, endings } = eventsOf(probe);
    expect(within(beginnings, 100, SECOND_MS)).toBe(1);
    expect(within(endings, 150, SECOND_MS)).toBe(1);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
  });

  it('finds four by the spans in which a place could be crossed, where every window from a frame finds three', () => {
    // A frame every 100 ms. Each passage could touch the place for its whole span, but is painted in one frame only.
    const spans: readonly Span[] = [
      [80, 150],
      [480, 530],
      [780, 830],
      [1130, 1210],
    ];
    const paintedMs = Array.from({ length: 14 }, (_, index) => index * 100);
    const probe = paintedMs.map((atMs) => ({ atMs, strength: charged(spans, atMs, 0) }));
    expectCrossings(probe, [
      [100, 200],
      [500, 600],
      [800, 900],
      [1200, 1300],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 3, endings: 3 });
    expect(Math.max(...paintedMs.map((fromMs) => charged(spans, fromMs)))).toBe(3);

    // The window that holds all four starts between two frames, from 130 to 150 ms.
    expect([129, 130, 150, 151].map((fromMs) => charged(spans, fromMs))).toEqual([3, 4, 4, 3]);
    expect(mostCharged(spans)).toBe(4);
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
  // The pulse is 200 ms of the scene because the paints are that far apart where the second opens. The first rise is at
  // offset 5 and the first paint after it shows offset 200: a 195 ms pulse ends just as that paint is made, and one of
  // 100 ms is over by offset 105, so with either the first beginning would never be seen.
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
