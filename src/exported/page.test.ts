// CORE-10 stage 3: the page the builder writes is the page the player asks for. The two may not import each other (the
// boundary rules), so each keeps its own copy of the parts' ids and the markup's words; this folder's tests are the one
// place that may read both, and hold them equal: each part once, of its kind, in the state the head of parts.ts gives
// it. The page's data is read back as the player reads it, and draws and says what the scene handed in does.
import { describe, expect, test } from 'vitest';
import { png } from '../adapters/io/fixtures';
import { buildPage, type PageContent } from '../adapters/html/page';
import { partOf, tagsOf } from '../adapters/html/standins';
import { Recorder } from '../adapters/render/recorder';
import { playLength } from '../core/clock/clock';
import { newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import { compose, contentEnd } from '../player/compose';
import { TIMELINE_MAX } from './controls';
import { checkPage, SEED, type Page } from './frame';
import { PARTS } from './parts';
import { anyPage } from './standins';
import { FAILURES, MARKUP, NO_SUMMARY, PLAY_BUTTON, SPEEDS, summaryOf } from './words';

let n = 0;
const nextId = () => `id${++n}`;

const BACKGROUND = { type: 'image/png', bytes: png(1600, 900) } as const;
const content = (change: Partial<PageContent> = {}): PageContent =>
  ({ title: 'A walk', scene: newScene(nextId), background: BACKGROUND, pictures: [], player: 'var p;', ...change });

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

describe("the page's data", () => {
  const read = (html: string): Page => {
    const checked = checkPage(JSON.parse(partOf(html, PARTS.data).text));
    if (!checked.ok) throw new Error(checked.problems.join('; '));
    return checked.page;
  };

  test('is accepted by the player and is the scene handed in, its pictures and its size', () => {
    const route = newRoute(nextId);
    const point = { ...newPoint(nextId, { x: 0.2, y: 0.3, kind: 'stop' }), label: '</script>', markerPicture: 'mine' };
    const scene: Scene = { ...newScene(nextId), routes: [{ ...route, points: [point], leadStart: point.id }] };
    const page = read(htmlOf({ scene, pictures: ['other', 'mine'] }));
    expect(page).toEqual({ scene, background: { width: 1600, height: 900 } });
  });

  test('draws and says what the scene handed in does, hidden labels left out, over 150 scenes of many kinds', () => {
    const size = { width: 1920, height: 1080 };
    const drawn = ({ scene, background }: Page, sceneMs: number) => {
      const recorders = [new Recorder()];
      const surface = () => {
        const context = new Recorder();
        recorders.push(context);
        return { context, image: { width: 1, height: 1, close: () => undefined } };
      };
      const [first = new Recorder()] = recorders;
      compose(first, { scene, sceneMs, seed: SEED, size, image: background, surface });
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
      const lengthOf = ({ scene, background: image }: Page) =>
        playLength(scene.settings.clock, contentEnd({ scene, seed: SEED, size, image }));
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
