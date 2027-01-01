// CORE-10 stage 6: the editor's preview, the exported page and the video draw the same frame at the same moment. Each
// side runs its own code, all three from one store: the real video job (exportJob.ts) on its stand-ins; the real page,
// which is the HTML the exporter writes, read back from that HTML, checked by the page's own check and drawn by its own
// player; and the preview's real parts (previewStandins.ts). The page and the preview are given as many pixels as the
// video has. A frame is compared as its instructions, in order, each with the state it is drawn under (the recorder's
// text, to a thousandth of a pixel), and a failure names the side that is unlike the other two.
//
// The moment compared is the one the video DREW, which is not the time its sample carries: a plan spreads its frames
// from the scene's first moment to its last, and spaces their timestamps by the frame rate (framePlan.ts).
//
// What is one side's alone, each taken away exactly or held not to show, and nothing else passed over:
// - The video's: the white laid behind every frame, since a video holds no transparency. It is the six instructions of
//   `whiteGroup`, once, straight after the two that clear the canvas. A background shown lays another white whole of its
//   own, which all three draw and which stays.
// - The preview's editing marks, after the whole frame (`holdMarks`): while it plays with nothing chosen, only the four
//   instructions of `RECORD`, which draw nothing and note where things are for the pointer; while it stands still, the
//   guide before them, and nothing but the guide: each stroke and fill is known by its shape and look (`guideIn`).
// - The preview's least line width (FINDING-272): these sizes and lines are ones it does not reach, which a test holds.
//   Where it does, src/exported/previewFrames.test.ts holds it the only difference.
// - The preview's delay while it plays: each animation frame shows the moment held before it (previewLogic.ts, point
//   4g), so its frames are matched by the moment they show.
//
// DEF-79's fault was first found in a crowd's release; no crowd is exported yet, so that is outside this stage, and
// what is held here is the lead's arrival.
import fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { partOf, tagsOf } from '../../adapters/html/standins';
import { Recorder } from '../../adapters/render/recorder';
import { renderScale } from '../../adapters/render/scale';
import { framePlan, type FrameSample } from '../../adapters/video/framePlan';
import { sceneTime } from '../../core/clock/clock';
import { calculatePath } from '../../core/geometry/path';
import type { Size } from '../../core/geometry/transform';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../../core/model/scene';
import { routeTimeline } from '../../core/timing/timeline';
import { checkPage, createPlayer, SEED } from '../../exported/frame';
import { contentEnd } from '../../player/compose';
import { handMade } from '../../player/transport/standins';
import { FIRST_FRAME_MS, MAX_GAP_MS } from '../../player/transport/transport';
import { previewOf, type Preview } from './previewStandins';
import type { Store } from '../store/store';
import { createHtmlExporter } from './htmlExporterLogic';
import { counter, harness, pictureOf, quick, storeOf, wide } from './standins';

/** The device's pixel ratio, for the page's box and the preview's. */
const RATIO = 2;
beforeEach(() => { vi.stubGlobal('devicePixelRatio', RATIO); });
afterEach(() => { vi.unstubAllGlobals(); });

/** What a scene here is made of; the rest is a new scene's own, at ten frames a second with no hold at the end. */
interface Made {
  readonly stops: readonly (readonly [x: number, y: number, pauseMs: number, label: string])[];
  readonly size: Size;
  /** Whether the background picture, twice as wide as high, is shown; the scene is measured by it either way. */
  readonly shown: boolean;
  /** The point, counted from 0, that is a bend and no stop: the lead goes round it and never waits. */
  readonly bend?: number;
  /** Each line's speed factor, in turn; 1 where none is given. */
  readonly speeds?: readonly number[];
  readonly lead?: Partial<Scene['routes'][number]['settings']['lead']>;
  readonly line?: Partial<Scene['routes'][number]['settings']['line']>;
  readonly clock?: Partial<Scene['settings']['clock']>;
  /** In reference pixels. */
  readonly thickness?: number;
  readonly graphicsScale?: number;
  readonly frameRate?: number;
  /** Every label shown from the first moment; else each fades in on arrival. */
  readonly labelled?: boolean;
}

/** A store holding one route through `stops`, in turn, over the picture `wide`. */
function storeFor(made: Made): Store {
  const { stops, size, shown, lead = {}, clock = {}, thickness = 3, graphicsScale = 1, frameRate = 10 } = made;
  const looks = made.labelled === true ? { labelAppearance: 'on' as const } : {};
  const nextId = counter('same');
  const points = stops.map(([x, y, pauseMs, label], i) => (
    { ...newPoint(nextId, { x, y, kind: i === made.bend ? 'bend' : 'stop' }), pauseMs, label, ...looks }
  ));
  const lines = points.slice(1).map((point, i) => (
    { ...newLine(nextId, points[i]?.id ?? '', point.id), speedFactor: made.speeds?.[i] ?? 1 }
  ));
  const plain = newRoute(nextId);
  const settings = {
    ...plain.settings,
    lead: { ...plain.settings.lead, ...lead },
    line: { ...plain.settings.line, thickness, ...made.line },
  };
  const scene = quick({
    ...newScene(nextId), routes: [{ ...plain, settings, points, lines, leadStart: points[0]?.id ?? null }],
  });
  return storeOf({
    scene: {
      ...scene,
      settings: {
        ...scene.settings,
        background: { ...scene.settings.background, showImage: shown },
        clock: { ...scene.settings.clock, ...clock },
        graphics: { ...scene.settings.graphics, scale: graphicsScale },
        export: { ...scene.settings.export, ...size, frameRate },
      },
    },
    images: [wide],
  });
}

/** One frame: the pixels it is drawn on and its instructions. */
interface Frame { readonly pixels: string; readonly calls: readonly string[] }

const pixelsOf = ({ width, height }: Size) => `${String(width)} by ${String(height)}`;
const frameAt = ({ frameIndex, sceneMs }: FrameSample) => `frame ${String(frameIndex)}, ${String(sceneMs)} ms`;

/** A frame's first two instructions, on either side. */
const cleared = ({ width, height }: Size) =>
  ['resetTransform', `clearRect 0 0 ${String(width)} ${String(height)} | @ 1 0 0 1 0 0`];
