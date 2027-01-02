// CORE-10 stage 2: the exported page's controls, on the real player. Node has no page, so its parts are plain event
// targets, its clock and its frames are run by hand, and its live region keeps what would be heard: each change to
// words it did not hold. A key pressed on a button that leaves it alone presses it, as a browser does: a held Enter
// again and again, a held Space once.
import { describe, expect, test } from 'vitest';
import { Recorder } from '../adapters/render/recorder';
import { playLength } from '../core/clock/clock';
import { newLine, newPoint, newRoute, newScene, type Scene } from '../core/model/scene';
import { contentEnd, type Surface } from '../player/compose';
import { handMade } from '../player/transport/standins';
import { bindControls, type ControlParts, type Press } from './controls';
import { createPlayer, SEED } from './frame';
import { numbersFrom } from './standins';

const LENGTH = 12_900;

/** Two stops in a scene of `lengthMs`, whatever the lead takes. */
function sceneOf(lengthMs: number): Scene {
  let n = 0;
  const nextId = () => `id${++n}`;
  const scene = newScene(nextId);
  const [from, to] = [0.2, 0.8].map((x) => newPoint(nextId, { x, y: 0.5, kind: 'stop' }));
  if (from === undefined || to === undefined) throw new Error('two points');
  const lines = [newLine(nextId, from.id, to.id)];
  const route = { ...newRoute(nextId), points: [from, to], leadStart: from.id, lines };
  const clock = { ...scene.settings.clock, length: 'fixed' as const, fixedLengthMs: lengthMs };
  return { ...scene, routes: [route], settings: { ...scene.settings, clock } };
}

