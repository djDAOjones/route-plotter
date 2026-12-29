// CORE-07.A38, settled whole (the landing's Codex round 3): which text Save and both exports enter when one stop's
// label is open for renaming in two places, the outline and the points list. Three rounds each found one more case,
// since no rule looked at the two together; here every combination is walked, on the real store, the kit's own
// `enterDraft`, which Save and both exports ask and go on only at true, and each rename held as its view holds it
// (Rename.tsx). saveDraft.test.ts, exportDraft.test.ts and htmlExporterDraft.test.ts show that each of the three asks
// it.
import fc from 'fast-check';
import { describe, expect, it, onTestFinished } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { newScene } from '../../core/model/scene';
import { addPoint } from '../canvas/commands';
import { enterDraft, holdRefused, settleDrafts, type OpenDraft } from '../kit/draft';
import { renameStop } from '../lists/commands';
import { enterRename, openRename, retypeRename, type OpenRename } from '../lists/listLogic';
import { holdRename } from '../lists/renameHold';
import { addRoute } from '../store/command';
import { createStore } from '../store/store';

const TOO_LONG = 'x'.repeat(LIMITS.textLength + 1);

/** A project of one route with one stop, "Gate", and their ids. */
const START = (() => {
  let ids = 0;
  const nextId = () => `start-${String((ids += 1))}`;
  const store = createStore({ project: { scene: newScene(nextId), images: [] }, nextId });
  store.dispatch(addRoute());
  const route = store.getState().project.scene.routes[0]?.id ?? '';
  store.dispatch(addPoint(route, { x: 0.5, y: 0.5, kind: 'stop' }));
  const point = store.getState().project.scene.routes[0]?.points[0]?.id ?? '';
  store.dispatch(renameStop(route, point, 'Gate'));
  return { project: store.getState().project, route, point };
})();

/** One stop, "Gate", and where focus is; `opened` opens a rename on it, held and drawn as its view does. */
function page() {
  let ids = 0;
  const nextId = () => `id-${String((ids += 1))}`;
  const store = createStore({ project: START.project, nextId });
  const { route, point } = START;
  const stop = () => store.getState().project.scene.routes[0]?.points[0];
  const label = () => stop()?.label ?? '';
  const relabel = (to: string) => store.dispatch(renameStop(route, point, to));
  const focused = { now: 'elsewhere' };
  const after: (() => void)[] = [];
  /** Lets every rename go; called at the test's end, or before it. */
  const done = () => { for (const each of after.splice(0)) each(); };
  onTestFinished(done);
  const opened = (name: string) => {
    let rename: OpenRename | null = openRename({ opening: 0, route, point }, label());
    let held = '';
    let letGo = () => undefined as void;
    const input = () => ({ focus: () => { focused.now = name; }, matches: () => focused.now === name });
    const change = (to: (now: OpenRename) => OpenRename) => { if (rename !== null) show(to(rename)); };
    const show = (next: OpenRename | null) => {
      rename = next;
      const now = next === null ? '' : `${String(next.typedAt > 0 || next.refused)} ${String(next.refused)}`;
      if (now === held) return;
      held = now;
      letGo();
      letGo = next === null ? () => undefined : holdRename(store, { read: () => rename, change, enter, input });
    };
    const enter = () => {
      if (rename === null) return true;
      const entered = enterRename(store, rename);
      show(entered.ok ? null : entered.rename);
      return entered.ok;
    };
    after.push(() => { letGo(); });
    show(rename);
    const type = (draft: string) => {
      if (rename !== null) show(retypeRename(store.getState().project, rename, draft));
    };
    return { type, enter, open: () => rename?.draft ?? null };
  };
  return { store, label, relabel, focused, opened, done };
}

/** What a rename comes to the save as: nothing in it to enter, a text to enter, or a text its stop's label refuses. */
type Comes = 'nothing' | 'text' | 'refused';
/** One way: its name, what it comes to, what is typed first (and entered, if too long) and what is typed last. */
interface Way {
  readonly way: string;
  readonly comes: Comes;
  readonly first: string | null;
  readonly last: string | null;
}
/** Each way a rename can come to it: first what is done in it before the other is typed in, then its last typing. */
const WAYS: readonly Way[] = [
  { way: 'not typed in', comes: 'nothing', first: null, last: null },
  { way: 'typed back', comes: 'nothing', first: 'Dock', last: 'Gate' },
  { way: 'refused, typed back', comes: 'nothing', first: TOO_LONG, last: 'Gate' },
  { way: 'typed', comes: 'text', first: null, last: 'own' },
  { way: 'refused, corrected', comes: 'text', first: TOO_LONG, last: 'own' },
  { way: 'typed, the same text as the other', comes: 'text', first: null, last: 'Same' },
  { way: 'too long, not yet refused', comes: 'refused', first: null, last: `${TOO_LONG}y` },
  { way: 'too long and refused', comes: 'refused', first: TOO_LONG, last: TOO_LONG },
];

