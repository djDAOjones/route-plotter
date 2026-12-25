// CORE-10 stage 4: what one press of Export HTML makes, or says instead (htmlExporterLogic.ts), on the real store, the
// real builder and the real check of what a page may hold; the player's text, the download and the clock are stand-ins.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { partOf, tagsOf } from '../../adapters/html/standins';
import { png } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../../core/model/scene';
import { checkPage } from '../../exported/frame';
import { addPoint } from '../canvas/commands';
import { createStore } from '../store/store';
import { EXPORTER_WORDS } from './exporterLogic';
import { createHtmlExporter, HTML_WORDS } from './htmlExporterLogic';
import { PAGE_LANGUAGES } from './pageLanguages';
import { OtherPlayer } from './playerText';

const PLAYER = 'var RoutePlotterPlayer={start:function(){}};';
const NAME = 'route-animation-2026-12-23T14-05-09.html';
const PICTURE = { id: 'map', type: 'image/png' as const, bytes: png(1600, 900) };
const OWN = { id: 'own', type: 'image/png' as const, bytes: png(20, 20) };

/** A project of one route with a stop for each label, joined in turn; the lead's head is the picture `head`, if any. */
function projectOf(labels: readonly string[], images: Project['images'] = [PICTURE], head = ''): Project {
  let n = 0;
  const nextId = () => `${labels.join('')}-${String((n += 1))}`;
  const points = labels.map((label, i) => ({ ...newPoint(nextId, { x: i / 10, y: 0.5, kind: 'stop' }), label }));
  const lines = points.slice(1).map((point, i) => newLine(nextId, points[i]?.id ?? '', point.id));
  const made = newRoute(nextId);
  const settings = head === '' ? made.settings
    : { ...made.settings, lead: { ...made.settings.lead, headStyle: 'custom' as const, headPicture: head } };
  const route = { ...made, settings, points, lines, leadStart: points[0]?.id ?? null };
  return { scene: { ...newScene(nextId), routes: [route] }, images };
}

const withSettings = (project: Project, change: (settings: Scene['settings']) => Partial<Scene['settings']>): Project =>
  ({ ...project, scene: { ...project.scene,
    settings: { ...project.scene.settings, ...change(project.scene.settings) } } });

type Options = Parameters<typeof createHtmlExporter>[0];

/** The exporter on a real store holding `project`; its player has come unless `waits`. */
function page(project: Project = projectOf(['Quay', 'Mill']), change: Partial<Options> = {}, waits = false) {
  let ids = 0;
  const store = createStore({ project, nextId: () => `new-${String((ids += 1))}` });
  const said: string[] = [];
  const files: { readonly html: string; readonly type: string; readonly name: string }[] = [];
  let come: { readonly give: (text: string) => void; readonly fail: () => void } | null = null;
  const take = vi.fn(() => new Promise<string>((resolve, reject) => {
    come = { give: resolve, fail: () => { reject(new Error('offline')); } };
  }));
  const exporter = createHtmlExporter({
    store,
    announce: (words) => said.push(words),
    withdraw: () => undefined,
    canPlay: () => true,
    enterDraft: () => true,
    player: { read: () => (waits ? null : PLAYER), take },
    download: (bytes, type, name) => files.push({ html: new TextDecoder().decode(bytes), type, name }),
    now: () => new Date('2026-12-23T14:05:09.123Z'),
    ...change,
  });
  const words = () => {
    const { status } = exporter.read();
    return 'words' in status ? status.words : status.kind;
  };
  return { store, said, files, exporter, take, words, player: () => come };
}

/** What the page's data holds, by the exported player's own check; and its title and canvas's name. */
function readBack(html = '') {
  const checked = checkPage(JSON.parse(partOf(html, 'player-data').text));
  if (!checked.ok) throw new Error(`the player would refuse the page: ${checked.problems.join('; ')}`);
  const title = tagsOf(html).find(({ name }) => name === 'title');
  return {
    title: title?.text,
    marked: title?.language,
    named: partOf(html, 'player-canvas').attributes.get('aria-label'),
    labels: checked.page.scene.routes.flatMap(({ points }) => points.map(({ label }) => label)),
    background: checked.page.background,
    language: checked.page.language,
    picture: tagsOf(html).find(({ attributes }) => attributes.get('id') === 'player-background')?.attributes.get('src'),
  };
}

