// CORE-07 stage 2: Save project's rule, point by point of saveLogic.ts's claim, on a real store and io's own Save and
// Open, with a download that records each file and a queue that records what is said. Nothing waits or reads a clock:
// the clock is handed in, and a test awaits only promises it settles itself or that io settles.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import type { Decode } from '../../adapters/io/images';
import { RETIRED_WORDS } from '../../adapters/io/fixtures';
import { openProject } from '../../adapters/io/open';
import { saveProject, type Saved } from '../../adapters/io/save';
import { WORDS as IO_WORDS, type Refusal } from '../../adapters/io/words';
import { newScene, type IdSource } from '../../core/model/scene';
import { setSceneSetting } from '../store/command';
import { createStore } from '../store/store';
import { createOpener } from './openLogic';
import { createSaver, saveName, SAVE_WORDS, type Place, type SaverOptions } from './saveLogic';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** No image is decoded here: the projects hold none. */
const decode: Decode = () => Promise.reject(new Error('no image here'));

/** The bytes of the first file downloaded. */
function first(files: readonly { readonly bytes: Uint8Array }[]): Uint8Array {
  const [file] = files;
  if (file === undefined) throw new Error('no file was downloaded');
  return file.bytes;
}

/** A real store, changed by one step from the project it started with. */
function changedStore() {
  const store = createStore({ project: { scene: newScene(counter('s')), images: [] }, nextId: counter('n') });
  expect(store.dispatch(setSceneSetting('clock', 'holdAtStartMs', 300)).ok).toBe(true);
  expect(store.changed()).toBe(true);
  return store;
}

/** A clock that moves on one second each time it is read, from 9:05:07 local time on 21 Dec 2026. */
function ticking() {
  let seconds = 7;
  return () => new Date(2026, 11, 21, 9, 5, (seconds += 1) - 1);
}

/** A saveProject the test settles by hand: `settle()` makes the file with io's own Save. */
function byHand() {
  const pending: (() => void)[] = [];
  const asked: Project[] = [];
  const stand = (project: Project, given: Decode) => {
    asked.push(project);
    return new Promise<Saved>((resolve) => {
      pending.push(() => {
        void saveProject(project, given).then(resolve);
      });
    });
  };
  return { stand, asked, settle: () => pending.shift()?.() };
}

/** A saver on `store` whose downloads and words are recorded. */
function saverOf(
  store: ReturnType<typeof changedStore>,
  options: Partial<Pick<SaverOptions, 'saveProject' | 'download' | 'announce' | 'askPlace'>> = {},
) {
  const files: { readonly bytes: Uint8Array; readonly name: string }[] = [];
  const said: string[] = [];
  const saver = createSaver({
    store,
    decode,
    now: ticking(),
    announce: options.announce ?? ((words) => said.push(words)),
    download: options.download ?? ((bytes, name) => files.push({ bytes, name })),
    ...(options.saveProject ? { saveProject: options.saveProject } : {}),
    ...(options.askPlace ? { askPlace: options.askPlace } : {}),
  });
  return { saver, files, said };
}

