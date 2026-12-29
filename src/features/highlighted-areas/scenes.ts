// FEAT-02 stage 1: the scenes the areas are recorded in, drawn through the real catalogue and composer by
// src/player/featureScenes.test.ts, which keeps each as `goldens/<name>.txt`. Each is one route, A to B to C with a
// pause of 1 s at B, on that test's picture, 400 by 300; what no moment of the five shows, a fade part way, is asked
// for by its own time.
import type { FeatureScene } from '../../core/feature/contract';
import { sceneTime } from '../../core/clock/clock';
import { newLine, newPoint, newRoute, newScene, type Route } from '../../core/model/scene';
import { defaultsOf, type Values } from '../../core/schema/field';
import { composeTimeline } from '../../core/timing/timeline';
import { HIGHLIGHTED_AREAS } from './model/areas';
import { AREA_SETTINGS } from './model/settings';

type Area = Values<typeof AREA_SETTINGS>;

/** The picture's height over its width, 300 by 400, as the test draws it. */
const ASPECT = 0.75;

const STOPS = { A: { x: 0.2, y: 0.6 }, B: { x: 0.5, y: 0.3 }, C: { x: 0.8, y: 0.6 } };

type Areas = Partial<Record<keyof typeof STOPS, Partial<Area>>>;

/** The route, with the feature on it and an area on each stop named, its unnamed settings the declared defaults. */
function routeOf(areas: Areas): Route {
  const stop = (id: keyof typeof STOPS) => ({
    ...newPoint(() => id, { ...STOPS[id], kind: 'stop' as const }),
    pauseMs: id === 'B' ? 1_000 : 0,
    ...(areas[id] === undefined
      ? {}
      : { features: { [HIGHLIGHTED_AREAS.id]: { ...defaultsOf(AREA_SETTINGS), ...areas[id] } } }),
  });
  return {
    ...newRoute(() => 'route'),
    points: [stop('A'), stop('B'), stop('C')],
    lines: [newLine(() => 'ab', 'A', 'B'), newLine(() => 'bc', 'B', 'C')],
    leadStart: 'A',
    features: { [HIGHLIGHTED_AREAS.id]: {} },
  };
}

/** A scene of that route, its background drawn at `zoom` percent. */
function sceneOf(areas: Areas, zoom = 100): FeatureScene['scene'] {
  const scene = newScene(() => 'scene');
  const background = { ...scene.settings.background, zoom };
  return { ...scene, settings: { ...scene.settings, background }, routes: [routeOf(areas)] };
}

/**
 * The same scene with a camera on its route, 3 times close. The camera's settings are written out, as no feature reads
 * another's folder: were they to change, this scene would be refused by name, and its recording is made again.
 */
function underCamera(areas: Areas): FeatureScene['scene'] {
  return { ...sceneOf(areas), features: { camera: { routeId: 'route', zoom: 3, movement: true } } };
}

/** The scene's moments around B: `before` the lead reaches it, as it does, as it leaves, and `after`, in whole ms. */
function aboutB(scene: FeatureScene['scene'], before: number, after: number): readonly number[] {
  const timeline = composeTimeline(routeOf({}), ASPECT);
  const { arriveMs = 0, departMs = 0 } = timeline.points.get('B') ?? {};
  const moment = (contentMs: number) => Math.round(sceneTime(scene.settings.clock, timeline.endMs, contentMs));
  return [moment(arriveMs - before), moment(arriveMs), moment(departMs), moment(departMs + after)];
}

const FADING = sceneOf({ B: { shape: 'circle', radius: 12, appearance: 'at arrival' } });

/**
 * What the areas are recorded in: each shape, its fades, its place, and an area under the background's zoom and under
 * the camera.
 */
export const SCENES: readonly FeatureScene[] = [
  { name: 'circle-fading-in-and-out', scene: FADING, moments: aboutB(FADING, 250, 250) },
  {
    name: 'dashed-rectangle-with-no-fill',
    scene: sceneOf({ B: { shape: 'rectangle', width: 30, height: 20, fillColour: 'none', edgeStyle: 'dashed' } }),
  },
  {
    name: 'placed-away-from-its-stop',
    scene: sceneOf({ A: { shape: 'circle', centreX: 0.85, centreY: 0.15, edgeStyle: 'none', appearance: 'always' } }),
  },
  {
    name: 'under-the-background-zoom',
    scene: sceneOf({ A: { shape: 'circle' }, C: { shape: 'rectangle', appearance: 'always' } }, 200),
  },
  // Every frame's area is moved and enlarged by the same transform as the picture and the line.
  {
    name: 'under-the-camera',
    scene: underCamera({ B: { shape: 'rectangle', width: 20, height: 20, appearance: 'always' } }),
  },
  // The fade out from B outlasts the lead's way to C, so the scene is as long as the fade (FEAT-02.A3).
  {
    name: 'fading-out-past-the-lead',
    scene: sceneOf({ B: { shape: 'circle', appearance: 'until arrival', fadeOutMs: 10_000 } }),
  },
];
