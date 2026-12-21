// CORE-08 stage 3: what Export video draws (react-dom/server, no page), each from a real exporter's state on a stand-in
// job: at rest, while an export runs, with a refusal held, and once done. A press, Escape and focus are the page's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ExportAnswer, ExportRequest } from './exportJob';
import { createExporter, EXPORTER_WORDS } from './exporterLogic';
import { ExportVideo } from './ExportVideo';

function exporterOf(canPlay = true) {
  const requests: { request: ExportRequest; end: (answer: ExportAnswer) => void }[] = [];
  const exporter = createExporter({
    store: { getState: () => { throw new Error('not read'); } },
    announce: () => undefined,
    canPlay: () => canPlay,
    run: (request) => new Promise((resolve) => { requests.push({ request, end: resolve }); }),
    download: () => undefined,
    now: () => new Date('2026-12-21T14:05:09.123Z'),
  });
  return { exporter, requests };
}

const draw = (exporter: ReturnType<typeof exporterOf>['exporter']) =>
  renderToStaticMarkup(createElement(ExportVideo, { exporter }));

describe('ExportVideo, as it draws', () => {
  it('at rest: the Format choice (MP4 chosen), “Export video”, no progress, no Cancel, no alert', () => {
    const html = draw(exporterOf().exporter);
    expect(html).toMatch(new RegExp(`<legend class="cds--label"[^>]*>${EXPORTER_WORDS.format}</legend>`));
    expect(html).not.toMatch(/<fieldset[^>]*disabled/);
    expect(html).toMatch(/<input[^>]*id="export-format-mp4"[^>]*checked=""/);
    expect(html).toMatch(/<input[^>]*id="export-format-webm"/);
    expect(html).not.toMatch(/<input[^>]*id="export-format-webm"[^>]*checked=""/);
    expect(html).toMatch(/<button[^>]*id="export-video"[^>]*>Export video<\/button>/);
    expect(html).not.toMatch(/<button[^>]*id="export-video"[^>]*disabled/);
    expect(html).not.toMatch(/role="progressbar"|id="export-cancel"|role="alert"/);
  });

  it('while running: the Format choice disabled, a progress bar labelled with the percent, and Cancel', () => {
    const { exporter, requests } = exporterOf();
    exporter.choose('webm');
    void exporter.start();
    requests[0]?.request.onProgress?.(42);
    const html = draw(exporter);
    expect(html).toMatch(/<fieldset class="cds--radio-button-group[^"]*" disabled="">/);
    expect(html).toMatch(/<input[^>]*id="export-format-webm"[^>]*checked=""/);
    expect(html).toContain('Exporting WebM 42%');
    expect(html).toMatch(/role="progressbar"[^>]*aria-valuenow="42"/);
    expect(html).toMatch(/<button[^>]*id="export-cancel"[^>]*>Cancel<\/button>/);
    expect(html).toMatch(/<button[^>]*id="export-video"[^>]*>Export video<\/button>/);
  });

  it('refused: one alert, its title and the refusal’s words, one button “Close”; no progress', async () => {
    const { exporter } = exporterOf(false);
    await exporter.start();
    const html = draw(exporter);
    expect(html.match(/role="alert"/g)).toHaveLength(1);
    expect(html).toContain(EXPORTER_WORDS.refusedTitle);
    expect(html).toContain(EXPORTER_WORDS.nothingToPlay);
    expect(html).toMatch(/<button[^>]*aria-label="Close"/);
    expect(html).not.toMatch(/role="progressbar"/);
  });

  it('done: one line with the file’s name, not a live region; no alert', async () => {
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
    expect(html).not.toMatch(/role="alert"|aria-live/);
  });
});
