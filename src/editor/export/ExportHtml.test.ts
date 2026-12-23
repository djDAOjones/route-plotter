// CORE-10 stage 4: what Export HTML draws (react-dom/server, no page), from the real exporter's state on stand-ins: at
// rest, while a page waits for the player, done, and refused. A press, a key and focus are the page's to prove.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import { createStore } from '../store/store';
import { ExportHtml } from './ExportHtml';
import { createHtmlExporter, HTML_WORDS } from './htmlExporterLogic';
import { PAGE_LANGUAGES } from './pageLanguages';

const nextId = () => 'none';
const blankProject = () => ({ scene: newScene(nextId), images: [] });

function exporterOf({ canPlay = true, waits = false, store = createStore({ project: blankProject(), nextId }) } = {}) {
  return createHtmlExporter({
    store,
    announce: () => undefined,
    withdraw: () => undefined,
    canPlay: () => canPlay,
    enterDraft: () => true,
    player: { read: () => (waits ? null : 'var RoutePlotterPlayer={};'), take: () => new Promise(() => undefined) },
    download: () => undefined,
    now: () => new Date('2026-12-23T14:05:09.123Z'),
  });
}

const draw = (exporter: ReturnType<typeof exporterOf>) =>
  renderToStaticMarkup(createElement(ExportHtml, { exporter })).replaceAll('&#x27;', "'");

/** The start tag of the element with this id; empty when there is none. */
const tagOf = (html: string, id: string) => new RegExp(`<[a-z0-9]+ [^>]*\\bid="${id}"[^>]*>`).exec(html)?.[0] ?? '';
/** A live role or region. Carbon's text field always has one of its own, for a count of letters: here it is empty. */
const NO_COUNT = /<span class="cds--text-input__counter-alert"[^>]*><\/span>/;
const LIVE = /role="(?:alert|status|log)"|aria-live/;
/** The language an element is marked with: undefined when it has no `lang` of its own, which an empty one is not. */
const langOf = (tag: string) => / lang="([^"]*)"/.exec(tag)?.[1];
const outcomeOf = (html: string) => /<p id="export-html-outcome"[^>]*>([^<]*)<\/p>/.exec(html)?.[1];

