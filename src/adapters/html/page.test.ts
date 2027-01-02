// CORE-10 stage 3: the exported page is safe from what the author wrote, holds the picture's exact bytes, leaves out
// what page.ts says it does, says its own words and may be read and zoomed by anyone, and is refused when a part of it
// cannot stand in a page. That its parts and words are the player's own is held by src/exported/page.test.ts.
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { checkScene, newPoint, newRoute, newScene, type Route, type Scene } from '../../core/model/scene';
import type { ImageType } from '../io/format';
import { jpeg, png, webpExtended, webpLossless, webpLossy } from '../io/fixtures';
import { buildPage, type PageContent } from './page';
import { partOf, tagsOf } from './standins';

const PLAYER = 'var RoutePlotterPlayer={start:function(){return "$& </p>"}};';
const SVG = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>');
const PICTURE = { type: 'image/png', bytes: png(1600, 900) } as const;

let n = 0;
const nextId = () => `id${++n}`;

/** A scene of one route, of one stop for each label. */
function sceneOf(labels: readonly string[], change: (route: Route) => Route = (route) => route): Scene {
  const points = labels.map((label, i) => ({ ...newPoint(nextId, { x: i / 10, y: 0.5, kind: 'stop' }), label }));
  const route = change({ ...newRoute(nextId), points, leadStart: points[0]?.id ?? null });
  return { ...newScene(nextId), routes: [route] };
}

const content = (change: Partial<PageContent> = {}): PageContent => ({
  title: 'A walk', scene: sceneOf(['Start', 'End']), background: PICTURE, pictures: [], player: PLAYER,
  language: 'en', ...change,
});

function htmlOf(change: Partial<PageContent> = {}): string {
  const built = buildPage(content(change));
  if (!built.ok) throw new Error(`the page was refused: ${built.reason}`);
  return built.html;
}

const hidden = (scene: Scene): Scene =>
  ({ ...scene, settings: { ...scene.settings, background: { ...scene.settings.background, showImage: false } } });

/** What the page's data element holds, its scene checked against its own list of pictures. */
function dataOf(html: string): { scene: Scene; background: unknown; pictures: string[] } {
  const data: unknown = JSON.parse(partOf(html, 'player-data').text);
  if (typeof data !== 'object' || data === null
    || !('scene' in data) || !('background' in data) || !('pictures' in data)) {
    throw new Error('the page holds no such data');
  }
  const pictures = Array.isArray(data.pictures) ? data.pictures.map(String) : [];
  const checked = checkScene(data.scene, pictures);
  if (!checked.ok) throw new Error(`the page's scene cannot be played: ${JSON.stringify(checked.problems)}`);
  return { scene: checked.value, background: data.background, pictures };
}
const labelsOf = (scene: Scene) => scene.routes.flatMap(({ points }) => points.map(({ label }) => label));

/** The pictures a scene of one route names: its head's, its markers' and each stop's own. */
type Pictured = Readonly<{ head: string | null; marker: string | null; stops: readonly (string | null)[] }>;

/** A scene of one route that names these pictures, with one stop for each of `stops`. */
const picturing = ({ head, marker, stops }: Pictured): Scene =>
  sceneOf(stops.map((_, i) => `Stop ${i + 1}`), ({ settings, points, ...route }) => ({
    ...route,
    points: points.map((point, i) => ({ ...point, markerPicture: stops[i] ?? null })),
    settings: {
      ...settings, lead: { ...settings.lead, headPicture: head }, markers: { ...settings.markers, picture: marker },
    },
  }));

/** Which picture each place of the scene's one route names. */
function picturesIn({ routes: [route] }: Scene): Pictured {
  if (route === undefined) throw new Error('the scene has no route');
  const { points, settings } = route;
  const stops = points.map(({ markerPicture }) => markerPicture);
  return { head: settings.lead.headPicture, marker: settings.markers.picture, stops };
}

/** The page's elements by name and attribute names, which nothing an author types may change. */
const shapeOf = (html: string) =>
  tagsOf(html).map(({ name, attributes }) => [name, ...attributes.keys()].join(' '));