const ROWS = WAYS.flatMap((outline) => WAYS.flatMap((list) => (['outline', 'list'] as const).map((later) => [
  `the outline's ${outline.way}, the list's ${list.way}, the ${later}'s last`,
  { outline, list, later },
] as const)));

describe('one stop, two renames open: what a save or an export enters (CORE-07.A38)', () => {
  it.each(ROWS)('%s', (_title, { outline, list, later }) => {
    const { label, focused, opened } = page();
    const ways = { outline, list };
    const fields = { outline: opened('outline'), list: opened('list') };
    const names = later === 'list' ? (['outline', 'list'] as const) : (['list', 'outline'] as const);
    for (const name of names) {
      const { first } = ways[name];
      if (first === null) continue;
      fields[name].type(first);
      if (first === TOO_LONG) expect(fields[name].enter()).toBe(false);
    }
    const texts = { outline: '', list: '' };
    for (const name of names) {
      const { last } = ways[name];
      texts[name] = last === 'own' ? `Own ${name}` : (last ?? 'Gate');
      if (last !== null && last !== fields[name].open()) fields[name].type(texts[name]);
    }
    const [earlier, latest] = names;
    const comes = (name: 'outline' | 'list') => ways[name].comes;
    const stops = comes('outline') === 'refused' || comes('list') === 'refused';

    // Saved twice, nothing typed between: what the first came to stands at the second.
    for (const save of ['first', 'second']) {
      expect(enterDraft(), save).toBe(!stops);
      if (stops) {
        // Nothing of either is entered or closed, and focus is in one that is refused.
        expect(label(), save).toBe('Gate');
        expect([fields.outline.open(), fields.list.open()], save).toEqual([texts.outline, texts.list]);
        expect(names.filter((name) => comes(name) === 'refused'), save).toContain(focused.now);
        continue;
      }
      const stands = comes(latest) === 'text' ? texts[latest] : comes(earlier) === 'text' ? texts[earlier] : 'Gate';
      expect(label(), save).toBe(stands);
      for (const name of names) expect(fields[name].open(), save).toBe(comes(name) === 'text' ? null : 'Gate');
      expect(focused.now, save).toBe('elsewhere');
    }
  });

  it('stopped by one refused, the other’s text kept; the refused typed back, the other’s is entered', () => {
    const { store, label, opened } = page();
    const [outline, list] = [opened('outline'), opened('list')];
    outline.type(TOO_LONG);
    list.type('Pier');
    expect(enterDraft()).toBe(false);
    expect([label(), list.open()]).toEqual(['Gate', 'Pier']);
    outline.type('Gate');
    expect(enterDraft()).toBe(true);
    expect(enterDraft()).toBe(true);
    expect([label(), outline.open(), list.open()]).toEqual(['Pier', 'Gate', null]);
    store.undo();
    expect(label()).toBe('Gate');
  });

  it('the earlier of two texts is entered too, so one Undo brings it back', () => {
    const { store, label, opened } = page();
    opened('outline').type('Quay');
    opened('list').type('Pier');
    expect(enterDraft()).toBe(true);
    expect(label()).toBe('Pier');
    store.undo();
    expect(label()).toBe('Quay');
  });

  it('a text that has come to be the label is left open, never put back over the other’s by the next save', () => {
    const { label, relabel, opened } = page();
    const [outline, list] = [opened('outline'), opened('list')];
    list.type('Pier');
    outline.type('Dock');
    relabel('Dock');
    for (const save of ['first', 'second']) {
      expect(enterDraft(), save).toBe(true);
      expect([label(), outline.open(), list.open()], save).toEqual(['Pier', 'Dock', null]);
    }
  });
});

