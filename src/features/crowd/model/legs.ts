// FEAT-04 stage 1: a dot's route through the forks. The network's ways are joined into legs, each a run of ways with
// nothing to choose between, so a dot steps from fork to fork, not from point to point. v3 drew a number at every
// point it passed, and stopped a dot after 2,048 of them (SwarmEngine.js:90, :1254); there a bend was part of its line,
// while in v4 it is a point, so the same rule would send every dot another way when a bend was added, and stop dots
// short on a long winding route. Here a number is drawn only where there is something to choose.
import { item } from '../../../core/geometry/item';
import { draw } from './hash';
import type { Network, WaysOn } from './network';
import { choose } from './shares';

/** A run of ways with nothing to choose between, so a dot on it needs no number drawn until its far end. */
export interface Leg {
  /** The ways it runs along, by their numbers in `Network.ways`, in order; never none. */
  readonly ways: readonly number[];
  /** The point it runs to. */
  readonly to: string;
  /**
   * What comes next: a fork, whose option `without` is the dot's own way back (-1 where that is not one of them); one
   * leg and no other; or nothing, where the journey ends.
   */
  readonly next:
    | { readonly fork: WaysOn; readonly without: number }
    | { readonly leg: number }
    | null;
  /** Whether a dot on it can still come to an end. */
  readonly reachesEnd: boolean;
}

/** All of a network's legs, which a dot steps along from fork to fork. */
export interface Legs {
  readonly network: Network;
  readonly legs: readonly Leg[];
  /** For each way, the leg that begins with it, or -1 where none does. */
  readonly beginning: Int32Array;
  /** For each leg, the one that follows it, or `ENDS` or `FORKS`: `Leg.next` in short, for the walk's inner loop. */
  readonly follows: Int32Array;
}

/** What `follows` has for a leg whose far point ends the journey. */
export const ENDS = -1;
/** What `follows` has for a leg whose far point is a fork, where a number is drawn. */
export const FORKS = -2;

/** What a dot may do on reaching a way's far point: nothing at an end, one way on, or a fork. */
type Onward = { readonly fork: WaysOn; readonly without: number } | { readonly way: number } | null;

function onwardFrom({ ways, on, ends }: Network, way: number): Onward {
  const { to, back } = item(ways, way);
  const out = on.get(to);
  if (out === undefined || ends.has(to)) return null;
  const without = back < 0 ? -1 : out.ways.indexOf(back);
  const [first, second] = [item(out.ways, 0), out.ways[1]];
  if (second === undefined) return { way: first };
  if (without >= 0 && out.ways.length === 2) return { way: first === back ? second : first };
  return { fork: out, without };
}

/**
 * Every leg of the network. One begins with each way out of a start, each way that can be chosen at a fork, and each
 * way that dots reach from more than one other with nothing to choose; so each way is in one leg at most, and a ring
 * always holds the beginning of one.
 */
export function legsOf(network: Network): Legs {
  const { ways, on, starts, reachesEnd } = network;
  const onward = ways.map((_, way) => onwardFrom(network, way));
  const begins = new Uint8Array(ways.length);
  const reachedFrom = new Uint32Array(ways.length);
  const forks = new Set<WaysOn>();
  for (const id of starts) for (const way of on.get(id)?.ways ?? []) begins[way] = 1;
  for (const each of onward) {
    if (each === null) continue;
    if ('fork' in each) forks.add(each.fork);
    else reachedFrom[each.way] = item(reachedFrom, each.way) + 1;
  }
  for (const fork of forks) for (const way of fork.ways) begins[way] = 1;
  const heads = ways.flatMap((_, way) => (item(begins, way) === 1 || item(reachedFrom, way) > 1 ? [way] : []));
  const beginning = new Int32Array(ways.length).fill(-1);
  heads.forEach((way, leg) => {
    beginning[way] = leg;
  });
  const legs = heads.map((head): Leg => {
    const run = [head];
    let last = head;
    let then = item(onward, last);
    while (then !== null && 'way' in then && item(beginning, then.way) < 0) {
      last = then.way;
      run.push(last);
      then = item(onward, last);
    }
    const next = then !== null && 'way' in then ? { leg: item(beginning, then.way) } : then;
    return { ways: run, to: item(ways, last).to, next, reachesEnd: item(reachesEnd, head) };
  });
  const follows = Int32Array.from(legs, ({ next }) => (next === null ? ENDS : 'leg' in next ? next.leg : FORKS));
  return { network, legs, beginning, follows };
}

/**
 * How far apart two journeys' channels are: more than the forks any one journey passes, so each of a dot's journeys
 * draws its own start and its own ways, and none reads another's.
 */
const JOURNEY_CHANNELS = 0x10000;

/** The start a dot sets off from on one of its journeys (0 the first), by its place in `Network.starts`; -1, none. */
export function startFor({ network }: Legs, seed: number, dot: number, journey: number): number {
  return choose(network.startChoice, draw(seed, dot, journey * JOURNEY_CHANNELS));
}

/** The leg a dot leaves a start by, or -1 where no way leads on. The start's own fork is always choice 1. */
export function firstLeg(map: Legs, start: number, seed: number, dot: number, journey: number): number {
  const out = map.network.on.get(item(map.network.starts, start));
  if (out === undefined) return -1;
  return item(map.beginning, item(out.ways, choose(out.choice, draw(seed, dot, journey * JOURNEY_CHANNELS + 1))));
}

/**
 * The leg a dot takes after `leg`, or -1 where its journey ends. `fork` numbers the forks it has passed since its
 * start's, from 2, and goes up only where `leg.next` is one.
 */
export function legAfter(map: Legs, leg: Leg, seed: number, dot: number, journey: number, fork: number): number {
  const { next } = leg;
  if (next === null) return -1;
  if ('leg' in next) return next.leg;
  const { ways, choice } = next.fork;
  const at = choose(choice, draw(seed, dot, journey * JOURNEY_CHANNELS + fork), next.without);
  // Read here and not by `item`: this is the walk's inner loop, and `item`, which reads every kind of list, is slow.
  return map.beginning[ways[at] ?? -1] ?? -1;
}
