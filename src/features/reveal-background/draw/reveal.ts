// FEAT-03: what Reveal background paints into the background mask, the surface the background is then drawn through:
// opaque uncovers, untouched hides. It only ever adds, under the ordinary composite, so the shapes of two branches, or
// of two routes on the one surface, uncover all that either does; soft shapes over each other build up toward solid, as
// v3's did. It is drawn under the frame's one transform and sets none, so it stays on the lead under any view (v3's
// DEF-27). Stage 1 drew the shape at each head; stage 2 adds what stays behind the lead, under it.
import type { Drawings } from '../../../adapters/render/layers';
import type { DrawContext } from '../../../adapters/render/context';
import { imageToCanvas, type ImageBounds } from '../../../core/geometry/transform';
import { headingAngle, type Heading } from '../../../core/timing/heading';
import { revealRadii, type Reveal } from '../model/reveal';

type Radii = NonNullable<ReturnType<typeof revealRadii>>;
type Passed = NonNullable<Reveal['passed']>;
type Place = Reveal['heads'][number]['at'];

/** The directions a view has looked since it was last stamped, in unbroken radians, `last` the latest of them. */
interface Sweep {
  readonly low: number;
  readonly high: number;
  readonly last: number;
}

/**
 * How far apart what stays is stamped, as a share of the shape's radius. A soft edge hides the joins between stamps, so
 * the softer the shape the fewer it needs, and fewer build up less. A hard view needs the most, since its two far
 * corners leave teeth between one stamp and the next.
 */
export function stampStep({ across, softness }: Pick<Reveal, 'across' | 'softness'>): number {
  return across === 'diagonal' ? Math.max(1 / 64, softness / 16) : Math.max(1 / 8, softness / 2);
}

/** The aims swept so far with one more, reached the short way round; an aim that is no angle changes nothing. */
function swept(sweep: Sweep | null, angle: number): Sweep | null {
  if (!Number.isFinite(angle)) return sweep;
  if (sweep === null) return { low: angle, high: angle, last: angle };
  const turn = angle - sweep.last;
  const last = sweep.last + Math.atan2(Math.sin(turn), Math.cos(turn));
  return { low: Math.min(sweep.low, last), high: Math.max(sweep.high, last), last };
}

/** One shape: a disc, or with `aims` a slice as wide as every way it has looked, `halfAngle` more to each side. */
function stamp(
  context: DrawContext,
  { x, y }: Place,
  radii: Radii,
  weight: number,
  halfAngle: number,
  aims: Sweep | null,
) {
  // A gradient about a place that is not a number throws, and would cost the frame its other shapes.
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const edge = context.createRadialGradient(x, y, radii.inner, x, y, radii.outer);
  edge.addColorStop(0, weight < 1 ? `rgba(255, 255, 255, ${String(weight)})` : 'white');
  edge.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = edge;
  context.beginPath();
  if (aims === null) {
    context.arc(x, y, radii.outer, 0, Math.PI * 2);
  } else {
    context.moveTo(x, y);
    context.arc(x, y, radii.outer, aims.low - halfAngle, aims.high + halfAngle);
    context.closePath();
  }
  context.fill();
}

/** A hard spotlight's whole trail: one round-ended stroke as wide as itself, along each line as far as the lead is. */
function strokePassed(
  context: DrawContext,
  { lines }: Extract<Passed, { form: 'stroke' }>,
  bounds: ImageBounds,
  outer: number,
) {
  context.beginPath();
  for (const { samples, upTo } of lines) {
    const end = upTo * (samples.length - 1);
    samples.slice(0, Math.floor(end) + 1).forEach((sample, i) => {
      const { x, y } = imageToCanvas(bounds, sample);
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    const [a, b] = [samples[Math.floor(end)], samples[Math.floor(end) + 1]];
    if (a === undefined || b === undefined) continue;
    const part = end - Math.floor(end);
    const { x, y } = imageToCanvas(bounds, { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part });
    context.lineTo(x, y);
  }
  context.strokeStyle = 'white';
  context.lineWidth = outer * 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();
}

/**
 * Any other shape that stays, stamped at every so-manyth mark. Which marks are stamped goes by their number along the
 * walk, never by where the lead is, so the stamps stand still as it moves on. A view's stamp takes in every way the
 * lead has looked since the one before, on this line or on the one it came in by, so a turn leaves no gap. Gives, for
 * each line, what its view has looked at since its last stamp: the head at its end takes that in.
 */
function stampPassed(
  context: DrawContext,
  { strands, spacing }: Extract<Passed, { form: 'marks' }>,
  value: Reveal,
  bounds: ImageBounds,
  radii: Radii,
): readonly (Sweep | null)[] {
  const stride = Math.max(1, Math.floor((radii.outer * stampStep(value)) / (spacing * bounds.width)));
  const ends: (Sweep | null)[] = [];
  for (const { marks, follows } of strands) {
    let aims = follows === null ? null : (ends[follows] ?? null);
    for (const { n, at, heading, weight } of marks) {
      aims = aimed(aims, heading, bounds);
      if (n % stride !== 0) continue;
      stamp(context, imageToCanvas(bounds, at), radii, weight, value.halfAngle, aims);
      aims = aims === null ? null : { low: aims.last, high: aims.last, last: aims.last };
    }
    ends.push(aims);
  }
  return ends;
}

/** The aims with a heading's added; a spotlight has no heading, and so no aims. */
function aimed(aims: Sweep | null, heading: Heading | null, bounds: ImageBounds): Sweep | null {
  return heading === null ? null : swept(aims, headingAngle(heading, bounds));
}

/** The feature's drawing, in the background mask alone: what stays behind the lead, then a shape at each head. */
export const REVEAL_BACKGROUND_DRAWINGS: Drawings<Reveal> = {
  backgroundMask(context, value, frame) {
    const radii = revealRadii(value, frame.size);
    if (radii === null) return;
    const { bounds } = frame;
    const { passed } = value;
    let ends: readonly (Sweep | null)[] = [];
    if (passed?.form === 'stroke') strokePassed(context, passed, bounds, radii.outer);
    if (passed?.form === 'marks') ends = stampPassed(context, passed, value, bounds, radii);
    value.heads.forEach(({ at, heading }, i) => {
      const strand = passed?.form === 'marks' ? (passed.heads[i] ?? null) : null;
      const aims = aimed(strand === null ? null : (ends[strand] ?? null), heading, bounds);
      if (heading !== null && aims === null) return;
      stamp(context, imageToCanvas(bounds, at), radii, 1, value.halfAngle, aims);
    });
  },
};
