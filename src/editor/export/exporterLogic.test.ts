// CORE-08 stage 3: Export video's rule (exporterLogic.ts, points 1 to 10), on a stand-in job the test drives by hand
// (its progress, its rounding, its reports and its answer), a queue that records, and a download that records.
import { describe, expect, it, vi } from 'vitest';
import { VIDEO_WORDS } from '../../adapters/video/codecs';
import { createAnnouncementQueue, MAX_WAITING, type Priority } from '../kit/announce';
import { EXPORT_WORDS, ExportRefusal, type ExportAnswer, type ExportRequest } from './exportJob';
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
    expect(words()).toEqual([]); // the page's alert says it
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
    expect(withdrawn).toEqual([progress[0]?.key]); // what still waits of it is withdrawn before the end is said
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
    const heard: string[] = [];
    const region = {
      setAttribute: () => undefined,
      get textContent() { return heard.at(-1) ?? ''; },
      set textContent(text: string | null) { if (text) heard.push(text); },
    };
    const holds: (() => void)[] = [];
    const queue = createAnnouncementQueue(region, (callback) => holds.push(callback));
    const { exporter, job } = exporterOf({ announce: queue.announce, withdraw: queue.withdraw });
    const started = exporter.start('mp4');
    job.last().end(done());
    await started; // the start still holds the region, so the end waits its turn
    const edits = ['Point added', 'Point moved', 'Label shown', 'Line hidden'];
    expect(edits.length).toBeGreaterThan(MAX_WAITING);
    for (const words of edits) queue.announce(words);
    while (holds.length > 0) holds.shift()?.();
    expect(heard).toContain('Video export complete: route-animation-2026-12-21T14-05-09.mp4 downloaded.');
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
      expect(said.map((each) => each.words)).not.toContain(words); // shown as an alert, not said twice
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
