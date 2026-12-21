// CORE-21: files from earlier previews open, each field they lack at its declared default (the owner's card, 17 Dec
// 2026: "Yes, once Save exists (Recommended)"); a file from a newer preview is still refused, in words that say so.
import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { decodeHeader } from './fixtures';
import { FORMAT_VERSION } from './format';
import type { Project } from './format';
import { current } from './older';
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

const OLDER_TEXT = import.meta.glob<string>('./older/*.project.json', { query: '?raw', import: 'default', eager: true });
const GOLDEN = '../../editor/shell/goldens/two-stops.project.json';
const GOLDEN_TEXT = import.meta.glob<string>('../../editor/shell/goldens/two-stops.project.json', {
  query: '?raw',
  import: 'default',
  eager: true,
});

type Json = Record<string, unknown>;
const isHolder = (value: unknown): value is Json => typeof value === 'object' && value !== null;

function parsed(text: string | undefined): Json {
  const value: unknown = JSON.parse(text ?? 'null');
  if (!isHolder(value)) throw new Error('not a project.json');
  return value;
}

const older = (file: string) => parsed(OLDER_TEXT[`./older/${file}.project.json`]);
/** The same project as this preview saves it: every field at the value the golden's two stops take. */
const golden = () => parsed(GOLDEN_TEXT[GOLDEN]);

/** The object at `path` in `json`. */
function at(json: Json, path: readonly (string | number)[]): Json {
  const found = path.reduce<unknown>((now, key) => (isHolder(now) ? now[String(key)] : undefined), json);
  if (!isHolder(found)) throw new Error(`nothing at ${path.join('.')}`);
  return found;
}

async function zipOf(json: unknown): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file('project.json', new TextEncoder().encode(JSON.stringify(json)));
  return zip.generateAsync({ type: 'uint8array' });
}

const open = async (json: unknown): Promise<Opened> => openProject(await zipOf(json), decodeHeader);

async function opened(json: unknown): Promise<Project> {
  const result = await open(json);
  if (!result.ok) throw new Error(result.refusal.message);
  return result.project;
}

/** A deep copy of `json` with the key at `path` taken out. */
function without(json: Json, path: readonly (string | number)[]): Json {
  const copy = structuredClone(json);
  const holder = at(copy, path.slice(0, -1));
  const last = String(path.at(-1));
  if (!Object.hasOwn(holder, last)) throw new Error(`nothing at ${path.join('.')}`);
  Reflect.deleteProperty(holder, last);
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
      const bytes = await zip.file('project.json')?.async('uint8array');
      const json = parsed(bytes && new TextDecoder().decode(bytes));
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
    at(outside, ['scene', 'routes', 0, 'settings', 'line']).thickness = 999;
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
  it('is never taken as this preview’s version, whatever judges it first', () => {
    for (const version of [FORMAT_VERSION + 1, FORMAT_VERSION + 10]) expect(current({ version })).toEqual({ version });
    expect(current({ version: 1 })).toEqual({ version: FORMAT_VERSION });
  });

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
