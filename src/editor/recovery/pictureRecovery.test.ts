// CORE-20: a picture chosen through Choose image's chooser, autosaved and recovered. The chooser, the store, autosave
// and recovery are the page's own, over stage 1's database and locks as stand-ins and a timer the test moves by hand.
// A chosen picture is a step autosave hears as any other; another tab's restore, taken into its store as the offer
// takes one, opens with that picture as its background; and Undo back to none is written too, leaving no picture.
import { describe, expect, it, vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { decodeHeader, png } from '../../adapters/io/fixtures';
import { openDatabase } from '../../adapters/storage/indexeddb';
import { STORES } from '../../adapters/storage/names';
import { createRecovery } from '../../adapters/storage/recovery';
import { fakeIndexedDb, memoryLocks } from '../../adapters/storage/standins';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { createPictureChooser } from '../shell/pictureLogic';
import { backgroundOf } from '../shell/previewLogic';
import { createStore } from '../store/store';
import { AUTOSAVE_DELAY, startAutosave } from './autosave';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A timer the test moves: `advance` runs each call that falls due. */
function handTimer() {
  let time = 0;
  let next = 0;
  const due = new Map<number, { at: number; call: () => void }>();
  return {
    timer: {
      set: (call: () => void, ms: number) => {
        next += 1;
        due.set(next, { at: time + ms, call });
        return next;
      },
      clear: (handle: number) => {
        due.delete(handle);
      },
    },
    advance(ms: number) {
      const until = time + ms;
      for (;;) {
        const first = [...due.entries()].sort(([, a], [, b]) => a.at - b.at)[0];
        if (first === undefined || first[1].at > until) break;
        due.delete(first[0]);
        time = first[1].at;
        first[1].call();
      }
      time = until;
    },
  };
}

/** A project with one route, no picture, and Show image off, as an author may have left it. */
function empty(): Project {
  const seed = counter('seed');
  const scene = newScene(seed);
  const background = { ...scene.settings.background, showImage: false };
  return { scene: { ...scene, settings: { ...scene.settings, background }, routes: [newRoute(seed)] }, images: [] };
}

/** A file as the browser's input gives one. */
const fileOf = (name: string, bytes: Uint8Array) => ({
  name,
  size: bytes.byteLength,
  arrayBuffer: () => Promise.resolve(bytes.slice().buffer),
});

/** One tab's editor over a browser's database: its store, chooser and autosave; `otherTab` restores what it wrote. */
async function editor() {
  const database = await openDatabase(fakeIndexedDb().factory);
  let writes = 0;
  const counted = {
    ...database,
    put: async (...args: Parameters<typeof database.put>) => {
      if (args[0] === STORES.sessions) writes += 1;
      await database.put(...args);
    },
  };
  const locks = memoryLocks();
  const store = createStore({ project: empty(), nextId: counter('new') });
  const chooser = createPictureChooser({ store, decode: decodeHeader });
  const hand = handTimer();
  let clock = 100;
  const recovery = createRecovery({ store: counted, locks, decode: decodeHeader });
  const autosave = startAutosave({ store, recovery, id: 'tab-a', now: () => (clock += 1), timer: hand.timer });
  const otherTab = () => createRecovery({ store: database, locks, decode: decodeHeader });
  const landed = (count: number) => vi.waitFor(() => { expect(writes).toBe(count); });
  /** Restores the tab's session in another tab and opens it there, as the offer's `takeInto` does. */
  const reopened = async () => {
    await autosave.stop();
    const restored = await otherTab().restore('tab-a');
    if (!restored.ok) throw new Error('not restored');
    const there = createStore({ project: empty(), nextId: counter('there') });
    expect(there.open(restored.project, { changed: true }).ok).toBe(true);
    return there.getState().project;
  };
  return { store, chooser, autosave, hand, landed, reopened, database };
}

describe('a chosen picture, autosaved and recovered (CORE-20)', () => {
  it(
    'is a step autosave writes; the session restored in another tab opens with it as the background, ' +
      'Show image on',
    async () => {
      const page = await editor();
      const bytes = png(40, 30);
      expect(await page.chooser.chooseFile(fileOf('map.png', bytes))).toEqual({ kind: 'chosen' });
      expect(page.autosave.read().changed).toBe(true);
      page.hand.advance(AUTOSAVE_DELAY);
      await page.landed(1);
      const project = await page.reopened();
      expect(backgroundOf(project)?.bytes).toEqual(bytes);
      expect(backgroundOf(project)?.type).toBe('image/png');
      expect(project.images).toHaveLength(1);
      expect(project.scene.settings.background.showImage).toBe(true);
      expect(await page.database.keys(STORES.images)).toHaveLength(1);
    },
  );

  it(
    'Undo back to none is written too: the session restored then has no picture, Show image off as it was, ' +
      'and the picture is not left in storage',
    async () => {
      const page = await editor();
      await page.chooser.chooseFile(fileOf('map.png', png(40, 30)));
      page.hand.advance(AUTOSAVE_DELAY);
      await page.landed(1);
      page.store.undo();
      expect(backgroundOf(page.store.getState().project)).toBeNull();
      page.hand.advance(AUTOSAVE_DELAY);
      await page.landed(2);
      const project = await page.reopened();
      expect(backgroundOf(project)).toBeNull();
      expect(project.images).toEqual([]);
      expect(project.scene.settings.background.showImage).toBe(false);
      expect(await page.database.keys(STORES.images)).toEqual([]);
    },
  );

  it('a second picture chosen replaces the first in what is written; Undo brings the first back', async () => {
    const page = await editor();
    const first = png(40, 30);
    const second = png(64, 48);
    await page.chooser.chooseFile(fileOf('first.png', first));
    await page.chooser.chooseFile(fileOf('second.png', second));
    page.hand.advance(AUTOSAVE_DELAY);
    await page.landed(1);
    expect(await page.database.keys(STORES.images)).toHaveLength(1);
    page.store.undo();
    page.hand.advance(AUTOSAVE_DELAY);
    await page.landed(2);
    const project = await page.reopened();
    expect(backgroundOf(project)?.bytes).toEqual(first);
    expect(project.images).toHaveLength(1);
  });
});