const HOSTILE = [
  '</script>', '</SCRIPT >', '<!--<script>', '<!--', '-->', '</title>', '"><img onerror=alert(1) src=x>',
  "' onfocus='", '&amp;', '&', '&#x3c;', '$&', '$`', "$'", '\u2028', '\u2029', '\\', '\\u003c', '`${1}`', ']]>',
  '</main>', 'é 地 🗺',
];

describe('what the author wrote', () => {
  const plain = shapeOf(htmlOf());

  test.each(HOSTILE)('%j in the title and in a label is only text', (typed) => {
    const html = htmlOf({ title: typed, scene: sceneOf([typed, 'End']) });
    expect(shapeOf(html)).toEqual(plain);
    expect(labelsOf(dataOf(html).scene)).toEqual([typed, 'End']);
    expect(tagsOf(html).find(({ name }) => name === 'title')?.text).toBe(typed.trim() || 'Route animation');
    expect(partOf(html, 'player-canvas').attributes.get('aria-label'))
      .toBe(`Animated route map: ${typed.trim() || 'Route animation'}`);
  });

  test('any run of such pieces is only text', () => {
    const typed = fc.array(fc.oneof(fc.constantFrom(...HOSTILE), fc.string({ unit: 'binary' })), { maxLength: 8 })
      .map((pieces) => pieces.join(''));
    fc.assert(fc.property(typed, typed, (pieces, label) => {
      const title = `T${pieces}`; // with a letter to see, so that no run of controls alone counts as blank
      const html = htmlOf({ title, scene: sceneOf([label]) });
      expect(shapeOf(html)).toEqual(plain);
      expect(labelsOf(dataOf(html).scene)).toEqual([label]);
      expect(tagsOf(html).find(({ name }) => name === 'h1')?.text).toBe(title.trim());
    }), { numRuns: 300, seed: 10 });
  });

  test('the line separators are written as escapes, which every reader takes as text', () => {
    const { text } = partOf(htmlOf({ scene: sceneOf(['a\u2028b\u2029c']) }), 'player-data');
    expect(text).toContain('a\\u2028b\\u2029c');
    expect(text).not.toMatch(/[\u2028\u2029]/);
  });

  test('a blank title becomes "Route animation", and spaces at its ends are dropped', () => {
    const titled = (title: string) => tagsOf(htmlOf({ title })).filter(({ name }) => name === 'title' || name === 'h1');
    expect(titled(' \t\n').map(({ text }) => text)).toEqual(['Route animation', 'Route animation']);
    expect(titled('  Two  walks ').map(({ text }) => text)).toEqual(['Two  walks', 'Two  walks']);
  });

  test.each([
    ['a zero-width space', '\u200b'], ['a right-to-left mark', '\u200f'], ['a word joiner between spaces', ' \u2060 '],
    ['a byte order mark', '\ufeff'], ['a soft hyphen', '\u00ad'], ['a Hangul filler', '\u3164'],
    ['a braille pattern with no dots', '\u2800'], ['a control', '\u0007'], ['an annotation’s anchor', '\ufff9'],
    ['all of them', '\u200b\u200f\u2060\ufeff\u00ad\u3164\u2800\u0007\ufff9 \ufe0f'],
  ])('a title of only %s has nothing to see in it, so it is blank too', (_what, title) => {
    const html = htmlOf({ title, language: 'cy' });
    const shown = tagsOf(html).filter(({ name }) => name === 'title' || name === 'h1');
    expect(shown.map(({ text, language }) => [text, language])).toEqual([
      ['Route animation', 'en'], ['Route animation', 'en'],
    ]);
  });

  test.each(['.', '\u200bA\u200b', '\u200fمسار', 'می\u200cروم', '👩\u200d🚀', '\ue000', '\u0301'])(
    'a title with something to see in it is kept whole: %j', (title) => {
      expect(tagsOf(htmlOf({ title })).find(({ name }) => name === 'h1')?.text).toBe(title);
    });

  test('what it is given is not changed', () => {
    const given = content({ scene: sceneOf(['Start', 'End'], (route) => ({
      ...route, points: route.points.map((point) => ({ ...point, kind: 'bend' })),
    })) });
    const before = structuredClone(given);
    buildPage(given);
    expect(given).toEqual(before);
  });
});