const whiteFill = ({ width, height }: Size) =>
  `fillRect 0 0 ${String(width)} ${String(height)} | @ 1 0 0 1 0 0 | fillStyle=#ffffff`;
/** The video's own group: the white behind, in the save and restore every drawing is set apart by. */
const whiteGroup = (size: Size) => ['save', 'beginPath', 'resetTransform', whiteFill(size), 'beginPath', 'restore'];

/** The video of what the store holds: each frame less its white group, with the sample it was drawn for. */
async function videoOf(store: Store, { size, shown }: Made) {
  const { run, drawn, drawnFor, samples, frameSizes } = harness({ store });
  expect(await run()).toMatchObject({ kind: 'done', frames: drawn.length, size });
  const front = [...cleared(size), ...whiteGroup(size)];
  const frames = drawnFor.map((sample, i) => {
    const calls = drawn[i] ?? [];
    const where = `the video, ${frameAt(sample)}`;
    expect(calls.slice(0, front.length), `${where}: cleared, then its white group at the front`).toEqual(front);
    expect(calls.filter((call) => call === whiteFill(size)).length, `${where}: times the whole is filled white`)
      .toBe(shown ? 2 : 1);
    const frame: Frame = {
      pixels: pixelsOf(frameSizes[i] ?? { width: 0, height: 0 }),
      calls: [...calls.slice(0, 2), ...calls.slice(front.length)],
    };
    return { sample, frame };
  });
  return { frames, samples };
}

const PLAYER = 'var RoutePlotterPlayer={start:function(){}};';
const WIDE_URL = `data:image/png;base64,${btoa(String.fromCharCode(...wide.bytes))}`;

/** The box, in CSS pixels, that gives a side `size` pixels. */
const boxOf = ({ width, height }: Size): Size => ({ width: width / RATIO, height: height / RATIO });

/** The page Export HTML makes of what the store holds, opened in a box that gives it `size` pixels and drawn once. */
function pageOf(store: Store, size: Size) {
  const files: string[] = [];
  const exporter = createHtmlExporter({
    store,
    announce: () => undefined,
    withdraw: () => undefined,
    canPlay: () => true,
    enterDraft: () => true,
    player: { read: () => PLAYER, take: () => Promise.reject(new Error('the player has come')) },
    download: (bytes) => { files.push(new TextDecoder().decode(bytes)); },
    now: () => new Date(0),
  });
  void exporter.start();
  const [html] = files;
  if (html === undefined) throw new Error(`no page was made: ${JSON.stringify(exporter.read().status)}`);
  const checked = checkPage(JSON.parse(partOf(html, 'player-data').text));
  if (!checked.ok) throw new Error(`the player would refuse the page: ${checked.problems.join('; ')}`);
  // The picture is drawn only when the page carries it, and only as the project's own bytes.
  const carried = tagsOf(html).find(({ attributes }) => attributes.get('id') === 'player-background');
  if (carried !== undefined) expect(carried.attributes.get('src'), 'the page’s picture').toBe(WIDE_URL);
  const picture = carried === undefined ? null : pictureOf().picture.source;

  const context = new Recorder();
  const frames = handMade();
  const canvas = { width: 300, height: 150, style: { width: '', height: '' } };
  const surface = () => ({ context: new Recorder(), image: pictureOf().picture.source });
  const report = (problem: unknown) => { throw new Error(`the page: ${String(problem)}`); };
  const player = createPlayer(checked.page, { canvas, context, surface, frames: frames.source, picture, report });
  player.fit(boxOf(size), RATIO);
  /** What has been drawn since this was last asked: one frame, or a comparison fails. */
  const take = (): Frame => ({ pixels: pixelsOf(canvas), calls: context.take() });
  return {
    page: checked.page,
    transport: player.transport,
    playback: () => player.playback.playback(),
    run: (timeMs: number) => { frames.run(timeMs); },
    booked: frames.booked,
    take,
  };
}

type Page = ReturnType<typeof pageOf>;
type Video = Awaited<ReturnType<typeof videoOf>>;

/** The three sides of one store. */
interface Sides { readonly store: Store; readonly video: Video; readonly page: Page; readonly preview: Preview }

async function sidesOf(made: Made): Promise<Sides> {
  const store = storeFor(made);
  const video = await videoOf(store, made);
  const { picture: { source: picture } } = pictureOf();
  const preview = await previewOf({ store, picture, box: boxOf(made.size), ratio: RATIO });
  return { store, video, page: pageOf(store, made.size), preview };
}

/** One moment's frame from each side, held alike; the words name the side that is unlike the other two. */
function holdAlike(where: string, frames: { readonly video: Frame; readonly page: Frame; readonly preview: Frame }) {
  const { video, page, preview } = frames;
  const same = (a: Frame, b: Frame) => JSON.stringify(a) === JSON.stringify(b);
  const words = (side: string) => `${where}: ${side}’s drawing (received) against the other two’s (expected)`;
  if (same(page, preview)) expect(video, words('the video')).toEqual(page);
  else if (same(video, preview)) expect(page, words('the page')).toEqual(video);
  else if (same(video, page)) expect(preview, words('the preview')).toEqual(video);
  else expect({ page, preview }, `${where}: no two sides draw alike`).toEqual({ page: video, preview: video });
}

/** The preview's last overlay of every frame (previewLogic.ts, point 7): it draws nothing. */
const RECORD = ['save', 'beginPath', 'beginPath', 'restore'];
/** The dash of the guide's line, which no frame here has. */
const GUIDE = 'lineDash=6,4';

/**
 * The guide as its overlays draw it (src/features/line/draw/overlays.ts, src/features/markers/draw/overlays.ts), read
 * from the marks by shape and look together: its dashed line, an arrow filled and edged, a dot by its place. Whatever
 * else is put on the canvas, or is asked of it, is a stranger.
 */
