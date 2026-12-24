// CORE-08 stage 3, where Save (CORE-07) and Export video meet: what a screen-reader user last heard of either is never
// at odds with what it last did (WCAG 4.1.3), whatever the other is saying. A walk over the real saver (saveLogic.ts,
// point 6), the real exporter (exporterLogic.ts, point 11) and the page's real queue (announce.ts), with a clock the
// test turns. The job, the file's making, the Save window and the download are stand-ins the test settles.
//
// Save's steps. At rest: a save stopped by a refused text; made; made with newer changes left in the editor; cancelled
// in the browser's Save window; refused, which its alert says at once; or pressed, then stopped while that save is
// still being made. While it is: stopped again; or the older save ends, in each of those four ways, by itself or after
// Save was pressed again and joined it. So the older save ends after the newer press's own result, or as its result.
// That press may also come alone, the save still being made: after a stop it says "Saving project…" through the queue.
// Every new save asked for is heard: "Saving project…", its busy line, in a region of its own (Save.tsx, point 3). In
// the drawn walks and the one of every state, a press is also a step of its own, so that anything may come between it
// and the save's end. The exporter's: at rest it starts, is stopped by a refused text as Save is, or is refused with
// nothing to play; running, it is cancelled, finishes or fails.
//
// After each sequence no more is pressed and the queue runs out. Then, for Save and for Export video apart:
// (a) nothing is heard more often than it happened, before it happened or out of its order; no words are read twice
//     running, unless the region had run out or a new save had been asked for between ("Saving project…" is then
//     said); nothing older than an alert is heard after it; and Export video's stop is not said once its text has been
//     taken by its next press.
// (b) the last thing heard of it is the last thing that happened to it, the region, the alert and Save's busy line
//     taken together. So with no save being made it is a result, and a true one, never "Saving project…" of a save that
//     has ended; and from a new save's asking until it ends or is stopped it is "Saving project…", never an older
//     result. For Save this is asked each time the queue runs out, between steps too. When an older save fails after a
//     later press was stopped, both are true, and either may be last: also when Save is then stopped again, no save
//     asked for between, while the first stop's words, read before the alert, still show (under 2 s). They are not
//     written again, and the alert still says truly that the project is not saved. Such walks are counted
//     (`alertLast`).
// (c) when the queue runs out between steps, each thing that happened was heard.
// (d) the last of it was heard within the walk's bound of its happening.
//
// The walks: with an export's, every four and five of the main steps and every four of all, and every three and four
// with Export video's stop among them; Save alone, every one to
// four of all with every pause; drawn ones of five to twelve steps; and Save alone from every state it and the queue
// can reach, so of any length, which holds (b) for Save beside other features' messages, however rare the sequence
// ((a) on the one way there that is walked).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Saved } from '../../adapters/io/save';
import { newScene } from '../../core/model/scene';
import { EXPORT_WORDS, ExportRefusal, type ExportAnswer, type ExportRequest } from '../export/exportJob';
import { createExporter, EXPORTER_WORDS } from '../export/exporterLogic';
import { createAnnouncementQueue, HOLD_MS, MAX_WAITING } from '../kit/announce';
import { createStore } from '../store/store';
import { createSaver, SAVE_WORDS } from './saveLogic';

