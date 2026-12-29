// FEAT-06 stage 1: the camera's scenes, each drawn through the real catalogue and composer and compared with its
// recording in `goldens/` (FEAT-08.A5, src/player/featureScenes.test.ts). What the camera does is in each frame's
// transform, so the line is hidden and the recordings stay short enough to read: a head, its stops and the picture.
import type { FeatureScene } from '../../core/feature/contract';
import type { ImagePoint } from '../../core/geometry/units';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../../core/model/scene';

interface Shot {
  readonly stops: readonly (ImagePoint & { readonly pauseMs?: number })[];
  /** The lines, each a pair of stops by their places in the list; left out, one line after another. */
  readonly joins?: readonly (readonly [number, number])[];
  /** Image widths a second. */
  readonly speed?: number;
  readonly zoom: number;
  readonly movement?: boolean;
}

function shot({ stops, joins, speed = 0.2, zoom, movement = true }: Shot): Scene {
  let n = 0;
  const nextId = () => `id${(n += 1)}`;
  const scene = newScene(nextId);
  const points = stops.map(({ x, y, pauseMs = 0 }) => ({ ...newPoint(nextId, { x, y, kind: 'stop' }), pauseMs }));
  const idOf = (at: number) => points[at]?.id ?? '';
  const pairs = joins ?? points.slice(1).map((_, i) => [i, i + 1] as const);
  const lines = pairs.map(([from, to]) => newLine(nextId, idOf(from), idOf(to)));
  const plain = newRoute(nextId);
  const { line, lead } = plain.settings;
  const settings = {
    ...plain.settings,
    line: { ...line, appearance: 'hidden' as const },
    lead: { ...lead, timing: 'speed' as const, speed },
  };
  const route = { ...plain, points, lines, leadStart: idOf(0), settings };
  return { ...scene, routes: [route], features: { camera: { routeId: route.id, zoom, movement } } };
}

/** Across for about 2 s, a rest of 1.5 s, then up. */
const TURN = [{ x: 0.2, y: 0.5 }, { x: 0.6, y: 0.5, pauseMs: 1500 }, { x: 0.6, y: 0.2 }];

/** The scenes recorded for the camera: one for each way its view may be held, moved or left alone. */
export const SCENES: readonly FeatureScene[] = [
  // Mid leg; settling just after it arrives; then at rest, at two moments whose frames are one.
  { name: 'follows-then-rests', scene: shot({ stops: TURN, zoom: 2 }), moments: [1000, 2200, 2700, 3400] },
  // The view is kept inside the frame while the lead sets off from a corner of the picture.
  {
    name: 'out-of-a-corner',
    scene: shot({ stops: [{ x: 0.02, y: 0.03 }, { x: 0.5, y: 0.5 }], zoom: 4 }),
    moments: [300, 900],
  },
  // As close and as fast as the settings go: 0.8 widths in 200 ms, with the lead in view at each moment.
  {
    name: 'closest-and-fastest',
    scene: shot({ stops: [{ x: 0.1, y: 0.5 }, { x: 0.9, y: 0.5 }], speed: 4, zoom: 16 }),
    moments: [50, 100, 150, 250],
  },
  // The short way in arrives at 1.5 s and waits there for the long one; the view rests with it, then goes on.
  {
    name: 'a-fork-that-rejoins',
    scene: shot({
      stops: [{ x: 0.2, y: 0.5 }, { x: 0.4, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 0.8, y: 0.5 }, { x: 0.4, y: 0.1 }],
      joins: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 2]],
      zoom: 4,
    }),
    moments: [1300, 2200, 3000],
  },
  // The whole picture, its zoom kept in the settings.
  { name: 'movement-off', scene: shot({ stops: TURN, zoom: 2, movement: false }), moments: [1000] },
];
