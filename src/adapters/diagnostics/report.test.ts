// CORE-11 stage 1: what the diagnostics report holds, and what it can never hold (report.ts). v3's cases:
// v3/tests/diagnostics.test.js.
import { describe, expect, it, vi } from 'vitest';
import { REPORT_TYPE, reportOf, reportText, type TechnicalFacts } from './report';

const NOW = new Date('2026-12-24T18:00:00.000Z');
const COMMIT = 'd3496716febe8f14f8ab920e2070c482a55351e8';
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

const FACTS: TechnicalFacts = {
  appVersion: '4.0.0-preview.67',
  builtFrom: COMMIT,
  userAgent: MAC_CHROME,
  platform: 'MacIntel',
  viewportWidth: 1440,
  viewportHeight: 900,
  devicePixelRatio: 2,
  webCodecs: true,
  indexedDb: true,
  webLocks: false,
};
const environmentOf = (facts: Partial<TechnicalFacts>) => reportOf({ ...FACTS, ...facts }, NOW).environment;

describe('the diagnostics report', () => {
  it('is exactly this text, the same each time for the same facts', () => {
    const text = reportText(reportOf(FACTS, NOW));
    expect(text).toBe(`{
  "schemaVersion": 2,
  "appVersion": "4.0.0-preview.67",
  "builtFrom": "${COMMIT}",
  "generatedAt": "2026-12-24T18:00:00.000Z",
  "environment": {
    "userAgent": "${MAC_CHROME}",
    "platform": "MacIntel",
    "viewport": {
      "width": 1440,
      "height": 900
    },
    "devicePixelRatio": 2
  },
  "capabilities": {
    "webCodecs": true,
    "indexedDb": true,
    "webLocks": false
  }
}
`);
    expect(reportText(reportOf(FACTS, NOW))).toBe(text);
    expect(REPORT_TYPE).toBe('application/json;charset=utf-8');
  });

  it('never reads a fact that is not listed: no project, picture, storage, console or address', () => {
    const read = vi.fn(() => 'SENTINEL');
    const handed = { ...FACTS };
    const unlisted = ['project', 'scene', 'labels', 'picture', 'fileName', 'localStorage', 'console', 'url', 'stack'];
    for (const name of unlisted) {
      Object.defineProperty(handed, name, { enumerable: true, get: read });
    }
    expect(reportText(reportOf(handed, NOW))).toBe(reportText(reportOf(FACTS, NOW)));
    expect(read).not.toHaveBeenCalled();
  });

  it.each([
    ['a web address', 'TestAgent https://private.invalid/SENTINEL'],
    ['a web address in brackets', 'TestAgent/1.0 (+https://private.invalid/SENTINEL)'],
    ['another kind of address', 'TestAgent file:///SENTINEL'],
    ['a Mac’s folder', '/Users/private/SENTINEL'],
    ['a folder in brackets', 'TestAgent/1.0 (/Users/private/SENTINEL)'],
    ['a home folder', 'TestAgent ~/SENTINEL'],
    ['a Windows drive', 'TestAgent C:\\Users\\SENTINEL'],
    ['a Windows share', 'TestAgent \\\\server\\SENTINEL'],
    ['a file’s name', 'TestAgent SENTINEL.zip'],
    ['a file’s name in brackets', 'TestAgent/1.0 (SENTINEL.png; x64)'],
    ['a folder in square brackets', 'TestAgent/1.0 [/Users/private/SENTINEL]'],
    ['a folder after a colon', 'TestAgent file:/Users/private/SENTINEL'],
    ['a folder of no usual root', 'TestAgent /mnt/c/SENTINEL'],
    ['a web address with no scheme', 'TestAgent www.private.invalid/plan?name=SENTINEL'],
    ['a file’s name in square brackets', 'TestAgent/1.0 [SENTINEL.png]'],
  ])('leaves out the whole of a browser’s text that holds %s', (_, text) => {
    expect(environmentOf({ userAgent: text }).userAgent).toBe('[redacted]');
    expect(environmentOf({ platform: text }).platform).toBe('[redacted]');
  });

  it.each([
    MAC_CHROME,
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
    'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
    'Mozilla/5.0 (Linux; Android 14; SM-G991B Build/AP2A.240805.005.A1; wv) AppleWebKit/537.36 (KHTML, like Gecko)',
  ])('keeps an ordinary browser’s own text: %s', (text) => {
    expect(environmentOf({ userAgent: text }).userAgent).toBe(text);
  });

  it.each([
    'TestAgent photos/map.png',
    'TestAgent localhost:5173/plan',
    'TestAgent 192.168.0.1/plan',
    'TestAgent clip.3gp',
  ])('lets through what its header says it does, for the author to see: %s', (text) => {
    expect(environmentOf({ userAgent: text }).userAgent).toBe(text);
  });

  it('makes no other value into text, and calls none of its methods', () => {
    const called = vi.fn(() => 'SENTINEL');
    const hostile = { toString: called, valueOf: called, toJSON: called };
    const report = reportOf({
      appVersion: hostile, builtFrom: hostile, userAgent: hostile, platform: hostile,
      viewportWidth: hostile, viewportHeight: Infinity, devicePixelRatio: 0,
      webCodecs: hostile, indexedDb: 1, webLocks: 'true',
    }, new Date(0));
    expect(report).toEqual({
      schemaVersion: 2,
      appVersion: 'unavailable',
      builtFrom: 'unavailable',
      generatedAt: '1970-01-01T00:00:00.000Z',
      environment: {
        userAgent: 'unavailable',
        platform: 'unavailable',
        viewport: { width: null, height: null },
        devicePixelRatio: null,
      },
      capabilities: { webCodecs: false, indexedDb: false, webLocks: false },
    });
    reportText(report);
    expect(called).not.toHaveBeenCalled();
  });

  it('takes a version or a commit only in its own form', () => {
    const tooLong = `${'4'.repeat(61)}.0.0`;
    const versions = ['', ' ', 'my project', 'https://private.invalid', 'holiday-map.png', 'main', tooLong];
    expect(versions.map((appVersion) => reportOf({ ...FACTS, appVersion }, NOW).appVersion))
      .toEqual(versions.map(() => 'unavailable'));
    const commits = ['', 'd349671', COMMIT.toUpperCase(), `${COMMIT}0`, 'main'];
    expect(commits.map((builtFrom) => reportOf({ ...FACTS, builtFrom }, NOW).builtFrom))
      .toEqual(commits.map(() => 'unavailable'));
  });

  it('puts a browser’s text on one line and cuts it at its limit', () => {
    expect(environmentOf({ userAgent: ' Test\n\tAgent\u0000 1 ' }).userAgent).toBe('Test Agent 1');
    expect(environmentOf({ userAgent: ' \n ' }).userAgent).toBe('unavailable');
    expect(environmentOf({ userAgent: 'a'.repeat(600) }).userAgent).toHaveLength(512);
    expect(environmentOf({ platform: 'a'.repeat(600) }).platform).toHaveLength(128);
  });

  it('rounds the window’s size and the pixel ratio', () => {
    expect(environmentOf({ viewportWidth: 1023.6, viewportHeight: -1, devicePixelRatio: 1.33333 }))
      .toMatchObject({ viewport: { width: 1024, height: null }, devicePixelRatio: 1.333 });
  });

  it.each([Number.MAX_VALUE, 0.0004])('gives a pixel ratio of %s, no number once rounded, as null', (ratio) => {
    const report = reportOf({ ...FACTS, devicePixelRatio: ratio }, NOW);
    expect(report.environment.devicePixelRatio).toBeNull();
    expect(JSON.parse(reportText(report))).toEqual(report);
  });

  it('asks nothing of the network', () => {
    const asked = vi.fn();
    vi.stubGlobal('fetch', asked);
    vi.stubGlobal('XMLHttpRequest', asked);
    vi.stubGlobal('WebSocket', asked);
    try {
      reportText(reportOf(FACTS, NOW));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(asked).not.toHaveBeenCalled();
  });

  it('refuses a date that is no date', () => {
    expect(() => reportOf(FACTS, new Date('never'))).toThrow(RangeError);
  });
});
