// CORE-12, stage 3: a dragged slider rebuilds the scene's timing at most once a frame (DEF-42.1, D277's first debt),
// proved with the panel's own setting. The kit's slider logic stands over Hold at end as the panel hands it
// (`fittedOf(store).clock.holdAtEndMs`), on a real store, with the player's transport and the shell's length reader put
// together as the session puts them and one frame source run by hand (as src/editor/shell/timelineLogic.test.ts does
// for the reader's half). Nothing waits: builds are counted by a scene module that counts each time its end is asked.
import { describe, expect, it } from 'vitest';
import { newScene, type IdSource } from '../../core/model/scene';
import { CATALOGUE, type Catalogue, type SceneFeature } from '../../features/catalogue';
import { createTransport, type FrameSource } from '../../player/transport/transport';
import { createSlider } from '../kit/controls';
import { createLengthReader } from '../shell/timelineLogic';
import { createStore } from '../store/store';
import { fittedOf } from './sections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A frame source run by hand: `run` calls the frames booked now. */
function handMade() {
  let next = 0;
  const booked = new Map<number, (timeMs: number) => void>();
  const source: FrameSource<number> = {
    request: (callback) => {
      next += 1;
      booked.set(next, callback);
      return next;
    },
    cancel: (handle) => {
      booked.delete(handle);
    },
  };
  return {
    source,
    booked: () => booked.size,
    run(timeMs: number) {
      const due = [...booked.values()];
      booked.clear();
      for (const callback of due) callback(timeMs);
    },
  };
}

/** An empty scene (as long as Hold at end, 2,000 ms), its length read through the reader; reads and builds counted. */
function dragged() {
  const store = createStore({ project: { scene: newScene(counter('seed')), images: [] }, nextId: counter('new') });
  const frames = handMade();
  const count = { reads: 0, builds: 0 };
  const feature: SceneFeature<Record<string, never>, unknown> = {
    id: 'count', title: 'count', description: 'count', group: 'core', settings: {}, select: () => ({}),
    evaluate: () => ({ ok: true, value: null }),
    end: () => {
      count.builds += 1;
      return { endsAtMs: 0 };
    },
    refersTo: () => [],
  };
  const catalogue: Catalogue = { route: CATALOGUE.route, scene: [...CATALOGUE.scene, feature] };
  const player = createTransport({
    frames: frames.source,
    holder: store,
    inputs: () => ({ scene: store.getState().project.scene, seed: 1, size: { width: 1920, height: 1080 }, image: null }),
    report: (error) => {
      throw error;
    },
    catalogue,
  });
  const length = createLengthReader({
    store,
    length: () => {
      count.reads += 1;
      return player.length();
    },
    frames: frames.source,
  });
  const setting = fittedOf(store).clock.holdAtEndMs;
  return { store, frames, count, length, setting, slider: createSlider(setting) };
}

describe('a drag of the panel’s Hold at end', () => {
  it('n positions before a frame are each held at once, and the length is read and built once, at the frame', () => {
    const { frames, count, length, setting, slider } = dragged();
    expect(length.held()).toBe(2000);
    expect(count).toEqual({ reads: 1, builds: 1 });
    expect(slider.press().ok).toBe(true);
    for (const ms of [2100, 2200, 2300, 2400, 2500, 2600, 2700, 2800]) {
      expect(slider.report(ms).ok).toBe(true);
      expect(setting.read()).toBe(ms);
    }
    expect(frames.booked()).toBe(1);
    expect(count).toEqual({ reads: 1, builds: 1 });
    expect(length.held()).toBe(2000);
    frames.run(16);
    expect(count).toEqual({ reads: 2, builds: 2 });
    expect(length.held()).toBe(2800);
    expect(frames.booked()).toBe(0);
  });

  it('over three frames builds three times, and its release is one step that Undo takes back with one more', () => {
    const { store, frames, count, length, setting, slider } = dragged();
    length.held();
    slider.press();
    let ms = 2000;
    for (const at of [16, 32, 48]) {
      for (let n = 0; n < 5; n += 1) slider.report((ms += 100));
      frames.run(at);
    }
    expect(count).toEqual({ reads: 4, builds: 4 });
    expect(slider.release().ok).toBe(true);
    frames.run(64);
    expect(count).toEqual({ reads: 4, builds: 4 });
    expect(setting.read()).toBe(3500);
    expect(store.undo().ok).toBe(true);
    expect(setting.read()).toBe(2000);
    expect(store.undo().ok).toBe(false);
    frames.run(80);
    expect(count).toEqual({ reads: 5, builds: 5 });
    expect(length.held()).toBe(2000);
  });
});
