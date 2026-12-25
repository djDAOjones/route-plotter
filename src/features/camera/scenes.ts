// FEAT-06 stages 1 and 2: the camera's scenes, each drawn through the real catalogue and composer and compared with its
// recording in `goldens/` (FEAT-08.A5, src/player/featureScenes.test.ts). What the camera does is in each frame's
// transform, so the line is hidden and the recordings stay short enough to read: a head, its stops and the picture.
import type { FeatureScene } from '../../core/feature/contract';
import type { ImagePoint } from '../../core/geometry/units';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../../core/model/scene';

interface Stop extends ImagePoint {
  readonly pauseMs?: number;
  /** The stop's own zoom, and whether the camera is there quickly or over the whole leg. */
  readonly zoom?: number;
  readonly quick?: boolean;
}

interface Shot {
  readonly stops: readonly Stop[];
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
  const points = stops.map(({ x, y, pauseMs = 0, zoom: own, quick = false }) => {
    const point = { ...newPoint(nextId, { x, y, kind: 'stop' }), pauseMs };
    const kept = { camera: { zoom: own ?? null, transition: quick ? 'quick' : 'gradual' } };
    return own === undefined ? point : { ...point, features: kept };
  });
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
  // From the whole picture in to 4 times over the leg, a rest there, then out again, and at the end the whole picture.
  {
    name: 'gradual-in-and-out',
    scene: shot({
      stops: [{ x: 0.2, y: 0.5, zoom: 1 }, { x: 0.6, y: 0.5, zoom: 4, pauseMs: 1500 }, { x: 0.9, y: 0.5, zoom: 1 }],
      zoom: 1,
    }),
    moments: [500, 1000, 1500, 2700, 4250],
  },
  // To a corner of the picture, 6 times closer: quick, but no quicker than a doubling each half second.
  {
    name: 'quick-into-a-corner',
    scene: shot({ stops: [{ x: 0.5, y: 0.5 }, { x: 0.97, y: 0.96, zoom: 6, quick: true }], zoom: 1 }),
    moments: [250, 500, 1000, 1500],
  },
  // Half a second for four doublings: the camera is still going in when the lead has stopped.
  {
    name: 'too-close-to-reach-in-time',
    scene: shot({ stops: [{ x: 0.4, y: 0.5 }, { x: 0.5, y: 0.5, zoom: 16 }], zoom: 1 }),
    moments: [250, 500, 1000, 1500, 2500],
  },
  // At the fork it heads for the main head's own next stop, twice as far out, not for the other way's 16 times.
  {
    name: 'a-fork-to-its-own-zoom',
    scene: shot({
      stops: [{ x: 0.2, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 0.9, y: 0.4, zoom: 2 }, { x: 0.6, y: 0.1, zoom: 16 }],
      joins: [[0, 1], [1, 2], [1, 3]],
      zoom: 4,
    }),
    moments: [2500],
  },
  // The whole picture, its zoom kept in the settings.
  { name: 'movement-off', scene: shot({ stops: TURN, zoom: 2, movement: false }), moments: [1000] },
];