function guideIn(marks: readonly string[], colour: string) {
  const plain = '@ 1 0 0 1 0 0';
  const ink = `fill | ${plain} | fillStyle=${colour}`;
  const found = { lines: 0, arrows: 0, edges: 0, dots: [] as string[], strangers: [] as string[] };
  let path: string[] = [];
  for (const call of marks) {
    const name = call.split(' ')[0] ?? '';
    if (name === 'save' || name === 'restore') continue;
    if (name === 'beginPath') path = [];
    else if (/^(?:moveTo|lineTo|closePath|arc)$/.test(name)) path.push(call);
    else {
      const shape = path.map((step) => step.split(' ')[0]).join(' ');
      const arrow = shape === 'moveTo lineTo lineTo closePath';
      const dot = /^arc (\S+ \S+) 3 0 6\.283 clockwise @ 1 0 0 1 0 0$/.exec(path.join('; '))?.[1];
      if (/^moveTo(?: lineTo| moveTo)+$/.test(shape)
        && call === `stroke | ${plain} | strokeStyle=${colour} lineWidth=2 lineJoin=round ${GUIDE}`) found.lines += 1;
      else if (arrow && call === ink) found.arrows += 1;
      else if (arrow && call === `stroke | ${plain} | strokeStyle=#ffffff lineWidth=1.5`) found.edges += 1;
      else if (dot !== undefined && call === ink) found.dots.push(dot);
      else found.strangers.push(`${call}, over the path: ${path.slice(0, 4).join('; ')}`);
    }
  }
  return found;
}

/** What the preview drew after a frame: its record alone while it plays; before that, while it stands, the guide. */
function holdMarks(where: string, { store, preview }: Sides, frame: Frame, playing: boolean) {
  const [marks = [], ...more] = preview.marks.splice(0);
  expect(more, `${where}: one frame’s editing marks`).toEqual([]);
  expect(marks.slice(-RECORD.length), `${where}: its record, last`).toEqual(RECORD);
  const guide = marks.slice(0, -RECORD.length);
  if (playing) expect(guide, `${where}: no editing mark is drawn while it plays`).toEqual([]);
  else {
    const [route] = store.getState().project.scene.routes;
    if (route === undefined) throw new Error('the store holds a route');
    const { lines, arrows, edges, dots, strangers } = guideIn(guide, route.settings.line.colour);
    expect(strangers, `${where}: an editing mark that is not the guide’s: ${strangers[0] ?? 'none'}`).toEqual([]);
    expect(lines, `${where}: the guide’s line, over the frame`).toBe(1);
    expect(dots, `${where}: the guide’s dots, one at each stop`)
      .toEqual(route.points.map(({ x, y }) => placeOn(preview.canvas, x, y)));
    // A line whose two ends share one place has no way to point, unless it curves out and back.
    const placeBy = new Map(route.points.map(({ id, x, y }) => [id, `${String(x)} ${String(y)}`]));
    const apart = route.lines.filter(({ from, to }) => placeBy.get(from) !== placeBy.get(to));
    expect(arrows, `${where}: the guide’s arrows, one on each line`).toBeGreaterThanOrEqual(apart.length);
    expect(arrows, `${where}: the guide’s arrows, no more than the lines`).toBeLessThanOrEqual(route.lines.length);
    expect(edges, `${where}: the guide’s arrows, each edged once`).toBe(arrows);
  }
  expect(frame.calls.filter((call) => call.includes(GUIDE)), `${where}: no guide within the frame`).toEqual([]);
}

/** One animation frame of the preview: the single frame it draws, which shows the moment held before it. */
function previewStep(where: string, sides: Sides, timeMs: number): Frame {
  const { store, preview } = sides;
  const { atMs, playing } = store.playback();
  preview.run(timeMs);
  const [drawn, ...more] = preview.take();
  const shows = [drawn, ...more].map((each) => each && { atMs: each.atMs, playing: each.playing });
  expect(shows, `${where}: its next animation frame shows the moment held, no later`).toEqual([{ atMs, playing }]);
  const frame = { pixels: pixelsOf(preview.canvas), calls: drawn?.calls ?? [] };
  holdMarks(where, sides, frame, playing);
  return frame;
}

/** The preview moved to a moment, and what its next animation frame draws. */
function previewAt(sides: Sides, sceneMs: number, where = `the preview moved to ${String(sceneMs)} ms`): Frame {
  sides.preview.transport.seek(sceneMs);
  expect(sides.store.playback().atMs, `${where}: the moment it stands at`).toBe(sceneMs);
  return previewStep(where, sides, 0);
}

/** The page moved to a moment, and what it draws there. */
function pageAt({ page: { transport, take } }: Sides, sceneMs: number): Frame {
  take();
  transport.seek(sceneMs);
  return take();
}

/** The page and the preview moved to one of the video's moments, and the three frames held alike. */
function seekTo(sides: Sides, { sample, frame }: Video['frames'][number]) {
  const { transport, playback, take } = sides.page;
  take();
  transport.seek(sample.sceneMs);
  const where = `moved to the video’s ${frameAt(sample)}`;
  expect(playback().atMs, `the page ${where}: the moment it stands at`).toBe(sample.sceneMs);
  const preview = previewAt(sides, sample.sceneMs, `the preview ${where}`);
  holdAlike(where, { video: frame, page: take(), preview });
}

/** Backwards from the end, so no frame can lean on the one before it, and no side's first drawing is reused. */
function seekToEach(sides: Sides) {
  for (const each of [...sides.video.frames].reverse()) seekTo(sides, each);
}

/**
 * The times to run animation frames at, from one moment to the next: equal steps, each under the transport's longest
 * gap, as few as also end on `to` exactly, since adding a step to a position can round to a neighbour of it.
 */
function stepsTo(from: number, to: number): number[] {
  for (let count = Math.floor((to - from) / MAX_GAP_MS) + 1; count < 100; count += 1) {
    const stepMs = (to - from) / count;
    const times = Array.from({ length: count }, (_, i) => (i + 1 === count ? to : from + stepMs * (i + 1)));
    let [atMs, lastMs] = [from, from];
    for (const timeMs of times) [atMs, lastMs] = [atMs + (timeMs - lastMs), timeMs];
    if (atMs === to) return times;
  }
  throw new Error(`no equal steps end on ${String(to)} ms`);
}

