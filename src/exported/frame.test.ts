// CORE-10 stage 1: the exported page's player without its page: what a page may hold, what it draws and when, how it
// plays, and how it fits its box. Its frames are compared with the composer's own at the same moment and size; that
// they are also the frames the editor's preview draws while it plays is held by previewFrames.test.ts.
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import type { Size } from '../core/geometry/transform';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import { SEED as EDITORS_SEED } from '../editor/shell/previewLogic';
import { compose, contentEnd, type Surface } from '../player/compose';
import { handMade } from '../player/transport/standins';
import { checkPage, createPlayer, type Page, PAGE_SHAPE, SEED } from './frame';

// What playing on may not work out again is counted: each route's timeline, by `routeShape`, which a build calls once,
// and what the markers and the labels set up from it. Only the catalogues import a feature, so those are mocked.
type Work = (...args: never[]) => unknown;
const worked = vi.hoisted(() => ({ routes: vi.fn(), markers: vi.fn(), labels: vi.fn() }));
vi.mock('../core/timing/shape', async (original) => {
  const actual = await original<{ routeShape: Work }>();
  return { ...actual, routeShape: (...args: never[]) => (worked.routes(), actual.routeShape(...args)) };
});
vi.mock('../features/markers/model/timing', async (original) => {
  const actual = await original<{ timingSetUp: Work }>();
  return { ...actual, timingSetUp: (...args: never[]) => (worked.markers(), actual.timingSetUp(...args)) };
});
vi.mock('../features/labels/model/timing', async (original) => {
  const actual = await original<{ fadesSetUp: Work }>();
  return { ...actual, fadesSetUp: (...args: never[]) => (worked.labels(), actual.fadesSetUp(...args)) };
});
const workedOut = () => ({
  routes: worked.routes.mock.calls.length,
  markers: worked.markers.mock.calls.length,
  labels: worked.labels.mock.calls.length,
});
beforeEach(() => {
  Object.values(worked).forEach((count) => count.mockClear());
});

const BACKGROUND = { width: 1600, height: 900 };
/** Stands for a decoded picture, by the shape of the one the browser's types let a test write (an ImageBitmap). */
const PICTURE: CanvasImageSource = { width: 1600, height: 900, close: () => undefined };
const BOX = { width: 960, height: 540 };

type Clock = Partial<Scene['settings']['clock']>;

/** One route of two stops, both labelled, in a scene with the clock and the video size given. */
function sceneOf(clock: Clock = {}, video: Size = { width: 1920, height: 1080 }): Scene {
  let n = 0;
  const nextId = () => `id${++n}`;
  const scene = newScene(nextId);
  const from = { ...newPoint(nextId, { x: 0.2, y: 0.7, kind: 'stop' }), label: 'Start' };
  const to = { ...newPoint(nextId, { x: 0.8, y: 0.3, kind: 'stop' }), label: 'End' };
  const route = { ...newRoute(nextId), points: [from, to], leadStart: from.id, lines: [newLine(nextId, from.id, to.id)] };
  const { settings } = scene;
  return { ...scene, routes: [route], settings: { ...settings, clock: { ...settings.clock, ...clock }, export: { ...settings.export, ...video } } };
}

const surface = (): Surface => ({ context: new Recorder(), image: PICTURE });

/** A page's player on a recorder, a plain canvas and frames run by hand. */
function setUp(page: Partial<Page> = {}, picture: CanvasImageSource | null = PICTURE) {
  const recorder = new Recorder();
  const canvas = { width: 300, height: 150, style: { width: '', height: '' } };
  const frames = handMade();
  const reported: unknown[] = [];
  const whole: Page = { scene: sceneOf(), background: BACKGROUND, language: 'en', ...page };
  const report = (problem: unknown) => { reported.push(problem); };
  const player = createPlayer(whole, { canvas, context: recorder, surface, frames: frames.source, picture, report });
  /** The composer's own frame of the page at a moment and a size: what the player should have drawn. */
  const expected = (sceneMs: number, size: Size): string[] => {
    const own = new Recorder();
    const image = whole.background === null ? null : { ...whole.background, ...(picture === null ? {} : { source: picture }) };
    compose(own, { scene: whole.scene, sceneMs, seed: SEED, size, image, surface });
    return own.take();
  };
  return { player, recorder, canvas, frames, reported, expected };
}

