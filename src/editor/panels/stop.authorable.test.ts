// CORE-12, stage 5b: what the stop panel can author, a project can open (the owner's criterion 5, wish CORE-12.45; the
// plan's §15, rule 6, the panels' half for stops), as route.authorable.property.test.ts proves for the route panel.
// Over two stops, each stop setting the panel's controls are handed (`stopFittedOf(store, route, stops)`: Marker's
// style, colour, size, rotation and angle, Label's eight, and the Pause in seconds) is set, one edit committed as a
// control makes it, to each end of its range (Marker size 4 and 16 px, angle -180 and 180°, Pause 0 and 600 s, Label
// size 16 and 48 px, width 5 and 50 %, across and down -50 and 50 %, background opacity 0 and 1, each colour the first
// and the last swatch its control offers, each choice its first and last word); and with no stop chosen the route's
// own label values, the same. The
// project is then saved and opened, is the same project, and the panel's settings over the opened project read back
// every value authored.
import { describe, expect, it } from 'vitest';
import { decodeHeader } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import { LABEL_SETTINGS, MARKER_SETTINGS } from '../../core/config/settings';
import { LIMITS } from '../../core/config/limits';
import { OKABE_ITO } from '../kit/swatches';
import { newLine, newPoint, newScene, type IdSource } from '../../core/model/scene';
import type { Result, Setting } from '../kit/controls';
import { createStore, type Store } from '../store/store';
import { stopFittedOf, type StopFitted } from './stopSections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A project of one route of two stops, and their ids. */
function projectOf(): { project: Project; route: string; stops: string[] } {
  const nextId = counter('seed');
  const scene = newScene(nextId);
  const [first] = scene.routes;
  if (first === undefined) throw new Error('a new scene holds a route');
  const points = [0.3, 0.7].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  const lines = [newLine(nextId, points[0]?.id ?? '', points[1]?.id ?? '')];
  const route = { ...first, points, lines, leadStart: points[0]?.id ?? null };
  return {
    project: { scene: { ...scene, routes: [route] }, images: [] },
    route: route.id,
    stops: points.map((each) => each.id),
  };
}

const storeOf = (project: Project): Store => createStore({ project, nextId: counter('new') });

/** One edit of `setting` to `value`, committed, as a control makes it; a refused value is given up. */
function author<V>(setting: Setting<V>, value: V): Result {
  const begun = setting.begin();
  if (!begun.ok) return begun;
  const set = begun.edit.set(value);
  if (!set.ok) {
    begun.edit.cancel();
    return set;
  }
  return begun.edit.commit();
}

async function savedAndOpened(project: Project): Promise<Project> {
  const saved = await saveProject(project, decodeHeader);
  if (!saved.ok) throw new Error(`not saved: ${JSON.stringify(saved.refusal)}`);
  const opened = await openProject(saved.bytes, decodeHeader);
  if (!opened.ok) throw new Error(`not opened: ${JSON.stringify(opened.refusal)}`);
  return opened.project;
}

type End = 'min' | 'max';

/**
 * A colour control's first or last swatch, as the panel offers it: Marker colour the Okabe-Ito eight; Label text
 * colour and Label background the route's default first (Near black, White), then the eight (the labels' editor
 * part's TEXT_SWATCHES and BACKGROUND_SWATCHES, which only the catalogues may import), so no colour is authored here
 * that no control offers.
 */
function swatchAt(first: string, end: End): string {
  return end === 'min' ? first : pick(OKABE_ITO, 'max').hex;
}

/** The first or the last of `choices`. */
function pick<C>(choices: readonly C[], end: End): C {
  const found = end === 'min' ? choices[0] : choices.at(-1);
  if (found === undefined) throw new Error('no choices');
  return found;
}

/** One setting the panel hands a control, by name, the value authored at an end, and how to set and read it. */
interface Entry {
  readonly name: string;
  readonly value: unknown;
  readonly author: () => Result;
  readonly read: () => unknown;
  /** Over stops, whose value it shows; none for the route's own or the Pause. */
  readonly whose: (() => string | undefined) | undefined;
}
type Authored = readonly Entry[];