describe('Export HTML, as it draws', () => {
  it('at rest: a section by its heading, then the title, the language, the sentence and the button in turn', () => {
    const html = draw(exporterOf());
    expect(html).toMatch(/^<section [^>]*aria-labelledby="export-html-heading"/);
    expect(html).toMatch(/<h3 id="export-html-heading"[^>]*>HTML page<\/h3>/);
    const ids = ['export-html-heading', 'export-html-title', 'export-html-language', 'export-html-sharing',
      'export-html'];
    const places = ids.map((id) => html.indexOf(tagOf(html, id) || 'none'));
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(Math.min(...places)).toBeGreaterThan(-1);
    expect(outcomeOf(html)).toBeUndefined();
    expect(html).not.toMatch(/export-video__notice|disabled|<details|aria-expanded/);
    expect(html.replace(NO_COUNT, '')).not.toMatch(LIVE);
  });

  it('the title: its label, its help, and what is typed', () => {
    const exporter = exporterOf();
    expect(tagOf(draw(exporter), 'export-html-title')).toMatch(/value="Route animation"/);
    exporter.retitle('Trent');
    const html = draw(exporter);
    expect(html).toMatch(/<label for="export-html-title"[^>]*>Page title<\/label>/);
    expect(tagOf(html, 'export-html-title')).toMatch(/type="text"/);
    expect(tagOf(html, 'export-html-title')).toMatch(/value="Trent"/);
    const help = /aria-describedby="([^"]*)"/.exec(tagOf(html, 'export-html-title'))?.[1] ?? '';
    expect(tagOf(html, help)).not.toBe('');
    expect(html).toContain(HTML_WORDS.titleHelp);
  });

  it('the language: its label, its help, every language by name, English chosen at first', () => {
    const exporter = exporterOf();
    const chosen = () => /<option[^>]*value="([^"]*)"[^>]*selected=""/.exec(draw(exporter))?.[1];
    expect(chosen()).toBe('en');
    exporter.choose('cy');
    expect(chosen()).toBe('cy');
    exporter.choose('');
    expect(chosen()).toBe('');
    const html = draw(exporter);
    expect(html).toMatch(/<label for="export-html-language"[^>]*>Language of title and labels<\/label>/);
    expect([...html.matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map(([, name]) => name))
      .toEqual(PAGE_LANGUAGES.map(({ name }) => name));
    const help = /aria-describedby="([^"]*)"/.exec(tagOf(html, 'export-html-language'))?.[1] ?? '';
    expect(tagOf(html, help)).not.toBe('');
    expect(html).toContain(HTML_WORDS.languageHelp);
  });

  it('the title’s text is marked with the language chosen, at once, and nothing around it is (WCAG 3.1.2)', () => {
    const store = createStore({ project: blankProject(), nextId });
    const exporter = exporterOf({ store });
    const marked = () => {
      const html = draw(exporter);
      const title = tagOf(html, 'export-html-title');
      // The label, the help and all that holds them are the editor's own English: the title is the one thing marked.
      expect(html.replace(title, '')).not.toMatch(/\blang=/);
      return langOf(title);
    };
    expect(marked()).toBe('en');
    exporter.retitle('Tournez à gauche après le pont.');
    expect(marked()).toBe('en');
    exporter.choose('fr');
    expect(marked()).toBe('fr');
    exporter.choose('');
    expect(marked()).toBe('');
    exporter.choose('en');
    expect(marked()).toBe('en');
    exporter.choose('fr');
    expect(store.open(blankProject()).ok).toBe(true);
    exporter.retitle('Over the bridge');
    expect(marked()).toBe('en');
  });

  it('“Route animation” is English whatever is chosen, as it is on the page; a blank title waits in the language', () => {
    const exporter = exporterOf();
    for (const { tag } of PAGE_LANGUAGES) {
      exporter.choose(tag);
      for (const [typed, want] of [['Route animation', 'en'], [' Route animation ', 'en'], ['', tag]] as const) {
        exporter.retitle(typed);
        expect(langOf(tagOf(draw(exporter), 'export-html-title'))).toBe(want);
      }
    }
  });

  it('the sentence on sharing is there in every state, whole, and describes the button', async () => {
    const waiting = exporterOf({ waits: true });
    void waiting.start();
    const refused = exporterOf({ canPlay: false });
    await refused.start();
    const done = exporterOf();
    await done.start();
    for (const exporter of [exporterOf(), waiting, refused, done]) {
      const html = draw(exporter);
      expect(html).toContain(`<p id="export-html-sharing" class="export-video__line">${HTML_WORDS.sharing}</p>`);
      expect(tagOf(html, 'export-html')).toMatch(/^<button .*aria-describedby="export-html-sharing"/);
      expect(tagOf(html, 'export-html')).not.toMatch(/disabled/);
      expect(html.replace(NO_COUNT, '')).not.toMatch(LIVE);
    }
  });

  it('waiting: one line; done: one line with the file’s name', async () => {
    const waiting = exporterOf({ waits: true });
    void waiting.start();
    expect(outcomeOf(draw(waiting))).toBe('Exporting HTML…');
    const done = exporterOf();
    await done.start();
    expect(outcomeOf(draw(done)))
      .toBe('HTML export complete: route-animation-2026-12-23T14-05-09.html downloaded.');
  });

  it('refused: one notice, its title and words, one button “Close”, and no line', async () => {
    const exporter = exporterOf({ canPlay: false });
    await exporter.start();
    const html = draw(exporter);
    expect(html.match(/class="[^"]*export-video__notice/g)).toHaveLength(1);
    expect(html).toContain('HTML not exported');
    expect(html).toContain('There is nothing to export yet.');
    expect(html.match(/<button[^>]*aria-label="Close"/g)).toHaveLength(1);
    expect(outcomeOf(html)).toBeUndefined();
  });
});
