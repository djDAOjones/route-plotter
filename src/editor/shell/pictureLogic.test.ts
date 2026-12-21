// CORE-20: Choose image's rule (pictureLogic.ts), point by point of its claim, on a real store whose steps are said as
// the session says them (`stepWords`), with io's own gate and words. Images are headers built by io's fixtures, which
// a decoder made here decodes to the size they declare, at once or when the test settles it. Nothing waits or reads a
// clock: a test awaits only promises it settles itself.
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { png } from '../../adapters/io/fixtures';
import { sizeOf, type Decode } from '../../adapters/io/images';
import { ARCHIVE_LIMITS, IMAGE_LIMITS } from '../../adapters/io/limits';
import { WORDS as IO_WORDS } from '../../adapters/io/words';
import { writtenFile } from '../../adapters/io/written';
import { newPoint, newRoute, newScene, type IdSource } from '../../core/model/scene';
import { stepWords } from '../canvas/words';
import { setRouteSetting } from '../store/command';
import { createStore } from '../store/store';
import { createPictureChooser, PICTURE_WORDS } from './pictureLogic';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** One route with one stop; its pictures as given. */
function project(images: Project['images'] = []): { project: Project; route: string } {
  const nextId = counter('seed');
  const a = newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' });
  const route = { ...newRoute(nextId), points: [a], leadStart: a.id };
  return { project: { scene: { ...newScene(nextId), routes: [route] }, images }, route: route.id };
}

/** A decoder that decodes at once, to the size the header declares. */
const atOnce: Decode = (bytes, type) => Promise.resolve(sizeOf(bytes, type));

/** A decoder the test settles by hand: `settle(n)` decodes the n-th image asked for; `asked(n)` waits for n asks. */
function byHand() {
  const pending: (() => void)[] = [];
  let waiting: (() => void) | null = null;
  const decode: Decode = (bytes, type) =>
    new Promise((resolve) => {
      pending.push(() => {
        resolve(sizeOf(bytes, type));
      });
      waiting?.();
    });
  return {
    decode,
    asked: (count: number) =>
      new Promise<void>((resolve) => {
        const check = () => {
          if (pending.length >= count) resolve();
          else waiting = check;
        };
        check();
      }),
    settle: (n: number) => {
      pending[n]?.();
    },
    count: () => pending.length,
  };
}

/** A file as the browser's input gives one, counting the reads of its bytes. */
function fileOf(name: string, bytes: Uint8Array, size = bytes.byteLength) {
  let reads = 0;
  return {
    file: {
      name,
      size,
      arrayBuffer: () => {
        reads += 1;
        return Promise.resolve(bytes.slice().buffer);
      },
    },
    reads: () => reads,
  };
}

/** A store as the session makes one, each step's words recorded; and a chooser over it. */
function setUp(start: Project = project().project, decode: Decode = atOnce) {
  const said: string[] = [];
  const store = createStore({
    project: start,
    nextId: counter('new'),
    stepped: (step) => {
      const words = stepWords(step);
      if (words !== null) said.push(words);
    },
  });
  const chooser = createPictureChooser({ store, decode });
  const told: unknown[] = [];
  chooser.subscribe(() => told.push(chooser.read()));
  return { store, chooser, said, told };
}

const QUIET = { choosing: false, refusal: null, name: null };

/** A refusal's words, or none. */
const messageOf = (result: Awaited<ReturnType<ReturnType<typeof createPictureChooser>['chooseFile']>>): string =>
  result.kind === 'refused' ? result.refusal.message : '';

describe('Choose image: a picture chosen becomes the background (CORE-20)', () => {
  it('is put first in the project’s pictures as one step, said once, and the state is at rest after', async () => {
    const { store, chooser, said } = setUp();
    const bytes = png(40, 30);
    expect(await chooser.chooseFile(fileOf('map.png', bytes).file)).toEqual({ kind: 'chosen' });
    const [image] = store.getState().project.images;
    expect(image?.type).toBe('image/png');
    expect([...(image?.bytes ?? [])]).toEqual([...bytes]);
    expect(store.getState().undo).toBe('Choose image');
    expect(said).toEqual(['Image chosen']);
    expect(chooser.read()).toEqual(QUIET);
  });

  it('holds the file’s name while it is read and decoded, and is at rest once it lands', async () => {
    const hand = byHand();
    const { chooser, told } = setUp(project().project, hand.decode);
    const choosing = chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    expect(chooser.read()).toEqual({ choosing: true, refusal: null, name: 'map.png' });
    await hand.asked(1);
    hand.settle(0);
    expect(await choosing).toEqual({ kind: 'chosen' });
    expect(told).toEqual([{ choosing: true, refusal: null, name: 'map.png' }, QUIET]);
  });
});