describe('the language of the title and the labels', () => {
  /** The words of the page that are the title's, or name its parts, with the language each is marked with. */
  const told = (change: Partial<PageContent>) => {
    const tags = tagsOf(htmlOf(change));
    const of = (name: string) => tags.filter((tag) => tag.name === name).map(({ text, language }) => [text, language]);
    return {
      page: of('html').map(([, language]) => language), title: of('title'), h1: of('h1'),
      canvas: partOf(htmlOf(change), 'player-canvas').attributes.get('aria-label'),
    };
  };

  test.each(['fr', 'cy', 'zh-Hant-TW', 'de-CH-1996', 'es-419', 'EN-gb', ''])(
    '%j is marked on the title and the heading, and the canvas’s name has no title in it (WCAG 3.1.2)', (language) => {
      expect(told({ language, title: ' Une balade ' })).toEqual({
        page: ['en'], title: [['Une balade', language]], h1: [['Une balade', language]], canvas: 'Animated route map',
      });
      expect(JSON.parse(partOf(htmlOf({ language }), 'player-data').text)).toMatchObject({ language });
    });

  test('English marks nothing more than the page, whose language it is', () => {
    expect(told({})).toEqual({
      page: ['en'], title: [['A walk', 'en']], h1: [['A walk', 'en']], canvas: 'Animated route map: A walk',
    });
    const marked = tagsOf(htmlOf()).filter(({ attributes }) => attributes.has('lang'));
    expect(marked.map(({ name }) => name)).toEqual(['html']);
  });

  test.each(['', '  ', 'Route animation', ' Route animation '])(
    'a title of %j is the page’s own words, so it stays English whatever the labels are in', (title) => {
      const english = [['Route animation', 'en']];
      expect(told({ language: 'fr', title }))
        .toEqual({ page: ['en'], title: english, h1: english, canvas: 'Animated route map: Route animation' });
    });

  test.each([
    'fr" onload="alert(1)', 'fr>', "fr'", '"', ' ', ' fr', 'fr ', 'fr\n', '\nfr', 'fr_FR', 'f', 'french', 'fr-', '-fr',
    'fr--FR', 'fr-FR-', '</script>', '&quot;', 'é', 'fr\u2028', 'fr\u0000', '\u212Ay', 'x"y', '$&',
  ])('%j is no tag, so there is no page', (language) => {
    expect(buildPage(content({ language }))).toEqual({ ok: false, reason: 'language' });
  });

  test('no language can add an element, an attribute or a script: it is a tag, read back as given, or refused', () => {
    const plain = shapeOf(htmlOf({ language: 'fr' }));
    const pieces = ['fr', 'en', 'Latn', 'GB', '419', '1996', 'abcde', '-', '_', '"', ' ', '>', '<', '=', '\n', ''];
    const joined = fc.array(fc.constantFrom(...pieces), { maxLength: 7 }).map((all) => all.join(''));
    const any = fc.oneof(joined, fc.string({ unit: 'binary', maxLength: 4 }));
    let made = 0;
    fc.assert(fc.property(any, (language) => {
      const built = buildPage(content({ language }));
      if (!built.ok || language === 'en') return;
      made += 1;
      expect(language).toMatch(/^[a-zA-Z0-9-]*$/);
      expect(shapeOf(built.html)).toEqual(plain);
      expect(tagsOf(built.html).find(({ name }) => name === 'h1')?.attributes.get('lang')).toBe(language);
    }), { numRuns: 2000, seed: 10 });
    expect(made, 'tags were met').toBeGreaterThan(50);
  });
});

describe('what the page says of itself, whoever opens it', () => {
  const PAGE = tagsOf(htmlOf());

  test('with scripting off, that it needs JavaScript and what to do, in the summary’s place', () => {
    const at = PAGE.findIndex(({ name }) => name === 'noscript');
    expect(PAGE.filter(({ name }) => name === 'noscript')).toHaveLength(1);
    expect(PAGE.slice(at, at + 2).map(({ name, text, inside }) => [name, text, inside.at(-1)])).toEqual([
      ['noscript', '', 'player-summary'],
      ['p', 'This page needs JavaScript to play the route. Open it in a browser with JavaScript turned on.',
        'player-summary'],
    ]);
  });

  test('that it is in English, on its outermost element (WCAG 3.1.1)', () => {
    expect([PAGE[0]?.name, PAGE[0]?.attributes.get('lang')]).toEqual(['html', 'en']);
  });

  test('that it fits the window and may be zoomed without a limit (WCAG 1.4.4)', () => {
    const viewports = PAGE.filter(({ attributes }) => attributes.get('name') === 'viewport')
      .map(({ attributes }) => attributes.get('content')?.split(',').map((rule) => rule.trim()).sort());
    expect(viewports).toEqual([['initial-scale=1', 'width=device-width']]);
  });
});

