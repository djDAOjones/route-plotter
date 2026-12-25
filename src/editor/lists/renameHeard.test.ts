// CORE-08 (wishes CORE-08.5 and CORE-12.28): what a screen-reader user last heard of renaming a stop is never at odds
// with what the last answer did (WCAG 4.1.3), whatever else the page is saying. A walk over the real words and rule
// (renameSaid.ts), the real rename (listLogic.ts) and the page's real queue (kit/announce.ts), beside the
// real saver's and exporter's messages, with a clock the test turns. What the points list itself does around them (one
// rename open; closed as it is entered or given up; entered again at a save) is a stand-in here, and the page's journey
// `rename-refusal-heard` holds the list's own.
//
// The steps. With no rename open: a stop is renamed, refused (a label too long; the store's own refusal), or opened and
// given up; a bend's rename is asked for. With a refused one open: entered again and refused, for the same reason or
// another; corrected, then entered; corrected, and focus leaves it; put back as it was and entered; given up by Escape;
// or another stop's or a bend's rename asked for. At any time Save is pressed, which enters a refused rename again.
//
// What happened is read from the store's labels and the rename after each step. Then:
// (a) nothing is heard more often than it happened, before it happened, out of its order or once out of date: no
//     refusal is heard after the rename it is of was entered, refused again or closed.
// (b) each time the queue runs out, the last heard of renaming is the last thing that happened to it.
// (c) every result is heard, but for a refusal so outdated, and one told again in the same words while it waited.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { LIMITS } from '../../core/config/limits';
import { newPoint, newRoute, newScene } from '../../core/model/scene';
import { HOLD_MS } from '../kit/announce';
import {
  everyOf, heardPage, judge, PAUSES, ROUTINE, sameThroughout, wrongLast, type Happened, type Other,
} from '../shell/heardStandins';
import { createStore, type Store } from '../store/store';
import { enterRename, labelProblem, retypeRename, type OpenRename } from './listLogic';
import { createRenameTeller, RENAME_WORDS } from './renameSaid';

type Step = 'renamed' | 'tooLong' | 'refused' | 'corrected' | 'unchanged' | 'escape' | 'otherStop' | 'bend' | 'save';
/** No rename open; or one refused, its text still too long, or one Enter would take. */
type Now = 'closed' | 'tooLong' | 'sound';
const CLOSED: readonly Step[] = ['renamed', 'tooLong', 'refused', 'escape', 'bend', 'save'];
const OPEN: readonly Step[] = [
  'renamed', 'tooLong', 'refused', 'corrected', 'unchanged', 'escape', 'otherStop', 'bend', 'save',
];
const nextSteps = (now: Now): readonly Step[] => (now === 'closed' ? CLOSED : OPEN);
function after(now: Now, step: Step): Now {
  if (step === 'tooLong') return step;
  if (step === 'refused' || step === 'corrected') return 'sound';
  if (step === 'otherStop' || step === 'bend') return now;
  return step === 'save' && now === 'tooLong' ? now : 'closed';
}
function sequences(length: number): Step[][] {
  let made: { readonly steps: Step[]; readonly now: Now }[] = [{ steps: [], now: 'closed' }];
  for (let index = 0; index < length; index += 1) {
    made = made.flatMap(({ steps, now }) => nextSteps(now).map((step) => ({
      steps: [...steps, step], now: after(now, step),
    })));
  }
  return made.map(({ steps }) => steps);
}

const TOO_LONG = 'x'.repeat(LIMITS.textLength + 1);
const PROBLEM = labelProblem(TOO_LONG.length, LIMITS.textLength) ?? 'none';
const OTHER_STOP = 'Stop 1';
const OF_RENAME = new Set<string>([
  PROBLEM, RENAME_WORDS.renamed, RENAME_WORDS.refused, RENAME_WORDS.noLabel, RENAME_WORDS.unfinished(OTHER_STOP),
]);
/** What is of the rename open alone, so out of date once it is entered, refused again or closed. */
const ofOpen = ({ kind }: Happened) => kind === 'refusal' || kind === 'unfinished';