describe('Choose image: only the latest ask may change the project', () => {
  it('a later choice supersedes one still being decoded, whichever settles first', async () => {
    for (const order of [[0, 1], [1, 0]] as const) {
      const hand = byHand();
      const { store, chooser, said } = setUp(project().project, hand.decode);
      const first = chooser.chooseFile(fileOf('first.png', png(10, 10)).file);
      await hand.asked(1);
      const second = chooser.chooseFile(fileOf('second.png', png(20, 20)).file);
      await hand.asked(2);
      for (const n of order) hand.settle(n);
      expect(await first).toEqual({ kind: 'superseded' });
      expect(await second).toEqual({ kind: 'chosen' });
      const sizes = store.getState().project.images.map((image) => sizeOf(image.bytes, image.type));
      expect(sizes).toEqual([{ width: 20, height: 20 }]);
      expect(said).toEqual(['Image chosen']);
    }
  });

  it('a project opened meanwhile supersedes it: the opened project stands, nothing said, at rest', async () => {
    const hand = byHand();
    const { store, chooser, said } = setUp(project().project, hand.decode);
    const choosing = chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    await hand.asked(1);
    const opened = project().project;
    store.open(opened);
    expect(chooser.read()).toEqual(QUIET);
    const held = store.getState();
    hand.settle(0);
    expect(await choosing).toEqual({ kind: 'superseded' });
    expect(store.getState()).toBe(held);
    expect(said).toEqual([]);
  });

  it('admits again when what the project keeps changed meanwhile, keeping a picture a head came to name', async () => {
    const hand = byHand();
    const old = { id: 'old', type: 'image/png' as const, bytes: png(8, 8) };
    const { project: start, route } = project([old]);
    const { store, chooser } = setUp(start, hand.decode);
    const choosing = chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    await hand.asked(1);
    store.dispatch(setRouteSetting(route, 'lead', 'headPicture', 'old'));
    hand.settle(0);
    // Admitted again with the picture it now keeps: each decoded in turn, as admitImages does.
    await hand.asked(2);
    hand.settle(1);
    await hand.asked(3);
    hand.settle(2);
    expect(await choosing).toEqual({ kind: 'chosen' });
    expect(store.getState().project.images.map((image) => image.id)).toEqual(['new-1', 'old']);
  });
});

