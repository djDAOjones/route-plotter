// FEAT-08: added features' settings in the scene: kept by feature id on the scene, a route, a point and a line; checked
// by the declarations handed in; refused where the feature they belong to is not added. Two features made for the test.
import { describe, expect, it } from 'vitest';
import { filled } from '../schema/fill';
import { boolean, group, number, type Fields, type Rule, type Values } from '../schema/field';
import { leadWalk } from '../timing/walk';
import { settingsOn, type Added } from './added';
import { deletePoints, duplicatePoints, splitLine } from './commands/editing';
import { isRefusal } from './commands/graph';
import { checkScene, newLine, newPoint, newScene, sceneOf, type Route, type Scene } from './scene';

const share = number({ default: 100, min: 0, max: 100, unit: 'percent', description: 'share' });
const zoom = number({ default: 1, min: 1, max: 16, unit: 'times', description: 'zoom' });
const size = number({ default: 5, min: 1, max: 9, unit: 'pixels', description: 'size' });
const busy = group({ of: { share }, description: 'busy' });
const KNOWN: Added = {
  route: {
    crowd: {
      settings: group({ of: { size }, description: 'crowd' }),
      pointSettings: busy,
      lineSettings: busy,
    },
    edge: { settings: group({ of: { shown: boolean({ default: true, description: 'shown' }) }, description: 'edge' }) },
  },
  scene: {
    camera: {
      settings: group({ of: { zoom }, description: 'camera' }),
      pointSettings: group({ of: { zoom }, description: 'stop' }),
    },
  },
};

function counter(prefix = 'id') {
  let next = 0;
  return () => `${prefix}${(next += 1)}`;
}

/** The two points and one line of a scene, and what holds them. */
function parts(scene: Scene) {
  const [route] = scene.routes;
  const [a, b] = route?.points ?? [];
  const [line] = route?.lines ?? [];
  if (!route || !a || !b || !line) throw new Error('two points, one line');
  return { route, a, b, line };
}

function plain(): Scene {
  const nextId = counter();
  const scene = newScene(nextId);
  const [route] = scene.routes;
  if (route === undefined) throw new Error('one route');
  const a = newPoint(nextId, { x: 0.1, y: 0.5, kind: 'stop' });
  const b = newPoint(nextId, { x: 0.9, y: 0.5, kind: 'stop' });
  route.points.push(a, b);
  route.lines.push(newLine(nextId, a.id, b.id));
  route.leadStart = a.id;
  return scene;
}

/** A scene with both features added, each holding something in every place it may. */
function full(): Scene {
  const scene = plain();
  const { route, a, line } = parts(scene);
  scene.features = { camera: { zoom: 2 } };
  route.features = { crowd: { size: 3 }, edge: { shown: false } };
  a.features = { crowd: { share: 40 }, camera: { zoom: 4 } };
  line.features = { crowd: { share: 70 } };
  return scene;
}

function broken(scene: unknown, known?: Added): string[] {
  const result = checkScene(scene, [], known);
  return result.ok ? ['opens'] : result.problems.map(({ path, rule }) => `${path} ${rule}`);
}

const FIRST = 'routes[0]';

describe('a scene with nothing added', () => {
  it('holds no key anywhere, whatever is known', () => {
    const scene = plain();
    expect(JSON.stringify(scene)).not.toContain('features');
    expect(checkScene(scene, [], KNOWN)).toStrictEqual({ ok: true, value: scene });
    expect(checkScene(scene)).toStrictEqual({ ok: true, value: scene });
    expect(JSON.stringify(filled(sceneOf(KNOWN), scene))).toBe(JSON.stringify(scene));
  });
});

describe('a scene with features added', () => {
  it('opens unchanged with their declarations', () => {
    expect(checkScene(full(), [], KNOWN)).toStrictEqual({ ok: true, value: full() });
  });

  it('is refused by a caller that hands in none, every place named, and nothing dropped', () => {
    expect(broken(full()).sort()).toEqual([
      'features.camera unknown',
      `${FIRST}.features.crowd unknown`,
      `${FIRST}.features.edge unknown`,
      `${FIRST}.lines[0].features.crowd unknown`,
      `${FIRST}.points[0].features.camera unknown`,
      `${FIRST}.points[0].features.crowd unknown`,
    ]);
  });

  it('is checked as the core’s settings are, in each place', () => {
    const scene = full();
    const { a, line, route } = parts(scene);
    route.features = { crowd: { size: 99 } };
    a.features = { crowd: { share: 40, hue: 1 } };
    line.features = { crowd: {} };
    expect(broken(scene, KNOWN).sort()).toEqual([
      `${FIRST}.features.crowd.size range`,
      `${FIRST}.lines[0].features.crowd.share missing`,
      `${FIRST}.points[0].features.crowd.hue unknown`,
    ]);
  });

  it('keeps a feature only where it may be: a scene’s on the scene, a line’s only where one is declared', () => {
    const scene = plain();
    const { route, line } = parts(scene);
    scene.features = { crowd: { size: 3 } };
    route.features = { camera: { zoom: 2 }, edge: { shown: true } };
    line.features = { camera: { zoom: 2 }, edge: { shown: true } };
    expect(broken(scene, KNOWN).sort()).toEqual([
      'features.crowd unknown',
      `${FIRST}.features.camera unknown`,
      `${FIRST}.lines[0].features.camera unknown`,
      `${FIRST}.lines[0].features.edge unknown`,
    ]);
  });

  it('refuses a point’s or a line’s settings whose feature is not on its route, or not on the scene', () => {
    const scene = full();
    const { route } = parts(scene);
    delete scene.features;
    route.features = { edge: { shown: true } };
    expect(broken(scene, KNOWN).sort()).toEqual([
      `${FIRST}.lines[0].features.crowd reference`,
      `${FIRST}.points[0].features.camera reference`,
      `${FIRST}.points[0].features.crowd reference`,
    ]);
  });

  it('fills a field a later preview added, only where the feature is', () => {
    const scene = plain();
    const { route, a } = parts(scene);
    Object.assign(route, { features: { crowd: {} } });
    Object.assign(a, { features: { crowd: {} } });
    const opened = checkScene(filled(sceneOf(KNOWN), scene), [], KNOWN);
    if (!opened.ok) throw new Error(JSON.stringify(opened.problems));
    expect(opened.value.features).toBeUndefined();
    expect(parts(opened.value).route.features).toEqual({ crowd: { size: 5 } });
    expect(parts(opened.value).a.features).toEqual({ crowd: { share: 100 } });
  });
});

