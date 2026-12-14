// CORE-04.11: a timeline's lines by the point at each end, and its points in the order the core's timing reaches
// them: what a feature needs to work a figure out per point in one pass each way, from the times alone. The markers and
// the labels each carried this text, the same to the byte (D148); the core is the only place two features may share
// code. It reads a made timeline, never the route or a clock: `pass` in ./timeline.ts and `runsOf` in ./shape.ts build
// the like from the walk, before any time is known, and stay their own.
import type { Timeline } from './timeline';

type Times = Pick<Timeline, 'lines' | 'points'>;

/** One walked line's times, as a timeline holds them. */
export type LineTime = Times['lines'][number];

/** Each point's lines out, as `linesOf` gives them. */
export type Outs = ReadonlyMap<string, readonly LineTime[]>;

/** A line's moving time. */
export const durationOf = (line: LineTime) => line.arriveMs - line.departMs;

/** Each point's lines: the one the lead arrives by (at a join the latest in, as its own arrival is), and those out. */
export function linesOf(times: Times) {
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
export function orderOf(times: Times, outs: Outs): string[] {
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
