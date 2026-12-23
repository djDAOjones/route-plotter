// CORE-08 (wish CORE-08.5): what a screen-reader user last heard of the saved sessions is never at odds with what the
// last answer did (WCAG 4.1.3), however quickly they are answered and whatever else the page is saying. A walk over the
// real offer (offerLogic.ts, point 11) and the page's real queue (announce.ts), beside the real saver's and exporter's
// messages, with a clock the test turns. The browser's store, the editor's gesture and recovery are stand-ins.
//
// A field refused while another change is held is among those others: its words end the session's own refusal then, and
// were once the whole of it, so the one merged into the other.
//
// The steps. At rest a session is restored, or is not (recovery rejects; the editor cannot take it; it cannot be read;
// the browser refuses its lock; another tab has it; an Open came meanwhile; changes here are not kept; another change
// is held); kept for later; its Discard cancelled; discarded, or not (the browser refuses; another tab has it); or
// restored or discarded and still in hand. In hand, another answer is pressed, which does nothing; or the one in hand
// ends, well or not. Before any session is offered, the listing fails; asked for again, it fails, finds, or finds none.
//
// What happened is read from the page and the browser's store after each step, never from the messages. Then:
// (a) nothing is heard more often than it happened, before it happened, out of its order or once out of date.
// (b) each time the queue runs out, the last heard of the saved sessions is the last thing that happened to them: a
//     result, never the busy line of an answer that has ended; or, with one in hand, its busy line, never an older
//     result. "Look again" that finds none shows nothing, and says so.
// (c) every result is heard, but for one that still waited when a Restore, a Discard or "Look again" was pressed, or an
//     answer failed, and one told again in the same words while it waited, which is heard then.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { RECOVERY_WORDS, type Recovery } from '../../adapters/storage/recovery';
import { newScene } from '../../core/model/scene';
import { HOLD_MS } from '../kit/announce';
import {
  everyOf, heardPage, judge, PAUSES, ROUTINE, sameThroughout, wrongLast, type Happened, type Other,
} from '../shell/heardStandins';
import { WORDS } from '../shell/settings';
import { createOffer, OFFER_WORDS } from './offerLogic';

type RestoreEnd = 'restored' | 'restoreFailed' | 'notTaken' | 'unreadable' | 'locksRefused' | 'restoreTaken' | 'opened';
type DiscardEnd = 'discarded' | 'discardFailed' | 'discardTaken';
type Look = 'lookFails' | 'lookFinds' | 'lookNone';
type Step = RestoreEnd | DiscardEnd | Look | 'unkept' | 'held' | 'kept' | 'cancelled' | 'restoring' | 'discarding'
  | 'ignored';
/** Where the offer stands: which steps can come next. */
type Now = 'failed' | 'rest' | 'restoring' | 'discarding' | 'none';

const RESTORE_ENDS: readonly RestoreEnd[] = [
  'restored', 'restoreFailed', 'notTaken', 'unreadable', 'locksRefused', 'restoreTaken', 'opened',
];
const DISCARD_ENDS: readonly DiscardEnd[] = ['discarded', 'discardFailed', 'discardTaken'];
/**
 * The main ones: one of each way a result is told (a success, and a failure, at the end of a Restore and of a Discard;
 * two told at once; a refusal with no busy line). The rest of all there are, seven more, are failures told as these
 * are, in other words, so the walks that take every order take the main ones, and the drawn one takes them all.
 */
const MAIN: readonly Step[] = ['restored', 'restoreFailed', 'kept', 'cancelled', 'discarded', 'discardFailed', 'held'];
const ALL: readonly Step[] = [...RESTORE_ENDS, ...DISCARD_ENDS, 'unkept', 'held', 'kept', 'cancelled'];
const IN_HAND: readonly Step[] = ['restoring', 'discarding'];
const isRestoreEnd = (step: Step): step is RestoreEnd => RESTORE_ENDS.some((each) => each === step);
const isDiscardEnd = (step: Step): step is DiscardEnd => DISCARD_ENDS.some((each) => each === step);

