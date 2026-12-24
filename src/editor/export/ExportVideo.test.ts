// CORE-08 stage 3: what Export video draws (react-dom/server, no page), each from a real exporter's state on a stand-in
// job: at rest, while an export runs, with a refusal held, and once done. A press, Escape and focus are the page's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ExportRefusal, type ExportAnswer, type ExportRequest, type Offer } from './exportJob';
import { createExporter, EXPORTER_WORDS } from './exporterLogic';
import { ExportVideo } from './ExportVideo';

function exporterOf(canPlay = true) {
  const requests: { request: ExportRequest; end: (answer: ExportAnswer) => void }[] = [];
  const exporter = createExporter({
    store: { getState: () => { throw new Error('not read'); } },
    announce: () => undefined,
    canPlay: () => canPlay,
    enterDraft: () => true,
    run: (request) => new Promise((resolve) => { requests.push({ request, end: resolve }); }),
    download: () => undefined,
    now: () => new Date('2026-12-21T14:05:09.123Z'),
  });
  return { exporter, requests };
}

const draw = (exporter: ReturnType<typeof exporterOf>['exporter']) =>
  renderToStaticMarkup(createElement(ExportVideo, { exporter }));

describe('ExportVideo, as it draws', () => {
  it('at rest: the Format choice (MP4 chosen), “Export video”, no progress, no Cancel, no refusal', () => {
    const html = draw(exporterOf().exporter);
    // The Format choice is a native select at Carbon's large size, labelled "Format" (not radios: point 1).
    expect(html).toMatch(new RegExp(`<label for="export-format"[^>]*>${EXPORTER_WORDS.format}</label>`));
    expect(html).toMatch(/<select[^>]*id="export-format"/);
    expect(html).toMatch(/cds--select--lg|cds--select-input--lg/);
    expect(html).not.toMatch(/<select[^>]*id="export-format"[^>]*disabled/);
    expect(html).toMatch(/<option[^>]*value="mp4"[^>]*selected=""[^>]*>MP4<\/option>/);
    expect(html).toMatch(/<option[^>]*value="webm"[^>]*>WebM<\/option>/);
    expect(html).not.toMatch(/type="radio"/);
    expect(html).toMatch(/<button[^>]*id="export-video"[^>]*>Export video<\/button>/);
    expect(html).not.toMatch(/<button[^>]*id="export-video"[^>]*disabled/);
    expect(html).not.toMatch(/role="progressbar"|id="export-cancel"|export-video__notice|role="alert"/);
  });

  it('while running: the Format choice disabled, a progress bar labelled with the percent, and Cancel', () => {
    const { exporter, requests } = exporterOf();
    exporter.choose('webm');
    void exporter.start();
    requests[0]?.request.onProgress?.(42);
    const html = draw(exporter);
    expect(html).toMatch(/<select[^>]*id="export-format"[^>]*disabled=""/);
    expect(html).toMatch(/<option[^>]*value="webm"[^>]*selected=""[^>]*>WebM<\/option>/);
    expect(html).toContain('Exporting WebM 42%');
    expect(html).toMatch(/role="progressbar"[^>]*aria-valuenow="42"/);
    expect(html).toMatch(/<button[^>]*id="export-cancel"[^>]*>Cancel<\/button>/);
    expect(html).toMatch(/<button[^>]*id="export-video"[^>]*>Export video<\/button>/);
  });

  it('refused: one notice, not a live region, its title and words, one button “Close”; no progress', async () => {
    const { exporter } = exporterOf(false);
    await exporter.start();
    const html = draw(exporter);
    // Drawn as Open's notice is (point 5), with its own class, which exportVideoLook.css styles.
    expect(html.match(/class="[^"]*export-video__notice/g)).toHaveLength(1);
    // The queue says it, in the order it happened: a live role here would say it again, and out of that order.
    expect(html).not.toMatch(/role="(alert|status|log)"|aria-live/);
    expect(html).toContain(EXPORTER_WORDS.refusedTitle);
    expect(html).toContain(EXPORTER_WORDS.nothingToPlay);
    expect(html).toMatch(/<button[^>]*aria-label="Close"/);
    expect(html).not.toMatch(/role="progressbar"/);
  });

  it('refused with offers: a button for each under the notice, named by its format and size (CORE-08 stage 4)', async () => {
    const { exporter, requests } = exporterOf();
    const started = exporter.start();
    const insteadOf = { width: 7680, height: 4320 };
    const offers: readonly Offer[] = [
      { format: 'mp4', size: { width: 4000, height: 2250 }, insteadOf }, { format: 'webm', size: insteadOf, insteadOf },
    ];
    requests[0]?.end({ kind: 'failed', error: new ExportRefusal('Too large.', { offers }) });
    await started;
    const html = draw(exporter);
    expect(html).toMatch(/<button[^>]*id="export-offer-mp4"[^>]*>Export MP4 at 4000 by 2250<\/button>/);
    expect(html).toMatch(/<button[^>]*id="export-offer-webm"[^>]*>Export WebM at 7680 by 4320<\/button>/);
    expect(html.indexOf('export-offer-mp4')).toBeGreaterThan(html.indexOf('export-video__notice'));
    expect(html.indexOf('export-offer-webm')).toBeGreaterThan(html.indexOf('export-offer-mp4'));
    expect(html).not.toMatch(/role="(alert|status|log)"|aria-live/);
  });

  it('done: one line with the file’s name, not a live region; no refusal', async () => {
    const { exporter, requests } = exporterOf();
    const started = exporter.start();
    requests[0]?.end({
      kind: 'done', bytes: new Uint8Array(1), mimeType: 'video/mp4', frames: 1, size: { width: 2, height: 2 },
      rounded: null,
    });
    await started;
    const html = draw(exporter);
    expect(html).toContain(
      '<p id="export-outcome" class="export-video__line">Video export complete: ' +
        'route-animation-2026-12-21T14-05-09.mp4 downloaded.</p>',
    );
    expect(html).not.toMatch(/export-video__notice|role="alert"|aria-live/);
  });
});
