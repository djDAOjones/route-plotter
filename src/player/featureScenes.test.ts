// FEAT-08 (A5): the one test that records the scenes each added feature keeps in its own folder. A feature's builder
// writes `src/features/<id>/scenes.ts`, exporting `SCENES` (the contract's `FeatureScene`: a name, a scene, any further
// moments), and nothing here: this file finds every folder's scenes by a glob, since outside a feature's folder only
// the two catalogues may import one (.dependency-cruiser.cjs, rule 4), tests included. Each scene is drawn through the
// real catalogue and the real composer as src/player/goldens.test.ts draws the core's (the export module's frame, seed
// 7, a 400 × 300 picture, five moments of its length, then any further ones), and the recorder's text is compared line
// for line with `src/features/<id>/goldens/<name>.txt`. The background mask's calls are recorded too, after their
// frame's and under a heading of their own, since a reveal draws nowhere else.
//
// It fails, comparing or recording, when: a folder keeps scenes and the catalogue adds no feature of its name (the
// composer would draw the scene without it, and the recording would prove nothing); an added feature keeps no scene; a
// scene would be refused at Open; a scene does not hold its own folder's feature; a name is not a file's or is used
// twice; a further moment is no time; any frame gives a report; or a frame differs when the moments are drawn in
// another order, twice, or from a copy of the scene, frozen or not, since a frame is a function of the time, the scene
// and the seed alone. Comparing, also when a recording is missing or differs. Either way, when a recording is no
// scene's. So a feature's line goes into the catalogue first, then its scenes and their recordings, in one commit.
//
// A plain run, here or in CI, never writes a recording. To record on purpose, run
//   UPDATE_GOLDENS=1 npx vitest run src/player/featureScenes.test.ts --update
// (UPDATE_GOLDENS=1 alone writes a missing recording, never a stale one), delete any recording whose scene is gone, and
// then read the diff of every recording, line by line, before committing it.
//
// The first test judges the catalogue's own features. The rest prove each refusal with features and scenes made for
// the test, in no catalogue and no folder, since a refusal that has never refused proves nothing.
import { describe, expect, test } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import { playLength } from '../core/clock/clock';
import type { FeatureScene } from '../core/feature/contract';
import type { Size } from '../core/geometry/transform';
import { checkScene, newLine, newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import { group, number } from '../core/schema/field';
import {
  CATALOGUE,
  declarationsOf,
  type AddedRouteFeature,
  type AddedSceneFeature,
  type Catalogue,
} from '../features/catalogue';
import { compose, contentEnd, type FrameRequest } from './compose';

const UPDATE = import.meta.env.UPDATE_GOLDENS === '1';

/** What a feature's `scenes.ts` gives. The glob's type is not checked against the file, so the list may be missing. */
interface Kept {
  readonly SCENES?: readonly FeatureScene[];
}

const KEPT = import.meta.glob<Kept>('../features/*/scenes.ts', { eager: true });
const RECORDINGS = import.meta.glob<string>('../features/*/goldens/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const PICTURE = { width: 400, height: 300 };
const MOMENTS = ['the start', 'a quarter', 'the middle', 'three quarters', 'the end'];
const SEED = 7;
const source = { ...PICTURE, close() {} };

/**
 * The frame's size as a video export reaches it, as src/player/goldens.test.ts finds it: the export module, by its id
 * in the catalogue, evaluated on the scene's settings; its framing is held untyped, so its size is read with care.
 */
function frameSizeOf(scene: Scene, catalogue: Catalogue): Size {
  const exporter = catalogue.scene.find((feature) => feature.id === 'export');
  if (exporter === undefined) throw new Error('the catalogue holds no export module');
  const settings = exporter.select(scene.settings);
  const still = { timeMs: 0, seed: SEED, scale: 1, travellerAt: () => null, contentEndMs: 0 };
  const framing = exporter.evaluate({ settings, ...still });
  if (!framing.ok) throw new Error(`the export module reports: ${framing.reason}`);
  const { value } = framing;
  const size = typeof value === 'object' && value !== null && 'size' in value ? value.size : null;
  if (typeof size !== 'object' || size === null || !('width' in size) || !('height' in size)) {
    throw new Error(`the export module’s framing has no size: ${JSON.stringify(value)}`);
  }
  const { width, height } = size;
  if (typeof width !== 'number' || typeof height !== 'number') throw new Error('the export module’s size is no size');
  return { width, height };
}

/** One moment a scene is drawn at: `at` is its place in the recording, whatever the order it is drawn in. */
interface Moment {
  readonly at: number;
  readonly name: string;
  readonly sceneMs: number;
}

/**
 * One scene drawn at its moments, in the order given: each frame's text, the text its recording holds, and every report
 * a frame gave. A frame's own calls come first, then its mask's, when the frame asked for a mask, then its reports.
 */
function recorded(
  { scene, moments = [] }: Pick<FeatureScene, 'scene' | 'moments'>,
  catalogue: Catalogue,
  order: (inTurn: readonly Moment[]) => readonly Moment[] = (inTurn) => inTurn,
) {
  const size = frameSizeOf(scene, catalogue);
  const content = { scene, seed: SEED, size, image: { ...PICTURE, source } };
  const length = playLength(scene.settings.clock, contentEnd(content, catalogue));
  const shares = MOMENTS.map((name, i) => ({ name, sceneMs: Math.round((length * i) / (MOMENTS.length - 1)) }));
  const further = moments.map((sceneMs) => ({ name: 'a further moment', sceneMs }));
  const reports: string[] = [];
  const inTurn = [...shares, ...further].map((each, at) => ({ ...each, at }));
  const frames = order(inTurn).map(({ name, sceneMs, at }) => {
    const frame = new Recorder();
    const masks: Recorder[] = [];
    const surface: FrameRequest['surface'] = () => {
      const context = new Recorder();
      masks.push(context);
      return { context, image: source };
    };
    const given = compose(frame, { ...content, sceneMs, surface }, catalogue);
    const told = given.map((report) => `report ${JSON.stringify(report)}`);
    reports.push(...told.map((report) => `at ${sceneMs} ms, ${report}`));
    const masked = masks.flatMap((mask) => ['## its mask', ...mask.take()]);
    const lines = [`# ${name}: ${sceneMs} ms of ${Math.round(length)}`, ...frame.take(), ...masked, ...told];
    return { at, sceneMs, text: lines.join('\n') };
  });
  return { frames, text: `${frames.map(({ text }) => text).join('\n')}\n`, reports };
}

const freeze = <T,>(value: T): T => {
  if (typeof value === 'object' && value !== null) Object.values(value).forEach(freeze);
  return Object.freeze(value);
};

/** The other ways a scene's moments are drawn, each to give the frames its recording holds. */
const OTHER_WAYS = [
  {
    how: 'a frozen copy, the last moment first and each one twice',
    copy: (scene: Scene) => freeze(structuredClone(scene)),
    order: (inTurn: readonly Moment[]) => [...inTurn].reverse().flatMap((each) => [each, each]),
  },
  {
    how: 'a copy not frozen, every second moment first',
    copy: (scene: Scene) => structuredClone(scene),
    order: (inTurn: readonly Moment[]) => [1, 0].flatMap((odd) => inTurn.filter(({ at }) => at % 2 === odd)),
  },
];

/** Every frame that is not the recording's when the scene is drawn another way, in words. */
function unsteady({ scene, moments }: FeatureScene, first: ReturnType<typeof recorded>, catalogue: Catalogue) {
  return OTHER_WAYS.flatMap(({ how, copy, order }) => {
    const { frames } = recorded({ scene: copy(scene), ...(moments && { moments }) }, catalogue, order);
    const other = frames.filter(({ at, text }) => text !== first.frames[at]?.text);
    return [...new Set(other.map(({ sceneMs }) => `at ${sceneMs} ms, its frame differs when drawn from ${how}`))];
  });
}

const FOLDER = /^\.\.\/features\/([^/]+)\//;
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const recordingOf = (id: string, name: string) => `../features/${id}/goldens/${name}.txt`;

/** Whether the scene holds the feature where it runs: on a route for a route feature, on the scene for a scene's. */
function holds(scene: Scene, id: string, on: 'route' | 'scene'): boolean {
  const has = ({ features }: { readonly features?: object }) => features !== undefined && Object.hasOwn(features, id);
  return on === 'scene' ? has(scene) : scene.routes.some(has);
}

/** Why one scene cannot be recorded, in words; null when it can. */
function refusal({ name, scene, moments = [] }: FeatureScene, id: string, on: 'route' | 'scene', known: Known) {
  if (!NAME.test(name)) return 'its name is not lower-case words joined by hyphens';
  const checked = checkScene(scene, [], known);
  if (!checked.ok) {
    const problems = checked.problems.map(({ path, rule }) => `${path} (${rule})`);
    return `it would be refused at Open: ${problems.join(', ')}`;
  }
  if (!holds(scene, id, on)) return `it does not hold "${id}" on ${on === 'route' ? 'any route' : 'the scene'}`;
  if (moments.some((sceneMs) => !Number.isFinite(sceneMs) || sceneMs < 0)) return 'a further moment is no time';
  return null;
}

type Known = ReturnType<typeof declarationsOf>;

/**
 * Every fault in the scenes found, in words, and each sound scene's drawing by its recording's path. `kept` is what
 * the glob finds, by path; the catalogue is the one the scenes are drawn through.
 */
function judge(kept: Readonly<Record<string, Kept>>, catalogue: Catalogue) {
  const faults: string[] = [];
  const drawn = new Map<string, string>();
  const known = declarationsOf(catalogue);
  const added = new Map<string, 'route' | 'scene'>();
  for (const id of Object.keys(known.route)) added.set(id, 'route');
  for (const id of Object.keys(known.scene)) added.set(id, 'scene');
  const scened = new Set<string>();
  for (const [path, { SCENES }] of Object.entries(kept)) {
    const id = FOLDER.exec(path)?.[1] ?? '';
    const on = added.get(id);
    if (on === undefined) {
      faults.push(`${path}: the catalogue adds no feature "${id}"; its line goes in before its scenes are recorded`);
      continue;
    }
    if (SCENES === undefined || SCENES.length === 0) continue;
    scened.add(id);
    const names = new Set<string>();
    for (const each of SCENES) {
      const at = `${id}/${each.name}`;
      const why = names.has(each.name) ? 'its name is used twice in its folder' : refusal(each, id, on, known);
      names.add(each.name);
      if (why !== null) {
        faults.push(`${at}: ${why}`);
        continue;
      }
      const first = recorded(each, catalogue);
      const wrong = first.reports.length > 0 ? first.reports : unsteady(each, first, catalogue);
      if (wrong.length > 0) faults.push(...wrong.map((why) => `${at}: ${why}`));
      else drawn.set(recordingOf(id, each.name), first.text);
    }
  }
  for (const id of added.keys()) {
    if (scened.has(id)) continue;
    faults.push(`the added feature "${id}" keeps no scene: src/features/${id}/scenes.ts lists them`);
  }
  return { faults, drawn };
}

/** The recordings that are no drawn scene's: left behind by a scene that has gone, or one that is now refused. */
function strays(drawn: ReadonlyMap<string, string>, recordings: Readonly<Record<string, string>>): string[] {
  const left = Object.keys(recordings).filter((path) => !drawn.has(path));
  return left.map((path) => `${path} is no scene’s recording: delete it, or name its scene`);
}

/** Where what is drawn and what is recorded part: a recording missing, or differing, by its first line that does. */
function differences(drawn: ReadonlyMap<string, string>, recordings: Readonly<Record<string, string>>): string[] {
  return [...drawn].flatMap(([path, text]) => {
    const recording = recordings[path];
    if (recording === undefined) {
      return [`${path} is missing: a recording is written only on purpose (this file’s heading says how)`];
    }
    const lines = text.split('\n');
    const theirs = recording.split('\n');
    const at = lines.findIndex((line, i) => line !== theirs[i]);
    const first = at === -1 && theirs.length > lines.length ? lines.length : at;
    return first === -1 ? [] : [`${path} differs from what is drawn, first at line ${first + 1}`];
  });
}

test('every added feature in the catalogue draws its scenes as their recordings, line for line', async () => {
  const { faults, drawn } = judge(KEPT, CATALOGUE);
  expect(faults).toEqual([]);
  expect(strays(drawn, RECORDINGS)).toEqual([]);
  for (const [path, text] of drawn) {
    if (UPDATE) await expect(text).toMatchFileSnapshot(path);
    else if (RECORDINGS[path] !== undefined) expect(text.split('\n'), path).toEqual(RECORDINGS[path].split('\n'));
  }
  if (!UPDATE) expect(differences(drawn, RECORDINGS)).toEqual([]);
});

describe('what the test refuses, proved with features and scenes made for it', () => {
  const FIELDS = { share: number({ default: 100, min: 0, max: 100, unit: 'percent', description: 'share' }) };
  type F = typeof FIELDS;
  const words = {
    title: 'made for the test',
    description: 'made for the test',
    settings: group({ of: FIELDS, description: 'settings made for the test' }),
  };
  const glow: AddedRouteFeature<F, F, F, unknown> = {
    ...words,
    id: 'glow',
    group: 'line',
    evaluate: () => ({ ok: true, value: null }),
    end: () => null,
    layers: { lineEdges: (context) => context.fillText('glow', 0, 0) },
  };
  const reveal: AddedSceneFeature<F, F, unknown> = {
    ...words,
    id: 'reveal',
    group: 'background',
    refersTo: () => [],
    evaluate: () => ({ ok: true, value: null }),
    end: () => null,
    layers: { backgroundMask: (context) => context.fillText('uncovered', 0, 0) },
  };
  const adding = (route: readonly (typeof glow)[], scene: readonly (typeof reveal)[] = []): Catalogue => ({
    ...CATALOGUE,
    added: { route, scene },
  });

  /** One route of two stops, holding on the route and on the scene the features named, each at `share`. */
  function holding(route: readonly string[], onScene: readonly string[] = [], share = 50): Scene {
    let n = 0;
    const nextId = () => `id${(n += 1)}`;
    const settings = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, { share }]));
    const a = newPoint(nextId, { x: 0.2, y: 0.5, kind: 'stop' });
    const b = newPoint(nextId, { x: 0.8, y: 0.5, kind: 'stop' });
    const walked = { ...newRoute(nextId), points: [a, b], lines: [newLine(nextId, a.id, b.id)], leadStart: a.id };
    const made: Scene = { ...newScene(nextId), routes: [walked] };
    if (route.length > 0) walked.features = settings(route);
    if (onScene.length > 0) made.features = settings(onScene);
    return made;
  }

  const scenesOf = (id: string) => `../features/${id}/scenes.ts`;
  const lit: FeatureScene = { name: 'lit', scene: holding(['glow']), moments: [1234] };
  const half: FeatureScene = { name: 'half-shown', scene: holding([], ['reveal']) };
  const both = adding([glow], [reveal]);
  const sound = { [scenesOf('glow')]: { SCENES: [lit] }, [scenesOf('reveal')]: { SCENES: [half] } };
  /** The faults of `glow`'s scenes alone, in a catalogue that adds `glow`. */
  const faultsOf = (...scenes: FeatureScene[]) =>
    judge({ [scenesOf('glow')]: { SCENES: scenes } }, adding([glow])).faults;

  test('a listed feature’s scene is drawn with it, at five moments and any further, the mask’s calls too', () => {
    const { faults, drawn } = judge(sound, both);
    expect(faults).toEqual([]);
    expect([...drawn.keys()]).toEqual([recordingOf('glow', 'lit'), recordingOf('reveal', 'half-shown')]);
    const text = drawn.get(recordingOf('glow', 'lit')) ?? '';
    expect(text.match(/^# .*$/gm)?.map((heading) => heading.replace(/ of \d+$/, ''))).toEqual([
      '# the start: 0 ms', expect.stringMatching(/^# a quarter: \d+ ms$/), expect.stringMatching(/^# the middle: /),
      expect.stringMatching(/^# three quarters: /), expect.stringMatching(/^# the end: /),
      '# a further moment: 1234 ms',
    ]);
    expect(text.match(/^fillText "glow" 0 0/gm)).toHaveLength(6);
    expect(text).not.toContain('## its mask');
    const masked = drawn.get(recordingOf('reveal', 'half-shown')) ?? '';
    const frames = masked.split(/^# /m).slice(1);
    expect(frames).toHaveLength(5);
    // Each frame's own calls, then its mask's under the heading: the reveal's drawing is among those and nowhere else.
    for (const frame of frames) {
      const [own = '', mask = ''] = frame.split('## its mask\n');
      expect([own.includes('"uncovered"'), mask.includes('fillText "uncovered" 0 0')]).toEqual([false, true]);
    }
    expect(differences(drawn, Object.fromEntries(drawn))).toEqual([]);
    expect(strays(drawn, Object.fromEntries(drawn))).toEqual([]);
  });

  test('a recording missing, one that differs, and one that is no scene’s', () => {
    const { drawn } = judge(sound, both);
    const [[glowPath, glowText] = ['', ''], [revealPath] = ['']] = [...drawn];
    expect(differences(drawn, { [glowPath]: glowText })).toEqual([expect.stringContaining(`${revealPath} is missing`)]);
    const stale = { ...Object.fromEntries(drawn), [glowPath]: glowText.replace('"glow"', '"dim"') };
    expect(differences(drawn, stale)).toEqual([expect.stringMatching(/glow\/goldens\/lit\.txt differs.* line \d+$/)]);
    const longer = { ...Object.fromEntries(drawn), [glowPath]: `${glowText}more\n` };
    expect(differences(drawn, longer)).toHaveLength(1);
    const gone = recordingOf('glow', 'gone');
    expect(strays(drawn, { ...Object.fromEntries(drawn), [gone]: '' })).toEqual([expect.stringContaining(gone)]);
  });

  test('a folder with scenes whose feature the catalogue does not add: its scenes are not drawn without it', () => {
    const { faults, drawn } = judge(sound, adding([], [reveal]));
    expect(faults).toEqual([expect.stringContaining('the catalogue adds no feature "glow"')]);
    expect([...drawn.keys()]).toEqual([recordingOf('reveal', 'half-shown')]);
  });

  test('an added feature with no scenes file, an empty list, or no list', () => {
    const none = [expect.stringContaining('the added feature "glow" keeps no scene')];
    expect(judge({}, adding([glow])).faults).toEqual(none);
    expect(judge({ [scenesOf('glow')]: { SCENES: [] } }, adding([glow])).faults).toEqual(none);
    expect(judge({ [scenesOf('glow')]: {} }, adding([glow])).faults).toEqual(none);
  });

  test('a scene Open would refuse: one holding a feature the catalogue lacks, or a setting out of range', () => {
    const unlisted = faultsOf({ name: 'lit', scene: holding(['glow', 'crowd']) });
    expect(unlisted).toEqual([expect.stringMatching(/^glow\/lit: it would be refused at Open: .*crowd/)]);
    const tooMuch = faultsOf({ name: 'lit', scene: holding(['glow'], [], 250) });
    expect(tooMuch).toEqual([expect.stringMatching(/^glow\/lit: it would be refused at Open: .*glow\.share/)]);
  });

  test('a scene that does not hold its own folder’s feature, which Open alone would pass', () => {
    expect(checkScene(holding([]), [], declarationsOf(adding([glow]))).ok).toBe(true);
    expect(faultsOf({ name: 'lit', scene: holding([]) })).toEqual(['glow/lit: it does not hold "glow" on any route']);
    const misplaced = { name: 'half-shown', scene: holding(['glow']) };
    const elsewhere = judge({ [scenesOf('reveal')]: { SCENES: [misplaced] } }, both);
    expect(elsewhere.faults).toContain('reveal/half-shown: it does not hold "reveal" on the scene');
  });

  test('a frame that gives a report, from an evaluation or from a drawing', () => {
    const failing = { ...glow, evaluate: () => ({ ok: false as const, reason: 'no light' }) };
    const { faults, drawn } = judge({ [scenesOf('glow')]: { SCENES: [lit] } }, adding([failing]));
    expect(faults).toHaveLength(6);
    expect(faults[0]).toMatch(/^glow\/lit: at 0 ms, report .*"featureId":"glow".*no light/);
    expect(drawn.size).toBe(0);
    const throwing = { ...glow, layers: { lineEdges: () => { throw new Error('no ink'); } } };
    expect(judge({ [scenesOf('glow')]: { SCENES: [lit] } }, adding([throwing])).faults[0]).toContain('no ink');
    for (const colour of ['not-a-colour', 'rgb(10deg, 0, 0)', 'rgba(0, 0, 0, 1deg)']) {
      const miscoloured: typeof glow = {
        ...glow,
        layers: { lineEdges: (context) => context.createRadialGradient(0, 0, 0, 0, 0, 9).addColorStop(0, colour) },
      };
      const unpainted = judge({ [scenesOf('glow')]: { SCENES: [lit] } }, adding([miscoloured]));
      expect(unpainted.faults[0], colour).toMatch(/^glow\/lit: at 0 ms, report .*no colour/);
    }
  });

  test('a name that is no file’s, a name used twice, and a further moment that is no time', () => {
    expect(faultsOf({ ...lit, name: 'Lit Up' })).toEqual([expect.stringContaining('not lower-case words')]);
    expect(faultsOf({ ...lit, name: '../lit' })).toHaveLength(1);
    expect(faultsOf(lit, lit)).toEqual(['glow/lit: its name is used twice in its folder']);
    expect(faultsOf({ ...lit, moments: [Number.NaN] })).toEqual(['glow/lit: a further moment is no time']);
    expect(faultsOf({ ...lit, moments: [-1] })).toHaveLength(1);
  });

  test('a frame that depends on the frames drawn before it, though each is right when drawn in order', () => {
    // One keeps the latest time it has seen. The other forgets it at time 0, so only another order shows its fault.
    for (const forgets of [false, true]) {
      let latest = 0;
      const evaluate = ({ timeMs }: { readonly timeMs: number }) => {
        latest = forgets && timeMs === 0 ? 0 : Math.max(latest, timeMs);
        return { ok: true as const, value: latest };
      };
      const layers: (typeof glow)['layers'] = { lineEdges: (context, value) => context.fillText(String(value), 0, 0) };
      const scenes = { [scenesOf('glow')]: { SCENES: [{ ...lit, moments: [] }] } };
      const { faults, drawn } = judge(scenes, adding([{ ...glow, evaluate, layers }]));
      const at = forgets ? '[1-9]\\d*' : '0';
      const fault = new RegExp(`^glow/lit: at ${at} ms, its frame differs when drawn from `);
      expect(faults).toContainEqual(expect.stringMatching(fault));
      expect(drawn.size).toBe(0);
    }
  });

  test('a frame that differs for a frozen scene, or for a copy of the scene', () => {
    const { scene } = lit;
    const kept = scene.routes[0]?.features?.['glow'];
    const by = (value: (settings: object) => unknown): typeof glow => ({
      ...glow,
      evaluate: ({ settings }) => ({ ok: true, value: value(settings) }),
      layers: { lineEdges: (context, drawnAs) => context.fillText(String(drawnAs), 0, 0) },
    });
    for (const value of [Object.isFrozen, (settings: object) => settings === kept]) {
      const { faults } = judge({ [scenesOf('glow')]: { SCENES: [lit] } }, adding([by(value)]));
      expect(faults).toContainEqual(expect.stringContaining('its frame differs when drawn from '));
    }
  });
});
