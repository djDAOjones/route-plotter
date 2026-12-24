// CORE-12, stage 7: what the panels can author together, a project can open (criterion 5; the plan's §15, rule 6, the
// panels' half, and plan 244's "one property across all panels"). The scene's, the route's and the stop panel's own
// round trips (scene.authorable.property.test.ts, route.authorable.property.test.ts, stop.authorable.test.ts) each
// author one panel over an otherwise new project; here one project of one route of two stops has all three panels'
// settings authored together, each at the same end of its range, through the settings their controls are handed (one
// edit, committed, as a control makes it). It is then saved and opened, is the same project, and every panel's
// settings over the opened project read back what was authored. Both orders are authored, the scene first and the
// stops first, so a panel's edit that disturbs what another panel wrote before it is caught either way round.
import { describe, expect, it } from 'vitest';
import { decodeHeader } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import {
  BACKGROUND_SETTINGS,
  CLOCK_SETTINGS,
  EXPORT_SETTINGS,
  LABEL_SETTINGS,
  LEAD_SETTINGS,
  LINE_SETTINGS,
  MARKER_SETTINGS,
} from '../../core/config/settings';
import { LIMITS } from '../../core/config/limits';
import {
  newLine,
  newPoint,
  newScene,
  type IdSource,
} from '../../core/model/scene';
import { FOLLOW } from '../kit/choices';
import type { Result, Setting } from '../kit/controls';
import { OKABE_ITO } from '../kit/swatches';
import { createStore, type Store } from '../store/store';
import { routeFittedOf } from './routeSections';
import { fittedOf } from './sections';
import { stopFittedOf } from './stopSections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A project of one route of two stops joined by a line, and their ids. */
function projectOf(): { project: Project; route: string; stops: string[] } {
  const nextId = counter('seed');
  const scene = newScene(nextId);
  const [first] = scene.routes;
  if (first === undefined) throw new Error('a new scene holds a route');
  const points = [0.3, 0.7].map((x) =>
    newPoint(nextId, { x, y: 0.5, kind: 'stop' }),
  );
  const lines = [newLine(nextId, points[0]?.id ?? '', points[1]?.id ?? '')];
  const route = { ...first, points, lines, leadStart: points[0]?.id ?? null };
  return {
    project: { scene: { ...scene, routes: [route] }, images: [] },
    route: route.id,
    stops: points.map((each) => each.id),
  };
}

const storeOf = (project: Project): Store =>
  createStore({ project, nextId: counter('new') });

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
  if (!opened.ok)
    throw new Error(`not opened: ${JSON.stringify(opened.refusal)}`);
  return opened.project;
}

type End = 'min' | 'max';

/** The first or the last of `choices`. */
function pick<C>(choices: readonly C[], end: End): C {
  const found = end === 'min' ? choices[0] : choices.at(-1);
  if (found === undefined) throw new Error('no choices');
  return found;
}

/** One setting a panel hands a control, by name, and the value authored at an end. */
interface Entry {
  readonly name: string;
  readonly value: unknown;
  readonly author: () => Result;
  readonly read: () => unknown;
}

function entry<V>(name: string, setting: Setting<V>, value: V): Entry {
  return {
    name,
    value,
    author: () => author(setting, value),
    read: () => setting.read(),
  };
}

/** The scene panel's eleven at `end`. */
function sceneAt(store: Store, end: End): Entry[] {
  const { background, clock, export: video } = fittedOf(store);
  const { tint, zoom } = BACKGROUND_SETTINGS;
  const { fixedLengthMs, holdAtStartMs, holdAtEndMs } = CLOCK_SETTINGS;
  const { width, height, frameRate } = EXPORT_SETTINGS;
  return [
    entry('Show image', background.showImage, end === 'max'),
    entry('Tint', background.tint, tint[end]),
    entry('Zoom', background.zoom, zoom[end]),
    entry('Length', clock.length, end === 'min' ? 'from content' : 'fixed'),
    entry('Fixed length', clock.fixedLengthMs, fixedLengthMs[end]),
    entry('Hold at start', clock.holdAtStartMs, holdAtStartMs[end]),
    entry('Hold at end', clock.holdAtEndMs, holdAtEndMs[end]),
    entry('Width', video.width, width[end]),
    entry('Height', video.height, height[end]),
    entry('Frame rate', video.frameRate, frameRate[end]),
    entry('Text labels', video.textLabels, end === 'max'),
  ];
}

/** The route panel's twelve at `end`, the head colour's control last (its pick at `end`: FOLLOW, or a plain hex). */
function routeAt(store: Store, routeId: string, end: End): Entry[] {
  const { line, lead, headColourOrLine } = routeFittedOf(store, routeId);
  const { thickness, trailLength, dash, appearance } = LINE_SETTINGS;
  const { speed, totalTimeMs, startsAtMs, timing, headStyle } = LEAD_SETTINGS;
  const first = end === 'min';
  return [
    entry('Line colour', line.colour, first ? '#000000' : '#ffffff'),
    entry('Line width', line.thickness, thickness[end]),
    entry('Dash', line.dash, pick(dash.choices, end)),
    entry('Line appearance', line.appearance, pick(appearance.choices, end)),
    entry('Trail length', line.trailLength, trailLength[end]),
    entry('Lead shown', lead.visible, !first),
    entry('Timing', lead.timing, pick(timing.choices, end)),
    entry('Speed', lead.speed, speed[end]),
    entry('Total time', lead.totalTimeMs, totalTimeMs[end]),
    entry('Starts at', lead.startsAtMs, startsAtMs[end]),
    entry('Head', lead.headStyle, pick(headStyle.choices, end)),
    entry('Head colour', headColourOrLine, first ? FOLLOW : '#0072B2'),
  ];
}