const dataUrl = (bytes: Uint8Array) => `data:image/png;base64,${btoa(String.fromCharCode(...bytes))}`;

describe('one press, the player come', () => {
  it('hands over one page in the press’s own turn: its type, its name, the author’s words and the picture', () => {
    const { exporter, files, said, words } = page();
    exporter.retitle('Trent & <Derwent>');
    void exporter.start();
    expect(files).toHaveLength(1);
    expect(files[0]).toMatchObject({ type: 'text/html;charset=utf-8', name: NAME });
    expect(files[0]?.html).toContain(PLAYER);
    expect(readBack(files[0]?.html)).toEqual({
      title: 'Trent & <Derwent>', marked: 'en', named: 'Animated route map: Trent & <Derwent>', language: 'en',
      labels: ['Quay', 'Mill'], background: { width: 1600, height: 900 }, picture: dataUrl(PICTURE.bytes),
    });
    expect(words()).toBe(HTML_WORDS.done(NAME));
    expect(said).toEqual([`HTML export complete: ${NAME} downloaded.`]);
  });

  it('letters outside ASCII reach the file as UTF-8', () => {
    const { exporter, files } = page(projectOf(['Tŷ', '地図']));
    exporter.retitle('Llwybr yr Ŵyl 🗺');
    void exporter.start();
    expect(readBack(files[0]?.html)).toMatchObject({ title: 'Llwybr yr Ŵyl 🗺', labels: ['Tŷ', '地図'] });
  });

  it('the title starts as what a blank one becomes, and so does the page of either', () => {
    const { exporter, files } = page();
    expect(exporter.read()).toMatchObject({ title: 'Route animation', language: 'en' });
    void exporter.start();
    exporter.retitle('  ');
    void exporter.start();
    expect(files[0]?.html).toBe(files[1]?.html);
    expect(readBack(files[1]?.html).title).toBe('Route animation');
  });

  it('a project with no picture is exported, and so is one whose picture does not show, without it', () => {
    const none = page(projectOf(['Quay', 'Mill'], []));
    void none.exporter.start();
    expect(readBack(none.files[0]?.html)).toMatchObject({ background: null, picture: undefined });
    const hidden = page(withSettings(projectOf(['Quay', 'Mill']), ({ background }) =>
      ({ background: { ...background, showImage: false } })));
    void hidden.exporter.start();
    expect(readBack(hidden.files[0]?.html))
      .toMatchObject({ background: { width: 1600, height: 900 }, picture: undefined });
  });

  it('a scene that names another of the project’s pictures is exported', () => {
    const { exporter, files, words } = page(projectOf(['Quay', 'Mill'], [PICTURE, OWN], 'own'));
    void exporter.start();
    expect(words()).toBe(HTML_WORDS.done(NAME));
    expect(files).toHaveLength(1);
  });

  it('a second press makes a second page, of the scene as it is then', () => {
    const { exporter, files, store } = page();
    void exporter.start();
    const route = store.getState().project.scene.routes[0]?.id ?? '';
    expect(store.dispatch(addPoint(route, { x: 0.9, y: 0.9, kind: 'stop' })).ok).toBe(true);
    void exporter.start();
    expect(files.map(({ html }) => readBack(html).labels.length)).toEqual([2, 3]);
  });
});

describe('what the author is told a shared page holds', () => {
  it('is these words, whole: each is true of the page buildPage makes', () => {
    expect(HTML_WORDS.sharing).toBe(
      'The HTML file holds your routes, timings and labels, including lines and markers you have hidden and labels ' +
      'that are never reached, and your whole background picture, with any details stored inside it, such as where a ' +
      'photo was taken and on which camera. Left out: labels set to Off, every label when Text labels is ' +
      'off, and the background picture when Show image is off. Nothing is uploaded: this leaves your ' +
      'browser only if you share the file.');
  });
});