function nextSteps(now: Now, atRest: readonly Step[], all: boolean): readonly Step[] {
  if (now === 'failed') return ['lookFails', 'lookFinds', 'lookNone'];
  if (now === 'restoring') return ['ignored', ...(all ? RESTORE_ENDS : MAIN.filter(isRestoreEnd))];
  if (now === 'discarding') return ['ignored', ...(all ? DISCARD_ENDS : MAIN.filter(isDiscardEnd))];
  return now === 'rest' ? atRest : [];
}
function after(now: Now, step: Step): Now {
  if (step === 'restoring' || step === 'discarding') return step;
  if (step === 'ignored' || step === 'lookFails') return now;
  return step === 'lookNone' ? 'none' : 'rest';
}
function sequences(length: number, atRest: readonly Step[], all: boolean, from: Now = 'rest'): Step[][] {
  let made: { readonly steps: Step[]; readonly now: Now }[] = [{ steps: [], now: from }];
  for (let index = 0; index < length; index += 1) {
    made = made.flatMap(({ steps, now }) => nextSteps(now, atRest, all).map((step) => ({
      steps: [...steps, step], now: after(now, step),
    })));
  }
  return made.map(({ steps }) => steps);
}

const RESTORED: Project = { scene: newScene(() => 'an id'), images: [] };
const WHY = 'The browser could not keep your changes.';
/** As many sessions as the longest walk answers: a row that is not taken stays. */
const IDS = Array.from({ length: 14 }, (_, index) => `s${String(index)}`);

