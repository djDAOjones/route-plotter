// CORE-11 stage 3: "Report a bug" as it draws (react-dom/server, no page), and what its two presses do and say. What
// the browser's clipboard, download and focus really do is the page's to prove (the journeys report-a-bug and
// report-a-bug-said, tests/a11y/project.mjs).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RETIRED_WORDS } from '../../adapters/io/fixtures';
import { holdForVisit } from '../shell/held';
import { About } from './About';
import { BugReport, isAwaited } from './BugReport';
import {
  answerLine, copyReport, downloadReport, REPORT_ANSWERS, REPORT_WORDS, reportName, type ReportParts,
} from './reportLogic';

const nothing = (): void => undefined;
const TEXT = '{\n  "schemaVersion": 2\n}\n';
const AT = new Date(2026, 0, 2, 3, 4, 5);
const NAME = 'route-plotter-diagnostics-2026-01-02-030405.json';

const stand = () => ({
  make: vi.fn(() => TEXT),
  copy: vi.fn(() => Promise.resolve()),
  download: vi.fn(),
  now: () => AT,
}) satisfies ReportParts;
const draw = (parts: ReportParts, open = true) =>
  renderToStaticMarkup(createElement(BugReport, { opener: { current: null }, open, onClose: nothing, parts }));

describe('an answer, and who waits for it', () => {
  // That the page then scrolls, or stays where the reader has gone, is the browser's to show.
  it('is awaited only while focus is still on the button that asked', () => {
    const [copy, elsewhere] = [{}, {}];
    expect(isAwaited(copy, copy)).toBe(true);
    expect(isAwaited(copy, elsewhere)).toBe(false);
    expect(isAwaited(copy, null)).toBe(false);
    expect(isAwaited(null, null)).toBe(false);
  });
});

describe('the report, as it draws', () => {
  it('shows the whole text in a labelled box that cannot be changed, and does nothing else by itself', () => {
    const parts = stand();
    const html = draw(parts);
    const box = /<textarea([^>]*)>([^<]*)<\/textarea>/.exec(html);
    expect(box?.[1]).toMatch(/readonly/i);
    // React writes a text area's leading new line twice and its quotes as entities; nothing else may differ.
    expect(box?.[2]?.replace(/&quot;/g, '"')).toBe(TEXT);
    expect(html).toMatch(/<label[^>]*for="report-text"[^>]*>Technical information<\/label>/);
    expect(parts.make).toHaveBeenCalledTimes(1);
    expect(parts.copy).not.toHaveBeenCalled();
    expect(parts.download).not.toHaveBeenCalled();
  });

  it('says it is not sent, that reports are public, and has an empty status for what comes of a press', () => {
    const html = draw(stand());
    expect(html).toContain('Nothing is sent from here.');
    expect(html).toContain('Reports on GitHub Issues are public.');
    expect(html).toMatch(/<p[^>]*role="status"[^>]*><\/p>/);
  });

  it('has its status say so in both ways a screen reader may listen for, as About’s does', () => {
    expect(draw(stand())).toMatch(/<p id="report-outcome"[^>]*role="status" aria-live="polite"[^>]*><\/p>/);
  });

  it('keeps the room of every answer from the start, unseen and unread, so nothing moves', async () => {
    const room = /<div class="help-report__outcome">(.*?)<\/div>/.exec(draw(stand()))?.[1] ?? '';
    const kept = [...room.matchAll(/<p class="help-report__room" aria-hidden="true">([^<]*)<\/p>/g)].map((m) => m[1]);
    expect(kept).toEqual([...REPORT_ANSWERS]);
    const refused = () => Promise.reject(new Error('NotAllowedError'));
    const lost = () => { throw new Error('no'); };
    const said = [
      await copyReport(stand(), TEXT), await copyReport({ copy: refused }, TEXT),
      downloadReport(stand(), TEXT), downloadReport({ download: lost, now: () => AT }, TEXT),
    ];
    // Only a file's name differs from press to press, and only in its digits.
    const shape = (words: string) => words.replace(/\d/g, '0');
    expect(said.map(shape)).toEqual(REPORT_ANSWERS.map(shape));
  });

  it('says in plain words that the text tells which features the browser has, not that they work', () => {
    const html = draw(stand());
    expect(html).toContain('About your browser, which features it has for video export and autosave, your device’s');
    expect(html).not.toContain('whether it can');
  });

  it('makes no report while it is closed', () => {
    const parts = stand();
    expect(draw(parts, false)).toBe('');
    expect(parts.make).not.toHaveBeenCalled();
  });

  it('leads to public Issues and to the private form, each in a new tab its own words name', () => {
    const links = [...draw(stand()).matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
    expect(links.map((m) => /href="([^"]*)"/.exec(m[1] ?? '')?.[1])).toEqual([
      'https://github.com/djDAOjones/route-plotter/issues/new',
      'https://github.com/djDAOjones/route-plotter/security/advisories/new',
    ]);
    for (const [, attributes, words] of links) {
      expect(attributes).toContain('target="_blank"');
      expect(attributes).toContain('rel="noopener noreferrer"');
      expect(words).toMatch(/\(opens in a new tab\)$/);
    }
  });
});