describe('CORE-07 stage 2: Save project', () => {
  it('the words: v3’s, and a refusal’s title as Open’s', () => {
    expect(SAVE_WORDS.button).toBe('Save project');
    expect(SAVE_WORDS.saving).toBe('Saving project…');
    expect(SAVE_WORDS.saved).toBe('Project saved');
    expect(SAVE_WORDS.savedNewer).toBe('Project file saved; newer changes remain unsaved.');
    expect(SAVE_WORDS.refused).toBe('Could not save the project');
    for (const words of Object.values(SAVE_WORDS)) expect(words).not.toMatch(RETIRED_WORDS);
  });

  it('CORE-07.A5: a file is named by its local date and time to the second', () => {
    expect(saveName(new Date(2026, 0, 2, 3, 4, 5))).toBe('route-project-2026-01-02-030405.zip');
    expect(saveName(new Date(2026, 11, 31, 23, 59, 59))).toBe('route-project-2026-12-31-235959.zip');
  });

  it('save then open gives the same project; the store reads unchanged and "Project saved" is said once', async () => {
    const store = changedStore();
    const { saver, files, said } = saverOf(store);
    const held = store.getState().project;
    expect(await saver.save()).toEqual({ kind: 'saved' });
    expect(files.map(({ name }) => name)).toEqual(['route-project-2026-12-21-090507.zip']);
    const opened = await openProject(first(files), decode);
    expect(opened.ok && opened.project.scene).toEqual(held.scene);
    expect(store.changed()).toBe(false);
    expect(said).toEqual([SAVE_WORDS.saved]);
    expect(saver.read()).toEqual({ saving: false, refusal: null });
  });

  it('two saves give two files, each named anew, each the project', async () => {
    const store = changedStore();
    const { saver, files } = saverOf(store);
    await saver.save();
    await saver.save();
    expect(files.map(({ name }) => name)).toEqual([
      'route-project-2026-12-21-090507.zip',
      'route-project-2026-12-21-090508.zip',
    ]);
    for (const { bytes } of files) expect((await openProject(bytes, decode)).ok).toBe(true);
  });

  it('point 1: a save asked for while one is under way does nothing, and the first goes on', async () => {
    const store = changedStore();
    const hand = byHand();
    const { saver, files, said } = saverOf(store, { saveProject: hand.stand });
    let told = 0;
    saver.subscribe(() => (told += 1));
    const first = saver.save();
    expect(saver.read().saving).toBe(true);
    const toldBefore = told;
    expect(await saver.save()).toEqual({ kind: 'busy' });
    expect(told).toBe(toldBefore);
    expect(hand.asked).toHaveLength(1);
    hand.settle();
    expect(await first).toEqual({ kind: 'saved' });
    expect(files).toHaveLength(1);
    expect(said).toEqual([SAVE_WORDS.saved]);
    expect(saver.read().saving).toBe(false);
  });

  it('points 2, 6: an edit during the save is not in the file, stays changed; v3’s second line is said', async () => {
    const store = changedStore();
    const hand = byHand();
    const { saver, files, said } = saverOf(store, { saveProject: hand.stand });
    const pressed = store.getState().project;
    const saving = saver.save();
    expect(store.dispatch(setSceneSetting('clock', 'holdAtStartMs', 900)).ok).toBe(true);
    hand.settle();
    await saving;
    expect(hand.asked[0]).toBe(pressed);
    const opened = await openProject(first(files), decode);
    expect(opened.ok && opened.project.scene).toEqual(pressed.scene);
    expect(store.changed()).toBe(true);
    expect(said).toEqual([SAVE_WORDS.savedNewer]);
  });

  it('point 6: both lines are essential, so routine messages cannot push either out', async () => {
    const heard: { readonly words: string; readonly essential: boolean }[] = [];
    const store = changedStore();
    const hand = byHand();
    const { saver } = saverOf(store, {
      saveProject: hand.stand,
      announce: (words, _priority, options) => heard.push({ words, essential: options?.essential === true }),
    });
    const saving = saver.save();
    expect(store.dispatch(setSceneSetting('clock', 'holdAtStartMs', 900)).ok).toBe(true);
    hand.settle();
    await saving;
    const again = saver.save();
    hand.settle();
    await again;
    expect(heard).toEqual([
      { words: SAVE_WORDS.savedNewer, essential: true },
      { words: SAVE_WORDS.saved, essential: true },
    ]);
  });

  it('points 6, 10: two keys; a result takes back what waits, a refusal or a new save what shows', async () => {
    const calls: string[] = [];
    const store = changedStore();
    const keys = new Map<unknown, string>();
    /** A key by the words first told under it. */
    const named = (key: unknown) => keys.get(key) ?? 'no key';
    let refused = false;
    const hand = byHand();
    const saver = createSaver({
      store,
      decode,
      now: ticking(),
      announce: (words, _priority, options) => {
        if (!keys.has(options?.key)) keys.set(options?.key, words === SAVE_WORDS.stopped ? 'the stop' : 'the result');
        calls.push(`${words}, as ${named(options?.key)}`);
      },
      withdraw: (key, shown) => calls.push(`${named(key)} taken back${shown ? ', showing too' : ''}`),
      download: () => { if (refused) throw new Error('blocked'); },
      saveProject: hand.stand,
    });
    const settled = async (stopped: boolean) => {
      calls.length = 0;
      const saving = saver.save();
      expect(calls).toEqual(['the stop taken back, showing too', 'the result taken back, showing too']);
      if (stopped) saver.stopped();
      calls.length = 0;
      hand.settle();
      await saving;
      return [...calls];
    };
    saver.stopped();
    const first = saver.save();
    hand.settle();
    await first;
    expect(keys.size).toBe(2);
    expect(keys.has(undefined)).toBe(false);

    calls.length = 0;
    saver.stopped();
    expect(calls).toEqual(['the result taken back', 'the stop taken back', `${SAVE_WORDS.stopped}, as the stop`]);
    expect(await settled(false)).toEqual([
      'the stop taken back', 'the result taken back', `${SAVE_WORDS.saved}, as the result`,
    ]);
    refused = true;
    expect(await settled(false)).toEqual(['the result taken back, showing too', 'the stop taken back, showing too']);
    // The stop is the later press, so the older save's refusal leaves its words.
    expect(await settled(true)).toEqual(['the result taken back, showing too']);
  });

  it('point 10: a stop marks and downloads nothing, and leaves a refusal held as it is', async () => {
    const store = changedStore();
    const { saver, files, said } = saverOf(store, { download: () => { throw new Error('blocked'); } });
    await saver.save();
    const held = saver.read();
    expect(held.refusal).not.toBeNull();
    saver.stopped();
    expect(saver.read()).toBe(held);
    expect(store.changed()).toBe(true);
    expect(files).toEqual([]);
    expect(said).toEqual([SAVE_WORDS.stopped]);
  });

  it('point 10: a stop while an older save is being made is the last of Save said, its file marked', async () => {
    const store = changedStore();
    const hand = byHand();
    const { saver, files, said } = saverOf(store, { saveProject: hand.stand });
    const saving = saver.save();
    saver.stopped();
    hand.settle();
    expect(await saving).toEqual({ kind: 'saved' });
    expect(files).toHaveLength(1);
    expect(store.changed()).toBe(false);
    expect(said).toEqual([SAVE_WORDS.stopped]);
  });

  it('point 10: a press after that stop, that save still under way, says "Saving…", then its words', async () => {
    const store = changedStore();
    const hand = byHand();
    const { saver, said } = saverOf(store, { saveProject: hand.stand });
    const saving = saver.save();
    saver.stopped();
    expect(store.dispatch(setSceneSetting('clock', 'holdAtStartMs', 900)).ok).toBe(true);
    expect(await saver.save()).toEqual({ kind: 'busy' });
    expect(await saver.save()).toEqual({ kind: 'busy' }); // once: only the press that follows a stop
    hand.settle();
    await saving;
    expect(said).toEqual([SAVE_WORDS.stopped, SAVE_WORDS.saving, SAVE_WORDS.savedNewer]);
  });

  it('point 6: an Open that replaced the project during the save marks nothing and says the second line', async () => {
    const store = changedStore();
    const hand = byHand();
    const { saver, said } = saverOf(store, { saveProject: hand.stand });
    const saving = saver.save();
    expect(store.open({ scene: newScene(counter('o')), images: [] }).ok).toBe(true);
    hand.settle();
    await saving;
    expect(said).toEqual([SAVE_WORDS.savedNewer]);
  });

  it('point 3: a refusal changes nothing, is held, not said; a new save clears it; Close clears it', async () => {
    const store = changedStore();
    const refusal: Refusal = { reason: 'too-large', message: IO_WORDS.savedTooLarge('too much') };
    let refuse = true;
    const { saver, files, said } = saverOf(store, {
      saveProject: (project, given) => (refuse ? Promise.resolve({ ok: false, refusal }) : saveProject(project, given)),
    });
    const before = store.getState();
    expect(await saver.save()).toEqual({ kind: 'refused', refusal });
    expect(saver.read()).toEqual({ saving: false, refusal });
    expect(files).toEqual([]);
    expect(said).toEqual([]);
    expect(store.getState()).toBe(before);
    expect(store.changed()).toBe(true);
    refuse = false;
    const again = saver.save();
    expect(saver.read()).toEqual({ saving: true, refusal: null });
    await again;
    refuse = true;
    await saver.save();
    saver.dismiss();
    expect(saver.read()).toEqual({ saving: false, refusal: null });
  });

  it('point 4: a throw from io’s Save or from the download is held in io’s words and marks nothing', async () => {
    const store = changedStore();
    const broken = saverOf(store, { saveProject: () => Promise.reject(new Error('broke')) });
    expect(await broken.saver.save()).toEqual({
      kind: 'refused',
      refusal: {
        reason: 'unsafe',
        message: `${IO_WORDS.savedUnsafe('something went wrong while its file was being made')} ${SAVE_WORDS.again}`,
      },
    });
    const refused = saverOf(store, {
      download: () => {
        throw new Error('no');
      },
    });
    expect(await refused.saver.save()).toEqual({
      kind: 'refused',
      refusal: {
        reason: 'unsafe',
        message: `${IO_WORDS.savedUnsafe('the browser did not take the file')} ${SAVE_WORDS.again}`,
      },
    });
    expect(store.changed()).toBe(true);
    expect([...broken.said, ...refused.said]).toEqual([]);
  });

  it('point 7: a listener’s throw and the queue’s are dropped; the save still marks', async () => {
    const store = changedStore();
    const { saver, files } = saverOf(store, {
      announce: () => {
        throw new Error('queue');
      },
    });
    let told = 0;
    saver.subscribe(() => {
      throw new Error('listener');
    });
    saver.subscribe(() => (told += 1));
    expect(await saver.save()).toEqual({ kind: 'saved' });
    expect(told).toBe(2);
    expect(files).toHaveLength(1);
    expect(store.changed()).toBe(false);
  });

  it('Open after a save asks nothing: the saved route is not lost', async () => {
    const store = changedStore();
    const { saver, files } = saverOf(store);
    await saver.save();
    const asked: string[] = [];
    const opener = createOpener({
      store,
      announce: () => undefined,
      player: { seek: () => undefined, length: () => 0 },
      decode,
      confirmReplace: (name) => {
        asked.push(name);
        return Promise.resolve(false);
      },
    });
    const file = {
      name: 'walk.zip',
      size: first(files).byteLength,
      arrayBuffer: () => Promise.resolve(first(files).slice().buffer),
    };
    expect(await opener.openFile(file)).toEqual({ kind: 'opened' });
    expect(asked).toEqual([]);
  });

  it('Open after an edit since the save still asks', async () => {
    const store = changedStore();
    const { saver, files } = saverOf(store);
    await saver.save();
    expect(store.dispatch(setSceneSetting('clock', 'holdAtStartMs', 900)).ok).toBe(true);
    const asked: string[] = [];
    const opener = createOpener({
      store,
      announce: () => undefined,
      player: { seek: () => undefined, length: () => 0 },
      decode,
      confirmReplace: (name) => {
        asked.push(name);
        return Promise.resolve(false);
      },
    });
    const file = {
      name: 'walk.zip',
      size: first(files).byteLength,
      arrayBuffer: () => Promise.resolve(first(files).slice().buffer),
    };
    expect(await opener.openFile(file)).toEqual({ kind: 'cancelled' });
    expect(asked).toEqual(['walk.zip']);
  });
});

