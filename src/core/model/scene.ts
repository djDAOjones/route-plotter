// CORE-01: v4's project model (the plan's §3, A1). One scene holds routes; a route is points joined by lines, and a
// line runs one way or both ways, so a route may fork, join, start in several places and loop. Starts and ends are
// worked out from the lines; only a point the author marks as a start or an end is saved. `leadStart` is the point the
// lead walks from. Every saved field, the ids, references and lists included, is declared once, here or in
// src/core/config/settings.ts, with the few rules no single field states beside the entity they constrain; the types,
// a new scene and the check at open (`checkScene`) all come from those declarations. The model is pure: ids come from
// the caller's `IdSource`, never from a clock or a random number. The settings of the features an author adds are kept
// under `features` (FEAT-08), declared by the features themselves and handed in (`sceneOf`, added.ts).
import { LIMITS } from '../config/limits';
import {
  BACKGROUND_SETTINGS,
  CLOCK_SETTINGS,
  EXPORT_SETTINGS,
  GRAPHICS_SETTINGS,
  LABEL_SETTINGS,
  LEAD_SETTINGS,
  LINE_SETTINGS,
  MARKER_SETTINGS,
  PAUSE_SETTINGS,
} from '../config/settings';
import { check, describe, type Checked } from '../schema/check';
import {
  added,
  choice,
  defaultsOf,
  group,
  id,
  list,
  NO_COLOUR,
  number,
  optional,
  reference,
  text,
  type AddedField,
  type AddedValues,
  type Breach,
  type Rule,
  type Values,
} from '../schema/field';
import { groupsOf, NO_ADDED, type Added } from './added';

/** Gives a new id each call; the editor supplies one, a test a counter. Never `Date.now` or `Math.random`. */
export type IdSource = () => string;

const idOf = (what: string) =>
  id({ maxLength: LIMITS.idLength, description: `The ${what}’s id, used by nothing else in the scene.` });

/** Where added features keep their settings (FEAT-08), by feature id: none known here, `sceneOf` declares them. */
const addedTo = (what: string) =>
  added({ of: {}, description: `The ${what}’s settings for each added feature; no key without one.` });

const coordinate = (axis: string) =>
  number({
    default: 0.5,
    min: LIMITS.coordinateMin,
    max: LIMITS.coordinateMax,
    unit: 'image fraction',
    description: `Where the point stands ${axis}, as a share of the image (0 to 1 on the image).`,
  });

/** A point of this route, by its id. */
const onRoute = (description: string) => reference({ list: 'points', description });

