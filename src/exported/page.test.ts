// CORE-10 stage 3: the page the builder writes is the page the player asks for. The two may not import each other (the
// boundary rules), so each keeps its own copy of the parts' ids and the markup's words; this folder's tests are the one
// place that may read both, and hold them equal: each part once, of its kind, in the state the head of parts.ts gives
// it. The page's data is read back as the player reads it, and draws and says what the scene handed in does.
import { describe, expect, test } from 'vitest';
import { png } from '../adapters/io/fixtures';
import { buildPage, PAGE_SHAPE as WRITTEN, type PageContent } from '../adapters/html/page';
import { partOf, tagsOf } from '../adapters/html/standins';
import { Recorder } from '../adapters/render/recorder';
import { playLength } from '../core/clock/clock';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import { compose, contentEnd } from '../player/compose';
import { TIMELINE_MAX } from './controls';
import { checkPage, PAGE_SHAPE, SEED, type Page } from './frame';
import { PARTS } from './parts';
import { anyPage } from './standins';
import { type Writable, writeSummary } from './summary';
import { FAILURES, LANGUAGE, MARKUP, NO_SUMMARY, PLAY_BUTTON, SPEEDS, summaryOf } from './words';

let n = 0;
const nextId = () => `id${++n}`;

const BACKGROUND = { type: 'image/png', bytes: png(1600, 900) } as const;
const content = (change: Partial<PageContent> = {}): PageContent => ({
  title: 'A walk', scene: newScene(nextId), background: BACKGROUND, pictures: [], player: 'var p;', language: 'en',
  ...change,
});

function htmlOf(change: Partial<PageContent> = {}): string {
  const built = buildPage(content(change));
  if (!built.ok) throw new Error(`the page was refused: ${built.reason}`);
  return built.html;
}
const HTML = htmlOf();
const PAGE = tagsOf(HTML);
const part = (name: keyof typeof PARTS) => partOf(HTML, PARTS[name]);

type Id = (typeof PARTS)[keyof typeof PARTS];
const SOURCE = `data:image/png;base64,${btoa(String.fromCharCode(...BACKGROUND.bytes))}`;

/** What each part must be: its element, every attribute it has besides its id, and the part it stands in. */
const EXPECTED: Readonly<Record<Id, readonly [kind: string, attributes: Record<string, string>, inside?: Id]>> = {
  [PARTS.data]: ['script', { type: 'application/json' }],
  [PARTS.background]: ['img', { alt: '', hidden: '', src: SOURCE }],
  [PARTS.box]: ['div', {}],
  [PARTS.canvas]: ['canvas', {
    role: 'img', 'aria-label': 'Animated route map: A walk', 'aria-describedby': PARTS.summary,
  }, PARTS.box],
  [PARTS.failure]: ['div', { role: 'alert', hidden: '' }],
  [PARTS.failureReason]: ['span', {}, PARTS.failure],
  [PARTS.controls]: ['div', { role: 'group', 'aria-label': MARKUP.group, hidden: '' }],
  [PARTS.play]: ['button', { type: 'button', 'data-widest': PLAY_BUTTON.pause }, PARTS.controls],
  [PARTS.skipToStart]: ['button', { type: 'button' }, PARTS.controls],
  [PARTS.timeline]: ['input', {
    type: 'range', min: '0', max: String(TIMELINE_MAX), step: '1', value: '0', autocomplete: 'off',
  }, PARTS.controls],
  [PARTS.timeNow]: ['span', {}, PARTS.controls],
  [PARTS.timeInAll]: ['span', {}, PARTS.controls],
  [PARTS.speed]: ['select', { autocomplete: 'off' }, PARTS.controls],
  [PARTS.summary]: ['div', {}],
  [PARTS.spoken]: ['div', { class: 'unseen', role: 'status', 'aria-atomic': 'true' }],
};

