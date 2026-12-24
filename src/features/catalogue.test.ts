// FEAT-08: what the catalogue hands out for the features an author adds: a feature written with its own types fits the
// list, its declarations open a scene holding it, and a faulty declaration throws. Two features made for the test.
import { describe, expect, it } from 'vitest';
import type {
  AddedRouteBasis,
  AddedRouteInput,
  AddedRouteModel,
  AddedRouteView,
  AddedSceneBasis,
  AddedSceneInput,
  Followed,
  NoSettings,
} from '../core/feature/contract';
import { NO_ADDED } from '../core/model/added';
import { checkScene, newPoint, newScene } from '../core/model/scene';
import { defaultsOf, group, id, list, number, optional, reference, text, type Fields } from '../core/schema/field';
import { CATALOGUE, declarationsOf, type AddedRouteFeature, type AddedSceneFeature, type Catalogue } from './catalogue';

const size = number({ default: 2, min: 1, max: 9, unit: 'times', description: 'size' });
const POP = { size };
const AT_STOP = { size: optional({ of: size, description: 'size here' }) };

// A feature's own functions name what they are given by the contract's types, as these do.
const idsOf = ({ shape }: AddedRouteView) => shape.points.map((point) => point.id);
const scalesOf = ({ settings, route, own }: AddedRouteInput<typeof POP, typeof AT_STOP, NoSettings>) =>
  new Map(idsOf(route).map((pointId) => [pointId, own.point(pointId).size ?? settings.size]));
const endOf = ({ route, settings }: AddedRouteBasis<typeof POP, typeof AT_STOP, NoSettings>) => ({
  endsAtMs: route.timeline.endMs + settings.size,
});

const POP_MODEL: AddedRouteModel<typeof POP, typeof AT_STOP, NoSettings, ReadonlyMap<string, number>> = {
  id: 'pop',
  title: 'Pop',
  description: 'A marker grows as the lead arrives.',
  group: 'at stops',
  settings: group({ of: POP, description: 'pop' }),
  pointSettings: group({ of: AT_STOP, description: 'pop here' }),
  evaluate: (input) => ({ ok: true, value: scalesOf(input) }),
  end: endOf,
  markerScales: (value) => value,
};
const pop: AddedRouteFeature<typeof POP, typeof AT_STOP, NoSettings, ReadonlyMap<string, number>> = {
  ...POP_MODEL,
  layers: {},
};

const ZOOM = { zoom: size };
const LEAD = { routeId: 'r', featureId: 'lead' };
const zoomOf = ({ settings, lessMotion }: AddedSceneInput<typeof ZOOM, NoSettings>) => (lessMotion ? 1 : settings.zoom);
const partOf = (followed: Followed<NoSettings> | null) => (followed === null ? null : { endsAtMs: followed.endMs });
const cameraEnd = ({ followed }: AddedSceneBasis<typeof ZOOM, NoSettings>) => partOf(followed(LEAD));
const camera: AddedSceneFeature<typeof ZOOM, NoSettings, number> = {
  id: 'camera',
  title: 'Camera',
  description: 'A closer look.',
  group: 'view',
  settings: group({ of: ZOOM, description: 'camera' }),
  refersTo: () => [LEAD],
  evaluate: (input) => ({ ok: true, value: zoomOf(input) }),
  end: cameraEnd,
  view: (zoom) => ({ centre: { x: 0.5, y: 0.5 }, zoom }),
};

const withAdded = (added: NonNullable<Catalogue['added']>): Catalogue => ({ ...CATALOGUE, added });
const both = withAdded({ route: [pop], scene: [camera] });

/** The test's route feature with other settings, or another id. */
const like = (changes: { id?: string; settings?: Fields; pointSettings?: Fields }) => {
  const { settings, pointSettings, ...rest } = changes;
  const made: AddedRouteFeature<Fields, Fields, Fields, unknown> = {
    ...pop,
    ...rest,
    ...(settings === undefined ? {} : { settings: group({ of: settings, description: 'settings' }) }),
    ...(pointSettings === undefined ? {} : { pointSettings: group({ of: pointSettings, description: 'point' }) }),
  };
  return withAdded({ route: [made], scene: [] });
};

describe('declarationsOf', () => {
  it('opens a scene holding the catalogue’s features, which one without them refuses', () => {
    let next = 0;
    const nextId = () => `id${(next += 1)}`;
    const scene = newScene(nextId);
    const [route] = scene.routes;
    if (route === undefined) throw new Error('one route');
    const point = { ...newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' }), features: { pop: { size: 3 } } };
    route.points.push(point);
    route.leadStart = point.id;
    route.features = { pop: defaultsOf(POP) };
    scene.features = { camera: defaultsOf(ZOOM) };
    expect(checkScene(scene, [], declarationsOf(both))).toStrictEqual({ ok: true, value: scene });
    expect(checkScene(scene, [], declarationsOf(withAdded({ route: [pop], scene: [] }))).ok).toBe(false);
    expect(checkScene(scene).ok).toBe(false);
  });

  it('gives nothing for a catalogue that adds nothing, and accepts the app’s own', () => {
    expect(declarationsOf({ route: CATALOGUE.route, scene: CATALOGUE.scene })).toEqual(NO_ADDED);
    expect(() => declarationsOf(CATALOGUE)).not.toThrow();
  });

  it('refuses an id another feature or a core module has, and one that is not a plain word', () => {
    expect(() => declarationsOf(withAdded({ route: [pop, pop], scene: [] }))).toThrow('pop');
    expect(() => declarationsOf(withAdded({ route: [pop], scene: [{ ...camera, id: 'pop' }] }))).toThrow('pop');
    for (const taken of ['lead', 'background', '', '__proto__', 'two words', 'a.b']) {
      expect(() => declarationsOf(like({ id: taken })), taken).toThrow(JSON.stringify(taken));
    }
  });

  it('refuses an id or a reference kept in any settings, however deep', () => {
    const own = id({ maxLength: 9, description: 'id' });
    const stop = optional({ of: reference({ list: 'points', description: 'stop' }), description: 'stop' });
    expect(() => declarationsOf(like({ settings: { own } }))).toThrow('pop.settings.own');
    expect(() => declarationsOf(like({ pointSettings: { stop } }))).toThrow('pop.pointSettings.stop');
    const items = list({ of: { inner: group({ of: { stop }, description: 'inner' }) }, max: 2, description: 'items' });
    expect(() => declarationsOf(like({ settings: { items } }))).toThrow('pop.settings.items.inner.stop');
    const name = text({ default: '', maxLength: 9, description: 'name' });
    expect(() => declarationsOf(like({ settings: { name } }))).not.toThrow();
  });

  it('refuses defaults that break the declaration’s own field or rule', () => {
    expect(() => declarationsOf(like({ settings: { size: { ...size, default: 99 } } }))).toThrow('size');
    const never = group({
      of: POP,
      rules: [{ breaches: () => [{ at: 'size', rule: 'order', expected: 'less', received: 'more' }] }],
      description: 'never',
    });
    const broken = withAdded({ route: [{ ...pop, settings: never }], scene: [] });
    expect(() => declarationsOf(broken)).toThrow('pop.settings.size');
  });
});
