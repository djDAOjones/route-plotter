// STACK-02: the exported player's entry (the architecture plan's A20), Vite's second output. `vite build --mode player`
// builds it into dist/player/player.js as one self-contained script with no React, no Carbon and no network, which the
// HTML export inlines (CORE-10); vite.config.mjs refuses a bundle that is not, and tests/bundle checks the built file.
// CORE-10: the real player. This file is the page's half alone: it finds the page's parts (parts.ts), fills in its
// words (words.ts), and hands the parts to the player (frame.ts) and its controls (controls.ts), which is where
// everything that can be tested without a page is.
import type { Surface } from '../player/compose';
import { bindControls, type ControlParts, type PageClock } from './controls';
import { checkPage, createPlayer, type Page, type Player } from './frame';
import { PARTS } from './parts';
import { FAILURES, NO_SUMMARY, summaryOf } from './words';

/** The part of the page of that name, of the kind of element it must be; throws when the page has none such. */
function part<E extends HTMLElement>(name: keyof typeof PARTS, kind: abstract new () => E): E {
  const found = document.getElementById(PARTS[name]);
  if (!(found instanceof kind)) throw new Error(`the page has no ${name} of its kind`);
  return found;
}

const surface = (size: { readonly width: number; readonly height: number }): Surface => {
  const image = new OffscreenCanvas(size.width, size.height);
  const context = image.getContext('2d');
  if (context === null) throw new Error('an offscreen canvas gave no 2D context');
  return { context, image };
};

const report = (problem: unknown) => {
  console.error(problem);
};

/** The page's background once it can be drawn; null when the page holds none, or it cannot be read: the route plays on. */
async function pictureOf(element: HTMLElement | null): Promise<HTMLImageElement | null> {
  if (!(element instanceof HTMLImageElement)) return null;
  try {
    await element.decode();
    return element;
  } catch (error) {
    report(error);
    return null;
  }
}

/** Keeps the canvas fitted to its box as either the box or the device's pixel ratio changes (a zoom, another screen). */
function keepFitted(player: Player, element: HTMLElement): void {
  let box = { width: 0, height: 0 };
  const fit = () => {
    player.fit(box, devicePixelRatio);
  };
  new ResizeObserver(([entry]) => {
    if (entry === undefined) return;
    box = { width: entry.contentRect.width, height: entry.contentRect.height };
    fit();
  }).observe(element);
  // A query hears one ratio being left, so each change asks again about the ratio it has come to.
  const listen = () => {
    matchMedia(`(resolution: ${String(devicePixelRatio)}dppx)`).addEventListener('change', () => {
      fit();
      listen();
    }, { once: true });
  };
  listen();
}

/** The parts the controls work, all of them there. */
const controlParts = (): ControlParts => ({
  controls: part('controls', HTMLElement),
  play: part('play', HTMLButtonElement),
  skipToStart: part('skipToStart', HTMLButtonElement),
  timeline: part('timeline', HTMLInputElement),
  timeNow: part('timeNow', HTMLElement),
  timeInAll: part('timeInAll', HTMLElement),
  speed: part('speed', HTMLSelectElement),
  spoken: part('spoken', HTMLElement),
});

/** The page's data, checked; throws when there is none or it cannot be played. */
function pageHeld(): Page {
  const checked = checkPage(JSON.parse(part('data', HTMLElement).textContent));
  if (!checked.ok) throw new Error(`the page cannot be played: ${checked.problems.join('; ')}`);
  return checked.page;
}

/** An element of the summary's holding `words` as text, so an author's label is never read as markup. */
function holding(kind: 'p' | 'li', words: string): HTMLElement {
  const element = document.createElement(kind);
  element.textContent = words;
  return element;
}

/** Fills in the scene's summary: a paragraph or an ordered list for each of its blocks. */
function describe(element: HTMLElement, page: Page, lengthMs: number): void {
  element.replaceChildren(...summaryOf(page, lengthMs).map((block) => {
    if ('text' in block) return holding('p', block.text);
    const list = document.createElement('ol');
    list.append(...block.list.map((label) => holding('li', label)));
    return list;
  }));
}

const clock: PageClock = {
  now: () => performance.now(),
  after: (ms, run) => {
    const wait = setTimeout(run, ms);
    return () => { clearTimeout(wait); };
  },
};

/** Says why the page could not start: the reason first, then the part that holds it, so it is read out whole. */
function fail(why: string): void {
  const summary = document.getElementById(PARTS.summary);
  if (summary !== null) summary.textContent = NO_SUMMARY;
  const reason = document.getElementById(PARTS.failureReason);
  if (reason !== null) reason.textContent = why;
  const failure = document.getElementById(PARTS.failure);
  if (failure !== null) failure.hidden = false;
}

/**
 * Starts the page's player, paused at the start, its words filled in and its controls answering; the page's last
 * script calls it, once. When the page cannot be played its controls stay hidden and its failure part says why.
 */
export async function start(): Promise<void> {
  // What is wrong with the file is found first; whatever fails after that, the browser could not do.
  let why: string = FAILURES.damaged;
  try {
    const canvas = part('canvas', HTMLCanvasElement);
    const box = part('box', HTMLElement);
    const summary = part('summary', HTMLElement);
    const parts = controlParts();
    const page = pageHeld();
    why = FAILURES.cannotDraw;
    const context = canvas.getContext('2d');
    if (context === null) throw new Error('the canvas gave no 2D context');
    // Asked for now: the first frame to need one may be long after the page has said it can play.
    surface({ width: 1, height: 1 });
    const picture = await pictureOf(document.getElementById(PARTS.background));
    const frames = {
      request: (callback: (timeMs: number) => void) => requestAnimationFrame(callback),
      cancel: (handle: number) => { cancelAnimationFrame(handle); },
    };
    const player = createPlayer(page, { canvas, context, surface, frames, picture, report });
    describe(summary, page, player.transport.length());
    keepFitted(player, box);
    const keys = (listener: (press: KeyboardEvent) => void) => { document.addEventListener('keydown', listener); };
    bindControls({ player, parts, clock, keys });
  } catch (error) {
    report(error);
    fail(why);
  }
}
