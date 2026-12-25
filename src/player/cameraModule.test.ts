// FEAT-06 stage 1: the camera through the real catalogue and composer, for what its own tests cannot reach: where the
// lead is on the frame once the background's zoom has placed the picture and the view is kept inside the frame.
import { expect, test } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import type { ImagePoint } from '../core/geometry/units';
import { newLine, newPoint, newRoute, newScene, type Route, type Scene } from '../core/model/scene';
import { leadAt } from '../core/timing/timeline';
import { compose, contentEnd, type FrameRequest } from './compose';

const FRAME = { width: 1920, height: 1080 };

interface Shot {
  readonly to: readonly [ImagePoint, ImagePoint];
  /** How the lead is timed: by speed, in image widths a second, or by its total time. */
  readonly timed: Partial<Route['settings']['lead']>;
  /** The background's zoom, in per cent. */
  readonly background: number;
  /** The camera's; with none, the scene holds no camera. */
  readonly zoom?: number;
}

function sceneOf({ to, timed, background, zoom }: Shot): Scene {
  let n = 0;
  const nextId = () => `id${(n += 1)}`;
  const made = newScene(nextId);
  const stop = (at: ImagePoint) => ({ ...newPoint(nextId, { ...at, kind: 'stop' }), pauseMs: 0 });
  const [a, b] = [stop(to[0]), stop(to[1])];
  const plain = newRoute(nextId);
  const lead = { ...plain.settings.lead, ...timed };
  const settings = { ...plain.settings, lead };
  const route = { ...plain, points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id, settings };
  return {
    ...made,
    routes: [route],
    settings: { ...made.settings, background: { ...made.settings.background, zoom: background } },
    ...(zoom !== undefined && { features: { camera: { routeId: route.id, zoom, movement: true } } }),
  };
}

const requestOf = (scene: Scene, image: FrameRequest['image'], sceneMs = 0): FrameRequest => ({
  scene,
  sceneMs,
  seed: 7,
  size: FRAME,
  image,
  surface: () => ({ context: new Recorder(), image: { ...FRAME, close() {} } }),
});

/** Where the lead is on the frame, in canvas pixels, as the frame's own transform puts it. */
function leadOn(request: FrameRequest): ImagePoint {
  const seen: ImagePoint[] = [];
  const reports = compose(new Recorder(), {
    ...request,
    overlays: [(_context, _frame, { place, routes }) => {
      for (const { timeline } of routes.values()) {
        const at = leadAt(timeline, request.sceneMs).main?.at;
        const on = at === undefined ? null : place(at);
        if (on !== null) seen.push(on);
      }
    }],
  });
  expect(reports).toEqual([]);
  const [at] = seen;
  if (at === undefined) throw new Error('a lead on the frame');
  return at;
}

const inFrame = ({ x, y }: ImagePoint) => x >= 0 && x <= FRAME.width && y >= 0 && y <= FRAME.height;
const speedOf = (speed: number) => ({ timing: 'speed' as const, speed });
const LEVEL = [{ x: 0.1, y: 0.5 }, { x: 0.9, y: 0.5 }] as const;

test('a background drawn at 200% does not lose a fast lead: Codex’s case, on the frame and not at x 2112', () => {
  const scene = sceneOf({ to: LEVEL, timed: speedOf(4), background: 200, zoom: 16 });
  const { x, y } = leadOn(requestOf(scene, FRAME, 100));
  expect(y).toBeCloseTo(540, 6);
  // Held within 0.6 of the way from the middle to the edge, as at 100%.
  expect(x).toBeGreaterThan(960);
  expect(x).toBeLessThanOrEqual(960 + 0.6 * 960 + 1e-6);
});

// The frame's edge comes first (FEAT-08.A2): a background drawn past the frame has parts no view goes to, so what is
// asked is that the lead is on the frame whenever the same scene without its camera has it there. The moments are of
// the crossing and just after it, when a trailing view loses a lead.
test('the lead stays where the frame can show it, both zooms and its timing at the ends of their ranges', () => {
  const up = [{ x: 0.5, y: 0.95 }, { x: 0.5, y: 0.05 }] as const;
  const aslant = [{ x: 0.02, y: 0.03 }, { x: 0.95, y: 0.9 }] as const;
  // The slowest speed, the usual and the fastest, then the shortest total time there is.
  const timings = [...[0.001, 0.2, 4].map(speedOf), { timing: 'total time' as const, totalTimeMs: 1 }];
  const lost: string[] = [];
  let asked = 0;
  for (const image of [FRAME, { width: 400, height: 300 }, { width: 300, height: 800 }]) {
    for (const background of [50, 100, 400]) {
      for (const timed of timings) {
        for (const to of [LEVEL, up, aslant]) {
          const bare = sceneOf({ to, timed, background });
          const crossedMs = contentEnd(requestOf(bare, image));
          const moments = [...[0, 1, 2, 3, 4, 5, 6].map((step) => (crossedMs * step) / 6), crossedMs + 200];
          const shown = moments.filter((ms) => inFrame(leadOn(requestOf(bare, image, ms))));
          asked += shown.length;
          for (const zoom of [1, 2, 16]) {
            const scene = sceneOf({ to, timed, background, zoom });
            for (const ms of shown) {
              const { x, y } = leadOn(requestOf(scene, image, ms));
              if (inFrame({ x, y })) continue;
              const of = `${image.width}x${image.height}, ${background}%, ${zoom}×, ${JSON.stringify(timed)}`;
              lost.push(`${of}: ${x}, ${y}`);
            }
          }
        }
      }
    }
  }
  expect(lost).toEqual([]);
  expect(asked).toBeGreaterThan(400);
});