describe('what a page may hold', () => {
  const data = (more: object = {}) =>
    ({ shape: PAGE_SHAPE, scene: sceneOf(), background: BACKGROUND, pictures: [], language: 'en', ...more });

  test("a page's data survives being written out and read back", () => {
    expect(checkPage(JSON.parse(JSON.stringify(data()))))
      .toEqual({ ok: true, page: { scene: sceneOf(), background: BACKGROUND, language: 'en' } });
    expect(checkPage(data({ background: null }))).toMatchObject({ ok: true, page: { background: null } });
  });

  test.each([
    ['nothing', null], ['a list', []], ['a word', 'scene'],
    ['no scene', data({ scene: undefined })],
    ['a scene with a field nobody declared', data({ scene: { ...sceneOf(), extra: 1 } })],
    ['no word on the background', data({ background: undefined })],
    ['a background of no width', data({ background: { width: 0, height: 900 } })],
    ['a background whose height is a word', data({ background: { width: 1600, height: '900' } })],
    ['no list of pictures', data({ pictures: undefined })],
    ['a picture that is not an id', data({ pictures: [1] })],
    ['no language', data({ language: undefined })],
    ['a language that is no tag', data({ language: 'fr"' })],
  ])('refuses %s, saying what is wrong', (_name, value) => {
    const checked = checkPage(value);
    expect(checked.ok).toBe(false);
    expect(checked.ok ? [] : checked.problems).not.toHaveLength(0);
  });

  test('says every problem at once', () => {
    const checked = checkPage({ shape: 1, scene: null, background: 1, pictures: 1, language: 1 });
    const told = checked.ok ? [] : checked.problems.map((problem) => problem.split(':')[0]);
    expect(told).toEqual(['shape', 'background', 'pictures', 'language', 'scene']);
  });
});

describe('what it draws', () => {
  test("it draws with the editor's seed", () => {
    expect(SEED).toBe(EDITORS_SEED);
  });

  test('nothing before it is fitted, then the first moment; and it neither starts nor books a frame', () => {
    const { player, recorder, frames, expected } = setUp();
    expect(recorder.take()).toEqual([]);
    player.fit(BOX, 1);
    const drawn = recorder.take();
    expect(drawn).toEqual(expected(0, BOX));
    expect(drawn.some((line) => line.startsWith('drawImage'))).toBe(true);
    expect(player.playback.playback()).toEqual({ playing: false, atMs: 0, speed: 1 });
    expect(frames.booked()).toBe(0);
  });

  test('the composer’s frame at each moment it is moved to, at once and with no frame booked', () => {
    const { player, recorder, frames, expected, reported } = setUp();
    player.fit(BOX, 2);
    recorder.take();
    const length = player.transport.length();
    for (const part of [0.25, 0.5, 0.75, 1]) {
      player.transport.seek(length * part);
      expect(recorder.take()).toEqual(expected(length * part, { width: 1920, height: 1080 }));
    }
    expect(frames.booked()).toBe(0);
    expect(reported).toEqual([]);
  });

  test.each([['with its picture unread', BACKGROUND, null], ['with no picture at all', null, null]])('a page plays on %s', (_name, background, picture) => {
    const { player, recorder, expected } = setUp({ background }, picture);
    player.fit(BOX, 1);
    recorder.take();
    player.transport.seek(player.transport.length() / 2);
    const drawn = recorder.take();
    expect(drawn).toEqual(expected(player.transport.length() / 2, BOX));
    expect(drawn.some((line) => line.startsWith('drawImage'))).toBe(false);
    expect(drawn.some((line) => line.startsWith('stroke'))).toBe(true);
  });

  test('a module that cannot draw is reported once, however many frames it fails', () => {
    const { player, recorder, reported } = setUp();
    recorder.drawImage = () => { throw new Error('no picture today'); };
    player.fit(BOX, 1);
    player.transport.seek(100);
    player.transport.seek(200);
    expect(reported).toHaveLength(1);
    expect(reported[0]).toMatch(/was not drawn: no picture today/);
  });
});