let ids = 0;
const nextId = () => `id-${String((ids += 1))}`;
const STOP = { ...newPoint(nextId, { x: 0.5, y: 0.5, kind: 'stop' }), label: 'A' };
const ROUTE = { ...newRoute(nextId), points: [STOP], leadStart: STOP.id };
const PROJECT = { scene: { ...newScene(nextId), routes: [ROUTE] }, images: [] };
/** The state each page starts at. Its store is a stand-in on the real command: a real one for each walk is slow. */
const STATE = createStore({ project: PROJECT, nextId }).getState();

/** A page whose route has one stop, "A", and the points list's own part: the one rename open. */
function page(saveSpeaks = true) {
  const base = heardPage();
  let state = STATE;
  /** Whether another change is held, so the store refuses every edit. */
  let held = false;
  const store: Pick<Store, 'getState' | 'dispatch'> = {
    getState: () => state,
    dispatch: (command) => {
      if (held) return { ok: false, refusal: { why: 'gesture-open' } };
      const next = command.apply(state, { nextId });
      if ('why' in next) return { ok: false, refusal: next };
      // As the real store has it, a label left as it was is no change.
      const changed = JSON.stringify(next.project) !== JSON.stringify(state.project);
      state = { ...state, ...next };
      return { ok: true, changed };
    },
  };
  const said = createRenameTeller(base.announce, base.withdraw);
  const happened: Happened[] = [];
  let run = 0;
  const on = { opening: 0, route: ROUTE.id, point: STOP.id };
  const label = () => store.getState().project.scene.routes[0]?.points[0]?.label ?? '';
  let open: OpenRename | null = null;
  const news = (turn: number, words: string | null, kind: string) => {
    happened.push({
      words: words ?? '', at: base.now(), turn, kind, run, silent: words === null,
      outdates: (earlier) => (kind === 'refusal' || kind === 'over') && ofOpen(earlier),
    });
  };
  /** The rename goes, as the list's effect does it. */
  const close = () => {
    open = null;
    said.closed();
  };
  const enter = (atSave: boolean) => {
    if (open === null) return true;
    const turn = base.next();
    const was = label();
    const shown = open.problem;
    const entered = enterRename(store, open);
    said.entered(entered, open, atSave);
    if (!entered.ok) {
      open = entered.rename;
      // At a save, the refusal already shown is not said again: Save's own words are.
      if (!atSave || open.problem === null || open.problem !== shown) {
        news(turn, open.problem ?? RENAME_WORDS.refused, 'refusal');
      }
      return false;
    }
    close();
    news(turn, label() === was ? null : RENAME_WORDS.renamed, 'over');
    return true;
  };
  const start = () => (open ??= { on, draft: label(), problem: null, refused: false });
  const type = (draft: string) => { open = retypeRename(store.getState().project, start(), draft); };
  const other = () => (label() === 'A' ? 'B' : 'A');
  const take = async (step: Step) => {
    if (step === 'renamed' || step === 'tooLong') {
      type(step === 'renamed' ? other() : TOO_LONG);
      enter(false);
    } else if (step === 'refused') { // the store refuses it: another change is held
      type(other());
      held = true;
      enter(false);
      held = false;
    } else if (step === 'corrected') type(other());
    else if (step === 'unchanged') {
      type(label());
      enter(false);
    } else if (step === 'escape') {
      start();
      const turn = base.next();
      close();
      news(turn, null, 'over');
    } else if (step === 'otherStop' || step === 'bend') {
      const turn = base.next();
      if (step === 'bend') said.noLabel();
      else said.unfinished(OTHER_STOP);
      if (step === 'bend') news(turn, RENAME_WORDS.noLabel, 'bend');
      else news(turn, RENAME_WORDS.unfinished(OTHER_STOP), 'unfinished');
    } else { // Save enters a rename once refused, and stops if it still is
      const goesOn = open?.refused === true ? enter(true) : true;
      if (saveSpeaks) await base.other(goesOn ? 'saved' : 'stopped');
    }
  };
  const ours = () => base.heard.filter(({ words }) => OF_RENAME.has(words));
  return {
    ...base,
    happened,
    ours,
    take,
    /** The rename open, as far as what it says next goes. */
    open: () => (open === null ? null : [open.problem, open.refused, open.draft === label()]),
    runOut: () => {
      base.pass(Infinity);
      run += 1;
      return wrongLast(happened, ours());
    },
  };
}