describe("the page's parts", () => {
  test.each(Object.entries(EXPECTED))('%s stands once, of its kind and as the player needs it', (id, expected) => {
    const [kind, attributes, within] = expected;
    const { name, attributes: found, inside } = partOf(HTML, id);
    expect(name).toBe(kind);
    expect(Object.fromEntries(found)).toEqual({ id, ...attributes });
    expect(inside).toEqual(within === undefined ? [] : [within]);
  });

  test('are all that the page names as the player’s', () => {
    const ids = PAGE.map(({ attributes }) => attributes.get('id') ?? '').filter((id) => id.startsWith('player-'));
    expect([...ids].sort()).toEqual(Object.values(PARTS).sort());
  });

  test('are read in order: why it could not start before the picture, then the controls, then the summary', () => {
    const parts: readonly string[] = [PARTS.failure, PARTS.box, PARTS.controls, PARTS.summary];
    const found = PAGE.map(({ attributes }) => attributes.get('id') ?? '').filter((id) => parts.includes(id));
    expect(found).toEqual(parts);
  });

  test('that the player writes in are empty until it does, but for what a page without scripting shows', () => {
    for (const name of ['failureReason', 'timeNow', 'timeInAll', 'spoken', 'box'] as const) {
      expect(part(name).text.trim(), name).toBe('');
    }
    const at = PAGE.findIndex(({ attributes }) => attributes.get('id') === PARTS.summary);
    const [summary, noscript, words, next] = PAGE.slice(at);
    expect(summary?.text).toBe('');
    expect([noscript?.name, words?.name]).toEqual(['noscript', 'p']);
    expect(words?.inside).toEqual([PARTS.summary]);
    expect(next?.inside).toEqual([]);
  });
});

describe("the page's words", () => {
  const labels = new Map(PAGE.filter(({ name }) => name === 'label')
    .map(({ attributes, text }) => [attributes.get('for'), text]));

  test('are the player’s own: each control’s visible label, the summary’s heading and the failure line', () => {
    expect(part('play').text).toBe(PLAY_BUTTON.play);
    expect(part('skipToStart').text).toBe(MARKUP.skipToStart);
    expect(labels).toEqual(new Map([[PARTS.timeline, MARKUP.timeline], [PARTS.speed, MARKUP.speed]]));
    expect(part('failure').text.trim()).toBe(MARKUP.failure);
    const heading = PAGE[PAGE.findIndex(({ attributes }) => attributes.get('id') === PARTS.summary) - 1];
    expect([heading?.name, heading?.text]).toEqual(['h2', MARKUP.summary]);
  });

  test('offer the player’s speeds, on Normal', () => {
    const options = PAGE.filter(({ name }) => name === 'option');
    expect(options.map(({ attributes, text }) => ({ value: Number(attributes.get('value')), text }))).toEqual(SPEEDS);
    expect(options.filter(({ attributes }) => attributes.has('selected')).map(({ text }) => text)).toEqual(['Normal']);
    expect(options.every(({ inside }) => inside.at(-1) === PARTS.speed)).toBe(true);
  });

  test('that its last script writes, when the player’s cannot be read, are the player’s', () => {
    const last = PAGE.at(-1);
    expect(last?.name).toBe('script');
    const quoted = [...last?.text.matchAll(/'([A-Z][^']*\.)'/g) ?? []].map(([, words]) => words);
    expect(quoted).toEqual([FAILURES.cannotDraw, NO_SUMMARY]);
  });
});

/** The page's data as the player reads it. */
const read = (html: string): Page => {
  const checked = checkPage(JSON.parse(partOf(html, PARTS.data).text));
  if (!checked.ok) throw new Error(checked.problems.join('; '));
  return checked.page;
};
const SIZE = { width: 1920, height: 1080 };
const lengthOf = ({ scene, background }: Page) =>
  playLength(scene.settings.clock, contentEnd({ scene, seed: SEED, size: SIZE, image: background }));

/** Stands for an element the player writes in; it keeps what it was marked with, an empty language included. */
class Written implements Writable<Written> {
  textContent: string | null = '';
  id = '';
  marked: string | null = null;
  readonly attributes = new Map<string, string>();
  children: readonly Written[] = [];
  get lang(): string { return this.marked ?? ''; }
  set lang(tag: string) { this.marked = tag; }
  setAttribute(name: string, value: string): void { this.attributes.set(name, value); }
  replaceChildren(...children: Written[]): void { this.children = children; }
}

/** Words of the page, and the language they are marked with. */
interface Place { readonly words: string; readonly language: string | null }

/** An element's own words and those of all it holds, each with its language, `round` being what it stands in. */
const wordsIn = ({ textContent, marked, attributes, children }: Written, round: string | null): Place[] =>
  [textContent ?? '', ...attributes.values()].map((words) => ({ words, language: marked ?? round }))
    .concat(children.flatMap((child) => wordsIn(child, marked ?? round)));

/**
 * All the words in a page once the player has written its summary, attributes' values included, and last the canvas's
 * description, read as one run in the canvas's language. The scripts and the style are left out: nobody is shown them.
 */