export const POINT_FIELDS = {
  id: idOf('point'),
  x: coordinate('across'),
  y: coordinate('down'),
  // v3's majors and minors (v3/src/models/Waypoint.js): a stop may pause and carry a label; a bend shapes the line.
  kind: choice({ choices: ['stop', 'bend'], default: 'stop', description: 'Whether the point is a stop or a bend.' }),
  label: text({ default: '', maxLength: LIMITS.textLength, description: 'The stop’s label.' }),
  pauseMs: PAUSE_SETTINGS.pauseMs,
  // CORE-13 stage 4 (D301): v3's per-stop marker (v3/src/models/Waypoint.js:55–57, :128–131: markerStyle, dotSize,
  // dotColor, customImageAssetId, customImageRotation, customImageRotationOffset), stage 1's pattern: each empty
  // (null) unless set, and empty means as the route, in v3's order (RenderingService.js:2319, :2322, :2398). The colour
  // falls to the route's marker colour, never the stretch's (D302): v3's fallback to segmentColor (:2398) is never
  // reached, as every v3 stop holds a dotColor from creation (Waypoint.js:56) and only the marker colour control writes
  // it (v3/src/app/wiringDom.js:370). A bend keeps them and shows no marker (D144).
  markerStyle: optional({
    of: choice({
      choices: ['dot', 'square', 'flag', 'custom', 'none'],
      default: 'dot',
      description: 'A dot, a square, a flag, your own picture, or no marker.',
    }),
    description: 'How the stop’s marker is drawn; empty, as the route’s markers are.',
  }),
  markerSize: optional({
    of: MARKER_SETTINGS.size,
    description: 'How large the stop’s marker is drawn; empty, as large as the route’s.',
  }),
  markerColour: optional({
    of: MARKER_SETTINGS.colour,
    description: 'The stop’s marker colour; empty, the route’s marker colour.',
  }),
  // As the head's own picture (LEAD_SETTINGS.headPicture, D297): one of the project's pictures, checked by this
  // declaration at open and by `checkScene` in the editor.
  markerPicture: optional({
    of: reference({ list: 'images', description: 'One of the project’s pictures, by its id.' }),
    description: 'Your own picture for the stop’s marker, drawn when the marker is your own picture; empty for none.',
  }),
  markerRotation: optional({
    of: choice({
      choices: ['fixed', 'auto'],
      default: 'fixed',
      description: 'Whether the picture stays upright or turns along the route.',
    }),
    description: 'Whether the stop’s picture stays upright or turns along the route; empty, upright.',
  }),
  // v3 had no control for it; its open refused a value outside ±1,000,000 (v3/src/app/persistence.js:251–264; not a
  // clamp). v4 takes the head's −180 to 180 whole degrees (headTurn), which reaches every whole-degree turn; a
  // fractional turn, which v3 could save but not set, is refused at Open, naming the field.
  markerTurn: optional({
    of: number({
      default: 0,
      min: -180,
      max: 180,
      unit: 'degrees',
      integer: true,
      description: 'A further turn of the picture, in degrees, when it turns along the route.',
    }),
    description: 'A further turn of the stop’s picture when it turns along the route; empty, none.',
  }),
  // CORE-13 stage 5 (D303): v3's per-stop label look (v3/src/models/Waypoint.js:84–109: labelMode, labelSize,
  // labelWidth, labelOffsetX, labelOffsetY, labelColor, labelBgColor, labelBgOpacity; drawn at
  // RenderingService.js:2536, :2562–2570), stage 4's form: each empty (null) unless set, and empty means as the route's
  // labels, each with the route's own declaration (LABEL_SETTINGS: its range and kind). v3's "placed by hand"
  // (Waypoint.js:99) belongs to the editor's Auto-position (D149) and is left for it. A bend keeps them and shows no
  // label.
  labelAppearance: optional({
    of: LABEL_SETTINGS.appearance,
    description: 'How the stop’s label shows; empty, as the route’s labels show.',
  }),
  labelSize: optional({
    of: LABEL_SETTINGS.size,
    description: 'The stop’s label text size; empty, the route’s.',
  }),
  labelWidth: optional({
    of: LABEL_SETTINGS.width,
    description: 'The stop’s label width, as a share of the video frame’s width; empty, the route’s.',
  }),
  labelOffsetX: optional({
    of: LABEL_SETTINGS.offsetX,
    description: 'How far right of its stop the label sits, a share of the frame’s width; empty, the route’s.',
  }),
  labelOffsetY: optional({
    of: LABEL_SETTINGS.offsetY,
    description: 'How far below its stop the label sits, a share of the frame’s height; empty, the route’s.',
  }),
  labelTextColour: optional({
    of: LABEL_SETTINGS.textColour,
    description: 'The stop’s label text colour; empty, the route’s.',
  }),
  labelBackgroundColour: optional({
    of: LABEL_SETTINGS.backgroundColour,
    description: 'The colour behind the stop’s label text; empty, the route’s.',
  }),
  labelBackgroundOpacity: optional({
    of: LABEL_SETTINGS.backgroundOpacity,
    description: 'How solid the colour behind the stop’s label is; empty, as the route’s.',
  }),
  features: addedTo('point'),
};

/** A line's own colour that hides it (v3's "None" colour, CORE-13.8, D308): drawn as nothing, timed as before. */
export const HIDDEN_LINE = NO_COLOUR;