type SaveEnd = 'saved' | 'newer' | 'windowCancelled' | 'refused';
type Joined = 'joinedSaved' | 'joinedNewer' | 'joinedCancelled' | 'joinedRefused';
type SaveStep = 'stopped' | SaveEnd | 'stoppedUnderWay' | 'pressed' | 'joined' | Joined;
type ExportStep = 'start' | 'nothing' | 'exportStopped' | 'cancel' | 'finish' | 'fail';
type Step = SaveStep | ExportStep;
const AT_REST: readonly ExportStep[] = ['start', 'nothing'];
/** The same, "Export video" stopped by a refused text among them: in the drawn walks and one of its own. */
const AT_REST_OR_STOPPED: readonly ExportStep[] = [...AT_REST, 'exportStopped'];
const RUNNING: readonly ExportStep[] = ['cancel', 'finish', 'fail'];
const MAIN: readonly SaveStep[] = ['stopped', 'saved'];
const ENDS: readonly SaveEnd[] = ['saved', 'newer', 'windowCancelled', 'refused'];
/** All of Save's steps at rest, but for a press alone; those with it; and (`UNDER_WAY`) while a save is being made. */
const ALL: readonly SaveStep[] = ['stopped', ...ENDS, 'stoppedUnderWay'];
const ALL_AND_PRESSED: readonly SaveStep[] = [...ALL, 'pressed'];
/** A press of Save that joins the one being made, and how that one then ends. */
const JOINED: Readonly<Record<Joined, SaveEnd>> = {
  joinedSaved: 'saved', joinedNewer: 'newer', joinedCancelled: 'windowCancelled', joinedRefused: 'refused',
};
const isJoined = (step: SaveStep): step is Joined => step in JOINED;
const UNDER_WAY: readonly SaveStep[] = [
  'stopped', ...ENDS, 'joinedSaved', 'joinedNewer', 'joinedCancelled', 'joinedRefused',
];
const OF_EXPORT: readonly Step[] = [...AT_REST_OR_STOPPED, ...RUNNING];
/** Those, and a press that joins the one being made with nothing after it: with `ALL_AND_PRESSED`. */
const UNDER_WAY_AND_JOINED: readonly SaveStep[] = [...UNDER_WAY, 'joined'];
const isOfExport = (step: Step): step is ExportStep => OF_EXPORT.includes(step);

/** What each end of a save leaves true, in the words that say it. */
const END_WORDS: Readonly<Record<SaveEnd, string>> = {
  saved: SAVE_WORDS.saved,
  newer: SAVE_WORDS.savedNewer,
  windowCancelled: SAVE_WORDS.cancelled,
  refused: SAVE_WORDS.refused,
};

/** Whether an export runs, and whether a save is still being made: which steps can come next. */
interface Now { readonly running: boolean; readonly underWay: boolean }
/** Which of the export's steps at rest a walk takes; null, and it takes none of its steps at all. */
type OfExport = readonly ExportStep[] | null;
const nextSteps = ({ running, underWay }: Now, ofSave: readonly SaveStep[], ofExport: OfExport): readonly Step[] => [
  ...(!underWay ? ofSave : ofSave === ALL_AND_PRESSED ? UNDER_WAY_AND_JOINED : UNDER_WAY),
  ...(ofExport === null ? [] : running ? RUNNING : ofExport),
];
const UNDER_WAY_AFTER: readonly Step[] = ['stoppedUnderWay', 'pressed', 'joined'];
const after = ({ running, underWay }: Now, step: Step): Now => (isOfExport(step)
  ? { running: step === 'start', underWay }
  : { running, underWay: UNDER_WAY_AFTER.includes(step) || (step === 'stopped' && underWay) });
const NOW: Now = { running: false, underWay: false };

/** Every sequence of `length` steps, those at rest drawn from `ofSave` and `ofExport`. */
function sequences(length: number, ofSave: readonly SaveStep[], ofExport: OfExport = AT_REST): Step[][] {
  let all: { readonly steps: Step[]; readonly now: Now }[] = [{ steps: [], now: NOW }];
  for (let index = 0; index < length; index += 1) {
    all = all.flatMap(({ steps, now }) => nextSteps(now, ofSave, ofExport).map((step) => ({
      steps: [...steps, step],
      now: after(now, step),
    })));
  }
  return all.map(({ steps }) => steps);
}

/** Every list of `length` drawn from `values`; and the lists of `length` that hold one of them throughout. */
const everyOf = (values: readonly number[], length: number): number[][] => (length === 0
  ? [[]]
  : everyOf(values, length - 1).flatMap((before) => values.map((value) => [...before, value])));
const sameThroughout = (values: readonly number[], length: number): number[][] =>
  values.map((value) => new Array<number>(length).fill(value));

/** None, one or four routine messages after a step. */
const ROUTINE = [0, 1, 4] as const;
/** The milliseconds after a step (`Infinity`: the queue runs out). */
const PAUSES = [0, 700, HOLD_MS, Infinity] as const;
/** One walk: its steps, the routine messages and the pause after each, and whether a message shows before it. */
interface Walk {
  readonly steps: readonly Step[];
  readonly counts: readonly number[];
  readonly pauses: readonly number[];
  readonly showing: boolean;
}
type Lists = (values: readonly number[], length: number) => number[][];

