// CORE-10 stage 4: what a screen-reader user last heard of Export HTML is the last thing that happened to it (WCAG
// 4.1.3), whatever else is being said. A walk over the real exporter (htmlExporterLogic.ts, point 9) and the page's
// real queue (announce.ts), with a clock the test turns; and beside it the real Export video and the real Save, whose
// job, file and download are stand-ins, telling news of their own through the same queue.
//
// Its steps. At rest, a press makes a page at once, is stopped by a text the page refused, has nothing to play, makes a
// page the browser will not download, or waits for the player. While one waits, another press is told that one is
// running, or the player comes, or it cannot be loaded. Before each step, or after it, nothing else happens, or Export
// video starts and is cancelled, or a save is made, or four edits are told; then the clock is left where it is, or
// turned less than one hold, one hold, or until the queue runs out.
//
// After each sequence nothing more is pressed and the queue runs out. Then:
// (a) the last thing heard of Export HTML is the last that happened, and it was written after the step it tells of: an
//     older copy of the same words does not count. This is asked of each step after which the queue ran out.
// (b) what was heard of it is in the order it happened, and no more often.
// (c) the last of it was heard within `BOUND_MS`.
// (d) the last heard of Export video is still its own last, and "Project saved" is still heard, if there was any.
import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import { createAnnouncementQueue, HOLD_MS, MAX_WAITING } from '../kit/announce';
import { createSaver, SAVE_WORDS } from '../shell/saveLogic';
import { createStore } from '../store/store';
import type { ExportAnswer } from './exportJob';
import { createExporter, EXPORTER_WORDS } from './exporterLogic';
import { createHtmlExporter, HTML_WORDS } from './htmlExporterLogic';

type Step = 'page' | 'stopped' | 'nothing' | 'blocked' | 'waits' | 'again' | 'comes' | 'lost';
const AT_REST: readonly Step[] = ['page', 'stopped', 'nothing', 'blocked', 'waits'];
const WAITING: readonly Step[] = ['again', 'comes', 'lost'];
const waitsAfter = (step: Step | undefined) => step === 'waits' || step === 'again';

/** Every sequence of `length` steps Export HTML can be taken through from rest. */
function sequences(length: number): Step[][] {
  let all: Step[][] = [[]];
  for (let index = 0; index < length; index += 1) {
    all = all.flatMap((steps) =>
      (waitsAfter(steps.at(-1)) ? WAITING : AT_REST).map((step) => [...steps, step]));
  }
  return all;
}

const BESIDES = ['nothing', 'video', 'save', 'edits'] as const;
const PAUSES = [0, 700, HOLD_MS, Infinity] as const;
interface Way {
  /** What else is told with each step. */
  readonly beside: (typeof BESIDES)[number];
  /** Milliseconds after each step; `Infinity` lets the queue run out. */
  readonly pause: number;
  /** Whether that is told before each step, another message showing as the walk begins; or after it, none showing. */
  readonly before: boolean;
}
const WAYS: readonly Way[] = BESIDES.flatMap((beside) =>
  PAUSES.flatMap((pause) => [true, false].map((before) => ({ beside, pause, before }))));

/** The most the last news of these walks waits: the message showing, then as many edits as may wait. */
const BOUND_MS = HOLD_MS * (1 + MAX_WAITING);

const PROJECT = { scene: newScene(() => 'none'), images: [] };
const MADE = { ok: true, bytes: new Uint8Array() } as const;
const ofHtml = (words: string) => /^(?:HTML|Starting HTML|An HTML) /.test(words);
const ofVideo = (words: string) => /^(?:Video|Starting MP4|A video) /.test(words);

