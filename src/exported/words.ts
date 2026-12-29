// CORE-10 stage 2: every word the exported page's player shows or says, and the words of the parts it works. The page
// builder (src/adapters/html/page.ts) writes those in the page; the two may not import each other, so page.test.ts
// holds the page's to these. The page's own words, which the player never touches, are the builder's alone: its title,
// the canvas's name and what it says with scripting off. The words the editor also says are the editor's own; a test
// holds them equal, as this may not reach the editor. The glossary's words alone: scene, route, stop, bend, start, end.
//
// The summary describes the scene to someone who cannot see the map. Joe's choice of 22 December 2026: the counts, and
// the labels of the stops that show one, in route order. v3 gave counts alone and said so was deliberate; this
// overrides it. The labels are the author's text, so the page puts every line of it in as text, never as markup.
import { contentTime } from '../core/clock/clock';
import { aspectOf } from '../core/geometry/units';
import { travelOrder } from '../core/model/commands/order';
import type { Route } from '../core/model/scene';
import { leadAt } from '../core/timing/timeline';
import { CATALOGUE, type Catalogue } from '../features/catalogue';
import { routeTiming } from '../player/compose';
import { SEED, type Page } from './frame';

/** The language of every word in this file, and of the page: only what the author typed may be in another. */
export const LANGUAGE = 'en';

/** What is said through the page's live region, each when it has happened. */
export const SPOKEN = Object.freeze({
  playing: 'Playing animation',
  paused: 'Animation paused',
  skippedToStart: 'Skipped to start',
  skippedToEnd: 'Skipped to end',
  complete: 'Animation complete',
});

/** The Play button's text: what a press does next. */
export const PLAY_BUTTON = Object.freeze({ play: 'Play', pause: 'Pause' });

/**
 * The words of the parts the player works, in the order the page shows them: the Play button comes after the group's
 * name, and the failure line, when it shows, stands before them all.
 */
export const MARKUP = Object.freeze({
  /** The name of the group the controls stand in. */
  group: 'Playback',
  skipToStart: 'Skip to start',
  timeline: 'Timeline',
  speed: 'Playback speed',
  summary: 'Scene summary',
  /** The failure part's own line; the reason is written after it. */
  failure: 'This page could not start.',
});

/** The speeds offered, slowest first: each option's value, how many times normal, and its text. The page opens on 1. */
export const SPEEDS = [0.25, 0.5, 1, 1.5, 2].map((value) => ({
  value,
  text: value === 1 ? 'Normal' : `${String(value)} times normal`,
}));

/** Why the page could not start, and what to do next. */
export const FAILURES = Object.freeze({
  damaged: 'The route in this page is missing or damaged. Export it again from Route Plotter.',
  cannotDraw: 'This browser could not draw the route. Try a newer browser.',
});

/** What stands in the summary's place when the page could not start. */
export const NO_SUMMARY = 'Scene summary unavailable.';

/** A moment or a length as the editor writes it: whole seconds, rounded down, as m:ss. */
export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Where the page is, as the timeline's value says it: "0:05 of 0:12". */
export const position = (atMs: number, lengthMs: number): string => `${formatTime(atMs)} of ${formatTime(lengthMs)}`;

/** Said once the page's arrows have moved it: "Moved to 0:05 of 0:12". */
export const movedTo = (atMs: number, lengthMs: number): string => `Moved to ${position(atMs, lengthMs)}`;

/** One block of the summary, as data: a paragraph, or an ordered list. */
type SummaryBlock = { readonly text: string } | { readonly list: readonly string[] };

const counted = (count: number, one: string): string => `${String(count)} ${count === 1 ? one : `${one}s`}`;

function labelsShown(count: number): string {
  if (count === 0) return 'No stops show a label.';
  return count === 1 ? '1 stop shows a label.' : `${String(count)} stops show a label.`;
}

/** The module that draws the page's labels: its own rule says which show, so the summary cannot tell of others. */
const LABELS = CATALOGUE.route.find(({ id }) => id === 'labels');

/** What the labels' module gives for a moment, as far as the summary reads it: each label that shows, and its stop. */
interface Showing {
  readonly labels: readonly { readonly pointId: string; readonly text: string }[];
}
const isShowing = (value: unknown): value is Showing =>
  typeof value === 'object' && value !== null && 'labels' in value && Array.isArray(value.labels);

/** A fade in and out comes in as a fade in does, and only then goes: read as one, a label once shown still shows. */
const staying = <A extends Route['points'][number]['labelAppearance']>(appearance: A) =>
  (appearance === 'fade in and out' ? 'fade in' : appearance);

/**
 * The labels of a route's stops that show one at any moment of the scene, in the order the lead reaches them. A label
 * that has shown is made to stay, so those showing at the content's last moment, `lastMs`, are all that ever do. One
 * that fades in shows a little before the lead is there, so a scene that stops short of its stop may still show it.
 * The lead's times are the composer's own (`routeTiming`), waits asked by an added feature included (FEAT-08), or the
 * summary could tell of a label the scene ends before reaching.
 */
function labelsOf(route: Route, aspect: number, lastMs: number, catalogue: Catalogue): string[] {
  if (LABELS === undefined) return [];
  const { labels } = route.settings;
  const settings = LABELS.select({ ...route.settings, labels: { ...labels, appearance: staying(labels.appearance) } });
  const points = route.points.map((point) => ({ ...point, labelAppearance: staying(point.labelAppearance) }));
  const { timeline } = routeTiming(route, aspect, catalogue);
  const at = { timeMs: lastMs, lead: leadAt(timeline, lastMs), seed: SEED, scale: 1 };
  const showing = LABELS.evaluate({ settings, route: { shape: { ...route, points }, timeline }, ...at });
  if (!showing.ok || !isShowing(showing.value)) return [];
  const texts = new Map(showing.value.labels.map(({ pointId, text }) => [pointId, text.trim()]));
  // A label of spaces alone shows no words.
  return travelOrder(route).map((id) => texts.get(id) ?? '').filter((text) => text !== '');
}

/**
 * The scene in words: its length, how many routes, stops and bends, and how many stops show a label; then, for each
 * route with any, those labels. A route with no points is not on the map, so it is neither counted nor numbered.
 * `catalogue` is the one the page's frames are drawn through, whose added features may hold the lead at a stop.
 */
export function summaryOf(
  { scene, background }: Page,
  lengthMs: number,
  catalogue: Catalogue = CATALOGUE,
): SummaryBlock[] {
  // The content's last moment before the scene ends, whatever the content's own end: no label comes in after that.
  const lastMs = contentTime(scene.settings.clock, Infinity, lengthMs);
  const routes = scene.routes.filter((route) => route.points.length > 0);
  const points = routes.flatMap((route) => route.points);
  const stops = points.filter((point) => point.kind === 'stop').length;
  // None while the scene's Text labels is off: the composer then draws no label, whatever the labels' module gives.
  const { textLabels } = scene.settings.export;
  const aspect = aspectOf(background);
  const labels = routes.map((route) => (textLabels ? labelsOf(route, aspect, lastMs, catalogue) : []));
  const bends = points.length - stops;
  const counts = [counted(routes.length, 'route'), counted(stops, 'stop'), counted(bends, 'bend')].join(', ');
  const lists = labels.flatMap((list, i): SummaryBlock[] =>
    (list.length === 0 ? [] : [{ text: `Route ${String(i + 1)}, labels in order:` }, { list }]));
  return [{ text: `Scene length: ${formatTime(lengthMs)}. ${counts}. ${labelsShown(labels.flat().length)}` }, ...lists];
}
