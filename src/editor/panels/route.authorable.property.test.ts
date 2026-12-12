// CORE-12, stage 4: what the route panel can author, a project can open (the plan's §15, rule 6; the panels' half for
// a route), in the shape of the scene's (scene.authorable.property.test.ts). Each of the twelve route settings the
// panel will show (the line's colour, width, dash, appearance and trail length; the lead's visibility, timing, speed,
// total time, start, head style and head colour) is set through the `Setting` its control is handed
// (`routeFittedOf(store, routeId)`, one edit, committed, as a control does), to any value its control can give and,
// by name, to each limit of its range; the project is then saved and opened and is the same project. A step past a
// limit is refused in the declaration's own words and leaves nothing behind: no value, no undo step. The values are
// the controls': a slider gives whole positions on its scale (the width in whole pixels, the trail in hundredths), a
// number field any number in figures in range (a whole one where the declaration asks it), a colour any `#rrggbb`
// (a swatch, or one written as a plain hex), a choice or a switch any value the declaration names.
// PROBE-279 (the cold review's point 3): the head colour's control is handed `headColourOrLine`, one setting over
// `headColour` and `headColourFrom` (D296), not the raw field; so that setting is authored too, after the raw field,
// to "Line’s colour" (FOLLOW) or a plain hex, and the project it leaves saves and opens the same. The raw field stays
// authored, since the fitter's `lead.headColour` is kept for every lead field and nothing else authors it.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { decodeHeader } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import { LEAD_SETTINGS, LINE_SETTINGS } from '../../core/config/settings';
import { newScene, type IdSource } from '../../core/model/scene';
import { FOLLOW } from '../kit/choices';
import type { Result, Setting } from '../kit/controls';
import { OKABE_ITO } from '../kit/swatches';
import { createStore, type Store } from '../store/store';
import { routeFittedOf } from './routeSections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}
const ROUTE = 'route-1';
const storeOf = (): Store =>
  createStore({ project: { scene: newScene(counter('route')), images: [] }, nextId: counter('new') });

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

type RouteSettings = Project['scene']['routes'][number]['settings'];
/** What the panel's twelve route controls hold, by module, and what the head colour's control is then given. */
interface Authored {
  readonly line: Pick<RouteSettings['line'], 'colour' | 'thickness' | 'dash' | 'appearance' | 'trailLength'>;
  readonly lead: Pick<
    RouteSettings['lead'],
    'visible' | 'timing' | 'speed' | 'totalTimeMs' | 'startsAtMs' | 'headStyle' | 'headColour'
  >;
  /** The head colour's control's pick, after the raw field: FOLLOW ("Line’s colour") or a plain hex. */
  readonly headColourOrLine: string;
}

/** What the route's lead holds of the head's colour once `values` are authored: the control's pick last. */
const headExpected = (values: Authored) =>
  values.headColourOrLine === FOLLOW
    ? { headColourFrom: 'line', headColour: values.lead.headColour }
    : { headColourFrom: 'own', headColour: values.headColourOrLine };

/**
 * Sets all twelve through the route's settings, each its own step, then the head colour's control; proves each
 * took.
 */
function authorAll(store: Store, values: Authored): void {
  const { line, lead, headColourOrLine } = routeFittedOf(store, ROUTE);
  const set = <V>(name: string, setting: Setting<V>, value: V): void => {
    expect(author(setting, value), `${name} set to ${String(value)}`).toMatchObject({ ok: true });
    expect(setting.read(), name).toBe(value);
  };
  set('colour', line.colour, values.line.colour);
  set('thickness', line.thickness, values.line.thickness);
  set('dash', line.dash, values.line.dash);
  set('appearance', line.appearance, values.line.appearance);
  set('trailLength', line.trailLength, values.line.trailLength);
  set('visible', lead.visible, values.lead.visible);
  set('timing', lead.timing, values.lead.timing);
  set('speed', lead.speed, values.lead.speed);
  set('totalTimeMs', lead.totalTimeMs, values.lead.totalTimeMs);
  set('startsAtMs', lead.startsAtMs, values.lead.startsAtMs);
  set('headStyle', lead.headStyle, values.lead.headStyle);
  set('headColour', lead.headColour, values.lead.headColour);
  set('headColourOrLine', headColourOrLine, values.headColourOrLine);
}

/** The route's settings in the project held. */
function routeIn(project: Project): RouteSettings {
  const route = project.scene.routes.find((each) => each.id === ROUTE);
  if (route === undefined) throw new Error('no route');
  return route.settings;
}

const { thickness, trailLength, dash, appearance } = LINE_SETTINGS;
const { speed, totalTimeMs, startsAtMs, timing, headStyle } = LEAD_SETTINGS;

interface Range {
  readonly min: number;
  readonly max: number;
}
/** A whole number in the range, its two limits drawn often. */
const whole = ({ min, max }: Range) => fc.oneof(fc.constantFrom(min, max), fc.integer({ min, max }));
/** A trail length: a whole number of hundredths, as its slider gives it. */
const hundredths = ({ min, max }: Range) =>
  whole({ min: Math.round(min * 100), max: Math.round(max * 100) }).map((position) => position / 100);
