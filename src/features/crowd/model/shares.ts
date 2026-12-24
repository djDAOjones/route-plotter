// FEAT-04 stage 1: weights turned into shares, for starts and for the ways on at a fork alike, ported from v3's
// graphRouting.js (:41–106) and SwarmEngine.js (:1433, :1461). One change: the way back along the line a dot came by is
// left out as the choice is made, in no more steps than any other choice, however many lines meet at the point
// (CROWD-05.2: v3 filtered every line of the network at every step).
import { item } from '../../../core/geometry/item';

/** What a weight that is not a positive number counts as: v3's least weight, so no line is ever closed by accident. */
const LEAST_WEIGHT = 0.01;

const usable = (weight: number) => (Number.isFinite(weight) && weight > 0 ? weight : LEAST_WEIGHT);

/** Each weight's exact share of them all, 0 to 1. Scaled by the largest first, so huge weights cannot overflow. */
export function sharesOf(weights: readonly number[]): number[] {
  const scaled = scaledBy(weights);
  const total = scaled.reduce((sum, weight) => sum + weight, 0);
  return scaled.map((weight) => weight / total);
}

function scaledBy(weights: readonly number[]): number[] {
  const sound = weights.map(usable);
  const largest = sound.reduce((most, weight) => Math.max(most, weight), 0);
  return sound.map((weight) => weight / largest);
}

/**
 * Shares as whole percentages that always add up to 100: each rounded down, then what is left given one each to the
 * largest remainders, the earlier first where two are equal.
 */
export function percentsOf(shares: readonly number[]): number[] {
  const percents = shares.map((share) => Math.floor(share * 100));
  const left = 100 - percents.reduce((sum, percent) => sum + percent, 0);
  const ranked = shares
    .map((share, index) => ({ index, rest: share * 100 - item(percents, index) }))
    .sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (const { index } of ranked.slice(0, left)) percents[index] = item(percents, index) + 1;
  return percents;
}

/** A choice among weighted options, made ready once so that each dot's pick takes few steps. */
export interface Choice {
  readonly count: number;
  /**
   * Running sums of the options' scaled weights from the first (`before[i]` is all those ahead of option `i`) and from
   * the last (`after[i]` is option `i` and all behind it), or null when every weight is equal. Two sums, so that an
   * option left out takes nothing from the precision of the rest, however heavy it is.
   */
  readonly sums: { readonly before: Float64Array; readonly after: Float64Array } | null;
}

/** The weighted options as a `Choice`. */
export function choiceOf(weights: readonly number[]): Choice {
  const count = weights.length;
  const scaled = scaledBy(weights);
  if (scaled.every((weight) => weight === scaled[0])) return { count, sums: null };
  const [before, after] = [new Float64Array(count + 1), new Float64Array(count + 1)];
  for (let i = 0; i < count; i += 1) before[i + 1] = item(before, i) + item(scaled, i);
  for (let i = count - 1; i >= 0; i -= 1) after[i] = item(after, i + 1) + item(scaled, i);
  return { count, sums: { before, after } };
}

/** The first index from `low` to `high` for which `past` holds, or `high`. */
function firstPast(low: number, high: number, past: (index: number) => boolean): number {
  let [from, to] = [low, high];
  while (from < to) {
    const middle = (from + to) >> 1;
    if (past(middle)) to = middle;
    else from = middle + 1;
  }
  return from;
}

/**
 * The option a draw `r` (0 up to 1) falls on, never `without`; -1 when nothing is left to choose. Equal weights are cut
 * into equal parts by multiplying, not by summing, so a draw on a boundary falls where v3's did.
 */
export function choose(choice: Choice, r: number, without = -1): number {
  const { count, sums } = choice;
  const left = without < 0 ? count : count - 1;
  if (left <= 0) return -1;
  if (sums === null) {
    const at = Math.min(left - 1, Math.floor(r * left));
    return without >= 0 && at >= without ? at + 1 : at;
  }
  const { before, after } = sums;
  const split = without < 0 ? count : without;
  const [ahead, behind] = [item(before, split), without < 0 ? 0 : item(after, split + 1)];
  const target = r * (ahead + behind);
  if (split > 0 && (target < ahead || split === count - 1 || split === count)) {
    return firstPast(0, split - 1, (i) => target < item(before, i + 1));
  }
  const rest = behind - (target - ahead);
  return firstPast(split + 1, count - 1, (i) => rest > item(after, i + 1));
}