/** Walks `all`, the routine messages and the pauses after the steps each given by its own rule, quiet and showing. */
function* walksOf(all: readonly Step[][], routine: Lists, pausing: Lists): Generator<Walk> {
  for (const steps of all) {
    for (const counts of routine(ROUTINE, steps.length)) {
      for (const pauses of pausing(PAUSES, steps.length)) {
        for (const showing of [true, false]) yield { steps, counts, pauses, showing };
      }
    }
  }
}
/** Every pause after each step but the last, after which the queue runs out in any case. */
const everyPause: Lists = (values, length) => everyOf(values, length - 1).map((pauses) => [...pauses, Infinity]);

/**
 * `walks` without those that let the queue run out before the end with no save being made: from there everything is as
 * at the start, so what follows is a shorter walk, and is walked as one.
 */
function* withoutFreshStarts(walks: Iterable<Walk>): Generator<Walk> {
  for (const walk of walks) {
    let now = NOW;
    const fresh = walk.steps.slice(0, -1).some((step, index) => {
      now = after(now, step);
      return walk.pauses[index] === Infinity && !now.underWay;
    });
    if (!fresh) yield walk;
  }
}

/** So many walks of five to twelve steps, all of Save's among the export's, each choice drawn with a fixed seed. */
function* drawn(howMany: number): Generator<Walk> {
  // 720,720 numbers, a multiple of every number of choices below (3, 4, 10 and 13), so each choice has as many of them.
  const pick = fc.nat({ max: 720719 });
  const one = fc.array(fc.tuple(pick, pick, pick), { minLength: 5, maxLength: 12, size: 'max' });
  for (const [index, choices] of fc.sample(one, { seed: 8, numRuns: howMany }).entries()) {
    let now = NOW;
    const steps = choices.map(([choice]) => {
      const next = nextSteps(now, ALL_AND_PRESSED, AT_REST_OR_STOPPED);
      const step = next[choice % next.length] ?? 'stopped';
      now = after(now, step);
      return step;
    });
    const counts = choices.map(([, choice]) => ROUTINE[choice % ROUTINE.length] ?? 0);
    const pauses = choices.map(([, , choice]) => PAUSES[choice % PAUSES.length] ?? 0);
    yield { steps, counts, pauses, showing: index % 2 === 0 };
  }
}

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

/**
 * A new saver and exporter on one new queue: `take` does a step, `pass` turns the clock, `heard` is what was read, the
 * alert with the region. `save` and `exports` hold what happened to each, Save's in the order of the presses.
 */