interface Walk {
  readonly steps: readonly Step[];
  readonly others: readonly (readonly Other[])[];
  readonly pauses: readonly number[];
  /** Whether a message shows as the walk starts. */
  readonly showing: boolean;
}
const routine = (count: number): readonly Other[] =>
  Array.from({ length: count }, (_, index) => (index % 2 === 0 ? 'undo' : 'redo'));
type Lists = (values: readonly number[], length: number) => number[][];
function* walksOf(all: readonly Step[][], counting: Lists, pausing: Lists): Generator<Walk> {
  for (const steps of all) {
    for (const counts of counting(ROUTINE, steps.length)) {
      for (const pauses of pausing(PAUSES, steps.length)) {
        for (const showing of [true, false]) yield { steps, others: counts.map(routine), pauses, showing };
      }
    }
  }
}
/** Every pause after each step but the last, after which the queue runs out in any case. */
const everyPause: Lists = (values, length) => everyOf(values, length - 1).map((pauses) => [...pauses, Infinity]);

const OTHERS: readonly (readonly Other[])[] = [
  [], ['undo'], ['undo', 'redo', 'undo', 'redo'], ['essential'], ['saved'], ['stopped'], ['export'],
  ['export', 'saved', 'undo'],
];
/** Walks of five to twelve steps, with Save's and the export's messages among them, drawn with a fixed seed. */
function* drawn(howMany: number): Generator<Walk> {
  const pick = fc.nat({ max: 5039 });
  const one = fc.array(fc.tuple(pick, pick, pick), { minLength: 5, maxLength: 12, size: 'max' });
  for (const [index, choices] of fc.sample(one, { seed: 352, numRuns: howMany }).entries()) {
    let now: Now = 'closed';
    const steps = choices.map(([choice]) => {
      const next = nextSteps(now);
      const step = next[choice % next.length] ?? 'escape';
      now = after(now, step);
      return step;
    });
    yield {
      steps,
      others: choices.map(([, choice]) => OTHERS[choice % OTHERS.length] ?? []),
      pauses: choices.map(([, , choice]) => PAUSES[choice % PAUSES.length] ?? 0),
      showing: index % 2 === 0,
    };
  }
}

async function walkAll(all: Iterable<Walk>) {
  const faults: string[] = [];
  let walks = 0;
  let longest = 0;
  for (const { steps, others, pauses, showing } of all) {
    walks += 1;
    const walked = page();
    const wrong: string[] = [];
    if (showing) await walked.other('essential');
    for (const [index, step] of steps.entries()) {
      await walked.take(step);
      for (const each of others[index] ?? []) await walked.other(each);
      if (pauses[index] === Infinity) wrong.push(...walked.runOut());
      else walked.pass(pauses[index] ?? 0);
    }
    wrong.push(...walked.runOut());
    const { wrong: found, waited } = judge(walked.happened, walked.ours());
    wrong.push(...found);
    longest = Math.max(longest, waited);
    if (wrong.length > 0) {
      const which = steps.map((step, index) =>
        `${step} + ${(others[index] ?? []).join(' ')}, ${String(pauses[index])} ms`);
      faults.push(`${showing ? 'showing' : 'quiet'}; ${which.join('; ')}: ${wrong.join('; ')}`);
    }
  }
  return { faults: faults.slice(0, 10), found: faults.length, walks, longest };
}