describe('Copy and Download', () => {
  it('hand on the very text shown, and say what came of it', async () => {
    const parts = stand();
    expect(await copyReport(parts, TEXT)).toBe('Copied. Nothing has been sent.');
    expect(parts.copy.mock.calls).toEqual([[TEXT]]);
    expect(downloadReport(parts, TEXT))
      .toBe(`Download started: ${NAME}. If no file appears, choose Copy. Nothing has been sent.`);
    expect(parts.download.mock.calls).toEqual([[TEXT, NAME]]);
  });

  it('say so when they fail, with what to do instead', async () => {
    const refused = () => Promise.reject(new Error('NotAllowedError'));
    expect(await copyReport({ copy: refused }, TEXT)).toMatch(/^Could not copy\. Select the text/);
    const lost = () => { throw new Error('no'); };
    expect(await copyReport({ copy: lost }, TEXT)).toBe(REPORT_WORDS.notCopied);
    expect(downloadReport({ download: lost, now: () => AT }, TEXT))
      .toMatch(/^Could not download the technical information\. Choose/);
  });

  it('name the file by the local time, to the second', () => {
    expect(reportName(AT)).toBe(NAME);
    expect(reportName(new Date(2026, 11, 24, 18, 5, 9))).toBe('route-plotter-diagnostics-2026-12-24-180509.json');
  });
});

describe('the line that answers a press', () => {
  const line = () => {
    const shown: string[] = [];
    const waiting: (() => void)[] = [];
    const press = answerLine((words) => shown.push(words), (call) => waiting.push(call));
    return { shown, press, wait: () => { waiting.splice(0).forEach((call) => { call(); }); } };
  };

  it('empties before each answer, so the same words twice are two changes', async () => {
    const { shown, press, wait } = line();
    await press(() => 'no');
    wait();
    await press(() => 'no');
    expect(shown).toEqual(['', 'no', '']);
    wait();
    expect(shown).toEqual(['', 'no', '', 'no']);
  });

  it('shows only the latest press’s answer, however late an earlier one comes', async () => {
    const { shown, press, wait } = line();
    let end: (words: string) => void = () => undefined;
    const slow = press(() => new Promise<string>((resolve) => { end = resolve; }));
    await press(() => 'downloaded');
    wait();
    end('copied');
    await slow;
    wait();
    expect(shown).toEqual(['', '', 'downloaded']);
  });

  it('starts the work inside the press, before anything is waited for', () => {
    const work = vi.fn(() => 'done');
    void line().press(work);
    expect(work).toHaveBeenCalledTimes(1);
  });
});

describe('the way in, and the words', () => {
  it('is a button in About', () => {
    const version = holdForVisit({ version: null, commit: null });
    expect(renderToStaticMarkup(createElement(About, { version, onReport: nothing })))
      .toMatch(/<button[^>]*id="report-a-bug"[^>]*>Report a bug<\/button>/);
  });

  it('uses none of the retired words', () => {
    const { links, downloaded, ...rest } = REPORT_WORDS;
    for (const words of [...Object.values(rest), downloaded(NAME), ...links.map((link) => link.words)])
      expect(words).not.toMatch(RETIRED_WORDS);
  });
});