function placesIn(html: string): Place[] {
  const page = read(html);
  const [summary, canvas] = [new Written(), new Written()];
  writeSummary({ summary, canvas, make: () => new Written() }, page, lengthOf(page));
  const shown = tagsOf(html)
    .filter(({ name, inside }) => !['script', 'style'].includes(name) && inside.at(-1) !== PARTS.summary);
  const { attributes, language } = partOf(html, PARTS.canvas);
  const by = canvas.attributes.get('aria-describedby') ?? attributes.get('aria-describedby');
  const describing = by === PARTS.summary ? summary : summary.children.find(({ id }) => id === by);
  if (describing === undefined) throw new Error(`nothing on the page is called ${by ?? ''}`);
  return [
    ...shown.flatMap(({ text, attributes: all, language: its }) =>
      [text, ...[...all].flatMap(([name, value]) => (name === 'lang' || name === 'class' ? [] : [value]))]
        .map((words) => ({ words, language: its }))),
    ...wordsIn(summary, partOf(html, PARTS.summary).language), ...wordsIn(canvas, language),
    { words: wordsIn(describing, null).map(({ words }) => words).join(' '), language },
  ].filter(({ words }) => words.trim() !== '');
}

describe('the language of the words', () => {
  test('of the page itself is the player’s', () => {
    expect(PAGE[0]?.attributes.get('lang')).toBe(LANGUAGE);
  });

  test.each(['fr', 'zh-Hant-TW', ''])(
    'marked %j is on all that the author typed, wherever it stands, and on nothing else, over 60 scenes (WCAG 3.1.2)',
    (language) => {
      let labels = 0;
      for (let seed = 1; seed <= 60; seed += 1) {
        const given = anyPage(seed);
        const title = `Titre-${String(seed)}-fin`;
        const places = placesIn(htmlOf({ title, scene: given.scene, background: null, language }));
        const plain = { ...given, background: null };
        const listed = summaryOf(plain, lengthOf(plain)).flatMap((block) => ('list' in block ? block.list : []));
        const typed = [title, ...given.scene.routes.flatMap(({ points }) => points.map(({ label }) => label.trim()))]
          .filter((words) => words !== '');
        const authors = places.filter(({ words }) => typed.some((one) => words.includes(one)));
        // The title twice, on the tab and in the heading, and each label once.
        expect(authors, `scene ${String(seed)}`)
          .toEqual([title, title, ...listed].map((words) => ({ words, language })));
        for (const { words, language: marked } of places.filter((place) => !authors.includes(place))) {
          expect(marked, words).toBe(LANGUAGE);
        }
        labels += listed.length;
      }
      expect(labels, 'labels were met').toBeGreaterThan(60);
    });

  test('when it is English, as the page is, marks nothing, and the canvas is described by the whole summary', () => {
    const places = placesIn(htmlOf({ scene: anyPage(1).scene, background: null }));
    expect(new Set(places.map(({ language }) => language))).toEqual(new Set([LANGUAGE]));
    expect(places.at(-1)?.words).toContain('labels in order:');
  });

  test.each([
    'en', 'fr', 'cy', 'gd', 'kok', 'zh-Hant-TW', 'es-419', 'de-CH-1996', 'sl-rozaj-biske', 'EN-gb', '', 'f', 'french',
    'fr-', 'fr_FR', 'fr"', ' fr', 'fr\n', 'fr-FR-x', 'x-mine', 'en-u-ca', 'fr--FR', '1996', '\u212Ay',
  ])('%j is taken by both the page and its player, or by neither', (language) => {
    const { scene } = anyPage(1);
    expect(checkPage({ shape: PAGE_SHAPE, scene, background: null, pictures: [], language }).ok)
      .toBe(buildPage(content({ language })).ok);
  });
});

