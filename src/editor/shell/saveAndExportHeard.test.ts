// CORE-08 stage 3, where Save (CORE-07) and Export video meet: what a screen-reader user last heard of either is never
// at odds with what it last did (WCAG 4.1.3), whatever the other is saying. A walk over the real saver (saveLogic.ts,
// point 6), the real exporter (exporterLogic.ts, point 11) and the page's real queue (announce.ts), with a clock the
// test turns. The job, the file's making, the Save window and the download are stand-ins the test settles.
//
// Save's steps, from any state: a save stopped by a refused text, or made (`MAIN`); and, in the wider walk, made with
// newer changes left in the editor, cancelled in the browser's Save window, refused (heard at once, by its alert), or
// stopped by a press while an older save is still being made. The exporter's: at rest it starts, or is refused with
// nothing to play; running, it is cancelled, finishes or fails.
//
// After each sequence no more is pressed and the queue runs out. Then, for Save and for Export video apart:
// (a) nothing is heard more often than it happened, and all of it in the order it happened.
// (b) the last thing heard of it is the last thing that happened to it. One exception, counted: a save refused, by its
//     alert, while the region still shows an older result (2 s), and then the same result again before that has gone:
//     the queue does not write words over themselves, so the alert is the last heard. No such walk ends on "Project
//     saved" when it was not; and the page says "Saving project…" as each save after the refusal starts (Save.tsx).
// (c) when the queue runs out between steps, each thing that happened was heard.
// (d) the last of it was heard within the walk's bound of its happening.
import { describe, expect, it } from 'vitest';
import type { Saved } from '../../adapters/io/save';
import { newScene } from '../../core/model/scene';
import { EXPORT_WORDS, ExportRefusal, type ExportAnswer, type ExportRequest } from '../export/exportJob';
import { createExporter, EXPORTER_WORDS } from '../export/exporterLogic';
import { createAnnouncementQueue, HOLD_MS, MAX_WAITING } from '../kit/announce';
import { createStore } from '../store/store';
import { createSaver, SAVE_WORDS } from './saveLogic';

type SaveStep = 'stopped' | 'saved' | 'newer' | 'windowCancelled' | 'refused' | 'stoppedDuring';
type ExportStep = 'start' | 'nothing' | 'cancel' | 'finish' | 'fail';
type Step = SaveStep | ExportStep;
const AT_REST: readonly ExportStep[] = ['start', 'nothing'];
const RUNNING: readonly ExportStep[] = ['cancel', 'finish', 'fail'];
const MAIN: readonly SaveStep[] = ['stopped', 'saved'];
const ALL: readonly SaveStep[] = [...MAIN, 'newer', 'windowCancelled', 'refused', 'stoppedDuring'];
const isOfExport = (step: Step): step is ExportStep => [...AT_REST, ...RUNNING].some((each) => each === step);

/** What each of Save's steps leaves true, in the words that say it: the last of Save heard must be these. */
const SAVE_TRUTH: Readonly<Record<SaveStep, string>> = {
  stopped: SAVE_WORDS.stopped,
  saved: SAVE_WORDS.saved,
  newer: SAVE_WORDS.savedNewer,
  windowCancelled: SAVE_WORDS.cancelled,
  refused: SAVE_WORDS.refused,
  stoppedDuring: SAVE_WORDS.stopped,
};

/** Every sequence of `length` steps, Save's drawn from `ofSave`. */
function sequences(length: number, ofSave: readonly SaveStep[]): Step[][] {
  let all: { readonly steps: Step[]; readonly running: boolean }[] = [{ steps: [], running: false }];
  for (let index = 0; index < length; index += 1) {
    all = all.flatMap(({ steps, running }) => [...ofSave, ...(running ? RUNNING : AT_REST)].map((step) => ({
      steps: [...steps, step],
      running: isOfExport(step) ? step === 'start' : running,
    })));
  }
  return all.map(({ steps }) => steps);
}

/** None, one or four routine messages after a step: every way over `length` steps, or the same after each. */
const ROUTINE = [0, 1, 4] as const;
const everyWay = (length: number): number[][] =>
  length === 0 ? [[]] : everyWay(length - 1).flatMap((before) => ROUTINE.map((count) => [...before, count]));
const sameAfterEach = (length: number): number[][] => ROUTINE.map((count) => new Array<number>(length).fill(count));

/** How a walk goes: whether a message shows before it, and the milliseconds after each step (`Infinity`: runs out). */
interface Way { readonly showing: boolean; readonly pause: number }
const WAYS: readonly Way[] = [true, false].flatMap((showing) =>
  [0, 700, HOLD_MS, Infinity].map((pause) => ({ showing, pause })));

/**
 * The most the last news of either feature waits (d), 16 s, reached: the message showing, the three routine ones that
 * may wait, and four of the other's or its own (for Save, an export's start and size and two endings). Each further
 * ending of an export in other words, still unheard, would add its 2 s; Save never adds more than one message.
 */
