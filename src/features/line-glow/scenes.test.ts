// FEAT-09: what the edge's recordings show, read out of them. src/player/featureScenes.test.ts holds each recording
// equal to what the real composer draws, line for line; this file asks of the same frames what the feature promises:
// each run of the edge is a run of its own route's line, at that line's own width, and the edge is drawn before every
// line of the scene. It covers these three scenes at their five moments; ./model/lineGlow.test.ts holds the edge to the
// line in every appearance.
import { describe, expect, test } from 'vitest';
import { newRoute } from '../../core/model/scene';
import { check } from '../../core/schema/check';
import { LINE_GLOW } from './model/lineGlow';
import { SCENES } from './scenes';

const RECORDINGS = import.meta.glob<string>('./goldens/*.txt', { query: '?raw', import: 'default', eager: true });

interface Stroke {
  readonly colour: string;
  readonly width: number;
  /** The path's runs, each the points from one `moveTo` on, as recorded. */
  readonly runs: readonly string[];
}

/** The strokes of one recorded frame, in the order they are laid, each with the path it strokes. */
function strokesOf(frame: string): Stroke[] {
  const strokes: Stroke[] = [];
  let runs: string[] = [];
  for (const call of frame.split('\n')) {
    const [, name = '', place = ''] = /^(\w+)(?: ([^@|]*))?/.exec(call) ?? [];
    if (name === 'beginPath') runs = [];
    else if (name === 'moveTo') runs.push(place.trim());
    else if (name === 'lineTo') runs.push(`${runs.pop() ?? ''}, ${place.trim()}`);
    else if (name === 'stroke') {
      const colour = /strokeStyle=(\S+)/.exec(call)?.[1] ?? '';
      strokes.push({ colour, width: Number(/lineWidth=([\d.]+)/.exec(call)?.[1] ?? 1), runs: [...runs] });
    }
  }
  return strokes;
}

/** Each run of these strokes with the width it is drawn at, less `beyond` on both sides, in one order. */
const drawnAt = (strokes: readonly Stroke[], beyond = 0) =>
  strokes.flatMap(({ width, runs }) => runs.map((run) => `${(width - 2 * beyond).toFixed(2)}: ${run}`)).sort();

describe.each(SCENES)('the recording $name', ({ name, scene }) => {
  const frames = (RECORDINGS[`./goldens/${name}.txt`] ?? '').split(/^# /m).slice(1);
  const held = scene.routes.map((route) => route.features?.[LINE_GLOW.id]).find((settings) => settings !== undefined);
  const edge = check(LINE_GLOW.settings, held);
  if (!edge.ok) throw new Error(`${name} holds no sound edge`);
  const { colour, beyond, softness } = edge.value;
  /** Where a route with no edge starts, as its line's first call reads, so its runs are left out of the comparison. */
  const plain = scene.routes.filter((route) => route.features === undefined).map(({ points: [first] }) => {
    const { x = 0, y = 0 } = first ?? {};
    // The recorder's picture, 400 × 300 in a 1920 × 1080 frame, as every recording's `drawImage` places it.
    return `${String(Math.round(240 + x * 1440))} ${String(Math.round(y * 1080))},`;
  });
  const isEdge = (stroke: Stroke) => stroke.colour === colour;
  const ownLine = (stroke: Stroke) => !isEdge(stroke) && !plain.some((start) => stroke.runs[0]?.startsWith(start));

  test('it can tell the edge from a line by its colour, and draws both', () => {
    expect(colour).not.toBe(newRoute(() => 'id').settings.line.colour);
    expect(frames).toHaveLength(5);
    const all = frames.flatMap(strokesOf);
    expect(all.some(isEdge)).toBe(true);
    expect(all.some(ownLine)).toBe(true);
  });

  test('the edge is drawn before every line of the scene, in every frame', () => {
    for (const frame of frames) {
      const strokes = strokesOf(frame);
      const firstLine = strokes.findIndex((stroke) => !isEdge(stroke));
      if (firstLine >= 0) expect(strokes.slice(firstLine).filter(isEdge)).toEqual([]);
    }
  });

  test('its runs are its own line’s and no other, each at that line’s own width, in every frame', () => {
    for (const frame of frames) {
      const strokes = strokesOf(frame);
      const edges = strokes.filter(isEdge);
      // An edge's strokes of one width share a path, and the last of them is the solid one, `beyond` less its fade.
      const solid = edges.filter((stroke, i) => edges[i + 1]?.runs.join() !== stroke.runs.join());
      const lines = strokes.filter(ownLine);
      expect(drawnAt(solid, beyond * (1 - softness / 100))).toEqual(drawnAt(lines));
      expect(new Set(edges.flatMap(({ runs }) => runs))).toEqual(new Set(lines.flatMap(({ runs }) => runs)));
    }
  });
});