describe('the rule itself, `settleDrafts`', () => {
  const draft = (text: string, typedAt: number, more: Partial<OpenDraft> = {}): OpenDraft => (
    { text, typedAt, refused: () => false, focused: false, ...more });
  const [quay, pier, same] = [draft('Quay', 3), draft('Pier', 1), draft('Quay', 2)];
  const [opened, back] = [draft('Old', 0), draft('Gate', 9)];

  it('enters the texts in the order typed, the last to stand; what holds no new text stays open', () => {
    expect(settleDrafts('Gate', [quay, opened, pier, back, same])).toEqual(
      { text: 'Quay', closes: [pier, same, quay], stays: [opened, back], refuses: [], focus: null });
  });

  it('enters nothing when nothing new is typed, or none is open', () => {
    expect(settleDrafts('Gate', [opened, back])).toEqual(
      { text: null, closes: [], stays: [opened, back], refuses: [], focus: null });
    expect(settleDrafts('Gate', [])).toEqual({ text: null, closes: [], stays: [], refuses: [], focus: null });
  });

  it('while one is refused all stay open; focus goes to the first refused, or stays in one that has it', () => {
    const [first, second] = [draft('Long', 5, { refused: () => true }), draft('Longer', 4, { refused: () => true })];
    expect(settleDrafts('Gate', [pier, first, second])).toEqual(
      { text: null, closes: [], stays: [pier, first, second], refuses: [first, second], focus: first });
    const here = { ...second, focused: true };
    expect(settleDrafts('Gate', [first, here]).focus).toBe(here);
    expect(settleDrafts('Gate', [first, { ...pier, focused: true }]).focus).toBe(first);
  });

  it('a draft marked refused whose text is the value’s own, or never typed, stops nothing', () => {
    const drafts = [draft('Gate', 5, { refused: () => true }), { ...opened, refused: () => true }, pier];
    expect(settleDrafts('Gate', drafts)).toMatchObject({ text: 'Pier', closes: [pier], refuses: [], focus: null });
  });
});

/** One step of a sequence: a text typed in a rename (opened first if it is not), Enter in it, or one of the page's. */
type Act = 'Enter' | 'Save' | 'Undo' | 'Redo' | { readonly types: string };
interface Step {
  readonly name: string;
  readonly act: Act;
  readonly field: 'outline' | 'list';
}
const FIELDS = ['outline', 'list'] as const;
const STEPS: readonly Step[] = [
  ...FIELDS.flatMap((field) => [
    ...['Own', 'Dock', 'Gate'].map((text) => ({ name: `${text} in the ${field}`, act: { types: text }, field })),
    { name: `too long in the ${field}`, act: { types: TOO_LONG }, field },
    { name: `Enter in the ${field}`, act: 'Enter' as const, field },
  ]),
  ...(['Save', 'Undo', 'Redo'] as const).map((act) => ({ name: act, act, field: 'outline' as const })),
];

/**
 * What A38 says each step comes to, told from the whole of what has happened and no flag: the labels the stop has had,
 * for Undo and Redo, and for each open rename its text and every label the stop has read since it was last typed in.
 */
function expected() {
  const labels = ['Gate'];
  let now = 0;
  let typings = 0;
  type Open = { text: string; typed: number; since: string[] };
  const open: Record<'outline' | 'list', Open | null> = { outline: null, list: null };
  const label = () => labels[now] ?? '';
  const seen = () => { for (const name of FIELDS) open[name]?.since.push(label()); };
  const enter = (text: string) => {
    if (text === label()) return;
    labels.splice(now + 1, labels.length, text);
    now += 1;
    seen();
  };
  /** Whether the rename holds a text of the person's own: typed, and never the stop's label since. */
  const holds = (rename: Open | null): rename is Open => (
    rename !== null && rename.typed > 0 && !rename.since.includes(rename.text));
  const step = ({ act, field }: Step): boolean => {
    if (typeof act === 'object') {
      typings += 1;
      open[field] = { text: act.types, typed: typings, since: [label()] };
    } else if (act === 'Enter') {
      const rename = open[field];
      if (rename === null || rename.text === TOO_LONG) return true;
      open[field] = null;
      enter(rename.text);
    } else if (act === 'Save') {
      const held = FIELDS.map((name) => ({ name, rename: open[name] })).filter(({ rename }) => holds(rename));
      if (held.some(({ rename }) => rename?.text === TOO_LONG)) return false;
      for (const { name, rename } of held.sort((one, other) => (one.rename?.typed ?? 0) - (other.rename?.typed ?? 0))) {
        open[name] = null;
        enter(rename?.text ?? '');
      }
    } else {
      const to = now + (act === 'Undo' ? -1 : 1);
      if (labels[to] === undefined) return true;
      now = to;
      seen();
    }
    return true;
  };
  return { step, read: () => [label(), open.outline?.text ?? null, open.list?.text ?? null] };
}