describe('what the page may reach', () => {
  test("the security policy is v3's, whole, and stands before anything it governs", () => {
    const tags = tagsOf(htmlOf());
    const policy = tags.findIndex(({ attributes }) => attributes.get('http-equiv') === 'Content-Security-Policy');
    expect(tags[policy]?.attributes.get('content')).toBe(
      "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; "
      + "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",
    );
    expect(tags.slice(0, policy).map(({ name }) => name)).toEqual(['html', 'head', 'meta']);
  });

  test('its only address is the picture, held in the page itself', () => {
    const addressed = tagsOf(htmlOf()).flatMap(({ name, attributes }) =>
      ['src', 'srcset', 'href', 'action', 'poster', 'data'].filter((key) => attributes.has(key))
        .map((key) => `${name} ${attributes.get(key)?.slice(0, 15) ?? ''}`));
    expect(addressed).toEqual(['img data:image/png;']);
  });
});

describe('the picture', () => {
  const held = (html: string) => {
    const [type, coded = ''] = partOf(html, 'player-background').attributes.get('src')?.split(';base64,') ?? [];
    return { type, bytes: Uint8Array.from(atob(coded), (character) => character.charCodeAt(0)) };
  };
  const same = (one: Uint8Array, other: Uint8Array) =>
    one.length === other.length && one.every((byte, i) => byte === other[i]);
  /** A picture's own bytes, then every value a byte may have, for as long as asked. */
  const longer = (bytes: Uint8Array, more: number) => {
    const all = new Uint8Array(bytes.length + more).map((_, i) => i % 256);
    all.set(bytes);
    return all;
  };

  test.each([
    ['image/png', png(1600, 900)], ['image/jpeg', jpeg(1600, 900)], ['image/webp', webpLossy(1600, 900)],
    ['image/webp', webpLossless(1600, 900)], ['image/webp', webpExtended(1600, 900)],
  ] satisfies [ImageType, Uint8Array][])('%s comes back byte for byte, with its size in the data', (type, start) => {
    // Lengths either side of a whole piece, so a piece's end is proved as well as a page's.
    for (const more of [0, 1, 2, 3, 24_576, 24_577, 60_000]) {
      const bytes = longer(start, more);
      const html = htmlOf({ background: { type, bytes } });
      const found = held(html);
      expect(found.type).toBe(`data:${type}`);
      expect(same(found.bytes, bytes)).toBe(true);
      expect(dataOf(html).background).toEqual({ width: 1600, height: 900 });
    }
  });

  test('one far larger than a call can be given at once comes back too', () => {
    const bytes = longer(png(1600, 900), 2_000_000);
    expect(same(held(htmlOf({ background: { type: 'image/png', bytes } })).bytes, bytes)).toBe(true);
  });

  test('a PNG is in the page once, as itself, and no JPEG copy of it is anywhere', () => {
    const html = htmlOf({ background: { type: 'image/png', bytes: longer(png(1600, 900), 60_000) } });
    expect(html.match(/data:image\/[\w.+-]*/gi), 'every picture held in the whole page').toEqual(['data:image/png']);
    expect(html.includes('data:image/jpeg'), 'a JPEG in the whole page').toBe(false);
  });

  test('it is hidden and says nothing, since the canvas draws it', () => {
    const { name, attributes } = partOf(htmlOf(), 'player-background');
    expect(name).toBe('img');
    expect(attributes.get('alt')).toBe('');
    expect(attributes.has('hidden')).toBe(true);
  });

  test.each<[string, NonNullable<PageContent['background']>]>([
    ['a JPEG called a PNG', { type: 'image/png', bytes: jpeg(1600, 900) }],
    ['a PNG whole but for its first byte', { type: 'image/png', bytes: png(1600, 900).fill(0, 0, 1) }],
    ['a PNG cut short in its header', { type: 'image/png', bytes: png(1600, 900).slice(0, 20) }],
    ['a PNG of no width', { type: 'image/png', bytes: png(0, 900) }],
    ['an SVG called a PNG', { type: 'image/png', bytes: SVG }],
    ['no bytes at all', { type: 'image/webp', bytes: new Uint8Array() }],
  ])('%s is refused, shown or not', (_, background) => {
    for (const scene of [sceneOf(['Start']), hidden(sceneOf(['Start']))]) {
      expect(buildPage(content({ background, scene }))).toEqual({ ok: false, reason: 'background' });
    }
  });

  test('with Show image off the page holds none of it but its size, which the scene is measured by', () => {
    const html = htmlOf({ scene: hidden(sceneOf(['Start', 'End'])) });
    expect(tagsOf(html).filter(({ name }) => name === 'img')).toEqual([]);
    expect(html).not.toContain(btoa(String.fromCharCode(...PICTURE.bytes)).slice(0, 24));
    expect(dataOf(html).background).toEqual({ width: 1600, height: 900 });
  });

  test('a project with no picture gives a page with none, and says so in the data', () => {
    const html = htmlOf({ background: null });
    expect(tagsOf(html).filter(({ name }) => name === 'img')).toEqual([]);
    expect(dataOf(html).background).toBeNull();
  });
});

