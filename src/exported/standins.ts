// For tests only: what more than one of the exported page's tests needs. The page's own code never imports it.
import { newLine, newPoint, newRoute, newScene, type Route } from '../core/model/scene';
import { checkPage, type Page, PAGE_SHAPE } from './frame';

/** Numbers from 0 to 1 that look random and are the same on every run (mulberry32), for tests over many made cases. */
export function numbersFrom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const APPEARANCES = ['on', 'off', 'fade in', 'fade in and out'] as const;

let n = 0;
const nextId = () => `id${++n}`;

/**
 * A page of up to three routes, some forked, looped, cut or empty, whose labels, pauses, holds and length all vary; one
 * in five has Text labels off.
 */
export function anyPage(seed: number): Page {
  const next = numbersFrom(seed);
  const oneOf = <T,>(first: T, ...others: readonly T[]): T =>
    others[Math.floor(next() * (others.length + 1)) - 1] ?? first;
  const anyRoute = (): Route => {
    const points = Array.from({ length: Math.floor(next() * 7) }, (_, i) => ({
      ...newPoint(nextId, {
        x: 0.1 + 0.8 * next(), y: 0.1 + 0.8 * next(), kind: oneOf('stop', 'stop', 'stop', 'bend'),
      }),
      // One word, unlike every other, and not in the alphabet's order.
      label: oneOf('', ' ', ...Array<string>(8).fill(`${oneOf('a', 'm', 'z')}-${nextId()}-${String(i)}`)),
      labelAppearance: oneOf(null, null, null, null, ...APPEARANCES),
      pauseMs: oneOf(0, 0, 300, 1500),
    }));
    const lines = points.slice(1).flatMap((point, i) => {
      const from = points[next() < 0.7 ? i : Math.floor(next() * (i + 1))];
      return from === undefined || next() < 0.15 ? [] : [newLine(nextId, from.id, point.id)];
    });
    const route = newRoute(nextId);
    const { settings } = route;
    const labels = { ...settings.labels, appearance: oneOf(...APPEARANCES) };
    const lead = {
      ...settings.lead, startsAtMs: oneOf(0, 0, 400, 3000),
      timing: oneOf<'speed' | 'total time'>('speed', 'total time'),
      totalTimeMs: oneOf(500, 4000, 10_000), speed: oneOf(0.05, 0.2, 2),
    };
    const leadStart = (next() < 0.8 ? points[0] : points.at(-1))?.id ?? null;
    const saved = next() < 0.5 ? [...points].reverse() : points;
    return { ...route, points: saved, lines, leadStart, settings: { ...settings, labels, lead } };
  };
  const routes = Array.from({ length: oneOf(1, 2, 3) }, anyRoute);
  const { settings } = newScene(nextId);
  const clock = {
    ...settings.clock,
    length: oneOf<'fixed' | 'from content'>('fixed', 'from content'), fixedLengthMs: oneOf(700, 2500, 6000, 20_000),
    holdAtStartMs: oneOf(0, 500, 1000, 3000), holdAtEndMs: oneOf(0, 0, 2000),
  };
  const background = oneOf(null, { width: 800, height: 500 });
  // By the page's number, not the next one drawn, so every other choice above is what it was before the switch.
  const textLabels = seed % 5 !== 0;
  const scene = { routes, settings: { ...settings, clock, export: { ...settings.export, textLabels } } };
  const checked = checkPage({ shape: PAGE_SHAPE, scene, background, pictures: [], language: 'en' });
  if (!checked.ok) throw new Error(checked.problems.join('; '));
  return checked.page;
}
