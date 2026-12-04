// CORE-04 stage 5b-2: how solid a stop's label is under `fade in` and `fade in and out`, from the plan's P2 alone: when the lead walks each
// line and the pauses it takes. Ported from v3's getTextVisibility (v3/src/services/TextLabelService.js:319–405), as
// renderLabel hands it its figures (v3/src/services/RenderingService.js:2536–2556): the lead's progress along the path
// against the stop's, which stands still in a pause, and a fade of 500 ms as a share of the walk's moving time (D203). Progress
// times the way's moving time is the lead's moving ms, which v4's timeline holds as each line's depart and arrive, so
// the fade is worked in content ms. It reads no clock: every point's figures are worked out in one pass each way over the
// points, in the order the core's timing reaches them, once for a timeline (the labels keep it while the timeline is
// unchanged, CORE-15 stage 2); at a moment, how far the lead has walked is one more pass each way, and each stop's
// opacity is then read off them. Written for the labels alone: one feature never reaches another's code (D148).
import type { Timeline } from '../../../core/timing/timeline';

/** v3's TEXT_LABEL.FADE_DURATION (v3/src/config/constants.js:410), a share of the walk's moving time (D203). */
const FADE_MS = 500;

/** v3's base timeline when there is none (RenderingService.js:2546): here, a walk with no moving time. */
const NO_BASE_MS = 10_000;

/** v3's first stop: one whose progress is at most this share of the way (TextLabelService.js:341). */
const FIRST = 0.001;

/** v3's Easing.cubicOut (v3/src/utils/Easing.js:30–33). */
const cubicOut = (t: number) => (t - 1) ** 3 + 1;

/** v3's Easing.quadIn (Easing.js:17–19). */
const quadIn = (t: number) => t * t;

/** The fade out, `pastMs` on from where it starts (TextLabelService.js:369–376, 391–399). */
const fadeOut = (pastMs: number, windowMs: number) => (pastMs >= windowMs ? 0 : quadIn(1 - pastMs / windowMs));

/** The appearances that change over time; `on` and `off` need no timing. */
export type Fade = 'fade in' | 'fade in and out';

type Times = Pick<Timeline, 'start' | 'lines' | 'points' | 'endMs'>;
type LineTime = Times['lines'][number];
type Outs = ReadonlyMap<string, readonly LineTime[]>;

const durationOf = (line: LineTime) => line.arriveMs - line.departMs;

/** How far into a line the lead is at `t`, in moving ms: none before it departs, the whole line once it arrives. */
const intoLine = (line: LineTime, t: number) => Math.min(Math.max(0, t - line.departMs), durationOf(line));

/** Each point's lines: the one the lead arrives by (at a join the latest in, as its own arrival is), and those out. */
function linesOf(times: Times) {
  const into = new Map<string, LineTime>();
  const outs = new Map<string, LineTime[]>();
  for (const line of times.lines) {
    if (!into.has(line.to) && line.arriveMs === times.points.get(line.to)?.arriveMs) into.set(line.to, line);
    const out = outs.get(line.from);
    if (out === undefined) outs.set(line.from, [line]);
    else out.push(line);
  }
  return { into, outs };
}

/**
 * The points in the order the core's timing reaches them, each after every line into it (as `pass` in
 * src/core/timing/timeline.ts), whatever the walk's depth-first order of lines: so a join comes after its every line
 * in, and what follows it after the join. A point on a loop, which the core never times, is left out.
 */
function orderOf(times: Times, outs: Outs): string[] {
  const waiting = new Map<string, number>();
  for (const line of times.lines) waiting.set(line.to, (waiting.get(line.to) ?? 0) + 1);
  const ends = new Set([...times.points.keys(), ...times.lines.map((line) => line.from)]);
  const ready = [...ends].filter((id) => !waiting.has(id));
  const order: string[] = [];
  for (let at = ready.pop(); at !== undefined; at = ready.pop()) {
    order.push(at);
    for (const line of outs.get(at) ?? []) {
      const left = (waiting.get(line.to) ?? 1) - 1;
      waiting.set(line.to, left);
      if (left === 0) ready.push(line.to);
    }
  }
  return order;
}

/** What a pass over the points reads at a moment: a point's line, and the place of the point at that line's other end. */
interface Step {
  readonly line: LineTime | undefined;
  readonly other: number;
}

/** A point's figures that no moment changes, and its places in the passes each way at a moment. */
interface Still {
  /** The moving time back to the start, along the line the lead arrives by at each point: v3's stop progress. */
  readonly backMs: number;
  /** The moving time on along its first lines out to their end: with the moving time back, v3's path duration. */
  readonly onMs: number;
  readonly forward: number;
  readonly backward: number;
}

/**
 * Once for a timeline, forward over the points then back: each one's moving time back, along the line the lead arrives
 * by, and on, along its first lines out; and the steps a moment's passes walk.
 */
