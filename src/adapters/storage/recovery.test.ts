import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import { KNOWN, decodeHeader, sceneHolding } from '../io/fixtures';
import { saveProject } from '../io/save';
import { openDatabase } from './indexeddb';
import type { Store } from './indexeddb';
import { lockName, STORES } from './names';
import { createRecovery, RECOVERY_WORDS } from './recovery';
import type { Locks } from './recovery';
import { fakeIndexedDb, memoryLocks } from './standins';

function scene(): Scene {
  let next = 0;
  return newScene(() => `id${++next}`);
}

/** Two tabs of one browser: one database, one lock manager. */
async function browser() {
  const store = await openDatabase(fakeIndexedDb().factory);
  const locks = memoryLocks();
  const tab = () => createRecovery({ store, locks, decode: decodeHeader });
  return { store, locks, tab };
}

/** A saved project's bytes with `change` made to its scene: what a crafted or damaged record would hold. */
async function crafted(change: (scene: object) => void): Promise<Uint8Array> {
  const saved = await saveProject({ scene: scene(), images: [] }, decodeHeader);
  if (!saved.ok) throw new Error(saved.refusal.message);
  const zip = await JSZip.loadAsync(saved.bytes);
  const entry = zip.file('project.json');
  if (entry === null) throw new Error('Save wrote no project.json');
  const file: unknown = JSON.parse(new TextDecoder().decode(await entry.async('uint8array')));
  if (typeof file !== 'object' || file === null || !('scene' in file) || typeof file.scene !== 'object' || file.scene === null) {
    throw new Error('Save wrote no scene');
  }
  change(file.scene);
  zip.file('project.json', new TextEncoder().encode(JSON.stringify(file)));
  return zip.generateAsync({ type: 'uint8array' });
}

const stored = (store: Store, id: string) => store.get(STORES.sessions, id);

