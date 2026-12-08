// CORE-09 stage 2b (D331): a session's pictures in the `images` store, written only when they change, read back with
// the session's record through Open, and deleted with it. Tested with stage 1's stand-ins.
import JSZip from 'jszip/dist/jszip.min.js';
import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import type { Project } from '../io/format';
import { decodeHeader, png } from '../io/fixtures';
import type { Decode } from '../io/images';
import { saveProject } from '../io/save';
import { openDatabase } from './indexeddb';
import type { Store } from './indexeddb';
import { STORES } from './names';
import type { StoreName } from './names';
import { createRecovery, RECOVERY_WORDS } from './recovery';
import { fakeIndexedDb, memoryLocks } from './standins';

function scene(): Scene {
  let next = 0;
  return newScene(() => `id${++next}`);
}

/** A project holding `pictures`, each a PNG header of the size given, under its own id. */
const withPictures = (...sizes: readonly (readonly [number, number])[]): Project => ({
  scene: scene(),
  images: sizes.map(([width, height], index) => ({ id: `picture${index + 1}`, type: 'image/png' as const, bytes: png(width, height) })),
});

/** Tabs of one browser whose database notes each put by store, and whose tabs decode with `decode`. */
async function browser(decode: Decode = decodeHeader) {
  const store = await openDatabase(fakeIndexedDb().factory);
  const locks = memoryLocks();
  const puts: [StoreName, string][] = [];
  const watched: Store = {
    ...store,
    put: (name, key, value) => {
      puts.push([name, key]);
      return store.put(name, key, value);
    },
  };
  const tab = () => createRecovery({ store: watched, locks, decode });
  const picturePuts = () => puts.filter(([name]) => name === STORES.images).length;
  return { store, locks, tab, picturePuts };
}

describe('recovery, pictures in their own store (D331)', () => {
  it('keeps the record free of pictures: project.json exactly as Save writes it, each picture once in `images`', async () => {
    const { store, tab } = await browser();
    const project = withPictures([40, 30], [20, 10]);
    const a = tab();
    await a.start('a');
    expect(await a.write(project, 1)).toEqual({ ok: true });
    const saved = await saveProject(project, decodeHeader);
    if (!saved.ok) throw new Error(saved.refusal.message);
    const fromSave = await (await JSZip.loadAsync(saved.bytes)).file('project.json')?.async('uint8array');
    const record = await store.get(STORES.sessions, 'a');
    expect(record).toMatchObject({ savedAt: 1, json: fromSave });
    expect(record).not.toHaveProperty('bytes');
    expect(await store.keys(STORES.images)).toHaveLength(2);
  });

  it('does not write an unchanged picture again, even as a copy of its bytes, and writes a changed one', async () => {
    const { store, tab, picturePuts } = await browser();
    const a = tab();
    await a.start('a');
    const first = withPictures([40, 30]);
    await a.write(first, 1);
    expect(picturePuts()).toBe(1);
    const copied = { scene: scene(), images: first.images.map((image) => ({ ...image, bytes: new Uint8Array(image.bytes) })) };
    expect(await a.write(copied, 2)).toEqual({ ok: true });
    expect(picturePuts()).toBe(1);
    expect(await a.write(withPictures([41, 30]), 3)).toEqual({ ok: true });
    expect(picturePuts()).toBe(2);
    // The picture replaced is no longer referred to, so it is not left behind.
    expect(await store.keys(STORES.images)).toHaveLength(1);
  });

  it('restores through Open the same project, pictures included, in another tab once the first lets it go', async () => {
    const { tab, picturePuts } = await browser();
    const project = withPictures([40, 30], [20, 10]);
    const a = tab();
    await a.start('a');
    await a.write(project, 7);
    await a.stop();
    const b = tab();
    expect(await b.offers()).toEqual([{ kind: 'restorable', id: 'a', savedAt: 7 }]);
    const restored = await b.restore('a');
    expect(restored.ok && restored.project).toEqual(project);
    // The restoring tab holds the session's pictures already, so its next write of them writes none again.
    const before = picturePuts();
    expect(await b.write(project, 8)).toEqual({ ok: true });
    expect(picturePuts()).toBe(before);
  });

  it('still restores a session stage 1 wrote as a whole project file', async () => {
    const { store, tab } = await browser();
    const project = withPictures([40, 30]);
    const saved = await saveProject(project, decodeHeader);
    if (!saved.ok) throw new Error(saved.refusal.message);
    await store.put(STORES.sessions, 'old', { savedAt: 3, bytes: saved.bytes });
    const restored = await tab().restore('old');
    expect(restored.ok && restored.project).toEqual(project);
  });

  it('keeps, and says so in words, a session whose picture is missing or no longer matches what was written', async () => {
    const { store, tab } = await browser();
    const a = tab();
    await a.start('missing');
    await a.write(withPictures([40, 30]), 1);
    await a.stop();
    await a.start('changed');
    await a.write(withPictures([20, 10]), 2);
    await a.stop();
    const [missingKey, changedKey] = (await store.keys(STORES.images)).sort((x, y) => (x.includes('missing') ? -1 : y.includes('missing') ? 1 : 0));
    await store.delete(STORES.images, missingKey ?? '');
    await store.put(STORES.images, changedKey ?? '', png(21, 10));
    const b = tab();
    expect(await b.offers()).toEqual([
      { kind: 'kept', id: 'missing', savedAt: 1, message: RECOVERY_WORDS.picturesUnreadable },
      { kind: 'kept', id: 'changed', savedAt: 2, message: RECOVERY_WORDS.picturesUnreadable },
    ]);
    expect(await b.restore('missing')).toEqual({ ok: false, message: RECOVERY_WORDS.picturesUnreadable });
    expect(await b.restore('changed')).toEqual({ ok: false, message: RECOVERY_WORDS.picturesUnreadable });
    expect((await store.keys(STORES.sessions)).sort()).toEqual(['changed', 'missing']);
  });

  it('Discard deletes the session’s pictures with its record', async () => {
    const { store, tab } = await browser();
    const a = tab();
    await a.start('a');
    await a.write(withPictures([40, 30], [20, 10]), 1);
    await a.stop();
    expect(await tab().discard('a')).toEqual({ ok: true });
    expect(await store.keys(STORES.sessions)).toEqual([]);
    expect(await store.keys(STORES.images)).toEqual([]);
  });

  it('two sessions holding the same picture each keep their own, so discarding one leaves the other whole', async () => {
    const { store, tab } = await browser();
    const project = withPictures([40, 30]);
    for (const id of ['a', 'b']) {
      const t = tab();
      await t.start(id);
      await t.write(project, 1);
      await t.stop();
    }
    expect(await store.keys(STORES.images)).toHaveLength(2);
    const c = tab();
    expect(await c.discard('a')).toEqual({ ok: true });
    const restored = await c.restore('b');
    expect(restored.ok && restored.project).toEqual(project);
  });

  it('a listing deletes the pictures of a session with no record that no tab holds, never those of one a tab holds', async () => {
    const { store, tab } = await browser();
    const bytes = png(40, 30);
    await store.put(STORES.images, JSON.stringify(['gone', 'abc']), bytes);
    await store.put(STORES.images, JSON.stringify(['live', 'abc']), bytes);
    await store.put(STORES.images, 'not recovery’s', bytes);
    const live = tab();
    await live.start('live');
    await tab().offers();
    expect((await store.keys(STORES.images)).sort()).toEqual([JSON.stringify(['live', 'abc']), 'not recovery’s'].sort());
  });

  it('writes nothing for a picture that will not decode, naming it by its place in the project', async () => {
    const refuseSecond: Decode = (bytes, type) => (bytes.byteLength > 0 && bytes[19] === 20 ? Promise.resolve(null) : decodeHeader(bytes, type));
    const { store, tab, picturePuts } = await browser(refuseSecond);
    const a = tab();
    await a.start('a');
    await a.write(withPictures([40, 30]), 1);
    const before = await store.get(STORES.sessions, 'a');
    const answer = await a.write(withPictures([40, 30], [20, 10]), 2);
    expect(answer.ok).toBe(false);
    expect(!answer.ok && answer.message).toContain('images[1]');
    expect(await store.get(STORES.sessions, 'a')).toEqual(before);
    expect(picturePuts()).toBe(1);
  });
});

