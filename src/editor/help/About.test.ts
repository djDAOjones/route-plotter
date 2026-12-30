// CORE-11 stage 2: Help's About and Privacy as they draw (react-dom/server, no page), and the version they are handed:
// asked for once, told once, and never another version's. What a browser does with them is the page's to prove (the
// journey help-about-and-privacy, tests/a11y/project.mjs).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Project } from '../../adapters/io/format';
import { decodeHeader, png, RETIRED_WORDS } from '../../adapters/io/fixtures';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import { openDatabase, type Store as Database } from '../../adapters/storage/indexeddb';
import { STORES } from '../../adapters/storage/names';
import { createRecovery } from '../../adapters/storage/recovery';
import { fakeIndexedDb, memoryLocks } from '../../adapters/storage/standins';
import { newRoute, newScene } from '../../core/model/scene';
import { addPoint } from '../canvas/commands';
import { createHtmlExporter, HTML_WORDS } from '../export/htmlExporterLogic';
import { OFFER_WORDS } from '../recovery/offerLogic';
import { holdForVisit } from '../shell/held';
import { Help } from '../shell/Help';
import { createStore } from '../store/store';
import { HOLD_MS } from '../kit/announce';
import { About, Privacy } from './About';
import { tellLateVersion } from './heard';
import { keepVersion, VERSION_LIMIT_MS, type PageVersion } from './version';
import { ABOUT_WORDS, PRIVACY_WORDS, versionWords } from './words';

const OPEN = 'd3496716febe8f14f8ab920e2070c482a55351e8';
const NEWER = '852ab8d16806a8092b291c5fc063b1814ad6242c';
const RECORD = { version: '4.0.0-preview.67', source: OPEN };
const nothing = (): void => undefined;
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const about = (version: PageVersion) =>
  renderToStaticMarkup(createElement(About, { version: holdForVisit(version), onReport: nothing }));

/** The paragraph about the browser's own copy. */
const copyWords = () => PRIVACY_WORDS.paragraphs.find((words) => words.includes(OFFER_WORDS.title)) ?? '';

/** A project of one route and one picture, told from another's by its name and its picture's width. */
function project(name: string, width: number): Project {
  let n = 0;
  const id = () => `${name}${String((n += 1))}`;
  return { scene: { ...newScene(id), routes: [newRoute(id)] },
    images: [{ id: `${name}-picture`, type: 'image/png', bytes: png(width, 30) }] };
}

/** An editor just loaded: its project's store, and Export HTML's rule over it. */
function editor(held: Project) {
  let n = 0;
  const store = createStore({ project: held, nextId: () => `new-${String((n += 1))}` });
  const exporter = createHtmlExporter({
    store, announce: nothing, withdraw: nothing, canPlay: () => true, enterDraft: () => true,
    player: { read: () => '', take: () => Promise.resolve('') }, download: nothing, now: () => new Date(0),
  });
  const kept = () => ({
    title: exporter.read().title, language: exporter.read().language, undo: store.getState().undo !== null,
    redo: store.getState().redo !== null,
  });
  return { store, exporter, kept };
}

/**
 * A browser's storage and locks, a recovery for each tab, its refusing to write a session or to delete a session or a
 * picture, a listing held as it reads a session's record, and a simulated page closing as its session's record is
 * written: that write never ends, and its locks go with it.
 */