/** A stand-in for the browser's Save window: records each name asked and each file written to the place it gives. */
function saveWindow(answer: (name: string) => Promise<Place> | null = () => Promise.resolve(writing().place)) {
  const asked: string[] = [];
  const askPlace = (name: string) => {
    asked.push(name);
    return answer(name);
  };
  return { askPlace, asked };
}

/** A place that records the bytes written to it; `byHand` keeps the write pending until `settle()`. */
function writing(byHand = false) {
  const written: Uint8Array[] = [];
  let reached: () => void = () => undefined;
  let release: () => void = () => undefined;
  /** Settles once `write` is called. */
  const called = new Promise<void>((resolve) => {
    reached = resolve;
  });
  const place: Place = {
    write: (bytes) => {
      reached();
      return new Promise<void>((resolve) => {
        release = () => {
          written.push(bytes);
          resolve();
        };
        if (!byHand) release();
      });
    },
  };
  return {
    place,
    written,
    called,
    settle: () => {
      release();
    },
  };
}

/** The browser's Cancel in its Save window. */
const cancel = () => Promise.reject(new DOMException('The user aborted a request.', 'AbortError'));

describe('CORE-07 stage 2, blocker 1: the Save window in Chrome and Edge (point 9)', () => {
  it('the words: "Save cancelled", as Open’s "Open cancelled"; the kind of file offered', () => {
    expect(SAVE_WORDS.cancelled).toBe('Save cancelled');
    expect(SAVE_WORDS.fileKind).toBe('Route Plotter project');
  });

  it('saved: the place asked first with the dated name, the file written there, not downloaded, then marked', async () => {
    const store = changedStore();
    const held = store.getState().project;
    const order: string[] = [];
    const target = writing();
    const window = saveWindow((name) => {
      order.push(`asked ${name}`);
      return Promise.resolve(target.place);
    });
    const { saver, files, said } = saverOf(store, {
      askPlace: window.askPlace,
      saveProject: (project, given) => {
        order.push('made');
        return saveProject(project, given);
      },
    });
    expect(await saver.save()).toEqual({ kind: 'saved' });
    expect(order).toEqual(['asked route-project-2026-12-21-090507.zip', 'made']);
    expect(files).toEqual([]);
    expect(target.written).toHaveLength(1);
    const opened = await openProject(first(target.written.map((bytes) => ({ bytes }))), decode);
    expect(opened.ok && opened.project.scene).toEqual(held.scene);
    expect(store.changed()).toBe(false);
    expect(said).toEqual([SAVE_WORDS.saved]);
    expect(saver.read()).toEqual({ saving: false, refusal: null });
  });

  it('the project is marked and the save said only once the write (the browser’s close) resolves', async () => {
    const store = changedStore();
    const target = writing(true);
    const { saver, said } = saverOf(store, { askPlace: saveWindow(() => Promise.resolve(target.place)).askPlace });
    const running = saver.save();
    await target.called;
    expect(saver.read().saving).toBe(true);
    expect(store.changed()).toBe(true);
    expect(said).toEqual([]);
    expect(await Promise.race([running.then(() => 'settled'), Promise.resolve('waiting')])).toBe('waiting');
    target.settle();
    expect(await running).toEqual({ kind: 'saved' });
    expect(store.changed()).toBe(false);
    expect(said).toEqual([SAVE_WORDS.saved]);
  });

  it('Cancel: nothing made, downloaded or marked; the warning kept; "Save cancelled" said; no refusal', async () => {
    const store = changedStore();
    const made: Project[] = [];
    const { saver, files, said } = saverOf(store, {
      askPlace: saveWindow(cancel).askPlace,
      saveProject: (project, given) => {
        made.push(project);
        return saveProject(project, given);
      },
    });
    expect(await saver.save()).toEqual({ kind: 'cancelled' });
    expect(made).toEqual([]);
    expect(files).toEqual([]);
    expect(store.changed()).toBe(true);
    expect(said).toEqual([SAVE_WORDS.cancelled]);
    expect(saver.read()).toEqual({ saving: false, refusal: null });
  });

  it('a failed write or close: io’s refusal with the next action, nothing marked or said, no download', async () => {
    const store = changedStore();
    const broken: Place = { write: () => Promise.reject(new DOMException('The disk is full.', 'QuotaExceededError')) };
    const { saver, files, said } = saverOf(store, { askPlace: saveWindow(() => Promise.resolve(broken)).askPlace });
    const result = await saver.save();
    const refusal: Refusal = {
      reason: 'unsafe',
      message: `${IO_WORDS.savedUnsafe('the file could not be written where you chose')} ${SAVE_WORDS.again}`,
    };
    expect(result).toEqual({ kind: 'refused', refusal });
    expect(saver.read()).toEqual({ saving: false, refusal });
    expect(files).toEqual([]);
    expect(store.changed()).toBe(true);
    expect(said).toEqual([]);
  });

  it('a Save window that fails but not by Cancel, at once or later: a refusal, nothing made or marked', async () => {
    const refusal: Refusal = {
      reason: 'unsafe',
      message: `${IO_WORDS.savedUnsafe('the browser could not open its Save window')} ${SAVE_WORDS.again}`,
    };
    const answers = [
      () => Promise.reject(new DOMException('Must be handling a user gesture.', 'SecurityError')),
      () => {
        throw new TypeError('not here');
      },
    ];
    for (const answer of answers) {
      const store = changedStore();
      const { saver, files, said } = saverOf(store, { askPlace: saveWindow(answer).askPlace });
      expect(await saver.save()).toEqual({ kind: 'refused', refusal });
      expect(files).toEqual([]);
      expect(store.changed()).toBe(true);
      expect(said).toEqual([]);
    }
  });

  it('no Save window (Safari, Firefox, phones): the download as before, a dated file, "Project saved"', async () => {
    const store = changedStore();
    const window = saveWindow(() => null);
    const { saver, files, said } = saverOf(store, { askPlace: window.askPlace });
    expect(await saver.save()).toEqual({ kind: 'saved' });
    expect(window.asked).toEqual(['route-project-2026-12-21-090507.zip']);
    expect(files.map(({ name }) => name)).toEqual(['route-project-2026-12-21-090507.zip']);
    expect(store.changed()).toBe(false);
    expect(said).toEqual([SAVE_WORDS.saved]);
  });

  it('point 1 holds while the Save window is open: a second press does nothing and asks no second window', async () => {
    const store = changedStore();
    let answer: (place: Place) => void = () => undefined;
    const window = saveWindow(
      () =>
        new Promise<Place>((resolve) => {
          answer = resolve;
        }),
    );
    const target = writing();
    const { saver, said } = saverOf(store, { askPlace: window.askPlace });
    const running = saver.save();
    expect(await saver.save()).toEqual({ kind: 'busy' });
    expect(window.asked).toHaveLength(1);
    answer(target.place);
    expect(await running).toEqual({ kind: 'saved' });
    expect(target.written).toHaveLength(1);
    expect(said).toEqual([SAVE_WORDS.saved]);
  });
});