type Act = Step | 'undo' | 'redo' | 'turn';
/** Does `acts` on a new page, then lets the queue run out. */
async function reach(acts: readonly Act[]) {
  const walked = page(false);
  for (const act of acts) {
    if (act === 'turn') walked.turn();
    else if (act === 'undo' || act === 'redo') await walked.other(act);
    else await walked.take(act);
  }
  const from = walked.writes.length;
  const last = walked.happened.at(-1);
  const at = [walked.held(), walked.writes.at(-1), walked.ours().at(-1)?.words, last?.words, walked.open()];
  const wrong = walked.runOut();
  wrong.push(...judge(walked.happened, walked.ours()).wrong);
  return { state: JSON.stringify([at, walked.writes.slice(from)]), wrong };
}
/**
 * Everything that can happen in every state the rename and the queue can reach, so sequences of any length at any
 * pace. A state is what decides what comes next: the text showing and whether it is held, what waits in order (read by
 * letting the queue run out), the rename open, and what last happened and was last heard. Left to the other walks, as
 * each only adds orders to what waits: Save's own words, and a bend's, which wait as "Stop renamed" does.
 */
async function everyState() {
  const seen = new Set<string>();
  const faults: string[] = [];
  let runs = 0;
  let edge: { readonly acts: readonly Act[]; readonly now: Now }[] = [{ acts: [], now: 'closed' }];
  while (edge.length > 0 && faults.length < 1000) { // a fault can leave no end of states
    const next: typeof edge = [];
    for (const { acts, now } of edge) {
      const steps = nextSteps(now).filter((step) => step !== 'bend');
      for (const act of [...steps, 'undo', 'redo', 'turn'] as const) {
        runs += 1;
        const longer = [...acts, act];
        const { state, wrong } = await reach(longer);
        if (wrong.length > 0) faults.push(`${longer.join(', ')}: ${wrong.join('; ')}`);
        if (seen.has(state)) continue;
        seen.add(state);
        const step = steps.find((each) => each === act);
        next.push({ acts: longer, now: step === undefined ? now : after(now, step) });
      }
    }
    edge = next;
  }
  return { faults: faults.slice(0, 10), found: faults.length, states: seen.size, runs };
}

/** Steps 0.7 s apart behind a message showing, four routine messages after the last, then quiet: what was heard. */
async function heardOf(...steps: readonly Step[]) {
  const walked = page();
  await walked.other('essential');
  for (const step of steps) {
    walked.pass(700);
    await walked.take(step);
  }
  for (const each of routine(4)) await walked.other(each);
  walked.runOut();
  return walked.ours().map(({ words }) => words);
}

describe('a stop’s rename, as it is heard (WCAG 4.1.3)', () => {
  it.each([
    ['a label too long', ['tooLong'], PROBLEM],
    ['a label the store refuses', ['refused'], RENAME_WORDS.refused],
    ['a rename after one refused and given up', ['tooLong', 'escape', 'renamed'], RENAME_WORDS.renamed],
    ['a rename refused after one that worked', ['renamed', 'tooLong'], PROBLEM],
    ['another stop’s, one being unfinished', ['tooLong', 'otherStop'], RENAME_WORDS.unfinished(OTHER_STOP)],
    ['a bend’s', ['bend'], RENAME_WORDS.noLabel],
  ] as const)('%s: its answer is the last heard, whatever is said after it', async (_name, steps, words) => {
    expect((await heardOf(...steps)).at(-1)).toBe(words);
  });

  it('refused, then given up by Escape before it is heard: no refusal is heard once the field has gone', async () => {
    expect(await heardOf('tooLong', 'escape')).toEqual([]);
  });

  it('refused twice for the same reason within 2 s: said twice', async () => {
    const walked = page();
    await walked.take('tooLong');
    walked.pass(700);
    await walked.take('tooLong');
    walked.runOut();
    expect(walked.ours().map(({ words, at }) => [words, at])).toEqual([[PROBLEM, 0], [PROBLEM, HOLD_MS]]);
  });

  it('every three steps, none, one or four routine messages after each, in every combination', async () => {
    const { faults, found, ...rest } = await walkAll(walksOf(sequences(3), everyOf, sameThroughout));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 66744, longest: 12000 });
  }, 60000);

  it('every one to three steps, every pause after each; and every four, the same after each', async () => {
    const { faults, found, ...rest } = await walkAll((function* both() {
      yield* walksOf([1, 2, 3].flatMap(sequences), sameThroughout, everyPause);
      yield* walksOf(sequences(4), sameThroughout, sameThroughout);
    })());
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 86004, longest: 12000 });
  }, 60000);

  it('longer ones, of five to twelve steps, among Save’s and an export’s messages, drawn with a seed', async () => {
    const { faults, found, ...rest } = await walkAll(drawn(20000));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 20000, longest: 19900 });
  }, 60000);

  it('however long it goes on: every state the rename and the queue can reach', async () => {
    const { faults, found, ...rest } = await everyState();
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ states: 21514, runs: 231403 });
  }, 60000);
});