describe('the language of the title and labels', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('names are the same in a browser that knows no language by name', async () => {
    // Chrome has no name for some languages, and gives back the tag it was asked for.
    vi.stubGlobal('Intl', { ...Intl, DisplayNames: class { of(tag: string): string { return tag; } } });
    vi.resetModules();
    const { PAGE_LANGUAGES: listed } = await import('./pageLanguages');
    expect(listed.map(({ tag, name }) => `${tag} ${name}`)).toEqual([
      'en English', 'bn Bangla', 'zh Chinese', 'kw Cornish', 'nl Dutch', 'fr French', 'de German', 'el Greek',
      'gu Gujarati', 'hi Hindi', 'ga Irish', 'it Italian', 'ja Japanese', 'la Latin', 'gv Manx', 'pl Polish',
      'pt Portuguese', 'pa Punjabi', 'ro Romanian', 'sco Scots', 'gd Scottish Gaelic', 'so Somali', 'es Spanish',
      'tr Turkish', 'uk Ukrainian', 'cy Welsh', ' Another, or several',
    ]);
  });

  it('English is first and is exactly the page’s own; the last is not known; each makes a page that plays', () => {
    expect(PAGE_LANGUAGES[0]).toEqual({ tag: 'en', name: 'English' });
    expect(PAGE_LANGUAGES.at(-1)).toEqual({ tag: '', name: 'Another, or several' });
    const { exporter, files } = page();
    exporter.retitle('Taith');
    for (const { tag } of PAGE_LANGUAGES) {
      exporter.choose(tag);
      void exporter.start();
    }
    expect(files.map(({ html }) => readBack(html)).map(({ language, marked, named }) => [language, marked, named]))
      .toEqual(PAGE_LANGUAGES.map(({ tag }) =>
        [tag, tag, tag === 'en' ? 'Animated route map: Taith' : 'Animated route map']));
  });

  it('each has a name of its own, never its tag; none is written from right to left', () => {
    const names = PAGE_LANGUAGES.map(({ name }) => name);
    expect(new Set(names).size).toBe(names.length);
    expect(PAGE_LANGUAGES.filter(({ tag, name }) => tag === name)).toEqual([]);
    expect(names).toEqual(expect.arrayContaining(['Welsh', 'Irish', 'Scottish Gaelic']));
    const directions = PAGE_LANGUAGES.filter(({ tag }) => tag !== '')
      .map(({ tag }) => new Intl.Locale(tag).maximize().script);
    for (const script of ['Arab', 'Hebr', 'Thaa', 'Syrc', 'Nkoo']) expect(directions).not.toContain(script);
  });

  it('a tag that is not in the list is ignored', () => {
    const { exporter } = page();
    exporter.choose('cy');
    exporter.choose('en-GB');
    expect(exporter.read().language).toBe('cy');
  });

  it('a title typed and a language chosen leave the news under the button as it stands: a wait, an end, a stop', () => {
    for (const [parts, kind] of [[page(undefined, {}, true), 'making'], [page(), 'done'],
      [page(undefined, { canPlay: () => false }), 'refused']] as const) {
      void parts.exporter.start();
      const news = parts.exporter.read().status;
      expect(news.kind).toBe(kind);
      parts.exporter.retitle('Taith');
      parts.exporter.choose('cy');
      expect(parts.exporter.read()).toEqual({ title: 'Taith', language: 'cy', status: news });
    }
  });
});