/** A page whose first listing finds every session, or, `failing`, fails. */
async function page(failing = false) {
  const base = heardPage();
  const happened: Happened[] = [];
  let run = 0;
  let found: 'some' | 'none' | 'fails' = failing ? 'fails' : 'some';
  /** The browser's store, the sessions other tabs hold, and how the answer in hand is to end. */
  const stored = new Set(IDS);
  const taken = new Set<string>();
  let ends: (how: Step) => void = () => undefined;
  const waits = () => new Promise<Step>((resolve) => { ends = resolve; });
  const refused = (message: string) => ({ ok: false, message }) as const;
  const recovery: Recovery = {
    start: () => Promise.resolve({ ok: true }),
    write: () => Promise.resolve({ ok: true }),
    stop: () => Promise.resolve(),
    offers: () => (found === 'fails'
      ? Promise.reject(new Error('the keys could not be read'))
      : Promise.resolve(found === 'none' ? [] : IDS.map((id, savedAt) => ({ kind: 'restorable', id, savedAt })))),
    restore: async (id) => {
      const how = await waits();
      if (how === 'restoreFailed') throw new Error('the read failed');
      if (how === 'unreadable') return refused(RECOVERY_WORDS.unreadable);
      if (how === 'locksRefused') return refused(RECOVERY_WORDS.locksRefused);
      if (how === 'restoreTaken') { taken.add(id); return refused(RECOVERY_WORDS.sessionTaken); }
      takes = how !== 'notTaken';
      opened = how === 'opened';
      return { ok: true, project: RESTORED };
    },
    discard: async (id) => {
      const how = await waits();
      if (how === 'discardFailed') throw new Error('the delete failed');
      if (how === 'discardTaken') { taken.add(id); return refused(RECOVERY_WORDS.sessionTaken); }
      stored.delete(id);
      return { ok: true };
    },
  };
  let takes = true;
  let opened = false;
  let holding = false;
  let problem: string | null = null;
  /** How many projects the editor took. */
  let inEditor = 0;
  const offer = createOffer({
    recovery,
    store: {
      begin: () => (holding
        ? { ok: false, refusal: { why: 'gesture-open' } }
        : { ok: true, gesture: {
          apply: () => { throw new Error('a Restore only holds'); },
          commit: () => { throw new Error('a Restore only holds'); },
          cancel: () => (opened ? { ok: false, refusal: { why: 'gesture-closed' } } : { ok: true, changed: false }),
        } }),
    },
    autosave: { read: () => ({ changed: problem !== null, problem }), still: (work) => work() },
    take: () => { inEditor += takes ? 1 : 0; return { ok: takes }; },
    id: 'tab',
    announce: base.announce,
    withdraw: base.withdraw,
    timer: { set: () => 0, clear: () => undefined },
  });

  /** `turn` is its place, taken before the offer was asked, since the offer tells a result as it comes. */
  const news = (turn: number, words: string | null, kind: string, clears: boolean) => {
    const silent = words === null;
    happened.push({ words: words ?? '', at: base.now(), turn, kind, run, silent, outdates: () => clears });
  };
  /** The page's own busy line, read at once by a region of its own (Offer.tsx, point 6). */
  const pressed = (words: string) => {
    news(base.next(), words, 'press', true);
    base.hear(words);
  };
  const rowOf = (id: string) => offer.read().sessions.find((each) => each.id === id);
  let answering = '';
  let answer: Promise<void> = Promise.resolve();
  const before = { inEditor: 0 };
  /** What the last answer did, read from the page and the browser's store: its true words, and whether it failed. */
  const truth = (): readonly [string, boolean] => {
    if (inEditor > before.inEditor) return [OFFER_WORDS.restored, false];
    if (!stored.has(answering)) return [OFFER_WORDS.discarded, false];
    const row = rowOf(answering);
    if (row !== undefined) return row.message === null ? [OFFER_WORDS.discardCancelled, false] : [row.message, true];
    return taken.has(answering) ? [RECOVERY_WORDS.sessionTaken, true] : [OFFER_WORDS.kept, false];
  };
  const done = (turn: number) => {
    const [words, failure] = truth();
    news(turn, words, 'result', failure);
  };
  const press = async (doing: 'restoring' | 'discarding', id: string) => {
    answering = id;
    before.inEditor = inEditor;
    if (doing === 'discarding') offer.askDiscard(id);
    answer = doing === 'restoring' ? offer.restore(id) : offer.answerDiscard(true);
    if (offer.read().busy !== null) pressed(OFFER_WORDS[doing]);
    await Promise.resolve(); // recovery is asked a moment after the press
  };
  const settle = async (how: Step) => {
    for (let each = 0; each < 6; each += 1) await Promise.resolve();
    const turn = base.next();
    ends(how);
    await answer;
    ends = () => undefined;
    done(turn);
  };
  /** The first session still offered that this step can answer, one with nothing said of it. */
  const session = () => offer.read().sessions.find((each) => each.message === null)?.id ?? 'none left';
  const look = async () => {
    const asked = happened.length > 0;
    if (asked) news(base.next(), null, 'press', true);
    const turn = base.next();
    await offer.look();
    const { failed, sessions } = offer.read();
    if (failed !== null) news(turn, failed, 'result', true);
    else {
      const words = sessions.length > 0 ? OFFER_WORDS.found(sessions.length) : OFFER_WORDS.noneFound;
      news(turn, words, 'result', false);
    }
  };
  await look();

  const take = async (step: Step) => {
    if (step === 'lookFails' || step === 'lookFinds' || step === 'lookNone') {
      found = step === 'lookFails' ? 'fails' : step === 'lookNone' ? 'none' : 'some';
      await look();
    } else if (step === 'restoring' || step === 'discarding') await press(step, session());
    else if (step === 'ignored') {
      const id = session();
      offer.keep(id);
      offer.askDiscard(id);
      await offer.restore(id);
    } else if (step === 'kept') {
      answering = session();
      before.inEditor = inEditor;
      const turn = base.next();
      offer.keep(answering);
      done(turn);
    } else if (step === 'cancelled') {
      answering = session();
      before.inEditor = inEditor;
      const turn = base.next();
      offer.askDiscard(answering);
      await offer.answerDiscard(false);
      done(turn);
    } else if (step === 'held' || step === 'unkept') {
      holding = step === 'held';
      problem = step === 'unkept' ? WHY : null;
      const before = base.next();
      const asked = press('restoring', session());
      const turn = step === 'held' ? before : base.next(); // not kept, it is told a moment after its busy line
      await asked;
      await answer;
      done(turn);
      holding = false;
      problem = null;
    } else {
      if (offer.read().busy === null) await press(isRestoreEnd(step) ? 'restoring' : 'discarding', session());
      await settle(step);
    }
  };
  /** What was heard of the saved sessions: all but what the others say. */
  const ours = () => base.heard.filter(({ words }) => OF_OFFER.has(words));
  return {
    ...base,
    happened,
    ours,
    take,
    /** Lets the queue run out; gives back what is wrong with the last heard. */
    runOut: () => {
      base.pass(Infinity);
      run += 1;
      return wrongLast(happened, ours());
    },
    inHand: () => offer.read().busy !== null,
    failed: () => offer.read().failed !== null,
    none: () => offer.read().failed === null && offer.read().sessions.length === 0,
    last: () => happened.at(-1)?.words ?? '',
  };
}
const OF_OFFER = new Set<string>([
  OFFER_WORDS.found(IDS.length), OFFER_WORDS.noneFound, OFFER_WORDS.listFailed, OFFER_WORDS.restoring,
  OFFER_WORDS.discarding,
  OFFER_WORDS.restored, OFFER_WORDS.kept, OFFER_WORDS.discarded, OFFER_WORDS.discardCancelled, OFFER_WORDS.unkept(WHY),
  OFFER_WORDS.held, OFFER_WORDS.openedMeanwhile, OFFER_WORDS.restoreFailed, OFFER_WORDS.notTaken,
  OFFER_WORDS.discardFailed, RECOVERY_WORDS.sessionTaken, RECOVERY_WORDS.unreadable, RECOVERY_WORDS.locksRefused,
]);