describe('how it plays', () => {
  test('each frame draws the moment it has come to, once, until the end, where it stops and books no more', () => {
    const { player, recorder, frames, expected } = setUp();
    player.fit(BOX, 1);
    player.transport.play();
    recorder.take();
    const length = player.transport.length();
    let timeMs = 0;
    for (; frames.booked() > 0 && timeMs <= length + 1000; timeMs += 100) {
      frames.run(timeMs);
      expect(recorder.take()).toEqual(expected(player.playback.playback().atMs, BOX));
    }
    expect(frames.booked()).toBe(0);
    expect(player.playback.playback()).toEqual({ playing: false, atMs: length, speed: 1 });
  });

  test('playing on works out no route again: each is worked out for the first frame, once (CORE-10.2)', () => {
    const data = { shape: PAGE_SHAPE, scene: sceneOf(), background: BACKGROUND, pictures: [], language: 'en' };
    const checked = checkPage(JSON.parse(JSON.stringify(data)));
    if (!checked.ok) throw new Error(checked.problems.join('; '));
    const { player, frames } = setUp(checked.page);
    player.fit(BOX, 1);
    expect(workedOut()).toEqual({ routes: 1, markers: 1, labels: 1 });
    player.transport.play();
    let ran = 0;
    for (; frames.booked() > 0 && ran < 1000; ran += 1) frames.run(ran * 100);
    expect(ran).toBeGreaterThan(20);
    expect(player.playback.playback()).toMatchObject({ playing: false, atMs: player.transport.length() });
    expect(workedOut()).toEqual({ routes: 1, markers: 1, labels: 1 });
    // Another size measures the marks and the words again, never the route.
    player.fit({ width: 480, height: 270 }, 1);
    expect(workedOut()).toMatchObject({ routes: 1 });
  });

  test('a listener hears each change, after which it may stop listening', () => {
    const { player } = setUp();
    let heard = 0;
    const stop = player.playback.subscribe(() => { heard += 1; });
    player.transport.seek(100);
    stop();
    player.transport.seek(200);
    expect(heard).toBe(1);
  });

  test('it tells of each end a playing reaches by itself, once, its last frame drawn, and of no other stop', () => {
    const { player, recorder, frames } = setUp();
    player.fit(BOX, 1);
    const length = player.transport.length();
    let told = 0;
    player.whenComplete(() => {
      told += 1;
      expect(player.playback.playback()).toMatchObject({ playing: false, atMs: length });
      expect(recorder.take(), 'drawn before it is told').not.toEqual([]);
    });
    player.transport.play();
    frames.run(0);
    player.transport.pause();
    player.transport.seek(length);
    player.transport.seek(length - 50);
    expect(told).toBe(0);
    player.transport.play();
    recorder.take();
    for (let timeMs = 0; frames.booked() > 0 && timeMs < 1000; timeMs += 40) {
      recorder.take();
      frames.run(timeMs);
    }
    expect(told).toBe(1);
    player.transport.play();
    for (let timeMs = 0; frames.booked() > 0 && timeMs < length + 1000; timeMs += 40) {
      recorder.take();
      frames.run(timeMs);
    }
    expect(told, 'played again, it tells of that end too').toBe(2);
  });

  test.each([['longer', 3], ['shorter', 0.5]])('a total time the author set, %s than the content, is the time it plays (DEF-80)', (_name, times) => {
    const free = sceneOf();
    const content = contentEnd({ scene: free, seed: SEED, size: BOX, image: BACKGROUND });
    const fixedLengthMs = Math.round(content * times);
    const { player, frames } = setUp({ scene: sceneOf({ length: 'fixed', fixedLengthMs }) });
    expect(player.transport.length()).toBe(fixedLengthMs);
    player.fit(BOX, 2);
    expect(player.transport.length()).toBe(fixedLengthMs);
    player.transport.play();
    let ran = 0;
    for (; frames.booked() > 0 && ran * 100 <= fixedLengthMs + 1000; ran += 1) frames.run(ran * 100);
    expect(player.playback.playback()).toEqual({ playing: false, atMs: fixedLengthMs, speed: 1 });
    // The first frame moves a sixtieth of a second and each after it a tenth, so this many frames is that long.
    expect(ran).toBe(1 + Math.ceil((fixedLengthMs - 1000 / 60) / 100));
  });
});

