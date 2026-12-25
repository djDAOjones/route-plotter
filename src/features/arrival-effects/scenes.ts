// FEAT-10: the scenes the arrival effects are recorded in (FEAT-08.A5), read by src/player/featureScenes.test.ts alone.
// Each scene's own five moments may miss an effect that lasts a second or two, so every one here names moments inside
// its effect's window, counted from the lead's arrival (the item's fifth criterion; wishes CORE-04.16 and INTAKE.21).
import type { FeatureScene } from '../../core/feature/contract';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../../core/model/scene';
import { defaultsOf, type Values } from '../../core/schema/field';
import { routeTimeline } from '../../core/timing/timeline';
import { ARRIVAL_EFFECTS } from './model/arrivalEffects';
import { SETTINGS, STOP_SETTINGS } from './model/settings';

/** The picture the scenes are drawn on, 400 by 300: its height over its width. */
const ASPECT = 0.75;

interface Made {
  readonly route?: Partial<Values<typeof SETTINGS>>;
  /** What the stop watched sets of its own. */
  readonly stop: Partial<Values<typeof STOP_SETTINGS>>;
  /** Which stop is watched, by its place in the list below. */
  readonly at: number;
  /** The moments drawn, in milliseconds since the lead arrived there. */
  readonly after: readonly number[];
  /** When the route's markers show; as on a new route, unless given. */
  readonly appearance?: Route['settings']['markers']['appearance'];
}

/** One route: a walk through stops 0, 1 and 2, and a branch from 1 to 3. No stop pauses the lead by itself. */
function sceneOf(name: string, { route: own, stop, at, after, appearance }: Made): FeatureScene {
  let n = 0;
  const nextId = () => `id${String((n += 1))}`;
  const { id } = ARRIVAL_EFFECTS;
  const places = [[0.15, 0.5], [0.45, 0.4], [0.85, 0.6], [0.6, 0.85]] as const;
  const points = places.map(([x, y], i) => ({
    ...newPoint(nextId, { x, y, kind: 'stop' }),
    pauseMs: 0,
    ...(i === at && { features: { [id]: { ...defaultsOf(STOP_SETTINGS), ...stop } } }),
  }));
  const idAt = (i: number) => points[i]?.id ?? '';
  const lines = ([[0, 1], [1, 2], [1, 3]] as const).map(([from, to]) => newLine(nextId, idAt(from), idAt(to)));
  const features = { [id]: { ...defaultsOf(SETTINGS), ...own } };
  const plain = newRoute(nextId);
  const { markers } = plain.settings;
  const settings = { ...plain.settings, markers: { ...markers, appearance: appearance ?? markers.appearance } };
  const route = { ...plain, points, lines, leadStart: idAt(0), settings, features };
  const scene: Scene = { ...newScene(nextId), routes: [route] };
  const arriveMs = routeTimeline(route, ASPECT).points.get(idAt(at))?.arriveMs ?? Number.NaN;
  return { name, scene, moments: after.map((ms) => Math.round(arriveMs + ms)) };
}

/** Each effect where it grows, where it fades and just before it is gone. */
export const SCENES: readonly FeatureScene[] = [
  // A ring growing, half faded, nearly gone, and the fourth and last ring; the lead goes on, its wait switched off.
  sceneOf('ripple-round-a-stop', {
    stop: { effect: 'ripple', rippleWait: false },
    at: 1,
    after: [250, 750, 950, 3250],
  }),
  // The lead held at its stop, though it has no pause there, until the last ring has gone; then on its way again.
  sceneOf('ripple-holds-the-lead', { stop: { effect: 'ripple' }, at: 1, after: [250, 3750, 3990, 4500] }),
  // At the walk's last stop, so the scene waits for it: blooming, fading, and all of it faint before it goes.
  sceneOf('glow-at-the-end', { stop: { effect: 'glow' }, at: 2, after: [500, 2000, 2950] }),
  // On a branch, by the lead's own arrival there (DEF-57), its look the route's but for the size the stop sets.
  sceneOf('ripple-on-a-branch', {
    route: { rippleThickness: 6, rippleWait: false },
    stop: { effect: 'ripple', rippleSize: 2000 },
    at: 3,
    after: [500, 1500],
  }),
  // The marker's own size, up to twice and back.
  sceneOf('pop-on-the-walk', { stop: { effect: 'pop' }, at: 1, after: [250, 500, 750] }),
  // Rising, held and falling, on a branch.
  sceneOf('grow-on-a-branch', { stop: { effect: 'grow' }, at: 3, after: [1000, 2500, 3500] }),
  // At its largest, its smallest, on its way up to where it ends, and ended.
  sceneOf('pulse-at-the-end', { stop: { effect: 'pulse', pulseAmplitude: 2 }, at: 2, after: [1000, 3000, 3600, 4000] }),
  // Its marker hides once the lead has left, which it does at once: so the grow ends at nothing, and stays there.
  sceneOf('grow-then-hidden', {
    stop: { effect: 'grow' },
    at: 1,
    after: [2500, 3500, 3900, 4100],
    appearance: 'at arrival',
  }),
];
