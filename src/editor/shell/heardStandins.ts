// CORE-08: a stand-in for the page as it is heard, for the tests that walk one feature's messages (recovery's saved
// sessions, the lists' rename) through the page's real queue (announce.ts) beside the real saver's and exporter's, with
// a clock the test turns; and the judge of what was heard. For tests only. saveAndExportHeard.test.ts and
// exporterHeard.test.ts, older, keep stand-ins of their own.
import { newScene } from '../../core/model/scene';
import type { ExportAnswer } from '../export/exportJob';
import { createExporter } from '../export/exporterLogic';
import { createAnnouncementQueue, HOLD_MS } from '../kit/announce';
import { createStore } from '../store/store';
import { createSaver } from './saveLogic';
import { WORDS } from './settings';

/** Words heard, when, and their place in the order of all that happened and was heard. */
export interface Heard {
  readonly words: string;
  readonly at: number;
  readonly turn: number;
}

/** One thing that happened to the feature walked. */
export interface Happened extends Heard {
  /** Its kind, for the walk's own rules. */
  readonly kind: string;
  /** Which run of the queue it fell in: it counts up each time the walk lets the queue run out. */
  readonly run: number;
  /** Nothing tells it: a rename given up. */
  readonly silent: boolean;
  /** Whether it makes an earlier one, still unheard, out of date. */
  readonly outdates: (earlier: Happened) => boolean;
}

/**
 * What other features say meanwhile: routine and must-hear messages, a field's refusal while another change is held,
 * Save's results and the export's story.
 */
export type Other = 'undo' | 'redo' | 'essential' | 'field' | 'saved' | 'stopped' | 'export';

const nextId = () => 'an id';
const STATE = createStore({ project: { scene: newScene(nextId), images: [] }, nextId }).getState();

/** A new page's region, queue and clock, with a saver and an exporter that speak through them. */
export function heardPage() {
  let clock = 0;
  let turns = 0;
  let due: { readonly at: number; readonly callback: () => void } | null = null;
  let shown = '';
  const heard: Heard[] = [];
  const writes: string[] = [];
  const next = () => (turns += 1);
  /** Words read at once, by the queue's region or, a busy line, by one of its own. */
  const hear = (words: string): Heard => {
    const each = { words, at: clock, turn: next() };
    heard.push(each);
    return each;
  };
  const { announce, withdraw } = createAnnouncementQueue({
    setAttribute: () => undefined,
    get textContent() { return shown; },
    set textContent(text: string | null) {
      writes.push(text ?? '');
      // The same words written over themselves change nothing, so they are not read again.
      if (text === shown) return;
      shown = text ?? '';
      if (shown !== '') hear(shown);
    },
  }, (callback, ms) => { due = { at: clock + ms, callback }; });
  const pass = (ms: number) => {
    const until = clock + ms;
    while (due !== null && due.at <= until) {
      const { at, callback } = due;
      due = null;
      clock = at;
      callback();
    }
    if (until !== Infinity) clock = until;
  };

  const make = () => ({
    saver: createSaver({
      store: { getState: () => STATE, saved: () => true, changed: () => false },
      announce,
      withdraw,
      decode: () => Promise.reject(new Error('no image here')),
      download: () => undefined,
      now: () => new Date(0),
      saveProject: () => Promise.resolve({ ok: true, bytes: new Uint8Array() }),
    }),
    exporter: createExporter({
      store: { getState: () => { throw new Error('the stand-in job reads no store'); } },
      announce,
      withdraw,
      canPlay: () => true,
      enterDraft: () => true,
      run: () => new Promise((resolve) => { end = resolve; }),
      download: () => undefined,
      now: () => new Date(0),
    }),
  });
  let end: (answer: ExportAnswer) => void = () => undefined;
  let parts: ReturnType<typeof make> | null = null;
  let running: Promise<void> | null = null;
  /** Another feature speaks: an export starts, and at the next is cancelled. */
  const other = async (what: Other) => {
    if (what === 'undo' || what === 'redo') announce(what === 'undo' ? 'Undo' : 'Redo');
    else if (what === 'essential') announce('Must be heard', 'polite', { essential: true });
    else if (what === 'field') announce(WORDS.gestureOpen, 'polite', { essential: true });
    else {
      const { saver, exporter } = (parts ??= make());
      if (what === 'saved') await saver.save();
      else if (what === 'stopped') saver.stopped();
      else if (running === null) running = exporter.start();
      else {
        exporter.cancel();
        end({ kind: 'cancelled' });
        await running;
        running = null;
      }
    }
  };

  return {
    heard,
    writes,
    announce,
    withdraw,
    hear,
    next,
    pass,
    other,
    now: () => clock,
    /** Whether a message holds the region. */
    held: () => due !== null,
    /** Turns the clock to the end of the message showing, if one is. */
    turn: () => { if (due !== null) pass(due.at - clock); },
  };
}

/** The feature's own last word: with no more pressed and the queue run out, what is wrong with it, if anything. */
export function wrongLast(happened: readonly Happened[], heard: readonly Heard[]): string[] {
  const last = happened.filter((each) => !each.silent).at(-1);
  if (last === undefined) return heard.length === 0 ? [] : ['heard before anything happened'];
  // Given up unheard, it is not owed: what was heard before it is still true of what it was of.
  if (happened.slice(happened.indexOf(last) + 1).some((each) => each.outdates(last))) return [];
  const words = heard.at(-1)?.words ?? 'nothing';
  return words === last.words ? [] : [`last heard "${words}"; true: "${last.words}"`];
}

/**
 * What is wrong with what was heard of the feature: heard too often, too early, out of its order or once out of date;
 * or never heard, though nothing since made it out of date and the same was not told again while it waited. With how
 * long the last of it waited.
 */
export function judge(happened: readonly Happened[], heard: readonly Heard[]) {
  const wrong: string[] = [];
  const told = new Set<Happened>();
  let before = happened.length;
  for (const each of [...heard].reverse()) {
    do before -= 1;
    while (before >= 0 && !(happened[before]?.words === each.words && (happened[before]?.turn ?? 0) <= each.turn));
    const match = happened[before];
    if (match === undefined) { wrong.push(`"${each.words}" heard too often, too early or out of its order`); break; }
    told.add(match);
    if (happened.some((later) => later.turn > match.turn && later.turn < each.turn && later.outdates(match))) {
      wrong.push(`"${each.words}" heard once out of date`);
    }
  }
  for (const [index, each] of happened.entries()) {
    const givesWay = (later: Happened) =>
      later.run === each.run && (later.outdates(each) || later.words === each.words);
    if (each.silent || told.has(each) || happened.slice(index + 1).some(givesWay)) continue;
    wrong.push(`"${each.words}" never heard`);
  }
  const last = happened.filter((each) => told.has(each)).at(-1);
  return { wrong, waited: Math.max(0, (heard.at(-1)?.at ?? 0) - (last?.at ?? 0)) };
}

/** None, one or four routine messages after a step; and the milliseconds after it (`Infinity`: the queue runs out). */
export const ROUTINE = [0, 1, 4] as const;
export const PAUSES = [0, 700, HOLD_MS, Infinity] as const;

/** Every list of `length` drawn from `values`. */
export const everyOf = (values: readonly number[], length: number): number[][] => (length === 0
  ? [[]]
  : everyOf(values, length - 1).flatMap((before) => values.map((value) => [...before, value])));

/** The lists of `length` that hold one of `values` throughout. */
export const sameThroughout = (values: readonly number[], length: number): number[][] =>
  values.map((value) => new Array<number>(length).fill(value));