/** `setting` and the `value` it is to hold, as one entry. */
function entry<V>(name: string, setting: Setting<V> & { whose?: () => string | undefined }, value: V): Entry {
  return { name, value, author: () => author(setting, value), read: () => setting.read(), whose: setting.whose };
}

/** Label's eight at `end`, through the settings `labels` (the route's own, or the stops'). */
function labelsAt(labels: StopFitted['labels'], end: End): Authored {
  const { size, width, offsetX, offsetY, backgroundOpacity, appearance, textColour, backgroundColour } = LABEL_SETTINGS;
  return [
    entry('Label', labels.appearance, pick(appearance.choices, end)),
    entry('Label size', labels.size, size[end]),
    entry('Label width', labels.width, width[end]),
    entry('Label across', labels.offsetX, offsetX[end]),
    entry('Label down', labels.offsetY, offsetY[end]),
    entry('Label text colour', labels.textColour, swatchAt(textColour.default, end)),
    entry('Label background', labels.backgroundColour, swatchAt(backgroundColour.default, end)),
    entry('Label background opacity', labels.backgroundOpacity, backgroundOpacity[end]),
  ];
}

/** Every stop setting over the stops at `end`: Marker's, Label's and the Pause in seconds. */
function stopsAt(fitted: StopFitted, end: End): Authored {
  const { markers, pause } = fitted;
  if (markers.rotation === null || markers.turn === null || pause === null) throw new Error('stops are chosen');
  return [
    entry('Marker', markers.style, pick(MARKER_SETTINGS.style.choices, end)),
    entry('Marker colour', markers.colour, swatchAt(pick(OKABE_ITO, 'min').hex, end)),
    entry('Marker size', markers.size, MARKER_SETTINGS.size[end]),
    entry('Marker turns', markers.rotation, end === 'min' ? 'fixed' : 'auto'),
    entry('Marker angle', markers.turn, end === 'min' ? -180 : 180),
    ...labelsAt(fitted.labels, end),
    entry('Pause (seconds)', pause, end === 'min' ? 0 : LIMITS.pauseMs / 1000),
  ];
}

/** Sets each, its own step, and proves each took. */
function authorAll(authored: Authored): void {
  for (const { name, value, author: set, read } of authored) {
    expect(set(), `${name} set to ${String(value)}`).toMatchObject({ ok: true });
    expect(read(), name).toBe(value);
  }
}

/** What each setting reads: its name and value. */
const readOf = (authored: Authored) => authored.map(({ name, read }) => [name, read()]);
/** What each was authored to: its name and value. */
const valuesOf = (authored: Authored) => authored.map(({ name, value }) => [name, value]);

describe('what the stop panel can author, a project can open (criterion 5)', () => {
  it.each(['min', 'max'] as const)(
    'with every stop setting and the route’s label values at their %s, it saves, opens the same and reads back',
    async (end) => {
      const { project: made, route, stops } = projectOf();
      const store = storeOf(made);
      const overStops = stopsAt(stopFittedOf(store, route, stops), end);
      const ofRoute = labelsAt(stopFittedOf(store, route, []).labels, end);
      authorAll(overStops);
      authorAll(ofRoute);
      const { project } = store.getState();
      const opened = await savedAndOpened(project);
      expect(opened).toEqual(project);
      const again = storeOf(opened);
      const stopsAgain = stopsAt(stopFittedOf(again, route, stops), end);
      const routeAgain = labelsAt(stopFittedOf(again, route, []).labels, end);
      expect(readOf(stopsAgain)).toEqual(valuesOf(overStops));
      expect(readOf(routeAgain)).toEqual(valuesOf(ofRoute));
      // Each stop holds its own value of each, so none draws "As route" once opened (the Pause has no route value).
      const whose = stopsAgain.flatMap(({ name, whose: said }) => (said === undefined ? [] : [[name, said()]]));
      expect(whose).toHaveLength(13);
      expect(whose.filter(([, held]) => held !== 'own')).toEqual([]);
    },
  );
});