interface Walk {
  readonly steps: readonly Step[];
  /** What the others say after each step. */
  readonly others: readonly (readonly Other[])[];
  readonly pauses: readonly number[];
  /** Whether "sessions were found" still shows as the walk starts, or the queue has run out. */
  readonly showing: boolean;
  readonly failing?: boolean;
  /** Whether a field is refused, and says so, just before the first step. */
  readonly fieldFirst?: boolean;
}
const routine = (count: number): readonly Other[] =>
  Array.from({ length: count }, (_, index) => (index % 2 === 0 ? 'undo' : 'redo'));
type Lists = (values: readonly number[], length: number) => number[][];
function* walksOf(all: readonly Step[][], counting: Lists, pausing: Lists, failing = false): Generator<Walk> {
  for (const steps of all) {
    for (const counts of counting(ROUTINE, steps.length)) {
      for (const pauses of pausing(PAUSES, steps.length)) {
        for (const showing of [true, false]) yield { steps, others: counts.map(routine), pauses, showing, failing };
      }
    }
  }
}
/** Every pause after each step but the last, after which the queue runs out in any case. */
const everyPause: Lists = (values, length) => everyOf(values, length - 1).map((pauses) => [...pauses, Infinity]);
/** A field's own refusal, while another change is held, before the first step or after any, in every combination. */
function* fieldWalks(all: readonly Step[][], pausing: Lists): Generator<Walk> {
  for (const steps of all) {
    for (const [first, ...asked] of everyOf([0, 1], steps.length + 1)) {
      for (const pauses of pausing(PAUSES, steps.length)) {
        const others = asked.map((each): readonly Other[] => (each === 1 ? ['field'] : []));
        for (const showing of [true, false]) yield { steps, others, pauses, showing, fieldFirst: first === 1 };
      }
    }
  }
}

const OTHERS: readonly (readonly Other[])[] = [
  [], ['undo'], ['undo', 'redo', 'undo', 'redo'], ['essential'], ['saved'], ['stopped'], ['export'],
  ['export', 'saved', 'undo'], ['field'], ['field', 'undo'],
];
/** Walks of four to ten steps of all there are, with Save's and the export's messages among them, drawn with a seed. */
function* drawn(howMany: number): Generator<Walk> {
  const pick = fc.nat({ max: 5039 });
  const one = fc.array(fc.tuple(pick, pick, pick), { minLength: 4, maxLength: 10, size: 'max' });
  for (const [index, choices] of fc.sample(one, { seed: 352, numRuns: howMany }).entries()) {
    const failing = index % 8 === 0;
    let now: Now = failing ? 'failed' : 'rest';
    const steps: Step[] = [];
    for (const [choice] of choices) {
      const next = nextSteps(now, [...ALL, ...IN_HAND], true);
      const step = next[choice % next.length];
      if (step === undefined) break;
      steps.push(step);
      now = after(now, step);
    }
    yield {
      steps,
      others: choices.map(([, choice]) => OTHERS[choice % OTHERS.length] ?? []),
      pauses: choices.map(([, , choice]) => PAUSES[choice % PAUSES.length] ?? 0),
      showing: index % 2 === 0,
      failing,
    };
  }
}

