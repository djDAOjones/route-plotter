// CORE-03: Save and Open's properties (brief 17, proof 6). Every value is drawn from the core's own declarations, as
// src/core/model/scene.property.test.ts draws them, so a field added there is covered here without a change; the shape
// (ids, the lines' points, leadStart) is drawn here. Two properties: open after save gives the same project; open then
// save is stable near the limits (CROWD-08.7). And the limits themselves, measured on the saved file's shape (sub-chat
// 214, at CORE-13 stage 5's shape, D293, D294, D296, D297, D301, D303: each point saves eight more values, its own
// label look, beside stage 4's six of its own marker look; the wrapper included, values and text bytes counted as
// json.ts counts them, array indices and every key among the texts; MB = 1,048,576 bytes, as ARCHIVE_LIMITS counts it):
// 5,000 points with 10,000 lines take 3,225,080 bytes of project.json (3.08 MB), 206,399 values and 1,835,634 text
// bytes (1.75 MB). Since stage 5 Open's 2 MB of text (2,097,152 bytes) binds first, before its 250,000 values (raised
// from v3's MAX_TREE_NODES of 100,000) and project.json's 8 MB (D124 (b), raised from v3's 2 MB): at every default,
// 5,704 points with 11,408 lines save (2,096,789 text bytes, 235,263 values, 3,679,771 bytes, 3.51 MB) and 5,705 with
// 11,410 do not (2,097,156 text bytes, 235,304 values, 3,680,411 bytes, 3.51 MB); the values would bind only at 6,064
// points (250,023). With every line, stop marker and stop label its own look, 4,571 points with 9,142 lines save
// (2,097,110 text bytes) and 4,572 do not (2,097,574), so 5,000 points with 10,000 lines so dressed (2,295,922 text
// bytes, 2.19 MB) are refused. Stage 4's figures, kept as history: 5,000/10,000 took 2,325,080 bytes, 166,399 values
// and 1,255,634 text bytes; the values bound first, 7,533 points saved and 7,534 did not. So the core's own counts
// (10,000 points, 20,000 lines: 6,454,293 bytes, 6.16 MB; 411,399 values; 3,690,486 text bytes, 3.52 MB, past both of
// Open's limits) cannot be saved until CORE-13's stage 6;
// Save refuses such a scene in words, and never writes a file Open would refuse.
import fc from 'fast-check';
import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { LINE_FIELDS, POINT_FIELDS, ROUTE_FIELDS, SCENE, checkScene, newLine, newPoint, newRoute, newScene } from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import type { Field, Fields } from '../../core/schema/field';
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
      return colourOf;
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
function sceneAt(points: number, lines: number, drawn?: { route: object[]; point: object[]; line: object[] }): Scene {
  let next = 0;
  const nextId = () => `i${++next}`;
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
    // What the draws reached of CORE-13 stages 4 and 5 (D301, D303): each stop's own marker and label field set, a stop naming the held
    // picture, and the route's marker style other than its default.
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
    // Each stop's own marker and label field is drawn set, its picture as one the project holds, and the route's style drawn.
    expect([...reached].sort()).toEqual([...STOP_MARKER_FIELDS, ...STOP_LABEL_FIELDS, 'held picture', 'route style'].sort());
  });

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
    // Near Open's 2 MB of text, the binding limit since stage 5, yet never past it: the longest values a draw can give
    // every route's settings, point and line (each text 40 emoji, each choice its longest word, each colour and picture
    // set), with the image manifest, come to 2,011,618 text bytes at 3,200 points with 6,400 lines (1.92 MB) and
    // 2,137,499 at 3,400 (past it), so the draws stop at 3,200 (sub-chat 215, after Codex 213; stage 4 drew 4,000 to
    // 4,600, which stage 5's eight label keys a point took past it).
    const drawn = fc.record({
      route: fc.array(valuesOf(ROUTE_FIELDS.settings.of), { minLength: 1, maxLength: 4 }),
      point: fc.array(valuesOf(POINT_FIELDS), { minLength: 1, maxLength: 8 }),
      line: fc.array(valuesOf(LINE_FIELDS), { minLength: 1, maxLength: 8 }),
    });
    await fc.assert(
      fc.asyncProperty(drawn, fc.integer({ min: 2_800, max: 3_200 }), async (values, points) => {
        const project = { scene: sceneAt(points, points * 2, values), images: [{ id: HELD_PICTURE, type: 'image/png' as const, bytes: png(8192, 2048) }] };
        const first = await saved(project);
        const opened = await openProject(first, decodeHeader);
        expect(opened).toEqual({ ok: true, project });
        if (!opened.ok) return;
        expect(await saved(opened.project)).toEqual(first);
      }),
      { numRuns: NEAR_RUNS },
    );
  }, 60_000);

  it('saves and opens 5,000 points with 10,000 lines, at every default, in 32 routes', async () => {
    const project = { scene: sceneAt(5_000, 10_000), images: [] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('refuses, as too large and in words, what Open would refuse: 5,705 points with 11,410 lines hold 2,097,156 text bytes', async () => {
    // Just past the binding limit, Open's 2 MB of text (2,097,152 bytes): 5,704 points with 11,408 lines hold 2,096,789
    // and save (the test below). Their values, 235,304, are inside Open's 250,000, and their project.json, 3,680,411 bytes
    // (3.51 MB), well inside its 8 MB, so the words name the texts.
    expect(await saveProject({ scene: sceneAt(5_705, 11_410), images: [] }, decodeHeader)).toEqual({
      ok: false,
      refusal: {
        reason: 'too-large',
        message: 'This project is too large to save: its texts come to more than 2 MB. Nothing was saved.',
      },
    });
  });

  it('saves and opens 5,704 points with 11,408 lines, just inside the binding limit', async () => {
    const project = { scene: sceneAt(5_704, 11_408), images: [] };
    expect(await openProject(await saved(project), decodeHeader)).toEqual({ ok: true, project });
  });

  it('refuses the core’s own limits, 10,000 points with 20,000 lines, as too large to save: 3,690,486 text bytes, 411,399 values', async () => {
    expect(await saveProject({ scene: sceneAt(LIMITS.points, LIMITS.lines), images: [] }, decodeHeader)).toEqual({
      ok: false,
      refusal: {
        reason: 'too-large',
        message: 'This project is too large to save: its texts come to more than 2 MB. Nothing was saved.',
      },
    });
  });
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
