// CORE-08 stage 3: Export video's rule (exporterLogic.ts, points 1 to 11; 13 is
// ../shell/exportDraft.test.ts's), on a stand-in job the test drives by hand
// (its progress, its rounding, its reports and its answer), a queue that records, and a download that records. Point 11
// is walked whole in exporterHeard.test.ts; the faults it closed are here one by one, on the real queue.
import { describe, expect, it, vi } from 'vitest';
import { VIDEO_WORDS } from '../../adapters/video/codecs';
import { createAnnouncementQueue, MAX_WAITING, type Priority } from '../kit/announce';
import { EXPORT_WORDS, ExportRefusal, type ExportAnswer, type ExportRequest, type Offer } from './exportJob';
import { createExporter, EXPORTER_WORDS, fileName, type ExporterOptions } from './exporterLogic';

/** A job the test ends when it likes, keeping each request it was handed. */
function jobs() {
  const asked: { request: ExportRequest; end: (answer: ExportAnswer) => void }[] = [];
  const run = vi.fn((request: ExportRequest) => new Promise<ExportAnswer>((resolve) => {
    asked.push({ request, end: resolve });
  }));
  const last = () => {
    const each = asked.at(-1);
    if (each === undefined) throw new Error('no export was started');
    return each;
  };
  return { run, asked, last };
}

const AT = new Date('2026-12-21T14:05:09.123Z');

function exporterOf(more: Partial<ExporterOptions> = {}) {
  const job = jobs();
  const said: { words: string; priority: Priority | undefined; key: unknown }[] = [];
  const withdrawn: unknown[] = [];
  const downloads: { bytes: Uint8Array; mimeType: string; name: string }[] = [];
  const reported: Error[] = [];
  const store = { getState: () => { throw new Error('the stand-in job reads no store'); } };
  const exporter = createExporter({
    store,
    announce: (words, priority, options) => said.push({ words, priority, key: options?.key }),
    withdraw: (key) => withdrawn.push(key),
    canPlay: () => true,
    enterDraft: () => true,
    run: job.run,
    download: (bytes, mimeType, name) => downloads.push({ bytes, mimeType, name }),
    now: () => AT,
    report: (error) => reported.push(error),
    ...more,
  });
  const words = () => said.map((each) => each.words);
  return { exporter, job, said, words, withdrawn, downloads, reported, store };
}

const done = (mimeType = 'video/mp4'): Extract<ExportAnswer, { kind: 'done' }> => ({
  kind: 'done', bytes: new Uint8Array([1, 2, 3]), mimeType, frames: 3, size: { width: 2, height: 2 }, rounded: null,
});

const FROM = { width: 1921, height: 1081 };
const TO = { width: 1920, height: 1080 };
/** A size rounded down, as the job tells it. */
const ROUNDING = { from: FROM, to: TO, words: EXPORT_WORDS.rounded(FROM, TO) };

/** The page's own queue (announce.ts) over a region that keeps what it shows, its holds let go by hand. */
function realQueue() {
  const heard: string[] = [];
  const region = {
    setAttribute: () => undefined,
    get textContent() { return heard.at(-1) ?? ''; },
    set textContent(text: string | null) { if (text) heard.push(text); },
  };
  const holds: (() => void)[] = [];
  const queue = createAnnouncementQueue(region, (callback) => holds.push(callback));
  /** Four edits said at once: one more than the routine messages the queue lets wait. */
  const edit = () => {
    const edits = ['Point added', 'Point moved', 'Label shown', 'Line hidden'];
    expect(edits.length).toBeGreaterThan(MAX_WAITING);
    for (const words of edits) queue.announce(words);
  };
  const drain = () => { while (holds.length > 0) holds.shift()?.(); };
  const times = (words: string) => heard.filter((each) => each === words).length;
  return { queue, heard, holds, edit, drain, times };
}

/** Lets the exporter read the job's answer. */
const settle = () => new Promise<void>((resolve) => { setTimeout(resolve, 0); });

