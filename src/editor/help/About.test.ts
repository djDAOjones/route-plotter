// CORE-11 stage 2: Help's About and Privacy as they draw (react-dom/server, no page), and the version they are handed:
// asked for once, told once, and never another version's. What a browser does with them is the page's to prove (the
// journey help-about-and-privacy, tests/a11y/project.mjs).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RETIRED_WORDS } from '../../adapters/io/fixtures';
import { HTML_WORDS } from '../export/htmlExporterLogic';
import { OFFER_WORDS } from '../recovery/offerLogic';
import { holdForVisit } from '../shell/held';
import { Help } from '../shell/Help';
import { About, Privacy } from './About';
import { keepVersion, VERSION_LIMIT_MS, type PageVersion } from './version';
import { ABOUT_WORDS, PRIVACY_WORDS, versionWords } from './words';

const OPEN = 'd3496716febe8f14f8ab920e2070c482a55351e8';
const NEWER = '852ab8d16806a8092b291c5fc063b1814ad6242c';
const RECORD = { version: '4.0.0-preview.67', source: OPEN };
const nothing = (): void => undefined;
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const about = (version: PageVersion) =>
  renderToStaticMarkup(createElement(About, { version: holdForVisit(version), onReport: nothing }));

describe('which version is open, in words', () => {
  it('gives the number and the build when the number is known', () => {
    expect(versionWords({ version: '4.0.0-preview.67', commit: OPEN }))
      .toBe('Version 4.0.0-preview.67, build d349671.');
  });

  it('gives the build alone otherwise, why, and what to do', () => {
    const words = versionWords({ version: null, commit: OPEN });
    expect(words).toMatch(/^This is build d349671\. Its version number is not known: your browser may be showing an /);
    expect(words).toMatch(/Save your project, then reload the page to check\.$/);
  });

  it('claims nothing when the build is not known either', () => {
    expect(versionWords({ version: null, commit: null })).toBe('The version of this page is not known.');
  });
});

describe('the page’s version, held', () => {
  it('is its build at once and its number once the site answers, told once', async () => {
    const load = vi.fn(() => Promise.resolve(RECORD));
    const version = keepVersion(OPEN, load);
    const told = vi.fn();
    version.subscribe(told);
    expect(version.read()).toEqual({ version: null, commit: OPEN });
    await vi.waitFor(() => { expect(told).toHaveBeenCalledTimes(1); });
    expect(version.read()).toEqual({ version: '4.0.0-preview.67', commit: OPEN });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['another version’s record', () => Promise.resolve({ ...RECORD, source: NEWER })],
    ['no record', () => Promise.resolve(null)],
    ['a failure', () => Promise.reject(new Error('offline'))],
  ])('stays its build, and tells no one, after %s', async (_, load) => {
    const version = keepVersion(OPEN, load);
    const told = vi.fn();
    version.subscribe(told);
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(version.read()).toEqual({ version: null, commit: OPEN });
    expect(told).not.toHaveBeenCalled();
  });

  it('waits for a time of its own, by which the browser run tells it from the player’s 30 s', () => {
    expect(VERSION_LIMIT_MS).toBeGreaterThan(0);
    expect(VERSION_LIMIT_MS).not.toBe(30_000); // PLAYER_LIMIT_MS, tests/a11y/project.mjs
  });

  it('asks the site nothing when the page does not know its own build', () => {
    const load = vi.fn(() => Promise.resolve(RECORD));
    expect(keepVersion('', load).read()).toEqual({ version: null, commit: null });
    expect(load).not.toHaveBeenCalled();
  });
});

describe('About, as it draws', () => {
  it('is a section headed About with the version, the licence and its links', () => {
    const html = about({ version: '4.0.0-preview.67', commit: OPEN });
    expect(html).toMatch(/<section[^>]*aria-labelledby="help-about"[^>]*><h3 id="help-about">About<\/h3>/);
    expect(html).toContain('Version 4.0.0-preview.67, build d349671.');
    expect(html).toContain(escape(ABOUT_WORDS.licence));
    expect(html.match(/<a /g)).toHaveLength(ABOUT_WORDS.links.length);
  });

  it('leads only to the project’s home, in a new tab that the link’s own words name and that cannot reach back', () => {
    const links = [...about({ version: null, commit: OPEN }).matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
    expect(links.map((m) => m[2])).toEqual(ABOUT_WORDS.links.map(({ words }) => words));
    for (const [, attributes, words] of links) {
      expect(attributes).toMatch(/href="https:\/\/github\.com\/djDAOjones\/route-plotter(\/blob\/main\/[A-Z_]+\.md)?"/);
      expect(attributes).toContain('target="_blank"');
      expect(attributes).toContain('rel="noopener noreferrer"');
      expect(words).toMatch(/\(opens in a new tab\)$/);
    }
  });
});

describe('Privacy, as it draws', () => {
  it('is a section headed Privacy, each of its paragraphs drawn once', () => {
    const html = renderToStaticMarkup(createElement(Privacy));
    expect(html).toMatch(/<section[^>]*aria-labelledby="help-privacy"[^>]*><h3 id="help-privacy">Privacy<\/h3>/);
    expect([...html.matchAll(/<p>([^<]*)<\/p>/g)].map((m) => m[1])).toEqual(PRIVACY_WORDS.paragraphs.map(escape));
  });

  it('says of a shared HTML page what Export HTML says, and names the saved sessions as the offer does', () => {
    expect(PRIVACY_WORDS.paragraphs).toContain(`Export HTML makes a page that you can share. ${HTML_WORDS.sharing}`);
    expect(PRIVACY_WORDS.paragraphs.filter((words) => words.includes(`“${OFFER_WORDS.title}”`))).toHaveLength(1);
  });

  it('says every way the browser’s copy can go, and what to do to keep the work', () => {
    const kept = PRIVACY_WORDS.paragraphs.find((words) => words.includes(OFFER_WORDS.title)) ?? '';
    for (const way of ['discard it there', 'clear the browser’s data', 'open another project in the same tab',
      'the browser may also remove it', 'use Save project']) expect(kept).toContain(way);
  });

  it('uses none of the retired words', () => {
    const all = [...PRIVACY_WORDS.paragraphs, ABOUT_WORDS.licence, ...ABOUT_WORDS.links.map(({ words }) => words),
      versionWords({ version: null, commit: OPEN })];
    for (const words of all) expect(words).not.toMatch(RETIRED_WORDS);
  });
});

describe('Help with its sections', () => {
  it('draws them after its switch, inside the dialog, and nothing of them while it is closed', () => {
    const draw = (open: boolean) => renderToStaticMarkup(createElement(Help, {
      opener: { current: null }, open, onClose: nothing, mac: true, singleKeys: holdForVisit(true),
    }, createElement(Privacy)));
    const html = draw(true);
    expect(html.indexOf('id="help-privacy"')).toBeGreaterThan(html.indexOf('id="single-keys"'));
    expect(draw(false)).not.toContain('help-privacy');
  });
});