describe("the page's data", () => {
  test('is accepted by the player and is the scene handed in, its pictures and its size', () => {
    const route = newRoute(nextId);
    const point = { ...newPoint(nextId, { x: 0.2, y: 0.3, kind: 'stop' }), label: '</script>', markerPicture: 'mine' };
    const scene: Scene = { ...newScene(nextId), routes: [{ ...route, points: [point], leadStart: point.id }] };
    const page = read(htmlOf({ scene, pictures: ['other', 'mine'] }));
    const points = [{ ...point, markerPicture: 'picture-1' }];
    const numbered = { ...scene, routes: [{ ...route, points, leadStart: point.id }] };
    expect(page).toEqual({ scene: numbered, background: { width: 1600, height: 900 }, language: 'en' });
  });

  test('keeps Text labels off and a drone head, with no label and no picture of the project’s own', () => {
    const { settings, ...route } = newRoute(nextId);
    const point = newPoint(nextId, { x: 0.2, y: 0.3, kind: 'stop' });
    const lead = { ...settings.lead, headStyle: 'drone' as const };
    const drone = { ...route, points: [point], leadStart: point.id, settings: { ...settings, lead } };
    const made = newScene(nextId);
    const unlabelled = { ...made.settings, export: { ...made.settings.export, textLabels: false } };
    const html = htmlOf({ scene: { ...made, routes: [drone], settings: unlabelled } });
    const { scene } = read(html);
    expect(scene.settings.export.textLabels, 'Text labels, as the page keeps it').toBe(false);
    const heads = scene.routes.map((each) => each.settings.lead.headStyle);
    expect(heads, 'the head, as the page keeps it').toEqual(['drone']);
    expect(JSON.parse(partOf(html, PARTS.data).text), 'the page’s list of pictures').toHaveProperty('pictures', []);
  });

  test("calls each picture by its number, so no picture's own name is anywhere in the page", () => {
    const [ada, grace, alan] = ['ada-lovelace.png', 'grace-hopper.png', 'alan-turing.png'];
    const points = [ada, grace].map((markerPicture, i) =>
      ({ ...newPoint(nextId, { x: 0.2 + i / 2, y: 0.3, kind: 'stop' }), markerPicture }));
    const { settings, ...route } = newRoute(nextId);
    const lead = { ...settings.lead, headPicture: alan };
    const markers = { ...settings.markers, picture: ada };
    const leadStart = points[0]?.id ?? null;
    const drawing = { ...route, points, leadStart, settings: { ...settings, lead, markers } };
    const scene: Scene = { ...newScene(nextId), routes: [drawing] };
    const html = htmlOf({ scene, pictures: [grace, 'not-used.png', alan, ada] });
    for (const name of [ada, grace, alan, 'not-used.png']) expect(html, name).not.toContain(name);
    expect(JSON.parse(partOf(html, PARTS.data).text))
      .toHaveProperty('pictures', ['picture-1', 'picture-2', 'picture-3']);
    const [drawn] = read(html).scene.routes;
    expect(drawn?.settings.lead.headPicture).toBe('picture-2');
    expect(drawn?.settings.markers.picture).toBe('picture-3');
    expect(drawn?.points.map(({ markerPicture }) => markerPicture)).toEqual(['picture-3', 'picture-1']);
  });

  test('draws and says what the scene handed in does, hidden labels left out, over 150 scenes of many kinds', () => {
    const drawn = ({ scene, background }: Page, sceneMs: number) => {
      const recorders = [new Recorder()];
      const surface = () => {
        const context = new Recorder();
        recorders.push(context);
        return { context, image: { width: 1, height: 1, close: () => undefined } };
      };
      const [first = new Recorder()] = recorders;
      compose(first, { scene, sceneMs, seed: SEED, size: SIZE, image: background, surface });
      return recorders.map((recorder) => recorder.take());
    };
    let blanked = 0;
    let shown = 0;
    for (let seed = 1; seed <= 150; seed += 1) {
      const given = anyPage(seed);
      const { background: at } = given;
      const background = at === null ? null : { type: 'image/png' as const, bytes: png(at.width, at.height) };
      const held = read(htmlOf({ scene: given.scene, background }));
      expect(held.background).toEqual(given.background);
      const lengthMs = lengthOf(given);
      expect(lengthOf(held), `scene ${String(seed)}`).toBe(lengthMs);
      expect(summaryOf(held, lengthMs), `scene ${String(seed)}`).toEqual(summaryOf(given, lengthMs));
      for (const part of [0, 0.3, 0.7, 1]) {
        expect(drawn(held, lengthMs * part), `scene ${String(seed)}`).toEqual(drawn(given, lengthMs * part));
      }
      given.scene.routes.forEach((route, r) => {
        route.points.forEach((point, i) => {
          const label = held.scene.routes[r]?.points[i]?.label;
          if (label === point.label) shown += Number(point.label !== '');
          else blanked += Number(label === '');
        });
      });
    }
    expect(Math.min(blanked, shown), 'labels of both kinds were met').toBeGreaterThan(100);
  });
});

