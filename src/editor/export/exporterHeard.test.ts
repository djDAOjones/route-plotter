// CORE-08 stage 3: what a screen-reader user has heard of exports is never at odds with what the exporter is doing
// (WCAG 4.1.3). A walk over the real exporter (exporterLogic.ts, point 11) and the page's real queue (announce.ts),
// with a clock the test turns: every sequence of up to four of the exporter's steps, and every one of five and six with
// the same edits after each step, started with the region quiet or another message showing.
//
// The exporter's states and every way between them, `NEXT` below: at rest (nothing yet, or the last export's ending:
// done, cancelled, refused or failed) an export starts, or is refused with nothing to play; running, it is cancelled,
// finishes, fails, makes a video the browser will not download, or is asked for again, which is refused and leaves it
// running. So every ending is followed by a start again, and by a refusal, somewhere in the walk.
//
// After each sequence no more is pressed and the queue runs out. Then:
// (a) each start and each ending was heard once, unless the same news came again while its words still waited: then
//     the later telling is the one heard. When the queue runs out between steps, each was heard, with no exception.
// (b) the last thing heard of exports is the last thing that happened, so it agrees with the exporter's state.
// (c) nothing was heard more often than it happened, and all of it in the order it happened.
// (d) the last of it was heard within `BOUND_MS` of its happening.
import { describe, expect, it } from 'vitest';
import { createAnnouncementQueue, HOLD_MS, MAX_WAITING } from '../kit/announce';
import { EXPORT_WORDS, ExportRefusal, type ExportAnswer, type ExportRequest } from './exportJob';
import { createExporter, EXPORTER_WORDS } from './exporterLogic';

type Step = 'start' | 'nothing' | 'cancel' | 'finish' | 'fail' | 'blocked' | 'again';
const NEXT: Readonly<Record<'atRest' | 'running', readonly Step[]>> = {
  atRest: ['start', 'nothing'],
  running: ['cancel', 'finish', 'fail', 'blocked', 'again'],
};
const runningAfter = (step: Step): boolean => step === 'start' || step === 'again';

/** Every sequence of `length` steps the exporter can be taken through from rest. */
function sequences(length: number): Step[][] {
  let all: Step[][] = [[]];
  for (let index = 0; index < length; index += 1) {
    all = all.flatMap((steps) => {
      const last = steps.at(-1);
      return NEXT[last !== undefined && runningAfter(last) ? 'running' : 'atRest'].map((step) => [...steps, step]);
    });
  }
  return all;
}

/** Every way to put none, one or four edits after each of `length` steps. */
const EDITS = [0, 1, 4] as const;
const editings = (length: number): number[][] =>
  length === 0 ? [[]] : editings(length - 1).flatMap((before) => EDITS.map((edits) => [...before, edits]));

/** How the walk goes: what shows before it, the time after each step, and what else an export tells. */
interface Way {
  readonly showing: boolean;
  /** Milliseconds after each step; `Infinity` lets the queue run out. */
  readonly pause: number;
  /** Each start takes the other format, so its words differ from the last one's. */
  readonly otherFormat: boolean;
  /** Each export rounds its size and tells 25%, so its own other messages wait too. */
  readonly talkative: boolean;
}
const EITHER = [true, false] as const;
const WAYS: readonly Way[] = EITHER.flatMap((showing) => [0, 700, HOLD_MS, Infinity].flatMap((pause) =>
  EITHER.flatMap((otherFormat) => EITHER.map((talkative) => ({ showing, pause, otherFormat, talkative })))));

/**
 * The most the walk's last news waits (d), 16 s: the message showing, the edits that may wait, then the start, the size
 * notice, the second press and one older ending. An older ending in other words, still unheard, would add its hold.
 */
const BOUND_MS = HOLD_MS * (1 + MAX_WAITING + 4);

const FROM = { width: 1921, height: 1081 };
const TO = { width: 1920, height: 1080 };
const ROUNDING = { from: FROM, to: TO, words: EXPORT_WORDS.rounded(FROM, TO) };

/** One thing that happened to an export, or was heard of one. */
interface News { readonly words: string; readonly at: number }