/**
 * The page and the preview played from start to end with no seek, the three frames held alike at each moment on the way.
 * The preview's frame of a moment comes one animation frame after the page's, and is held there.
 */
function playThrough(sides: Sides) {
  const { store, video, page: { transport, playback, run, booked, take }, preview } = sides;
  const [first, ...rest] = video.frames;
  if (first === undefined) throw new Error('the video has no frame');
  const before = `before Play, the video’s ${frameAt(first.sample)}`;
  holdAlike(before, { video: first.frame, page: take(), preview: previewStep(`the preview ${before}`, sides, 0) });
  transport.play();
  preview.transport.play();
  /** The moment the page has drawn and the preview has still to show. */
  let due = { where: `at Play, the video’s ${frameAt(first.sample)}`, video: first.frame, page: take() };
  const show = (timeMs: number) => {
    holdAlike(due.where, { ...due, preview: previewStep(`the preview ${due.where}`, sides, timeMs) });
  };
  run(FIRST_FRAME_MS);
  show(FIRST_FRAME_MS);
  let fromMs = FIRST_FRAME_MS;
  for (const { sample, frame } of rest) {
    const where = `playing, the video’s ${frameAt(sample)}`;
    stepsTo(fromMs, sample.sceneMs).forEach((timeMs, i) => {
      for (const [side, { playing }] of [['page', playback()], ['preview', store.playback()]] as const) {
        expect(playing, `the ${side} ${where}: still playing before the step to ${String(timeMs)} ms`).toBe(true);
      }
      take();
      run(timeMs);
      if (i === 0 && fromMs !== FIRST_FRAME_MS) show(timeMs);
      else previewStep(`the preview ${where}, on the way`, sides, timeMs);
    });
    expect(playback().atMs, `the page ${where}: the moment it has played to`).toBe(sample.sceneMs);
    expect(store.playback().atMs, `the preview ${where}: the moment it has played to`).toBe(sample.sceneMs);
    due = { where, video: frame, page: take() };
    fromMs = sample.sceneMs;
  }
  // The video's last moment is the scene's last, so the drawing just held is the one the page stops on, and the preview
  // stops on it too: one animation frame more, and it is drawn with the guide over it.
  expect({ ...playback(), booked: booked() }, 'the page at its end: stopped, at the scene’s length')
    .toMatchObject({ playing: false, atMs: transport.length(), booked: 0 });
  expect(store.playback(), 'the preview at its end: stopped, at the scene’s length')
    .toMatchObject({ playing: false, atMs: preview.transport.length() });
  show(fromMs);
  expect(preview.booked(), 'the preview at its end: no animation frame is booked').toBe(0);
}

/** The video's moments and its samples, held to a plan of the page's length and, apart from the plan, to sums. */
function holdSamples({ page: { page, transport }, video: { frames, samples } }: Sides) {
  const lengthMs = transport.length();
  const { frameRate } = page.scene.settings.export;
  const plan = framePlan({ frameRate, lengthMs });
  expect(frames.map(({ sample }) => sample.sceneMs), 'the video’s moments, by a plan of the page’s length')
    .toEqual(frames.map((_, i) => plan.sampleAt(i).sceneMs));
  expect(samples.length, 'the video’s samples: as many as the page’s length has room for')
    .toBe(Math.max(2, Math.ceil((lengthMs / 1000) * frameRate)));
  const stampUs = (i: number) => Math.round((i * 1_000_000) / frameRate);
  samples.forEach((sample, i) => {
    const { timestampUs, durationUs, sceneMs } = plan.sampleAt(i);
    const where = `the video’s sample ${String(i)}, drawn at ${String(sceneMs)} ms`;
    expect(sample, `${where}: its time and duration, by the plan`).toEqual({ timestampUs, durationUs });
    expect(sample, `${where}: its time and duration, by the frame rate`)
      .toEqual({ timestampUs: stampUs(i), durationUs: stampUs(i + 1) - stampUs(i) });
  });
  const last = samples.at(-1);
  return (last?.timestampUs ?? 0) + (last?.durationUs ?? 0);
}

const WIDE = { width: 1920, height: 1080 };
const TALL = { width: 1080, height: 1920 };
const SQUARE = { width: 1080, height: 1080 };

// Where 900 and 906.25 come from: 100 ms of Hold at start, then a walk of 1,600 ms in all, two legs of a quarter of the
// picture's width each. In a line the first leg is half the walk: 100 + 800. At a right angle the path is slowed round
// the corner and timed by its 256 even samples, and the corner is nearest the 129th: 100 + 1,600 x 129 / 256. Then
// 400 ms of waiting; the scene is 2,100 ms, so its 21 frames at ten a second are drawn 105 ms apart.
const timed = {
  lead: { timing: 'total time', totalTimeMs: 1600 }, clock: { holdAtStartMs: 100 },
} as const satisfies Partial<Made>;
const inALine = [[0.25, 0.5, 0, ''], [0.5, 0.5, 400, 'Harbour'], [0.75, 0.5, 0, '']] as const;

/** A scene told by name, with what it must come to: its middle stop's arrival, its length and the video's frames. */
interface Case extends Made {
  readonly name: string;
  readonly arrivesMs: number;
  readonly lengthMs: number;
  readonly count: number;
}

const SCENES: readonly Case[] = [
  {
    name: 'three stops in a line, a wait at 900 ms, wide, its picture shown', ...timed,
    stops: inALine, size: WIDE, shown: true, arrivesMs: 900, lengthMs: 2100, count: 21,
  },
  {
    name: 'a right angle, a wait at 906.25 ms, tall, its picture hidden', ...timed,
    stops: [[0.25, 0.25, 0, ''], [0.5, 0.25, 400, 'Harbour'], [0.5, 0.75, 0, '']],
    size: TALL, shown: false, arrivesMs: 906.25, lengthMs: 2100, count: 21,
  },
  {
    // Half the picture's width at the default speed, 0.2 widths a second, is 2,500 ms: 25 frames at ten a second. The
    // middle stop, with no pause, is reached at 1,250 ms, which frame 12 of 0 to 24 draws exactly.
    name: 'a stop reached exactly on a sample, at 1,250 ms, square',
    stops: [[0.25, 0.5, 0, ''], [0.5, 0.5, 0, 'Harbour'], [0.75, 0.5, 0, '']],
    size: SQUARE, shown: true, arrivesMs: 1250, lengthMs: 2500, count: 25,
  },
  {
    name: 'DEF-80: a total time set longer than the content, tall, its picture shown', ...timed,
    clock: { ...timed.clock, length: 'fixed', fixedLengthMs: 3000 },
    stops: inALine, size: TALL, shown: true, arrivesMs: 900, lengthMs: 3000, count: 30,
  },
];

