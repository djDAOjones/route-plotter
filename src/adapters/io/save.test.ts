import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { HIDDEN_LINE, newLine, newPoint, newScene } from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import { decodeHeader, jpeg, png } from './fixtures';
import type { ImageType } from './format';
import type { Decode } from './images';
import { IMAGE_LIMITS } from './limits';
import { FORMAT_VERSION } from './format';
import type { Project } from './format';
import { openProject } from './open';
import { saveProject } from './save';
import { SAVE_NOTICE } from './words';

const PNG = png(2, 1);
const JPEG = jpeg(1, 2);

function ids(): () => string {
  let next = 0;
  return () => `id${++next}`;
}

/** A scene of one route whose points carry these labels. */
function sceneWithLabels(...labels: string[]): Scene {
  const nextId = ids();
  const scene = newScene(nextId);
  const route = scene.routes[0];
  if (route === undefined) throw new Error('newScene gave no route');
  route.points.push(...labels.map((label) => ({ ...newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' }), label })));
  route.leadStart = route.points[0]?.id ?? null;
  return scene;
}

async function saved(project: Project): Promise<Uint8Array> {
  const result = await saveProject(project, decodeHeader);
  if (!result.ok) throw new Error(result.refusal.message);
  return result.bytes;
}

/** project.json's text and the ZIP's entry names, read back with JSZip itself. */
async function readBack(bytes: Uint8Array): Promise<{ text: string; names: string[] }> {
  const zip = await JSZip.loadAsync(bytes);
  const json = await zip.file('project.json')?.async('uint8array');
  if (json === undefined) throw new Error('no project.json');
  return { text: new TextDecoder('utf-8', { fatal: true }).decode(json), names: Object.keys(zip.files).sort() };
}

describe('the save format', () => {
  it('saves a ZIP holding project.json and each image, named by its place and type', async () => {
    const images = [
      { id: 'map', type: 'image/png', bytes: PNG },
      { id: 'photo', type: 'image/jpeg', bytes: JPEG },
    ] as const;
    const { names } = await readBack(await saved({ scene: sceneWithLabels(), images }));
    expect(names).toEqual(['images/1.png', 'images/2.jpg', 'project.json']);
    const zip = await JSZip.loadAsync(await saved({ scene: sceneWithLabels(), images }));
    expect(await zip.file('images/2.jpg')?.async('uint8array')).toEqual(JPEG);
  });

  it('starts project.json with v4’s format mark and its version', async () => {
    const { text } = await readBack(await saved({ scene: sceneWithLabels(), images: [] }));
    expect(text.startsWith(`{"app":"route-plotter","format":"v4","version":${FORMAT_VERSION},"scene":{`)).toBe(true);
    expect(JSON.parse(text)).toMatchObject({ images: [] });
  });

  it('writes the scene’s declared fields and nothing else', async () => {
    const scene = sceneWithLabels('Market');
    const { text } = await readBack(await saved({ scene, images: [{ id: 'map', type: 'image/png', bytes: PNG }] }));
    expect(JSON.parse(text)).toEqual({
      app: 'route-plotter',
      format: 'v4',
      version: FORMAT_VERSION,
      scene,
      images: [{ id: 'map', type: 'image/png' }],
    });
  });

  it('saves one project to the same bytes every time', async () => {
    const project = { scene: sceneWithLabels('a', 'b'), images: [{ id: 'map', type: 'image/png', bytes: PNG }] } as const;
    expect(await saved(project)).toEqual(await saved(project));
  });

  it('refuses a project the schema does not allow, naming where, and writes nothing', async () => {
    const scene = sceneWithLabels('x');
    const extra = { ...scene, notes: 'kept?' };
    const result = await saveProject({ scene: extra, images: [] }, decodeHeader);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.refusal.reason).toBe('invalid');
    expect(result.refusal.message).toContain('scene.notes: expected no such field');
    expect(result.refusal.message).toMatch(/Nothing was saved\.$/);
  });

  it('CORE-13.8: a hidden line saves as `none`, its own colour, and reopens unchanged, in this version', async () => {
    const scene = sceneWithLabels('a', 'b', 'c');
    const route = scene.routes[0];
    const [a, b, c] = route?.points ?? [];
    if (route === undefined || a === undefined || b === undefined || c === undefined) throw new Error('three stops');
    let n = 0;
    const lineId = () => `line${String((n += 1))}`;
    route.lines.push({ ...newLine(lineId, a.id, b.id), colour: HIDDEN_LINE }, newLine(lineId, b.id, c.id));
    const bytes = await saved({ scene, images: [] });
    const { text } = await readBack(bytes);
    const lines = [{ colour: 'none' }, { colour: null }];
    expect(JSON.parse(text)).toMatchObject({ version: FORMAT_VERSION, scene: { routes: [{ lines }] } });
    const opened = await openProject(bytes, decodeHeader);
    if (!opened.ok) throw new Error(opened.refusal.message);
    expect(opened.project.scene).toEqual(scene);
  });

  it('CORE-13.8: refuses `none` as a route’s own colour: only a line may be hidden', async () => {
    const scene = sceneWithLabels('a');
    const route = scene.routes[0];
    if (route === undefined) throw new Error('a route');
    route.settings.line.colour = HIDDEN_LINE;
    const result = await saveProject({ scene, images: [] }, decodeHeader);
    expect(result.ok).toBe(false);
    const expected = 'scene.routes[0].settings.line.colour: expected a colour written #rrggbb';
    if (!result.ok) expect(result.refusal.message).toContain(expected);
  });

  it('refuses a project whose project.json would pass 15 MB, for its bytes alone', async () => {
    // A control character is one text byte but six of project.json (JSON writes it \u0001): 27 labels of 100,000 take
    // 16,200,000 bytes of project.json (15.4 MB), past ARCHIVE_LIMITS' 15 MB (15,728,640 bytes; MB = 1,048,576 bytes),
    // while their texts come to 2.7 MB and their values to under 2,700, inside Open's 12 MB and 570,000. 26 such labels
    // (15,600,000 bytes) save, so the bytes alone refuse the 27th.
    const labels = (count: number) => sceneWithLabels(...Array.from({ length: count }, () => '\u0001'.repeat(100_000)));
    expect((await saveProject({ scene: labels(26), images: [] }, decodeHeader)).ok).toBe(true);
    expect(await saveProject({ scene: labels(27), images: [] }, decodeHeader)).toEqual({
      ok: false,
      refusal: {
        reason: 'too-large',
        message: 'This project is too large to save: its routes and settings need 16 MB, and a file holds at most 15 MB. Nothing was saved.',
      },
    });
  }, 30_000);

  it('refuses a project whose texts would pass 12 MB in all, for its text bytes alone', async () => {
    // An emoji is four bytes both as text and in project.json: 63 labels of 50,000 come to 12,600,000 bytes of text,
    // past Open's 12 MB (12,582,912 bytes; MB = 1,048,576 bytes), while project.json (about 12.0 MB) stays inside its
    // 15 MB and the values far inside 570,000. 62 such labels (12,400,000 bytes) save, so the text bytes refuse the 63rd.
    const labels = (count: number) => sceneWithLabels(...Array.from({ length: count }, () => '🙂'.repeat(50_000)));
    expect((await saveProject({ scene: labels(62), images: [] }, decodeHeader)).ok).toBe(true);
    expect(await saveProject({ scene: labels(63), images: [] }, decodeHeader)).toEqual({
      ok: false,
      refusal: { reason: 'too-large', message: 'This project is too large to save: its texts come to more than 12 MB. Nothing was saved.' },
    });
  }, 30_000);

  it('refuses an image the decoder cannot show, and writes nothing (the decode guard)', async () => {
    const images = [{ id: 'map', type: 'image/png' as const, bytes: PNG }, { id: 'photo', type: 'image/jpeg' as const, bytes: JPEG }];
    const result = await saveProject({ scene: sceneWithLabels('x'), images }, (bytes, type) =>
      type === 'image/png' ? Promise.resolve(null) : decodeHeader(bytes, type),
    );
    expect(result).toMatchObject({ ok: false, refusal: { reason: 'invalid', problems: [{ path: 'images[0]', expected: 'a PNG image that can be shown' }] } });
    expect('bytes' in result).toBe(false);
  });

  it('writes the images as they were when Save was called, whatever the caller changes while it decodes (Codex)', async () => {
    const images: { id: string; type: ImageType; bytes: Uint8Array }[] = [
      { id: 'map', type: 'image/png', bytes: png(2, 1) },
      { id: 'photo', type: 'image/jpeg', bytes: jpeg(1, 2) },
    ];
    const big = new Uint8Array(IMAGE_LIMITS.bytes + 1);
    big.set(jpeg(1, 2));
    let largest = 0;
    const meddles: Decode = (bytes, type) => {
      largest = Math.max(largest, bytes.byteLength);
      images[0]?.bytes.fill(0);
      images[1] = { id: 'photo', type: 'image/jpeg', bytes: big };
      return decodeHeader(bytes, type);
    };
    const result = await saveProject({ scene: sceneWithLabels('x'), images }, meddles);
    expect(largest).toBeLessThanOrEqual(IMAGE_LIMITS.bytes);
    if (!result.ok) throw new Error(result.refusal.message);
    const zip = await JSZip.loadAsync(result.bytes);
    expect(await zip.file('images/1.png')?.async('uint8array')).toEqual(png(2, 1));
    expect(await zip.file('images/2.jpg')?.async('uint8array')).toEqual(jpeg(1, 2));
  });

  it('TST-04.1, the adapter’s half: Save is given the project and a decoder alone, and the file holds no mode', async () => {
    // The mode half (the saved duration the same from Edit and from Preview, through the shell's save) is CORE-05's.
    expect(saveProject.length).toBe(2);
    const keys = new Set<string>();
    JSON.parse((await readBack(await saved({ scene: sceneWithLabels('x'), images: [] }))).text, (key: string, value: unknown) => {
      keys.add(key);
      return value;
    });
    expect([...keys].filter((key) => /mode/i.test(key))).toEqual([]);
  });

  it('exports the Save notice the editor shows wherever it offers Save (PLAN-7)', () => {
    expect(SAVE_NOTICE).toBe(
      'This is a preview of Route Plotter v4. A file saved in this preview may not open in a later preview.',
    );
  });
});

// DEF-101: v3 wrote project.json as a string that JSZip cuts into 16,384-unit chunks, so an emoji across a chunk's
// edge was split. The table is v3's (v3/tests/archiveText.test.js:17–18): the emoji's offset after a run of 'a', and
// whether v3's guard refused it. v4 writes bytes encoded once, so every row survives, by every save path (one today).
const DEF_101 = [
  [0, true],
  [16382, true],
  [16383, false],
  [16384, true],
  [32766, true],
  [32767, false],
  [32768, true],
  [65535, false],
] as const;

/** The first point's label, as Open gives it back from these bytes. */
async function reopenedLabel(bytes: Uint8Array): Promise<string | undefined> {
  const opened = await openProject(bytes, decodeHeader);
  if (!opened.ok) throw new Error(opened.refusal.message);
  return opened.project.scene.routes[0]?.points[0]?.label;
}

describe('DEF-101: an emoji across each 16,384-unit boundary survives Save and Open', () => {
  it.each(DEF_101)('a label with 🙂 at offset %i (v3 safe: %s) saves, reads back and opens whole', async (offset) => {
    const label = `${'a'.repeat(offset)}🙂`;
    const bytes = await saved({ scene: sceneWithLabels(label), images: [] });
    const { text } = await readBack(bytes);
    expect(JSON.parse(text)).toMatchObject({ scene: { routes: [{ points: [{ label }] }] } });
    expect(await reopenedLabel(bytes)).toBe(label);
  });

  it.each([1, 2, 3, 4])('🙂 straddling unit %i × 16,384 of project.json’s own text saves whole', async (k) => {
    const probe = (await readBack(await saved({ scene: sceneWithLabels(''), images: [] }))).text;
    const before = probe.indexOf('"label":""') + '"label":"'.length;
    const label = `${'a'.repeat(k * 16_384 - 1 - before)}🙂`;
    const bytes = await saved({ scene: sceneWithLabels(label), images: [] });
    const { text } = await readBack(bytes);
    expect(text.charCodeAt(k * 16_384 - 1)).toBe(0xd83d);
    expect(JSON.parse(text)).toMatchObject({ scene: { routes: [{ points: [{ label }] }] } });
    expect(await reopenedLabel(bytes)).toBe(label);
  });
});