/** Plays `steps` on the page and by the rule; what differs first, or null when nothing does. */
function plays(steps: readonly Step[]): string | null {
  const { store, label, opened, done } = page();
  const fields: Partial<Record<'outline' | 'list', ReturnType<typeof opened>>> = {};
  const rule = expected();
  const short = (value: readonly unknown[]) => JSON.stringify(value).replaceAll(TOO_LONG, 'too long');
  try {
    for (const [at, step] of steps.entries()) {
      const { act, field } = step;
      let goes = true;
      if (typeof act === 'object') {
        if ((fields[field]?.open() ?? null) === null) fields[field] = opened(field);
        fields[field]?.type(act.types);
      } else if (act === 'Enter') fields[field]?.enter();
      else if (act === 'Save') goes = enterDraft();
      else if (act === 'Undo') store.undo();
      else store.redo();
      const wants = short([rule.step(step), ...rule.read()]);
      const has = short([goes, label(), fields.outline?.open() ?? null, fields.list?.open() ?? null]);
      if (has !== wants) return `${steps.slice(0, at + 1).map(({ name }) => name).join(', ')}: ${has}, not ${wants}`;
    }
    return null;
  } finally {
    done();
  }
}

describe('sequences: every order of typing, Enter, Save, Undo and Redo comes to what the rule says', () => {
  const steps = (...names: string[]) => names.map((name) => {
    const step = STEPS.find((each) => each.name === name);
    if (step === undefined) throw new Error(`no step "${name}"`);
    return step;
  });
  it.each([
    ['round 1: typed, never entered', ['Own in the list', 'Save']],
    ['round 2: the first typed in again', ['Own in the outline', 'Own in the list', 'Dock in the outline', 'Save']],
    ['round 2: typed back, saved twice', [
      'Own in the outline', 'Dock in the list', 'Gate in the outline', 'Save', 'Save']],
    ['round 3: refused, typed back', [
      'too long in the outline', 'Enter in the outline', 'Own in the list', 'Gate in the outline', 'Save', 'Save']],
    ['round 4: the same text in both, one entered, undone', [
      'Dock in the outline', 'Dock in the list', 'Enter in the list', 'Save', 'Undo', 'Save']],
    ['round 4, with Redo', [
      'Dock in the outline', 'Dock in the list', 'Enter in the list', 'Undo', 'Save', 'Redo', 'Save', 'Undo', 'Save']],
  ])('%s', (_title, names) => {
    expect(plays(steps(...names))).toBeNull();
  });

  // The two renames are alike, so only the sequences whose first rename is the outline's are played.
  it('every sequence of up to four steps, and a save after it', () => {
    const wrong: string[] = [];
    let played = 0;
    const save = steps('Save');
    const walk = (before: readonly Step[]) => {
      for (const step of STEPS) {
        if (step.field === 'list' && !before.some(({ act }) => typeof act === 'object' || act === 'Enter')) continue;
        const now = [...before, step];
        if (now.length < 4) walk(now);
        else {
          played += 1;
          const why = plays([...now, ...save]);
          if (why !== null) wrong.push(why);
        }
      }
    };
    walk([]);
    expect(played).toBeGreaterThan(10_000);
    expect([...new Set(wrong)]).toEqual([]);
  }, 60_000);

  it('longer ones, up to fourteen steps, taken by chance from a fixed seed', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...STEPS), { minLength: 5, maxLength: 14 }), (taken) => {
        expect(plays([...taken, ...steps('Save', 'Save')])).toBeNull();
      }),
      { numRuns: 5_000, seed: 20261225 },
    );
  }, 60_000);
});

// Codex's round 4, its limit: a refusal worked out before another stop's rename was entered still stopped the save.
describe('two stops’ renames near what a project may hold', () => {
  it.each([['the one that makes room typed first', 1, 2], ['the refused one typed first', 2, 1]])(
    '%s: both are entered by one save', (_title, shrinks, grows) => {
      let room = false;
      const entered: string[] = [];
      const focused: string[] = [];
      const holds = (of: string, typedAt: number, refused: () => boolean) => {
        onTestFinished(holdRefused({
          enter: () => {
            if (refused()) return false;
            entered.push(of);
            room = true;
            return true;
          },
          input: () => ({ focus: () => { focused.push(of); }, matches: () => false }),
          draft: () => (entered.includes(of) ? null : { of, value: 'Gate', text: 'Pier', typedAt, refused }),
        }));
      };
      holds('grows', grows, () => !room);
      holds('shrinks', shrinks, () => false);
      expect(enterDraft()).toBe(true);
      expect(entered).toEqual(['shrinks', 'grows']);
      expect(focused).toEqual([]);
    });
});