/** Takes a new page through `steps` in one way; gives what is wrong with what was heard, and the last news's wait. */
async function walk(steps: readonly Step[], way: Way): Promise<{ wrong: string[]; waited: number }> {
  let clock = 0;
  let due: { readonly at: number; readonly callback: () => void } | null = null;
  let shown = '';
  const heard: { readonly words: string; readonly at: number }[] = [];
  const { announce, withdraw } = createAnnouncementQueue({
    setAttribute: () => undefined,
    get textContent() { return shown; },
    set textContent(text: string | null) {
      // The same words written over themselves are not read again.
      if (text !== shown && text !== null && text !== '') heard.push({ words: text, at: clock });
      shown = text ?? '';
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
  const now = () => new Date(Date.UTC(2026, 11, 23) + clock);

  let step: Step = 'page';
  let come: { readonly give: () => void; readonly fail: () => void } = { give: () => undefined, fail: () => undefined };
  const html = createHtmlExporter({
    store: createStore({ project: PROJECT, nextId: () => 'none' }),
    announce,
    withdraw,
    canPlay: () => step !== 'nothing',
    enterDraft: () => step !== 'stopped',
    player: {
      read: () => (step === 'waits' ? null : ''),
      take: () => new Promise((resolve, reject) => {
        come = { give: () => { resolve(''); }, fail: () => { reject(new Error('offline')); } };
      }),
    },
    build: () => ({ ok: true, html: '' }),
    download: () => { if (step === 'blocked') throw new Error('blocked'); },
    now,
  });

  let endVideo: (answer: ExportAnswer) => void = () => undefined;
  const video = createExporter({
    store: { getState: () => { throw new Error('the stand-in job reads no store'); } },
    announce,
    withdraw,
    canPlay: () => true,
    enterDraft: () => true,
    run: () => new Promise((resolve) => { endVideo = resolve; }),
    download: () => undefined,
    now,
  });
  const saver = createSaver({
    store: createStore({ project: PROJECT, nextId: () => 'none' }),
    announce,
    withdraw,
    decode: () => Promise.reject(new Error('no image here')),
    download: () => undefined,
    askPlace: () => null,
    now,
    saveProject: () => Promise.resolve(MADE),
  });

  let press: Promise<void> = Promise.resolve();
  const take = async (): Promise<string> => {
    if (step === 'comes' || step === 'lost') {
      come[step === 'comes' ? 'give' : 'fail']();
      await press;
    } else if (step === 'waits') {
      press = html.start();
      return HTML_WORDS.started;
    } else {
      await html.start();
      if (step === 'again') return HTML_WORDS.alreadyRunning;
      if (step === 'stopped') return HTML_WORDS.stopped;
    }
    const { status } = html.read();
    if (status.kind === 'refused') return HTML_WORDS.refused(status.words);
    return status.kind === 'done' ? status.words : `nothing told: ${status.kind}`;
  };
  const besides = async () => {
    if (way.beside === 'video') {
      const ended = video.start();
      endVideo({ kind: 'cancelled' });
      await ended;
    } else if (way.beside === 'save') {
      await saver.save();
    } else if (way.beside === 'edits') {
      for (const words of ['Undo', 'Redo', 'Undo', 'Redo']) announce(words);
    }
  };

  const wrong: string[] = [];
  const happened: { readonly words: string; readonly at: number; readonly from: number }[] = [];
  /** Whether the last that happened was heard since it did (a). */
  const last = () => {
    const news = happened.at(-1);
    const told = heard.map((each, index) => ({ ...each, index })).filter(({ words }) => ofHtml(words)).at(-1);
    if (news === undefined || told?.words !== news.words || told.index < news.from) {
      wrong.push(`a: after "${news?.words ?? ''}", "${told?.words ?? 'nothing'}" was the last heard`);
    }
    return (told?.at ?? Infinity) - (news?.at ?? 0);
  };

  if (way.before) announce('Skipped to start');
  for (step of steps) {
    if (way.before) await besides();
    const [at, from] = [clock, heard.length];
    happened.push({ words: await take(), at, from });
    if (!way.before) await besides();
    pass(way.pause);
    if (way.pause === Infinity) last();
  }
  pass(Infinity);
  const waited = last();

  // (b) Each thing heard is put to the latest thing that happened it can be, from the last back.
  let before = happened.length;
  for (const { words } of heard.filter((each) => ofHtml(each.words)).reverse()) {
    do before -= 1; while (before >= 0 && happened[before]?.words !== words);
    if (before < 0) wrong.push(`b: "${words}" heard too often, or out of its order`);
  }
  const lastOfVideo = heard.filter(({ words }) => ofVideo(words)).at(-1)?.words;
  if (way.beside === 'video' && lastOfVideo !== EXPORTER_WORDS.cancelled) {
    wrong.push('d: the last heard of Export video is not its last');
  }
  if (way.beside === 'save' && !heard.some(({ words }) => words === SAVE_WORDS.saved)) wrong.push('d: no save heard');
  return { wrong, waited };
}

describe('Export HTML, as it is heard (CORE-10 stage 4)', () => {
  it('every sequence of up to four steps, alone and beside the others’ news', async () => {
    const faults: string[] = [];
    let walks = 0;
    let longest = 0;
    for (const steps of [1, 2, 3, 4].flatMap(sequences)) {
      for (const way of WAYS) {
        walks += 1;
        const { wrong, waited } = await walk(steps, way);
        if (wrong.length > 0) faults.push(`${steps.join(' ')} ${JSON.stringify(way)}: ${wrong.join('; ')}`);
        longest = Math.max(longest, waited);
      }
    }
    expect(faults.slice(0, 10)).toEqual([]);
    expect(walks).toBe(19584);
    expect(longest).toBe(BOUND_MS); // reached, so the bound is no looser than it need be
  }, 60000);
});