describe('Export video’s exporter (CORE-08 stage 3)', () => {
  it('starts at rest with MP4 chosen (v3’s default); choose changes it, not while one runs', async () => {
    const { exporter, job } = exporterOf();
    expect(exporter.read()).toEqual({ format: 'mp4', status: { kind: 'idle' } });
    exporter.choose('webm');
    expect(exporter.read().format).toBe('webm');
    const started = exporter.start();
    expect(job.last().request.format).toBe('webm');
    exporter.choose('mp4');
    expect(exporter.read().format).toBe('webm');
    job.last().end({ kind: 'cancelled' });
    await started;
    exporter.choose('mp4');
    expect(exporter.read().format).toBe('mp4');
  });

  it('1. with nothing to play it starts nothing and refuses in words that say what to do', async () => {
    const { exporter, job, words } = exporterOf({ canPlay: () => false });
    await exporter.start('mp4');
    expect(job.run).not.toHaveBeenCalled();
    expect(exporter.read().status).toEqual({ kind: 'refused', words: EXPORTER_WORDS.nothingToPlay });
    expect(EXPORTER_WORDS.nothingToPlay).toBe(
      'There is nothing to export yet. Add at least two points to a route, or open a project, then export.',
    );
    expect(words()).toEqual([`Video not exported. ${EXPORTER_WORDS.nothingToPlay}`]); // the page's notice is not live
  });

  it('2. a second start while one runs (a double click) starts nothing and is said; the first goes on', async () => {
    const { exporter, job, said } = exporterOf();
    const first = exporter.start('mp4');
    const before = exporter.read();
    await exporter.start('webm');
    await exporter.start('mp4');
    expect(job.run).toHaveBeenCalledOnce();
    expect(exporter.read()).toBe(before);
    expect(said.filter((each) => each.words === EXPORTER_WORDS.alreadyRunning)).toHaveLength(2);
    expect(EXPORTER_WORDS.alreadyRunning).toBe('A video export is already running.');
    job.last().end(done());
    await first;
    expect(exporter.read().status.kind).toBe('done');
  });

  it('3. a start runs the job once, on the store, with a signal; it is said and the state is running at 0', () => {
    const { exporter, job, words, store } = exporterOf();
    void exporter.start('mp4');
    const { request } = job.last();
    expect(request.store).toBe(store);
    expect(request.signal?.aborted).toBe(false);
    expect(exporter.read().status).toEqual({ kind: 'running', format: 'mp4', percent: 0, rounded: null });
    expect(words()).toEqual(['Starting MP4 video export. Press Cancel to stop it.']);
  });

  it('4. progress is held for the bar, and said at 25, 50 and 75 once each, a jump at the highest mark', async () => {
    const { exporter, job, said, withdrawn } = exporterOf();
    const started = exporter.start('webm');
    const { request } = job.last();
    for (const percent of [10, 30, 30, 49, 60, 99, 100]) request.onProgress?.(percent);
    expect(exporter.read().status).toMatchObject({ kind: 'running', percent: 100 });
    const progress = said.filter((each) => each.words.startsWith('Exporting'));
    expect(progress.map((each) => each.words)).toEqual(
      ['Exporting WebM 25%', 'Exporting WebM 50%', 'Exporting WebM 75%'],
    );
    expect(progress.every((each) => each.priority === 'polite' && each.key !== undefined)).toBe(true);
    expect(new Set(progress.map((each) => each.key)).size).toBe(1);

    const jumping = exporterOf();
    void jumping.exporter.start('mp4');
    jumping.job.last().request.onProgress?.(80);
    expect(jumping.words().filter((w) => w.startsWith('Exporting'))).toEqual(['Exporting MP4 75%']);

    job.last().end(done('video/webm'));
    await started;
    // What still waits of it is withdrawn before the end is said; the start and the end each take back their own words,
    // and the start, before them, an older stop's (point 13).
    expect(withdrawn).toEqual([expect.any(Symbol), said[0]?.key, progress[0]?.key, said.at(-1)?.key]);
    expect(said.at(-1)?.words).toMatch(/^Video export complete: /);
  });

  it('5. a rounded size is said, held while running and shown with the end', async () => {
    const { exporter, job, words } = exporterOf();
    const started = exporter.start('mp4');
    const from = { width: 1921, height: 1081 };
    const to = { width: 1920, height: 1080 };
    const rounding = { from, to, words: EXPORT_WORDS.rounded(from, to) };
    job.last().request.onRounded?.(rounding);
    expect(words()).toContain(rounding.words);
    expect(exporter.read().status).toMatchObject({ kind: 'running', rounded: rounding.words });
    job.last().end({ ...done(), rounded: rounding });
    await started;
    expect(exporter.read().status).toMatchObject({ kind: 'done', rounded: rounding.words });
  });

  it('6. Cancel aborts the job’s signal; its answer is said “Video export cancelled” and held', async () => {
    const { exporter, job, words, downloads } = exporterOf();
    exporter.cancel(); // at rest: nothing
    const started = exporter.start('mp4');
    const { request, end } = job.last();
    exporter.cancel();
    expect(request.signal?.aborted).toBe(true);
    end({ kind: 'cancelled' });
    await started;
    expect(exporter.read().status).toEqual({ kind: 'cancelled', words: 'Video export cancelled' });
    expect(words().at(-1)).toBe('Video export cancelled');
    expect(downloads).toEqual([]);
  });

  it('7. done: one download of the bytes, its type and v3’s name; said with the name and held', async () => {
    const { exporter, job, words, downloads } = exporterOf();
    const started = exporter.start('mp4');
    const answer = done();
    job.last().end(answer);
    await started;
    const name = 'route-animation-2026-12-21T14-05-09.mp4';
    expect(downloads).toEqual([{ bytes: answer.bytes, mimeType: 'video/mp4', name }]);
    expect(exporter.read().status).toEqual({
      kind: 'done', name, words: `Video export complete: ${name} downloaded.`, rounded: null,
    });
    expect(words().at(-1)).toBe(`Video export complete: ${name} downloaded.`);
    expect(fileName(AT, 'video/webm')).toBe('route-animation-2026-12-21T14-05-09.webm');
    expect(fileName(AT, 'video/webm')).toMatch(/^route-animation-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.webm$/);
  });

  it('7. the end is heard on the real queue, however many edits are said straight after it (4.1.3)', async () => {
    const { queue, heard, edit, drain } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    const started = exporter.start('mp4');
    job.last().end(done());
    await started; // the start still holds the region, so the end waits its turn
    edit();
    drain();
    expect(heard).toContain('Video export complete: route-animation-2026-12-21T14-05-09.mp4 downloaded.');
  });

  it('4. an export that ends at any point of the queue: progress heard stands, none is heard after', async () => {
    // As many holds let go after the start and after each line told as `goes` says, then the end: every way there is.
    const heardOf = new Set<number>();
    for (let way = 0; way < 4 ** 4; way += 1) {
      const goes = [0, 1, 2, 3].map((place) => Math.floor(way / 4 ** place) % 4);
      const { queue, heard, holds, drain } = realQueue();
      const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
      const started = exporter.start('webm');
      for (const [index, times] of goes.entries()) {
        if (index > 0) job.last().request.onProgress?.(index * 25);
        for (let gone = 0; gone < times; gone += 1) holds.shift()?.();
      }
      const before = [...heard];
      job.last().end(done('video/webm'));
      await started;
      drain();
      const lines = [25, 50, 75].slice(0, before.length - 1).map((at) => EXPORTER_WORDS.progress('WebM', at));
      expect(before).toEqual([EXPORTER_WORDS.started('WebM'), ...lines]);
      expect(heard).toEqual([...before, EXPORTER_WORDS.done(fileName(AT, 'video/webm'))]);
      heardOf.add(lines.length);
    }
    expect([...heardOf].sort()).toEqual([0, 1, 2, 3]); // from none of it heard to all, as the export's speed has it
  });

  it('5. the size notice is heard once on the real queue, another message showing and edits after it', async () => {
    const { queue, heard, edit, drain, times } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    queue.announce('Route moved'); // it holds the region, so all that follows waits
    const started = exporter.start('mp4');
    job.last().request.onRounded?.(ROUNDING);
    edit();
    drain();
    expect(times(ROUNDING.words)).toBe(1);
    job.last().end({ ...done(), rounded: ROUNDING });
    await started;
    drain();
    expect(times(ROUNDING.words)).toBe(1);
    expect(heard.at(-1)).toMatch(/^Video export complete: /);
  });

  it('6. the cancel is heard once on the real queue, another message showing and edits after it', async () => {
    const { queue, edit, drain, times } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    queue.announce('Route moved');
    const started = exporter.start('mp4');
    exporter.cancel();
    job.last().end({ kind: 'cancelled' });
    await started;
    edit();
    drain();
    expect(times(EXPORTER_WORDS.cancelled)).toBe(1);
  });

  it('5 to 7. the size notice and the ending, both waiting, are heard in that order, once each', async () => {
    const endings: [ExportAnswer, RegExp][] = [
      [{ kind: 'cancelled' }, /^Video export cancelled$/],
      [{ ...done(), rounded: ROUNDING }, /^Video export complete: /],
    ];
    for (const [answer, words] of endings) {
      const { queue, heard, edit, drain, times } = realQueue();
      const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
      queue.announce('Route moved');
      const started = exporter.start('mp4');
      job.last().request.onRounded?.(ROUNDING);
      job.last().request.onProgress?.(25);
      job.last().end(answer);
      await started;
      edit();
      drain();
      expect(times(ROUNDING.words)).toBe(1);
      const ends = heard.filter((each) => words.test(each));
      expect(ends).toHaveLength(1);
      expect(heard.indexOf(ROUNDING.words)).toBeLessThan(heard.indexOf(ends[0] ?? ''));
      expect(heard).not.toContain('Exporting MP4 25%');
    }
  });

  it('6. a second cancel while the first’s words wait is said once, after the second start', async () => {
    const { queue, heard, drain, times } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    queue.announce('Route moved');
    for (const format of ['mp4', 'webm'] as const) {
      const started = exporter.start(format);
      job.last().end({ kind: 'cancelled' });
      await started;
    }
    drain();
    expect(times(EXPORTER_WORDS.cancelled)).toBe(1);
    expect(heard.at(-1)).toBe(EXPORTER_WORDS.cancelled); // never “Starting…” last, with nothing running
  });

  it('11. a start straight after a cancel is heard, after the cancel, however many edits follow it', async () => {
    const { queue, heard, edit, drain, times } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    const first = exporter.start('mp4');
    drain();
    queue.announce('Point moved'); // an edit's words show as Cancel is pressed
    exporter.cancel();
    job.last().end({ kind: 'cancelled' });
    await first;
    void exporter.start('mp4');
    edit();
    drain();
    expect(exporter.read().status.kind).toBe('running');
    expect(times(EXPORTER_WORDS.started('MP4'))).toBe(2);
    expect(times(EXPORTER_WORDS.cancelled)).toBe(1);
    const cancelled = heard.indexOf(EXPORTER_WORDS.cancelled);
    expect(heard.lastIndexOf(EXPORTER_WORDS.started('MP4'))).toBeGreaterThan(cancelled);
  });

  it('11. a refusal is heard after its own start and an older cancel, never before them', async () => {
    const { queue, heard, drain } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    queue.announce('Route moved');
    const answers: ExportAnswer[] = [
      { kind: 'cancelled' }, { kind: 'failed', error: new ExportRefusal(EXPORT_WORDS.pictureFailed) },
    ];
    for (const answer of answers) {
      const started = exporter.start('mp4');
      job.last().end(answer);
      await started;
    }
    drain();
    expect(heard).toEqual([
      'Route moved', EXPORTER_WORDS.cancelled, EXPORTER_WORDS.started('MP4'),
      `Video not exported. ${EXPORT_WORDS.pictureFailed}`,
    ]);
  });

  it('11. a start in the same words while the last one’s still show is heard, after the refusal between', async () => {
    const { queue, heard, drain } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    const refused = exporter.start('mp4');
    job.last().end({ kind: 'failed', error: new ExportRefusal(VIDEO_WORDS.noEncoder('MP4')) });
    await refused;
    void exporter.start('mp4');
    drain();
    const start = EXPORTER_WORDS.started('MP4');
    expect(heard).toEqual([start, `Video not exported. ${VIDEO_WORDS.noEncoder('MP4')}`, start]);
  });

  it('11. two videos finished within a second share a name; the second’s end is still the last heard', async () => {
    const { queue, heard, drain, times } = realQueue();
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    queue.announce('Route moved');
    for (const format of ['mp4', 'mp4'] as const) {
      const started = exporter.start(format);
      job.last().end(done());
      await started;
    }
    drain();
    const end = EXPORTER_WORDS.done(fileName(AT, 'video/mp4'));
    expect(heard.at(-1)).toBe(end);
    expect(times(end)).toBe(1);
  });

  it('8. a refusal takes back its own size notice still waiting, never one a finished video shares', async () => {
    const refused: ExportAnswer = { kind: 'failed', error: new ExportRefusal(VIDEO_WORDS.noEncoder('MP4')) };
    for (const finishedFirst of [false, true]) {
      const { queue, drain, times } = realQueue();
      const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
      queue.announce('Route moved');
      for (const answer of finishedFirst ? [{ ...done(), rounded: ROUNDING }, refused] : [refused]) {
        const started = exporter.start('mp4');
        job.last().request.onRounded?.(ROUNDING);
        job.last().end(answer);
        await started;
      }
      drain();
      expect(exporter.read().status.kind).toBe('refused');
      expect(times(ROUNDING.words)).toBe(finishedFirst ? 1 : 0);
    }
  });

  it('12. a refusal with offers holds them and says them after its words, as one message', async () => {
    const { exporter, job, words } = exporterOf();
    const insteadOf = { width: 7680, height: 4320 };
    const smaller: Offer = { format: 'mp4', size: { width: 4000, height: 2250 }, insteadOf };
    const offers: readonly Offer[] = [smaller, { format: 'webm', size: insteadOf, insteadOf }];
    const refused = exporter.start('mp4');
    job.last().end({ kind: 'failed', error: new ExportRefusal(VIDEO_WORDS.noEncoder('MP4'), { offers }) });
    await refused;
    expect(exporter.read().status).toEqual({ kind: 'refused', words: VIDEO_WORDS.noEncoder('MP4'), offers });
    expect(words().at(-1)).toBe(
      'Video not exported. This browser has no MP4 encoder for this video size. Choose a smaller size, or the other ' +
        'format. You can export MP4 at 4000 by 2250, or WebM at 7680 by 4320 instead.',
    );
    expect(offers.map(EXPORTER_WORDS.accept)).toEqual(['Export MP4 at 4000 by 2250', 'Export WebM at 7680 by 4320']);
    // Said as the words alone when there is nothing to offer, and none is then held.
    const again = exporter.start('mp4');
    job.last().end({ kind: 'failed', error: new ExportRefusal('No.') });
    await again;
    expect(exporter.read().status).toEqual({ kind: 'refused', words: 'No.' });
    expect(words().at(-1)).toBe('Video not exported. No.');
  });

  it('12. an offer accepted is one export of it, stopped or refused as a start is; a start hands on none', async () => {
    let entered = true;
    const { exporter, job, words } = exporterOf({ enterDraft: () => entered });
    const offer: Offer = { format: 'webm', size: { width: 640, height: 360 }, insteadOf: { width: 640, height: 360 } };
    entered = false;
    await exporter.accept(offer);
    expect([job.asked.length, words().at(-1)]).toEqual([0, EXPORTER_WORDS.stopped]);
    entered = true;
    const accepted = exporter.accept(offer);
    expect(job.last().request).toMatchObject({ format: 'webm', offer });
    expect(exporter.read()).toMatchObject({ format: 'webm', status: { kind: 'running', format: 'webm' } });
    await exporter.accept(offer);
    expect([job.asked.length, words().at(-1)]).toEqual([1, EXPORTER_WORDS.alreadyRunning]);
    job.last().end(done('video/webm'));
    await accepted;
    expect(exporter.read().status.kind).toBe('done');
    void exporter.start();
    expect(job.last().request).not.toHaveProperty('offer');
  });

  it('12. an accepted offer that comes to nothing gives back the format chosen before it', async () => {
    const offer: Offer = { format: 'webm', size: { width: 640, height: 360 }, insteadOf: { width: 640, height: 360 } };
    for (const error of [new ExportRefusal(EXPORT_WORDS.sizeChanged), new DOMException('the encoder broke')]) {
      const { exporter, job } = exporterOf();
      const accepted = exporter.accept(offer);
      expect(exporter.read().format).toBe('webm');
      job.last().end({ kind: 'failed', error });
      await accepted;
      expect(exporter.read()).toMatchObject({ format: 'mp4', status: { kind: 'refused' } });
      void exporter.start();
      expect(job.last().request.format).toBe('mp4');
    }
    const lost = exporterOf({ download: () => { throw new Error('blocked'); } });
    const made = lost.exporter.accept(offer);
    lost.job.last().end(done('video/webm'));
    await made;
    expect(lost.exporter.read()).toMatchObject({ format: 'mp4', status: { kind: 'refused' } });
    const { exporter, job } = exporterOf();
    const stopped = exporter.accept(offer);
    exporter.cancel();
    job.last().end({ kind: 'cancelled' });
    await stopped;
    expect(exporter.read()).toMatchObject({ format: 'mp4', status: { kind: 'cancelled' } });
    const taken = exporter.accept(offer);
    job.last().end(done('video/webm'));
    await taken;
    expect(exporter.read()).toMatchObject({ format: 'webm', status: { kind: 'done' } });
  });

  it('7. a download that throws is a refusal in words, with a way out', async () => {
    const { exporter, job } = exporterOf({ download: () => { throw new Error('blocked'); } });
    const started = exporter.start('mp4');
    job.last().end(done());
    await started;
    expect(exporter.read().status).toEqual({
      kind: 'refused', words: 'The video was made but could not be downloaded (blocked). Export again.',
    });
  });

  it('8. a failure is a refusal with a way out: the job’s own words as they are, others with one added', async () => {
    const own = [
      VIDEO_WORDS.noWebCodecs, VIDEO_WORDS.noEncoder('MP4'), EXPORT_WORDS.pictureFailed, EXPORT_WORDS.nothingToPlay,
    ];
    for (const words of own) {
      const { exporter, job, said } = exporterOf();
      const started = exporter.start('mp4');
      job.last().end({ kind: 'failed', error: new ExportRefusal(words) });
      await started;
      expect(exporter.read().status).toEqual({ kind: 'refused', words });
      const told = said.map((each) => each.words).filter((each) => each.includes(words));
      expect(told).toEqual([`Video not exported. ${words}`]); // in the queue, in its turn, once
    }
    const { exporter, job } = exporterOf();
    const started = exporter.start('webm');
    job.last().end({ kind: 'failed', error: new DOMException('the encoder broke') });
    await started;
    expect(exporter.read().status).toEqual({
      kind: 'refused',
      words: 'The video could not be made (the encoder broke). Export again; if it fails again, choose the other ' +
        'format or a smaller size.',
    });

    const rejecting = exporterOf({ run: () => Promise.reject(new Error('')) });
    await rejecting.exporter.start('mp4');
    const status = rejecting.exporter.read().status;
    expect(status.kind === 'refused' ? status.words : status.kind).toBe(
      'The video could not be made (Error). Export again; if it fails again, choose the other format or a smaller ' +
        'size.',
    );
  });

  it('9. a frame’s reports are gathered, each line once, and reported once as the export ends', async () => {
    const { exporter, job, reported } = exporterOf();
    const started = exporter.start('mp4');
    const report = { routeId: 'r1', featureId: 'line', reason: 'the line broke' };
    job.last().request.onReports(0, [report]);
    job.last().request.onReports(1, [report, { routeId: null, featureId: 'background', reason: 'no picture' }]);
    expect(reported).toEqual([]);
    job.last().end(done());
    await started;
    expect(reported.map((error) => error.message)).toEqual([
      'The video could not draw: line (route r1): the line broke; background: no picture',
    ]);
  });

  it('10. what a job tells after it has ended is dropped; Close puts an ending at rest, not one running', async () => {
    const { exporter, job } = exporterOf();
    const first = exporter.start('mp4');
    const old = job.last();
    old.end({ kind: 'cancelled' });
    await first;
    const ended = exporter.read();
    old.request.onProgress?.(50);
    expect(exporter.read()).toBe(ended);
    exporter.dismiss();
    expect(exporter.read().status).toEqual({ kind: 'idle' });

    void exporter.start('mp4');
    const running = exporter.read();
    exporter.dismiss();
    expect(exporter.read()).toBe(running);
    old.request.onProgress?.(90);
    expect(exporter.read()).toBe(running);
  });

  it('10. each change is told; a throwing listener stops no other; nothing is told for no change', async () => {
    const { exporter, job } = exporterOf();
    const told: string[] = [];
    exporter.subscribe(() => { throw new Error('a listener broke'); });
    const stop = exporter.subscribe(() => told.push(exporter.read().status.kind));
    const started = exporter.start('mp4');
    job.last().request.onProgress?.(0);
    job.last().request.onProgress?.(40);
    job.last().end(done());
    await started;
    await settle();
    expect(told).toEqual(['running', 'running', 'done']);
    stop();
    exporter.dismiss();
    expect(told).toHaveLength(3);
  });
});