describe('DEF-79, DEF-80: the exported page draws the video’s frame at each moment the video draws', () => {
  describe.each(SCENES)('$name', (made) => {
    it('is the scene it says: its arrival, length, label and picture, and frames that differ', async () => {
      const sides = await sidesOf(made);
      const { video: { frames }, page: { page: { scene, background }, transport }, preview } = sides;
      const [route] = scene.routes;
      if (route === undefined || background === null) throw new Error('the page holds a route and its picture’s size');
      const { points, endMs } = routeTimeline(route, background.height / background.width);
      const arriveMs = points.get(route.points[1]?.id ?? '')?.arriveMs ?? Number.NaN;
      expect(sceneTime(scene.settings.clock, endMs, arriveMs), 'the lead’s arrival: has a default of timing changed?')
        .toBeCloseTo(made.arrivesMs, 9);
      expect(transport.length(), 'the page’s length: has a default of timing changed?').toBeCloseTo(made.lengthMs, 9);
      expect(preview.transport.length(), 'the preview’s length').toBe(transport.length());
      // The preview alone draws no line thinner than 1.5 CSS pixels; the route's own width is as much or more here.
      const width = scene.settings.graphics.scale * route.settings.line.thickness * renderScale(made.size, 1);
      expect(width, 'the route’s width, which the preview’s least must not raise').toBeGreaterThanOrEqual(1.5 * RATIO);
      const line = `strokeStyle=${route.settings.line.colour} lineWidth=${String(width)} `;
      const own = previewAt(sides, made.arrivesMs).calls.filter((call) => call.includes(line));
      expect(own, 'the preview’s route, at its own width').toHaveLength(1);
      const withCall = (words: string) =>
        frames.filter(({ frame }) => frame.calls.some((call) => call.includes(words)));
      expect(withCall('Harbour').length, 'frames with the label').toBeGreaterThan(0);
      expect(withCall('drawImage image(200x100)'), 'frames with the picture').toHaveLength(made.shown ? made.count : 0);
      const drawings = new Set(frames.map(({ frame }) => frame.calls.join('\n')));
      expect(drawings.size, 'drawings unlike each other').toBeGreaterThan(10);
    });

    it('the video’s samples: on the plan, end to end, as many and as long as the scene', async () => {
      const sides = await sidesOf(made);
      const endUs = holdSamples(sides);
      expect(sides.video.samples).toHaveLength(made.count);
      expect(endUs, 'the end of the video’s last sample, the scene’s length').toBe(made.lengthMs * 1000);
    });

    it('moved to each moment', async () => {
      const sides = await sidesOf(made);
      expect(sides.video.frames).toHaveLength(made.count);
      seekToEach(sides);
    });

    it('played to each moment, and on to the end, where it stops', async () => {
      const sides = await sidesOf(made);
      expect(sides.video.frames).toHaveLength(made.count);
      playThrough(sides);
    });
  });

  it('a stop reached exactly on a sample: frame 12 draws 1,250 ms and carries 1,200', async () => {
    const made = SCENES[2];
    if (made === undefined) throw new Error('the third scene is the one on a sample');
    const { frames, samples } = await videoOf(storeFor(made), made);
    expect(frames[12]?.sample.sceneMs, 'the moment frame 12 draws').toBe(1250);
    expect(samples[12]?.timestampUs, 'the time frame 12 carries').toBe(1_200_000);
  });

  it('as a property: any small route, moved to any moment of the plan, and played through', async () => {
    const place = fc.integer({ min: 1, max: 9 }).map((tenths) => tenths / 10);
    const stop = fc.tuple(place, place, fc.constantFrom(0, 130, 400), fc.constantFrom('', 'Quay'));
    const scenes = fc.record({
      stops: fc.array(stop, { minLength: 2, maxLength: 4 }),
      size: fc.constantFrom(WIDE, TALL, SQUARE),
      shown: fc.boolean(),
      lead: fc.record({ timing: fc.constant('total time' as const), totalTimeMs: fc.integer({ min: 100, max: 1500 }) }),
      clock: fc.record({
        length: fc.constantFrom('from content' as const, 'fixed' as const),
        fixedLengthMs: fc.integer({ min: 250, max: 2500 }),
        holdAtStartMs: fc.constantFrom(0, 170),
        holdAtEndMs: fc.constant(200), // so a route whose stops share one place still plays
      }),
    });
    await fc.assert(
      fc.asyncProperty(scenes, fc.nat(), async (made, pick) => {
        const sides = await sidesOf(made);
        const { video, page, preview } = sides;
        const endMs = holdSamples(sides) / 1000;
        expect(endMs, 'the last sample ends no sooner than the scene').toBeGreaterThanOrEqual(page.transport.length());
        const chosen = video.frames[pick % video.frames.length];
        if (chosen === undefined) throw new Error('the video has frames');
        playThrough(sides);
        for (const { transport } of [page, preview]) {
          transport.seek(chosen.sample.sceneMs === 0 ? transport.length() : 0);
        }
        seekTo(sides, chosen);
      }),
      { numRuns: 40 },
    );
  });
});

/** Where the lead's head stands in a drawing: it alone is drawn under a transform of its own. */
function headIn({ calls }: Frame): string | undefined {
  return calls.map((call) => /@ \S+ \S+ \S+ \S+ (\S+ \S+)/.exec(call)?.[1])
    .find((at) => at !== undefined && at !== '0 0');
}