export const LINE_FIELDS = {
  id: idOf('line'),
  from: onRoute('The point the line leaves.'),
  to: onRoute('The point the line reaches; one way, the lead goes from `from` to `to`.'),
  direction: choice({
    choices: ['one way', 'both ways'],
    default: 'one way',
    description: 'Whether the line runs from its first point to its second, or both ways.',
  }),
  // v3's per-leg speed, 0.1 to 10 times (v3/src/controllers/UIController.js:63–64).
  speedFactor: number({
    default: 1,
    min: 0.1,
    max: 10,
    unit: 'times',
    description: 'How much faster or slower than the route’s speed the lead takes this line.',
  }),
  // CORE-13: v3's per-leg look (v3/src/models/Waypoint.js:37–39, segmentColor, segmentWidth, segmentStyle). Each holds
  // the route's own declaration (LINE_SETTINGS), so its range, words and check are the route's; empty (null) means the
  // route's value, so a new line draws as the route does (D291, D292).
  // CORE-13.8 (D308): a line's own colour may also be `none` (HIDDEN_LINE), v3's "None", which hides that line alone;
  // the route's own colour may not.
  colour: optional({
    of: { ...LINE_SETTINGS.colour, none: true },
    description: 'The line’s own colour, or none to hide the line; empty, it is drawn in the route’s.',
  }),
  width: optional({
    of: LINE_SETTINGS.thickness,
    description: 'How thick the line is drawn; empty, as thick as the route.',
  }),
  dash: optional({
    of: LINE_SETTINGS.dash,
    description: 'Whether the line is solid, dashed or dotted; empty, as the route is.',
  }),
  // CORE-13 stage 2: v3's per-leg shape (v3/src/models/Waypoint.js:44–45, pathShape), the same pattern. A line keeps no
  // wave size or frequency of its own: it takes the route's (D294).
  shape: optional({
    of: LINE_SETTINGS.shape,
    description: 'Whether the line is plain, wavy or randomised; empty, as the route is.',
  }),
  features: addedTo('line'),
};

type Line = Values<typeof LINE_FIELDS>;

/** A line joins two different points: a line from a point to itself has no length to walk. */
const JOINS_TWO_POINTS: Rule<Line> = {
  breaches: (line) => {
    const expected = 'a point other than the line’s `from`';
    return line.from === line.to ? [{ at: 'to', rule: 'reference', expected, received: describe(line.to) }] : [];
  },
};

const MARK_FIELDS = {
  point: onRoute('The point marked.'),
  end: choice({
    choices: ['start', 'end'],
    default: 'start',
    description: 'Whether the marked point is a start or an end.',
  }),
};

const ROUTE_SETTINGS = {
  line: group({ of: LINE_SETTINGS, description: 'How the route’s line is drawn.' }),
  lead: group({ of: LEAD_SETTINGS, description: 'How the lead moves along the route and is drawn.' }),
  markers: group({ of: MARKER_SETTINGS, description: 'How the stops’ markers show.' }),
  labels: group({ of: LABEL_SETTINGS, description: 'How the stops’ labels show.' }),
};

export const ROUTE_FIELDS = {
  id: idOf('route'),
  points: list({ of: POINT_FIELDS, max: LIMITS.points, description: 'The route’s stops and bends.' }),
  lines: list({
    of: LINE_FIELDS,
    max: LIMITS.lines,
    rules: [JOINS_TWO_POINTS],
    description: 'The lines joining the route’s points.',
  }),
  // One start and one end at most on each point (ONE_MARK_OF_EACH_KIND), so never more than twice the points.
  marks: list({ of: MARK_FIELDS, max: 2 * LIMITS.points, description: 'The points marked as a start or an end.' }),
  leadStart: optional({
    of: onRoute('The point the lead walks from.'),
    description: 'The point the lead walks from: the first point drawn until the author picks another; none yet.',
  }),
  settings: group({ of: ROUTE_SETTINGS, description: 'The route’s settings, module by module.' }),
  features: addedTo('route'),
};

export type Route = Values<typeof ROUTE_FIELDS>;

/** A point carries at most one start mark and one end mark. */
const ONE_MARK_OF_EACH_KIND: Rule<Route> = {
  breaches: (route) => {
    const marked = new Set<string>();
    return route.marks.flatMap((mark, i): Breach[] => {
      const key = `${mark.end} ${mark.point}`;
      const seen = marked.has(key);
      marked.add(key);
      const expected = 'one mark of each kind on a point';
      return seen ? [{ at: `marks[${i}]`, rule: 'duplicate', expected, received: key }] : [];
    });
  },
};

