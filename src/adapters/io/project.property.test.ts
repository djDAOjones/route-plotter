// CORE-03: Save and Open's properties (brief 17, proof 6). Every value is drawn from the core's own declarations, as
// src/core/model/scene.property.test.ts draws them, so a field added there is covered here without a change; the shape
// (ids, the lines' points, leadStart) is drawn here. Two properties: open after save gives the same project; open then
// save is stable near the limits (CROWD-08.7). And the limits themselves (CORE-13 stage 6, D304; sub-chat 215
// and 216 measured, counted as json.ts counts, the wrapper included; MB = 1,048,576 bytes): the full scene (10,000
// points, 20,000 lines) with every line, stop marker and stop label its own look, every point marked both a start and
// an end, every route setting at its longest, every text 40 emoji, UUID ids and one picture takes 12,747,934 bytes of
// project.json (12.16 MB), 471,402 values and up to 9,542,644 text bytes (9.10 MB); with the format's most pictures
// (128; sub-chat 217) 12,756,316 bytes, 471,783 values and up to 9,549,521 text bytes; with stage 7's two route marker
// fields set, every picture id a UUID and the references naming one (sub-chat 219), 13,059,514 bytes, 471,847 values
// and up to 9,852,335 text bytes, the most within that basis (it leaves out ids at their longest, texts past 40 emoji
// and scene settings away from their defaults). Open's limits are now 15 MB, 570,000 values and 12 MB of text (11 MB
// until stage 7, D305), each that and about a fifth more, so the full scene saves within the basis and the core's own limits bind first. Unmarked, the same scene takes 11,507,966 bytes, 411,402 values and 8,493,754 text bytes. History: stage 5's 2 MB of text bound at
// 5,704 points saved, 5,705 refused (4,571/4,572 with every own look); stage 4's 250,000 values at 7,533/7,534.
// Past the new limits Save refuses in words and never writes a file Open would refuse.
import fc from 'fast-check';
import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import {
  HIDDEN_LINE, LINE_FIELDS, POINT_FIELDS, ROUTE_FIELDS, SCENE, checkScene, newLine, newPoint, newRoute, newScene,
} from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import { MARKER_SETTINGS } from '../../core/config/settings';
import { NO_COLOUR, defaultOf, type Field, type Fields } from '../../core/schema/field';
import { decodeHeader, jpeg, png, webpLossy } from './fixtures';
import type { Project } from './format';
import { openProject } from './open';
import { saveProject } from './save';

const RUNS = 60;

/** CORE-13 stage 4's own marker fields of a stop (D301), drawn from POINT_FIELDS like every other. */
const STOP_MARKER_FIELDS = ['markerStyle', 'markerSize', 'markerColour', 'markerPicture', 'markerRotation', 'markerTurn'] as const;
/** CORE-13 stage 5's own label fields of a stop (D303), drawn from POINT_FIELDS like every other. */
const STOP_LABEL_FIELDS = [
  'labelAppearance',
  'labelSize',
  'labelWidth',
  'labelOffsetX',
  'labelOffsetY',
  'labelTextColour',
  'labelBackgroundColour',
  'labelBackgroundOpacity',
] as const;
const NEAR_RUNS = 6;

/** Any UTF-16 unit, a lone surrogate included, or an emoji: JSON.stringify escapes a lone one, so it saves whole. */
const unit = fc.oneof(fc.integer({ min: 0, max: 0xffff }).map((code) => String.fromCharCode(code)), fc.constant('🙂'));

/** A short text: every drawn scene then fits a file, so no run may be refused. A text at its full length is tested apart. */
const textOf = (maxLength: number) => fc.string({ unit, maxLength: Math.min(40, maxLength) });

const colourOf = fc.integer({ min: 0, max: 0xffffff }).map((rgb) => `#${rgb.toString(16).padStart(6, '0')}`);

/** The id of the first picture of a drawn project that holds any, so a drawn reference to the pictures names one it holds. */
const HELD_PICTURE = 'image0';

/**
 * Any value the field accepts. JSON has no -0, so a drawn -0 is 0: the same place, the same setting. `pictures` says
 * whether the drawn project holds any pictures: without them, a reference to the pictures can only be empty.
 */
