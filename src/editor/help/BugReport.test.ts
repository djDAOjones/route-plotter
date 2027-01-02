// CORE-11 stage 3: "Report a bug" as it draws (react-dom/server, no page), and what its two presses do and say. What
// the browser's clipboard, download and focus really do is the page's to prove (the journeys report-a-bug and
// report-a-bug-said, tests/a11y/project.mjs).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reportOf, type TechnicalFacts } from '../../adapters/diagnostics/report';
import { RETIRED_WORDS } from '../../adapters/io/fixtures';
import { holdForVisit } from '../shell/held';
import { About } from './About';
import { BugReport, isAwaited, isInSight, keepsWhole, placeIn, whatScrolls, whatShows } from './BugReport';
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

  it('has its button in sight while any of it is within the scrolled content, and not once all of it has gone', () => {
    const view = { top: 100, bottom: 200 };
    expect(isInSight({ top: 120, bottom: 168 }, view)).toBe(true);
    expect(isInSight({ top: 60, bottom: 108 }, view)).toBe(true);
    expect(isInSight({ top: 192, bottom: 240 }, view)).toBe(true);
    expect(isInSight({ top: 90, bottom: 210 }, view)).toBe(true);
    // Edges that only touch show nothing of it.
    expect(isInSight({ top: 52, bottom: 100 }, view)).toBe(false);
    expect(isInSight({ top: 200, bottom: 248 }, view)).toBe(false);
    expect(isInSight({ top: 0, bottom: 48 }, view)).toBe(false);
    expect(isInSight({ top: 300, bottom: 348 }, view)).toBe(false);
  });

  it('is looked for in the box that really scrolls: the content, or the dialog where that scrolls as one', () => {
    const scroller = (content: string, dialog: string) =>
      whatScrolls(['content', 'dialog'], (box) => (box === 'content' ? content : dialog));
    expect(scroller('auto', 'visible')).toBe('content');
    expect(scroller('visible', 'auto')).toBe('dialog');
    // Both may scroll: the nearer is asked, as the one the button lies in.
    expect(scroller('auto', 'auto')).toBe('content');
    expect(scroller('visible', 'visible')).toBeUndefined();
  });

  it('has its button out of sight under the border of that box, or under the fade, though inside its outside', () => {
    const box = { top: 100, clientTop: 1, clientHeight: 198 };
    expect(whatShows(box, false)).toEqual({ top: 101, bottom: 299 });
    expect(isInSight({ top: 299, bottom: 347 }, whatShows(box, false))).toBe(false);
    expect(isInSight({ top: 53, bottom: 101 }, whatShows(box, false))).toBe(false);
    expect(isInSight({ top: 298.9, bottom: 346.9 }, whatShows(box, false))).toBe(true);
    // Carbon's fade leaves no ink in the last 48 px; in a short window it is not drawn.
    expect(whatShows(box, true)).toEqual({ top: 101, bottom: 251 });
    expect(isInSight({ top: 279, bottom: 327 }, whatShows(box, true))).toBe(false);
    expect(isInSight({ top: 279, bottom: 327 }, whatShows(box, false))).toBe(true);
    expect(isInSight({ top: 240, bottom: 288 }, whatShows(box, true))).toBe(true);
  });
});

