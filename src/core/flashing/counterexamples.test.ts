// CORE-24, stage 1: the counterexamples that come before the rule. The first three groups each show a count that looks
// reasonable passing a sequence that flashes four times in a second, then one adjustment, chosen by hand, that brings
// it to three. The later ones hold the edges of the count, or show a sequence alone: four or five crossings, most with
// no adjustment.
//
// Nothing here is the rule. The counter is slow and plain so that it can be checked by eye, and it lives in this file,
// unexported, so that no other code can come to rely on it. The adjustments are examples, not a policy: how the product
// softens a sequence, and what it does with a fourth cue, are left open here.
//
// Stage 2, part 5 adds the blocks named "the rule, judged by this counter", after the clocks, and one on play begun
// again: the finished rule is given cues, and this counter, which knows nothing of it, counts what it lets through.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { sceneTime, type ClockSettings } from '../clock/clock';
import type { Charge } from './count';
import { flashLimit, type Made } from './flashLimit';
import { WINDOW_MS } from './window';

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

/** A sample's turn within its frame; one that names none has turn zero, wherever turns are compared. */
function turnOf({ order = 0 }: Sample): number {
  return order;
}

/**
 * One element's beginnings and endings, its samples given in time order. A beginning is the first frame of a rise,
 * from nothing or from a dip; an ending is the first frame of a fall, to nothing or to a dip. A level stretch is
 * neither, so a rise in steps is one beginning. An element already lit in its first sample is first observed to begin
 * there: any earlier frames were left out, and are assumed dark.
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
      if (turnOf(sample) !== turnOf(last)) throw new Error(`two turns at ${String(sample.atMs)} ms`);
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
    const turn = `${String(turnOf(sample))} at ${String(sample.atMs)} ms`;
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
 * A length of time in whole microseconds. Frames at 60 a second fall on thirds of a millisecond, and adding a second to
 * one can land just short of the frame a second later (3116.667 + 1000 is 4116.6669999999995). Rounding is chosen over
 * an allowance because then no margin has to be picked. It is the time elapsed that is rounded, never each instant on
 * its own: 128.0245 and 1128.0245 would come out 1,000,001 apart. So the window's two ends follow different rules. What
 * is over before it starts is out however near, and is left out before anything is rounded: a time 0.0004 ms early
 * would round to no time at all, and the window would be that much longer than it says. What begins within half a
 * microsecond past its end is in.
 */
function toMicros(ms: number): number {
  return Math.round(ms * 1000);
}