describe('refused, in words that say what to do', () => {
  const refusedWith = async (parts: ReturnType<typeof page>, expected: string) => {
    await parts.exporter.start();
    expect(parts.exporter.read().status).toEqual({ kind: 'refused', words: expected });
    expect(parts.said).toEqual([`HTML not exported. ${expected}`]);
    expect(parts.files).toEqual([]);
  };

  it('nothing to play: Export video’s words; no player waited for', async () => {
    const parts = page(undefined, { canPlay: () => false }, true);
    await refusedWith(parts, EXPORTER_WORDS.nothingToPlay);
    expect(parts.take).not.toHaveBeenCalled();
  });

  it('a scene of no length; no player waited for', async () => {
    const still = projectOf(['Quay', 'Mill']);
    const routes = still.scene.routes.map((route) =>
      ({ ...route, lines: [], points: route.points.map((point) => ({ ...point, pauseMs: 0 })) }));
    const parts = page(withSettings({ ...still, scene: { ...still.scene, routes } }, ({ clock }) =>
      ({ clock: { ...clock, holdAtStartMs: 0, holdAtEndMs: 0 } })), {}, true);
    await refusedWith(parts, HTML_WORDS.noLength);
    expect(parts.take).not.toHaveBeenCalled();
  });

  it('a background that is no picture', async () => {
    const broken = { ...PICTURE, bytes: new TextEncoder().encode('<svg/>') };
    await refusedWith(page(projectOf(['Quay', 'Mill'], [broken])), HTML_WORDS.reasons.background);
  });

  it('a player that would end its own element', async () => {
    await refusedWith(
      page(undefined, { player: { read: () => `${PLAYER}"</script>"`, take: () => Promise.reject(new Error()) } }),
      HTML_WORDS.reasons.player,
    );
  });

  it.each(['scene', 'language', 'background', 'player'] as const)('the builder’s own %s', async (reason) => {
    await refusedWith(page(undefined, { build: () => ({ ok: false, reason }) }), HTML_WORDS.reasons[reason]);
  });

  it('a player of another version of the app: no page, and the words say to save and reload', async () => {
    const take = () => Promise.reject(new OtherPlayer());
    const { said, files, exporter, words } = page(undefined, { player: { read: () => null, take } });
    await exporter.start();
    expect(words()).toBe('The part that plays the page comes from another version of Route Plotter. Save your project, '
      + 'reload Route Plotter, then export again.');
    expect(said.at(-1)).toBe(HTML_WORDS.refused(words()));
    expect(files).toEqual([]);
  });

  it('a player that cannot be loaded; the next press loads it and works', async () => {
    const parts = page(undefined, {}, true);
    const first = parts.exporter.start();
    parts.player()?.fail();
    await first;
    expect(parts.words()).toBe(HTML_WORDS.reasons.player);
    const second = parts.exporter.start();
    parts.player()?.give(PLAYER);
    await second;
    expect(parts.take).toHaveBeenCalledTimes(2);
    expect(parts.words()).toBe(HTML_WORDS.done(NAME));
    expect(parts.files).toHaveLength(1);
  });

  it('a download the browser refused', async () => {
    await refusedWith(
      page(undefined, { download: () => { throw new Error('blocked'); } }),
      'The page was made but could not be downloaded (blocked). Export again.',
    );
  });

  const fails = () => { throw new Error('it broke'); };
  it.each<[string, Partial<Options>]>([
    ['canPlay', { canPlay: fails }],
    ['enterDraft', { enterDraft: fails }],
    ['the player kept', { player: { read: fails, take: fails } }],
    ['the builder', { build: fails }],
    ['the clock', { now: fails }],
  ])('a throw from %s', async (_what, change) => {
    await refusedWith(page(undefined, change), HTML_WORDS.failed('it broke'));
  });

  it('a throw from the store, and one from the builder after a wait', async () => {
    const store = { getState: fails, heed: () => () => undefined };
    await refusedWith(page(undefined, { store }), HTML_WORDS.failed('it broke'));
    const waited = page(undefined, { build: fails }, true);
    const press = waited.exporter.start();
    waited.player()?.give(PLAYER);
    await press;
    expect(waited.words()).toBe(HTML_WORDS.failed('it broke'));
  });

  it('a Close puts it at rest', async () => {
    const { exporter } = page(undefined, { canPlay: () => false });
    await exporter.start();
    exporter.dismiss();
    expect(exporter.read().status).toEqual({ kind: 'idle' });
  });
});