async function browser() {
  const database = await openDatabase(fakeIndexedDb().factory);
  let refuses = false;
  let keeps: string | null = null;
  let closed: (() => void) | null = null;
  let reading: (() => Promise<void>) | null = null;
  const asked: string[] = [];
  const store: Database = { ...database, put: async (name, key, value) => {
    if (refuses && name === STORES.sessions) throw new Error('QuotaExceededError');
    if (closed !== null && name === STORES.sessions) {
      closed();
      await new Promise<never>(nothing);
    }
    await database.put(name, key, value);
  }, get: async (name, key) => {
    if (name === STORES.sessions) await reading?.();
    return database.get(name, key);
  }, delete: async (name, key) => {
    if (name === STORES.images) asked.push(key);
    if (keeps === name) throw new Error('UnknownError');
    await database.delete(name, key);
  } };
  let locks = memoryLocks();
  return {
    closeAtRecord: () => new Promise<void>((resolve) => {
      closed = () => { closed = null; locks = memoryLocks(); resolve(); };
    }),
    recoveryOf: () => createRecovery({ store, locks, decode: decodeHeader }),
    refuse: (on: boolean) => { refuses = on; },
    /** Refuses to delete from this store, or, handed null, from none. */
    keep: (name: string | null) => { keeps = name; },
    /** Holds the next read of a session's record: `reached` once it is asked for, going on at `release`. */
    holdNextRead: () => {
      let release = nothing;
      const go = new Promise<void>((resolve) => { release = resolve; });
      const reached = new Promise<void>((resolve) => {
        reading = () => { reading = null; resolve(); return go; };
      });
      return { reached, release: () => { release(); } };
    },
    /** The keys of the pictures whose deletion was asked for, refused or not. */
    asked,
    pictures: async () => {
      const keys = await database.keys(STORES.images);
      return Promise.all(keys.map(async (key) => ({ key, bytes: await database.get(STORES.images, key) })));
    },
    kept: async () => [await database.keys(STORES.sessions), await database.keys(STORES.images)].map((k) => k.length),
  };
}