/** The lead has a point to walk from as soon as the route has one (the plan's §3: the first point drawn). */
const LEAD_STARTS_ON_A_POINT: Rule<Route> = {
  breaches: (route) => {
    const expected = 'the id of a point, as the route has points';
    const missing = route.leadStart === null && route.points.length > 0;
    return missing ? [{ at: 'leadStart', rule: 'reference', expected, received: 'null' }] : [];
  },
};

/** v3's limit on a route's pauses together (LIMITS.routePausesMs); a bend's pause is not used. */
const PAUSES_IN_ALL: Rule<Route> = {
  breaches: (route) => {
    const pauses = route.points.reduce((sum, point) => sum + (point.kind === 'stop' ? point.pauseMs : 0), 0);
    const expected = `stops’ pauses of at most ${LIMITS.routePausesMs} milliseconds in all`;
    return pauses > LIMITS.routePausesMs ? [{ at: 'points', rule: 'total', expected, received: `${pauses}` }] : [];
  },
};

const SCENE_SETTINGS = {
  background: group({ of: BACKGROUND_SETTINGS, description: 'How the background image shows.' }),
  graphics: group({ of: GRAPHICS_SETTINGS, description: 'How large everything is drawn.' }),
  clock: group({ of: CLOCK_SETTINGS, description: 'How long the scene runs, and its holds.' }),
  export: group({ of: EXPORT_SETTINGS, description: 'How a video export is made.' }),
};

const SCENE_FIELDS = {
  routes: list({
    of: ROUTE_FIELDS,
    max: LIMITS.routes,
    rules: [ONE_MARK_OF_EACH_KIND, LEAD_STARTS_ON_A_POINT, PAUSES_IN_ALL],
    description: 'The scene’s routes, in drawing order.',
  }),
  settings: group({ of: SCENE_SETTINGS, description: 'The scene’s settings, module by module.' }),
  features: addedTo('scene'),
};

export type Scene = Values<typeof SCENE_FIELDS>;

/** v3's limits on points and lines in all routes together (LIMITS.points, LIMITS.lines). */
const IN_ALL_ROUTES: Rule<Scene> = {
  breaches: ({ routes }) => {
    const totals = [
      ['points', routes.reduce((sum, route) => sum + route.points.length, 0), LIMITS.points],
      ['lines', routes.reduce((sum, route) => sum + route.lines.length, 0), LIMITS.lines],
    ] as const;
    return totals.flatMap(([what, count, limit]): Breach[] => {
      const expected = `at most ${limit} ${what} in all`;
      return count > limit ? [{ at: 'routes', rule: 'count', expected, received: `${count}` }] : [];
    });
  },
};

/**
 * A point's or a line's settings for a feature need that feature where it is added: on its route, or on the scene for
 * a scene feature. Left behind by a removal, they would come back unasked when it was added again.
 */
function keptWhereAdded(known: Added): Rule<Scene> {
  const has = (features: AddedValues | undefined, featureId: string) =>
    features !== undefined && Object.hasOwn(features, featureId);
  return {
    breaches: (scene) =>
      scene.routes.flatMap((route, r) => {
        const on = (held: AddedValues | undefined, where: string): Breach[] => {
          if (held === undefined) return [];
          return Object.keys(held).flatMap((featureId): Breach[] => {
            const ofScene = Object.hasOwn(known.scene, featureId);
            if (has(ofScene ? scene.features : route.features, featureId)) return [];
            const expected = `a feature added to the ${ofScene ? 'scene' : 'route'}`;
            const at = `routes[${r}].${where}.features.${featureId}`;
            return [{ at, rule: 'reference', expected, received: describe(featureId) }];
          });
        };
        return [
          ...route.points.flatMap((point, p) => on(point.features, `points[${p}]`)),
          ...route.lines.flatMap((line, l) => on(line.features, `lines[${l}]`)),
        ];
      }),
  };
}

/** Each route feature's own limit over every route that holds it (`acrossRoutes`), asked only where one does. */
function withinAcrossRoutes(known: Added): Rule<Scene> {
  return {
    breaches: ({ routes }) =>
      Object.entries(known.route).flatMap(([id, { acrossRoutes }]) => {
        if (acrossRoutes === undefined) return [];
        const each = routes.flatMap(({ features }) => {
          const settings = features !== undefined && Object.hasOwn(features, id) ? features[id] : undefined;
          return settings === undefined ? [] : [settings];
        });
        return each.length === 0 ? [] : acrossRoutes.breaches(each).map((breach) => ({ ...breach, at: 'routes' }));
      }),
  };
}