function page() {
  let clock = 0;
  let due: { readonly at: number; readonly callback: () => void } | null = null;
  let shown = '';
  let turning = false;
  /** The words read last, until the region runs out. */
  let readLast = '';
  const heard: News[] = [];
  const readTwice: string[] = [];
  /** Every text the queue wrote, a clear and the same words over themselves among them. */
  const writes: string[] = [];
  const queue = createAnnouncementQueue({
    setAttribute: () => undefined,
    get textContent() { return shown; },
    set textContent(text: string | null) {
      writes.push(text ?? '');
      // The same words written over themselves change nothing, so they are not read again.
      if (text === shown) return;
      shown = text ?? '';
      if (shown === '') {
        if (turning) readLast = '';
        return;
      }
      if (shown === readLast) readTwice.push(`a: "${shown}" read twice running`);
      readLast = shown;
      if (corrected && shown === EXPORTER_WORDS.stopped) late.push('a: Export video’s stop said, its text taken');
      heard.push({ words: shown, at: clock });
    },
  }, (callback, ms) => { due = { at: clock + ms, callback }; });
  const pass = (ms: number) => {
    const until = clock + ms;
    turning = true;
    while (due !== null && due.at <= until) {
      const { at, callback } = due;
      due = null;
      clock = at;
      callback();
    }
    turning = false;
    if (until !== Infinity) clock = until;
  };

  let changed = false;
  let ending: SaveEnd | null = null;
  let settle: (how: SaveEnd) => void = () => undefined;
  const saver = createSaver({
    store: { getState: () => STATE, saved: () => true, changed: () => changed },
    announce: queue.announce,
    withdraw: queue.withdraw,
    decode: () => Promise.reject(new Error('no image here')),
    download: () => undefined,
    now: () => new Date(0),
    // A save that ends at once is downloaded; one still being made waits in the browser's Save window.
    askPlace: () => (ending !== null && ending !== 'windowCancelled' ? null : new Promise((resolve, reject) => {
      settle = (how) => {
        if (how === 'windowCancelled') reject(new DOMException('', 'AbortError'));
        else resolve({ write: () => (how === 'refused' ? Promise.reject(new Error('disk full')) : Promise.resolve()) });
      };
      if (ending !== null) settle(ending);
    })),
    saveProject: () => Promise.resolve(ending === 'refused' ? REFUSED : MADE),
  });
  let underWay: Promise<unknown> | null = null;
  /** The presses stopped since the save being made was last asked for. */
  let stops = 0;
  const save = { happened: [] as News[], last: [] as string[], alertSince: false };
  /** How much had been heard when "Saving project…" last was. */
  let heardBeforeSaving: number | null = null;
  const exports: News[] = [];

  let end: (ended: ExportAnswer) => void = () => undefined;
  let request: ExportRequest | null = null;
  let playable = true;
  /** Whether a text is refused as "Export video" is pressed. */
  let refused = false;
  /** Whether its last press at rest was not stopped; and a stop's words written since: none may be. */
  let corrected = true;
  const late: string[] = [];
  let exported: Promise<void> = Promise.resolve();
  let exporterMade: ReturnType<typeof createExporter> | null = null;
  const exporter = () => (exporterMade ??= createExporter({
    store: { getState: () => { throw new Error('the stand-in job reads no store'); } },
    announce: queue.announce,
    withdraw: queue.withdraw,
    canPlay: () => playable,
    enterDraft: () => !refused,
    run: (asked) => new Promise((resolve) => { request = asked; end = resolve; }),
    download: () => undefined,
    now: () => new Date(Date.UTC(2026, 11, 22) + clock),
  }));

  /** Whether the last save asked for was refused, so its alert is true. */
  let alertTrue = false;
  /** Asks for a new save, whose busy line is said by its own region (Save.tsx, point 3). */
  const press = () => {
    alertTrue = false;
    const asked = saver.save();
    readLast = SAVE_WORDS.saving;
    heardBeforeSaving = heard.length;
    save.last = [SAVE_WORDS.saving];
    save.alertSince = false;
    return asked;
  };
  /** The last thing heard of Save: a result, or, with none since it was said, "Saving project…". */
  const lastOfSave = () => {
    const since = heard.slice(heardBeforeSaving ?? 0).filter(({ words }) => OF_SAVE.has(words)).at(-1);
    return since?.words ?? (heardBeforeSaving === null ? 'nothing' : SAVE_WORDS.saving);
  };
  const stop = () => {
    // Pressed within the 2 s its words show, read before an older save's alert: they are not written again, and the
    // alert is true until a save is next asked for.
    save.alertSince = shown === SAVE_WORDS.stopped && lastOfSave() === SAVE_WORDS.refused && alertTrue;
    saver.stopped();
    if (underWay !== null) stops += 1;
    save.happened.push({ words: SAVE_WORDS.stopped, at: clock });
    save.last = save.alertSince ? [SAVE_WORDS.stopped, SAVE_WORDS.refused] : [SAVE_WORDS.stopped];
  };
  /** Presses Save as one is being made: after a stop that save is the press's own again, which is true and is said. */
  const join = async () => {
    if (stops > 0) {
      save.happened.push({ words: SAVE_WORDS.saving, at: clock });
      readLast = '';
    }
    stops = 0;
    save.last = [SAVE_WORDS.saving];
    save.alertSince = false;
    await saver.save();
  };
  const saving = async (step: SaveStep) => {
    if (step === 'stoppedUnderWay' || step === 'pressed') underWay = press();
    if (step === 'pressed') return;
    if (step === 'joined') {
      await join();
      return;
    }
    if (step === 'stopped' || step === 'stoppedUnderWay') {
      stop();
      return;
    }
    save.alertSince = false;
    const how = isJoined(step) ? JOINED[step] : step;
    changed = how === 'newer';
    if (isJoined(step)) {
      await join();
    }
    if (underWay === null) {
      ending = how;
      await press();
      ending = null;
    } else {
      settle(how);
      await underWay;
      underWay = null;
    }
    const news = { words: END_WORDS[how], at: clock };
    if (how === 'refused') { // Save.tsx's alert, new each time
      heard.push(news);
      readLast = news.words;
      alertTrue = true;
    }
    // An older save that ends well after a later press was stopped is not said (CORE-08.A26). One that fails is, and
    // its place among the presses is before the stops.
    if (stops === 0 || how === 'refused') save.happened.splice(save.happened.length - stops, 0, news);
    save.last = stops === 0 ? [news.words] : [SAVE_WORDS.stopped, ...(how === 'refused' ? [news.words] : [])];
    stops = 0;
  };
  /** Does one step of the export's; gives back the words that tell it. */
  const exporting = async (step: ExportStep) => {
    if (AT_REST_OR_STOPPED.includes(step)) corrected = step !== 'exportStopped';
    if (step === 'exportStopped') {
      refused = true;
      await exporter().start();
      refused = false;
      return EXPORTER_WORDS.stopped;
    }
    if (step === 'start') {
      exported = exporter().start();
      request?.onRounded?.(ROUNDING);
      request?.onProgress?.(25);
      return EXPORTER_WORDS.started('MP4');
    }
    if (step === 'nothing') {
      playable = false;
      await exporter().start();
      playable = true;
    } else {
      if (step === 'cancel') exporter().cancel();
      if (step === 'cancel') end({ kind: 'cancelled' });
      else if (step === 'fail') end({ kind: 'failed', error: new ExportRefusal(EXPORT_WORDS.pictureFailed) });
      else end({ kind: 'done', bytes: new Uint8Array(), mimeType: 'video/mp4', frames: 1, size: SIZE, rounded: null });
      await exported;
    }
    const { status } = exporter().read();
    if (status.kind === 'refused') return EXPORTER_WORDS.refused(status.words);
    return status.kind === 'done' || status.kind === 'cancelled' ? status.words : status.kind;
  };

  return {
    heard,
    readTwice,
    late,
    writes,
    save,
    exports,
    pass,
    lastOfSave,
    /** What is wrong with the last heard of Save, once the queue has run out (b). */
    wrongLast: () => (save.last.length === 0 || save.last.includes(lastOfSave())
      ? []
      : [`b: last heard "${lastOfSave()}"; true: "${save.last.join('" or "')}"`]),
    /** Closes the alert, if it is on the page: it tells nothing. */
    close: () => { saver.dismiss(); },
    /** Turns the clock to the end of the message showing, if one is. */
    turn: () => { if (due !== null) pass(due.at - clock); },
    /** Whether a message holds the region, and whether a save is being made, stopped since it was asked for or not. */
    now: () => ({ held: due !== null, making: underWay !== null, stopped: stops > 0, alertTrue }),
    say: queue.announce,
    take: async (step: Step): Promise<void> => {
      const at = clock;
      if (isOfExport(step)) exports.push({ words: await exporting(step), at });
      else await saving(step);
    },
  };
}