/** Label's eight at `end` through `labels`; the first swatch the route's default, the last Okabe-Ito's last. */
function labelsAt(
  labels: ReturnType<typeof stopFittedOf>['labels'],
  end: End,
): Entry[] {
  const {
    size,
    width,
    offsetX,
    offsetY,
    backgroundOpacity,
    appearance,
    textColour,
    backgroundColour,
  } = LABEL_SETTINGS;
  const swatch = (first: string): string =>
    end === 'min' ? first : pick(OKABE_ITO, 'max').hex;
  return [
    entry('Label', labels.appearance, pick(appearance.choices, end)),
    entry('Label size', labels.size, size[end]),
    entry('Label width', labels.width, width[end]),
    entry('Label across', labels.offsetX, offsetX[end]),
    entry('Label down', labels.offsetY, offsetY[end]),
    entry('Label text colour', labels.textColour, swatch(textColour.default)),
    entry(
      'Label background',
      labels.backgroundColour,
      swatch(backgroundColour.default),
    ),
    entry(
      'Label background opacity',
      labels.backgroundOpacity,
      backgroundOpacity[end],
    ),
  ];
}

/** The stop panel at `end`: over both stops, Marker's five, Label's eight and the Pause; then the route's labels. */
function stopsAt(
  store: Store,
  routeId: string,
  stops: readonly string[],
  end: End,
): Entry[] {
  const fitted = stopFittedOf(store, routeId, stops);
  const { markers, pause } = fitted;
  if (markers.rotation === null || markers.turn === null || pause === null)
    throw new Error('stops are chosen');
  return [
    entry('Marker', markers.style, pick(MARKER_SETTINGS.style.choices, end)),
    entry(
      'Marker colour',
      markers.colour,
      end === 'min' ? pick(OKABE_ITO, 'min').hex : pick(OKABE_ITO, 'max').hex,
    ),
    entry('Marker size', markers.size, MARKER_SETTINGS.size[end]),
    entry('Marker turns', markers.rotation, end === 'min' ? 'fixed' : 'auto'),
    entry('Marker angle', markers.turn, end === 'min' ? -180 : 180),
    ...labelsAt(fitted.labels, end),
    entry('Pause (seconds)', pause, end === 'min' ? 0 : LIMITS.pauseMs / 1000),
    ...labelsAt(stopFittedOf(store, routeId, []).labels, end).map((each) => ({
      ...each,
      name: `Route’s ${each.name}`,
    })),
  ];
}

/** All three panels' entries at `end` on `store`, by panel. */
function panelsAt(
  store: Store,
  route: string,
  stops: readonly string[],
  end: End,
) {
  return {
    scene: sceneAt(store, end),
    route: routeAt(store, route, end),
    stops: stopsAt(store, route, stops, end),
  };
}

/** Sets each, its own step, and proves each took. */
function authorAll(entries: readonly Entry[]): void {
  for (const { name, value, author: set, read } of entries) {
    expect(set(), `${name} set to ${String(value)}`).toMatchObject({
      ok: true,
    });
    expect(read(), name).toBe(value);
  }
}

const readOf = (entries: readonly Entry[]) =>
  entries.map(({ name, read }) => [name, read()]);
const valuesOf = (entries: readonly Entry[]) =>
  entries.map(({ name, value }) => [name, value]);

const ORDERS = [
  ['the scene, the route, then the stops', ['scene', 'route', 'stops']],
  ['the stops, the route, then the scene', ['stops', 'route', 'scene']],
] as const;
const CASES = (['min', 'max'] as const).flatMap((end) =>
  ORDERS.map(([said, order]) => [end, said, order] as const),
);

describe('what the panels can author together, a project can open (criterion 5)', () => {
  it.each(CASES)(
    'with every panel’s settings at its %s, authored %s, the project saves, opens the same and reads back',
    async (end, _said, order) => {
      const { project: made, route, stops } = projectOf();
      const store = storeOf(made);
      const panels = panelsAt(store, route, stops, end);
      for (const panel of order) authorAll(panels[panel]);
      // Each panel's settings still read what was authored once all three are, before saving.
      for (const panel of order)
        expect(readOf(panels[panel]), panel).toEqual(valuesOf(panels[panel]));
      const { project } = store.getState();
      const opened = await savedAndOpened(project);
      expect(opened).toEqual(project);
      const again = panelsAt(storeOf(opened), route, stops, end);
      for (const panel of order)
        expect(readOf(again[panel]), `${panel}, opened`).toEqual(
          valuesOf(panels[panel]),
        );
    },
  );
});