describe('a press that must wait for the player', () => {
  it('says so once and shows it; then the page follows', async () => {
    const { exporter, said, files, words, player } = page(undefined, {}, true);
    const press = exporter.start();
    expect(exporter.read().status).toEqual({ kind: 'making' });
    expect(said).toEqual(['Starting HTML export']);
    expect(files).toEqual([]);
    player()?.give(PLAYER);
    await press;
    expect(words()).toBe(HTML_WORDS.done(NAME));
    expect(said).toEqual(['Starting HTML export', HTML_WORDS.done(NAME)]);
    expect(files).toHaveLength(1);
  });

  it('an edit, another title and language, and an Open during the wait change nothing in the file', async () => {
    const quiet = page();
    quiet.exporter.retitle('The first title');
    quiet.exporter.choose('ga');
    void quiet.exporter.start();

    const { exporter, store, files, player } = page(undefined, {}, true);
    exporter.retitle('The first title');
    exporter.choose('ga');
    const press = exporter.start();
    const route = store.getState().project.scene.routes[0]?.id ?? '';
    expect(store.dispatch(addPoint(route, { x: 0.9, y: 0.9, kind: 'stop' })).ok).toBe(true);
    exporter.retitle('A later title');
    exporter.choose('cy');
    expect(store.open(projectOf(['Elsewhere', 'Beyond'], [])).ok).toBe(true);
    player()?.give(PLAYER);
    await press;
    expect(files[0]?.html).toBe(quiet.files[0]?.html);
  });

  it('a second press says one is running, asks no field and starts nothing; a Close does nothing', async () => {
    const enterDraft = vi.fn(() => true);
    const { exporter, said, files, player, take } = page(undefined, { enterDraft }, true);
    const press = exporter.start();
    await exporter.start();
    exporter.dismiss();
    expect(exporter.read().status.kind).toBe('making');
    expect(said).toEqual(['Starting HTML export', 'An HTML export is already running.']);
    expect(enterDraft).toHaveBeenCalledTimes(1);
    expect(take).toHaveBeenCalledTimes(1);
    player()?.give(PLAYER);
    await press;
    expect(files).toHaveLength(1);
  });
});

describe('the title and the language are one project’s', () => {
  it('an Open puts them back, and a saved session restored; a refused Open, an edit and an Undo do not', () => {
    const { exporter, store } = page();
    const typed = () => { exporter.retitle('Mine'); exporter.choose('cy'); };
    const held = () => [exporter.read().title, exporter.read().language];
    typed();
    const route = store.getState().project.scene.routes[0]?.id ?? '';
    store.dispatch(addPoint(route, { x: 0.9, y: 0.9, kind: 'stop' }));
    store.undo();
    const bad = projectOf(['A', 'B']);
    expect(store.open({ ...bad, scene: { ...bad.scene, routes: [...bad.scene.routes, ...bad.scene.routes] } }).ok)
      .toBe(false);
    expect(held()).toEqual(['Mine', 'cy']);
    store.open(projectOf(['A', 'B']));
    expect(held()).toEqual(['Route animation', 'en']);
    typed();
    store.open(projectOf(['C', 'D']), { changed: true });
    expect(held()).toEqual(['Route animation', 'en']);
  });

  it('they make no undo step', () => {
    const { exporter, store } = page();
    const before = store.getState();
    exporter.retitle('Mine');
    exporter.choose('cy');
    expect(store.getState()).toBe(before);
  });
});

describe('who is told', () => {
  it('each change once, none for the same again; one that throws stops no other; one let go hears no more', () => {
    const { exporter } = page();
    let heard = 0;
    exporter.subscribe(() => { throw new Error('a listener'); });
    const letGo = exporter.subscribe(() => { heard += 1; });
    exporter.retitle('A');
    const held = exporter.read();
    exporter.retitle('A');
    expect(exporter.read()).toBe(held);
    expect(heard).toBe(1);
    letGo();
    exporter.retitle('B');
    expect(heard).toBe(1);
  });
});