const OF_SAVE = new Set<string>([SAVE_WORDS.saving, SAVE_WORDS.stopped, ...Object.values(END_WORDS)]);
const OF_NEITHER = new Set(['Skipped to start', 'Undo', 'Redo', ROUNDING.words, EXPORTER_WORDS.progress('MP4', 25)]);

/** What is wrong with what was heard of one feature, by rules (a) and (c); and how long its last news waited (d). */
function judge(happened: readonly News[], heard: readonly News[], ranOut: boolean) {
  const wrong: string[] = [];
  const lastHeard = heard.at(-1);
  // Each thing heard is put to the latest thing that happened it can be, from the last back, so in order. An alert is
  // heard as it happens, so it is its own; what was heard after it must be of a later press.
  let told = 0;
  let before = happened.length;
  for (const each of [...heard].reverse()) {
    const alert = happened.indexOf(each);
    if (alert === -1) {
      do before -= 1;
      while (before >= 0 && !(happened[before]?.words === each.words && (happened[before]?.at ?? 0) <= each.at));
      if (before < 0) { wrong.push(`a: "${each.words}" heard too often, too early or out of its order`); break; }
    } else if (before < alert) wrong.push('a: older words heard after the alert');
    told += 1;
  }
  const all = happened.length;
  if (ranOut && told !== all) wrong.push(`c: ${String(told)} heard of ${String(all)}`);
  const lastNews = lastHeard !== undefined && happened.includes(lastHeard) ? lastHeard : happened.at(-1);
  return { wrong, waited: Math.max(0, (lastHeard?.at ?? 0) - (lastNews?.at ?? 0)) };
}