describe('a feature’s rule across routes', () => {
  const most: Rule<readonly Values<Fields>[]> = {
    breaches: (each) => {
      const total = each.reduce((sum, held) => sum + (typeof held.size === 'number' ? held.size : 0), 0);
      return total > 10 ? [{ at: '', rule: 'total', expected: 'sizes of at most 10 in all', received: `${total}` }] : [];
    },
  };
  const knowing = (acrossRoutes: typeof most): Added => {
    const { crowd } = KNOWN.route;
    if (!crowd) throw new Error('a crowd');
    return { ...KNOWN, route: { ...KNOWN.route, crowd: { ...crowd, acrossRoutes } } };
  };
  const limited = knowing(most);
  const sized = (...sizes: readonly (number | null)[]): Scene => ({
    ...newScene(counter('s')),
    routes: sizes.map((held, i) => {
      const [route] = newScene(counter(`r${i}`)).routes;
      if (!route) throw new Error('a route');
      return held === null ? route : { ...route, features: { crowd: { size: held } } };
    }),
  });

  it('refuses routes that pass it together, though each keeps it alone, and names the routes', () => {
    for (const alone of [sized(6), sized(5), sized(null)]) expect(checkScene(alone, [], limited).ok).toBe(true);
    const verdict = checkScene(sized(6, null, 5), [], limited);
    expect(verdict.ok ? [] : verdict.problems).toEqual([
      { path: 'routes', rule: 'total', expected: 'sizes of at most 10 in all', received: '11' },
    ]);
    expect(checkScene(sized(5, null, 5), [], limited).ok).toBe(true);
    expect(checkScene(sized(6, null, 5), [], KNOWN).ok).toBe(true);
  });

  it('is asked of the routes that hold the feature alone, and never when none does', () => {
    const asked: number[] = [];
    const known = knowing({ breaches: (each) => (asked.push(each.length), []) });
    expect(checkScene(sized(6, null, 5), [], known).ok).toBe(true);
    expect(checkScene(sized(null, null), [], known).ok).toBe(true);
    expect(asked).toEqual([2]);
  });
});

describe('settingsOn', () => {
  it('gives the object held, itself, or one frozen object of the defaults', () => {
    const { a, b } = parts(full());
    expect(settingsOn(a, 'crowd', busy)).toBe(a.features?.crowd);
    const unset = settingsOn(b, 'crowd', busy);
    expect(unset).toEqual({ share: 100 });
    expect(Object.isFrozen(unset)).toBe(true);
    expect(settingsOn(undefined, 'crowd', busy)).toBe(unset);
    expect(settingsOn(a, 'toString', busy)).toBe(unset);
  });
});

describe('the route’s edits', () => {
  const edited = (scene: Scene, change: (route: Route) => { route: Route } | object): Scene => {
    const result = change(parts(scene).route);
    if (isRefusal(result) || !('route' in result)) throw new Error('refused');
    return { ...scene, routes: [result.route] };
  };

  it('splitting a line gives both halves its settings, and a line with none gains no key', () => {
    const split = (route: Route) =>
      splitLine(route, counter('n'), route.lines[0]?.id ?? '', { x: 0.5, y: 0.5, kind: 'bend' });
    const scene = edited(full(), split);
    const own = { crowd: { share: 70 } };
    expect(scene.routes[0]?.lines.map((line) => line.features)).toEqual([own, own]);
    expect(broken(scene, KNOWN)).toEqual(['opens']);
    const bare = edited(plain(), split);
    expect(bare.routes[0]?.lines.map((line) => Object.hasOwn(line, 'features'))).toEqual([false, false]);
  });

  it('a duplicated point and line take a copy, and a deleted one takes its settings with it', () => {
    const { a, b } = parts(full());
    const doubled = edited(full(), (route) => duplicatePoints(route, counter('n'), [a.id, b.id]));
    expect(doubled.routes[0]?.points[2]?.features).toEqual(a.features);
    expect(doubled.routes[0]?.lines[1]?.features).toEqual({ crowd: { share: 70 } });
    expect(broken(doubled, KNOWN)).toEqual(['opens']);
    const left = deletePoints(parts(full()).route, [a.id]);
    if (isRefusal(left)) throw new Error('refused');
    expect(JSON.stringify([left.points, left.lines])).not.toContain('features');
    expect(leadWalk(left).walked).toEqual([]);
  });
});
