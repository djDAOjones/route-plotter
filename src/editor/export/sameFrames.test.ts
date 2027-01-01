// CORE-10 stage 6: the exported page and the video draw the same frame at the same moment. Each side runs its own code
// from one store: the real video job (exportJob.ts) on its stand-ins, and the real page, which is the HTML the exporter
// writes, read back from that HTML, checked by the page's own check and drawn by its own player on as many pixels as
// the video has. A frame is compared as its instructions, in order, each with the state it is drawn under (the
// recorder's text, to a thousandth of a pixel).
//
// The moment compared is the one the video DREW, which is not the time its sample carries: a plan spreads its frames
// from the scene's first moment to its last, and spaces their timestamps by the frame rate (framePlan.ts).
//
// One thing is the video's alone: the white laid behind every frame, since a video holds no transparency. It is the
// six instructions of `whiteGroup`, once, straight after the two that clear the canvas, and it is taken away exactly.
// A background shown lays another white whole of its own, which both sides draw and which stays. Nothing else is
// taken away or passed over. The editor's preview is held against the page in src/exported/previewFrames.test.ts.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { partOf, tagsOf } from '../../adapters/html/standins';
import { Recorder } from '../../adapters/render/recorder';
import { framePlan, type FrameSample } from '../../adapters/video/framePlan';
import { sceneTime } from '../../core/clock/clock';
import type { Size } from '../../core/geometry/transform';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../../core/model/scene';
import { routeTimeline } from '../../core/timing/timeline';
import { checkPage, createPlayer } from '../../exported/frame';
import { handMade } from '../../player/transport/standins';
import { FIRST_FRAME_MS, MAX_GAP_MS } from '../../player/transport/transport';
import type { Store } from '../store/store';
import { createHtmlExporter } from './htmlExporterLogic';
import { counter, harness, pictureOf, quick, storeOf, wide } from './standins';

/** What a scene here is made of; the rest is a new scene's own, at ten frames a second with no hold at the end. */
interface Made {
  readonly stops: readonly (readonly [x: number, y: number, pauseMs: number, label: string])[];
  readonly size: Size;
  /** Whether the background picture, twice as wide as high, is shown; the scene is measured by it either way. */
  readonly shown: boolean;
  readonly lead?: Partial<Scene['routes'][number]['settings']['lead']>;
  readonly clock?: Partial<Scene['settings']['clock']>;
}

