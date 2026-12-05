import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import { decodeHeader } from '../io/fixtures';
import { openDatabase } from './indexeddb';
import type { Opener } from './indexeddb';
import { DATABASE, lockName, STORES } from './names';
import { createRecovery } from './recovery';
import { fakeIndexedDb, memoryLocks } from './standins';

const V3_PREFIX = 'routePlotter_';

describe('v4’s names in the browser’s storage', () => {
  it('begin route-plotter-v4. and never routePlotter_, so they cannot meet v2’s or v3’s', () => {
    for (const name of [DATABASE, lockName('a session')]) {
      expect(name.startsWith('route-plotter-v4.')).toBe(true);
      expect(name.startsWith(V3_PREFIX)).toBe(false);
    }
  });
});

describe('openDatabase', () => {
  it('takes the browser’s own indexedDB, which the typecheck holds to Opener', () => {
    const fits = (browser: IDBFactory): Opener => browser;
    expect(fits).toBeTypeOf('function');
  });

  it('opens v4’s database alone, creating its sessions and images stores', async () => {
    const browser = fakeIndexedDb();
    await openDatabase(browser.factory);
    expect(browser.opened).toEqual([DATABASE]);
    expect([...(browser.databases.get(DATABASE)?.stores.keys() ?? [])]).toEqual([STORES.sessions, STORES.images]);
  });

  it('puts, gets, lists and deletes, copying values in and out', async () => {
    const store = await openDatabase(fakeIndexedDb().factory);
    const value = { savedAt: 1, bytes: new Uint8Array([1, 2]) };
    await store.put(STORES.sessions, 'one', value);
    value.bytes[0] = 9;
    expect(await store.get(STORES.sessions, 'one')).toEqual({ savedAt: 1, bytes: new Uint8Array([1, 2]) });
    expect(await store.keys(STORES.sessions)).toEqual(['one']);
    expect(await store.keys(STORES.images)).toEqual([]);
    await store.delete(STORES.sessions, 'one');
    expect(await store.get(STORES.sessions, 'one')).toBeUndefined();
  });
});

/** v3's own storage, its names exactly as v3/src/config/constants.js:141-157 and its other modules write them. */
const V3_KEYS = [
  'routePlotter_autosave',
  'routePlotter_keptAutosave:1764000000000',
  'routePlotter_heldAutosave',
  'routePlotter_preferences',
  'routePlotter_splashShown',
  'routePlotter_customKeybindings',
  'routePlotter_sectionState',
  'routePlotter_lastSection',
  'routePlotter_previewTipDismissed',
];

function v3LocalStorage() {
  const entries = new Map(V3_KEYS.map((key, index) => [key, `{"v3":${index},"text":"é\\u0000"}`]));
  const calls: string[] = [];
  const storage = {
    get length() { calls.push('length'); return entries.size; },
    key: (index: number) => { calls.push('key'); return [...entries.keys()][index] ?? null; },
    getItem: (key: string) => { calls.push(`getItem ${key}`); return entries.get(key) ?? null; },
    setItem: (key: string, value: string) => { calls.push(`setItem ${key}`); entries.set(key, value); },
    removeItem: (key: string) => { calls.push(`removeItem ${key}`); entries.delete(key); },
    clear: () => { calls.push('clear'); entries.clear(); },
  };
  return { storage, entries, calls };
}

/** The Web Locks v3 holds while a tab of it keeps an image: `routePlotter_recoveryImages:<key>`, one per image key
 * (v3/src/config/constants.js:154, v3/src/services/RecoveryImageStore.js:386). */
const v3Lock = (key: string) => `routePlotter_recoveryImages:${key}`;

describe('v3’s storage', () => {
  it('is never read, changed or deleted: its keys and image database are byte for byte as seeded, and its held locks are still held and never asked for', async () => {
    const v3Images = { images: { 'a:1': new Uint8Array([137, 80, 78, 71]), 'b:2': new Uint8Array([255, 216]) } };
    const v3Locks = Object.keys(v3Images.images).map(v3Lock);
    const browser = fakeIndexedDb({ routePlotter_recoveryImages: v3Images });
    const local = v3LocalStorage();
    const before = new Map(local.entries);
    const locks = memoryLocks(v3Locks);
    expect([...locks.held].sort()).toEqual([...v3Locks].sort());
    const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', { value: local.storage, configurable: true });
    try {
      const store = await openDatabase(browser.factory);
      const nextId = (() => { let n = 0; return () => `id${++n}`; })();
      const tabA = createRecovery({ store, locks, decode: decodeHeader });
      const tabB = createRecovery({ store, locks, decode: decodeHeader });
      expect(await tabA.start('session-a')).toEqual({ ok: true });
      expect(await tabA.write({ scene: newScene(nextId), images: [] }, 1)).toEqual({ ok: true });
      await tabA.stop();
      expect((await tabB.offers()).map(({ id }) => id)).toEqual(['session-a']);
      expect((await tabB.restore('session-a')).ok).toBe(true);
      expect(await tabB.write({ scene: newScene(nextId), images: [] }, 2)).toEqual({ ok: true });
      await tabB.stop();
      expect(await tabA.discard('session-a')).toEqual({ ok: true });
    } finally {
      if (saved === undefined) Reflect.deleteProperty(globalThis, 'localStorage');
      else Object.defineProperty(globalThis, 'localStorage', saved);
    }
    expect(local.calls).toEqual([]);
    expect(local.entries).toEqual(before);
    expect(locks.asked.length).toBeGreaterThan(0);
    expect(locks.asked.filter((name) => !name.startsWith('route-plotter-v4.') || name.startsWith(V3_PREFIX))).toEqual([]);
    expect(locks.asked.filter((name) => v3Locks.includes(name))).toEqual([]);
    expect([...locks.held].sort()).toEqual([...v3Locks].sort());
    expect(browser.opened).toEqual([DATABASE]);
    expect(browser.deleted).toEqual([]);
    const images = browser.databases.get('routePlotter_recoveryImages')?.stores.get('images');
    expect(Object.fromEntries(images ?? [])).toEqual(v3Images.images);
    expect([...browser.databases.keys()].sort()).toEqual([DATABASE, 'routePlotter_recoveryImages'].sort());
  });
});
