// CORE-04: the catalogue (the plan's §8): the two typed, ordered lists of modules, definitions and drawing, safe for
// the player. Their order is the panel's fixed order (Q17) and the drawing order within a layer. The core's own
// modules come first: on a route the line, then the lead (stage 5a), the markers (5b-1), the labels (5b-2) and the
// pauses (5b-3, model only, drawing in no layer);
// on the scene the background, the clock and the export settings, in §8's order, the background first so it is drawn
// first in its layers. What only the editor uses is in src/features/catalogue.editor.ts: the overlays' makers now, the
// panels when the editor is built; this file imports neither, so the player's closure holds no maker (D156).
// A module's model types are in src/core/feature/contract.ts. The features an author adds are two lists of their own
// (`added`, FEAT-08), run only where a route or the scene holds them, after the core's modules.
import type { Drawings } from '../adapters/render/layers';
import type { AddedRouteModel, AddedSceneModel, RouteFeatureModel, SceneFeatureModel } from '../core/feature/contract';
import { groupsOf, type Added } from '../core/model/added';
import { check } from '../core/schema/check';
import { defaultsOf, type Field, type Fields, type GroupField } from '../core/schema/field';
import { ARRIVAL_EFFECT_DRAWINGS } from './arrival-effects/draw/arrivalEffects';
import { ARRIVAL_EFFECTS } from './arrival-effects/model/arrivalEffects';
import { BACKGROUND_DRAWINGS } from './background/draw/background';
import { BACKGROUND } from './background/model/background';
import { CAMERA } from './camera/model/camera';
import { CLOCK } from './clock/model/clock';
import { EXPORT } from './export/model/export';
import { AREA_DRAWINGS } from './highlighted-areas/draw/areas';
import { HIGHLIGHTED_AREAS } from './highlighted-areas/model/areas';
import { LABEL_DRAWINGS } from './labels/draw/labels';
import { LABELS } from './labels/model/labels';
import { LEAD_DRAWINGS } from './lead/draw/lead';
import { LEAD } from './lead/model/lead';
import { LINE_DRAWINGS } from './line/draw/line';
import { LINE } from './line/model/line';
import { LINE_GLOW_DRAWINGS } from './line-glow/draw/lineGlow';
import { LINE_GLOW } from './line-glow/model/lineGlow';
import { MARKER_DRAWINGS } from './markers/draw/markers';
import { MARKERS } from './markers/model/markers';
import { PAUSES } from './pauses/model/pauses';
import { REVEAL_BACKGROUND_DRAWINGS } from './reveal-background/draw/reveal';
import { REVEAL_BACKGROUND } from './reveal-background/model/reveal';

/** A route module: its model and what it draws, layer by layer. */
export interface RouteFeature<S extends Fields, R> extends RouteFeatureModel<S, R> {
  readonly layers: Drawings<R>;
}

/** A scene module: its model, and what it draws if it draws (the background). */
export interface SceneFeature<S extends Fields, R> extends SceneFeatureModel<S, R> {
  readonly layers?: Drawings<R>;
}

/** An added route feature: its model and what it draws, layer by layer. */
export interface AddedRouteFeature<S extends Fields, P extends Fields, L extends Fields, R>
  extends AddedRouteModel<S, P, L, R> {
  readonly layers: Drawings<R>;
}

/** An added scene feature: its model, and what it draws if it draws (the reveal). */
export interface AddedSceneFeature<S extends Fields, P extends Fields, R> extends AddedSceneModel<S, P, R> {
  readonly layers?: Drawings<R>;
}

export interface Catalogue {
  readonly route: readonly RouteFeature<Fields, unknown>[];
  readonly scene: readonly SceneFeature<Fields, unknown>[];
  /** The features an author adds, in drawing order after the core's: one line here adds one. */
  readonly added?: {
    readonly route: readonly AddedRouteFeature<Fields, Fields, Fields, unknown>[];
    readonly scene: readonly AddedSceneFeature<Fields, Fields, unknown>[];
  };
}

export const CATALOGUE: Catalogue = {
  route: [
    { ...LINE, layers: LINE_DRAWINGS },
    { ...LEAD, layers: LEAD_DRAWINGS },
    { ...MARKERS, layers: MARKER_DRAWINGS },
    { ...LABELS, layers: LABEL_DRAWINGS },
    { ...PAUSES, layers: {} },
  ],
  scene: [{ ...BACKGROUND, layers: BACKGROUND_DRAWINGS }, CLOCK, EXPORT],
  added: {
    route: [
      { ...ARRIVAL_EFFECTS, layers: ARRIVAL_EFFECT_DRAWINGS },
      { ...HIGHLIGHTED_AREAS, layers: AREA_DRAWINGS },
      { ...LINE_GLOW, layers: LINE_GLOW_DRAWINGS },
      { ...REVEAL_BACKGROUND, layers: REVEAL_BACKGROUND_DRAWINGS },
    ],
    scene: [CAMERA],
  },
};

/** The first field, by its path, that no added feature may keep (FEAT-08.A3), at any depth: an id or a reference. */
function barred(fields: Fields, at: string): string | undefined {
  const inside = (field: Field, path: string): string | undefined => {
    if (field.kind === 'id' || field.kind === 'reference' || field.kind === 'added') return path;
    if (field.kind === 'optional') return inside(field.of, path);
    return field.kind === 'group' || field.kind === 'list' ? barred(field.of, path) : undefined;
  };
  for (const [name, field] of Object.entries(fields)) {
    const found = inside(field, `${at}.${name}`);
    if (found !== undefined) return found;
  }
  return undefined;
}

function sound(group: GroupField, at: string): void {
  const kept = barred(group.of, at);
  if (kept !== undefined) throw new Error(`An added feature keeps no id and no reference: ${kept}`);
  const verdict = check(group, defaultsOf(group.of), at);
  if (verdict.ok) return;
  throw new Error(`Declared defaults break their own rules: ${verdict.problems.map(({ path }) => path).join(', ')}`);
}

/** An id is saved as a key and read in a problem's path, so it is one plain word. */
const ID = /^[a-z][a-zA-Z0-9-]*$/;

/**
 * What the catalogue's added features declare of their saved settings, to hand to `checkScene`, `sceneOf` and `filled`.
 * A fault in a declaration throws, as `defaultsOf`'s does: an id that is not one plain word, or that another feature or
 * a core module has (they share seeds and travellers' names by it); an id or a reference kept inside the settings; or
 * defaults the declaration refuses.
 */
export function declarationsOf(catalogue: Catalogue): Added {
  const { route = [], scene = [] } = catalogue.added ?? {};
  const seen = new Set<string>();
  for (const { id } of [...catalogue.route, ...catalogue.scene, ...route, ...scene]) {
    if (!ID.test(id) || seen.has(id)) throw new Error(`Not one feature’s own id: ${JSON.stringify(id)}`);
    seen.add(id);
  }
  const known: Added = {
    route: Object.fromEntries(route.map((feature) => [feature.id, feature])),
    scene: Object.fromEntries(scene.map((feature) => [feature.id, feature])),
  };
  for (const features of [known.route, known.scene]) {
    for (const kind of ['settings', 'pointSettings', 'lineSettings'] as const) {
      for (const [id, group] of Object.entries(groupsOf(features, kind))) sound(group, `${id}.${kind}`);
    }
  }
  return known;
}
