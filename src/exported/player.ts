// STACK-02: the exported player's entry (the architecture plan's A20), Vite's second output. `vite build --mode player`
// builds it into dist/player/player.js as one self-contained script with no React, no Carbon and no network, which the
// HTML export inlines (CORE-10); vite.config.mjs refuses a bundle that is not, and tests/bundle checks the built file.
// CORE-10 stage 1: the real player. This file is the page's half alone: it finds the page's parts (parts.ts) and hands
// them to the player (frame.ts), which is where everything that can be tested without a page is.
import type { Surface } from '../player/compose';
import { checkPage, createPlayer, type Player } from './frame';
import { PARTS } from './parts';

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

async function begin(): Promise<Player> {
  const canvas = document.getElementById(PARTS.canvas);
  const box = document.getElementById(PARTS.box);
  const context = canvas instanceof HTMLCanvasElement ? canvas.getContext('2d') : null;
  if (!(canvas instanceof HTMLCanvasElement) || box === null || context === null) throw new Error('the page has nothing to draw on');
  const checked = checkPage(JSON.parse(document.getElementById(PARTS.data)?.textContent ?? 'null'));
  if (!checked.ok) throw new Error(`the page cannot be played: ${checked.problems.join('; ')}`);
  const picture = await pictureOf(document.getElementById(PARTS.background));
  const frames = { request: (callback: (timeMs: number) => void) => requestAnimationFrame(callback), cancel: (handle: number) => { cancelAnimationFrame(handle); } };
  const player = createPlayer(checked.page, { canvas, context, surface, frames, picture, report });
  keepFitted(player, box);
  return player;
}

/**
 * Starts the page's player, paused at the start; the page's last script calls it, once. Gives the player back, for the
 * page's controls to bind to, or null when the page cannot be played, having shown the page's failure part.
 */
export async function start(): Promise<Player | null> {
  try {
    return await begin();
  } catch (error) {
    report(error);
    const failure = document.getElementById(PARTS.failure);
    if (failure !== null) failure.hidden = false;
    return null;
  }
}