function valueOf(field: Field, pictures: boolean): fc.Arbitrary<unknown> | null {
  switch (field.kind) {
    case 'number':
      return field.integer
        ? fc.integer({ min: Math.ceil(field.min), max: Math.floor(field.max) })
        : fc.double({ min: field.min, max: field.max, noNaN: true, noDefaultInfinity: true }).map((value) => value + 0);
    case 'boolean':
      return fc.boolean();
    case 'choice':
      return fc.constantFrom(...field.choices);
    case 'colour':
      // A line's own colour may be v3's "None" (CORE-13.8): drawn now and then where the field takes it.
      return field.none === true
        ? fc.oneof({ arbitrary: colourOf, weight: 4 }, { arbitrary: fc.constant(NO_COLOUR), weight: 1 })
        : colourOf;
    case 'text':
      return textOf(field.maxLength);
    case 'group':
      return valuesOf(field.of, pictures);
    case 'optional': {
      // A field that may be empty (CORE-13's line looks): empty, or any value its own field accepts. An optional
      // reference to the pictures of a project that holds none is empty, drawn as null.
      if (!pictures && field.of.kind === 'reference' && field.of.list === 'images') return fc.constant(null);
      const held = valueOf(field.of, pictures);
      return held === null ? null : fc.option(held, { nil: null });
    }
    case 'reference':
      // A reference to the project's pictures (CORE-13 stage 3b's head picture, stage 4's stop's own picture): an id the
      // drawn project holds, its
      // first picture (`imagesOf`); with `optional` above, null or that id, and only null when it holds none. A reference
      // to points is the shape's, drawn below.
      return field.list === 'images' && pictures ? fc.constant(HELD_PICTURE) : null;
    default:
      return null;
  }
}

function valuesOf(fields: Fields, pictures = true): fc.Arbitrary<Record<string, unknown>> {
  const drawn = Object.entries(fields).flatMap(([name, field]) => {
    const value = valueOf(field, pictures);
    return value === null ? [] : [[name, value] as const];
  });
  return fc.record(Object.fromEntries(drawn));
}

/** A route of up to eight points joined by lines between distinct points. */
function routeOf(r: number, pictures: boolean) {
  return fc.integer({ min: 0, max: 8 }).chain((size) => {
    const ids = Array.from({ length: size }, (_, p) => `r${r}p${p}`);
    const index = fc.integer({ min: 0, max: Math.max(0, size - 1) });
    const pair = fc.tuple(index, index).filter(([a, b]) => a !== b);
    const kinds = ROUTE_FIELDS.marks.of.end.choices;
    const lines = fc.array(fc.tuple(pair, valuesOf(LINE_FIELDS, pictures)), { maxLength: 12 }).map((drawn) =>
      drawn.map(([[a, b], values], l) => ({ id: `r${r}l${l}`, from: `r${r}p${a}`, to: `r${r}p${b}`, ...values })),
    );
    return fc.record({
      id: fc.constant(`r${r}`),
      points: fc.tuple(...ids.map((id) => valuesOf(POINT_FIELDS, pictures).map((values) => ({ id, ...values })))),
      lines: size < 2 ? fc.constant([]) : lines,
      marks: fc.subarray(ids.flatMap((point) => kinds.map((end) => ({ point, end })))),
      leadStart: size === 0 ? fc.constant(null) : fc.constantFrom(...ids),
      settings: valuesOf(ROUTE_FIELDS.settings.of, pictures),
    });
  });
}

/** A scene of any number of routes; `pictures` says whether its project holds any pictures. */
const sceneOf = (pictures: boolean) =>
  fc.integer({ min: 0, max: LIMITS.routes }).chain((count) =>
    fc.record({
      routes: fc.tuple(...Array.from({ length: count }, (_, r) => routeOf(r, pictures))),
      settings: valuesOf(SCENE.of.settings.of, pictures),
    }),
  );

/**
 * None to three images, of any type the format allows, at small sizes: the first, when there is one, is
 * `HELD_PICTURE`, which a drawn head or stop may name (Codex 207, item 16: projects without pictures are drawn again).
 */
const imagesOf = fc
  .array(fc.tuple(fc.constantFrom(0, 1, 2), fc.integer({ min: 1, max: 64 }), fc.integer({ min: 1, max: 64 })), { minLength: 0, maxLength: 3 })
  .map((drawn) =>
    drawn.map(([kind, width, height], index) =>
      kind === 0
        ? { id: `image${index}`, type: 'image/png' as const, bytes: png(width, height) }
        : kind === 1
          ? { id: `image${index}`, type: 'image/jpeg' as const, bytes: jpeg(width, height) }
          : { id: `image${index}`, type: 'image/webp' as const, bytes: webpLossy(width, height) },
    ),
  );