async function walkAll(all: Iterable<Walk>) {
  const faults: string[] = [];
  let walks = 0;
  let longest = 0;
  for (const { steps, others, pauses, showing, failing, fieldFirst } of all) {
    walks += 1;
    const walked = await page(failing);
    const wrong: string[] = showing ? [] : walked.runOut();
    if (fieldFirst) await walked.other('field');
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
      faults.push(`${showing ? 'showing' : 'quiet'}${fieldFirst ? ', field' : ''}; ${which.join('; ')}: ${wrong.join('; ')}`);
    }
  }
  return { faults: faults.slice(0, 10), found: faults.length, walks, longest };
}

type Act = Step | 'undo' | 'redo' | 'turn';
/** Does `acts` on a new page whose first listing failed, then lets the queue run out. */
async function reach(acts: readonly Act[]) {
  const walked = await page(true);
  for (const act of acts) {
    if (act === 'turn') walked.turn();
    else if (act === 'undo' || act === 'redo') await walked.other(act);
    else await walked.take(act);
  }
  const from = walked.writes.length;
  const at = [
    walked.held(), walked.writes.at(-1), walked.ours().at(-1)?.words, walked.last(), walked.inHand(), walked.failed(),
    walked.none(),
  ];
  const now: Now = walked.failed() ? 'failed' : walked.none() ? 'none' : 'rest';
  const wrong = walked.runOut();
  wrong.push(...judge(walked.happened, walked.ours()).wrong);
  return { state: JSON.stringify([at, walked.writes.slice(from)]), now, wrong };
}
/**
 * Everything that can happen in every state the offer and the queue can reach, so sequences of any length at any pace,
 * from a listing that failed. A state is what decides what comes next: the text showing and whether it is held, what
 * waits in order (read by letting the queue run out), what is in hand, and what last happened and was last heard.
 * The answers are the main ones: with all fourteen, run once by hand on 23 December 2026, it found no fault either, in
 * 93,098 states by 1,761,053 runs, but took a minute.
 */
