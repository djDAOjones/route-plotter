// FEAT-04 stage 1: the crowd's one source of variety, v3's seeded hash (v3/src/services/SwarmEngine.js:221), ported to
// the bit. Everything that differs between two dots is a draw from it, so a frame needs no memory of an earlier one.
// Every draw is keyed by the crowd's seed, the dot and a channel. A channel of 0 or more is a choice of way: 0 picks
// the start, 1 onwards the way taken at each fork. A negative one is a number of the dot's own, as in v3 (:54–57).

/** The channel of a dot's place in the release (v3's CHANNEL_ONSET). */
export const RELEASE_CHANNEL = -1;

/** A number from 0 up to but not including 1, the same on every machine for the same seed, dot and channel. */
export function draw(seed: number, dot: number, channel: number): number {
  let h = (seed ^ 0x811c9dc5) >>> 0;
  h = (Math.imul(h, 0x01000193) ^ (dot >>> 0)) >>> 0;
  h = (Math.imul(h, 0x01000193) ^ (channel >>> 0)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) / 0x100000000;
}