/** The same two stops in a scene as long as its content, holds included; the fixed length it does not use is kept. */
function sceneByContent(): Scene {
  const scene = sceneOf(LENGTH);
  const clock = { ...scene.settings.clock, length: 'from content' as const, holdAtStartMs: 500, holdAtEndMs: 700 };
  return { ...scene, settings: { ...scene.settings, clock } };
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

/** A page to bind, its time at 0, its scene paused at the start. */
function setUp(scene = sceneOf(LENGTH)) {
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
  const page = { scene, background: null, language: 'en' };
  const context = new Recorder();
  const player = createPlayer(page, { canvas, context, surface, frames: frames.source, picture: null, report });
  let listener: ((press: Press) => void) | null = null;
  const keys = (listen: (press: Press) => void) => { listener = listen; };
  const bind = () => { bindControls({ player, parts, clock, keys }); };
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
    const presses = key === 'Enter' || (key === ' ' && more.repeat !== true);
    if (!taken && on?.tagName === 'BUTTON' && presses) on.dispatchEvent(new Event('click'));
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
  return { player, parts, clock, keys, bind, pass, press, point, drag, choose, at, heard, valueText, now: clock.now };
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

  test('the controls are still hidden as the keys, the playing and its end are each bound', () => {
    const page = setUp();
    const { player, parts, clock } = page;
    const seen: [string, boolean][] = [];
    const noted = (name: string) => { seen.push([name, parts.controls.hidden]); };
    bindControls({
      parts,
      clock,
      player: {
        transport: player.transport,
        playback: {
          playback: player.playback.playback,
          subscribe: (listener) => { noted('the playing'); return player.playback.subscribe(listener); },
        },
        whenComplete: (listener) => { noted('its end'); player.whenComplete(listener); },
      },
      keys: () => { noted('the keys'); },
    });
    expect(seen.sort()).toEqual([['its end', true], ['the keys', true], ['the playing', true]]);
    expect(parts.controls.hidden).toBe(false);
  });

  test('a scene of no length holds the timeline at its start, a number all the while', () => {
    const page = setUp();
    const { player, parts, clock, keys } = page;
    bindControls({ parts, clock, keys, player: { ...player, transport: { ...player.transport, length: () => 0 } } });
    expect(parts.timeline.value).toBe('0');
    expect(page.valueText()).toBe('0:00 of 0:00');
    page.press('End');
    expect(parts.timeline.value).toBe('0');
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

/** Halfway through a scene long enough that no key tried here reaches an end, unless it goes to one. */
const MIDDLE = 50_000;
const WHOLE = 100_000;
/** What one press, or a key's three repeats while it is held, left: whether it was taken, the playing, the moment. */
interface Done {
  readonly taken: boolean;
  readonly playing: boolean;
  readonly atMs: number;
}
const goes = (atMs: number): Done => ({ taken: true, playing: false, atMs });
const PLAYS: Done = { taken: true, playing: true, atMs: MIDDLE };
/** Kept from the browser, and nothing more. */
const STILL = goes(MIDDLE);
const byBrowser = (done: Done): Done => ({ ...done, taken: false });

/**
 * Every key the player takes, written out from the key policy (CORE-10, stage 2's decision) and never from the code:
 * with what has focus, what the key does pressed once, and what its repeats do while it is held.
 */
const TAKEN_ON_PAGE: Readonly<Record<string, readonly [once: Done, held: Done]>> = {
  ' ': [PLAYS, STILL], Home: [goes(0), STILL], End: [goes(WHOLE), STILL],
  ArrowLeft: [goes(49_000), goes(47_000)], ArrowRight: [goes(51_000), goes(53_000)],
};
const TAKEN: Readonly<Record<string, typeof TAKEN_ON_PAGE>> = {
  'the page': TAKEN_ON_PAGE,
  'the timeline': {
    ' ': [PLAYS, STILL], Home: [goes(0), STILL], End: [goes(WHOLE), STILL],
    ArrowLeft: [goes(45_000), goes(35_000)], ArrowDown: [goes(45_000), goes(35_000)],
    ArrowRight: [goes(55_000), goes(65_000)], ArrowUp: [goes(55_000), goes(65_000)],
    PageDown: [goes(40_000), goes(20_000)], PageUp: [goes(60_000), goes(80_000)],
  },
  // A button's own keys are the browser's to press it with; only a held Enter is kept from it.
  'the Play button': { ...TAKEN_ON_PAGE, ' ': [byBrowser(PLAYS), byBrowser(STILL)], Enter: [byBrowser(PLAYS), STILL] },
  'the Skip to start button': {
    ...TAKEN_ON_PAGE, ' ': [byBrowser(goes(0)), byBrowser(STILL)], Enter: [byBrowser(goes(0)), STILL],
  },
  'the list of speeds': {},
};
/** Version 3's list of the keys a test can press (TST-13): a frozen file, read and never copied. */
const EVERY_KEY = Object.values(import.meta.glob<readonly string[]>(
  '../../v3/tests/helpers/keyDomain.js', { import: 'CANDIDATE_KEYS', eager: true },
)).flat();

describe('the keys the player takes, and no other', () => {
  const inTheMiddle = (playing = false) => {
    const page = setUp(sceneOf(WHOLE));
    page.bind();
    page.player.transport.seek(MIDDLE);
    if (playing) page.player.transport.play();
    return page;
  };

  for (const [place, keys] of Object.entries(TAKEN)) {
    test.each(Object.entries(keys))(`with focus on ${place}, %j does its one thing, once and held`, (key, does) => {
      for (const [i, how] of (['once', 'held'] as const).entries()) {
        const page = inTheMiddle();
        const taken = Array.from({ length: how === 'once' ? 1 : 3 }, () =>
          page.press(key, focusOf(page)[place] ?? null, { repeat: how === 'held' }));
        const { playing, atMs } = page.at();
        expect({ atMs, playing, taken: [...new Set(taken)] }, `${JSON.stringify(key)} on ${place}, ${how}`)
          .toEqual({ atMs: does[i]?.atMs, playing: does[i]?.playing, taken: [does[i]?.taken] });
      }
    });

    test(`with focus on ${place}, every other key is left to the browser and moves nothing`, () => {
      expect(EVERY_KEY, 'version 3’s whole list was read').toHaveLength(392);
      expect(EVERY_KEY).toEqual(expect.arrayContaining(Object.keys(keys)));
      const wrong: string[] = [];
      for (const playing of [false, true]) {
        for (const key of EVERY_KEY.filter((each) => !(each in keys))) {
          for (const repeat of [false, true]) {
            const page = inTheMiddle(playing);
            const taken = page.press(key, focusOf(page)[place] ?? null, { repeat });
            const now = page.at();
            const how = `${JSON.stringify(key)} ${repeat ? 'held' : 'once'}, ${playing ? 'playing' : 'paused'}`;
            if (taken) wrong.push(`${how}: kept from the browser`);
            if (now.playing !== playing || now.atMs !== MIDDLE) wrong.push(`${how}: the scene is moved`);
          }
        }
      }
      expect(wrong.join('; '), `keys on ${place} that are not the player’s`).toBe('');
    });
  }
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

  test('once End has stopped a playing scene, the button says Play', () => {
    const page = midway();
    page.press(' ');
    expect(page.parts.play.textContent).toBe('Pause');
    page.press('End');
    expect(page.parts.play.textContent, 'the button after End').toBe('Play');
  });

  test('Skip to start leaves the scene as long as it was, which is as long as the editor makes it', () => {
    const scene = sceneByContent();
    const content = contentEnd({ scene, seed: SEED, size: { width: 1920, height: 1080 }, image: null });
    const inEditor = playLength(scene.settings.clock, content);
    expect(inEditor, 'the content’s length, not the fixed one').not.toBe(LENGTH);
    for (const playing of [false, true]) {
      const page = setUp(scene);
      page.bind();
      const { transport } = page.player;
      expect(transport.length(), 'the length at first').toBe(inEditor);
      transport.seek(inEditor * 0.7);
      if (playing) transport.play();
      page.parts.skipToStart.dispatchEvent(new Event('click'));
      expect(page.at()).toMatchObject({ playing: false, atMs: 0 });
      expect(transport.length(), 'the length after Skip to start').toBe(inEditor);
      page.press(' ');
      page.pass(inEditor + 1000);
      expect(page.at(), 'played again, it ends where it did').toMatchObject({ playing: false, atMs: inEditor });
    }
  });

  test('Home skips to the start and pauses; on the timeline it moves there and plays on', () => {
    for (const [on, playing] of [['page', false], ['timeline', true]] as const) {
      const page = midway(true);
      page.press('Home', on === 'page' ? null : page.parts.timeline);
      expect(page.at(), on).toMatchObject({ playing, atMs: 0 });
    }
  });

  test('each playing that reaches the end says so, once, and Pause never does', () => {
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
    page.pass(LENGTH + 2000);
    const once = ['Playing animation', 'Animation complete'];
    expect(page.heard(), 'and says so again at its end').toEqual([...once, ...once]);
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

  // While stopped the shared transport is at normal speed (DEF-15), so there it reads 1 and the list alone says 1.5.
  test('1.5 chosen while paused is set at once, and after each kind of stop is still chosen and played at next', () => {
    const page = setUp();
    page.bind();
    page.choose(1.5);
    expect(page.at(), 'chosen while paused').toMatchObject({ playing: false, speed: 1.5 });
    const startsAfter = (stop: string) => {
      page.press(' ');
      expect(page.at(), `the next start after ${stop}`).toMatchObject({ playing: true, speed: 1.5 });
      page.pass(200);
      const from = page.at().atMs;
      page.pass(1000);
      expect(page.at().atMs - from, `a second’s playing after ${stop}`).toBeCloseTo(1500, 6);
    };
    const stops: Readonly<Record<string, () => void>> = {
      Pause: () => { page.press(' '); },
      'Skip to start': () => { page.parts.skipToStart.dispatchEvent(new Event('click')); },
      End: () => { page.press('End'); },
      'the scene’s own end': () => { page.pass(LENGTH); },
    };
    let last = 'it was chosen';
    for (const [stop, act] of Object.entries(stops)) {
      startsAfter(last);
      act();
      const { playing, speed } = page.at();
      expect({ playing, chosen: page.parts.speed.value, transport: speed }, `stopped by ${stop}`)
        .toEqual({ playing: false, chosen: '1.5', transport: 1 });
      last = stop;
    }
    startsAfter(last);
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
    page.parts.timeline.dispatchEvent(new Event('focus'));
    page.pass(3000);
    expect(page.at().atMs, 'played on').toBeGreaterThan(atMs + 2900);
    expect(page.parts.timeline.value, 'with focus').toBe(String(Math.round((page.at().atMs / LENGTH) * 1000)));
    expect(page.valueText(), 'with focus').not.toBe('0:03 of 0:12');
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

  test('a move the person makes begins that second again', () => {
    const page = midway(true);
    page.pass(980);
    page.press('ArrowLeft', page.parts.timeline);
    const { changes } = page.parts.timeline;
    const moved = changes.length;
    page.pass(980);
    expect(changes.length, 'within a second of the move').toBe(moved);
    page.pass(1000);
    expect(changes.length, 'after it').toBe(moved + 1);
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

  test('the time shown follows the thumb in the same step as each move of it, playing or not', () => {
    for (const playing of [false, true]) {
      const page = midway(playing);
      page.pass(20);
      expect(page.parts.timeNow.textContent, 'the time shown before the thumb is moved').toBe('0:06');
      page.point('pointerdown');
      for (const [thumb, words] of [[250, '0:03'], [900, '0:11'], [0, '0:00']] as const) {
        page.drag(thumb);
        expect(page.parts.timeNow.textContent, `the time shown with the thumb at ${String(thumb)}`).toBe(words);
      }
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

  test('a scene that ends with the thumb held is shown as stopped: Play says Play', () => {
    const page = midway(true);
    page.point('pointerdown');
    page.drag(500);
    expect(page.parts.play.textContent).toBe('Pause');
    page.pass(LENGTH);
    expect(page.at().playing).toBe(false);
    expect(page.parts.timeline.value, 'still held').toBe('500');
    expect(page.parts.play.textContent).toBe('Play');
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

  test('a message already in the region is cleared in its time, whatever the timeline does after it', () => {
    const page = midway();
    page.press('Home');
    page.pass(500);
    page.press('ArrowRight', page.parts.timeline);
    expect(page.parts.spoken.textContent).toBe('Skipped to start');
    page.pass(1580);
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

  // CORE-10.9: the first move's words are due 400 ms after its press, the second press comes at 320.
  test('an arrow takes back the words of the move before it, once those have rested and are not yet said', () => {
    const page = midway();
    page.press('ArrowRight');
    page.pass(320);
    page.press('ArrowRight');
    page.pass(1000);
    expect(page.heard()).toEqual(['Moved to 0:08 of 0:12']);
  });

  test('an arrow takes back a skip not yet said, but not that the skip stopped the playing', () => {
    const page = midway(true);
    page.press('Home');
    page.pass(40);
    page.press('ArrowRight');
    page.pass(1000);
    expect(page.heard()).toEqual(['Animation paused', 'Moved to 0:01 of 0:12']);
  });

  // CORE-10.8.
  test('a key on the timeline that moves nothing takes back no place not yet said, which is still true', () => {
    for (const [key, words] of [['Home', 'Skipped to start'], ['End', 'Skipped to end']] as const) {
      const page = midway();
      page.press(key);
      for (const again of key === 'Home' ? ['ArrowLeft', 'PageDown', 'Home'] : ['ArrowRight', 'PageUp', 'End']) {
        page.press(again, page.parts.timeline);
      }
      page.pass(1000);
      expect(page.heard()).toEqual([words]);
    }
    const page = midway();
    page.player.transport.seek(500);
    page.press('ArrowLeft');
    page.press('ArrowLeft', page.parts.timeline);
    page.pass(1000);
    expect(page.heard()).toEqual(['Moved to 0:00 of 0:12']);
  });

  test('whatever is said next, or a move of the timeline, takes back a move not yet said', () => {
    const next: Readonly<Record<string, (page: ReturnType<typeof setUp>) => void>> = {
      'Playing animation': (page) => { page.press(' '); },
      'Skipped to start': (page) => { page.press('Home'); },
      'a key on the timeline': (page) => { page.press('ArrowLeft', page.parts.timeline); },
      'a drag': (page) => { page.drag(10); },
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

  test('a speed chosen takes back nothing not yet said: it makes none of it untrue', () => {
    const said: Readonly<Record<string, (page: ReturnType<typeof setUp>) => void>> = {
      'Moved to 0:07 of 0:12': (page) => { page.press('ArrowRight'); },
      'Playing animation': (page) => { page.press(' '); },
      'Skipped to start': (page) => { page.press('Home'); },
    };
    for (const [words, act] of Object.entries(said)) {
      for (const afterMs of [0, 80, 280, 320]) {
        const page = midway();
        act(page);
        page.pass(afterMs);
        page.choose(2);
        page.pass(1000);
        expect(page.heard(), `${words}, a speed ${String(afterMs)} ms after`).toEqual([words]);
      }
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

  test('a skip taken back still leaves it said that the playing stopped, and how', () => {
    const paused = setUp();
    paused.bind();
    paused.press(' ');
    paused.pass(1000);
    paused.press('Home');
    paused.pass(80);
    paused.drag(300);
    paused.pass(1000);
    expect(paused.at().playing).toBe(false);
    expect(paused.heard()).toEqual(['Playing animation', 'Animation paused']);

    const moved = setUp();
    moved.bind();
    moved.press(' ');
    moved.pass(1000);
    moved.press('ArrowRight');
    moved.pass(1000);
    moved.press('Home');
    moved.drag(300);
    moved.pass(1000);
    expect(moved.heard()).toEqual(['Playing animation', 'Moved to 0:01 of 0:12', 'Animation paused']);

    const ended = midway(true);
    ended.player.transport.seek(LENGTH - 50);
    ended.pass(100);
    expect(ended.at().playing).toBe(false);
    ended.press('Home');
    ended.drag(300);
    ended.pass(1000);
    expect(ended.heard(), 'it ended by itself, so it is not said to have been paused').toEqual(['Animation complete']);
  });
});

/** What happened on a page: when, what may be said for it (one of these, once), and whether it moved the scene. */
interface Happening {
  readonly atMs: number;
  readonly may: readonly string[];
  readonly moved: boolean;
}

type Bound = ReturnType<typeof setUp>;

/** How long after it happened something is said: a move by the arrows waits for them to rest first. */
const saidAfterMs = (words: string) => (words.startsWith('Moved') ? 400 : 100);

/** Every way to work the page, each giving what may be said for it, by the state of the page before it. */
const ACTS: readonly ((page: Bound) => Omit<Happening, 'atMs'>)[] = [
  ...(['page', 'play'] as const).map((on) => (page: Bound) => {
    const { playing } = page.at();
    page.press(' ', on === 'page' ? null : page.parts.play);
    return { may: [playing ? 'Animation paused' : 'Playing animation'], moved: false };
  }),
  ...([
    ['Skipped to start', 'Home', 'page'], ['Skipped to end', 'End', 'page'], ['Skipped to start', ' ', 'skipToStart'],
  ] as const).map(([words, key, on]) => (page: Bound) => {
    const { playing } = page.at();
    page.press(key, on === 'page' ? null : page.parts[on]);
    return { may: playing ? [words, 'Animation paused'] : [words], moved: true };
  }),
  ...['ArrowLeft', 'ArrowRight'].map((key) => (page: Bound) => {
    const from = page.at().atMs;
    page.press(key);
    const { atMs } = page.at();
    const moved = atMs !== from;
    return { may: moved ? [`Moved to 0:${String(Math.floor(atMs / 1000)).padStart(2, '0')} of 0:12`] : [], moved };
  }),
  // The timeline may be moved to where it is already, which moves nothing.
  ...[
    ...['Home', 'End', 'ArrowLeft', 'PageUp'].map((key) => (page: Bound) => { page.press(key, page.parts.timeline); }),
    ...[300, 990].map((value) => (page: Bound) => { page.drag(value); }),
  ].map((move) => (page: Bound) => {
    const from = page.at().atMs;
    move(page);
    return { may: [], moved: page.at().atMs !== from };
  }),
  (page: Bound) => {
    page.choose(2);
    return { may: [], moved: false };
  },
];

describe('however fast one control follows another', () => {
  test.each([
    ['0 to 80 ms', [0, 20, 40, 60, 80]], ['0 ms to 2.2 s', [0, 60, 100, 160, 300, 420, 1000, 2200]],
  ])('%s apart, the last words are true, and nothing is said twice, for nothing, or left unsaid', (_name, gaps) => {
    const heardInAll = new Set<string>();
    for (let seed = 1; seed <= 1000; seed += 1) {
      const next = numbersFrom(seed);
      const oneOf = <T,>(list: readonly T[]): T | undefined => list[Math.floor(next() * list.length)];
      const page = setUp();
      const happened: Happening[] = [];
      page.player.whenComplete(() => {
        happened.push({ atMs: page.now(), may: ['Animation complete'], moved: false });
      });
      page.bind();
      for (let left = 2 + Math.floor(next() * 7); left > 0; left -= 1) {
        const act = oneOf(ACTS);
        if (act !== undefined) happened.push({ atMs: page.now(), ...act(page) });
        page.pass(oneOf(gaps) ?? 0);
      }
      // Until the region has been quiet for half a second: a scene still playing may end, and say so.
      const quietMs = () => (page.parts.spoken.textContent === '' ? page.now() - (happened.at(-1)?.atMs ?? 0) : 0);
      for (let turns = 0; turns < 60 && quietMs() < 500; turns += 1) page.pass(500);

      const { changes } = page.parts.spoken;
      const where = `run ${String(seed)}: ${JSON.stringify(happened)} heard ${JSON.stringify(changes)}`;
      const lastOfPlaying = changes.map(({ words }) => words).filter((words) => !words.startsWith('Moved')).at(-1);
      expect(quietMs(), `the region is cleared in the end, ${where}`).toBeGreaterThanOrEqual(500);
      expect(lastOfPlaying === 'Playing animation', where).toBe(page.at().playing);
      happened.forEach(({ atMs, may: [words] }, i) => {
        if (words === undefined) return;
        const byMs = atMs + saidAfterMs(words);
        // Only something newer to say, or a move of the timeline, may take it back; a speed chosen is neither.
        const newer = happened.slice(i + 1).find(({ may, moved }) => moved || may.length > 0);
        if (newer !== undefined && newer.atMs < byMs) return;
        const said = changes.some((change) => change.atMs === byMs && change.words === words);
        expect(said, `“${words}” of ${String(atMs)} ms is said, ${where}`).toBe(true);
      });
      let answered = -1;
      for (const { atMs, words } of changes) {
        heardInAll.add(words.replace(/0:.*/, ''));
        const before = happened.filter((each) => each.atMs < atMs);
        answered = before.findIndex(({ may }, i) => i > answered && may.includes(words));
        expect(answered, `“${words}” answers something not yet answered, ${where}`).toBeGreaterThanOrEqual(0);
        if (/^(Moved|Skipped)/.test(words)) {
          const since = before.slice(before.map(({ may }) => may.includes(words)).lastIndexOf(true) + 1);
          const onTimeline = since.filter(({ moved, may }) => moved && may.length === 0);
          expect(onTimeline, `“${words}” is said of a place the timeline has left, ${where}`).toEqual([]);
        }
      }
    }
    expect([...heardInAll].sort()).toEqual([
      'Animation complete', 'Animation paused', 'Moved to ', 'Playing animation', 'Skipped to end', 'Skipped to start',
    ]);
  });
});