async function everyState() {
  const seen = new Set<string>();
  const faults: string[] = [];
  let runs = 0;
  let edge: { readonly acts: readonly Act[]; readonly now: Now }[] = [{ acts: [], now: 'failed' }];
  while (edge.length > 0 && faults.length < 1000) { // a fault can leave no end of states
    const next: typeof edge = [];
    for (const { acts, now } of edge) {
      const steps = nextSteps(now, [...MAIN, ...IN_HAND], false);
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

/** A walk by name: messages already waiting, then answers 0.7 s apart, then quiet. What was heard of the offer. */
async function answered(...steps: readonly Step[]) {
  const walked = await page();
  walked.runOut();
  for (const each of routine(4)) await walked.other(each);
  for (const step of steps) {
    await walked.take(step);
    walked.pass(700);
  }
  walked.runOut();
  return walked.ours().map(({ words }) => words);
}

describe('the saved sessions, as they are heard (WCAG 4.1.3)', () => {
  it('discard, keep, discard while messages wait: of the three, "discarded" alone is heard, and last', async () => {
    const heard = await answered('discarded', 'kept', 'discarded');
    expect(heard.slice(1)).toEqual([OFFER_WORDS.discarding, OFFER_WORDS.discarding, OFFER_WORDS.discarded]);
  });

  it('keep, discard, keep while messages wait: the last heard is "kept for later"', async () => {
    expect((await answered('kept', 'discarded', 'kept')).at(-1)).toBe(OFFER_WORDS.kept);
  });

  it('restored, then one that would not restore, while messages wait: the last heard is why not', async () => {
    expect((await answered('restored', 'restoreFailed')).at(-1)).toBe(OFFER_WORDS.restoreFailed);
  });

  it('the same failure twice within 2 s is said twice: the busy line is not the last heard', async () => {
    const walked = await page();
    walked.runOut();
    await walked.take('restoreFailed');
    walked.pass(700);
    await walked.take('restoreFailed');
    walked.runOut();
    expect(walked.ours().map(({ words, at }) => [words, at]).slice(1)).toEqual([
      [OFFER_WORDS.restoring, HOLD_MS], [OFFER_WORDS.restoreFailed, HOLD_MS],
      [OFFER_WORDS.restoring, HOLD_MS + 700], [OFFER_WORDS.restoreFailed, 2 * HOLD_MS],
    ]);
  });

  it('"Discard cancelled" is not pushed out by the messages after it', async () => {
    const walked = await page();
    await walked.take('cancelled');
    for (const each of routine(4)) await walked.other(each);
    walked.runOut();
    expect(walked.ours().at(-1)?.words).toBe(OFFER_WORDS.discardCancelled);
  });

  it('refused as another change is held, while a field’s own refusal shows: the last heard is the session’s', async () => {
    // A field says "Another change is in progress" too (shell/settings.ts). In the same words, the session's refusal
    // merged into the field's copy still showing and was never said, so "Restoring..." was the last heard.
    const walked = await page();
    walked.runOut();
    await walked.other('field');
    walked.pass(550);
    await walked.take('restoreFailed');
    walked.pass(50);
    await walked.take('held');
    expect(walked.runOut()).toEqual([]);
    expect(walked.heard.map(({ words }) => words).slice(1)).toEqual([
      WORDS.gestureOpen, OFFER_WORDS.restoring, OFFER_WORDS.held,
    ]);
  });

  it('refused as another change is held, a field refused the same way while that waits: still the last heard', async () => {
    const walked = await page();
    await walked.take('held');
    await walked.other('field');
    await walked.take('discardFailed');
    await walked.take('held');
    expect(walked.runOut()).toEqual([]);
    expect(walked.ours().at(-1)?.words).toBe(OFFER_WORDS.held);
  });

  it('"Look again" that finds none says so, so "could not be read" is not the last heard', async () => {
    const walked = await page(true);
    walked.runOut();
    await walked.take('lookNone');
    expect(walked.runOut()).toEqual([]);
    expect(walked.ours().map(({ words }) => words)).toEqual([OFFER_WORDS.listFailed, OFFER_WORDS.noneFound]);
    expect(walked.none()).toBe(true);
  });

  it('from a listing that failed, one to three steps, "Look again" finding none at any: every pause', async () => {
    const some = [1, 2, 3].flatMap((length) => sequences(length, MAIN, false, 'failed'));
    const { faults, found, ...rest } = await walkAll(walksOf(some, sameThroughout, everyPause, true));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 5922, longest: 10000 });
  }, 60000);

  it('every three answers, none, one or four routine messages after each, in every combination', async () => {
    const { faults, found, ...rest } = await walkAll(
      walksOf(sequences(3, [...MAIN, ...IN_HAND], false), everyOf, sameThroughout),
    );
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 113400, longest: 12000 });
  }, 60000);

  it('every one to three answers, every pause after each; and every four, the same after each', async () => {
    const some = [1, 2, 3].flatMap((length) => sequences(length, [...MAIN, ...IN_HAND], false));
    const { faults, found, ...rest } = await walkAll((function* both() {
      yield* walksOf(some, sameThroughout, everyPause);
      yield* walksOf(sequences(4, [...MAIN, ...IN_HAND], false), sameThroughout, sameThroughout);
    })());
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 147942, longest: 10000 });
  }, 60000);

  it('every one to three answers, a field refused as another change is held before or after any', async () => {
    const some = (length: number) => sequences(length, [...MAIN, ...IN_HAND], false);
    const { faults, found, ...rest } = await walkAll((function* both() {
      yield* fieldWalks([...some(1), ...some(2)], everyPause);
      yield* fieldWalks(some(3), sameThroughout);
    })());
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 71688, longest: 8000 });
  }, 60000);

  it('longer ones of every way an answer ends, among Save’s and an export’s messages, drawn with a seed', async () => {
    const { faults, found, ...rest } = await walkAll(drawn(20000));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 20000, longest: 18600 });
  }, 60000);

  it('however long it goes on: every state the offer and the queue can reach, from a listing that failed', async () => {
    const { faults, found, ...rest } = await everyState();
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ states: 38937, runs: 463782 });
  }, 60000);
});
