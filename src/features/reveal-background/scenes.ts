// FEAT-03, stage 1: the reveal's scenes, each drawn through the real catalogue and composer and compared with its
// recording in `goldens/` (FEAT-08.A5, src/player/featureScenes.test.ts). What a reveal uncovers is under each frame's
// `## its mask`, and the frame then cuts the background, and nothing else, to that surface. The first scene draws the
// line whole, so its recording shows the line, the markers and the labels standing while the picture is hidden; the
// others hide the line, so their recordings stay short enough to read.
import type { FeatureScene } from '../../core/feature/contract';
import { defaultsOf } from '../../core/schema/field';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Route, type Scene } from '../../core/model/scene';
import { REVEAL_BACKGROUND } from './model/reveal';

type Place = Parameters<typeof newPoint>[1] & { readonly label?: string; readonly pauseMs?: number };
type Settings = ReturnType<typeof defaultsOf<typeof REVEAL_BACKGROUND.settings.of>>;

interface Walked {
  readonly places: readonly Place[];
  /** The lines, each a pair of places by their order in the list. */
  readonly joins: readonly (readonly [number, number])[];
  readonly startsAtMs?: number;
  /** How long the walk takes, less its pauses. */
  readonly walkMs: number;
  readonly appearance?: Route['settings']['line']['appearance'];
  readonly reveal: Partial<Settings>;
}

function walked(nextId: IdSource, plan: Walked): Route {
  const { places, joins, startsAtMs = 0, walkMs, appearance = 'hidden', reveal } = plan;
  const points = places.map(({ label = '', pauseMs = 0, ...at }) => ({ ...newPoint(nextId, at), label, pauseMs }));
  const idOf = (at: number) => points[at]?.id ?? '';
  const lines = joins.map(([from, to]) => newLine(nextId, idOf(from), idOf(to)));
  const plain = newRoute(nextId);
  const { line, lead } = plain.settings;
  const settings = {
    ...plain.settings,
    line: { ...line, appearance },
    lead: { ...lead, timing: 'total time' as const, totalTimeMs: walkMs, startsAtMs },
  };
  const features = { [REVEAL_BACKGROUND.id]: { ...defaultsOf(REVEAL_BACKGROUND.settings.of), ...reveal } };
  return { ...plain, points, lines, leadStart: idOf(0), settings, features };
}

function sceneOf(...routes: readonly Walked[]): Scene {
  let n = 0;
  const nextId = () => `id${(n += 1)}`;
  return { ...newScene(nextId), routes: routes.map((route) => walked(nextId, route)) };
}

function darkened(scene: Scene): Scene {
  const { background } = scene.settings;
  return { ...scene, settings: { ...scene.settings, background: { ...background, tint: -40 } } };
}

/**
 * The scene with a camera on its first route, 3 times close. The camera's settings are written out, as no feature
 * reads another's folder: were they to change, this scene would be refused by name, and its recording is made again.
 */
function underCamera(scene: Scene): Scene {
  return { ...scene, features: { camera: { routeId: scene.routes[0]?.id ?? '', zoom: 3, movement: true } } };
}

/** The scenes recorded for the reveal, so that a change to what it uncovers, or to when, shows in a recording. */
export const SCENES: readonly FeatureScene[] = [
  // Nothing is uncovered till the lead sets off at 1 s, then a soft disc goes along with it, and waits with it at the
  // middle stop.
  {
    name: 'soft-spotlight',
    scene: sceneOf({
      places: [
        { x: 0.2, y: 0.7, kind: 'stop', label: 'Start' }, { x: 0.35, y: 0.3, kind: 'bend' },
        { x: 0.55, y: 0.5, kind: 'stop', label: 'Middle', pauseMs: 1500 }, { x: 0.8, y: 0.35, kind: 'stop' },
      ],
      joins: [[0, 1], [1, 2], [2, 3]],
      startsAtMs: 1000,
      walkMs: 4000,
      appearance: 'whole',
      reveal: { spotlightSoftness: 50 },
    }),
    moments: [500],
  },
  // Round a corner, then to a fork, where each branch has a view of its own.
  {
    name: 'view-at-a-fork',
    scene: sceneOf({
      places: [
        { x: 0.15, y: 0.5, kind: 'stop' }, { x: 0.35, y: 0.5, kind: 'stop' }, { x: 0.35, y: 0.25, kind: 'stop' },
        { x: 0.8, y: 0.25, kind: 'stop' }, { x: 0.35, y: 0.8, kind: 'stop' },
      ],
      joins: [[0, 1], [1, 2], [2, 3], [2, 4]],
      walkMs: 4000,
      reveal: { shape: 'angle of view' },
    }),
    moments: [1000, 1900],
  },
  // Two routes, a reveal each, on the one mask: both places are uncovered.
  {
    name: 'two-routes',
    scene: sceneOf(
      {
        places: [{ x: 0.1, y: 0.2, kind: 'stop' }, { x: 0.9, y: 0.2, kind: 'stop' }],
        joins: [[0, 1]],
        walkMs: 2000,
        reveal: { spotlightSize: 15 },
      },
      {
        places: [{ x: 0.9, y: 0.8, kind: 'stop' }, { x: 0.1, y: 0.8, kind: 'stop' }],
        joins: [[0, 1]],
        walkMs: 2000,
        reveal: { shape: 'angle of view', viewDropOff: 0 },
      },
    ),
  },
  // A camera follows the first route's lead: the mask's shapes, a spotlight and a view, are moved and enlarged by the
  // same transform as the picture, so each stays on its own lead.
  {
    name: 'under-the-camera',
    scene: underCamera(sceneOf(
      {
        places: [{ x: 0.2, y: 0.4, kind: 'stop' }, { x: 0.8, y: 0.4, kind: 'stop' }],
        joins: [[0, 1]],
        walkMs: 2000,
        reveal: {},
      },
      {
        places: [{ x: 0.2, y: 0.5, kind: 'stop' }, { x: 0.8, y: 0.5, kind: 'stop' }],
        joins: [[0, 1]],
        walkMs: 2000,
        reveal: { shape: 'angle of view' },
      },
    )),
  },
  // The picture darkened: the frame cuts the tint with the picture, so what is hidden is not a dark rectangle (R9).
  {
    name: 'darkened-picture',
    scene: darkened(sceneOf({
      places: [{ x: 0.2, y: 0.5, kind: 'stop' }, { x: 0.8, y: 0.5, kind: 'stop' }],
      joins: [[0, 1]],
      walkMs: 2000,
      reveal: {},
    })),
  },
];
