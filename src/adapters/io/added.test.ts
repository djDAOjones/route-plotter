// FEAT-08 stage 2: a project holding added features, saved and opened through the declarations handed in, and refused
// by a caller that hands in none: never opened or written without them. The two features are fixtures.ts's, made for
// the tests and in no catalogue.
import fc from 'fast-check';
import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import type { Added } from '../../core/model/added';
import { checkScene, type Scene } from '../../core/model/scene';
import { KNOWN, decodeHeader, sceneHolding } from './fixtures';
import { FORMAT_VERSION, PROJECT_FILE, projectFileOf } from './format';
import { openProject } from './open';
import { saveProject } from './save';
import { writtenFile } from './written';

type Tree = Record<string, unknown>;

const isTree = (value: unknown): value is Tree => typeof value === 'object' && value !== null;

/** A scene's file as an editor of the text might leave it: `change` is made to the parsed project.json. */
async function fileOf(change: (scene: Tree) => void = () => undefined, version: number = FORMAT_VERSION) {
  const scene: unknown = structuredClone(sceneHolding());
  if (!isTree(scene)) throw new Error('a scene');
  change(scene);
  const zip = new JSZip();
  const text = JSON.stringify({ app: 'route-plotter', format: 'v4', version, scene, images: [] });
  zip.file('project.json', new TextEncoder().encode(text));
  return zip.generateAsync({ type: 'uint8array' });
}

/** The tree at a path of keys and indexes, to change. */
function at(root: Tree, ...keys: readonly string[]): Tree {
  let value: unknown = root;
  for (const key of keys) value = isTree(value) ? value[key] : undefined;
  if (!isTree(value)) throw new Error(`nothing at ${keys.join('.')}`);
  return value;
}

async function refusalOf(bytes: Uint8Array, known?: Added) {
  const opened = await openProject(bytes, decodeHeader, known);
  if (opened.ok) throw new Error('opened');
  return opened.refusal;
}