/**
 * A scene of 32 routes holding `points` points and `lines` lines between them, every value at its default, then the
 * settings of each route, point and line taken in turn from the drawn ones.
 */
/** Each stop's share of a route's pauses at the most stops a route can hold (313), so the route's pauses stay inside 24 h. */
const PAUSE_SHARE = Math.floor(LIMITS.routePausesMs / Math.ceil(LIMITS.points / LIMITS.routes));

function sceneAt(points: number, lines: number, drawn?: { route: object[]; point: object[]; line: object[] }, makeId?: () => string): Scene {
  let next = 0;
  const nextId = makeId ?? (() => `i${++next}`);
  const scene = newScene(nextId);
  while (scene.routes.length < LIMITS.routes) scene.routes.push(newRoute(nextId));
  const pick = <T,>(list: readonly T[] | undefined, at: number) => (list === undefined ? undefined : list[at % list.length]);
  scene.routes.forEach((route, r) => {
    const count = Math.floor(points / LIMITS.routes) + (r < points % LIMITS.routes ? 1 : 0);
    Object.assign(route.settings, pick(drawn?.route, r));
    for (let p = 0; p < count; p += 1) {
      route.points.push({ ...newPoint(nextId, { x: (p % 100) / 100, y: r / LIMITS.routes, kind: 'stop' }), ...pick(drawn?.point, p) });
    }
    route.leadStart = route.points[0]?.id ?? null;
    const want = Math.floor(lines / LIMITS.routes) + (r < lines % LIMITS.routes ? 1 : 0);
    for (let l = 0; l < want && count > 2; l += 1) {
      const from = route.points[l % count];
      const to = route.points[(l + 1 + Math.floor(l / count)) % count];
      if (from !== undefined && to !== undefined && from !== to) route.lines.push({ ...newLine(nextId, from.id, to.id), ...pick(drawn?.line, l) });
    }
  });
  return scene;
}

async function saved(project: Project): Promise<Uint8Array> {
  const result = await saveProject(project, decodeHeader);
  if (!result.ok) throw new Error(result.refusal.message);
  return result.bytes;
}