/** A browser whose database refuses what `refuses` names, while `on` is set. */
async function failingBrowser(refuses: (call: 'keys' | 'delete' | 'put', name: StoreName) => boolean) {
  const { store, locks } = await browser();
  const state = { on: false };
  const refused = () => Promise.reject(new Error('The browser’s storage refused a request.'));
  const faulty: Store = {
    ...store,
    keys: (name) => (state.on && refuses('keys', name) ? refused() : store.keys(name)),
    delete: (name, key) => (state.on && refuses('delete', name) ? refused() : store.delete(name, key)),
    put: (name, key, value) => (state.on && refuses('put', name) ? refused() : store.put(name, key, value)),
  };
  const tab = () => createRecovery({ store: faulty, locks, decode: decodeHeader });
  return { store, tab, state };
}

describe('recovery, pictures no session refers to (sub-chat 262’s review)', () => {
  it('a listing still lists every session when the browser refuses its clearing of pictures', async () => {
    const { tab, state } = await failingBrowser((call, name) => call === 'keys' && name === STORES.images);
    const a = tab();
    await a.start('a');
    await a.write(withPictures([40, 30]), 1);
    await a.stop();
    state.on = true;
    expect(await tab().offers()).toEqual([{ kind: 'restorable', id: 'a', savedAt: 1 }]);
  });

  it('a write whose record is in answers ok though clearing the picture it replaced fails; a later write clears it', async () => {
    const { store, tab, state } = await failingBrowser((call, name) => call === 'delete' && name === STORES.images);
    const a = tab();
    await a.start('a');
    await a.write(withPictures([40, 30]), 1);
    state.on = true;
    const second = withPictures([41, 30]);
    expect(await a.write(second, 2)).toEqual({ ok: true });
    expect(await store.keys(STORES.images)).toHaveLength(2);
    state.on = false;
    expect(await a.write(second, 3)).toEqual({ ok: true });
    expect(await store.keys(STORES.images)).toHaveLength(1);
    await a.stop();
    const restored = await tab().restore('a');
    expect(restored.ok && restored.project).toEqual(second);
  });

  it('Discard answers ok once the record is gone though deleting its pictures fails; the next listing deletes them', async () => {
    const { store, tab, state } = await failingBrowser((call, name) => call === 'delete' && name === STORES.images);
    const a = tab();
    await a.start('a');
    await a.write(withPictures([40, 30]), 1);
    await a.stop();
    state.on = true;
    expect(await tab().discard('a')).toEqual({ ok: true });
    expect(await store.keys(STORES.sessions)).toEqual([]);
    expect(await store.keys(STORES.images)).toHaveLength(1);
    state.on = false;
    expect(await tab().offers()).toEqual([]);
    expect(await store.keys(STORES.images)).toEqual([]);
  });

  it('a listing deletes the pictures a recorded session does not refer to (a tab closed mid-write), keeping those it does and those of a record it cannot read', async () => {
    const { store, tab } = await browser();
    const project = withPictures([40, 30]);
    const a = tab();
    await a.start('a');
    await a.write(project, 1);
    await a.stop();
    const [referred] = await store.keys(STORES.images);
    const saved = await saveProject(project, decodeHeader);
    if (!saved.ok) throw new Error(saved.refusal.message);
    await store.put(STORES.sessions, 'old', { savedAt: 2, bytes: saved.bytes });
    await store.put(STORES.sessions, 'odd', 'not a record');
    const left = png(41, 30);
    for (const session of ['a', 'old', 'odd']) await store.put(STORES.images, JSON.stringify([session, 'left']), left);
    const offered = await tab().offers();
    expect(offered.map(({ kind, id }) => [kind, id])).toEqual([['kept', 'odd'], ['restorable', 'a'], ['restorable', 'old']]);
    expect((await store.keys(STORES.images)).sort()).toEqual([referred, JSON.stringify(['odd', 'left'])].sort());
    const restored = await tab().restore('a');
    expect(restored.ok && restored.project).toEqual(project);
  });

  it('a write the browser refuses part-way keeps the last record and leaves none of its own pictures behind', async () => {
    const { store, tab, state } = await failingBrowser((call, name) => call === 'put' && name === STORES.sessions);
    const first = withPictures([40, 30]);
    const a = tab();
    await a.start('a');
    await a.write(first, 1);
    const before = await store.keys(STORES.images);
    state.on = true;
    await expect(a.write(withPictures([41, 30]), 2)).rejects.toThrow();
    expect(await store.keys(STORES.images)).toEqual(before);
    await a.stop();
    const restored = await tab().restore('a');
    expect(restored.ok && restored.project).toEqual(first);
  });

  it('writes again a picture found under its key with other bytes, so a write that answers ok can be restored', async () => {
    const { store, tab } = await browser();
    const project = withPictures([40, 30]);
    const a = tab();
    await a.start('a');
    await a.write(project, 1);
    await a.stop();
    const [key = ''] = await store.keys(STORES.images);
    await store.put(STORES.images, key, png(41, 30));
    const b = tab();
    await b.start('a');
    expect(await b.write(project, 2)).toEqual({ ok: true });
    await b.stop();
    const restored = await tab().restore('a');
    expect(restored.ok && restored.project).toEqual(project);
  });

  it('keeps a record whose stored file names would replace project.json or one another, never opening what replaced it', async () => {
    const { store, tab } = await browser();
    const sha = async (bytes: Uint8Array) => {
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes)));
      return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
    };
    const saved = await saveProject({ scene: scene(), images: [] }, decodeHeader);
    if (!saved.ok) throw new Error(saved.refusal.message);
    const json = await (await JSZip.loadAsync(saved.bytes)).file('project.json')?.async('uint8array');
    if (json === undefined) throw new Error('Save wrote no project.json.');
    // A sound project.json stored as a picture and named project.json, in place of a file Open would refuse.
    const hash = await sha(json);
    await store.put(STORES.images, JSON.stringify(['crafted', hash]), json);
    await store.put(STORES.sessions, 'crafted', { savedAt: 4, json: new TextEncoder().encode('{"unknown":1}'), pictures: [{ hash, name: 'project.json' }] });
    // Two pictures under one file name: the ZIP would keep one and say nothing.
    const picture = png(40, 30);
    const twice = { hash: await sha(picture), name: 'images/0.png' };
    await store.put(STORES.images, JSON.stringify(['twice', twice.hash]), picture);
    await store.put(STORES.sessions, 'twice', { savedAt: 5, json, pictures: [twice, twice] });
    const t = tab();
    for (const id of ['crafted', 'twice']) {
      expect(await t.restore(id)).toEqual({ ok: false, message: RECOVERY_WORDS.picturesUnreadable });
    }
    expect((await store.keys(STORES.sessions)).sort()).toEqual(['crafted', 'twice']);
  });
});