describe('a project holding added features', () => {
  it('saves and opens to itself with their declarations', async () => {
    const project = { scene: sceneHolding(), images: [] };
    const saved = await saveProject(project, decodeHeader, KNOWN);
    if (!saved.ok) throw new Error(saved.refusal.message);
    expect(await openProject(saved.bytes, decodeHeader, KNOWN)).toEqual({ ok: true, project });
  });

  it('is refused whole by a caller that knows neither: Open names them, Save writes nothing', async () => {
    const bytes = await fileOf();
    const refusal = await refusalOf(bytes);
    if (refusal.reason !== 'unknown') throw new Error(refusal.message);
    expect([[...refusal.features].sort(), refusal.fields]).toEqual([['camera', 'crowd'], []]);
    const saved = await saveProject({ scene: sceneHolding(), images: [] }, decodeHeader);
    expect(saved).toMatchObject({ ok: false, refusal: { reason: 'invalid' } });
    expect(writtenFile({ scene: sceneHolding(), images: [] }).ok).toBe(false);
  });

  it('is refused by the id of the one feature a caller does not know', async () => {
    const crowdAlone: Added = { route: KNOWN.route, scene: {} };
    expect(await refusalOf(await fileOf(), crowdAlone)).toMatchObject({ reason: 'unknown', features: ['camera'], fields: [] });
  });

  it('takes a missing field at its default where the feature is held, and gains no feature it lacks', async () => {
    const bytes = await fileOf((scene) => {
      delete at(scene, 'routes', '0', 'features', 'crowd').name;
      at(scene, 'routes', '0', 'points', '0', 'features').crowd = {};
      delete scene.features;
      delete at(scene, 'routes', '0', 'points', '0', 'features').camera;
    }, 1);
    const opened = await openProject(bytes, decodeHeader, KNOWN);
    if (!opened.ok) throw new Error(opened.refusal.message);
    const { scene } = opened.project;
    const [route] = scene.routes;
    expect(route?.features).toEqual({ crowd: { dots: 600, name: '' } });
    expect(route?.points.map((point) => point.features)).toEqual([{ crowd: { share: 100 } }, undefined]);
    expect(Object.hasOwn(scene, 'features')).toBe(false);
  });

  it('is refused by its place for a value out of range, a field not known, and a limit passed over all routes', async () => {
    const wide = await fileOf((scene) => { at(scene, 'routes', '0', 'points', '0', 'features', 'crowd').share = 101; });
    expect(await refusalOf(wide, KNOWN)).toMatchObject({
      reason: 'invalid',
      problems: [{ path: 'scene.routes[0].points[0].features.crowd.share', rule: 'range' }],
    });
    const extra = await fileOf((scene) => { at(scene, 'features', 'camera').tilt = 3; });
    expect(await refusalOf(extra, KNOWN)).toMatchObject({
      reason: 'unknown', features: [], fields: ['scene.features.camera.tilt'],
    });
    const crowded = await fileOf((scene) => {
      const { routes } = scene;
      if (!Array.isArray(routes)) throw new Error('routes');
      const other = JSON.stringify(routes[0]).replaceAll(/"h(\d+)"/g, '"k$1"');
      routes.push(JSON.parse(other));
    });
    expect(await refusalOf(crowded, KNOWN)).toMatchObject({
      reason: 'invalid',
      problems: [{ path: 'scene.routes', rule: 'total', received: '1200' }],
    });
  });

  it('is declared once for each set of declarations, and the plain declaration is today’s', () => {
    expect(projectFileOf(KNOWN)).toBe(projectFileOf(KNOWN));
    expect(projectFileOf(KNOWN)).not.toBe(PROJECT_FILE);
  });

  it('opens after Save to the same project, whichever holders keep settings and whichever do not', async () => {
    const maybe = <T,>(of: fc.Arbitrary<T>) => fc.option(of, { nil: undefined });
    const share = fc.record({ share: fc.integer({ min: 0, max: 100 }) });
    const zoom = fc.record({ zoom: fc.double({ min: 1, max: 16, noNaN: true }) });
    const drawn = fc.record({
      crowd: maybe(fc.record({ dots: fc.integer({ min: 1, max: 900 }), name: fc.string({ maxLength: 40 }) })),
      camera: maybe(fc.record({ ease: fc.boolean() })),
      points: fc.tuple(...[0, 1].map(() => fc.record({ crowd: maybe(share), camera: maybe(zoom) }))),
      line: maybe(fc.record({ open: fc.boolean() })),
    });
    // A point keeps only what its route or the scene has added, and a holder of nothing holds no key.
    const holding = (held: Record<string, object | undefined>) => {
      const kept = Object.entries(held).filter(([, value]) => value !== undefined);
      return kept.length === 0 ? {} : { features: Object.fromEntries(kept) };
    };
    const reached = new Set<string>();
    await fc.assert(
      fc.asyncProperty(drawn, async ({ crowd, camera, points, line }) => {
        const bare = sceneHolding();
        const [route] = bare.routes;
        if (route === undefined) throw new Error('a route');
        const without = (holder: object) => Object.fromEntries(Object.entries(holder).filter(([key]) => key !== 'features'));
        const scene: unknown = {
          ...without(bare),
          ...holding({ camera }),
          routes: [{
            ...without(route),
            ...holding({ crowd }),
            points: route.points.map((point, p) => ({
              ...without(point),
              ...holding({ crowd: crowd && points[p]?.crowd, camera: camera && points[p]?.camera }),
            })),
            lines: route.lines.map((each) => ({ ...without(each), ...holding({ crowd: crowd && line }) })),
          }],
        };
        const checked = checkScene(scene, [], KNOWN);
        if (!checked.ok) throw new Error('the schema refused a drawn scene');
        reached.add(`crowd ${String(crowd !== undefined)}`).add(`camera ${String(camera !== undefined)}`);
        const project: { scene: Scene; images: [] } = { scene: checked.value, images: [] };
        const saved = await saveProject(project, decodeHeader, KNOWN);
        if (!saved.ok) throw new Error(saved.refusal.message);
        expect(await openProject(saved.bytes, decodeHeader, KNOWN)).toEqual({ ok: true, project });
      }),
      { numRuns: 60 },
    );
    expect([...reached].sort()).toEqual(['camera false', 'camera true', 'crowd false', 'crowd true']);
  });
});
