// CORE-12, stage 3: what the scene panel can author, a project can open (the plan's §15, rule 6; the panels' half for
// the scene). Each of the panel's eleven settings is set through the `Setting` its control is handed
// (`fittedOf(store)`, one edit, committed, as a control does), to any value its control can give and, by name, to each
// limit of its range; the project is then saved and opened and is the same project. A step past a limit is refused in
// the declaration's own words and leaves nothing behind: no value, no undo step. The values are the controls': a slider
// gives whole positions (the holds in tenths of a second, so whole hundreds of milliseconds), a field any whole number
// in range.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { decodeHeader } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import { BACKGROUND_SETTINGS, CLOCK_SETTINGS, EXPORT_SETTINGS } from '../../core/config/settings';
import { newScene, type IdSource } from '../../core/model/scene';
import type { Result, Setting } from '../kit/controls';
import { createStore, type Store } from '../store/store';
import { fittedOf } from './sections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}
const storeOf = (): Store => createStore({ project: { scene: newScene(counter('seed')), images: [] }, nextId: counter('new') });

/** One edit of `setting` to `value`, committed, as a control makes it; a refused value is given up. */
function author<V>(setting: Setting<V>, value: V): Result {
  const begun = setting.begin();
  if (!begun.ok) return begun;
  const set = begun.edit.set(value);
  if (!set.ok) {
    begun.edit.cancel();
    return set;
  }
  return begun.edit.commit();
}

async function savedAndOpened(project: Project): Promise<Project> {
  const saved = await saveProject(project, decodeHeader);
  if (!saved.ok) throw new Error(`not saved: ${JSON.stringify(saved.refusal)}`);
  const opened = await openProject(saved.bytes, decodeHeader);
  if (!opened.ok) throw new Error(`not opened: ${JSON.stringify(opened.refusal)}`);
  return opened.project;
}

type Scene = Project['scene']['settings'];
/** What the panel's eleven fields hold, by module; Video size is two of them as one choice (settings.test.ts). */
type Authored = { readonly [M in 'background' | 'clock' | 'export']: Scene[M] };

/** Sets all eleven through the panel's settings, each its own step, and proves each took. */
function authorAll(store: Store, values: Authored): void {
  const fitted = fittedOf(store);
  const set = <V>(name: string, setting: Setting<V>, value: V): void => {
    expect(author(setting, value), `${name} set to ${String(value)}`).toMatchObject({ ok: true });
    expect(setting.read(), name).toBe(value);
  };
  set('showImage', fitted.background.showImage, values.background.showImage);
  set('tint', fitted.background.tint, values.background.tint);
  set('zoom', fitted.background.zoom, values.background.zoom);
  set('length', fitted.clock.length, values.clock.length);
  set('fixedLengthMs', fitted.clock.fixedLengthMs, values.clock.fixedLengthMs);
  set('holdAtStartMs', fitted.clock.holdAtStartMs, values.clock.holdAtStartMs);
  set('holdAtEndMs', fitted.clock.holdAtEndMs, values.clock.holdAtEndMs);
  set('width', fitted.export.width, values.export.width);
  set('height', fitted.export.height, values.export.height);
  set('frameRate', fitted.export.frameRate, values.export.frameRate);
  set('textLabels', fitted.export.textLabels, values.export.textLabels);
}

const { tint, zoom } = BACKGROUND_SETTINGS;
const { length, fixedLengthMs, holdAtStartMs, holdAtEndMs } = CLOCK_SETTINGS;
const { width, height, frameRate } = EXPORT_SETTINGS;

interface Range {
  readonly min: number;
  readonly max: number;
}
/** A whole number in the range, its two limits drawn often. */
const whole = ({ min, max }: Range) => fc.oneof(fc.constantFrom(min, max), fc.integer({ min, max }));
/** A hold: a whole number of tenths of a second, as its slider gives it. */
const tenths = ({ min, max }: Range) => whole({ min: min / 100, max: max / 100 }).map((position) => position * 100);

const authored: fc.Arbitrary<Authored> = fc.record({
  background: fc.record({ showImage: fc.boolean(), tint: whole(tint), zoom: whole(zoom) }),
  clock: fc.record({
    length: fc.constantFrom(...length.choices),
    fixedLengthMs: whole(fixedLengthMs),
    holdAtStartMs: tenths(holdAtStartMs),
    holdAtEndMs: tenths(holdAtEndMs),
  }),
  export: fc.record({
    width: whole(width), height: whole(height), frameRate: whole(frameRate), textLabels: fc.boolean(),
  }),
});

/** Every setting at one end of its range; the three that have no range each way round. */
const atLimits = (end: 'min' | 'max'): Authored => ({
  background: { showImage: end === 'max', tint: tint[end], zoom: zoom[end] },
  clock: {
    length: end === 'min' ? 'from content' : 'fixed',
    fixedLengthMs: fixedLengthMs[end],
    holdAtStartMs: holdAtStartMs[end],
    holdAtEndMs: holdAtEndMs[end],
  },
  export: { width: width[end], height: height[end], frameRate: frameRate[end], textLabels: end === 'max' },
});

describe('what the scene panel can author, a project can open', () => {
  it.each(['min', 'max'] as const)('with every setting at its %s, the project saves and opens the same', async (end) => {
    const store = storeOf();
    authorAll(store, atLimits(end));
    const { project } = store.getState();
    expect(project.scene.settings).toMatchObject(atLimits(end));
    expect(await savedAndOpened(project)).toEqual(project);
  });

  it('with the eleven settings at any values their controls give, the project saves and opens the same', async () => {
    await fc.assert(
      fc.asyncProperty(authored, async (values) => {
        const store = storeOf();
        authorAll(store, values);
        const { project } = store.getState();
        expect(project.scene.settings).toMatchObject(values);
        expect(await savedAndOpened(project)).toEqual(project);
      }),
      { numRuns: 100 },
    );
  });

  it('a step past either limit of a range is refused in words, and leaves no value and no undo step', () => {
    const store = storeOf();
    const fitted = fittedOf(store);
    const before = store.getState().project;
    const ranged: readonly (readonly [string, Setting, Range, number])[] = [
      ['tint', fitted.background.tint, tint, 1],
      ['zoom', fitted.background.zoom, zoom, 1],
      ['fixedLengthMs', fitted.clock.fixedLengthMs, fixedLengthMs, 1],
      ['holdAtStartMs', fitted.clock.holdAtStartMs, holdAtStartMs, 100],
      ['holdAtEndMs', fitted.clock.holdAtEndMs, holdAtEndMs, 100],
      ['width', fitted.export.width, width, 1],
      ['height', fitted.export.height, height, 1],
      ['frameRate', fitted.export.frameRate, frameRate, 1],
    ];
    expect(ranged.length + 3).toBe(11);
    for (const [name, setting, range, step] of ranged) {
      for (const past of [range.min - step, range.max + step]) {
        const result = author(setting, past);
        expect(result.ok, `${name} at ${String(past)}`).toBe(false);
        if (!result.ok) expect(result.why, name).toMatch(/^Enter .+\.$/);
        expect(store.getState().project, name).toBe(before);
      }
    }
    expect(store.undo().ok).toBe(false);
  });
});
