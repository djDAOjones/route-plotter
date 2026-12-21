// CORE-21: files from earlier previews open, each field they lack at its declared default (the owner's card, 17 Dec
// 2026: "Yes, once Save exists (Recommended)"); a file from a newer preview is still refused, in words that say so.
import { readFileSync } from 'node:fs';
import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { decodeHeader } from './fixtures';
import { FORMAT_VERSION } from './format';
import type { Project } from './format';
import { openProject } from './open';
import type { Opened } from './open';
import { saveProject } from './save';

/**
 * Each a past copy of the journeys' golden project file (src/editor/shell/goldens/two-stops.project.json), as Save
 * wrote it at the commit named: the same two stops saved by each preview whose declaration changed what is saved.
 * Version 1 is every file before the one raise (7cdb0f0, D292); the later six are version 2, each lacking the fields
 * CORE-13's later stages added without a raise.
 */
const OLDER: readonly { readonly file: string; readonly from: string }[] = [
  { file: 'v1-f4b7bad', from: 'f4b7bad, 22 Nov: CORE-05, the golden first written; save format 1' },
  { file: 'v2-7cdb0f0', from: '7cdb0f0, 1 Dec: CORE-13 stage 1, the line’s dash and each line’s own look; format 2' },
  { file: 'v2-1ac16ae', from: '1ac16ae, 2 Dec: CORE-13 stage 2, wavy and randomised line shapes' },
  { file: 'v2-fbbc407', from: 'fbbc407, 2 Dec: CORE-13 stage 3, the lead’s head and its look' },
  { file: 'v2-3a7486c', from: '3a7486c, 2 Dec: CORE-13 stage 3b, the head’s own picture' },
  { file: 'v2-1d19070', from: '1d19070, 2 Dec: CORE-13 stage 4, each stop’s marker its own look' },
  { file: 'v2-2a99e28', from: '2a99e28, 2 Dec: CORE-13 stage 5, each stop’s label its own look' },
];

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const older = (file: string) => JSON.parse(read(`./older/${file}.project.json`)) as Record<string, unknown>;
/** The same project as this preview saves it: every field at the value the golden's two stops take. */
const golden = () => JSON.parse(read('../../editor/shell/goldens/two-stops.project.json')) as Record<string, unknown>;

async function zipOf(json: unknown): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file('project.json', JSON.stringify(json));
  return zip.generateAsync({ type: 'uint8array' });
}

const open = async (json: unknown): Promise<Opened> => openProject(await zipOf(json), decodeHeader);

async function opened(json: unknown): Promise<Project> {
  const result = await open(json);
  if (!result.ok) throw new Error(result.refusal.message);
  return result.project;
}

/** A deep copy of `json` with the key at `path` taken out. */
function without(json: Record<string, unknown>, path: readonly (string | number)[]): Record<string, unknown> {
  const copy = structuredClone(json);
  let at: Record<string | number, unknown> = copy;
  for (const key of path.slice(0, -1)) at = at[key] as Record<string | number, unknown>;
  const last = path.at(-1);
  if (last === undefined || !(last in at)) throw new Error(`nothing at ${path.join('.')}`);
  delete at[last];
  return copy;
}

describe('a file from an earlier preview', () => {
  it('each past copy of the golden lacks something this preview saves, and needs no more than its defaults', () => {
    const now = JSON.stringify(golden());
    for (const { file } of OLDER) expect(JSON.stringify(older(file)), file).not.toBe(now);
    expect(OLDER.map(({ file }) => older(file).version)).toEqual([1, 2, 2, 2, 2, 2, 2]);
  });

  it('opens, and equals the same project saved by this preview', async () => {
    const expected = await opened(golden());
    for (const { file, from } of OLDER) expect(await opened(older(file)), from).toEqual(expected);
  });

  it('opens, saves as this preview’s format, and opens again the same', async () => {
    for (const { file } of OLDER) {
      const first = await opened(older(file));
      const saved = await saveProject(first, decodeHeader);
      if (!saved.ok) throw new Error(saved.refusal.message);
      const zip = await JSZip.loadAsync(saved.bytes);
      const json = JSON.parse((await zip.file('project.json')?.async('string')) ?? 'null') as Record<string, unknown>;
      expect(json.version, file).toBe(FORMAT_VERSION);
      expect(json, file).toEqual(golden());
      expect(await opened(json), file).toEqual(first);
    }
  });

  it('a field a route lacks, or a stop, takes its default; one in a group of the route’s settings too', async () => {
    const expected = await opened(golden());
    const lacking = [
      ['scene', 'routes', 0, 'settings', 'line', 'dash'],
      ['scene', 'routes', 0, 'settings', 'markers'],
      ['scene', 'routes', 0, 'marks'],
      ['scene', 'routes', 0, 'points', 1, 'pauseMs'],
      ['scene', 'routes', 0, 'points', 0, 'label'],
      ['scene', 'routes', 0, 'lines', 0, 'speedFactor'],
      ['scene', 'settings', 'clock'],
    ];
    for (const path of lacking) expect(await opened(without(golden(), path)), path.join('.')).toEqual(expected);
  });

  it('is still refused for a field it holds outside its range, or an id it lacks, which has no default', async () => {
    const outside = older('v1-f4b7bad');
    const line = ((outside.scene as { routes: { settings: { line: Record<string, unknown> } }[] }).routes[0]?.settings
      .line) ?? {};
    line.thickness = 999;
    expect(await open(outside)).toMatchObject({ ok: false, refusal: { reason: 'invalid' } });
    const noId = without(older('v1-f4b7bad'), ['scene', 'routes', 0, 'points', 0, 'id']);
    expect(await open(noId)).toMatchObject({ ok: false, refusal: { reason: 'invalid' } });
  });

  it('keeps the format’s mark its own: a file lacking it is not filled, nor one of a version below 1', async () => {
    expect(await open(without(golden(), ['app']))).toMatchObject({ ok: false });
    expect(await open(without(golden(), ['version']))).toMatchObject({ ok: false, refusal: { reason: 'invalid' } });
    for (const version of [0, -1, 1.5]) {
      expect(await open({ ...golden(), version }), String(version)).toMatchObject({ ok: false, refusal: { reason: 'invalid' } });
    }
  });
});

describe('a file from a newer preview', () => {
  it('is refused whole, in words that say a newer Route Plotter made it', async () => {
    for (const version of [FORMAT_VERSION + 1, FORMAT_VERSION + 10]) {
      expect(await open({ ...golden(), version })).toEqual({
        ok: false,
        refusal: {
          reason: 'newer-preview',
          version: String(version),
          message:
            `This file was saved by a newer preview of Route Plotter v4 (save format ${version}); this preview opens ` +
            `save formats 1 to ${FORMAT_VERSION}. Open it in a newer preview of Route Plotter v4. Nothing was opened.`,
        },
      });
    }
  });
});
