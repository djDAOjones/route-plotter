import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import { decodeHeader } from '../io/fixtures';
import { saveProject } from '../io/save';
import { openDatabase } from './indexeddb';
import type { Store } from './indexeddb';
import { STORES } from './names';
import { createRecovery, RECOVERY_WORDS } from './recovery';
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

describe('recovery', () => {
  it('writes a tab’s session, and once that tab lets it go another restores the same scene', async () => {
    const { tab } = await browser();
    const a = tab();
    const b = tab();
    const written = scene();
    expect(await a.start('a')).toBe(true);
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
    expect(await a.start('a')).toBe(true);
    expect(await a.write({ scene: scene(), images: [] }, 1)).toEqual({ ok: true });
    const before = await stored(store, 'a');
    expect(await b.start('a')).toBe(false);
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
    expect(await a.start('a')).toBe(false);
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