/** A session an earlier preview kept (CORE-21), and the same project as this preview saves it. */
const OLDER_V1 = import.meta.glob<string>('../io/older/v1-f4b7bad.project.json', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const GOLDEN = import.meta.glob<string>('../../editor/shell/goldens/two-stops.project.json', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('recovery', () => {
  it('writes a tab’s session, and once that tab lets it go another restores the same scene', async () => {
    const { tab } = await browser();
    const a = tab();
    const b = tab();
    const written = scene();
    expect(await a.start('a')).toEqual({ ok: true });
    expect(await a.write({ scene: written, images: [] }, 100)).toEqual({ ok: true });
    await a.stop();
    expect(await b.offers()).toEqual([{ kind: 'restorable', id: 'a', savedAt: 100 }]);
    const restored = await b.restore('a');
    expect(restored.ok && restored.project).toEqual({ scene: written, images: [] });
  });

  it('keeps two tabs from writing over each other: a session one tab holds is not offered, started, restored or discarded by another (DEF-28.1)', async () => {
    const { store, tab } = await browser();
    const a = tab();
    const b = tab();
    expect(await a.start('a')).toEqual({ ok: true });
    expect(await a.write({ scene: scene(), images: [] }, 1)).toEqual({ ok: true });
    const before = await stored(store, 'a');
    expect(await b.start('a')).toEqual({ ok: false, message: RECOVERY_WORDS.sessionTaken });
    expect(await b.offers()).toEqual([]);
    expect(await b.restore('a')).toEqual({ ok: false, message: RECOVERY_WORDS.sessionTaken });
    expect(await b.discard('a')).toEqual({ ok: false, message: RECOVERY_WORDS.sessionTaken });
    expect(await b.write({ scene: scene(), images: [] }, 2)).toEqual({ ok: false, message: RECOVERY_WORDS.noSession });
    expect(await stored(store, 'a')).toEqual(before);
    expect(await store.keys(STORES.sessions)).toEqual(['a']);
  });

  it('a restored session becomes the restoring tab’s, held from the tab it came from', async () => {
    const { tab } = await browser();
    const a = tab();
    await a.start('a');
    await a.write({ scene: scene(), images: [] }, 1);
    await a.stop();
    const b = tab();
    expect((await b.restore('a')).ok).toBe(true);
    expect(await a.start('a')).toEqual({ ok: false, message: RECOVERY_WORDS.sessionTaken });
    expect(await b.write({ scene: scene(), images: [] }, 2)).toEqual({ ok: true });
  });

  it('writes nothing for a project Save refuses, keeping the last record: a field the schema does not name never enters recovery (INTAKE.13)', async () => {
    const { store, tab } = await browser();
    const a = tab();
    await a.start('a');
    await a.write({ scene: scene(), images: [] }, 1);
    const before = await stored(store, 'a');
    const withExtra = { ...scene(), notes: 'data:image/png;base64,AAAA' } as Scene;
    const answer = await a.write({ scene: withExtra, images: [] }, 2);
    expect(answer.ok).toBe(false);
    expect(!answer.ok && answer.message).toContain('scene.notes: expected no such field');
    expect(await stored(store, 'a')).toEqual(before);
  });

  it('keeps and offers, with its reason, a record holding a field the schema does not name; only Discard deletes it (INTAKE.13)', async () => {
    const { store, tab } = await browser();
    const bytes = await crafted((written) => Reflect.set(written, 'notes', 'data:image/png;base64,AAAA'));
    await store.put(STORES.sessions, 'crafted', { savedAt: 5, bytes });
    const b = tab();
    const [offer] = await b.offers();
    expect(offer).toMatchObject({ kind: 'kept', id: 'crafted', savedAt: 5 });
    expect(offer?.kind === 'kept' && offer.message).toMatch(/^This saved session could not be restored: .+ It is kept until you discard it\.$/);
    const restored = await b.restore('crafted');
    expect(restored.ok).toBe(false);
    expect(await stored(store, 'crafted')).toEqual({ savedAt: 5, bytes });
    expect(await b.discard('crafted')).toEqual({ ok: true });
    expect(await store.keys(STORES.sessions)).toEqual([]);
  });

  it('restores a session with Trail length 400% and Tint 100% either way, at 80% and 60% (CORE-19)', async () => {
    const { store, tab } = await browser();
    const isHolder = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
    const at = (value: unknown, keys: readonly string[]): Record<string, unknown> => {
      const found = keys.reduce<unknown>((now, key) => (isHolder(now) ? now[key] : undefined), value);
      if (!isHolder(found)) throw new Error(`nothing at ${keys.join('.')}`);
      return found;
    };
    for (const [saved, limit] of [[-100, -60], [100, 60]] as const) {
      const bytes = await crafted((written) => {
        at(written, ['routes', '0', 'settings', 'line']).trailLength = 4;
        at(written, ['settings', 'background']).tint = saved;
      });
      const json = await (await JSZip.loadAsync(bytes)).file('project.json')?.async('uint8array');
      const id = `older ${String(saved)}`;
      await store.put(STORES.sessions, id, { savedAt: 3, json, pictures: [] });
      const restored = await tab().restore(id);
      if (!restored.ok) throw new Error(restored.message);
      expect(restored.project.scene.routes[0]?.settings.line.trailLength, id).toBe(0.8);
      expect(restored.project.scene.settings.background.tint).toBe(limit);
    }
  });

  it('restores a session an earlier preview kept, each field it lacks at its default (CORE-21)', async () => {
    const { store, tab } = await browser();
    const older = new TextEncoder().encode(OLDER_V1['../io/older/v1-f4b7bad.project.json']);
    const golden: unknown = JSON.parse(GOLDEN['../../editor/shell/goldens/two-stops.project.json'] ?? 'null');
    const scene = typeof golden === 'object' && golden !== null && 'scene' in golden ? golden.scene : undefined;
    await store.put(STORES.sessions, 'version 1', { savedAt: 4, json: older, pictures: [] });
    expect(await tab().offers()).toEqual([{ kind: 'restorable', id: 'version 1', savedAt: 4 }]);
    const restored = await tab().restore('version 1');
    if (!restored.ok) throw new Error(restored.message);
    expect(restored.project).toEqual({ scene, images: [] });
  });

  it('keeps a session holding an added feature, and restores it whole only where the feature is known (FEAT-08)', async () => {
    const { store, locks, tab } = await browser();
    const knowing = () => createRecovery({ store, locks, decode: decodeHeader, known: KNOWN });
    const project = { scene: sceneHolding(), images: [] };
    expect((await tab().start('plain')).ok).toBe(true);
    const writer = knowing();
    await writer.start('fans');
    expect((await writer.write(project, 5)).ok).toBe(true);
    await writer.stop();
    const refused = await tab().restore('fans');
    if (refused.ok) throw new Error('restored without its features');
    expect(refused.message).toContain('camera');
    expect(await knowing().restore('fans')).toEqual({ ok: true, project });
    const unaware = tab();
    await unaware.start('other');
    expect((await unaware.write(project, 6)).ok).toBe(false);
  });

  it('keeps and offers a record that cannot be read at all, never deleting it', async () => {
    const { store, tab } = await browser();
    await store.put(STORES.sessions, 'broken', { savedAt: 'yesterday', bytes: 'not bytes' });
    await store.put(STORES.sessions, 'damaged', { savedAt: 7, bytes: new Uint8Array([80, 75, 3, 4, 0]) });
    const b = tab();
    expect(await b.offers()).toEqual([
      { kind: 'kept', id: 'broken', savedAt: null, message: RECOVERY_WORDS.unreadable },
      expect.objectContaining({ kind: 'kept', id: 'damaged', savedAt: 7 }),
    ]);
    expect(await b.restore('broken')).toEqual({ ok: false, message: RECOVERY_WORDS.unreadable });
    expect((await b.restore('damaged')).ok).toBe(false);
    expect((await store.keys(STORES.sessions)).sort()).toEqual(['broken', 'damaged']);
  });

  it('offers sessions oldest first, never the tab’s own', async () => {
    const { tab } = await browser();
    for (const [id, savedAt] of [['late', 30], ['early', 10]] as const) {
      const t = tab();
      await t.start(id);
      await t.write({ scene: scene(), images: [] }, savedAt);
      await t.stop();
    }
    const c = tab();
    await c.start('own');
    await c.write({ scene: scene(), images: [] }, 20);
    expect((await c.offers()).map(({ id }) => id)).toEqual(['early', 'late']);
  });
});

/** Two tabs of one browser whose database notes, at each put, the key and whether its session's lock was held then. */
async function watchedBrowser() {
  const { store, locks } = await browser();
  const puts: [string, boolean][] = [];
  const watched: Store = {
    ...store,
    put: (name, key, value) => {
      puts.push([key, locks.held.has(lockName(key))]);
      return store.put(name, key, value);
    },
  };
  const tab = () => createRecovery({ store: watched, locks, decode: decodeHeader });
  return { store, locks, tab, puts };
}

describe('recovery, calls that overlap in one tab', () => {
  it('a write begun before start of another session lands in its own session, under its lock, never in the new one', async () => {
    const { store, locks, tab, puts } = await watchedBrowser();
    const a = tab();
    expect(await a.start('A')).toEqual({ ok: true });
    const written = a.write({ scene: scene(), images: [] }, 1);
    const started = a.start('B');
    expect(await written).toEqual({ ok: true });
    expect(await started).toEqual({ ok: true });
    expect(puts).toEqual([['A', true]]);
    expect(await stored(store, 'A')).toMatchObject({ savedAt: 1 });
    expect(await stored(store, 'B')).toBeUndefined();
    expect([...locks.held]).toEqual([lockName('B')]);
  });

  it('a write begun before stop lands in its own session, and the session is let go only after it', async () => {
    const { store, locks, tab, puts } = await watchedBrowser();
    const a = tab();
    await a.start('A');
    const written = a.write({ scene: scene(), images: [] }, 1);
    const stopped = a.stop();
    const late = a.write({ scene: scene(), images: [] }, 2);
    expect(await written).toEqual({ ok: true });
    await stopped;
    expect(await late).toEqual({ ok: false, message: RECOVERY_WORDS.noSession });
    expect(puts).toEqual([['A', true]]);
    expect(await stored(store, 'A')).toMatchObject({ savedAt: 1 });
    expect([...locks.held]).toEqual([]);
    expect((await tab().offers()).map(({ id }) => id)).toEqual(['A']);
  });

  it('a write begun before a restore lands in its own session, under its lock, not in the restored one', async () => {
    const { store, locks, tab, puts } = await watchedBrowser();
    const other = tab();
    await other.start('C');
    await other.write({ scene: scene(), images: [] }, 5);
    await other.stop();
    const before = await stored(store, 'C');
    const a = tab();
    await a.start('A');
    const written = a.write({ scene: scene(), images: [] }, 1);
    const restored = a.restore('C');
    expect(await written).toEqual({ ok: true });
    expect((await restored).ok).toBe(true);
    expect(puts).toEqual([['C', true], ['A', true]]);
    expect(await stored(store, 'A')).toMatchObject({ savedAt: 1 });
    expect(await stored(store, 'C')).toEqual(before);
    expect([...locks.held]).toEqual([lockName('C')]);
  });
});

describe('recovery, when the browser fails it', () => {
  it('lists a record whose read is rejected as kept, with words, and goes on listing the rest', async () => {
    const { store, locks, tab } = await browser();
    const good = tab();
    await good.start('good');
    await good.write({ scene: scene(), images: [] }, 10);
    await good.stop();
    await store.put(STORES.sessions, 'refused', { savedAt: 5, bytes: new Uint8Array([1]) });
    await store.put(STORES.sessions, 'refused-later', { savedAt: 7, bytes: new Uint8Array([1]) });
    let laterReads = 0;
    const failing: Store = {
      ...store,
      get: (name, key) => {
        if (key === 'refused') return Promise.reject(new Error('The browser’s storage could not read this.'));
        if (key === 'refused-later' && ++laterReads > 1) return Promise.reject(new Error('The browser’s storage could not read this.'));
        return store.get(name, key);
      },
    };
    const b = createRecovery({ store: failing, locks, decode: decodeHeader });
    expect(await b.offers()).toEqual([
      { kind: 'kept', id: 'refused', savedAt: null, message: RECOVERY_WORDS.unreadable },
      { kind: 'kept', id: 'refused-later', savedAt: 7, message: RECOVERY_WORDS.unreadable },
      { kind: 'restorable', id: 'good', savedAt: 10 },
    ]);
    expect(await b.restore('refused')).toEqual({ ok: false, message: RECOVERY_WORDS.unreadable });
    expect((await store.keys(STORES.sessions)).sort()).toEqual(['good', 'refused', 'refused-later']);
    expect([...locks.held]).toEqual([]);
  });

  it('answers a refused lock request in words and changes nothing, whether the request rejects or throws', async () => {
    const { store, tab } = await browser();
    const a = tab();
    await a.start('kept');
    await a.write({ scene: scene(), images: [] }, 3);
    await a.stop();
    const before = await stored(store, 'kept');
    const managers: Locks[] = [
      { request: () => Promise.reject(new DOMException('Web Locks are not allowed here.', 'SecurityError')) },
      { request: () => { throw new TypeError('navigator.locks is not available.'); } },
    ];
    for (const locks of managers) {
      const b = createRecovery({ store, locks, decode: decodeHeader });
      const refused = { ok: false, message: RECOVERY_WORDS.locksRefused };
      expect(await b.start('new')).toEqual(refused);
      expect(await b.write({ scene: scene(), images: [] }, 4)).toEqual({ ok: false, message: RECOVERY_WORDS.noSession });
      expect(await b.offers()).toEqual([{ kind: 'kept', id: 'kept', savedAt: null, message: RECOVERY_WORDS.locksRefused }]);
      expect(await b.restore('kept')).toEqual(refused);
      expect(await b.discard('kept')).toEqual(refused);
      await b.stop();
    }
    expect(await store.keys(STORES.sessions)).toEqual(['kept']);
    expect(await stored(store, 'kept')).toEqual(before);
  });
});