/**
 * The whole project, as saved, for a caller that knows the added features given: its routes and settings, each added
 * feature's settings where it may keep them, and the rules across them. A feature not given is refused by name.
 */
export function sceneOf(known: Added) {
  const holding = <F extends { readonly features: AddedField }>(fields: F, of: AddedField['of']) =>
    ({ ...fields, features: { ...fields.features, of } });
  const onPoints = { ...groupsOf(known.route, 'pointSettings'), ...groupsOf(known.scene, 'pointSettings') };
  const points = holding(POINT_FIELDS, onPoints);
  const lines = holding(LINE_FIELDS, groupsOf(known.route, 'lineSettings'));
  const routes = {
    ...holding(ROUTE_FIELDS, groupsOf(known.route, 'settings')),
    points: { ...ROUTE_FIELDS.points, of: points },
    lines: { ...ROUTE_FIELDS.lines, of: lines },
  };
  return group({
    of: { ...holding(SCENE_FIELDS, groupsOf(known.scene, 'settings')), routes: { ...SCENE_FIELDS.routes, of: routes } },
    rules: [IN_ALL_ROUTES, keptWhereAdded(known), withinAcrossRoutes(known)],
    description: 'The project’s one scene.',
  });
}

/** The whole project, as saved, with no added feature known. */
export const SCENE = sceneOf(NO_ADDED);

type Point = Values<typeof POINT_FIELDS>;

/**
 * The scene with the project's pictures in view (CORE-13 stage 3b, D297): a reference to `images`, such as a head's own
 * picture, resolves against these ids as it does at Open, where the file declares `images` beside `scene`
 * (src/adapters/io/format.ts). Only the ids are here: the pictures' count and types are the file's, held at Open.
 */
const withPictures = (known: Added) => group({
  of: {
    scene: sceneOf(known),
    images: list({
      of: { id: id({ maxLength: LIMITS.idLength, description: 'A picture’s id, used by nothing else in the project.' }) },
      max: Number.MAX_SAFE_INTEGER,
      description: 'The ids of the project’s pictures, which the scene may name.',
    }),
  },
  description: 'The project’s one scene, with the ids of its pictures.',
});

/** A problem's path inside the scene, as when the scene alone is checked: `scene.routes[0]` is `routes[0]`. */
const inScene = (path: string) => (path === 'scene' ? '' : path.replace(/^scene\./, ''));

/**
 * The scene as an open checks it: the scene itself, holding declared fields only, or every problem found, each by its
 * path in the scene. `imageIds` are the project's pictures; a scene naming any other is refused. `known` declares the
 * added features the caller has; a scene holding any other is refused. None of either by default.
 */
export function checkScene(value: unknown, imageIds: readonly string[] = [], known: Added = NO_ADDED): Checked<Scene> {
  const verdict = check(withPictures(known), { scene: value, images: imageIds.map((image) => ({ id: image })) });
  if (verdict.ok) return { ok: true, value: verdict.value.scene };
  return { ok: false, problems: verdict.problems.map((problem) => ({ ...problem, path: inScene(problem.path) })) };
}

/** A route with no points yet, at its default settings. */
export function newRoute(nextId: IdSource): Route {
  return { ...defaultsOf(ROUTE_FIELDS), id: nextId() };
}

/** A new project's scene: one empty route, every setting at its default. */
export function newScene(nextId: IdSource): Scene {
  return { ...defaultsOf(SCENE.of), routes: [newRoute(nextId)] };
}

/** A new point at the place and of the kind given, every other setting at its default; it takes an id from `nextId`. */
export function newPoint(nextId: IdSource, at: Pick<Point, 'x' | 'y' | 'kind'>): Point {
  return { ...defaultsOf(POINT_FIELDS), ...at, id: nextId() };
}

/** A new line from one point to another, every setting at its default; it takes the next id from `nextId`. */
export function newLine(nextId: IdSource, from: string, to: string): Line {
  return { ...defaultsOf(LINE_FIELDS), id: nextId(), from, to };
}