describe('Choose image: a refusal changes nothing and is held, in io’s words, with the file’s name', () => {
  it('never reads a file too large for a picture', async () => {
    const { store, chooser, said } = setUp();
    const before = store.getState();
    const big = fileOf('huge.png', png(4, 4), IMAGE_LIMITS.bytes + 1);
    const message = IO_WORDS.chosenTooLarge('an image holds at most 16 MB');
    expect(await chooser.chooseFile(big.file)).toEqual({ kind: 'refused', refusal: { message } });
    expect(big.reads()).toBe(0);
    expect(store.getState()).toBe(before);
    expect(chooser.read()).toEqual({ choosing: false, refusal: { message }, name: 'huge.png' });
    expect(said).toEqual([]);
  });

  it('refuses a file that cannot be read, and one that is not a PNG, JPEG or WebP image', async () => {
    const { store, chooser } = setUp();
    const before = store.getState();
    const gone = { name: 'gone.png', size: 4, arrayBuffer: () => Promise.reject(new Error('moved')) };
    const unreadable = { kind: 'refused', refusal: { message: IO_WORDS.chosenUnreadable } };
    expect(await chooser.chooseFile(gone)).toEqual(unreadable);
    const text = fileOf('notes.png', new TextEncoder().encode('not a picture'));
    const notAnImage = { kind: 'refused', refusal: { message: IO_WORDS.chosenNotAnImage } };
    expect(await chooser.chooseFile(text.file)).toEqual(notAnImage);
    expect(store.getState()).toBe(before);
  });

  it('refuses what admitImages refuses, its problems said of the image', async () => {
    const { store, chooser } = setUp(project().project, () => Promise.resolve(null));
    const before = store.getState();
    const message = IO_WORDS.chosenInvalid([
      { path: 'the image', rule: 'type', expected: 'a PNG image that can be shown', received: 'a damaged image' },
    ]);
    const broken = await chooser.chooseFile(fileOf('broken.png', png(4, 4)).file);
    expect(broken).toEqual({ kind: 'refused', refusal: { message } });
    const wide = await chooser.chooseFile(fileOf('wide.png', png(IMAGE_LIMITS.dimension + 1, 4)).file);
    expect(wide.kind).toBe('refused');
    expect(messageOf(wide)).toContain('(the image: expected an image from 1 to 8,192 pixels wide and high');
    expect(store.getState()).toBe(before);
  });

  it('refuses a picture that would take the project past its totals, with the pictures it keeps', async () => {
    const kept = [
      { id: 'old', type: 'image/png' as const, bytes: png(4000, 4000) },
      { id: 'other', type: 'image/png' as const, bytes: png(4000, 4000) },
    ];
    const { project: start, route } = project(kept);
    const { store, chooser } = setUp(start);
    store.dispatch(setRouteSetting(route, 'lead', 'headPicture', 'old'));
    const before = store.getState();
    const result = await chooser.chooseFile(fileOf('big.png', png(5000, 4000)).file);
    expect(result.kind).toBe('refused');
    const totals = '(all the project’s images: expected 48,000,000 pixels at most in all images';
    expect(messageOf(result)).toContain(totals);
    expect(store.getState()).toBe(before);
  });

  // Codex round 1, finding 1: a saveable project must stay so. Each case is measured first by Save's own measure.
  it('refuses a 129th picture: a project of 128 whose background a head names stays saveable', async () => {
    const images = Array.from({ length: IMAGE_LIMITS.count }, (_, at) => ({
      id: `p${String(at + 1)}`, type: 'image/png' as const, bytes: png(1, 1),
    }));
    const { project: start, route } = project(images);
    const { store, chooser, said } = setUp(start);
    store.dispatch(setRouteSetting(route, 'lead', 'headPicture', 'p1'));
    expect(writtenFile(store.getState().project).ok).toBe(true);
    const before = store.getState();
    const saidBefore = [...said];
    const message = IO_WORDS.chosenUnsaveable([{
      path: 'all the project’s images', rule: 'count', expected: 'a list of at most 128', received: 'a list of 129',
    }]);
    const result = await chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    expect(result).toEqual({ kind: 'refused', refusal: { message } });
    expect(store.getState()).toBe(before);
    expect(said).toEqual(saidBefore);
    expect(chooser.read()).toEqual({ choosing: false, refusal: { message }, name: 'map.png' });
  });

  it('refuses a picture that would take project.json past 15 MB, from eight bytes under it', async () => {
    const most = ARCHIVE_LIMITS.projectJsonBytes;
    const start = project().project;
    const route = start.scene.routes[0];
    if (route === undefined) throw new Error('a route');
    const nextId = counter('fill');
    const stop = (label: string) => ({ ...newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' }), label });
    // A control character is one text byte but six of project.json (save.test.ts): 26 such labels of 100,000 take
    // 15,600,000 bytes, inside Open's limits on texts; two labels of plain letters bring it to eight bytes under.
    const filled = Array.from({ length: 26 }, () => stop('\u0001'.repeat(100_000)));
    const [first, second] = [stop(''), stop('')];
    const withPads = (a: number, b: number): Project => {
      const padded = [{ ...first, label: 'a'.repeat(a) }, { ...second, label: 'a'.repeat(b) }];
      const points = [...route.points, ...filled, ...padded];
      return { scene: { ...start.scene, routes: [{ ...route, points }] }, images: [] };
    };
    const size = (measured: Project): number => {
      const written = writtenFile(measured);
      if (!written.ok) throw new Error('Save refuses it');
      return written.json.byteLength;
    };
    const left = most - 8 - size(withPads(0, 0));
    const full = withPads(Math.min(left, 100_000), Math.max(0, left - 100_000));
    expect(size(full)).toBe(most - 8);
    const { store, chooser, said } = setUp(full);
    const before = store.getState();
    const message = IO_WORDS.chosenUnsaveable('its routes and settings need 16 MB, and a file holds at most 15 MB');
    const result = await chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    expect(result).toEqual({ kind: 'refused', refusal: { message } });
    expect(store.getState()).toBe(before);
    expect(said).toEqual([]);
  }, 30_000);

  it('refuses, changing nothing, when the store will not take the step (an edit under way)', async () => {
    const hand = byHand();
    const { store, chooser } = setUp(project().project, hand.decode);
    const choosing = chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    await hand.asked(1);
    const begun = store.begin('Move point');
    const before = store.getState();
    hand.settle(0);
    expect(await choosing).toEqual({ kind: 'refused', refusal: { message: PICTURE_WORDS.notNow } });
    expect(store.getState()).toBe(before);
    if (begun.ok) begun.gesture.cancel();
  });

  it('clears a refusal on a new choice and on dismiss, telling once; dismiss at rest tells nobody', async () => {
    const { chooser, told } = setUp();
    const text = fileOf('notes.png', new TextEncoder().encode('not a picture'));
    await chooser.chooseFile(text.file);
    told.length = 0;
    chooser.dismiss();
    expect(chooser.read()).toEqual(QUIET);
    expect(told).toEqual([QUIET]);
    chooser.dismiss();
    expect(told).toHaveLength(1);
    await chooser.chooseFile(text.file);
    const choosing = chooser.chooseFile(fileOf('map.png', png(4, 4)).file);
    expect(chooser.read()).toEqual({ choosing: true, refusal: null, name: 'map.png' });
    await choosing;
  });

  it('never rejects, and tells every listener, when one throws', async () => {
    const { chooser, told } = setUp();
    chooser.subscribe(() => {
      throw new Error('a listener’s own fault');
    });
    expect(await chooser.chooseFile(fileOf('map.png', png(4, 4)).file)).toEqual({ kind: 'chosen' });
    expect(told).toHaveLength(2);
  });
});