/** Where a place on the picture, twice as wide as high and fitted whole in the middle, stands on `size` pixels. */
function placeOn({ width, height }: Size, x: number, y: number): string {
  const across = Math.min(width, height * 2);
  const at = (n: number) => String(Number(n.toFixed(3)));
  return `${at((width - across) / 2 + x * across)} ${at((height - across / 2) / 2 + (y * across) / 2)}`;
}

describe('the editor’s preview, the exported page and the video, from one store', () => {
  // A line of 12 is 4 pixels at the small size, over the preview's least, 3. At sixty frames a second the video draws
  // 890.4 and 907.2 ms, either side of both arrivals, which `timed`'s comment works out with no code of the app's.
  it.each([
    ['in a line, 900 ms', inALine, 900],
    ['at a right angle, 906.25 ms', [[0.25, 0.25, 0, ''], [0.5, 0.25, 400, 'Harbour'], [0.5, 0.75, 0, '']], 906.25],
  ] as const)('DEF-79: the lead arrives when it should, small, wide and tall: %s', async (_name, stops, arrivesMs) => {
    const [, [x, y]] = stops;
    for (const size of [{ width: 640, height: 360 }, WIDE, TALL]) {
      const made = { ...timed, stops, size, shown: true, thickness: 12, frameRate: 60 };
      const sides = await sidesOf(made);
      const { video: { frames } } = sides;
      const stop = placeOn(size, x, y);
      const after = frames.findIndex(({ sample }) => sample.sceneMs >= arrivesMs);
      const near = frames.slice(after - 1, after + 1);
      const nearMs = near.map(({ sample }) => Number(sample.sceneMs.toFixed(3)));
      expect(nearMs, 'the video’s moments either side').toEqual([890.4, 907.2]);
      near.forEach((each, i) => {
        seekTo(sides, each);
        const has = i === 0 ? 'has not' : 'has';
        const where = `the video at ${pixelsOf(size)}, ${frameAt(each.sample)}: its lead ${has} arrived`;
        if (i === 0) expect(headIn(each.frame), where).not.toBe(stop);
        else expect(headIn(each.frame), where).toBe(stop);
      });
      // The other two can be moved anywhere, so their arrival is found from their drawings, by halving.
      for (const [side, moveTo] of [['page', pageAt], ['preview', previewAt]] as const) {
        const drawAt = (atMs: number) => moveTo(sides, atMs);
        let [notYet, there] = [arrivesMs - 10, arrivesMs + 10];
        while (there - notYet > 0.01) {
          const atMs = (notYet + there) / 2;
          if (headIn(drawAt(atMs)) === stop) there = atMs;
          else notYet = atMs;
        }
        // A tenth of a millisecond is how far the head moves less than the recorder's thousandth of a pixel.
        const words = `the ${side} at ${pixelsOf(size)}: its arrival, read as ${String(there)} ms`;
        expect(Math.abs(there - arrivesMs), words).toBeLessThan(0.1);
      }
    }
  });

  it('at a size where the preview’s least width would show, the page’s line is as thin as the video’s', async () => {
    const made = { ...timed, stops: inALine, size: { width: 640, height: 360 }, shown: true };
    const { video, page } = await sidesOf(made);
    for (const { sample, frame } of [...video.frames].reverse()) {
      page.take();
      page.transport.seek(sample.sceneMs);
      expect(page.take(), `the page moved to the video’s ${frameAt(sample)}: its drawing (received) against the video’s`)
        .toEqual(frame);
    }
  });

  // In a line the lead waits at the middle stop from 900 to 1,300 ms and is at the last by 2,100.
  it.each([['longer', 3000, 0.75], ['shorter', 1200, 0.5]] as const)(
    'DEF-80: a total time set %s than the content is the length, the last moment and the last drawing of all three',
    async (_name, fixedLengthMs, x) => {
      const clock = { ...timed.clock, length: 'fixed', fixedLengthMs } as const;
      const made = { ...timed, clock, stops: inALine, size: TALL, shown: true };
      const sides = await sidesOf(made);
      const { video: { frames }, page, preview } = sides;
      const last = frames.at(-1);
      if (last === undefined) throw new Error('the video has frames');
      expect(holdSamples(sides) / 1000, 'the video: the end of its last sample').toBe(fixedLengthMs);
      expect(last.sample.sceneMs, 'the video: its last moment').toBe(fixedLengthMs);
      expect(page.transport.length(), 'the page: its length').toBe(fixedLengthMs);
      expect(preview.transport.length(), 'the preview: its length').toBe(fixedLengthMs);
      expect(headIn(last.frame), 'the last drawing: where its lead stands').toBe(placeOn(TALL, x, 0.5));
      playThrough(sides);
      // Apart from the playing, on sides of their own: a preview draws a moment it already shows only once.
      seekToEach(await sidesOf(made));
    },
  );

  it('INTAKE.16: the first drawing, every transform in it, is one at Graphics scale 1 and 2, sizes apart', async () => {
    const stops = [[0.25, 0.5, 0, 'Quay'], [0.75, 0.5, 0, '']] as const;
    /** A first drawing's instructions by name, the places in it and the sizes. */
    const readAt = async (graphicsScale: number) => {
      const sides = await sidesOf({ ...timed, clock: {}, stops, size: WIDE, shown: true, graphicsScale, labelled: true });
      const [first] = sides.video.frames;
      if (first === undefined) throw new Error('the video has frames');
      expect(first.sample.sceneMs, 'the first moment').toBe(0);
      const before = `at Graphics scale ${String(graphicsScale)}, before any move, 0 ms`;
      holdAlike(before, {
        video: first.frame, page: sides.page.take(), preview: previewStep(`the preview ${before}`, sides, 0),
      });
      const { calls } = first.frame;
      const places: string[] = [];
      const sizes: number[] = [];
      const corners: { readonly x: number; readonly y: number }[] = [];
      for (const call of calls) {
        places.push(/@ [^|]*/.exec(call)?.[0].trim() ?? '');
        const [name = '', ...rest] = call.split(' ');
        const [x = 0, y = 0, radius = 0] = rest.map(Number);
        if (/^(?:drawImage|fillRect|clearRect|fillText)$/.test(name)) places.push(call.split(' | ')[0] ?? '');
        if (name === 'arc') {
          places.push(`arc at ${String(x)} ${String(y)}`);
          sizes.push(radius);
        }
        // The label's box alone has corners here, since the head is drawn only once it has set off: the box's middle is
        // its place, and how far it reaches its size.
        if (/^(?:moveTo|lineTo)$/.test(name)) corners.push({ x, y });
        if (name === 'stroke') sizes.push(Number(/lineWidth=(\S+)/.exec(call)?.[1] ?? 1));
        const font = /font=(\S+)px/.exec(call)?.[1];
        if (font !== undefined) sizes.push(Number(font));
      }
      expect(corners.length, 'the corners of the label’s box').toBeGreaterThan(3);
      for (const side of ['x', 'y'] as const) {
        const along = corners.map((corner) => corner[side]);
        const [least, most] = [Math.min(...along), Math.max(...along)];
        places.push(`box’s middle ${side} ${((least + most) / 2).toFixed(2)}`);
        sizes.push(most - least);
      }
      return { names: calls.map((call) => call.split(' ')[0]), places, sizes };
    };
    const one = await readAt(1);
    const two = await readAt(2);
    expect(one.places, 'the picture, whole and in the middle').toContain('drawImage image(200x100) 0 60 1920 960');
    expect(one.places, 'the first stop’s marker').toContain(`arc at ${placeOn(WIDE, 0.25, 0.5)}`);
    expect(two.names, 'the instructions, in order').toEqual(one.names);
    expect(two.places, 'where everything is placed').toEqual(one.places);
    expect(one.sizes, 'the marker’s radius and edge, the label’s type, its box’s width and height').toHaveLength(5);
    expect(Math.min(...one.sizes), 'the least of them').toBeGreaterThan(0);
    two.sizes.forEach((size, i) => {
      expect(size, `size ${String(i)}, twice as large`).toBeCloseTo((one.sizes[i] ?? 0) * 2, 2);
    });
  });
});