describe('the mark for the shape of the page’s data', () => {
  /** A value's keys and kinds; a list's are those of its first item, which the test below fills in whole. */
  const kinds = (value: unknown): string => {
    if (Array.isArray(value)) return `[${value.length === 0 ? '' : kinds(value[0])}]`;
    if (typeof value !== 'object') return typeof value;
    if (value === null) return 'null';
    return `{${Object.entries(value).map(([key, held]) => `${key}:${kinds(held)}`).join(' ')}}`;
  };

  test('is the same on both sides, and is in the page; a page with another is not played', () => {
    expect(WRITTEN).toBe(PAGE_SHAPE);
    const data: unknown = JSON.parse(partOf(HTML, 'player-data').text);
    expect(data).toMatchObject({ shape: PAGE_SHAPE });
    expect(checkPage(data).ok).toBe(true);
    for (const shape of ['route-plotter-page:0;', undefined]) {
      expect(checkPage(Object.assign({}, data, { shape })))
        .toEqual({ ok: false, problems: ['shape: the page was made for another player'] });
    }
  });

  // Its scene has something in every field and every list, held so by its first expectation, so that a key added,
  // renamed, removed or given another kind is seen in a route, a point, a line, a mark and every setting. It cannot see
  // a new choice in a field, a new limit, or a field that means something else: whoever changes one of those gives
  // PAGE_SHAPE the next number too.
  test('goes with these keys and kinds: if they change, give PAGE_SHAPE the next number, on both sides', () => {
    const route = newRoute(nextId);
    const [from, to] = [0.25, 0.75].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
    if (from === undefined || to === undefined) throw new Error('two points were made');
    const point: typeof from = { ...from, markerStyle: 'dot', markerSize: 10, markerColour: '#112233',
      markerPicture: 'p', markerRotation: 'fixed', markerTurn: 10, labelAppearance: 'on', labelSize: 20, labelWidth: 20,
      labelOffsetX: 1, labelOffsetY: 1, labelTextColour: '#112233', labelBackgroundColour: '#112233',
      labelBackgroundOpacity: 0.5 };
    const line: ReturnType<typeof newLine> = { ...newLine(nextId, from.id, to.id), colour: '#112233', width: 3,
      dash: 'dashed', shape: 'line' };
    const { lead, markers } = route.settings;
    const settings: typeof route.settings = { ...route.settings, lead: { ...lead, headPicture: 'p' },
      markers: { ...markers, picture: 'p' } };
    const scene: Scene = { ...newScene(nextId), routes: [{ ...route, leadStart: from.id, points: [point, to],
      lines: [line], marks: [{ point: from.id, end: 'start' }], settings }] };
    const data: unknown = JSON.parse(partOf(htmlOf({ scene, pictures: ['p'] }), 'player-data').text);
    expect(kinds(data), 'every field and list of the scene holds something').not.toMatch(/null|\[\]/);
    expect({ mark: PAGE_SHAPE, holds: kinds(data).match(/(?:\S+ ?){1,4}/g) }).toMatchInlineSnapshot(`
      {
        "holds": [
          "{shape:string scene:{routes:[{id:string points:[{id:string x:number ",
          "y:number kind:string label:string pauseMs:number ",
          "markerStyle:string markerSize:number markerColour:string markerPicture:string ",
          "markerRotation:string markerTurn:number labelAppearance:string labelSize:number ",
          "labelWidth:number labelOffsetX:number labelOffsetY:number labelTextColour:string ",
          "labelBackgroundColour:string labelBackgroundOpacity:number}] lines:[{id:string from:string ",
          "to:string direction:string speedFactor:number colour:string ",
          "width:number dash:string shape:string}] marks:[{point:string ",
          "end:string}] leadStart:string settings:{line:{colour:string thickness:number ",
          "appearance:string trailLength:number dash:string shape:string ",
          "amplitude:number frequency:number} lead:{visible:boolean timing:string ",
          "speed:number totalTimeMs:number startsAtMs:number headSize:number ",
          "headStyle:string headColour:string headColourFrom:string headRotation:string ",
          "headTurn:number headPicture:string} markers:{appearance:string size:number ",
          "colour:string colourFrom:string style:string picture:string} ",
          "labels:{appearance:string size:number width:number offsetX:number ",
          "offsetY:number textColour:string backgroundColour:string backgroundOpacity:number}}}] ",
          "settings:{background:{showImage:boolean tint:number zoom:number} graphics:{scale:number} ",
          "clock:{length:string fixedLengthMs:number holdAtStartMs:number holdAtEndMs:number} ",
          "export:{width:number height:number frameRate:number textLabels:boolean}}} ",
          "background:{width:number height:number} pictures:[string] language:string}",
        ],
        "mark": "route-plotter-page:2;",
      }
    `);
  });
});