describe('how it fits its box (INTAKE.15)', () => {
  test.each([
    ['the video’s shape', { width: 960, height: 540 }, 1, ['960px', '540px'], [960, 540]],
    ['a wide window', { width: 1600, height: 450 }, 1, ['800px', '450px'], [800, 450]],
    ['a phone held upright', { width: 360, height: 700 }, 3, ['360px', '202.5px'], [1080, 608]],
    ['a very dense screen, held to 3', { width: 480, height: 270 }, 4, ['480px', '270px'], [1440, 810]],
  ] as const)('%s', (_name, box, ratio, css, pixels) => {
    const { player, canvas, recorder, expected } = setUp();
    player.fit(box, ratio);
    expect([canvas.style.width, canvas.style.height]).toEqual(css);
    expect([canvas.width, canvas.height]).toEqual(pixels);
    expect(recorder.take()).toEqual(expected(0, { width: pixels[0], height: pixels[1] }));
  });

  test('a tall video keeps its shape', () => {
    const { player, canvas } = setUp({ scene: sceneOf({}, { width: 1080, height: 1920 }) });
    player.fit(BOX, 2);
    expect([canvas.width, canvas.height]).toEqual([608, 1080]);
  });

  test('a new size redraws the same moment at once, changes no length and moves nothing', () => {
    const { player, recorder, expected } = setUp();
    player.fit(BOX, 1);
    const length = player.transport.length();
    player.transport.seek(length / 3);
    recorder.take();
    for (const [width, pixels] of [[320, { width: 320, height: 180 }], [1920, { width: 1920, height: 1080 }]] as const) {
      player.fit({ width, height: 5000 }, 1);
      expect(recorder.take()).toEqual(expected(length / 3, pixels));
      expect(player.transport.length()).toBe(length);
      expect(player.playback.playback().atMs).toBe(length / 3);
    }
  });

  test('a page with no area keeps the canvas it had and draws nothing', () => {
    const { player, canvas, recorder } = setUp();
    player.fit(BOX, 1);
    recorder.take();
    player.fit({ width: 0, height: 0 }, 1);
    expect(recorder.take()).toEqual([]);
    expect([canvas.width, canvas.height, canvas.style.width]).toEqual([960, 540, '960px']);
  });

  test('hidden while playing, it draws nothing as its clock goes on; shown again, it draws where it is', () => {
    const { player, recorder, frames, expected } = setUp();
    player.fit(BOX, 1);
    player.transport.play();
    frames.run(0);
    player.fit({ width: 0, height: 0 }, 1);
    recorder.take();
    const { atMs } = player.playback.playback();
    for (const timeMs of [100, 200, 300]) frames.run(timeMs);
    expect(player.playback.playback()).toMatchObject({ playing: true, atMs: atMs + 300 });
    expect(recorder.take()).toEqual([]);
    player.fit(BOX, 1);
    expect(recorder.take()).toEqual(expected(atMs + 300, BOX));
    frames.run(400);
    expect(recorder.take()).toEqual(expected(atMs + 400, BOX));
  });
});