/**
 * Walks them all: the faults, how many walks, the longest wait of each feature's last news, and how many end on an
 * alert though Save was stopped again after it, both saying that the project is not saved (b).
 */
async function walkAll(all: Iterable<Walk>) {
  const faults: string[] = [];
  let walks = 0;
  let alertLast = 0;
  const longest = { save: 0, exports: 0 };
  for (const { steps, counts, pauses, showing } of all) {
    walks += 1;
    const { heard, readTwice, late, save, exports, pass, lastOfSave, wrongLast, say, take } = page();
    const wrong: string[] = [];
    if (showing) say('Skipped to start');
    for (const [index, step] of steps.entries()) {
      await take(step);
      for (let each = 0; each < (counts[index] ?? 0); each += 1) say(each % 2 === 0 ? 'Undo' : 'Redo');
      pass(pauses[index] ?? 0);
      if (pauses[index] === Infinity) wrong.push(...wrongLast());
    }
    if (pauses.at(-1) !== Infinity) {
      pass(Infinity);
      wrong.push(...wrongLast());
    }
    const ranOut = pauses.every((pause) => pause === Infinity);
    const ofSave = judge(save.happened, heard.filter(({ words }) => OF_SAVE.has(words)), ranOut);
    if (save.alertSince && lastOfSave() === SAVE_WORDS.refused) alertLast += 1;
    const heardOfExports = heard.filter(({ words }) => !OF_SAVE.has(words) && !OF_NEITHER.has(words));
    const ofExports = judge(exports, heardOfExports, ranOut);
    const lastExport = exports.at(-1)?.words;
    if (heardOfExports.at(-1)?.words !== lastExport) {
      wrong.push(`b: last heard "${heardOfExports.at(-1)?.words ?? 'nothing'}"; true: "${lastExport ?? 'nothing'}"`);
    }
    wrong.push(...ofSave.wrong, ...ofExports.wrong, ...readTwice, ...late);
    if (wrong.length > 0) {
      const which = steps.map((step, index) => `${step}+${String(counts[index])}, ${String(pauses[index])} ms`);
      faults.push(`${showing ? 'showing' : 'quiet'}; ${which.join('; ')}: ${wrong.join('; ')}`);
    }
    longest.save = Math.max(longest.save, ofSave.waited);
    longest.exports = Math.max(longest.exports, ofExports.waited);
  }
  return { faults: faults.slice(0, 20), found: faults.length, walks, alertLast, longest };
}

/** What can happen next while Save alone is walked state by state. */
type Act = SaveStep | keyof typeof OTHERS | 'close' | 'turn';
/** Two routine messages, and one that another feature's author must hear. */
const OTHERS = { undo: 'Undo', redo: 'Redo', essential: 'Skipped to start' } as const;
const isOther = (act: Act): act is keyof typeof OTHERS => act in OTHERS;
const ANY_TIME: readonly Act[] = ['undo', 'redo', 'essential', 'close', 'turn'];

/** Does `acts` on a new page, then lets the queue run out: the state they led to, and what was heard wrong. */
async function reach(acts: readonly Act[]) {
  const { heard, readTwice, writes, save, pass, lastOfSave, wrongLast, say, take, turn, now, close } = page();
  for (const act of acts) {
    if (act === 'turn') turn();
    else if (act === 'close') close();
    else if (isOther(act)) say(OTHERS[act], 'polite', act === 'essential' ? { essential: true, key: act } : {});
    else await take(act);
  }
  const at = now();
  const last = [save.last, save.alertSince];
  const written = writes.length;
  const before = [writes.at(-1), lastOfSave()];
  pass(Infinity);
  const state = JSON.stringify([at, before, writes.slice(written), last]);
  const { wrong } = judge(save.happened, heard.filter(({ words }) => OF_SAVE.has(words)), false);
  return { state, making: at.making, wrong: [...wrongLast(), ...wrong, ...readTwice] };
}