// CORE-07 stage 6 (Codex's checkpoint, finding 2): the points list and the outline each hold a rename, each with its
// own teller over the page's one queue, and may be refused in the same words. The queue holds one copy of them, which
// is both renames' until the last of them has gone.
describe('two renames open, one in the list and one in the outline (WCAG 4.1.3)', () => {
  const on = { opening: 0, route: ROUTE.id, point: STOP.id };
  const refused = (draft: string, problem: string | null) =>
    ({ ok: false, rename: { on, draft, problem, refused: true } }) as const;
  const before = (draft: string): OpenRename => ({ on, draft, problem: null, refused: false });
  /** A page with a message showing, so what the two renames say waits behind it. */
  async function both() {
    const base = heardPage();
    await base.other('essential');
    return {
      ...base,
      list: createRenameTeller(base.announce, base.withdraw),
      outline: createRenameTeller(base.announce, base.withdraw),
      /** What is heard of renaming once the queue has run out. */
      drained: () => {
        base.pass(Infinity);
        return base.heard.map(({ words }) => words).filter((words) => OF_RENAME.has(words));
      },
    };
  }
  type Which = 'list' | 'outline';
  const tooLong = (page: Awaited<ReturnType<typeof both>>, which: Which) => {
    page[which].entered(refused(TOO_LONG, PROBLEM), before(TOO_LONG), false);
  };
  const orders = [['list', 'outline'], ['outline', 'list']] as const;
  const each = orders.flatMap((order) => orders[0].map((gone) => ({ order, gone })));

  it.each(each)('both refused alike, $order.0 first, the $gone’s given up: the other’s is heard, once', async (at) => {
    const page = await both();
    for (const which of at.order) tooLong(page, which);
    page[at.gone].closed();
    expect(page.drained()).toEqual([PROBLEM]);
  });

  it.each(orders)('both refused alike, then both given up, the %s’s first: neither is heard', async (...order) => {
    const page = await both();
    tooLong(page, 'list');
    tooLong(page, 'outline');
    for (const which of order) page[which].closed();
    expect(page.drained()).toEqual([]);
  });

  it('both refused alike, the list’s entered: the outline’s refusal is heard, then “Stop renamed”', async () => {
    const page = await both();
    tooLong(page, 'outline');
    tooLong(page, 'list');
    page.list.entered({ ok: true, changed: true }, before('B'), false);
    expect(page.drained()).toEqual([PROBLEM, RENAME_WORDS.renamed]);
  });

  it('refused in different words, one given up: only the other’s is heard', async () => {
    const page = await both();
    tooLong(page, 'outline');
    page.list.entered(refused('B', null), before('B'), false);
    page.list.closed();
    expect(page.drained()).toEqual([PROBLEM]);
  });

  it('one refused twice and given up once: its own refusal alone is counted once, so none is left', async () => {
    const page = await both();
    tooLong(page, 'list');
    tooLong(page, 'list');
    page.list.closed();
    expect(page.drained()).toEqual([]);
  });
});
