// CORE-13 stage 2 (D294): v3's wavy (`squiggle`) line shape and a randomised one under v3's name (v3's are
// v3/src/services/PathCalculator.js:171–300, applyPathShapes), laid across a line's drawn curve once the curve is sampled. A module of its own beside path.ts,
// not in it: the curve stays a function of a run's points alone, and a line's shape is a second, separate step that
// src/core/timing/shape.ts applies line by line, so a route whose lines are all plain draws byte for byte as before.
// Pure: a line's shape is a function of its samples, the image's aspect, its look and a seed worked out from its own
// saved inputs (`shapeSeed`), never of a clock, a random number, a host object or edit history. Five changes from v3,
// each held by a test: the wave is placed by distance along the line, never by sample index; the randomised line is
// zero at both ends, as the wavy one is, so each line keeps its two authored ends; its seed comes from the line itself
// (v3 summed every stop into one seed, :176–180); the swing is across the curve in image widths, so it is as tall
// whichever way the line runs (v3 swung by a share of each axis, :234); and the randomised line is v4's own, a smooth
// curve eased through 2 × frequency seeded points, where v3 shook every point of the line by its own value
// (:278–290); the owner chose to keep v4's smooth curve on 3 Dec 2026 (D307). The waves are capped at
// floor(samples / SAMPLES_PER_WAVE), and a shaped line's samples are its own (CORE-13.5, D316, replacing D306): its piece
// of the curve, drawn from its two ends and the stop on each side, sampled apart from its run
// (src/core/timing/shape.ts, `ownSamples`), so moving another stop of the run, or adding lines, leaves its waves and
// wobble as they were.
import { item } from './item';
import { widthsBetween, type ImagePoint } from './units';

/** A line's shape: the choices LINE_SETTINGS.shape declares (src/core/config/settings.ts). */
export type Shape = 'line' | 'squiggle' | 'randomised';

export interface ShapeLook {
  readonly shape: Shape;
  /** How far the line swings to each side of its curve, in percent of the image's width (LINE_SETTINGS.amplitude). */
  readonly amplitude: number;
  /** Whole waves on the line (LINE_SETTINGS.frequency). */
  readonly frequency: number;
}

export interface ShapedLine {
  /** The samples with the shape laid on them; the first and last are the samples' first and last, the same objects. */
  readonly samples: readonly ImagePoint[];
  /** The shaped samples' length over the plain ones', in image widths: 1 for a line left plain. */
  readonly stretch: number;
}

/**
 * The fewest sample intervals one wave is drawn with. A line too short for its waves at this density draws as many
 * whole waves as fit, and plain if not one fits: a line of a few samples cannot show a wave, only a jagged edge.
 */
export const SAMPLES_PER_WAVE = 8;

/**
 * A line's seed: a 32-bit FNV-1a hash of its id and its two saved ends' positions, from `from` to `to`. Only these,
 * so moving one stop changes the seed of the lines touching it and of no other. Numbers are written as JavaScript
 * writes them (the shortest text that reads back to the same number), the same on every engine.
 */
export function shapeSeed(lineId: string, from: ImagePoint, to: ImagePoint): number {
  const key = `${lineId}|${from.x}|${from.y}|${to.x}|${to.y}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** The randomised line's turning values, two to a wave: zero at both ends, between −1 and 1 in between (mulberry32). */
function knotsOf(seed: number, waves: number): number[] {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  const knots = [0];
  for (let j = 1; j < 2 * waves; j += 1) knots.push(next() * 2 - 1);
  knots.push(0);
  return knots;
}

/**
 * The line's swing at `t`, its share of the line's length from its saved `from` end (0 to 1), as a share of the
 * amplitude: zero at both ends. Wavy is v3's `sin` over whole waves (PathCalculator.js:268–269). Randomised eases from
 * one seeded value to the next, two to a wave, so `frequency` means about as many wobbles as the wavy line's waves.
 */
export function swingAt(shape: Shape, waves: number, seed: number): (t: number) => number {
  if (shape === 'line' || waves < 1) return () => 0;
  if (shape === 'squiggle') return (t) => Math.sin(2 * Math.PI * waves * t);
  const knots = knotsOf(seed, waves);
  const pieces = 2 * waves;
  return (t) => {
    const at = Math.min(Math.max(t, 0), 1) * pieces;
    const j = Math.min(Math.floor(at), pieces - 1);
    const ease = (1 - Math.cos(Math.PI * (at - j))) / 2;
    return item(knots, j) + (item(knots, j + 1) - item(knots, j)) * ease;
  };
}

/**
 * The line's samples, given from its saved `from` end, with its shape laid across them: each inner sample moved
 * along the curve's normal (from its two neighbours, as v3 does, :245–252) by the swing at its share of the line's
 * plain length. The two ends are kept exactly. An aspect that is not a positive finite number is read as 1, as
 * `calculatePath` reads it.
 */
export function shapeLine(
  samples: readonly ImagePoint[],
  aspect: number,
  look: ShapeLook,
  seed: number,
): ShapedLine {
  const plain = { samples, stretch: 1 };
  const last = samples.length - 1;
  const waves = Math.min(look.frequency, Math.floor(last / SAMPLES_PER_WAVE));
  if (look.shape === 'line' || waves < 1) return plain;
  const tall = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const along = [0];
  for (let i = 1; i <= last; i += 1) {
    along.push(item(along, i - 1) + widthsBetween(item(samples, i - 1), item(samples, i), tall));
  }
  const total = item(along, last);
  if (!(total > 0)) return plain;
  const swing = swingAt(look.shape, waves, seed);
  const reach = look.amplitude / 100;
  const shaped = samples.map((point, i) => {
    if (i === 0 || i === last) return point;
    const [a, b] = [item(samples, i - 1), item(samples, i + 1)];
    const [dx, dy] = [b.x - a.x, (b.y - a.y) * tall];
    const span = Math.hypot(dx, dy);
    if (!(span > 0)) return point;
    const by = reach * swing(item(along, i) / total);
    return { x: point.x - (dy / span) * by, y: point.y + ((dx / span) * by) / tall };
  });
  let length = 0;
  for (let i = 1; i <= last; i += 1) length += widthsBetween(item(shaped, i - 1), item(shaped, i), tall);
  return { samples: shaped, stretch: length / total };
}