/** Any number a field takes in the range, its two limits drawn often. */
const anyIn = ({ min, max }: Range) => fc.oneof(fc.constantFrom(min, max), fc.double({ min, max, noNaN: true }));
/** A colour as a plain `#rrggbb`, any of the sixteen million, in either case. */
const plainHex = fc
  .tuple(fc.integer({ min: 0, max: 0xffffff }), fc.boolean())
  .map(([n, upper]) => `#${n.toString(16).padStart(6, '0')}`[upper ? 'toUpperCase' : 'toLowerCase']());
/** A colour its swatches give, or one written as a plain hex. */
const colour = fc.oneof(fc.constantFrom(...OKABE_ITO.map((swatch) => swatch.hex)), plainHex);

const authored: fc.Arbitrary<Authored> = fc.record({
  line: fc.record({
    colour,
    thickness: whole(thickness),
    dash: fc.constantFrom(...dash.choices),
    appearance: fc.constantFrom(...appearance.choices),
    trailLength: hundredths(trailLength),
  }),
  lead: fc.record({
    visible: fc.boolean(),
    timing: fc.constantFrom(...timing.choices),
    speed: anyIn(speed),
    totalTimeMs: whole(totalTimeMs),
    startsAtMs: whole(startsAtMs),
    headStyle: fc.constantFrom(...headStyle.choices),
    headColour: plainHex,
  }),
  headColourOrLine: fc.oneof(fc.constant(FOLLOW), plainHex),
});

/** Every setting at one end of its range; those that have no range at their first or last word, or two colours. */
const atLimits = (end: 'min' | 'max'): Authored => {
  const first = end === 'min';
  const pick = <C,>(choices: readonly C[]): C => {
    const found = first ? choices[0] : choices.at(-1);
    if (found === undefined) throw new Error('no choices');
    return found;
  };
  return {
    line: {
      colour: first ? '#000000' : '#ffffff',
      thickness: thickness[end],
      dash: pick(dash.choices),
      appearance: pick(appearance.choices),
      trailLength: trailLength[end],
    },
    lead: {
      visible: !first,
      timing: pick(timing.choices),
      speed: speed[end],
      totalTimeMs: totalTimeMs[end],
      startsAtMs: startsAtMs[end],
      headStyle: pick(headStyle.choices),
      headColour: first ? '#FFFFFF' : '#000000',
    },
    headColourOrLine: first ? FOLLOW : '#0072B2',
  };
};

/** The words a refusal of `field` gives: the declaration's own, as the shell words a model's problem. */
const wordsOf = (field: Range & { readonly integer?: boolean; readonly unit: string }) =>
  `Enter ${field.integer === true ? 'a whole number' : 'a number'} from ${String(field.min)} ` +
  `to ${String(field.max)} ${field.unit}.`;

describe('what the route panel can author, a project can open', () => {
  it.each(['min', 'max'] as const)(
    'with every setting at its %s, the project saves and opens the same',
    async (end) => {
      const store = storeOf();
      authorAll(store, atLimits(end));
      const { project } = store.getState();
      const limits = atLimits(end);
      expect(routeIn(project)).toMatchObject({ line: limits.line, lead: { ...limits.lead, ...headExpected(limits) } });
      expect(await savedAndOpened(project)).toEqual(project);
    },
  );

  it('with the twelve settings at any values their controls give, the project saves and opens the same', async () => {
    await fc.assert(
      fc.asyncProperty(authored, async (values) => {
        const store = storeOf();
        authorAll(store, values);
        const { project } = store.getState();
        expect(routeIn(project)).toMatchObject({
          line: values.line,
          lead: { ...values.lead, ...headExpected(values) },
        });
        expect(await savedAndOpened(project)).toEqual(project);
      }),
      { numRuns: 100 },
    );
  });

  it(
    'a step past either limit of a range is refused in the declaration’s words, and leaves no value and no undo step',
    () => {
      const store = storeOf();
      const { line, lead } = routeFittedOf(store, ROUTE);
      const before = store.getState().project;
      const ranged = [
        ['thickness', line.thickness, thickness, 1],
        ['trailLength', line.trailLength, trailLength, 0.01],
        ['speed', lead.speed, speed, 0.001],
        ['totalTimeMs', lead.totalTimeMs, totalTimeMs, 1],
        ['startsAtMs', lead.startsAtMs, startsAtMs, 1],
      ] as const;
      expect(ranged.length + 7).toBe(12);
      for (const [name, setting, field, step] of ranged) {
        for (const past of [field.min - step, field.max + step]) {
          const result = author<number>(setting, past);
          expect(result.ok, `${name} at ${String(past)}`).toBe(false);
          if (!result.ok) expect(result.why, name).toBe(wordsOf(field));
          expect(store.getState().project, name).toBe(before);
        }
      }
      expect(store.undo().ok).toBe(false);
    },
  );
});