const BOUND_MS = HOLD_MS * (1 + MAX_WAITING + 4);

const nextId = () => 'an id';
const STATE = createStore({ project: { scene: newScene(nextId), images: [] }, nextId }).getState();
const MADE: Saved = { ok: true, bytes: new Uint8Array() };
const REFUSED: Saved = { ok: false, refusal: { reason: 'unsafe', message: 'Refused.' } };
const SIZE = { width: 1920, height: 1080 };
const ODD = { width: 1921, height: 1080 };
const ROUNDING = { from: ODD, to: SIZE, words: EXPORT_WORDS.rounded(ODD, SIZE) };

/** One thing that happened, or was heard. */
interface News { readonly words: string; readonly at: number }

/** A new saver and exporter on one new queue: `take` does a step, `pass` turns the clock, `heard` is what was read. */
function page() {
  let clock = 0;
  let due: { readonly at: number; readonly callback: () => void } | null = null;
  let shown = '';
  let written: News | null = null;
  const heard: News[] = [];
  const queue = createAnnouncementQueue({
    setAttribute: () => undefined,
    get textContent() { return shown; },
    set textContent(text: string | null) {
      // The same words written over themselves are not read again: heard once, for the later of the two.
      if (text === shown && written !== null) heard.splice(heard.lastIndexOf(written), 1);
      shown = text ?? '';
      written = { words: shown, at: clock };
      if (shown !== '') heard.push(written);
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

  let changed = false;
  let answer: Saved = MADE;
  let windowCancelled = false;
  const saver = createSaver({
    store: { getState: () => STATE, saved: () => true, changed: () => changed },
    announce: queue.announce,
    withdraw: queue.withdraw,
    decode: () => Promise.reject(new Error('no image here')),
    download: () => undefined,
    now: () => new Date(0),
    askPlace: () => (windowCancelled ? Promise.reject(new DOMException('', 'AbortError')) : null),
    saveProject: () => Promise.resolve(answer),
  });

  let end: (ended: ExportAnswer) => void = () => undefined;
  let request: ExportRequest | null = null;
  let playable = true;
  let ending: Promise<void> = Promise.resolve();
  const exporter = createExporter({
    store: { getState: () => { throw new Error('the stand-in job reads no store'); } },
    announce: queue.announce,
    withdraw: queue.withdraw,
    canPlay: () => playable,
    run: (asked) => new Promise((resolve) => { request = asked; end = resolve; }),
    download: () => undefined,
    now: () => new Date(Date.UTC(2026, 11, 22) + clock),
  });

  const save = async (step: SaveStep) => {
    if (step === 'stopped') {
      saver.stopped();
      return;
    }
    changed = step === 'newer';
    answer = step === 'refused' ? REFUSED : MADE;
    windowCancelled = step === 'windowCancelled';
    const saving = saver.save();
    if (step === 'stoppedDuring') saver.stopped();
    await saving;
    if (saver.read().refusal !== null) heard.push({ words: SAVE_WORDS.refused, at: clock }); // Save.tsx's alert
  };
  /** Does one step of the export's; gives back the words that tell it. */
  const exporting = async (step: ExportStep) => {
    if (step === 'start') {
      ending = exporter.start();
      request?.onRounded?.(ROUNDING);
      request?.onProgress?.(25);
      return EXPORTER_WORDS.started('MP4');
    }
    if (step === 'nothing') {
      playable = false;
      await exporter.start();
      playable = true;
    } else {
      if (step === 'cancel') exporter.cancel();
      if (step === 'cancel') end({ kind: 'cancelled' });
      else if (step === 'fail') end({ kind: 'failed', error: new ExportRefusal(EXPORT_WORDS.pictureFailed) });
      else end({ kind: 'done', bytes: new Uint8Array(), mimeType: 'video/mp4', frames: 1, size: SIZE, rounded: null });
      await ending;
    }
    const { status } = exporter.read();
    if (status.kind === 'refused') return EXPORTER_WORDS.refused(status.words);
    return status.kind === 'done' || status.kind === 'cancelled' ? status.words : status.kind;
  };

  return {
    heard,
    pass,
    say: queue.announce,
    take: async (step: Step): Promise<News> => {
      const at = clock;
      if (isOfExport(step)) return { words: await exporting(step), at };
      await save(step);
      return { words: SAVE_TRUTH[step], at };
    },
  };
}

const OF_SAVE = new Set(Object.values(SAVE_TRUTH));
const OF_NEITHER = new Set(['Skipped to start', 'Undo', 'Redo', ROUNDING.words, EXPORTER_WORDS.progress('MP4', 25)]);

/** Whether the last news came again, after a refusal's alert, while the region still showed it: (b)'s one exception. */
function shownStill(last: News, heard: readonly News[]): boolean {
  const shown = heard.filter(({ words }) => words !== SAVE_WORDS.refused).at(-1);
  return heard.at(-1)?.words === SAVE_WORDS.refused && shown?.words === last.words && shown.at > last.at - HOLD_MS;
}

/** What is wrong with what was heard of one feature, by the rules (a) to (c); and how long its last news waited (d). */
function judge(happened: readonly News[], heard: readonly News[], pause: number) {
  const wrong: string[] = [];
  const last = happened.at(-1);
  const lastHeard = heard.at(-1);
  const excepted = last !== undefined && shownStill(last, heard);
  if (lastHeard?.words !== last?.words && !excepted) {
    wrong.push(`b: last heard "${lastHeard?.words ?? 'nothing'}"; last happened "${last?.words ?? 'nothing'}"`);
  }
  // Each thing heard is put to the latest thing that happened it can be, from the last back, so in order.
  let told = 0;
  let before = happened.length;
  for (const each of [...heard].reverse()) {
    do before -= 1; while (before >= 0 && happened[before]?.words !== each.words);
    if (before < 0) { wrong.push(`a: "${each.words}" heard too often, or out of its order`); break; }
    told += 1;
  }
  const all = happened.length;
  if (pause === Infinity && told !== all) wrong.push(`c: ${String(told)} heard of ${String(all)}`);
  return { wrong, excepted, waited: Math.max(0, (lastHeard?.at ?? 0) - (last?.at ?? 0)) };
}

/** Walks every sequence in every way: the faults, how many walks, and the longest wait of each feature's last news. */
async function walkAll(all: readonly Step[][], routine: (length: number) => readonly (readonly number[])[]) {
  const faults: string[] = [];
  let walks = 0;
  let excepted = 0;
  const longest = { save: 0, exports: 0 };
  for (const steps of all) {
    for (const counts of routine(steps.length)) {
      for (const way of WAYS) {
        walks += 1;
        const { heard, pass, say, take } = page();
        const save: News[] = [];
        const exports: News[] = [];
        if (way.showing) say('Skipped to start');
        for (const [index, step] of steps.entries()) {
          (isOfExport(step) ? exports : save).push(await take(step));
          for (let each = 0; each < (counts[index] ?? 0); each += 1) say(each % 2 === 0 ? 'Undo' : 'Redo');
          pass(way.pause);
        }
        pass(Infinity);
        const ofSave = judge(save, heard.filter(({ words }) => OF_SAVE.has(words)), way.pause);
        const ofExports = judge(
          exports, heard.filter(({ words }) => !OF_SAVE.has(words) && !OF_NEITHER.has(words)), way.pause,
        );
        if (ofSave.wrong.length > 0 || ofExports.wrong.length > 0) {
          const which = steps.map((step, index) => `${step}+${String(counts[index])}`).join(' ');
          faults.push(`${which} ${JSON.stringify(way)}: ${[...ofSave.wrong, ...ofExports.wrong].join('; ')}`);
        }
        if (ofSave.excepted) excepted += 1;
        longest.save = Math.max(longest.save, ofSave.waited);
        longest.exports = Math.max(longest.exports, ofExports.waited);
      }
    }
  }
  return { faults: faults.slice(0, 20), found: faults.length, walks, excepted, longest };
}

describe('Save and Export video, as they are heard together (CORE-08 stage 3)', () => {
  it('saved among an export’s messages, then Skip to start: "Project saved" is the last of Save', async () => {
    const { heard, pass, say, take } = page();
    await take('start');
    pass(900);
    await take('stopped');
    pass(1200);
    await take('saved');
    pass(700);
    say('Skipped to start');
    pass(200);
    say('Undo');
    say('Redo');
    pass(4000);
    await take('finish');
    pass(Infinity);
    expect(heard.filter(({ words }) => OF_SAVE.has(words)).at(-1)?.words).toBe(SAVE_WORDS.saved);
  });

  it('stopped, saved, stopped again behind a cancelled export: "Project not saved" is the last of Save', async () => {
    const { heard, pass, take } = page();
    await take('start');
    pass(900);
    await take('cancel');
    pass(400);
    await take('stopped');
    pass(1200);
    await take('saved');
    pass(1800);
    await take('stopped');
    pass(Infinity);
    expect(heard.filter(({ words }) => OF_SAVE.has(words)).at(-1)?.words).toBe(SAVE_WORDS.stopped);
  });

  it('every four steps, Save stopped or made, with none, one or four routine messages after each', async () => {
    const { faults, found, ...rest } = await walkAll(sequences(4, MAIN), everyWay);
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 203472, excepted: 0, longest: { save: BOUND_MS, exports: BOUND_MS } });
  }, 60000);

  it('every five steps of those, and every four with all of Save’s endings, the same after each', async () => {
    const all = [...sequences(5, MAIN), ...sequences(4, ALL)];
    const { faults, found, ...rest } = await walkAll(all, sameAfterEach);
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 137880, excepted: 119, longest: { save: 14000, exports: 14000 } });
  }, 60000);
});
