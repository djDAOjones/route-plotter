// CORE-07.A38, settled whole (the landing's Codex round 3): which text Save and both exports enter when one stop's
// label is open for renaming in two places, the outline and the points list. Three rounds each found one more case,
// since no rule looked at the two together; here every combination is walked, on the real store, the kit's own
// `enterDraft`, which Save and both exports ask and go on only at true, and each rename held as its view holds it
// (Rename.tsx). saveDraft.test.ts, exportDraft.test.ts and htmlExporterDraft.test.ts show that each of the three asks
// it.
import { describe, expect, it, onTestFinished } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { newScene } from '../../core/model/scene';
import { addPoint } from '../canvas/commands';
import { countTyping, enterDraft, holdRefused, settleDrafts, type OpenDraft } from '../kit/draft';
import { renameStop } from '../lists/commands';
import { enterRename, openRename, renameDraft, retypeRename, type OpenRename } from '../lists/listLogic';
import { addRoute } from '../store/command';
import { createStore } from '../store/store';

const TOO_LONG = 'x'.repeat(LIMITS.textLength + 1);

/** One stop, "Gate", and where focus is; `opened` opens a rename on it, held and drawn as its view does. */
function page() {
  let ids = 0;
  const nextId = () => `id-${String((ids += 1))}`;
  const store = createStore({ project: { scene: newScene(nextId), images: [] }, nextId });
  store.dispatch(addRoute());
  const route = store.getState().project.scene.routes[0]?.id ?? '';
  store.dispatch(addPoint(route, { x: 0.5, y: 0.5, kind: 'stop' }));
  const stop = () => store.getState().project.scene.routes[0]?.points[0];
  const point = stop()?.id ?? '';
  const label = () => stop()?.label ?? '';
  const relabel = (to: string) => store.dispatch(renameStop(route, point, to));
  relabel('Gate');
  const focused = { now: 'elsewhere' };
  const opened = (name: string) => {
    let rename: OpenRename | null = openRename({ opening: 0, route, point }, label());
    let held = '';
    let at = 0;
    let letGo = () => undefined as void;
    const input = () => ({ focus: () => { focused.now = name; }, matches: () => focused.now === name });
    const draft = () => (rename === null ? null : renameDraft(store.getState().project, rename, at));
    const passed = () => { if (rename !== null) show({ ...rename, typed: false }); };
    const show = (next: OpenRename | null) => {
      rename = next;
      const now = next === null ? '' : `${String(next.typed || next.refused)} ${String(next.refused)}`;
      if (now === held) return;
      held = now;
      letGo();
      letGo = next === null ? () => undefined : holdRefused({ enter, input, draft, passed });
    };
    const enter = () => {
      if (rename === null) return true;
      const entered = enterRename(store, rename);
      show(entered.ok ? null : entered.rename);
      return entered.ok;
    };
    onTestFinished(() => { letGo(); });
    show(rename);
    const type = (draft: string) => {
      at = countTyping();
      if (rename !== null) show(retypeRename(store.getState().project, rename, draft));
    };
    return { type, enter, open: () => rename?.draft ?? null };
  };
  return { store, label, relabel, focused, opened };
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
  const draft = (text: string, at: number, more: Partial<OpenDraft> = {}): OpenDraft => (
    { text, at, typed: true, refused: false, focused: false, ...more });
  const [quay, pier, same] = [draft('Quay', 3), draft('Pier', 1), draft('Quay', 2)];
  const [opened, back] = [draft('Old', 0, { typed: false }), draft('Gate', 9)];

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
    const [first, second] = [draft('Long', 5, { refused: true }), draft('Longer', 4, { refused: true })];
    expect(settleDrafts('Gate', [pier, first, second])).toEqual(
      { text: null, closes: [], stays: [pier, first, second], refuses: [first, second], focus: first });
    const here = { ...second, focused: true };
    expect(settleDrafts('Gate', [first, here]).focus).toBe(here);
    expect(settleDrafts('Gate', [first, { ...pier, focused: true }]).focus).toBe(first);
  });

  it('a draft marked refused whose text is the value’s own, or never typed, stops nothing', () => {
    const drafts = [draft('Gate', 5, { refused: true }), { ...opened, refused: true }, pier];
    expect(settleDrafts('Gate', drafts)).toMatchObject({ text: 'Pier', closes: [pier], refuses: [], focus: null });
  });
});