/** How many of the times lie in the window, both of its ends included. */
function within(times: readonly number[], fromMs: number, lengthMs: number): number {
  const length = toMicros(lengthMs);
  return times.filter((atMs) => atMs >= fromMs && toMicros(atMs - fromMs) <= length).length;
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

/**
 * All the time in which one event could cross a place, whichever frames are painted, and which event it is: two events
 * can have the very same span, and the same one can be given twice. An event is known by its cue and its own name
 * together, since any cue can call one of its events what another does.
 */
type Span = readonly [startMs: number, endMs: number, cue: string, event: string];

/**
 * How many events have a span that touches the closed window: each is charged for the whole of its span, not at its
 * beginning, and once however often it is given.
 */
function charged(spans: readonly Span[], fromMs: number, lengthMs = SECOND_MS): number {
  const length = toMicros(lengthMs);
  const touching = spans.filter(
    ([startMs, endMs]) => endMs >= fromMs && toMicros(startMs - fromMs) <= length,
  );
  return new Set(touching.map(([, , cue, event]) => JSON.stringify([cue, event]))).size;
}

/** The most events any window is charged. The fullest can always start where one of its spans ends, frame or not. */
function mostCharged(spans: readonly Span[], lengthMs = SECOND_MS): number {
  return Math.max(0, ...spans.map(([, endMs]) => charged(spans, endMs, lengthMs)));
}

/** One element in one painted frame: its two sides and the camera's place in the scene's units, and its strength. */
interface Drawn {
  readonly atMs: number;
  readonly left: number;
  readonly right: number;
  readonly strength: number;
  readonly cameraX: number;
}

/**
 * Places on the screen that all see the same: one edge, given as both numbers, or the whole of the gap between two
 * neighbouring edges. A gap is known by those edges and never by a number inside it, since there may be none to name.
 */
type Stretch = readonly [from: number, to: number];

/** What a stretch of the screen shows: the camera's place is taken from the element's, which must cover all of it. */
function seenAlong([from, to]: Stretch, frames: readonly Drawn[]): readonly Sample[] {
  return frames.map(({ atMs, left, right, strength, cameraX }) => ({
    atMs,
    strength: left - cameraX <= from && to <= right - cameraX ? strength : 0,
  }));
}

/** What a probe fixed on the screen shows. */
function onScreen(probe: number, frames: readonly Drawn[]): readonly Sample[] {
  return seenAlong([probe, probe], frames);
}

/**
 * The same frames drawn in the screen's own places, the camera's already taken from them. An edge to be held still on
 * the screen is held here: carried into the scene and back it can land just off its place in some frames
 * (19 + 29.7 - 29.7 comes to 19.000000000000004), and a probe on the edge would then see it come and go.
 */
function projected(frames: readonly Drawn[]): readonly Drawn[] {
  return frames.map((frame) => ({
    ...frame,
    left: frame.left - frame.cameraX,
    right: frame.right - frame.cameraX,
    cameraX: 0,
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
 * Every place on the screen that can see something different: each edge an element is painted with, and each gap
 * between two of them. No edge lies inside a gap, so all of it sees the same, and beyond the outer edges
 * nothing is seen. A count at these places is therefore a count at all of them, for the frames given.
 */
function everyPlace(frames: readonly Drawn[]): readonly Stretch[] {
  const painted = frames.flatMap(({ left, right, cameraX }) => [left - cameraX, right - cameraX]);
  const edges = [...new Set(painted)].sort((a, b) => a - b);
  return edges.flatMap((edge, index): readonly Stretch[] => {
    const next = edges[index + 1];
    return next === undefined ? [[edge, edge]] : [[edge, edge], [edge, next]];
  });
}

/** The worst count at any place on the screen, not only at the probes a test names. */
function worstAnywhere(frames: readonly Drawn[]): Count {
  return worst(Object.fromEntries(everyPlace(frames).map((place) => [place.join(' to '), seenAlong(place, frames)])));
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

  it('is at most three at every place when, from first turn to third, it stays spread to where it turned', () => {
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
  const narrowEdge = (times: readonly number[]): readonly Drawn[] =>
    times.map((atMs) => ({
      atMs,
      left: 49,
      right: 51,
      strength: atMs === 0 ? 0 : 1,
      cameraX: toAndFro(atMs, -30, 30),
    }));
  const frames = narrowEdge(FRAMES);

  /** From its first turn to its third, the edge's left side held at 19 on the screen. */
  const heldAt19 = (edge: readonly Drawn[]): readonly Drawn[] =>
    projected(edge).map((frame) => (frame.atMs >= 200 && frame.atMs < 600 ? { ...frame, left: 19 } : frame));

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

  it('is at most three at every place when, from first turn to third, its left side is held on the screen', () => {
    const widened = heldAt19(frames);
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

  it('is one at 19, frame by millisecond frame, when its left side is held there', () => {
    const everyMs = narrowEdge(Array.from({ length: 1001 }, (_, atMs) => atMs));
    const probe = onScreen(19, heldAt19(everyMs));
    expect(worst({ probe })).toEqual({ beginnings: 1, endings: 1 });
    expectCrossings(probe, [[200, 601]]);

    // Held in the scene instead, at 19 more than the camera's place, it is off 19 by a rounding in some frames.
    const heldInScene = (edge: readonly Drawn[]): readonly Drawn[] =>
      edge.map((frame) => (frame.atMs >= 200 && frame.atMs < 600 ? { ...frame, left: 19 + frame.cameraX } : frame));
    const nine = narrowEdge([199, 200, 201, 202, 206, 207, 211, 212, 601]);
    expect(worst({ probe: onScreen(19, heldInScene(everyMs)) })).toEqual({ beginnings: 11, endings: 11 });
    expect(worst({ probe: onScreen(19, heldInScene(nine)) })).toEqual({ beginnings: 4, endings: 4 });
    expect(worst({ probe: onScreen(19, heldAt19(nine)) })).toEqual({ beginnings: 1, endings: 1 });
  });
});

describe('every place on the screen', () => {
  const lit = (atMs: number, left: number, right: number): Drawn => ({ atMs, left, right, strength: 1, cameraX: 0 });
  const dark = (atMs: number): Drawn => ({ ...lit(atMs, 0, 2), strength: 0 });

  it('takes in the gap between two edges so close that no number lies between them', () => {
    const next = 1 + Number.EPSILON;
    expect((1 + next) / 2).toBe(1);
    const frames = [
      lit(0, 0, 2),
      lit(100, 0, 1),
      lit(200, 0, 2),
      lit(300, next, 2),
      lit(400, 0, 2),
      lit(500, 0, 1),
      lit(600, 0, 2),
      dark(700),
    ];
    expect(worst({ edge: onScreen(1, frames) })).toEqual({ beginnings: 2, endings: 2 });
    expect(worst({ edge: onScreen(next, frames) })).toEqual({ beginnings: 3, endings: 3 });
    expect(worstAnywhere(frames)).toEqual({ beginnings: 4, endings: 4 });
  });

  it('takes in an edge two shapes share, which sees four where the places on either side of it see two', () => {
    const frames = [
      lit(100, 0, 1),
      dark(200),
      lit(300, 1, 2),
      dark(400),
      lit(500, 0, 1),
      dark(600),
      lit(700, 1, 2),
      dark(800),
    ];
    const either = { before: onScreen(0.5, frames), after: onScreen(1.5, frames) };
    expect(worst(either)).toEqual({ beginnings: 2, endings: 2 });
    expect(worstAnywhere(frames)).toEqual({ beginnings: 4, endings: 4 });
  });
});

/**
 * A place lit at full strength for each crossing and not lit between them, sampled only where it changes. It is dark at
 * zero unless a crossing begins there: a dark sample as well would give that instant two strengths.
 */
function pulses(crossings: readonly Crossing[]): readonly Sample[] {
  const litAtZero = crossings.some(([fromMs]) => fromMs === 0);
  return [
    ...(litAtZero ? [] : [{ atMs: 0, strength: 0 }]),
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

  it('begins at zero as a pulse too, with no dark sample put before it', () => {
    expectCrossings(pulses([[0, 50]]), [[0, 50]]);
  });

  it('is first observed to begin when a start delay is over, the frames before it given as dark or left out', () => {
    // Where they are left out they are assumed dark: a first sample at 500 ms cannot show what came before it.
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

  it('are four of each when they flash twice in step, also when the samples are shuffled and repeated', () => {
    const inStep = [...element('first', 0, [0, 1, 0, 1, 0]), ...element('second', 1, [0, 1, 0, 1, 0])];
    expect(worst({ probe: inStep })).toEqual({ beginnings: 4, endings: 4 });

    const twice = [...inStep, ...inStep];
    fc.assert(
      fc.property(fc.shuffledSubarray(twice, { minLength: twice.length }), (shuffled) => {
        expect(worst({ probe: shuffled })).toEqual({ beginnings: 4, endings: 4 });
      }),
    );
  });

  it('are refused when one instant gives an element two strengths or two turns, or gives two elements one turn', () => {
    const lit: Sample = { atMs: 0, strength: 1, element: 'first', order: 0 };
    expect(() => eventsOf([lit, { ...lit, strength: 0.5 }])).toThrow('two strengths');
    expect(() => eventsOf([lit, { ...lit, order: 1 }])).toThrow('two turns');
    expect(() => eventsOf([lit, { ...lit, element: 'second' }])).toThrow('two elements in one turn');
  });

  it('take a turn left out as turn zero, so a sample given both ways is one sample', () => {
    const unsaid: Sample = { atMs: 0, strength: 1, element: 'first' };
    const said: Sample = { ...unsaid, order: 0 };
    expect(eventsOf([unsaid, said])).toEqual({ beginnings: [0], endings: [] });
    expect(eventsOf([said, unsaid])).toEqual({ beginnings: [0], endings: [] });
    expect(() => eventsOf([unsaid, { ...said, order: 1 }])).toThrow('two turns');
  });
});

describe('the windows a count has to try', () => {
  it('finds four at the ordinary times of 60 frames a second, and three when the last is a microsecond late', () => {
    const rises = [3116.667, 3450, 3783.333, 4116.667];
    expect(within(rises, 3116.667, SECOND_MS)).toBe(4);
    expect(within([...rises.slice(0, 3), 4116.668], 3116.667, SECOND_MS)).toBe(3);
  });

  it('finds four when the last comes a second after the first, though each would round to a different side', () => {
    const probe = pulses([
      [128.0245, 150],
      [400, 450],
      [750, 800],
      [1128.0245, 1151],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 3 });
  });

  it('charges a span that begins a second after the window does, though each would round to a different side', () => {
    expect(charged([[1128.0245, 1151, 'last', 'pass']], 128.0245)).toBe(1);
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

  it('finds four by the spans in which a place could be crossed, where windows from a frame find at most three', () => {
    // A frame every 100 ms. Each passage could touch the place for its whole span, but is painted in one frame only.
    const spans: readonly Span[] = [
      [80, 150, 'first', 'pass'],
      [480, 530, 'second', 'pass'],
      [780, 830, 'third', 'pass'],
      [1130, 1210, 'fourth', 'pass'],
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

  it('finds the same four with the last given first, and three when the last starts too late for the first', () => {
    const three: readonly Span[] = [
      [80, 150, 'first', 'pass'],
      [480, 530, 'second', 'pass'],
      [780, 830, 'third', 'pass'],
    ];
    expect(mostCharged([[1130, 1210, 'fourth', 'pass'], ...[...three].reverse()])).toBe(4);
    expect(mostCharged([...three, [1151, 1210, 'fourth', 'pass']])).toBe(3);
  });

  it('charges an event given twice once, and another event with the very same span as well', () => {
    const spans: readonly Span[] = [
      [80, 150, 'first', 'pass'],
      [480, 530, 'second', 'pass'],
      [780, 830, 'third', 'pass'],
    ];
    expect(mostCharged([...spans, [80, 150, 'first', 'pass']])).toBe(3);
    expect(mostCharged([...spans, [80, 150, 'fourth', 'pass']])).toBe(4);
  });

  it('knows an event by its cue and its name together, where four cues call theirs the same', () => {
    const rings: readonly Span[] = [
      [80, 150, 'first', 'ring-1'],
      [480, 530, 'second', 'ring-1'],
      [780, 830, 'third', 'ring-1'],
      [1130, 1210, 'fourth', 'ring-1'],
    ];
    expect(mostCharged(rings)).toBe(4);
    expect(mostCharged([...rings, [80, 150, 'first', 'ring-1']])).toBe(4);
    // One cue's second ring is another event, and the two names run together are not one key.
    expect(mostCharged([[80, 150, 'first', 'ring-1'], [80, 150, 'first', 'ring-2']])).toBe(2);
    expect(mostCharged([[80, 150, 'a', 'bc'], [80, 150, 'ab', 'c']])).toBe(2);
  });

  it('leaves out what is over just before a window starts, before it rounds how long ago that was', () => {
    const rises: readonly Crossing[] = [
      [0, 50],
      [300, 400],
      [600, 700],
      [1000.0008, 1100],
    ];
    const probe = pulses(rises);
    expect(worst({ probe })).toEqual({ beginnings: 3, endings: 3 });
    // One more frame, as lit as the one before it, changes nothing that is seen.
    expect(worst({ probe: [...probe, { atMs: 0.0004, strength: 1 }] })).toEqual({ beginnings: 3, endings: 3 });

    const spans = rises.map(([atMs], index): Span => [atMs, atMs, `rise ${String(index)}`, 'pass']);
    expect(charged(spans, 0)).toBe(3);
    expect(charged(spans, 0.0004)).toBe(3);
    expect(mostCharged(spans)).toBe(3);
  });

  it('compares any four spans, where neighbours by their starts, or a window from the first to end, miss four', () => {
    // The window the contract settles (W1), in the scene's own time. The first span lasts through all the others.
    const WINDOW_MS = 2400;
    const rises: readonly Span[] = [
      [0, 3300, 'long', 'rise'],
      [100, 110, 'early', 'rise'],
      [3000, 3010, 'third', 'rise'],
      [3100, 3110, 'fourth', 'rise'],
      [3200, 3210, 'fifth', 'rise'],
    ];
    expect(charged(rises, 110, WINDOW_MS)).toBe(2);
    expect(charged(rises, 3010, WINDOW_MS)).toBe(4);
    expect(mostCharged(rises, WINDOW_MS)).toBe(4);
    expect(mostCharged([...rises].reverse(), WINDOW_MS)).toBe(4);

    // Run backwards, each rise is a fall, its two ends changed over.
    const falls = rises.map(([startMs, endMs, cue]): Span => [3300 - endMs, 3300 - startMs, cue, 'fall']);
    expect(mostCharged(falls, WINDOW_MS)).toBe(4);
    expect(mostCharged([...falls].reverse(), WINDOW_MS)).toBe(4);
    // Without the long one no window holds more than the last three.
    expect(mostCharged(rises.slice(1), WINDOW_MS)).toBe(3);
  });

  it('tries windows of the length it is given, where one of a second finds two of the four', () => {
    // The contract's window again (W1). The fifth span begins just as it closes, then a microsecond too late.
    const WINDOW_MS = 2400;
    const before: readonly Span[] = [
      [0, 6000, 'long', 'rise'],
      [100, 110, 'early', 'rise'],
      [3000, 3010, 'third', 'rise'],
      [4200, 4210, 'fourth', 'rise'],
    ];
    const inTime: readonly Span[] = [...before, [5410, 5420, 'fifth', 'rise']];
    const late: readonly Span[] = [...before, [5410.001, 5420, 'fifth', 'rise']];
    const backwards = (rises: readonly Span[]): readonly Span[] =>
      rises.map(([startMs, endMs, cue]) => [6000 - endMs, 6000 - startMs, cue, 'fall']);
    const most = [inTime, late, backwards(inTime), backwards(late)].map((spans) => mostCharged(spans, WINDOW_MS));
    expect(most).toEqual([4, 3, 4, 3]);
    const reversed = [inTime, late, backwards(inTime), backwards(late)].map((spans) =>
      mostCharged([...spans].reverse(), WINDOW_MS),
    );
    expect(reversed).toEqual([4, 3, 4, 3]);
    expect(mostCharged(inTime)).toBe(2);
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
  // Worked by hand from the preview's order of drawing, as the contract's W1 and W2 take it: each paint shows the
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

// From here to the next such note this counter judges the finished rule (stage 2; C10, W1 to W3). The counter knows
// nothing of cues, charges or the window: it sees painted frames in real time, and asks for no fourth in a closed
// second. Each test first shows the four that are painted when nothing is left out. The clocks are still lists, and
// each maker is a small one written here, its charges listed by hand: that the features' own list theirs rightly is for
// stages 3 and 4 to prove, and each output for stage 5.

/** One thing a maker charges, its cue's name still to be added by the rule. */
type Charged = Omit<Charge, 'cue'>;

/** A cue to try: when it first lights, and for each of its forms, as authored first, what that is charged. */
interface Tried {
  readonly id: string;
  readonly firstLightMs: number;
  readonly forms: readonly (readonly Charged[])[];
}

/** Gives a cue's forms to the rule, one thing at a time. */
function* made(forms: Tried['forms']): Generator<Made, void, undefined> {
  for (const charges of forms) {
    for (const charge of charges) yield { kind: 'charge', ...charge };
    yield { kind: 'form', joins: null, proved: true };
  }
}

/** What the rule keeps: each cue's name, and which of its forms. Each cue is its own feature, so has its own maker. */
function keptBy(cues: readonly Tried[], windowMs = WINDOW_MS): ReadonlyMap<string, number> {
  const { schedule } = flashLimit({
    cues: cues.map(({ id, firstLightMs }, index) => ({
      id, feature: id, element: id, route: null, stop: null, firstLightMs, order: [index], values: {},
    })),
    makers: new Map(cues.map(({ id, forms }) => [id, () => made(forms)])),
    windowMs,
  });
  return new Map(schedule.map(({ id, form }) => [id, form]));
}

/** A change that takes no time. */
function instant(atMs: number): NonNullable<Charge['rise']> {
  return { fromMs: atMs, toMs: atMs };
}

/** A light with one form: how strong it is, and the one rise and the one fall it is charged. */
interface Light {
  readonly id: string;
  /** Its event's name; the light's own where none is given. */
  readonly event?: string;
  /** Its strength at moments of the scene, straight between them. Two at one moment are a jump to the second. */
  readonly points: readonly (readonly [sceneMs: number, strength: number])[];
  readonly rise: Charge['rise'];
  readonly fall: Charge['fall'];
}

/** A light on at once, and off at once. */
function pulse(id: string, fromMs: number, lengthMs: number): Light {
  const toMs = fromMs + lengthMs;
  return { id, points: [[fromMs, 1], [toMs, 1], [toMs, 0]], rise: instant(fromMs), fall: instant(toMs) };
}

/** How strong a light is at a moment: nothing before its first point, and its last one's strength ever after. */
function strengthOf({ points }: Light, sceneMs: number): number {
  const before = points.filter(([atMs]) => atMs <= sceneMs).at(-1);
  const after = points.find(([atMs]) => atMs > sceneMs);
  if (!before) return 0;
  if (!after) return before[1];
  return before[1] + ((after[1] - before[1]) * (sceneMs - before[0])) / (after[0] - before[0]);
}

/** One painted frame: when it is seen, in real milliseconds, and the moment of the scene it shows. */
interface Painted {
  readonly atMs: number;
  readonly sceneMs: number;
}

/** What the preview paints: at each tick, the scene's moment at the tick before. The first tick paints nothing. */
function preview(ticks: readonly number[], sceneAt: (tickMs: number) => number): readonly Painted[] {
  return ticks.slice(1).map((atMs, index) => ({ atMs, sceneMs: sceneAt(ticks[index] ?? Number.NaN) }));
}

/** A tick every so often, both ends included. */
function every(stepMs: number, fromMs: number, toMs: number): readonly number[] {
  return Array.from({ length: Math.floor((toMs - fromMs) / stepMs) + 1 }, (_, index) => fromMs + index * stepMs);
}

/** What one place sees of some lights, each an element of its own, so that none can hide in another. */
function drawn(lights: readonly Light[], paints: readonly Painted[]): readonly Sample[] {
  return lights.flatMap((light, order) =>
    paints.map(({ atMs, sceneMs }) => ({ atMs, strength: strengthOf(light, sceneMs), element: light.id, order })),
  );
}

/** The lights the rule keeps, all of them seen at one place. */
function keptLights(lights: readonly Light[], windowMs = WINDOW_MS): readonly Light[] {
  const kept = keptBy(
    lights.map(({ id, event = id, points, rise, fall }) => ({
      id, firstLightMs: points[0]?.[0] ?? Number.NaN, forms: [[{ event, place: 'probe', rise, fall }]],
    })),
    windowMs,
  );
  return lights.filter(({ id }) => kept.has(id));
}

describe('the rule, judged by this counter: one painted second at double speed', () => {
  const SPEED = 2;

  /** The scene runs from 0 at the first tick, at double speed. */
  const fromFirst = (ticks: readonly number[]): readonly Painted[] =>
    preview(ticks, (tickMs) => (tickMs - (ticks[0] ?? Number.NaN)) * SPEED);

  const clocks = [
    {
      name: 'rises 735 ms apart',
      ticks: [-200, -100, 0, 100, 190, 280, 370, 460, 550, 640, 730, 820, 910, 1000],
      offsets: [5, 740, 1475, 2210],
    },
    {
      name: 'rises 749 ms apart',
      ticks: [-200, -100, 0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 1000],
      offsets: [5, 754, 1503, 2252],
    },
  ];

  it.each(clocks)('keeps three where four would be painted: $name', ({ ticks, offsets }) => {
    const lights = offsets.map((offset) => pulse(`from ${String(offset)}`, offset, 200));
    const paints = fromFirst(ticks);
    expect(worst({ probe: drawn(lights, paints) })).toEqual({ beginnings: 4, endings: 3 });

    const kept = keptLights(lights);
    expect(worst({ probe: drawn(kept, paints) })).toEqual({ beginnings: 3, endings: 3 });
    expect(kept).toEqual(lights.slice(0, 3));
  });

  it('keeps three whose fourth would begin 2,391 ms after the first, and would not with a window of 2,390', () => {
    const lights = [5, 802, 1599, 2396].map((offset) => pulse(`from ${String(offset)}`, offset, 200));
    const paints = fromFirst([...every(100, -200, 900), 999, 1000]);
    expect(eventsOf(drawn(lights, paints)).beginnings).toEqual([0, 400, 700, 1000]);
    expect(worst({ probe: drawn(lights, paints) }).beginnings).toBe(4);

    const kept = keptLights(lights);
    expect(worst({ probe: drawn(kept, paints) }).beginnings).toBe(3);
    expect(kept).toEqual(lights.slice(0, 3));
    expect(worst({ probe: drawn(keptLights(lights, 2390), paints) }).beginnings).toBe(4);
  });

  it('keeps three of four that each call their event "rise": an event is known by its cue as well', () => {
    const lights = [5, 740, 1475, 2210].map((offset) => ({
      ...pulse(`from ${String(offset)}`, offset, 200),
      event: 'rise',
    }));
    const paints = fromFirst(clocks[0]?.ticks ?? []);
    expect(worst({ probe: drawn(lights, paints) }).beginnings).toBe(4);

    const kept = keptLights(lights);
    expect(worst({ probe: drawn(kept, paints) }).beginnings).toBe(3);
    expect(kept).toHaveLength(3);
  });
});

describe('the rule, judged by this counter: falls, each charged whole', () => {
  // Judged by their endings alone: to the counter, whatever is lit in the first frame begins there.
  const SPEED = 2;

  it('keeps three of four fades, though they begin across 2,520 ms', () => {
    // W2's third case, all of it 6,000 ms later so that no light is on before the scene is. The scene is at 6,000 at
    // tick -300. On the two clocks above these falls never come to four, so they have a clock of their own.
    const LATER_MS = 6000;
    const fade = (id: string, onMs: number, fromMs: number): Light => ({
      id,
      points: [[LATER_MS + onMs, 1], [LATER_MS + fromMs, 1], [LATER_MS + fromMs + 300, 0]],
      rise: instant(LATER_MS + onMs),
      fall: { fromMs: LATER_MS + fromMs, toMs: LATER_MS + fromMs + 300 },
    });
    const lights = [
      fade('fades from 20', 20, 20),
      fade('fades from 850', -5000, 850),
      fade('fades from 1,650', -5400, 1650),
      fade('fades from 2,540', -5800, 2540),
    ];
    const paints = preview([...every(100, -300, 900), 980, 1000], (tickMs) => LATER_MS + (tickMs + 300) * SPEED);
    expect(eventsOf(drawn(lights, paints)).endings).toEqual([0, 300, 700, 1000]);
    expect(worst({ probe: drawn(lights, paints) }).endings).toBe(4);

    // In a window of 2,200 ms the rule lets all four through (W2).
    expect(worst({ probe: drawn(keptLights(lights, 2200), paints) }).endings).toBe(4);
    const kept = keptLights(lights);
    expect(worst({ probe: drawn(kept, paints) }).endings).toBe(3);
    // Taken by first light, so the one that lights last is the one left out.
    expect(kept).toEqual(lights.slice(1));
  });

  it('keeps three where a fall starts at a peak no picture shows, then lies flat for 3,590 ms', () => {
    // All of it 5,000 ms later. Half on from the scene's start, the first light is full and back at half between two
    // pictures, so what is seen to fall at 0 began to weaken 3,980 ms of the scene before. Light there at the start is
    // charged from 0 (C10), so its rise is over at 1,020; the others light at 4,000, past the window from there.
    const LATER_MS = 5000;
    const rest: Light = {
      id: 'flat',
      points: [
        [0, 0.5],
        [LATER_MS - 3990, 0.5],
        [LATER_MS - 3980, 1],
        [LATER_MS - 3970, 0.5],
        [LATER_MS - 380, 0.5],
        [LATER_MS - 200, 0],
      ],
      rise: { fromMs: 0, toMs: LATER_MS - 3980 },
      fall: { fromMs: LATER_MS - 3980, toMs: LATER_MS - 200 },
    };
    const others = [450, 1250, 1950].map((fromMs): Light => ({
      id: `out from ${String(fromMs)}`,
      points: [[LATER_MS - 1000, 1], [LATER_MS + fromMs, 1], [LATER_MS + fromMs + 9, 0]],
      rise: instant(LATER_MS - 1000),
      fall: { fromMs: LATER_MS + fromMs, toMs: LATER_MS + fromMs + 9 },
    }));
    const lights = [rest, ...others];
    const paints = preview([...every(100, -2300, 900), 980, 1000], (tickMs) => LATER_MS + tickMs * SPEED);
    const flat = drawn([rest], paints);
    expect(Math.max(...flat.map(({ strength }) => strength))).toBe(0.5);
    expect(eventsOf(drawn(lights, paints)).endings).toEqual([0, 400, 800, 1000]);
    expect(worst({ probe: drawn(lights, paints) }).endings).toBe(4);

    const kept = keptLights(lights);
    expect(worst({ probe: drawn(kept, paints) }).endings).toBe(3);
    expect(kept).toHaveLength(3);

    // Charged at its first instant alone, four pass a longer window too: that is why a fall is charged whole.
    const atFirst = lights.map((light) => ({ ...light, fall: light.fall && instant(light.fall.fromMs) }));
    expect(worst({ probe: drawn(keptLights(atFirst, 2600), paints) }).endings).toBe(4);
  });

  it('keeps three where a fade is half done through Hold at start, and the scene is drawn backwards', () => {
    // Backwards a rise is painted as a fall, so the rule's count of rises is what holds these endings (F3).
    const content = 3000;
    const clock: ClockSettings = { length: 'from content', fixedLengthMs: 6000, holdAtStartMs: 3000, holdAtEndMs: 0 };
    const shown = (contentMs: number): number => sceneTime(clock, content, contentMs);
    expect([0, 250, 900, 1500, 2300].map(shown)).toEqual([3000, 3250, 3900, 4500, 5300]);

    const half: Light = {
      id: 'half done',
      points: [[0, 0.5], [shown(0), 0.5], [shown(250), 1]],
      rise: { fromMs: 0, toMs: shown(250) },
      fall: null,
    };
    const others = [900, 1500, 2300].map((contentMs): Light => ({
      id: `on from ${String(shown(contentMs))}`,
      points: [[shown(contentMs), 1]],
      rise: instant(shown(contentMs)),
      fall: null,
    }));
    const lights = [half, ...others];
    const paints = preview(every(50, 0, 3400), (tickMs) => Math.max(0, 6000 - tickMs * SPEED));
    expect(eventsOf(drawn(lights, paints)).endings).toEqual([450, 850, 1150, 1450]);
    expect(worst({ probe: drawn(lights, paints) }).endings).toBe(4);

    const kept = keptLights(lights);
    expect(worst({ probe: drawn(kept, paints) }).endings).toBe(3);
    expect(kept).toEqual(lights.slice(0, 3));

    // The hold is long enough to part the two: charged at 0 alone, the fade is over before the others' window.
    const atStart = [{ ...half, rise: instant(0) }, ...others];
    expect(worst({ probe: drawn(keptLights(atStart), paints) }).endings).toBe(4);
  });
});

describe('the rule, judged by this counter: every place a form is charged at', () => {
  /** A form: its frames, and the crossings it is charged, place by place, the probe's first. */
  interface Form {
    readonly frames: readonly Drawn[];
    readonly crossings: readonly (readonly [place: number, crossings: readonly Crossing[]])[];
  }

  // The frames and crossings are those of the moving shape and the narrow edge, near the top, whose tests explain them.
  const shape = FRAMES.map((atMs): Drawn => {
    const centre = toAndFro(atMs, 20, 80);
    return { atMs, left: centre - 8, right: centre + 8, strength: 1, cameraX: 0 };
  });
  const edge = FRAMES.map((atMs): Drawn => ({
    atMs, left: 49, right: 51, strength: atMs === 0 ? 0 : 1, cameraX: toAndFro(atMs, -30, 30),
  }));
  const cases: readonly { name: string; forms: readonly [authored: Form, looksSafe: Form, safe: Form] }[] = [
    {
      name: 'one shape, which jumps to its whole spread, or stays spread to where it turned',
      forms: [
        { frames: shape, crossings: [[50, [[80, 140], [280, 340], [480, 540], [680, 740]]]] },
        {
          frames: shape.map((frame) =>
            frame.atMs >= 280 && frame.atMs < 540 ? { ...frame, left: 12, right: 88 } : frame,
          ),
          crossings: [
            [50, [[80, 140], [280, 540], [680, 740]]],
            [71, [[160, 200], [220, 260], [280, 540], [560, 600], [620, 660]]],
          ],
        },
        {
          frames: shape.map((frame) => (frame.atMs >= 200 && frame.atMs < 600 ? { ...frame, right: 88 } : frame)),
          crossings: [
            [50, [[80, 140], [280, 540], [680, 740]]],
            [71, [[160, 200], [220, 600], [620, 660]]],
          ],
        },
      ],
    },
    {
      name: 'a narrow edge, widened in the scene, or held on the screen',
      forms: [
        { frames: edge, crossings: [[50, [[100, 120], [300, 320], [500, 520], [700, 720]]]] },
        {
          frames: edge.map((frame) => (frame.atMs >= 300 && frame.atMs < 520 ? { ...frame, left: 19 } : frame)),
          crossings: [
            [50, [[100, 120], [300, 520], [700, 720]]],
            [44, [[120, 140], [280, 400], [420, 540], [680, 700]]],
            [38, [[140, 160], [260, 280], [300, 380], [440, 520], [540, 560], [660, 680]]],
          ],
        },
        {
          frames: projected(edge).map((frame) =>
            frame.atMs >= 200 && frame.atMs < 600 ? { ...frame, left: 19 } : frame,
          ),
          crossings: [
            [50, [[100, 120], [300, 520], [700, 720]]],
            [44, [[120, 140], [280, 540], [680, 700]]],
            [38, [[140, 160], [260, 560], [660, 680]]],
          ],
        },
      ],
    },
  ];

  it.each(cases)('refuses the form that is safe at 50 alone, and takes the next: $name', ({ name, forms }) => {
    // What is charged is what is painted.
    for (const { frames, crossings } of forms) {
      for (const [place, listed] of crossings) expectCrossings(onScreen(place, frames), listed);
    }
    const [authored, looksSafe] = forms;
    expect(worstAnywhere(authored.frames)).toEqual({ beginnings: 4, endings: 4 });
    expect(worst({ probe: onScreen(50, looksSafe.frames) })).toEqual({ beginnings: 3, endings: 3 });
    expect(worstAnywhere(looksSafe.frames).beginnings).toBeGreaterThan(3);

    // These times are real ones, so the window is a real second.
    const charges = forms.map(({ crossings }) =>
      crossings.flatMap(([place, listed]) =>
        listed.map(([fromMs, toMs], index): Charged => ({
          event: `crossing ${String(index)}`, place: String(place), rise: instant(fromMs), fall: instant(toMs),
        })),
      ),
    );
    const firstLightMs = authored.frames.find(({ strength }) => strength > 0)?.atMs ?? Number.NaN;
    const form = keptBy([{ id: name, firstLightMs, forms: charges }], SECOND_MS).get(name) ?? 0;
    const kept = forms[form - 1];
    expect(kept && worstAnywhere(kept.frames)).toEqual({ beginnings: 3, endings: 3 });
    expect(form).toBe(3);
  });
});

describe('the rule, judged by this counter: a dip that does not reach nothing', () => {
  // The dip near the top, whose tests explain it: one light, which falls to nothing once and brightens four times; then
  // the same light with its middle dip held at full strength, which brightens three times.
  const seen = (...strengths: readonly number[]): readonly Sample[] =>
    strengths.map((strength, index) => ({ atMs: index * 100, strength }));
  const forms = [
    { samples: seen(0, 1, 0.4, 1, 0.4, 1, 0.4, 1, 0), crossings: [[100, 200], [300, 400], [500, 600], [700, 800]] },
    { samples: seen(0, 1, 0.4, 1, 1, 1, 0.4, 1, 0), crossings: [[100, 200], [300, 600], [700, 800]] },
  ] as const;

  it('refuses the form that brightens again after each dip, and takes the one held through its middle dip', () => {
    // What is charged is what is painted: each rise renewed is an event of its own (C1).
    for (const { samples, crossings } of forms) expectCrossings(samples, crossings);
    const [authored, held] = forms;
    expect(worst({ probe: authored.samples })).toEqual({ beginnings: 4, endings: 4 });
    expect(worst({ probe: held.samples })).toEqual({ beginnings: 3, endings: 3 });

    // These times are real ones, so the window is a real second.
    const charges = forms.map(({ crossings }) =>
      crossings.map(([fromMs, toMs], index): Charged => ({
        event: `rise ${String(index)}`, place: 'probe', rise: instant(fromMs), fall: instant(toMs),
      })),
    );
    const firstLightMs = authored.samples.find(({ strength }) => strength > 0)?.atMs ?? Number.NaN;
    expect(keptBy([{ id: 'dips', firstLightMs, forms: charges }], SECOND_MS).get('dips')).toBe(2);
  });
});

describe('play begun again, which the rule does not hold', () => {
  it('paints four of the four that the rule rightly keeps, when it is paused and played at 2× every 10 ms', () => {
    // The window holds in uninterrupted play alone (W1). Each play begun again takes a first step of a sixtieth of a
    // second however soon it comes, so here the scene runs more than three times as fast as real time, and a second
    // shows more of it than the window is long. P4 guards this, at stage 5; advances not painted are P5's.
    // A pause puts the speed back to 1×, so each time it is three things: pause, play, and the speed set to 2× again.
    const lights = [31, 832, 1633, 2434].map((fromMs) => pulse(`from ${String(fromMs)}`, fromMs, 100));
    const againAt = (speed: number) =>
      preview(every(10, 0, 1000), (tickMs) => (tickMs / 10) * ((speed * SECOND_MS) / 60));
    const paints = againAt(2);

    const kept = keptLights(lights);
    expect(kept).toEqual(lights);
    expect(eventsOf(drawn(kept, paints)).beginnings).toEqual([20, 260, 500, 750]);
    expect(worst({ probe: drawn(kept, paints) }).beginnings).toBe(4);
    // Left at the 1× a pause gives, the same second shows half as much of the scene, and three.
    expect(worst({ probe: drawn(kept, againAt(1)) }).beginnings).toBe(3);
  });
});

// The examples from here on are sums, not drawings. Each works out where an edge lies at each instant from a few
// numbers of the app's, written here again and not imported, and asks what one place sees. None shows what is painted,
// and none is the rule: stages 3 to 5 prove the drawn scene.

/** The picture's width in the sums about the view: a thousandth of it is one unit. */
const PICTURE = 1000;

/** Where the lead is, or the view's centre, along the picture at a time. */
type PlaceAt = (atMs: number) => number;

/**
 * The view's centre as it follows a lead: the mean of the lead's last 600 ms, kept within 0.3 of a view's width of the
 * lead itself.
 */
function followed(leadAt: PlaceAt, zoom: number): PlaceAt {
  const reach = (0.3 * PICTURE) / zoom;
  return (atMs) => {
    const looks = Array.from({ length: 61 }, (_, step) => leadAt(atMs - step * 10));
    const mean = looks.reduce((sum, place) => sum + place, 0) / looks.length;
    return Math.min(Math.max(mean, leadAt(atMs) - reach), leadAt(atMs) + reach);
  };
}

/** A lead that waits at one place until zero, goes evenly to another, and waits there. */
function goes(from: number, to: number, lastsMs: number): PlaceAt {
  return (atMs) => from + ((to - from) * Math.min(Math.max(atMs, 0), lastsMs)) / lastsMs;
}

/** Upright stripes of one width, dark and lit by turns from the picture's left side; the first may be either. */
interface Stripes {
  readonly width: number;
  readonly first: 'dark' | 'lit';
}

/** What a place on the screen shows of the stripes, given as how far it lies from the view's centre on the picture. */
function stripesAt(beside: number, { width, first }: Stripes, centreAt: PlaceAt, times: readonly number[]): Sample[] {
  const turn = first === 'lit' ? 1 : 0;
  return times.map((atMs) => ({ atMs, strength: (Math.floor((centreAt(atMs) + beside) / width) + turn) % 2 }));
}

/** An inadequate count of movement: one for each run in one direction, however far it goes. */
function sweeps(places: readonly number[]): number {
  const ways = places.slice(1).map((place, index) => Math.sign(place - (places[index] ?? Number.NaN)));
  const moving = ways.filter((way) => way !== 0);
  return moving.filter((way, index) => way !== moving[index - 1]).length;
}

/** The other inadequate count: how far it goes in all, in widths of the frame. */
function widthsMoved(places: readonly number[], frameWidth: number): number {
  const steps = places.slice(1).map((place, index) => Math.abs(place - (places[index] ?? Number.NaN)));
  return steps.reduce((sum, step) => sum + step, 0) / frameWidth;
}

describe('the view alone, moving over a still picture', () => {
  const everyTen = Array.from({ length: 101 }, (_, index) => index * 10);

  describe('at zoom 2, following a hidden lead over stripes a twentieth of the picture wide', () => {
    const stripes: Stripes = { width: 50, first: 'lit' };
    const centreAt = followed(goes(275, 675, 400), 2);
    const times = [0, 200, 250, 300, 350, 400, 650, 750, 900];
    const centres = times.map(centreAt);

    it('is one sweep, of less than one width of the frame, while its centre flashes four times in a second', () => {
      expect(centreAt(400)).toBeCloseTo(525, 6);
      expect(centreAt(900)).toBeCloseTo(666, 1);
      expect(sweeps(centres)).toBe(1);
      expect(widthsMoved(centres, PICTURE / 2)).toBeCloseTo(0.78, 2);

      const probe = stripesAt(0, stripes, centreAt, times);
      expectCrossings(probe, [
        [200, 250],
        [300, 350],
        [400, 650],
        [750, 900],
      ]);
      expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
    });

    it('is four of each beside the centre too, and four or more of one kind at fifty places across it', () => {
      for (const beside of [-10, 10, 20]) {
        const probe = stripesAt(beside, stripes, centreAt, everyTen);
        expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
      }
      const across = Array.from({ length: 50 }, (_, index) => index * 10 - 245);
      const most = across.map((beside) => {
        const { beginnings, endings } = worst({ probe: stripesAt(beside, stripes, centreAt, everyTen) });
        return Math.max(beginnings, endings);
      });
      expect(most).toHaveLength(50);
      expect([Math.min(...most), Math.max(...most)]).toEqual([4, 5]);
    });

    it('is none when the view stays where it began', () => {
      const still: PlaceAt = () => centreAt(0);
      expect(worst({ probe: stripesAt(0, stripes, still, everyTen) })).toEqual({ beginnings: 0, endings: 0 });
      // A lit stripe is lit from the first frame on, and never ends.
      expect(worst({ probe: stripesAt(50, stripes, still, everyTen) })).toEqual({ beginnings: 1, endings: 0 });
    });
  });

  describe('at zoom 16, following a hidden lead over stripes a tenth of the picture wide', () => {
    const stripes: Stripes = { width: 100, first: 'dark' };
    const centreAt = followed(goes(60, 860, 800), 16);
    const times = Array.from({ length: 9 }, (_, index) => index * 100);
    const centres = times.map(centreAt);

    it('is one sweep, and over twelve widths of the frame, while the whole frame flashes four times', () => {
      expect(centres.map((centre) => Number(centre.toFixed(6)))).toEqual([
        60, 141.25, 241.25, 341.25, 441.25, 541.25, 641.25, 741.25, 841.25,
      ]);
      // Neither count stands in for what is seen: one is far under it, and the other far over.
      expect(sweeps(centres)).toBe(1);
      expect(widthsMoved(centres, PICTURE / 16)).toBeCloseTo(12.5, 6);

      // Half the view is 31.25, so in each of these frames all of it lies in one stripe.
      for (const beside of [-31, 0, 31]) {
        const probe = stripesAt(beside, stripes, centreAt, times);
        expect(probe.map(({ strength }) => strength)).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0]);
        expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
      }
      expect(worst({ probe: stripesAt(0, stripes, centreAt, everyTen) })).toEqual({ beginnings: 4, endings: 4 });
    });

    it('is none when the view stays where it began', () => {
      const still: PlaceAt = () => centreAt(0);
      expect(worst({ probe: stripesAt(0, stripes, still, everyTen) })).toEqual({ beginnings: 0, endings: 0 });
    });
  });

  describe('zooming in and out, its centre still', () => {
    // A picture 1,024 wide, lit to the left of 768. Each tenth of a second the zoom goes from 1 to 1.125 or back, which
    // carries that boundary from 768 to 800 on the screen or back.
    const boundaryAt = (zoom: number): number => 512 + (768 - 512) * zoom;
    const zoomed = (zooms: readonly number[]): readonly Drawn[] =>
      zooms.map((zoom, index) => ({ atMs: index * 100, left: 0, right: boundaryAt(zoom), strength: 1, cameraX: 0 }));
    const inAndOut = zoomed(Array.from({ length: 11 }, (_, index) => (index % 2 === 0 ? 1 : 1.125)));

    it('moves its centre nowhere, its boundary 5/16 of the frame in all, and flashes a place five times', () => {
      expect([1, 1.125].map(boundaryAt)).toEqual([768, 800]);
      const boundaries = inAndOut.map(({ right }) => right);
      expect(sweeps(inAndOut.map(() => 512))).toBe(0);
      expect(widthsMoved(boundaries, 1024)).toBe(0.3125);

      const probe = onScreen(784, inAndOut);
      expectCrossings(probe, [
        [100, 200],
        [300, 400],
        [500, 600],
        [700, 800],
        [900, 1000],
      ]);
      expect(worst({ probe })).toEqual({ beginnings: 5, endings: 5 });
      // The places past the boundary's near end, up to and with its far one, all see it, and no others.
      for (const place of [768.001, 769, 799, 800]) {
        expect(worst({ probe: onScreen(place, inAndOut) })).toEqual({ beginnings: 5, endings: 5 });
      }
      for (const inside of [767, 768]) {
        expect(worst({ inside: onScreen(inside, inAndOut) })).toEqual({ beginnings: 1, endings: 0 });
      }
      for (const outside of [800.001, 801]) {
        expect(worst({ outside: onScreen(outside, inAndOut) })).toEqual({ beginnings: 0, endings: 0 });
      }
      expect(worstAnywhere(inAndOut)).toEqual({ beginnings: 5, endings: 5 });
    });

    it('is none when the zoom stays at 1', () => {
      const still = zoomed(inAndOut.map(() => 1));
      expect(worst({ probe: onScreen(784, still) })).toEqual({ beginnings: 0, endings: 0 });
      expect(worstAnywhere(still)).toEqual({ beginnings: 1, endings: 0 });
    });
  });
});

/** A trail on a level route: its tail and its head, in pixels along. */
interface Trail {
  readonly tail: number;
  readonly head: number;
}

/** A place by a level route: how far along it, and how far to one side. */
type Beside = readonly [along: number, off: number];

/** Whether a stroke with round ends, drawn from a trail's tail to its head, covers a place. */
function strokeCovers({ tail, head }: Trail, halfWidth: number, [along, off]: Beside): boolean {
  return Math.hypot(Math.max(tail - along, along - head, 0), off) <= halfWidth;
}

/** Trails that follow one another along one way: 384 px in 200 ms each, the last 0.2 of it showing. */
const ROUTE = { from: 768, to: 1152, lastsMs: 200, trail: 0.2 };

/**
 * Where a trail that set out at a time is. Once it has arrived it is left at the end, far from the places asked. Its
 * very start is not modelled: there the app draws no stroke, and it limits the early tail; here an edge shows at once.
 */
function trailAt(atMs: number, startMs: number): Trail | undefined {
  if (atMs < startMs) return undefined;
  const length = ROUTE.to - ROUTE.from;
  const head = ROUTE.from + length * Math.min((atMs - startMs) / ROUTE.lastsMs, 1);
  return { tail: Math.max(head - length * ROUTE.trail, ROUTE.from), head };
}

/** Half of a 3 px line, and how far its added edge reaches: 14 px more. */
const LINE_HALF = 1.5;
const EDGE_HALF = LINE_HALF + 14;

/**
 * What a place shows of the black edges added to white lines on white, one element for each trail: lit where a trail's
 * edge covers the place and its own line, drawn over the edge, does not. A trail is known by its place in the list,
 * since two can set out at one time.
 */
function edgesAt(place: Beside, starts: readonly number[], times: readonly number[]): readonly Sample[] {
  return starts.flatMap((startMs, order) =>
    times.map((atMs) => {
      const trail = trailAt(atMs, startMs);
      const shows = trail && strokeCovers(trail, EDGE_HALF, place) && !strokeCovers(trail, LINE_HALF, place);
      return { atMs, strength: shows ? 1 : 0, element: `trail ${String(order)}`, order };
    }),
  );
}

describe("a line's added edge", () => {
  const everyTwo = Array.from({ length: 501 }, (_, index) => index * 2);

  describe('on trails that follow one another', () => {
    const starts = [0, 250, 500, 750];
    const everyFifty = Array.from({ length: 21 }, (_, index) => index * 50);

    it('is one to a count of each trail apart, while a place beside the line sees four of them in a second', () => {
      for (const start of starts) {
        expect(worst({ probe: edgesAt([960, 8], [start], everyFifty) })).toEqual({ beginnings: 1, endings: 1 });
      }

      const probe = edgesAt([960, 8], starts, everyFifty);
      expectCrossings(probe, [
        [100, 150],
        [350, 400],
        [600, 650],
        [850, 900],
      ]);
      expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
      for (const near of [[940, 8], [980, 8], [960, 3], [960, 13], [960, -8]] satisfies Beside[]) {
        expect(worst({ near: edgesAt(near, starts, everyTwo) })).toEqual({ beginnings: 4, endings: 4 });
      }
      expect(worst({ clear: edgesAt([960, 16], starts, everyTwo) })).toEqual({ beginnings: 0, endings: 0 });
    });

    it('is four beginnings at once when four trails set out together', () => {
      const probe = edgesAt([960, 8], [0, 0, 0, 0], [0, 100, 150]);
      expect(eventsOf(probe)).toEqual({ beginnings: [100, 100, 100, 100], endings: [150, 150, 150, 150] });
      expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
    });

    it('is two to a count of trails, when two go by, while a place on the line sees the ends of each: four', () => {
      const two = starts.slice(0, 2);
      expect(two).toHaveLength(2);

      // Each trail's round front shows its edge, the line covers it, and the round back shows it again.
      const times = two.flatMap((start) => [80, 96, 120, 144, 160].map((after) => start + after));
      const probe = edgesAt([960, 0], two, times);
      expectCrossings(probe, [
        [96, 120],
        [144, 160],
        [346, 370],
        [394, 410],
      ]);
      expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
      for (const near of [[950, 0], [970, 0], [960, 1]] satisfies Beside[]) {
        expect(worst({ near: edgesAt(near, two, everyTwo) })).toEqual({ beginnings: 4, endings: 4 });
      }
    });
  });

  describe('under one straight dotted line', () => {
    // The route is 480 px in 4 s, its trail 96 px. The pattern, 2 px drawn and 6 not, starts at the tail and moves with
    // it, 4 px from one frame to the next at 30 a second; round ends on a 2 px line add 1 px to both ends of each dot.
    // No dot starts before the tail, or at the head or past it, and one that the head cuts short ends there.
    const frameAt = (index: number): number => 2000 + (index * 100) / 3;
    const times = Array.from({ length: 9 }, (_, index) => frameAt(index));
    const movingTrail = (atMs: number): Trail => ({ tail: 0.12 * atMs - 96, head: 0.12 * atMs });
    const dotCovers = ({ tail, head }: Trail, along: number): boolean => {
      const from = tail + 8 * Math.max(Math.floor((along - tail + 1) / 8), 0);
      return from < head && along >= from - 1 && along <= Math.min(from + 2, head) + 1;
    };
    const edgeShows = (trail: Trail, along: number, dotted: boolean): boolean => {
      const covered = dotted ? dotCovers(trail, along) : strokeCovers(trail, 1, [along, 0]);
      return strokeCovers(trail, 15, [along, 0]) && !covered;
    };
    const edgeUnder = (along: number, dotted: boolean): readonly Sample[] =>
      times.map((atMs) => ({ atMs, strength: edgeShows(movingTrail(atMs), along, dotted) ? 1 : 0 }));

    it('shows past both ends of the trail, where the edge reaches and no dot can', () => {
      const trail = movingTrail(2000);
      expect(trail).toEqual({ tail: 144, head: 240 });
      const showsAt = (along: number): boolean => edgeShows(trail, along, true);
      // Before the tail: the edge begins at 129 and the first dot's round end at 143.
      expect([128, 129, 140, 142, 143, 147, 148].map(showsAt)).toEqual([false, true, true, true, false, false, true]);
      // By the head: the last dot's round end stops at 235, and the edge at 255.
      expect([231, 235, 236, 240, 247, 255, 256].map(showsAt)).toEqual([false, false, true, true, true, true, false]);
      // A head that cuts a dot short: its round end stops 1 px past the head.
      const cut: Trail = { tail: 144, head: 233 };
      expect([234, 234.5].map((along) => edgeShows(cut, along, true))).toEqual([false, true]);
    });

    it('is one to a count of the edge as it is drawn, while its gaps show it four times in 267 ms', () => {
      const drawn = times.map((atMs) => ({
        atMs,
        strength: strokeCovers(movingTrail(atMs), 15, [233, 0]) ? 1 : 0,
      }));
      expect(worst({ drawn })).toEqual({ beginnings: 1, endings: 0 });

      const probe = edgeUnder(233, true);
      expectCrossings(probe, [
        [frameAt(1), frameAt(2)],
        [frameAt(3), frameAt(4)],
        [frameAt(5), frameAt(6)],
        [frameAt(7), frameAt(8)],
      ]);
      expect(frameAt(8) - frameAt(0)).toBeCloseTo(266.667, 3);
      expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
      for (const near of [232, 234]) {
        expect(worst({ near: edgeUnder(near, true) })).toEqual({ beginnings: 4, endings: 4 });
      }
    });

    it('is none when the line over it is solid', () => {
      expect(worst({ probe: edgeUnder(233, false) })).toEqual({ beginnings: 0, endings: 0 });
    });
  });
});

/** Goes from one size to another, easing in and out as a square. */
function eased(from: number, to: number, share: number): number {
  return from + (to - from) * (share < 0.5 ? 2 * share ** 2 : 1 - 2 * (1 - share) ** 2);
}

/** A pop: up to twice the marker's size in half a second, and back in another. */
function popSize(sceneMs: number): number {
  if (sceneMs <= 500) return eased(1, 2, sceneMs / 500);
  return eased(2, 1, Math.min((sceneMs - 500) / 500, 1));
}

/** When a pulse in a pause of 4 s is done: on its next way up from half size, as it reaches its ordinary size. */
const PULSE_ENDS_MS = 4750 + 500 * Math.sqrt(1 / 6);

/** A pulse with a cycle of a second: up to twice the marker's size in a quarter, then down to half and up again. */
function pulseSize(sceneMs: number): number {
  if (sceneMs >= PULSE_ENDS_MS) return 1;
  if (sceneMs <= 250) return eased(1, 2, sceneMs / 250);
  const along = (sceneMs - 250) % 1000;
  return along <= 500 ? eased(2, 0.5, along / 500) : eased(0.5, 2, (along - 500) / 500);
}

/** How far a marker of ordinary size reaches from its middle, in pixels, and half its edge, which never grows. */
const MARKER = 8;
const MARKER_EDGE_HALF = 1;

/** The right side of a square marker's white edge, in pixels from its middle; its fill is as black as the ground. */
function squareEdge(atMs: number, size: number): Drawn {
  const side = MARKER * size;
  return { atMs, left: side - MARKER_EDGE_HALF, right: side + MARKER_EDGE_HALF, strength: 1, cameraX: 0 };
}

type Point = readonly [x: number, y: number];

/** A flag's outline at size 1, in shares of a marker's reach from its foot: the pole, then the pennant's four sides. */
const FLAG: readonly (readonly [Point, Point])[] = [
  [[0, 0], [0, -3]],
  [[0, -3], [1.5, -2.3]],
  [[1.5, -2.3], [1.2, -2]],
  [[1.2, -2], [0, -1.7]],
  [[0, -1.7], [0, -3]],
];

/** How far a point is from the nearest point of a straight line between two others. */
function farFrom([x, y]: Point, [[fromX, fromY], [toX, toY]]: readonly [Point, Point]): number {
  const [acrossX, acrossY] = [toX - fromX, toY - fromY];
  const share = ((x - fromX) * acrossX + (y - fromY) * acrossY) / (acrossX ** 2 + acrossY ** 2);
  const along = Math.min(Math.max(share, 0), 1);
  return Math.hypot(x - fromX - along * acrossX, y - fromY - along * acrossY);
}

/** What a place shows of a flag's white edge, the place given in pixels from the flag's foot. */
function flagEdgeAt([x, y]: Point, atMs: number, size: number): Sample {
  const reach = MARKER * size;
  const place: Point = [x / reach, y / reach];
  const nearest = Math.min(...FLAG.map((side) => farFrom(place, side))) * reach;
  return { atMs, strength: nearest <= MARKER_EDGE_HALF ? 1 : 0 };
}

/**
 * The inadequate count of an effect that changes a marker's size: one each time it begins to grow, at the first frame
 * that is larger than the one before. The size it starts at is not a growth, and a frame given twice is one frame.
 */
function growths(times: readonly number[], sizeAt: PlaceAt): readonly number[] {
  const frames = [...new Set(times)];
  const sizes = frames.map(sizeAt);
  const grew = (index: number): boolean => (sizes[index] ?? Number.NaN) > (sizes[index - 1] ?? Number.NaN);
  return frames.filter((_, index) => grew(index) && !grew(index - 1));
}

describe('one effect alone on a black marker with a white edge, on black', () => {
  describe('a pulse on a square, at double speed', () => {
    // Real time is half the scene's. The place is 10 px right of the middle, which the edge covers at 9/8 to 11/8 size.
    const sizeAt: PlaceAt = (atMs) => pulseSize(atMs * 2);
    const heldAt: PlaceAt = (atMs) => (atMs >= 125 && atMs <= 2125 ? 2 : sizeAt(atMs));
    // A little over a second: the fifth ending comes 1,015 ms after the arrival.
    const untilFifthEnds = Array.from({ length: 211 }, (_, index) => index * 5);
    const whole = Array.from({ length: 521 }, (_, index) => index * 5);
    const edge = (times: readonly number[], size: PlaceAt): readonly Drawn[] =>
      times.map((atMs) => squareEdge(atMs, size(atMs)));

    it('grows three times in the first second, while its edge passes a place five times in the fullest one', () => {
      expect(within(growths(untilFifthEnds, sizeAt), 0, SECOND_MS)).toBe(3);

      const probe = onScreen(10, edge(untilFifthEnds, sizeAt));
      expectCrossings(probe, [
        [35, 55],
        [240, 265],
        [490, 515],
        [740, 765],
        [990, 1015],
      ]);
      const { beginnings, endings } = eventsOf(probe);
      expect([beginnings, endings].map((times) => within(times, 0, SECOND_MS))).toEqual([5, 4]);
      expect(worst({ probe })).toEqual({ beginnings: 5, endings: 5 });
      for (const near of [9.5, 10.5]) {
        expect(worst({ near: onScreen(near, edge(untilFifthEnds, sizeAt)) })).toEqual({ beginnings: 5, endings: 5 });
      }
    });

    it('passes the place twice in all, and none more than twice in a second, when held from first peak to last', () => {
      expect([125, 2125].map(sizeAt)).toEqual([2, 2]);
      expect(pulseSize(PULSE_ENDS_MS - 0.001)).toBeCloseTo(1, 4);

      const probe = onScreen(10, edge(whole, heldAt));
      expectCrossings(probe, [
        [35, 55],
        [2240, 2265],
      ]);
      expect(worst({ probe })).toEqual({ beginnings: 1, endings: 1 });
      const everyTen = whole.filter((atMs) => atMs % 10 === 0);
      expect(worstAnywhere(edge(everyTen, sizeAt))).toEqual({ beginnings: 5, endings: 5 });
      expect(worstAnywhere(edge(everyTen, heldAt))).toEqual({ beginnings: 2, endings: 2 });
    });
  });

  describe('a pop, at normal speed', () => {
    const everyFour = Array.from({ length: 251 }, (_, index) => index * 4);

    it('grows once where a frame is given twice, as where it is given once', () => {
      expect(growths([0, 4, 8], popSize)).toEqual([4]);
      expect(growths([0, 4, 4, 8], popSize)).toEqual([4]);
    });

    it('grows once, while the edges of a flag pass a place four times and those of a square twice', () => {
      expect(growths(everyFour, popSize)).toEqual([4]);
      expect(growths(everyFour, () => 1)).toEqual([]);

      const flagAt = (place: Point): readonly Sample[] =>
        everyFour.map((atMs) => flagEdgeAt(place, atMs, popSize(atMs)));
      const probe = flagAt([4, -26]);
      expectCrossings(probe, [
        [120, 164],
        [328, 400],
        [604, 676],
        [840, 884],
      ]);
      expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
      for (const near of [[3, -26], [5, -26], [4, -25], [4, -27]] satisfies Point[]) {
        expect(worst({ near: flagAt(near) })).toEqual({ beginnings: 4, endings: 4 });
      }

      const square = everyFour.map((atMs) => squareEdge(atMs, popSize(atMs)));
      expectCrossings(onScreen(10, square), [
        [128, 220],
        [784, 876],
      ]);
      expect(worstAnywhere(square)).toEqual({ beginnings: 2, endings: 2 });
    });
  });
});

describe('what the limit does not cover', () => {
  // These two can flash by themselves, and the limit leaves them as they are: a shortfall that is said, not a proof
  // that they are safe. The list is the contract's, of what is counted; an element of any other name is left out of it.
  const COUNTED = ['area', 'effect', 'reveal', 'view', "line's added edge"];
  const counted = (samples: readonly Sample[]): readonly Sample[] =>
    samples.filter(({ element = '' }) => COUNTED.includes(element));
  const named = (samples: readonly Sample[], element: string): readonly Sample[] =>
    samples.map((sample) => ({ ...sample, element }));

  it('does not cover the lead by itself, going by turns between two places: seen four times, counted none', () => {
    // The lead reaches 8 px from its middle, and goes 60 px and back, twice.
    const frames = FRAMES.map((atMs): Drawn => {
      const middle = toAndFro(atMs, 0, 60);
      return { atMs, left: middle - 8, right: middle + 8, strength: 1, cameraX: 0 };
    });
    const probe = named(onScreen(30, frames), 'lead');
    expectCrossings(probe, [
      [80, 140],
      [280, 340],
      [480, 540],
      [680, 740],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
    for (const near of [20, 40]) {
      expect(worst({ near: onScreen(near, frames) })).toEqual({ beginnings: 4, endings: 4 });
    }

    expect(worst({ probe: counted(probe) })).toEqual({ beginnings: 0, endings: 0 });
    // The very same samples are four when they are any counted element's: it is the name that leaves them out.
    for (const element of ['area', 'effect', 'reveal', 'view', "line's added edge"]) {
      expect(worst({ probe: counted(named(probe, element)) })).toEqual({ beginnings: 4, endings: 4 });
    }
  });

  it('does not cover a black ordinary line with no edge: its trails are seen four times, and counted none', () => {
    // The four trails again, now black on white with nothing added: a place on the line sees each go by.
    const times = Array.from({ length: 101 }, (_, index) => index * 10);
    const lineAt = (place: Beside): readonly Sample[] =>
      times.map((atMs) => {
        const trails = [0, 250, 500, 750].map((startMs) => trailAt(atMs, startMs));
        const covered = trails.some((trail) => trail !== undefined && strokeCovers(trail, LINE_HALF, place));
        return { atMs, strength: covered ? 1 : 0, element: 'ordinary line' };
      });
    const probe = lineAt([960, 0]);
    expectCrossings(probe, [
      [100, 150],
      [350, 400],
      [600, 650],
      [850, 900],
    ]);
    expect(worst({ probe })).toEqual({ beginnings: 4, endings: 4 });
    for (const near of [[950, 0], [970, 0], [960, 1]] satisfies Beside[]) {
      expect(worst({ near: lineAt(near) })).toEqual({ beginnings: 4, endings: 4 });
    }

    expect(worst({ probe: counted(probe) })).toEqual({ beginnings: 0, endings: 0 });
    expect(worst({ probe: counted(named(probe, "line's added edge")) })).toEqual({ beginnings: 4, endings: 4 });
  });
});