describe('Save and Open’s properties', () => {
  it('open after save gives the same project: every drawn project saves, and opens to itself', async () => {
    // The pictures are drawn first, then the scene: a reference to them names one only when the project holds any.
    const drawn = { withPictures: 0, withoutPictures: 0 };
    // What the draws reached of CORE-13 stages 4, 5 and 7 (D301, D302, D303): each stop's own marker and label field set, a stop naming
    // the held picture, the route's marker style other than its default, and stage 7's two route fields (the route's own
    // marker picture naming the held picture; markers in the route's line colour).
    const reached = new Set<string>();
    await fc.assert(
      fc.asyncProperty(
        imagesOf.chain((images) => fc.tuple(sceneOf(images.length > 0), fc.constant(images))),
        async ([scene, images]) => {
          drawn[images.length > 0 ? 'withPictures' : 'withoutPictures'] += 1;
          const checked = checkScene(scene, images.map((image) => image.id));
          if (!checked.ok) throw new Error('the schema refused a drawn scene');
          for (const route of checked.value.routes) {
            if (route.settings.markers.style !== 'dot') reached.add('route style');
            if (route.settings.markers.picture === HELD_PICTURE) reached.add('route picture');
            if (route.settings.markers.colourFrom === 'line') reached.add('route colourFrom line');
            if (route.lines.some((line) => line.colour === HIDDEN_LINE)) reached.add('hidden line');
            for (const point of route.points) {
              for (const name of STOP_MARKER_FIELDS) if (point[name] !== null) reached.add(name);
              for (const name of STOP_LABEL_FIELDS) if (point[name] !== null) reached.add(name);
              if (point.markerPicture === HELD_PICTURE) reached.add('held picture');
            }
          }
          const project = { scene: checked.value, images };
          expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
        },
      ),
      { numRuns: RUNS },
    );
    // Both kinds of project are drawn: with pictures, and with none.
    expect(drawn.withPictures).toBeGreaterThan(0);
    expect(drawn.withoutPictures).toBeGreaterThan(0);
    // Each stop's own marker and label field is drawn set, its picture as one the project holds, the route's style drawn,
    // stage 7's route picture and line colour drawn, and a hidden line (CORE-13.8).
    expect([...reached].sort()).toEqual(
      [
        ...STOP_MARKER_FIELDS, ...STOP_LABEL_FIELDS,
        'held picture', 'route style', 'route picture', 'route colourFrom line', 'hidden line',
      ].sort(),
    );
  }, 60_000);

  it('a label at its full length, of emoji and lone surrogates, saves and opens whole', async () => {
    const scene = sceneAt(32, 0);
    const label = '🙂\ud800a\udc00'.repeat(LIMITS.textLength / 5);
    const point = scene.routes[0]?.points[0];
    if (point === undefined) throw new Error('no point');
    point.label = label;
    expect(label).toHaveLength(LIMITS.textLength);
    expect(await openProject(await saved({ scene, images: [] }), decodeHeader)).toEqual({ ok: true, project: { scene, images: [] } });
  });

  it('open then save is stable near the limits: the same project and the same bytes (CROWD-08.7)', async () => {
    // Near the binding limit, yet never past it. Since stage 6 (D304) the file's limits hold the full scene, so the core's
    // own 10,000 points bind first: the draws take 9,600 to 10,000 points. The longest values a draw can give every
    // route's settings, point and line (each text 40 emoji, each choice its longest word, each colour and picture set),
    // with the image manifest and ids i1, i2, ..., stay inside 12 MB of text at 10,000 (sub-chat 215's case (d), with
    // longer UUID ids and no marks, holds 8,450,050). Before: stage 5 drew 2,800 to 3,200 (2,011,618 text bytes at 3,200, under
    // 2 MB); stage 4 drew 4,000 to 4,600.
    const drawn = fc.record({
      route: fc.array(valuesOf(ROUTE_FIELDS.settings.of), { minLength: 1, maxLength: 4 }),
      // A stop's pause is drawn up to 10 minutes, but a route's pauses together stay inside LIMITS.routePausesMs (24 h),
      // a rule of the scene, not of the file: at 313 stops a route each pause is held to its share, so every draw is a
      // scene Save keeps (sub-chat 216; at stage 5's 100 stops a route the full 10 minutes fitted).
      point: fc.array(valuesOf(POINT_FIELDS).map((v) => ({ ...v, pauseMs: Math.min(Number(v.pauseMs), PAUSE_SHARE) })), { minLength: 1, maxLength: 8 }),
      line: fc.array(valuesOf(LINE_FIELDS), { minLength: 1, maxLength: 8 }),
    });
    await fc.assert(
      fc.asyncProperty(drawn, fc.integer({ min: 9_600, max: LIMITS.points }), async (values, points) => {
        const project = { scene: sceneAt(points, points * 2, values), images: [{ id: HELD_PICTURE, type: 'image/png' as const, bytes: png(8192, 2048) }] };
        const first = await saved(project);
        const opened = await openProject(first, decodeHeader);
        expect(opened).toEqual({ ok: true, project });
        if (!opened.ok) return;
        expect(await saved(opened.project)).toEqual(first);
      }),
      { numRuns: NEAR_RUNS },
    );
  }, 300_000);

  it('saves and opens 5,000 points with 10,000 lines, at every default, in 32 routes', async () => {
    const project = { scene: sceneAt(5_000, 10_000), images: [] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('saves and opens the full scene, 10,000 points with 20,000 lines, at every default (D304)', async () => {
    const project = { scene: sceneAt(LIMITS.points, LIMITS.lines), images: [] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  }, 120_000);

  it('saves and opens the full scene with every look set: every route setting, point and line at its longest, every point marked a start and an end, texts 40 emoji, ids as the app makes them, a picture (D304)', async () => {
    // Sub-chat 216's case (d+m), one picture, before stage 7's two route marker fields (now drawn here too): 12,747,934 bytes of project.json (12.16 MB), 471,402 values, 9,466,530 text
    // bytes (9.03 MB); the same in one route holds 9,542,644 text bytes. Not the most: 128 pictures add 381 values (see
    // the head of this file). Inside 15 MB, 570,000 and 12 MB (MB = 1,048,576 bytes).
    const longest = (field: Field): unknown => {
      switch (field.kind) {
        case 'choice': return [...field.choices].sort((a, b) => String(b).length - String(a).length)[0];
        case 'colour': return '#ffffff';
        case 'text': return '🙂'.repeat(Math.min(40, field.maxLength));
        case 'group': return longestOf(field.of);
        case 'optional': { const value = longest(field.of); return value === undefined ? null : value; }
        case 'reference': return field.list === 'images' ? HELD_PICTURE : undefined;
        case 'number': return field.integer ? Math.floor(field.max) : field.max - 0.000000000012345;
        case 'boolean': return true;
        default: return undefined;
      }
    };
    const longestOf = (fields: Fields) => Object.fromEntries(Object.entries(fields).flatMap(([k, f]) => { const v = longest(f); return v === undefined ? [] : [[k, v]]; }));
    // Each route's pauses together stay inside LIMITS.routePausesMs (313 stops a route at most).
    const point = { ...longestOf(POINT_FIELDS), pauseMs: PAUSE_SHARE };
    const scene = sceneAt(LIMITS.points, LIMITS.lines, { route: [longestOf(ROUTE_FIELDS.settings.of)], point: [point], line: [longestOf(LINE_FIELDS)] }, () => crypto.randomUUID());
    for (const route of scene.routes) route.marks = route.points.flatMap((p) => [{ point: p.id, end: 'start' as const }, { point: p.id, end: 'end' as const }]);
    const project = { scene, images: [{ id: HELD_PICTURE, type: 'image/png' as const, bytes: png(8192, 2048) }] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  }, 120_000);
});

describe('the head’s own picture at Open (CORE-13 stage 3b, D297)', () => {
  const naming = (picture: string) => {
    const scene = sceneAt(32, 0);
    const route = scene.routes[0];
    if (route === undefined) throw new Error('no route');
    route.settings.lead = { ...route.settings.lead, headStyle: 'custom', headPicture: picture };
    return scene;
  };
  const image = { id: HELD_PICTURE, type: 'image/png' as const, bytes: png(8, 8) };

  it('a head naming a picture the project holds saves and opens to itself', async () => {
    const project = { scene: naming(HELD_PICTURE), images: [image] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('a head naming a picture the project does not hold is refused at Open, naming the field', async () => {
    const zip = await saved({ scene: naming(HELD_PICTURE), images: [image] });
    const archive = await JSZip.loadAsync(zip);
    const file = archive.file('project.json');
    if (file === null) throw new Error('no project.json');
    // The saved text with the held picture's name swapped for one the project does not hold, and nothing else changed.
    const text = new TextDecoder().decode(await file.async('uint8array'));
    expect(text.split(`"headPicture":"${HELD_PICTURE}"`)).toHaveLength(2);
    archive.file('project.json', new TextEncoder().encode(text.replace(`"headPicture":"${HELD_PICTURE}"`, '"headPicture":"gone"')));
    const opened = await openProject(await archive.generateAsync({ type: 'uint8array' }), decodeHeader);
    expect(opened.ok).toBe(false);
    expect(JSON.stringify(opened)).toContain('scene.routes[0].settings.lead.headPicture');
  });
});

describe('the route’s own marker picture and line colour at Open (CORE-13 stage 7, D301, D302)', () => {
  const naming = (picture: string) => {
    const scene = sceneAt(32, 0);
    const route = scene.routes[0];
    if (route === undefined) throw new Error('no route');
    route.settings.markers = { ...route.settings.markers, style: 'custom', picture, colourFrom: 'line' };
    return scene;
  };
  const image = { id: HELD_PICTURE, type: 'image/png' as const, bytes: png(8, 8) };
  const edited = async (edit: (text: string) => string) => {
    const zip = await saved({ scene: naming(HELD_PICTURE), images: [image] });
    const archive = await JSZip.loadAsync(zip);
    const file = archive.file('project.json');
    if (file === null) throw new Error('no project.json');
    const text = new TextDecoder().decode(await file.async('uint8array'));
    archive.file('project.json', new TextEncoder().encode(edit(text)));
    return openProject(await archive.generateAsync({ type: 'uint8array' }), decodeHeader);
  };

  it('a route naming a picture the project holds, its markers in the line’s colour, saves and opens to itself', async () => {
    const project = { scene: naming(HELD_PICTURE), images: [image] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('a route naming a picture the project does not hold is refused at Open, naming the field', async () => {
    // The saved text with the held picture's name swapped for one the project does not hold, and nothing else changed.
    const opened = await edited((text) => {
      expect(text.split(`"picture":"${HELD_PICTURE}"`)).toHaveLength(2);
      return text.replace(`"picture":"${HELD_PICTURE}"`, '"picture":"gone"');
    });
    expect(opened.ok).toBe(false);
    expect(JSON.stringify(opened)).toContain('scene.routes[0].settings.markers.picture');
  });

  // CORE-21: an earlier file opens, each field it lacks at its default.
  it('a file from before stage 7, its markers lacking colourFrom and picture, opens at the defaults', async () => {
    // Stages 4 and 5 did not raise the format for fields added within it, so a file saved before them lacks a field the
    // declaration holds. Stages 4 and 5 refused it; since CORE-21 (the owner's card of 17 Dec 2026, "Yes, once Save
    // exists (Recommended)") Open gives it the declared default instead.
    for (const [key, value] of [['colourFrom', '"line"'], ['picture', `"${HELD_PICTURE}"`]] as const) {
      const opened = await edited((text) => {
        expect(text.split(`,"${key}":${value}`)).toHaveLength(2);
        return text.replace(`,"${key}":${value}`, '');
      });
      if (!opened.ok) throw new Error(opened.refusal.message);
      expect(opened.project.scene.routes[0]?.settings.markers[key], key).toEqual(defaultOf(MARKER_SETTINGS[key]));
    }
  });
});

describe('a stop’s own picture at Open (CORE-13 stage 4, D301)', () => {
  const naming = (picture: string) => {
    const scene = sceneAt(32, 0);
    const point = scene.routes[0]?.points[0];
    if (point === undefined) throw new Error('no point');
    Object.assign(point, { markerStyle: 'custom', markerPicture: picture });
    return scene;
  };
  const image = { id: HELD_PICTURE, type: 'image/png' as const, bytes: png(8, 8) };

  it('a stop naming a picture the project holds saves and opens to itself', async () => {
    const project = { scene: naming(HELD_PICTURE), images: [image] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('a stop naming a picture the project does not hold is refused at Open, naming the field', async () => {
    const zip = await saved({ scene: naming(HELD_PICTURE), images: [image] });
    const archive = await JSZip.loadAsync(zip);
    const file = archive.file('project.json');
    if (file === null) throw new Error('no project.json');
    // The saved text with the held picture's name swapped for one the project does not hold, and nothing else changed.
    const text = new TextDecoder().decode(await file.async('uint8array'));
    expect(text.split(`"markerPicture":"${HELD_PICTURE}"`)).toHaveLength(2);
    archive.file('project.json', new TextEncoder().encode(text.replace(`"markerPicture":"${HELD_PICTURE}"`, '"markerPicture":"gone"')));
    const opened = await openProject(await archive.generateAsync({ type: 'uint8array' }), decodeHeader);
    expect(opened.ok).toBe(false);
    expect(JSON.stringify(opened)).toContain('scene.routes[0].points[0].markerPicture');
  });
});

describe('a stop’s own label look at Open (CORE-13 stage 5, D303)', () => {
  const dressed = () => {
    const scene = sceneAt(32, 0);
    const point = scene.routes[0]?.points[0];
    if (point === undefined) throw new Error('no point');
    point.labelSize = 30;
    return scene;
  };

  it('a stop with its own label size saves and opens to itself', async () => {
    const project = { scene: dressed(), images: [] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('a stop’s label size out of its range is refused at Open, naming the field', async () => {
    const zip = await saved({ scene: dressed(), images: [] });
    const archive = await JSZip.loadAsync(zip);
    const file = archive.file('project.json');
    if (file === null) throw new Error('no project.json');
    // The saved text with the stop's own size swapped for one past the route's range (16 to 48), and nothing else changed.
    const text = new TextDecoder().decode(await file.async('uint8array'));
    expect(text.split('"labelSize":30')).toHaveLength(2);
    archive.file('project.json', new TextEncoder().encode(text.replace('"labelSize":30', '"labelSize":49')));
    const opened = await openProject(await archive.generateAsync({ type: 'uint8array' }), decodeHeader);
    expect(opened.ok).toBe(false);
    expect(JSON.stringify(opened)).toContain('scene.routes[0].points[0].labelSize');
  });
});