/** Takes a new exporter on a new queue through `steps`; what happened, what was heard, and where it ended. */
async function walk(steps: readonly Step[], edits: readonly number[], way: Way) {
  let clock = 0;
  let due: { readonly at: number; readonly callback: () => void } | null = null;
  let shown = '';
  const heard: News[] = [];
  const queue = createAnnouncementQueue({
    setAttribute: () => undefined,
    get textContent() { return shown; },
    set textContent(text: string | null) {
      // The same words written over themselves are not read again: heard once, for the later of the two.
      if (text === shown) heard.pop();
      shown = text ?? '';
      if (shown !== '') heard.push({ words: shown, at: clock });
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

  let end: (answer: ExportAnswer) => void = () => undefined;
  let request: ExportRequest | null = null;
  let playable = true;
  let blocked = false;
  let ending: Promise<void> = Promise.resolve();
  let format: 'mp4' | 'webm' = 'mp4';
  const exporter = createExporter({
    store: { getState: () => { throw new Error('the stand-in job reads no store'); } },
    announce: queue.announce,
    withdraw: queue.withdraw,
    canPlay: () => playable,
    run: (asked) => new Promise((resolve) => { request = asked; end = resolve; }),
    download: () => { if (blocked) throw new Error('blocked'); },
    now: () => new Date(Date.UTC(2026, 11, 22) + clock),
  });

  const happened: News[] = [];
  const take = async (step: Step) => {
    if (step === 'start') {
      if (way.otherFormat) format = format === 'mp4' ? 'webm' : 'mp4';
      ending = exporter.start(format);
      if (way.talkative) {
        request?.onRounded?.(ROUNDING);
        request?.onProgress?.(25);
      }
      return EXPORTER_WORDS.started(format === 'mp4' ? 'MP4' : 'WebM');
    }
    if (step === 'again') {
      await exporter.start();
      return EXPORTER_WORDS.alreadyRunning;
    }
    if (step === 'nothing') {
      playable = false;
      await exporter.start();
      playable = true;
    } else {
      if (step === 'cancel') exporter.cancel();
      blocked = step === 'blocked';
      if (step === 'cancel') end({ kind: 'cancelled' });
      else if (step === 'fail') end({ kind: 'failed', error: new ExportRefusal(EXPORT_WORDS.pictureFailed) });
      else end({ kind: 'done', bytes: new Uint8Array(), mimeType: 'video/mp4', frames: 1, size: TO, rounded: null });
      await ending;
    }
    const { status } = exporter.read();
    if (status.kind === 'refused') return EXPORTER_WORDS.refused(status.words);
    return status.kind === 'done' || status.kind === 'cancelled' ? status.words : status.kind;
  };

  if (way.showing) queue.announce('Skipped to start');
  for (const [index, step] of steps.entries()) {
    const at = clock;
    happened.push({ words: await take(step), at });
    for (let edit = 0; edit < (edits[index] ?? 0); edit += 1) queue.announce(edit % 2 === 0 ? 'Undo' : 'Redo');
    pass(way.pause);
  }
  pass(Infinity);
  const others = ['Skipped to start', 'Undo', 'Redo', ROUNDING.words];
  const ofExports = heard.filter(({ words }) => !others.includes(words) && !words.startsWith('Exporting '));
  return { happened, heard, ofExports, status: exporter.read().status.kind };
}

/** Whether `later` is the same news as `earlier` told again: the same words, or another start. */
const again = (earlier: News, later: News): boolean =>
  earlier.words === later.words || (earlier.words.startsWith('Starting ') && later.words.startsWith('Starting '));

type Walked = Awaited<ReturnType<typeof walk>>;

/** What is wrong with a walk, by the rules (a) to (c) at the top; and how long its last news waited, for (d). */
function judge({ happened, heard, ofExports, status }: Walked, steps: readonly Step[], way: Way) {
  const wrong: string[] = [];
  const last = happened.at(-1);
  const lastHeard = ofExports.at(-1);
  if (lastHeard?.words !== last?.words) wrong.push('b: the last heard is not the last that happened');
  const step = steps.at(-1);
  const wanted = step === undefined ? 'idle' : ({
    start: 'running', again: 'running', cancel: 'cancelled', finish: 'done', fail: 'refused', blocked: 'refused',
    nothing: 'refused',
  } as const)[step];
  if (status !== wanted) wrong.push(`the exporter is ${status}, not ${wanted}`);
  // Each thing heard is put to the latest thing that happened it can be, from the last back, so in order.
  const told = new Set<number>();
  let before = happened.length;
  for (const each of [...ofExports].reverse()) {
    do before -= 1; while (before >= 0 && happened[before]?.words !== each.words);
    if (before < 0) { wrong.push(`c: "${each.words}" heard too often, or out of its order`); break; }
    told.add(before);
  }
  for (const [index, each] of happened.entries()) {
    if (told.has(index)) continue;
    const toldLater = happened.slice(index + 1).some((later) => again(each, later));
    if (way.pause === Infinity || !toldLater) wrong.push(`a: "${each.words}" never heard`);
  }
  if (way.talkative && steps.includes('start') && way.pause === Infinity) {
    const sizes = heard.filter(({ words }) => words === ROUNDING.words).length;
    const starts = steps.filter((each) => each === 'start').length;
    if (sizes !== starts) wrong.push(`a: ${String(sizes)} size notices heard of ${String(starts)}`);
  }
  return { wrong, waited: Math.max(0, (lastHeard?.at ?? Infinity) - (last?.at ?? 0)) };
}

/** Walks every sequence with each of `editing`'s edits in every way: the faults, how many walks, the longest wait. */
async function walkAll(lengths: readonly number[], editing: (length: number) => readonly (readonly number[])[]) {
  const faults: string[] = [];
  let walks = 0;
  let longest = 0;
  for (const length of lengths) {
    for (const steps of sequences(length)) {
      for (const edits of editing(length)) {
        for (const way of WAYS) {
          walks += 1;
          const { wrong, waited } = judge(await walk(steps, edits, way), steps, way);
          if (wrong.length > 0) {
            const which = steps.map((step, index) => `${step}+${String(edits[index])}`).join(' ');
            faults.push(`${which} ${JSON.stringify(way)}: ${wrong.join('; ')}`);
          }
          longest = Math.max(longest, waited);
        }
      }
    }
  }
  return { faults, walks, longest };
}

describe('Export video, as it is heard (CORE-08 stage 3)', () => {
  it('every sequence of up to four steps, with none, one or four edits after each', async () => {
    const { faults, walks, longest } = await walkAll([1, 2, 3, 4], editings);
    expect(walks).toBe(177600);
    expect(faults.slice(0, 20)).toEqual([]);
    expect(longest).toBe(BOUND_MS); // reached, so the bound is no looser than it need be
  }, 60000);

  it('every sequence of five and six steps, with the same edits after each', async () => {
    const same = (length: number) => EDITS.map((edits) => new Array<number>(length).fill(edits));
    const { faults, walks, longest } = await walkAll([5, 6], same);
    expect(walks).toBe(69984);
    expect(faults.slice(0, 20)).toEqual([]);
    expect(longest).toBe(BOUND_MS); // reached, so the bound is no looser than it need be
  }, 60000);
});