function stillOf(times: Times, into: ReadonlyMap<string, LineTime>, outs: Outs, order: readonly string[]) {
  const back = new Map<string, { readonly backMs: number; readonly at: number }>();
  const forward: Step[] = [];
  for (const id of order) {
    const line = id === times.start ? undefined : into.get(id);
    const from = line === undefined ? undefined : back.get(line.from);
    const backMs = line === undefined ? 0 : (from?.backMs ?? 0) + durationOf(line);
    back.set(id, { backMs, at: forward.length });
    forward.push({ line, other: from?.at ?? -1 });
  }
  const on = new Map<string, { readonly onMs: number; readonly at: number }>();
  const backward: Step[] = [];
  for (const id of [...order].reverse()) {
    const first = outs.get(id)?.[0];
    const next = first === undefined ? undefined : on.get(first.to);
    on.set(id, { onMs: first === undefined ? 0 : durationOf(first) + (next?.onMs ?? 0), at: backward.length });
    backward.push({ line: first, other: next?.at ?? -1 });
  }
  const still = new Map<string, Still>();
  for (const [id, { backMs, at }] of back) {
    const ahead = on.get(id);
    still.set(id, { backMs, onMs: ahead?.onMs ?? 0, forward: at, backward: ahead?.at ?? -1 });
  }
  return { still, forward, backward };
}

/** Forward over the points at `t`: how much of each one's moving time back the lead has walked, standing still in a pause. */
function walkedOf(steps: readonly Step[], t: number): Float64Array {
  const walked = new Float64Array(steps.length);
  steps.forEach(({ line, other }, at) => {
    if (line !== undefined) walked[at] = (other < 0 ? 0 : (walked[other] ?? 0)) + intoLine(line, t);
  });
  return walked;
}

/** Back over the points at `t`: how much of each one's moving time on the lead has walked since it left: a pause stands still. */
function movedOf(steps: readonly Step[], t: number): Float64Array {
  const moved = new Float64Array(steps.length);
  steps.forEach(({ line, other }, at) => {
    if (line === undefined) return;
    const sinceMs = intoLine(line, t);
    moved[at] = t >= line.arriveMs ? sinceMs + (other < 0 ? 0 : (moved[other] ?? 0)) : sinceMs;
  });
  return moved;
}

/**
 * The walk's moving time: the base timeline less its pauses, the ms in which some line of the walk is being walked. On
 * one straight route it is the sum of the lines; on a fork, the ways walked side by side count once, and a join's
 * wait for its latest line in is moving on that line, not a pause. Once for a timeline: its lines sorted by departure.
 */
function movingOf(times: Times): number {
  const spans = times.lines.map((line) => [line.departMs, line.arriveMs] as const).sort(([a], [b]) => a - b);
  let movingMs = 0;
  let reachedMs = -Infinity;
  for (const [departMs, arriveMs] of spans) {
    const fromMs = Math.max(departMs, reachedMs);
    if (arriveMs > fromMs) movingMs += arriveMs - fromMs;
    reachedMs = Math.max(reachedMs, arriveMs);
  }
  return movingMs;
}

/** A stop's label opacity at a moment, from 0 to 1, under a fade. */
export type OpacityOf = (pointId: string, fade: Fade) => number;

/**
 * The stops' fades for one timeline, set up once: then, at each moment `t`, each stop's label opacity under a fade. The
 * set-up is kept by the labels while the timeline is unchanged (CORE-15, stage 2); a moment's own work is a pass each
 * way over the points, made when a stop first asks, and then a stop's opacity is a few reads of them.
 */
export function fadesSetUp(times: Times): (t: number) => OpacityOf {
  const { into, outs } = linesOf(times);
  const order = orderOf(times, outs);
  const { still, forward, backward } = stillOf(times, into, outs, order);
  // v3's base timeline was the lead's own walk with its pauses in (v3/src/utils/branchTiming.js:107), so a pause shortened
  // every fade: 312 ms on a 10-second walk with 6 seconds of pauses. The owner chose 500 ms of the lead's moving whatever
  // the pauses (D203, CORE-14), read as the walk's moving time alone (D318): a route with no pause is as v3 drew it.
  const baseMs = movingOf(times) || NO_BASE_MS;
  return (t) => {
    let passes: { readonly walked: Float64Array; readonly moved: Float64Array } | undefined;
    return (pointId, fade) => {
      const point = still.get(pointId);
      // A stop the walk never reaches is as one not yet reached (D136): hidden.
      if (point === undefined) return 0;
      passes ??= { walked: walkedOf(forward, t), moved: movedOf(backward, t) };
      const { backMs, onMs } = point;
      const walkedMs = passes.walked[point.forward] ?? 0;
      const movedMs = passes.moved[point.backward] ?? 0;
      // The moving time of the stop's own way, v3's path duration: on a straight route, the whole walk's.
      const wayMs = backMs + onMs;
      const windowMs = (FADE_MS * wayMs) / baseMs;
      const out = fade === 'fade in and out' && movedMs > 0;
      // v3's first stop shows from the start (:344–347); under fade in and out it fades out as the lead's progress from
      // the start of the way passes, not from the stop (:365–378).
      if (backMs <= FIRST * wayMs) return out ? fadeOut(backMs + movedMs, windowMs) : 1;
      const toGoMs = backMs - walkedMs;
      // Hidden before the window, then the fade in (:349–356 and :381–390), then whole once the lead is there and over
      // its pause; under fade in and out, out as it moves on (:391–399). A last stop stays whole (v3's fallback, :401–404).
      if (toGoMs >= windowMs) return 0;
      if (toGoMs > 0) return cubicOut(1 - toGoMs / windowMs);
      return out ? fadeOut(movedMs, windowMs) : 1;
    };
  };
}
