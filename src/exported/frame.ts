// CORE-10 stage 1: the exported page's player, less the page itself. It checks what the page holds, draws the scene
// through the one composer and plays it on the one transport, so the page shows what the editor's preview and the video
// show. Everything of the browser's is handed in (the canvas, a blank surface, the frame source), so it is all tested
// without a page; player.ts finds those things and hands them over.
// Its claim:
// 1. A frame is drawn at once whenever the playback or the canvas's size changes, and at no other time: a paused page
//    books no frame. Drawing waits for no later frame, so a resize, which empties a canvas, never shows it empty.
// 2. A frame is asked for as the video's is: no overlays, no further zoom, no pixel ratio (the preview alone sets one).
//    Pictures other than the background are handed to no module, so they draw as dots, as they do in the preview.
// 3. The size of the page changes how large the picture is, never the scene's length or what a moment shows.
// 4. A page with no area (a hidden one) draws nothing, playing or not, and keeps the canvas it had; its clock goes on,
//    and it draws the moment it has come to once it has an area again.
// 5. It never starts by itself.
// 6. It tells once of each playing that reaches the end by itself, after the last frame is drawn, and of no other stop:
//    the transport's own ends are seen here alone, so no listener has to tell one from a Pause, a skip or a move.
import type { DrawContext } from '../adapters/render/context';
import type { Size } from '../core/geometry/transform';
import { checkScene, type Scene } from '../core/model/scene';
import { compose, type FrameReport, type Surface } from '../player/compose';
import { fitFrame } from '../player/size';
import { createTransport, heldPlayback, type FrameSource, type Transport } from '../player/transport/transport';

/** The editor's seed (its preview's and its video's), so a page draws what they drew. */
export const SEED = 1;

/**
 * What a page holds, checked: the scene, the size its background was measured by, null for none, and the language of
 * the author's title and labels, as a tag, empty when it is not known.
 */
export interface Page {
  readonly scene: Scene;
  readonly background: Size | null;
  readonly language: string;
}

/**
 * A language tag a page may hold, or the empty one: a language of two or three letters, then a script, a region and
 * variants if it has them (RFC 5646's order), so nothing but letters, digits and hyphens. Whether there is such a
 * language is not asked. The builder's is the same (src/adapters/html/page.ts), held so by page.test.ts here.
 */
const LANGUAGE_TAG = /^(?:[a-z]{2,3}(?:-[a-z]{4})?(?:-(?:[a-z]{2}|\d{3}))?(?:-(?:[a-z\d]{5,8}|\d[a-z\d]{3}))*)?$/i;

/**
 * The mark for the shape of a page's data: its keys and the kinds of what they hold. The editor looks for it in
 * the built player's text before it makes a page, so that it never pairs a page with a player that reads data of
 * another shape; the builder's own copy (src/adapters/html/page.ts) is written into the page.
 * It is given the next number whenever that shape changes (src/exported/page.test.ts holds the two together).
 */
export const PAGE_SHAPE = 'route-plotter-page:1;';

type CheckedPage = { readonly ok: true; readonly page: Page } | { readonly ok: false; readonly problems: readonly string[] };

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isLength = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;

/** The value itself, with everything it holds frozen. */
function frozen<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(frozen);
    Object.freeze(value);
  }
  return value;
}

/**
 * A page's data, `{ shape, scene, background, pictures, language }`, as a page may hold it, or every problem found. The scene
 * is checked as Open checks a project's. `background` is the picture's own width and height, given even when the
 * picture is left out because it does not show, since the scene is measured by it; null when the scene has none.
 * `pictures` are the ids of the project's pictures, which a scene may name. The scene given back is the check's own
 * copy, frozen through, as the editor's store holds one; the scene handed in is left as it was. Only a frozen route's
 * timeline is kept (core/timing/timeline.ts), so without it every playing frame would work each route out again.
 */