describe('which version is open, in words', () => {
  it('gives the number and the build when the number is known', () => {
    expect(versionWords({ version: '4.0.0-preview.67', commit: OPEN }))
      .toBe('Version 4.0.0-preview.67, build d349671.');
  });

  it('gives the build alone otherwise, why, and what to do', () => {
    const words = versionWords({ version: null, commit: OPEN });
    expect(words).toMatch(/^This is build d349671\. Its version number is not known: your browser may be showing an /);
    expect(words).toMatch(/When you have finished working, .*reload the page to check the version\. /);
  });

  // Save's chord runs nothing while Help is open, so "save, then reload" followed from here by keyboard lost work.
  it('has Help closed before the save, says why, and has the files confirmed before the reload', () => {
    const words = versionWords({ version: null, commit: OPEN });
    const steps = ['close Help.', 'Save your project', 'confirmed that the files contain your latest changes',
      'reload the page'].map((step) => words.indexOf(step));
    expect(steps).not.toContain(-1);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(words.slice(0, steps[0])).not.toMatch(/\bsave your\b|\breload\b/i);
    expect(words.slice(0, steps[0])).not.toMatch(/\bsav(e|ing)\b/i); // however a save is worded: none before the close
    expect(words).toContain('The Save project shortcut does nothing while Help is open.');
  });

  // Saving keeps the project alone, so "save, then reload" lost a title and a language not yet exported.
  it('advises a reload only once the work is finished, and names what a save and a reload lose', async () => {
    const before = editor(project('A', 40));
    const route = before.store.getState().project.scene.routes[0]?.id ?? '';
    before.store.dispatch(addPoint(route, { x: 0.5, y: 0.5, kind: 'stop' }));
    before.store.dispatch(addPoint(route, { x: 0.6, y: 0.5, kind: 'stop' }));
    before.store.undo();
    before.exporter.retitle('Taith yr afon');
    before.exporter.choose('cy');
    expect(before.kept()).toEqual({ title: 'Taith yr afon', language: 'cy', undo: true, redo: true });
    const version = keepVersion(OPEN, () => Promise.reject(new Error('offline')));
    await vi.waitFor(() => { expect(version.read().waiting).toBeUndefined(); });

    const saved = await saveProject(before.store.getState().project, decodeHeader);
    if (!saved.ok) throw new Error('not saved');
    const opened = await openProject(saved.bytes, decodeHeader);
    if (!opened.ok) throw new Error('not opened');
    const after = editor(project('B', 40));
    after.store.open(opened.project);
    expect(after.store.getState().project.scene).toEqual(before.store.getState().project.scene);
    expect(after.kept()).toEqual({ title: HTML_WORDS.untitled, language: 'en', undo: false, redo: false });

    const [advice = '', lost = ''] = versionWords(version.read()).split(/(?=A reload )/);
    expect(advice).toMatch(new RegExp('^This is build d349671\\. .*\\. When you have finished working, ' +
      'close Help\\. The Save project shortcut does nothing while Help is open\\. Save your project and export ' +
      'anything you need\\. Once you have confirmed that the files contain your latest changes, reload the page to ' +
      'check the version\\. $'));
    expect(lost).toContain(`page title and language you set for ${HTML_WORDS.button}`);
    expect(lost).toContain('does not keep, including'); // the video format and the single-key switch go back too
    expect(lost).toMatch(/the steps you could undo or redo\.$/);
  });

  it('gives the build alone while the number is awaited: no wait shown, no reason and nothing to do', () => {
    expect(versionWords({ version: null, commit: OPEN, waiting: true }))
      .toBe('This is build d349671.');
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
    expect(version.read()).toEqual({ version: null, commit: OPEN, waiting: true });
    await vi.waitFor(() => { expect(told).toHaveBeenCalledTimes(1); });
    expect(version.read()).toEqual({ version: '4.0.0-preview.67', commit: OPEN });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['another version’s record', () => Promise.resolve({ ...RECORD, source: NEWER })],
    ['no record', () => Promise.resolve(null)],
    ['a failure', () => Promise.reject(new Error('offline'))],
  ])('stays its build after %s, and tells once that the wait is over, not before', async (_, load) => {
    const version = keepVersion(OPEN, load);
    const told = vi.fn();
    version.subscribe(told);
    expect(versionWords(version.read())).not.toMatch(/reload/);
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(version.read()).toEqual({ version: null, commit: OPEN });
    expect(versionWords(version.read())).toMatch(/reload the page to check the version\. /);
    expect(told).toHaveBeenCalledTimes(1);
  });

  it('waits, with no advice to reload, for as long as a good answer is held', async () => {
    let letGo: (record: unknown) => void = nothing;
    const version = keepVersion(OPEN, () => new Promise((resolve) => { letGo = resolve; }));
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(versionWords(version.read())).toBe('This is build d349671.');
    letGo(RECORD);
    await vi.waitFor(() => {
      expect(versionWords(version.read())).toBe('Version 4.0.0-preview.67, build d349671.');
    });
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

describe('a version answer that comes while Help is open, as it is heard', () => {
  /** A live region that keeps every text written to it, a timer run by hand, and a page whose answer is held. */
  function open(built = OPEN) {
    const written: (string | null)[] = [];
    const live: string[] = [];
    const timers: { callback: () => void; ms: number }[] = [];
    const region = {
      setAttribute: (_: 'aria-live', value: string) => { live.push(value); },
      get textContent() { return written.at(-1) ?? ''; },
      set textContent(text: string | null) { written.push(text); },
    };
    let answer: (record: unknown) => void = nothing;
    let fail: (why: Error) => void = nothing;
    const version = keepVersion(built, () => new Promise((resolve, reject) => { answer = resolve; fail = reject; }));
    const tell = () => tellLateVersion(version, region, (callback, ms) => timers.push({ callback, ms }));
    const settled = () => new Promise((resolve) => { setTimeout(resolve, 0); });
    return { written, live, timers, version, tell, settled,
      answer: (record: unknown) => { answer(record); }, fail: () => { fail(new Error('offline')); } };
  }

  it('has an empty polite status region to be told in, drawn while the answer is awaited and once it is in', () => {
    const region = /<div role="status" aria-live="polite" class="cds--visually-hidden"><\/div>/g;
    expect(about({ version: null, commit: OPEN, waiting: true }).match(region)).toHaveLength(1);
    expect(about({ version: null, commit: OPEN }).match(region)).toHaveLength(1);
  });

  it.each([
    ['the failure', (page: ReturnType<typeof open>) => { page.fail(); }, /Its version number is not known: .*redo\.$/],
    ['another build’s record', (page: ReturnType<typeof open>) => { page.answer({ ...RECORD, source: NEWER }); },
      /Its version number is not known: .*redo\.$/],
    ['the number', (page: ReturnType<typeof open>) => { page.answer(RECORD); },
      /^Version 4\.0\.0-preview\.67, build d349671\.$/],
  ])('says %s whole, once, politely, and nothing before it', async (_, end, words) => {
    const page = open();
    page.tell();
    await page.settled();
    expect(page.written).toEqual([]);
    end(page);
    await page.settled();
    expect(page.written).toEqual([versionWords(page.version.read())]); // the very words About shows
    expect(page.written[0]).toMatch(words);
    expect(page.live).toEqual(['polite']);
    expect(page.timers.map(({ ms }) => ms)).toEqual([HOLD_MS]);
    page.timers[0]?.callback();
    expect(page.written.slice(1)).toEqual(['']); // empty again, so that the words are not read twice for long
  });

  it('says nothing of an answer that came before Help opened, nor of a page that knows no build', async () => {
    const early = open();
    early.fail();
    await early.settled();
    early.tell();
    await early.settled();
    expect(early.written).toEqual([]);
    const unknown = open('');
    unknown.tell();
    await unknown.settled();
    expect(unknown.written).toEqual([]);
  });

  it('says nothing once Help has closed', async () => {
    const page = open();
    page.tell()();
    page.fail();
    await page.settled();
    expect(page.version.read()).toEqual({ version: null, commit: OPEN });
    expect(page.written).toEqual([]);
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

  it('says that a saved project holds the project’s settings, not the editor’s', () => {
    expect(PRIVACY_WORDS.paragraphs.join(' ')).toContain('routes, labels, timings and project settings');
  });

  it('promises that a saved project keeps a picture’s stored details, and that no file names are added', () => {
    // Written out here, as whole sentences: held to PRIVACY_WORDS, a promise turned round would agree with itself.
    const sentences = PRIVACY_WORDS.paragraphs.flatMap((words) => words.split(/(?<=\.) /));
    expect.soft(sentences, 'the notice does not say that a picture’s stored details are kept').toContain(
      'A saved project holds your routes, labels, timings and project settings, including anything you have hidden, ' +
        'and each of its pictures whole, with any details stored inside it, such as where a photo was taken and on ' +
        'which camera.');
    expect.soft(sentences, 'the notice does not say that Route Plotter adds no file names')
      .toContain('Route Plotter does not add your pictures’ file names.');
  });

  it('says every way the browser’s copy can go, and what to do to keep the work', () => {
    const kept = copyWords();
    for (const way of ['discard it there', 'clear the browser’s data', 'open another project in the same tab',
      'the browser may also remove it', 'close Help and use Save project']) expect(kept).toContain(way);
    // As a whole sentence: the same words after "do not" would hold the phrase above and say the opposite.
    expect(kept.split(/(?<=\.) /)).toContain('To keep your work, close Help and use Save project.');
  });

  it('says that an earlier project’s copy stays when a write of the next one’s is refused, as it does', async () => {
    const { recoveryOf, refuse } = await browser();
    const [first, second] = [project('a', 40), project('b', 41)];
    // One tab: the first project's copy is written, then the second's in its place, refused, then taken. Both by
    // recovery's own `write`: opening a project and changing it, which lead to one, are not done here.
    const tab = recoveryOf();
    await tab.start('tab');
    await tab.write(first, 1);
    refuse(true);
    await expect(tab.write(second, 2)).rejects.toThrow('QuotaExceededError');
    await tab.stop();
    const next = recoveryOf();
    const left = await next.restore('tab');
    expect(left.ok && left.project).toEqual(first);
    refuse(false);
    await next.write(second, 3);
    await next.stop();
    const replaced = await recoveryOf().restore('tab');
    expect(replaced.ok && replaced.project).toEqual(second);

    expect(copyWords()).toContain('this browser tries to keep a copy');
    expect(copyWords()).toContain('If the browser cannot save the newer copy, the older one stays');
  });

  it('promises no copy where there may be none: a first write refused leaves nothing to list or open', async () => {
    const { recoveryOf, refuse } = await browser();
    const tab = recoveryOf();
    await tab.start('tab');
    refuse(true);
    await expect(tab.write(project('a', 40), 1)).rejects.toThrow('QuotaExceededError');
    await tab.stop();
    expect(await recoveryOf().offers()).toEqual([]);
    expect((await recoveryOf().restore('tab')).ok).toBe(false);

    expect(copyWords()).toContain(`any copy it finds is listed under “${OFFER_WORDS.title}”`);
    expect(copyWords()).toContain('anyone who uses this browser after you may be able to open a copy it has kept');
    expect(copyWords()).not.toMatch(/it is offered|can open it/);
  });

  it('says that a copy open in another tab is not listed, as it is not until that tab lets it go', async () => {
    const { recoveryOf } = await browser();
    const [tab, other] = [recoveryOf(), recoveryOf()];
    await tab.start('tab');
    await tab.write(project('a', 40), 1);
    expect(await other.offers()).toEqual([]);
    expect((await other.restore('tab')).ok).toBe(false);
    await tab.stop();
    expect(await other.offers()).toMatchObject([{ kind: 'restorable', id: 'tab' }]);

    expect(copyWords()).toContain('unless another tab is using or checking it.');
  });

  it('says that a copy another tab is checking is not listed, as it is not while that tab lists it', async () => {
    const { recoveryOf, holdNextRead } = await browser();
    const tab = recoveryOf();
    await tab.start('tab');
    await tab.write(project('a', 40), 1);
    await tab.stop();
    const [one, two] = [recoveryOf(), recoveryOf()];
    const { reached, release } = holdNextRead();
    const listing = one.offers();
    await reached;
    expect(await two.offers()).toEqual([]); // hidden, though neither tab has restored it
    release();
    expect(await listing).toMatchObject([{ kind: 'restorable', id: 'tab' }]);
    expect(await two.offers()).toMatchObject([{ kind: 'restorable', id: 'tab' }]); // for that moment alone

    expect(copyWords()).toContain('unless another tab is using or checking it.');
  });

  it('says a session may still be available if Discard fails, as it is, whole, if refused its delete', async () => {
    const { recoveryOf, keep, kept } = await browser();
    const held = project('a', 40);
    const tab = recoveryOf();
    await tab.start('tab');
    await tab.write(held, 1);
    await tab.stop();
    keep(STORES.sessions);
    await expect(recoveryOf().discard('tab')).rejects.toThrow('UnknownError');
    expect(await kept()).toEqual([1, 1]);
    expect(await recoveryOf().offers()).toMatchObject([{ kind: 'restorable', id: 'tab' }]);
    const left = await recoveryOf().restore('tab');
    expect(left.ok && left.project).toEqual(held);

    expect(copyWords()).toContain('When Discard succeeds, it removes the saved session. If it fails, the session may ' +
      'still be available.');
  });

  it('says picture data may remain after Discard or a newer copy, as it does if a delete is refused', async () => {
    const { recoveryOf, keep, kept } = await browser();
    const tab = recoveryOf();
    await tab.start('tab');
    await tab.write(project('a', 40), 1);
    keep(STORES.images);
    expect(await tab.write(project('b', 41), 2)).toEqual({ ok: true });
    await tab.stop();
    expect(await kept()).toEqual([1, 2]); // one session, the newer; its picture and the older one's
    expect(await recoveryOf().discard('tab')).toEqual({ ok: true });
    expect(await kept()).toEqual([0, 2]); // no session, both pictures

    expect(copyWords()).toContain('After you discard a session or a newer copy replaces it, data from its pictures ' +
      'may remain in this browser if the browser refuses to delete it.');
    expect(copyWords()).not.toMatch(/copy stays in this browser until|cleared later|in the end/);
  });

  it('says a first copy cut short may leave pictures and no session, as a simulated page closing does', async () => {
    const { recoveryOf, closeAtRecord, keep, kept, asked, pictures } = await browser();
    const held = project('a', 40);
    const tab = recoveryOf();
    await tab.start('tab');
    const closing = closeAtRecord();
    void tab.write(held, 1); // never ends: the page is gone
    await closing;
    expect(await kept()).toEqual([0, 1]); // no session, its picture
    const left = await pictures();
    expect(left.map(({ bytes }) => bytes)).toEqual(held.images.map(({ bytes }) => bytes)); // the original, whole
    expect(asked).toEqual([]);
    keep(STORES.images);
    expect(await recoveryOf().offers()).toEqual([]); // the next visit lists none, tries to clear it and is refused
    expect(asked).toEqual(left.map(({ key }) => key));
    expect(await pictures()).toEqual(left);
    keep(null);
    expect(await recoveryOf().offers()).toEqual([]); // the visit after is allowed to clear it
    expect(await kept()).toEqual([0, 0]);

    expect(copyWords()).toContain('If the page closes while the browser is saving its first copy of a project, the ' +
      'project’s pictures may remain in this browser with no saved session listed.');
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
    expect(html).toContain('id="single-keys"'); // a missing switch is at -1, which anything comes after
    expect(html.indexOf('id="help-privacy"')).toBeGreaterThan(html.indexOf('id="single-keys"'));
    expect(draw(false)).not.toContain('help-privacy');
  });
});