/** A store holding one route through `stops`, in turn, over the picture `wide`. */
function storeFor({ stops, size, shown, lead = {}, clock = {} }: Made): Store {
  const nextId = counter('same');
  const points = stops.map(([x, y, pauseMs, label]) => (
    { ...newPoint(nextId, { x, y, kind: 'stop' }), pauseMs, label }
  ));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const plain = newRoute(nextId);
  const settings = { ...plain.settings, lead: { ...plain.settings.lead, ...lead } };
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
        export: { ...scene.settings.export, ...size },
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
  player.fit({ width: size.width / 2, height: size.height / 2 }, 2);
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

/** The page moved to one of the video's moments, and its frame held to the video's. */
function seekTo({ transport, playback, take }: Page, { sample, frame }: Video['frames'][number]) {
  take();
  transport.seek(sample.sceneMs);
  const where = `the page moved to the video’s ${frameAt(sample)}`;
  expect(playback().atMs, `${where}: the moment it stands at`).toBe(sample.sceneMs);
  expect(take(), `${where}: its drawing (received) against the video’s (expected)`).toEqual(frame);
}

/** Backwards from the end, so no frame can lean on the one before it, and the page's first drawing is not reused. */
function seekToEach(page: Page, { frames }: Video) {
  for (const each of [...frames].reverse()) seekTo(page, each);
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

/** The page played from its start to its end with no seek, its frame held to the video's at each moment on the way. */
function playThrough(page: Page, { frames }: Video) {
  const { transport, playback, run, booked, take } = page;
  const [first, ...rest] = frames;
  if (first === undefined) throw new Error('the video has no frame');
  expect(take(), `the page before Play, the video’s ${frameAt(first.sample)}`).toEqual(first.frame);
  transport.play();
  expect(take(), `the page at Play, the video’s ${frameAt(first.sample)}`).toEqual(first.frame);
  run(FIRST_FRAME_MS);
  let fromMs = FIRST_FRAME_MS;
  for (const { sample, frame } of rest) {
    const where = `the page playing, the video’s ${frameAt(sample)}`;
    for (const timeMs of stepsTo(fromMs, sample.sceneMs)) {
      expect(playback().playing, `${where}: still playing before the step to ${String(timeMs)} ms`).toBe(true);
      take();
      run(timeMs);
    }
    expect(playback().atMs, `${where}: the moment it has played to`).toBe(sample.sceneMs);
    expect(take(), `${where}: its drawing (received) against the video’s (expected)`).toEqual(frame);
    fromMs = sample.sceneMs;
  }
  // The video's last moment is the scene's last, so the drawing just held is the one the page stops on.
  expect({ ...playback(), booked: booked() }, 'the page at its end: stopped, at the scene’s length')
    .toMatchObject({ playing: false, atMs: transport.length(), booked: 0 });
}

/** The video's moments and its samples, held to a plan of the page's length and, apart from the plan, to sums. */
function holdSamples({ page, transport }: Page, { frames, samples }: Video) {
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
      const store = storeFor(made);
      const { frames } = await videoOf(store, made);
      const { page: { scene, background }, transport } = pageOf(store, made.size);
      const [route] = scene.routes;
      if (route === undefined || background === null) throw new Error('the page holds a route and its picture’s size');
      const { points, endMs } = routeTimeline(route, background.height / background.width);
      const arriveMs = points.get(route.points[1]?.id ?? '')?.arriveMs ?? Number.NaN;
      expect(sceneTime(scene.settings.clock, endMs, arriveMs), 'the lead’s arrival: has a default of timing changed?')
        .toBeCloseTo(made.arrivesMs, 9);
      expect(transport.length(), 'the page’s length: has a default of timing changed?').toBeCloseTo(made.lengthMs, 9);
      const withCall = (words: string) =>
        frames.filter(({ frame }) => frame.calls.some((call) => call.includes(words)));
      expect(withCall('Harbour').length, 'frames with the label').toBeGreaterThan(0);
      expect(withCall('drawImage image(200x100)'), 'frames with the picture').toHaveLength(made.shown ? made.count : 0);
      const drawings = new Set(frames.map(({ frame }) => frame.calls.join('\n')));
      expect(drawings.size, 'drawings unlike each other').toBeGreaterThan(10);
    });

    it('the video’s samples: on the plan, end to end, as many and as long as the scene', async () => {
      const store = storeFor(made);
      const video = await videoOf(store, made);
      const endUs = holdSamples(pageOf(store, made.size), video);
      expect(video.samples).toHaveLength(made.count);
      expect(endUs, 'the end of the video’s last sample, the scene’s length').toBe(made.lengthMs * 1000);
    });

    it('moved to each moment', async () => {
      const store = storeFor(made);
      const video = await videoOf(store, made);
      expect(video.frames).toHaveLength(made.count);
      seekToEach(pageOf(store, made.size), video);
    });

    it('played to each moment, and on to the end, where it stops', async () => {
      const store = storeFor(made);
      const video = await videoOf(store, made);
      expect(video.frames).toHaveLength(made.count);
      playThrough(pageOf(store, made.size), video);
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
        const store = storeFor(made);
        const video = await videoOf(store, made);
        const page = pageOf(store, made.size);
        const endMs = holdSamples(page, video) / 1000;
        expect(endMs, 'the last sample ends no sooner than the scene').toBeGreaterThanOrEqual(page.transport.length());
        const chosen = video.frames[pick % video.frames.length];
        if (chosen === undefined) throw new Error('the video has frames');
        playThrough(page, video);
        page.transport.seek(chosen.sample.sceneMs === 0 ? page.transport.length() : 0);
        seekTo(page, chosen);
      }),
      { numRuns: 40 },
    );
  });
});