/** The picture `wide`, by its size, and how many times its width it is high. */
const WIDE_PICTURE = { width: 200, height: 100 };
const ASPECT = WIDE_PICTURE.height / WIDE_PICTURE.width;

/** The scene the store holds and the one read back out of the page's HTML, each with its one route. */
function scenesOf({ store, page }: Sides) {
  return ([['the editor', store.getState().project.scene], ['the page', page.page.scene]] as const)
    .map(([side, scene]) => {
      const [route] = scene.routes;
      if (route === undefined) throw new Error(`${side}: no route`);
      return { side, scene, route };
    });
}

/** A route's whole schedule: every line's and every point's times, and the end. */
function scheduleOf(route: Scene['routes'][number]) {
  const { start, lines, points, endMs } = routeTimeline(route, ASPECT);
  return { start, lines, points: [...points], endMs };
}

describe('a route’s own timing, from the editor to the exported page and the video', () => {
  // The sums, with no timing code of the app's. The path is respaced so that the lead takes as long over each sample:
  // 120 to the second stop, 90 on to the bend and 150 down from it, which the first lines of the test count. At twice,
  // half and five quarters the speed the legs weigh 120 / 2 = 60, 90 / 0.5 = 180 and 150 / 1.25 = 120, 360 in all, so a
  // walk of 1,608 ms gives them 268, 804 and 536 ms. After 134 ms of Hold at start:
  //   the second stop: reached at 134 + 268 = 402, left 201 later at 603;
  //   the bend: reached, and gone round, at 603 + 804 = 1,407;
  //   the last stop: reached at 1,407 + 536 = 1,943, its wait of 536 over at 2,479, the scene's end.
  // At sixty frames a second that is 149 frames, 2,479 / 148 = 16.75 ms apart, and every time above is a whole number
  // of them: frames 24, 84 and 116 draw the arrivals, and the ones either side are just before and just after.
  const bent = {
    stops: [[0.2, 0.3, 0, ''], [0.44, 0.3, 201, 'Harbour'], [0.61, 0.3, 0, ''], [0.61, 0.896, 536, 'Quay']],
    bend: 2, speeds: [2, 0.5, 1.25], lead: { timing: 'total time', totalTimeMs: 1608 }, clock: { holdAtStartMs: 134 },
    size: WIDE, shown: true, frameRate: 60,
  } as const satisfies Made;
  const reached = [
    { name: 'the first stop', arrivesMs: 134, leavesMs: 134, frame: 8 },
    { name: 'the second stop', arrivesMs: 402, leavesMs: 603, frame: 24 },
    { name: 'the bend', arrivesMs: 1407, leavesMs: 1407, frame: 84 },
    { name: 'the last stop', arrivesMs: 1943, leavesMs: 2479, frame: 116 },
  ] as const;

  it('three legs with a bend, unequal speeds and waits: one schedule, as the sums have it, one drawing', async () => {
    const { knots } = calculatePath(bent.stops.map(([x, y]) => ({ x, y })), ASPECT);
    expect(knots, 'the samples to each point: has the path’s spacing changed?').toEqual([0, 120, 210, 360]);
    const sides = await sidesOf(bent);
    const [editor, page] = scenesOf(sides).map(({ side, route }) => {
      const schedule = scheduleOf(route);
      reached.forEach(({ name, arrivesMs, leavesMs }, i) => {
        const at = schedule.points.find(([id]) => id === route.points[i]?.id)?.[1];
        const words = `${side}: ${name}, when the lead`;
        expect((at?.arriveMs ?? Number.NaN) + 134, `${words} arrives`).toBeCloseTo(arrivesMs, 9);
        expect((at?.departMs ?? Number.NaN) + 134, `${words} goes on`).toBeCloseTo(leavesMs, 9);
        const leg = schedule.lines[i - 1];
        if (i === 0) return;
        expect((leg?.departMs ?? Number.NaN) + 134, `${side}: the leg to ${name}, its start`)
          .toBeCloseTo(reached[i - 1]?.leavesMs ?? Number.NaN, 9);
        expect((leg?.arriveMs ?? Number.NaN) + 134, `${side}: the leg to ${name}, its end`).toBeCloseTo(arrivesMs, 9);
      });
      expect(schedule.lines, `${side}: its legs`).toHaveLength(3);
      return schedule;
    });
    expect(page, 'the page’s whole schedule (received) against the editor’s').toEqual(editor);
    const { frames } = sides.video;
    expect(frames, 'the video’s frames').toHaveLength(149);
    reached.slice(1).forEach(({ name, arrivesMs, frame }, i) => {
      const [x, y] = bent.stops[i + 1] ?? [0, 0];
      const [before, at, after] = frames.slice(frame - 1, frame + 2);
      if (before === undefined || at === undefined || after === undefined) throw new Error(`no frames at ${name}`);
      expect(at.sample.sceneMs, `the video’s frame ${String(frame)}: the lead’s arrival at ${name}`)
        .toBeCloseTo(arrivesMs, 9);
      for (const each of [before, at, after]) seekTo(sides, each);
      expect(headIn(before.frame), `just before ${name}: the lead is not there yet`).not.toBe(placeOn(WIDE, x, y));
      expect(headIn(at.frame), `at ${name}: the lead is there`).toBe(placeOn(WIDE, x, y));
      if (name === 'the bend') expect(headIn(after.frame), 'just after the bend').not.toBe(placeOn(WIDE, x, y));
      else expect(headIn(after.frame), `just after ${name}: the lead waits there`).toBe(placeOn(WIDE, x, y));
    });
  });

  // In a line, as `timed` has it, the lead reaches the last stop, which has no wait, at 100 + 1,600 + 400 = 2,100 ms.
  it('a hold of 0 and of 4,000 ms at the end: kept, and after the same content, its last drawing still', async () => {
    const endMs = 2100;
    const exported = async (holdAtEndMs: number) => {
      const made = { ...timed, clock: { ...timed.clock, holdAtEndMs }, stops: inALine, size: SQUARE, shown: true };
      const sides = await sidesOf(made);
      const held = `with a hold of ${String(holdAtEndMs)} ms`;
      const both = scenesOf(sides).map(({ side, scene, route }) => {
        expect(scene.settings.clock.holdAtEndMs, `${side} ${held}: the hold it keeps`).toBe(holdAtEndMs);
        const contentMs = contentEnd({ scene, seed: SEED, size: SQUARE, image: WIDE_PICTURE });
        expect(contentMs + 100, `${side} ${held}: where its content ends`).toBeCloseTo(endMs, 9);
        return { contentMs, schedule: scheduleOf(route) };
      });
      expect(both[1], `the page ${held}: its schedule (received) against the editor’s`).toEqual(both[0]);
      const { frames } = sides.video;
      const last = frames.at(-1);
      if (last === undefined) throw new Error('the video has frames');
      const lengths = [last.sample.sceneMs, sides.page.transport.length(), sides.preview.transport.length()];
      expect(lengths, `the video, the page and the preview ${held}: their last moments`)
        .toEqual([endMs + holdAtEndMs, endMs + holdAtEndMs, endMs + holdAtEndMs]);
      for (const [side, drawAt] of [['the page', pageAt], ['the preview', previewAt]] as const) {
        const words = (atMs: number) => `${side} ${held}, at ${String(atMs)} ms: its drawing against the last`;
        expect(drawAt(sides, endMs), words(endMs)).toEqual(last.frame);
        expect(drawAt(sides, endMs - 1), words(endMs - 1)).not.toEqual(last.frame);
      }
      const still = frames.findIndex(({ sample }) => sample.sceneMs >= endMs);
      frames.slice(still - 1).reverse().forEach((each) => {
        const words = `the video ${held}, ${frameAt(each.sample)}: its drawing against the last`;
        if (each.sample.sceneMs < endMs) expect(each.frame, words).not.toEqual(last.frame);
        else expect(each.frame, words).toEqual(last.frame);
        seekTo(sides, each);
      });
      return { schedule: both[0], last: last.frame, still: frames.length - still };
    };
    const [none, long] = [await exported(0), await exported(4000)];
    expect([none.still, long.still], 'the video’s frames from the content’s end on').toEqual([1, 40]);
    expect(long.schedule, 'the schedule and the content’s end, with the longer hold').toEqual(none.schedule);
    expect(long.last, 'the last drawing, with the longer hold').toEqual(none.last);
  });

  // The lead sets off 500 ms into the content, at 600, waits at the middle stop from 1,400 to 1,800 and is at the last
  // by 2,600. A trail of half the route closes on it in half the 1,600 ms it moved, by 3,400; v3's 500 ms more end it.
  it('a late lead with a comet’s tail: before it leaves, on its walk, as the tail closes, at the end', async () => {
    const made = {
      ...timed, lead: { ...timed.lead, startsAtMs: 500 }, line: { appearance: 'trail', trailLength: 0.5 },
      stops: inALine, size: WIDE, shown: true, frameRate: 60,
    } as const satisfies Made;
    const sides = await sidesOf(made);
    const { frames } = sides.video;
    const from = (atMs: number) => frames.findIndex(({ sample }) => sample.sceneMs >= atMs);
    const four = [from(600) - 1, from(1000), from(3000), frames.length - 1].flatMap((i) => frames[i] ?? []);
    for (const each of four) seekTo(sides, each);
    expect(four.map(({ sample }) => Math.round(sample.sceneMs)), 'the four moments').toEqual([586, 1004, 3013, 3900]);
    const isTrail = (call: string) => /^stroke .*strokeStyle=#d55e00/.test(call);
    const trails = four.map(({ frame }) => frame.calls.filter(isTrail).length);
    expect(trails, 'the trail: none before, one on the walk and closing, none at the end').toEqual([0, 1, 1, 0]);
    expect(new Set(four.map(({ frame }) => frame.calls.join('\n'))).size, 'drawings unlike each other').toBe(4);
    expect([sides.page.transport.length(), sides.preview.transport.length()], 'the page’s and the preview’s lengths')
      .toEqual([3900, 3900]);
    playThrough(await sidesOf(made));
  });
});