/**
 * Everything that can happen in every state Save and the queue can reach, so sequences of any length. When a thing
 * happens counts only by which message shows, so the clock turns to the end of that one, and no pause is chosen. A
 * state is all that decides what comes next: the text showing, whether it is held, what waits in order (read by letting
 * the queue run out), whether a save is being made and was stopped since, and what was last heard, and may be, of Save.
 */
async function everyState() {
  const seen = new Set<string>();
  const faults: string[] = [];
  let runs = 0;
  let edge: { readonly acts: readonly Act[]; readonly making: boolean }[] = [{ acts: [], making: false }];
  while (edge.length > 0) {
    const next: typeof edge = [];
    for (const { acts, making } of edge) {
      for (const act of [...(making ? UNDER_WAY_AND_JOINED : ALL_AND_PRESSED), ...ANY_TIME]) {
        runs += 1;
        const longer = [...acts, act];
        const reached = await reach(longer);
        if (reached.wrong.length > 0) faults.push(`${longer.join(', ')}: ${reached.wrong.join('; ')}`);
        if (seen.has(reached.state)) continue;
        seen.add(reached.state);
        next.push({ acts: longer, making: reached.making });
      }
    }
    edge = next;
  }
  return { faults: faults.slice(0, 20), found: faults.length, states: seen.size, runs };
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

  it('saved, refused and saved again within 2 s: "Project saved" is the last of Save', async () => {
    const { heard, pass, take } = page();
    await take('saved');
    pass(500);
    await take('refused');
    pass(1000);
    await take('saved');
    pass(Infinity);
    expect(heard).toEqual([
      { words: SAVE_WORDS.saved, at: 0 },
      { words: SAVE_WORDS.refused, at: 500 },
      { words: SAVE_WORDS.saved, at: HOLD_MS },
    ]);
  });

  it('saved, the next stopped then failed, saved again within 2 s: the last of Save is "Project saved"', async () => {
    const { heard, pass, take } = page();
    await take('saved');
    pass(600);
    await take('stoppedUnderWay');
    pass(300);
    await take('refused');
    pass(800);
    await take('saved');
    pass(Infinity);
    expect(heard).toEqual([
      { words: SAVE_WORDS.saved, at: 0 },
      { words: SAVE_WORDS.refused, at: 900 },
      { words: SAVE_WORDS.saved, at: HOLD_MS },
    ]);
  });

  it('stopped, the older save failed, saved, stopped again within 2 s: the last of Save is the stop', async () => {
    const { heard, pass, take } = page();
    await take('stoppedUnderWay');
    pass(300);
    await take('refused');
    pass(300);
    await take('saved');
    pass(300);
    await take('stopped');
    pass(Infinity);
    expect(heard).toEqual([
      { words: SAVE_WORDS.stopped, at: 0 },
      { words: SAVE_WORDS.refused, at: 300 },
      { words: SAVE_WORDS.stopped, at: HOLD_MS },
    ]);
  });

  it('stopped, the older save failed, the next stopped but made within 2 s: the last of Save is the stop', async () => {
    const { heard, pass, take } = page();
    await take('stoppedUnderWay');
    pass(300);
    await take('refused');
    pass(300);
    await take('stoppedUnderWay');
    pass(300);
    await take('saved');
    pass(Infinity);
    expect(heard).toEqual([
      { words: SAVE_WORDS.stopped, at: 0 },
      { words: SAVE_WORDS.refused, at: 300 },
      { words: SAVE_WORDS.stopped, at: HOLD_MS },
    ]);
  });

  it('stopped, the older save failed, stopped again within 2 s: the last of Save is that it is not saved', async () => {
    const { heard, pass, take } = page();
    await take('stoppedUnderWay');
    pass(300);
    await take('refused');
    pass(300);
    await take('stopped');
    pass(Infinity);
    expect(heard).toEqual([
      { words: SAVE_WORDS.stopped, at: 0 },
      { words: SAVE_WORDS.refused, at: 300 },
    ]);
  });

  it('stopped, corrected, pressed again as the older save is made: "Correct the value" is not said after', async () => {
    const { heard, pass, say, take, lastOfSave } = page();
    say('Skipped to start');
    await take('stoppedUnderWay');
    pass(400);
    await take('joined');
    pass(6000);
    expect(lastOfSave()).toBe(SAVE_WORDS.saving);
    await take('newer');
    pass(Infinity);
    expect(heard.map(({ words }) => words)).toEqual(['Skipped to start', SAVE_WORDS.saving, SAVE_WORDS.savedNewer]);
  });

  it('the same, the stop heard before the correction: from the press the last of Save is "Saving…"', async () => {
    const { heard, pass, take, lastOfSave } = page();
    await take('stoppedUnderWay');
    pass(Infinity);
    await take('joined');
    pass(Infinity);
    expect(lastOfSave()).toBe(SAVE_WORDS.saving);
    await take('newer');
    pass(Infinity);
    expect(heard.map(({ words }) => words)).toEqual([SAVE_WORDS.stopped, SAVE_WORDS.saving, SAVE_WORDS.savedNewer]);
  });

  it.each([
    ['saved', SAVE_WORDS.saved],
    ['newer', SAVE_WORDS.savedNewer],
    ['windowCancelled', SAVE_WORDS.cancelled],
  ] as const)('%s, pressed again within 2 s, the same again: that result is the last of Save, not "Saving…"', async (how, words) => {
    const { heard, pass, take, lastOfSave } = page();
    await take(how);
    pass(700);
    await take('pressed');
    expect(lastOfSave()).toBe(SAVE_WORDS.saving);
    pass(300);
    await take(how);
    pass(Infinity);
    expect(lastOfSave()).toBe(words);
    expect(heard).toEqual([{ words, at: 0 }, { words, at: HOLD_MS }]);
  });

  it('every four steps, Save stopped or made, with none, one or four routine messages after each', async () => {
    const { faults, found, ...rest } = await walkAll(walksOf(sequences(4, MAIN), everyOf, sameThroughout));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 203472, alertLast: 0, longest: { save: BOUND_MS, exports: BOUND_MS } });
  }, 60000);

  it('every five steps of those, and every four with all of Save’s endings, the same after each', async () => {
    const all = [...sequences(5, MAIN), ...sequences(4, ALL)];
    const { faults, found, ...rest } = await walkAll(walksOf(all, sameThroughout, sameThroughout));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 154944, alertLast: 17, longest: { save: 14000, exports: 14000 } });
  }, 60000);

  it('every three steps of all, and every four of the main ones, with Export video stopped among them', async () => {
    const all = [...sequences(3, ALL_AND_PRESSED, AT_REST_OR_STOPPED), ...sequences(4, MAIN, AT_REST_OR_STOPPED)]
      .filter((steps) => steps.includes('exportStopped'));
    const { faults, found, ...rest } = await walkAll(walksOf(all, sameThroughout, everyPause));
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 144864, alertLast: 0, longest: { save: 14000, exports: 14000 } });
  }, 60000);

  it('Save alone: up to four results, every pause after each, the same routine messages after each', async () => {
    const all = [1, 2, 3, 4].flatMap((length) => sequences(length, ALL, null));
    const { faults, found, ...rest } = await walkAll(
      withoutFreshStarts(walksOf(all, sameThroughout, everyPause)),
    );
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ walks: 341208, alertLast: 242, longest: { save: 6000, exports: 0 } });
  }, 60000);

  it('longer ones, of five to twelve steps, all of Save’s among the export’s, drawn with a fixed seed', async () => {
    const { faults, found, walks } = await walkAll(drawn(40000));
    expect({ faults, found, walks }).toEqual({ faults: [], found: 0, walks: 40000 });
  }, 60000);

  it('Save alone, however long it goes on: every state it and the queue can reach', async () => {
    const { faults, found, ...rest } = await everyState();
    expect({ faults, found }).toEqual({ faults: [], found: 0 });
    expect(rest).toEqual({ states: 20018, runs: 253353 });
  }, 60000);
});