export function checkPage(value: unknown): CheckedPage {
  if (!isRecord(value)) return { ok: false, problems: ['the page holds no data'] };
  const { shape, background, pictures, language } = value;
  const problems = shape === PAGE_SHAPE ? [] : ['shape: the page was made for another player'];
  let size: Size | null = null;
  if (isRecord(background) && isLength(background.width) && isLength(background.height)) {
    size = { width: background.width, height: background.height };
  } else if (background !== null) {
    problems.push('background: expected a width and a height above 0, or null');
  }
  const ids = Array.isArray(pictures) && pictures.every((id) => typeof id === 'string') ? pictures : null;
  if (ids === null) problems.push('pictures: expected a list of ids');
  const tag = typeof language === 'string' && LANGUAGE_TAG.test(language) ? language : null;
  if (tag === null) problems.push('language: expected a language tag, or an empty one');
  const checked = checkScene(value.scene, ids ?? []);
  if (!checked.ok) {
    const inScene = checked.problems.map(({ path, expected }) => `${path === '' ? 'scene' : `scene.${path}`}: expected ${expected}`);
    return { ok: false, problems: [...problems, ...inScene] };
  }
  if (tag === null || problems.length > 0) return { ok: false, problems };
  return { ok: true, page: { scene: frozen(checked.value), background: size, language: tag } };
}

/** The part of a canvas element the player sets. */
interface Canvas extends Pick<HTMLCanvasElement, 'width' | 'height'> {
  readonly style: Pick<CSSStyleDeclaration, 'width' | 'height'>;
}

/** What the page's player draws on and with. */
interface Screen<H> {
  readonly canvas: Canvas;
  readonly context: DrawContext;
  readonly surface: (size: Size) => Surface;
  readonly frames: FrameSource<H>;
  /** The background, decoded; null when the page holds none or it could not be read. */
  readonly picture: CanvasImageSource | null;
  /** Where an error goes, and what a module could not draw, each said once. */
  readonly report: (problem: unknown) => void;
}

/** A page's player: its transport, its playback to read and listen to, and its fit to the page. */
export interface Player {
  readonly transport: Transport;
  readonly playback: Pick<ReturnType<typeof heldPlayback>, 'playback' | 'subscribe'>;
  /** Calls `listener` each time a playing has reached the end by itself: never for Pause, a skip or a move. */
  whenComplete(listener: () => void): void;
  /** Fits the canvas to a box in CSS pixels, at the device's pixel ratio, and draws the moment it is at. */
  fit(box: Size, ratio: number): void;
}

/** The player of a checked page, paused at the start; it draws nothing until it is first fitted to its box. */
export function createPlayer<H>({ scene, background }: Page, { canvas, context, surface, frames, picture, report }: Screen<H>): Player {
  const shape: Size = { width: scene.settings.export.width, height: scene.settings.export.height };
  const image = background === null ? null : { ...background, ...(picture === null ? {} : { source: picture }) };
  const held = heldPlayback(report);
  let size: Size | null = null;
  /** Whether the box last given had an area: with none there is nothing to see, so nothing is drawn. */
  let shown = false;

  const said = new Set<string>();
  const sayOnce = ({ routeId, featureId, reason }: FrameReport) => {
    const words = `${featureId}${routeId === null ? '' : ` on route ${routeId}`} was not drawn: ${reason}`;
    if (said.has(words)) return;
    said.add(words);
    report(words);
  };

  const draw = () => {
    if (size === null || !shown) return;
    const { atMs } = held.playback();
    compose(context, { scene, sceneMs: atMs, seed: SEED, size, image, surface }).forEach(sayOnce);
  };
  held.subscribe(draw);

  const completed: (() => void)[] = [];
  const ended = () => { completed.forEach((listener) => { listener(); }); };
  const inputs = () => ({ scene, seed: SEED, size: size ?? shape, image });
  const transport = createTransport({ frames, holder: held, inputs, report, ended });

  return {
    transport,
    playback: held,
    whenComplete: (listener) => { completed.push(listener); },
    fit: (box, ratio) => {
      const fitted = fitFrame(shape, box, ratio);
      shown = fitted !== null;
      if (fitted === null) return;
      const { css, pixels } = fitted;
      canvas.style.width = `${css.width}px`;
      canvas.style.height = `${css.height}px`;
      if (canvas.width !== pixels.width) canvas.width = pixels.width;
      if (canvas.height !== pixels.height) canvas.height = pixels.height;
      size = pixels;
      draw();
    },
  };
}
