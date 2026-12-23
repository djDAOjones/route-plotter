// CORE-10 stage 2: the exported page's controls, on the real player. Node has no page, so its parts are plain event
// targets, its clock and its frames are run by hand, and its live region keeps what would be heard: each change to
// words it did not hold. A key pressed on a button that leaves it alone presses it, as a browser does.
import { describe, expect, test } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import type { Surface } from '../player/compose';
import { handMade } from '../player/transport/standins';
import { bindControls, type ControlParts, type Press } from './controls';
import { createPlayer } from './frame';

const LENGTH = 12_900;

/** Two stops in a scene of `LENGTH`, whatever the lead takes. */
function sceneOf(): Scene {
  let n = 0;
  const nextId = () => `id${++n}`;
  const scene = newScene(nextId);
  const [from, to] = [0.2, 0.8].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  if (from === undefined || to === undefined) throw new Error('two points');
  const lines = [newLine(nextId, from.id, to.id)];
  const route = { ...newRoute(nextId), points: [from, to], leadStart: from.id, lines };
  const clock = { ...scene.settings.clock, length: 'fixed' as const, fixedLengthMs: LENGTH };
  return { ...scene, routes: [route], settings: { ...scene.settings, clock } };
}

class Part extends EventTarget {
  hidden = true;
  value = '';
  readonly attributes = new Map<string, string>();
  readonly changes: { readonly atMs: number; readonly words: string }[] = [];
  #text = '';
  readonly tagName: string;
  readonly #now: () => number;
  constructor(tagName: string, now: () => number) {
    super();
    this.tagName = tagName;
    this.#now = now;
  }
  get textContent(): string { return this.#text; }
  set textContent(words: string) {
    if (words !== this.#text && words !== '') this.changes.push({ atMs: this.#now(), words });
    this.#text = words;
  }
  setAttribute(name: string, words: string) {
    this.attributes.set(name, words);
    if (name === 'aria-valuetext') this.changes.push({ atMs: this.#now(), words });
  }
}

/** What a press may have besides its key. */
type Keys = Partial<Omit<Press, 'key' | 'target' | 'preventDefault'>>;

/** A bound page, its time at 0, its scene paused at the start. */
function setUp() {
  let nowMs = 0;
  let waits: { readonly atMs: number; readonly run: () => void }[] = [];
  const clock = {
    now: () => nowMs,
    after: (ms: number, run: () => void) => {
      const wait = { atMs: nowMs + ms, run };
      waits.push(wait);
      return () => { waits = waits.filter((each) => each !== wait); };
    },
  };
  const frames = handMade();
  const part = (tagName: string) => new Part(tagName, clock.now);
  const parts = {
    controls: part('DIV'), play: part('BUTTON'), skipToStart: part('BUTTON'), timeline: part('INPUT'),
    timeNow: part('SPAN'), timeInAll: part('SPAN'), speed: part('SELECT'), spoken: part('DIV'),
  } satisfies ControlParts;
  parts.play.textContent = 'Play';
  parts.speed.value = '1';
  const surface = (): Surface => { throw new Error('no surface is needed'); };
  const canvas = { width: 300, height: 150, style: { width: '', height: '' } };
  const report = (problem: unknown) => { throw problem; };
  const page = { scene: sceneOf(), background: null };
  const context = new Recorder();
  const player = createPlayer(page, { canvas, context, surface, frames: frames.source, picture: null, report });
  let listener: ((press: Press) => void) | null = null;
  const bind = () => { bindControls({ player, parts, clock, keys: (listen) => { listener = listen; } }); };
  /** Lets time go on, a frame every 20 ms. */
  const pass = (ms: number) => {
    for (const endMs = nowMs + ms; nowMs < endMs;) {
      nowMs += 20;
      for (const wait of waits.filter(({ atMs }) => atMs <= nowMs)) {
        waits = waits.filter((each) => each !== wait);
        wait.run();
      }
      frames.run(nowMs);
    }
  };
  /** A key pressed with `on` focused (the page itself, for null): whether it was taken. */
  const press = (key: string, on: Part | null = null, more: Keys = {}): boolean => {
    let taken = false;
    const plain = {
      repeat: false, defaultPrevented: false, isComposing: false,
      shiftKey: false, ctrlKey: false, metaKey: false, altKey: false,
    };
    const preventDefault = () => { taken = true; };
    listener?.({ ...plain, ...more, key, target: on ?? part('BODY'), preventDefault });
    if (!taken && on?.tagName === 'BUTTON' && (key === ' ' || key === 'Enter')) on.dispatchEvent(new Event('click'));
    return taken;
  };
  const point = (type: string, pointerId = 1, button = 0) => {
    parts.timeline.dispatchEvent(Object.assign(new Event(type), { pointerId, button }));
  };
  const drag = (value: number) => {
    parts.timeline.value = String(value);
    parts.timeline.dispatchEvent(new Event('input'));
  };
  const choose = (speed: number) => {
    parts.speed.value = String(speed);
    parts.speed.dispatchEvent(new Event('change'));
  };
  const at = () => player.playback.playback();
  const heard = () => parts.spoken.changes.map(({ words }) => words);
  const valueText = () => parts.timeline.attributes.get('aria-valuetext');
  return { player, parts, bind, pass, press, point, drag, choose, at, heard, valueText, now: clock.now };
}

/** A bound page at 6 seconds in, playing or not, with nothing said yet. */
function midway(playing = false) {
  const page = setUp();
  page.bind();
  page.player.transport.seek(6000);
  if (playing) page.player.transport.play();
  return page;
}

describe('bound', () => {
  test('the controls are shown once every one of them answers, saying where the page is and nothing aloud', () => {
    const page = setUp();
    page.bind();
    expect(page.parts.controls.hidden).toBe(false);
    const { play, timeNow, timeInAll } = page.parts;
    expect([play, timeNow, timeInAll].map((part) => part.textContent)).toEqual(['Play', '0:00', '0:12']);
    expect(page.parts.timeline.value).toBe('0');
    expect(page.valueText()).toBe('0:00 of 0:12');
    page.pass(3000);
    expect(page.heard()).toEqual([]);
    expect(page.at().playing, 'it never starts by itself').toBe(false);
  });

  test('controls that cannot all be bound stay hidden', () => {
    const page = setUp();
    page.parts.speed.addEventListener = () => { throw new Error('no list of speeds'); };
    expect(page.bind).toThrow('no list of speeds');
    expect(page.parts.controls.hidden).toBe(true);
  });
});

/** What a press did: taken from the browser, playing after it, how far it moved, and what is said by a second later. */
interface Row {
  readonly taken: boolean;
  readonly playing: boolean;
  readonly atMs: number;
  readonly said: readonly string[];
}
const NOTHING: Row = { taken: false, playing: false, atMs: 6000, said: [] };
const PLAYED: Row = { taken: true, playing: true, atMs: 6000, said: ['Playing animation'] };
const TO_START: Row = { taken: true, playing: false, atMs: 0, said: ['Skipped to start'] };
const TO_END: Row = { taken: true, playing: false, atMs: LENGTH, said: ['Skipped to end'] };
const stepped = (byMs: number, said: readonly string[] = []): Row =>
  ({ taken: true, playing: false, atMs: 6000 + byMs, said });

const ON_PAGE: Readonly<Record<string, Row>> = {
  ' ': PLAYED, Enter: NOTHING, Home: TO_START, End: TO_END,
  ArrowLeft: stepped(-1000, ['Moved to 0:05 of 0:12']), ArrowRight: stepped(1000, ['Moved to 0:07 of 0:12']),
  ArrowDown: NOTHING, ArrowUp: NOTHING, PageDown: NOTHING, PageUp: NOTHING, k: NOTHING, Tab: NOTHING,
};
const ON_TIMELINE: Readonly<Record<string, Row>> = {
  ' ': PLAYED, Enter: NOTHING, Home: { ...TO_START, said: [] }, End: { ...TO_END, said: [] },
  ArrowLeft: stepped(-5000), ArrowDown: stepped(-5000), ArrowRight: stepped(5000), ArrowUp: stepped(5000),
  PageDown: { ...TO_START, said: [] }, PageUp: { ...TO_END, said: [] }, k: NOTHING, Tab: NOTHING,
};
const none = Object.fromEntries(Object.keys(ON_PAGE).map((key) => [key, NOTHING]));
const PLACES: Readonly<Record<string, Readonly<Record<string, Row>>>> = {
  'the page': ON_PAGE,
  'the timeline': ON_TIMELINE,
  // The button is pressed by its own keys, once, and keeps no other.
  'the Play button': { ...ON_PAGE, ' ': { ...PLAYED, taken: false }, Enter: { ...PLAYED, taken: false } },
  'the Skip to start button': { ...ON_PAGE, ' ': { ...TO_START, taken: false }, Enter: { ...TO_START, taken: false } },
  'the list of speeds': none,
};
const focusOf = ({ parts }: ReturnType<typeof setUp>): Readonly<Record<string, Part>> => ({
  'the timeline': parts.timeline, 'the Play button': parts.play, 'the Skip to start button': parts.skipToStart,
  'the list of speeds': parts.speed,
});

describe('every key', () => {
  for (const [place, keys] of Object.entries(PLACES)) {
    test.each(Object.entries(keys))(`on ${place}: %j`, (key, row) => {
      const page = midway();
      const taken = page.press(key, focusOf(page)[place] ?? null);
      const { playing, atMs } = page.at();
      page.player.transport.pause();
      page.pass(1000);
      expect({ taken, playing, atMs, said: page.heard() }).toEqual(row);
    });
  }

  test('a link and a heading that opens keep the keys that press them, and a typing box keeps all', () => {
    const page = midway();
    for (const name of ['A', 'SUMMARY']) {
      for (const key of [' ', 'Enter']) expect(page.press(key, new Part(name, page.now)), name).toBe(false);
      expect(page.press('Home', new Part(name, page.now)), name).toBe(true);
    }
    for (const key of [' ', 'Home', 'ArrowLeft']) expect(page.press(key, new Part('TEXTAREA', page.now))).toBe(false);
  });

  test('a press with a modifier, one already taken, or one of an input method’s, is left alone', () => {
    const page = midway();
    const others: Keys[] = [
      { shiftKey: true }, { ctrlKey: true }, { metaKey: true }, { altKey: true },
      { defaultPrevented: true }, { isComposing: true },
    ];
    for (const more of others) {
      for (const on of [null, page.parts.timeline]) {
        for (const key of [' ', 'Home', 'End', 'ArrowLeft']) {
          expect(page.press(key, on, more), JSON.stringify(more)).toBe(false);
        }
      }
    }
    page.pass(1000);
    expect(page.at()).toMatchObject({ playing: false, atMs: 6000 });
    expect(page.heard()).toEqual([]);
  });

  test('held down, only the arrows and the Page keys repeat; the others are taken and do nothing more', () => {
    const page = midway();
    const { timeline, play, skipToStart } = page.parts;
    const held = { repeat: true };
    for (const on of [null, timeline]) {
      for (const key of [' ', 'Home', 'End']) expect(page.press(key, on, held)).toBe(true);
    }
    for (const button of [play, skipToStart]) expect(page.press('Enter', button, held)).toBe(true);
    page.pass(1000);
    expect(page.at()).toMatchObject({ playing: false, atMs: 6000 });
    expect(page.heard()).toEqual([]);
    for (const [key, on, atMs] of [
      ['ArrowRight', null, 7000], ['ArrowLeft', null, 6000],
      ['ArrowRight', timeline, 11_000], ['PageDown', timeline, 1000], ['PageUp', timeline, 11_000],
    ] as const) {
      page.press(key, on, held);
      expect(page.at().atMs, key).toBe(atMs);
    }
  });

  test('a timeline’s step and an arrow’s are counted from the moment playing now, not from the thumb', () => {
    for (const [on, byMs] of [['timeline', 5000], [null, 1000]] as const) {
      const page = midway(true);
      page.pass(400);
      const from = page.at().atMs;
      page.parts.timeline.value = '0';
      page.press('ArrowRight', on === null ? null : page.parts.timeline);
      expect(page.at()).toMatchObject({ playing: true, atMs: from + byMs });
    }
  });
});

describe('playing', () => {
  test('the Play button plays, then pauses, and says which it does next', () => {
    const page = midway();
    page.press(' ', page.parts.play);
    expect(page.parts.play.textContent).toBe('Pause');
    page.pass(1000);
    page.press(' ', page.parts.play);
    expect(page.parts.play.textContent).toBe('Play');
    expect(page.at().playing).toBe(false);
    page.pass(1000);
    expect(page.heard()).toEqual(['Playing animation', 'Animation paused']);
  });

  test('End pauses a playing scene, and says it skipped, not that it was complete', () => {
    const page = midway(true);
    page.press('End');
    page.pass(1000);
    expect(page.at()).toMatchObject({ playing: false, atMs: LENGTH });
    expect(page.heard()).toEqual(['Skipped to end']);
  });

  test('Home skips to the start and pauses; on the timeline it moves there and plays on', () => {
    for (const [on, playing] of [['page', false], ['timeline', true]] as const) {
      const page = midway(true);
      page.press('Home', on === 'page' ? null : page.parts.timeline);
      expect(page.at(), on).toMatchObject({ playing, atMs: 0 });
    }
  });

  test('a playing that reaches the end says so once, and Pause never does', () => {
    const page = setUp();
    page.bind();
    page.press(' ');
    page.pass(LENGTH + 2000);
    expect(page.at()).toMatchObject({ playing: false, atMs: LENGTH });
    expect(page.parts.play.textContent).toBe('Play');
    expect(page.valueText()).toBe('0:12 of 0:12');
    expect(page.heard()).toEqual(['Playing animation', 'Animation complete']);
    page.press(' ');
    expect(page.at(), 'played again, it begins again').toMatchObject({ playing: true, atMs: 0 });
  });

  test('the speed chosen is played at after a pause, after the end and from the first press', () => {
    const page = setUp();
    page.bind();
    page.choose(2);
    const speeds = [];
    for (let i = 0; i < 2; i += 1) {
      page.press(' ');
      speeds.push(page.at().speed);
      page.pass(1000);
      page.press(' ');
    }
    page.press(' ');
    page.pass(LENGTH);
    expect(page.at().playing).toBe(false);
    page.press(' ');
    speeds.push(page.at().speed);
    page.choose(0.5);
    speeds.push(page.at().speed);
    expect(speeds).toEqual([2, 2, 2, 0.5]);
  });

  test('a speed chosen says nothing more than its own list does', () => {
    const page = midway(true);
    page.choose(1.5);
    page.pass(1000);
    expect(page.heard()).toEqual([]);
  });
});

describe('the timeline', () => {
  test('it follows the playing, with focus or without, and its times are the moment’s', () => {
    const page = midway(true);
    page.press('ArrowLeft', page.parts.timeline);
    page.pass(3000);
    const { atMs } = page.at();
    expect(atMs).toBeGreaterThan(3900);
    expect(page.parts.timeline.value).toBe(String(Math.round((atMs / LENGTH) * 1000)));
    expect(page.parts.timeNow.textContent).toBe('0:03');
  });

  test.each([0.5, 1, 2])('its value in words changes at most once a second in play, at %d times normal', (speed) => {
    const page = setUp();
    page.bind();
    page.choose(speed);
    page.press(' ');
    page.parts.timeline.changes.length = 0;
    page.pass(6000);
    expect(page.at().playing).toBe(true);
    const changes = page.parts.timeline.changes;
    expect(changes.length).toBeGreaterThanOrEqual(speed === 0.5 ? 2 : 5);
    changes.slice(1).forEach(({ atMs }, i) => {
      expect(atMs - (changes[i]?.atMs ?? 0)).toBeGreaterThanOrEqual(1000);
    });
  });

  test('when the playing stops at the end its value is brought up to date at once', () => {
    const page = midway();
    page.player.transport.seek(11_950);
    page.choose(2);
    page.press(' ');
    page.pass(600);
    expect(page.at()).toMatchObject({ playing: false, atMs: LENGTH });
    expect(page.valueText()).toBe('0:12 of 0:12');
  });

  test('what the person does is in its value at once, even within that second', () => {
    const page = midway(true);
    page.pass(1100);
    page.press('ArrowLeft', page.parts.timeline);
    expect(page.valueText()).toBe('0:02 of 0:12');
    page.press('ArrowRight', page.parts.timeline);
    expect(page.valueText()).toBe('0:07 of 0:12');
    page.pass(900);
    page.press(' ', page.parts.timeline);
    expect(page.valueText()).toBe(`0:0${String(Math.floor(page.at().atMs / 1000))} of 0:12`);
  });

  test('a press or a drag moves the scene, playing or not, and nothing more is said', () => {
    for (const playing of [false, true]) {
      const page = midway(playing);
      page.point('pointerdown');
      page.drag(250);
      expect(page.at()).toMatchObject({ playing, atMs: LENGTH / 4 });
      expect(page.valueText()).toBe('0:03 of 0:12');
      page.point('pointerup');
      page.pass(1000);
      expect(page.heard()).toEqual([]);
    }
  });

  test('a held thumb is left where it is held, and follows again however it is let go', () => {
    for (const release of ['pointerup', 'pointercancel', 'change', 'blur', 'contextmenu']) {
      const page = midway(true);
      page.point('pointerdown');
      page.drag(250);
      page.point('pointerdown', 2);
      page.point('pointerup', 2);
      page.pass(2000);
      expect(page.parts.timeline.value, 'held').toBe('250');
      expect(page.valueText(), 'its words stay the thumb’s').toBe('0:03 of 0:12');
      expect(page.parts.timeNow.textContent).toBe('0:05');
      page.point(release);
      expect(page.parts.timeline.value, release).toBe(String(Math.round((page.at().atMs / LENGTH) * 1000)));
      expect(page.valueText(), release).toBe('0:05 of 0:12');
    }
  });

  test('a press of another button holds nothing', () => {
    const page = midway(true);
    page.point('pointerdown', 1, 2);
    page.pass(1000);
    expect(page.parts.timeline.value).toBe(String(Math.round((page.at().atMs / LENGTH) * 1000)));
  });
});

describe('what is said', () => {
  test('a message said twice running is heard twice: the region is empty before each, and after the last', () => {
    const page = midway();
    page.press('Home');
    page.pass(500);
    page.press('Home');
    expect(page.parts.spoken.textContent).toBe('');
    page.pass(80);
    expect(page.parts.spoken.textContent).toBe('');
    page.pass(20);
    expect(page.heard()).toEqual(['Skipped to start', 'Skipped to start']);
    page.pass(1980);
    expect(page.parts.spoken.textContent).toBe('Skipped to start');
    page.pass(20);
    expect(page.parts.spoken.textContent).toBe('');
  });

  test('the newest wins, and the one it replaced is never said later', () => {
    const page = midway();
    page.press(' ');
    page.pass(40);
    page.press(' ');
    page.pass(3000);
    expect(page.heard()).toEqual(['Animation paused']);
  });

  test('a run of arrows is said once, when they rest, as where the last one moved to', () => {
    const page = midway();
    for (let i = 0; i < 3; i += 1) {
      page.press('ArrowRight', null, { repeat: i > 0 });
      page.pass(280);
    }
    expect(page.heard()).toEqual([]);
    page.pass(120);
    expect(page.heard()).toEqual(['Moved to 0:09 of 0:12']);
  });

  test('an arrow at an end moves nothing and says nothing, and takes back no move before it', () => {
    const page = midway();
    page.player.transport.seek(0);
    page.press('ArrowLeft');
    page.pass(1000);
    expect(page.heard()).toEqual([]);
    page.player.transport.seek(500);
    page.press('ArrowLeft');
    page.press('ArrowLeft', null, { repeat: true });
    page.pass(1000);
    expect(page.heard()).toEqual(['Moved to 0:00 of 0:12']);
  });

  test('whatever is done next takes back a move not yet said', () => {
    const next: Readonly<Record<string, (page: ReturnType<typeof setUp>) => void>> = {
      'Playing animation': (page) => { page.press(' '); },
      'Skipped to start': (page) => { page.press('Home'); },
      'a key on the timeline': (page) => { page.press('ArrowLeft', page.parts.timeline); },
      'a drag': (page) => { page.drag(10); },
      'a speed': (page) => { page.choose(2); },
    };
    for (const [name, act] of Object.entries(next)) {
      const page = midway();
      page.press('ArrowRight');
      page.pass(100);
      act(page);
      page.pass(1000);
      expect(page.heard(), name).toEqual(/^[A-Z]/.test(name) ? [name] : []);
    }
  });

  test('an arrow into the end while it plays is heard as the end, not as a move after it', () => {
    const page = midway(true);
    page.player.transport.seek(LENGTH - 500);
    page.press('ArrowRight');
    page.pass(2000);
    expect(page.heard()).toEqual(['Animation complete']);
  });

  test('a skip not yet said is taken back by a move of the timeline, but a pause is not', () => {
    const page = midway();
    page.press('End');
    page.drag(100);
    page.pass(1000);
    expect(page.heard()).toEqual([]);
    page.press(' ');
    page.drag(200);
    page.pass(1000);
    expect(page.heard()).toEqual(['Playing animation']);
  });
});