describe('what is left out of a page made to be shared', () => {
  test("a picture's id is in the page only when the scene names it, in any of the three places it may", () => {
    const scene = sceneOf(['Start', 'End'], ({ settings, points, ...route }) => ({
      ...route,
      points: points.map((point, i) => (i === 1 ? { ...point, markerPicture: 'a-stop' } : point)),
      settings: {
        ...settings, lead: { ...settings.lead, headPicture: 'a-head' },
        markers: { ...settings.markers, picture: 'a-marker' },
      },
    }));
    const html = htmlOf({ scene, pictures: ['unused-1', 'a-marker', 'a-stop', 'unused-2', 'a-head'] });
    expect(dataOf(html).pictures).toEqual(['picture-1', 'picture-2', 'picture-3']);
    expect(html).not.toContain('unused');
  });

  test('pictures already called by the page\'s own names, in another order, stay each in its own places', () => {
    const scene = picturing({ head: 'picture-1', marker: 'picture-2', stops: ['picture-2', 'picture-1'] });
    const page = dataOf(htmlOf({ scene, pictures: ['picture-2', 'picture-1'] }));
    expect(page.pictures).toEqual(['picture-1', 'picture-2']);
    expect(picturesIn(page.scene))
      .toEqual({ head: 'picture-2', marker: 'picture-1', stops: ['picture-1', 'picture-2'] });
  });

  test('a picture passes over a number whose name the route already has', () => {
    const drawn = picturing({ head: null, marker: null, stops: ['mine', null] });
    const scene = { ...drawn, routes: drawn.routes.map((route) => ({ ...route, id: 'picture-1' })) };
    const page = dataOf(htmlOf({ scene, pictures: ['mine'] }));
    expect(page.scene.routes.map(({ id }) => id)).toEqual(['picture-1']);
    expect(page.pictures).toEqual(['picture-2']);
    expect(picturesIn(page.scene)).toEqual({ head: null, marker: null, stops: ['picture-2', null] });
  });

  test('the project handed in keeps its own names for its pictures, while the page has the new ones', () => {
    const named = { head: 'a-head', marker: 'a-marker', stops: ['a-stop', 'a-head'] };
    const handed = content({ scene: picturing(named), pictures: ['a-marker', 'unused', 'a-stop', 'a-head'] });
    const before = structuredClone(handed);
    const page = dataOf(htmlOf(handed));
    expect(handed).toStrictEqual(before);
    expect(picturesIn(handed.scene)).toEqual(named);
    expect(picturesIn(page.scene))
      .toEqual({ head: 'picture-3', marker: 'picture-1', stops: ['picture-2', 'picture-3'] });
  });

  test('a label the map never draws is left blank: under labels set off, on a stop set off, and on a bend', () => {
    const labelled = (route: Route, appearance: Route['settings']['labels']['appearance']): Route => ({
      ...route, settings: { ...route.settings, labels: { ...route.settings.labels, appearance } },
      points: route.points.map((point, i) => ({
        ...point, ...(i === 1 ? { labelAppearance: 'off' } : i === 2 ? { labelAppearance: 'fade in' } : {}),
        ...(i === 3 ? { kind: 'bend', labelAppearance: 'on' } : {}),
      })),
    });
    const typed = ['as the route', 'off itself', 'fades itself', 'a bend'];
    const kept = (appearance: Route['settings']['labels']['appearance']) =>
      labelsOf(dataOf(htmlOf({ scene: sceneOf(typed, (route) => labelled(route, appearance)) })).scene);
    expect(kept('on')).toEqual(['as the route', '', 'fades itself', '']);
    expect(kept('fade in and out')).toEqual(['as the route', '', 'fades itself', '']);
    expect(kept('off')).toEqual(['', '', 'fades itself', '']);
  });

  test('with Text labels off every label is left blank, and none of their words is anywhere in the page', () => {
    const typed = ['Harbour wall', 'Lighthouse', 'Ferry steps'];
    const scene = sceneOf(typed, (route) => ({
      ...route, points: route.points.map((point, i) => (i === 1 ? { ...point, labelAppearance: 'on' } : point)),
    }));
    const page = (textLabels: boolean) => {
      const { settings } = scene;
      return htmlOf({ scene: { ...scene, settings: { ...settings, export: { ...settings.export, textLabels } } } });
    };
    expect(labelsOf(dataOf(page(true)).scene)).toEqual(typed);
    expect(labelsOf(dataOf(page(false)).scene)).toEqual(['', '', '']);
    expect(typed.filter((words) => page(false).includes(words))).toEqual([]);
  });

  test('a scene that its own check refuses gives no page', () => {
    const scene = sceneOf(['Start'], (route) => ({ ...route, leadStart: 'nobody' }));
    expect(buildPage(content({ scene }))).toEqual({ ok: false, reason: 'scene' });
    const named = sceneOf(['Start'], (route) => ({
      ...route, settings: { ...route.settings, markers: { ...route.settings.markers, picture: 'gone' } },
    }));
    expect(buildPage(content({ scene: named, pictures: ['other'] }))).toEqual({ ok: false, reason: 'scene' });
    for (const misshapen of [{ routes: null }, { routes: [null] }, { settings: null }]) {
      const page = buildPage(content({ scene: Object.assign({}, scene, misshapen) }));
      expect(page).toEqual({ ok: false, reason: 'scene' });
    }
  });

  test('so does one whose only fault is in a label the page would leave out', () => {
    const bent = (label: string) => sceneOf([label], (route) => ({
      ...route, points: route.points.map((point) => ({ ...point, kind: 'bend' })),
    }));
    const [most, over] = [100_000, 100_001].map((length) => buildPage(content({ scene: bent('a'.repeat(length)) })));
    expect([most?.ok, over]).toEqual([true, { ok: false, reason: 'scene' }]);
  });
});

describe("these tests' reader of a page", () => {
  test.each(['<p id="a" id="b"></p>', '<p id="a" ID="b"></p>', '<p hidden hidden></p>'])(
    'refuses %s, of which a browser reads the first', (html) => {
      expect(() => tagsOf(html)).toThrow('a p has an attribute twice');
    });

  test('gives each element the nearest language marked on or round it, an empty one included', () => {
    const html = '<p></p><div lang="fr"><p></p><p lang=""><b></b></p><p></p></div><p></p>';
    expect(tagsOf(html).map(({ language }) => language)).toEqual([null, 'fr', 'fr', '', '', 'fr', null]);
  });
});

describe("the player's script", () => {
  test('stands in the page unchanged, in an element of its own', () => {
    expect(tagsOf(htmlOf()).filter(({ name, text }) => name === 'script' && text === PLAYER)).toHaveLength(1);
  });

  test.each(['</script>', '</ScRiPt', '<script', '<SCRIPT src=x>', '<!--'])('one holding %j is refused', (piece) => {
    expect(buildPage(content({ player: `${PLAYER}"${piece}"` }))).toEqual({ ok: false, reason: 'player' });
  });
});
