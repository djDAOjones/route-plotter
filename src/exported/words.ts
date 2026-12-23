// CORE-10 stage 2: every word the exported page's player shows or says, and the words its markup shows (stage 3 writes
// those in the page; the two may not import each other, so a test holds the pages' words to these). The words the
// editor also says are the editor's own; a test holds them equal, as this may not reach the editor. The glossary's
// words alone: scene, route, stop, bend, start, end.
//
// The summary describes the scene to someone who cannot see the map. Joe's choice of 22 December 2026: the counts, and
// the labels of the stops that show one, in route order. v3 gave counts alone and said so was deliberate; this
// overrides it. The labels are the author's text, so the page puts every line of it in as text, never as markup.
import { contentTime } from '../core/clock/clock';
import { aspectOf } from '../core/geometry/units';
import { travelOrder } from '../core/model/commands/order';
import type { Route } from '../core/model/scene';
import { routeTimeline } from '../core/timing/timeline';
import type { Page } from './frame';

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

/** The words of the page's markup, in the order the page shows them; the Play button and the times come after `group`. */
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

/** The speeds offered, slowest first: each option's value, how many times normal, and its text. */
export const SPEEDS: readonly { readonly value: number; readonly text: string }[] = [0.25, 0.5, 1, 1.5, 2].map((value) => ({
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

/**
 * The labels of a route's stops that show one, in the order the lead reaches them. A label that fades in shows from
 * the start on the first stop, and on another only once the lead gets there; the scene may end before that.
 */
function labelsOf(route: Route, aspect: number, lastMs: number): string[] {
  const { start, points: reached } = routeTimeline(route, aspect);
  const byId = new Map(route.points.map((point) => [point.id, point]));
  return travelOrder(route).flatMap((id) => {
    const point = byId.get(id);
    if (point?.kind !== 'stop' || point.label.trim() === '') return [];
    const appearance = point.labelAppearance ?? route.settings.labels.appearance;
    if (appearance === 'off') return [];
    const shows = appearance === 'on' || id === start || (reached.get(id)?.arriveMs ?? Infinity) <= lastMs;
    return shows ? [point.label.trim()] : [];
  });
}

/**
 * The scene in words: its length, how many routes, stops and bends, and how many stops show a label; then, for each
 * route with any, those labels. A route with no points is not on the map, so it is neither counted nor numbered.
 */
export function summaryOf({ scene, background }: Page, lengthMs: number): SummaryBlock[] {
  // The content's last moment before the scene ends, whatever the content's own end: no stop is reached after that.
  const lastMs = contentTime(scene.settings.clock, Infinity, lengthMs);
  const routes = scene.routes.filter((route) => route.points.length > 0);
  const points = routes.flatMap((route) => route.points);
  const stops = points.filter((point) => point.kind === 'stop').length;
  const labels = routes.map((route) => labelsOf(route, aspectOf(background), lastMs));
  const counts = [counted(routes.length, 'route'), counted(stops, 'stop'), counted(points.length - stops, 'bend')].join(', ');
  const lists = labels.flatMap((list, i): SummaryBlock[] =>
    (list.length === 0 ? [] : [{ text: `Route ${String(i + 1)}, labels in order:` }, { list }]));
  return [{ text: `Scene length: ${formatTime(lengthMs)}. ${counts}. ${labelsShown(labels.flat().length)}` }, ...lists];
}