describe('a control that a key gives focus to', () => {
  // That it is then seen whole, and that a press moves nothing, is the browser's to show (close-label-in-large-text).
  it('goes to the nearest edge where it fits with 8 px at each end, and to the middle where it does not', () => {
    expect(placeIn(48, 254)).toBe('nearest');
    expect(placeIn(238, 254)).toBe('nearest');
    expect(placeIn(239, 254)).toBe('center');
    expect(placeIn(300, 254)).toBe('center');
  });

  it('is listened for while its section is drawn, and no longer', () => {
    const [addEventListener, removeEventListener] = [vi.fn(), vi.fn()];
    const stop = keepsWhole({ addEventListener, removeEventListener });
    expect(addEventListener.mock.calls).toEqual([['focusin', expect.any(Function)]]);
    expect(removeEventListener).not.toHaveBeenCalled();
    stop?.();
    expect(removeEventListener.mock.calls).toEqual(addEventListener.mock.calls);
    expect(keepsWhole(null)).toBeUndefined();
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
    expect(html).toContain('This page does not send your report.');
    expect(html).toContain('Reports on GitHub Issues are public.');
    // Each whole, written out here: a sentence taken out of the words must fail, not go with them.
    expect(html).toContain(
      '<p>This page does not send your report. Copy or download the technical information below, open a report on ' +
      'GitHub, and add it there with what you did, what you expected and what happened instead. GitHub may ask you ' +
      'to sign in. Support is best effort, with no guaranteed response time.</p>',
    );
    expect(html).toContain(
      '<p>Reports on GitHub Issues are public. Leave out confidential projects, personal details and passwords. If ' +
      'you have found a security problem, report it privately instead.</p>',
    );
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
    expect(html).toContain('pixel ratio and browser features for video export and autosave.');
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

describe('what the help says the report holds', () => {
  const FACTS: TechnicalFacts = {
    appVersion: '4.0.0', builtFrom: 'a'.repeat(40), userAgent: 'Mozilla/5.0 Chrome/140.0.0.0', platform: 'macOS',
    viewportWidth: 1280, viewportHeight: 720, devicePixelRatio: 2, webCodecs: true, indexedDb: true, webLocks: true,
  };
  /** Each fact of the report, by its keys to the last level, and the help's words that name it. */
  const NAMED: Readonly<Record<string, string>> = {
    'schemaVersion': 'report format number',
    'appVersion': 'when known, Route Plotter’s version',
    'builtFrom': 'when known, Route Plotter’s version and build',
    'generatedAt': 'It gives the time',
    'environment.userAgent': 'what your browser says about itself',
    'environment.platform': 'what your browser says about itself and your system',
    'environment.viewport.width': 'the window size',
    'environment.viewport.height': 'the window size',
    'environment.devicePixelRatio': 'pixel ratio',
    'capabilities.webCodecs': 'browser features for video export',
    'capabilities.indexedDb': 'browser features for video export and autosave',
    'capabilities.webLocks': 'browser features for video export and autosave',
  };
  const keysOf = (value: object, before = ''): string[] =>
    Object.entries(value).flatMap(([key, held]: [string, unknown]) =>
      typeof held === 'object' && held !== null ? keysOf(held, `${before}${key}.`) : [`${before}${key}`]);

  it('names every fact the report holds, to the last level, and no fact it does not hold', () => {
    const report = reportOf(FACTS, AT);
    expect(JSON.stringify(report), 'a fact of the full report is not known').not.toMatch(/unavailable|null|redacted/);
    expect(keysOf(report).sort()).toEqual(Object.keys(NAMED).sort());
    for (const [key, words] of Object.entries(NAMED))
      expect.soft(REPORT_WORDS.help, `the help does not name ${key}`).toContain(words);
  });

  it('says “when known” of the version and the build, which a report may not have', () => {
    const report = reportOf({ ...FACTS, appVersion: null, builtFrom: null }, AT);
    expect([report.appVersion, report.builtFrom]).toEqual(['unavailable', 'unavailable']);
    expect(REPORT_WORDS.help).toContain('and, when known, Route Plotter’s version and build.');
  });
});

describe('Copy and Download', () => {
  it('hand on the very text shown, and say what came of it', async () => {
    const parts = stand();
    expect(await copyReport(parts, TEXT)).toBe('Copied. This does not send it.');
    expect(parts.copy.mock.calls).toEqual([[TEXT]]);
    expect(downloadReport(parts, TEXT))
      .toBe(`Your browser was asked to save ${NAME}. If no file appears, choose Copy. This does not send it.`);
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

describe('a copy the browser holds up', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  const COPIED = 'Copied. This does not send it.';
  const timed = () => {
    const shown: string[] = [];
    const press = answerLine((words) => shown.push(words), (call, ms) => { setTimeout(call, ms); });
    return { shown, press, pass: (ms: number) => vi.advanceTimersByTimeAsync(ms) };
  };
  /** A copy that waits until it is let go or refused. */
  const held = () => {
    let settle: { readonly go: () => void; readonly refuse: () => void } = { go: nothing, refuse: nothing };
    const copy = () => new Promise<void>((go, no) => {
      settle = { go, refuse: () => { no(new Error('NotAllowedError')); } };
    });
    return { work: () => copyReport({ copy }, TEXT), go: () => { settle.go(); }, refuse: () => { settle.refuse(); } };
  };

  it('is said after one second, and not before, until its answer stands alone', async () => {
    for (const end of ['go', 'refuse'] as const) {
      const [{ shown, press, pass }, copy] = [timed(), held()];
      void press(copy.work);
      await pass(999);
      expect(shown, 'the line spoke within the first second').toEqual(['']);
      await pass(1);
      expect(shown, 'a copy held for a second is not said').toEqual(['', 'Copying…']);
      await pass(60_000);
      expect(shown, 'the line changed while the copy still waited').toEqual(['', 'Copying…']);
      copy[end]();
      await pass(5000);
      expect(shown, 'the answer does not stand alone after “Copying…”')
        .toEqual(['', 'Copying…', end === 'go' ? COPIED : REPORT_WORDS.notCopied]);
    }
  });

  it('is never said of a copy answered sooner, even one whose answer shows after the second', async () => {
    for (const ms of [0, 500, 950, 999]) {
      const [{ shown, press, pass }, copy] = [timed(), held()];
      void press(copy.work);
      await pass(ms);
      copy.go();
      await pass(5000);
      expect(shown, `a copy answered after ${String(ms)} ms was said to wait`).toEqual(['', COPIED]);
    }
  });

  it('never writes over a later press: not its answer, and not its own first second', async () => {
    const [{ shown, press, pass }, first, second] = [timed(), held(), held()];
    void press(first.work);
    await pass(500);
    void press(() => 'downloaded');
    await pass(5000);
    expect(shown, 'an earlier copy’s “Copying…” wrote over a later answer').toEqual(['', '', 'downloaded']);
    void press(first.work);
    await pass(500);
    void press(second.work);
    await pass(999);
    expect(shown.slice(3), 'an earlier copy spoke in a later one’s first second').toEqual(['', '']);
    await pass(1);
    expect(shown.slice(3), 'the later copy is not said to wait').toEqual(['', '', 'Copying…']);
  });

  it('needs no room of its own: its words are shorter than any answer’s, whose room is kept', () => {
    expect(REPORT_WORDS.copying).toBe('Copying…');
    for (const words of REPORT_ANSWERS)
      expect(REPORT_WORDS.copying.length, `“Copying…” is no shorter than “${words}”`).toBeLessThan(words.length);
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
