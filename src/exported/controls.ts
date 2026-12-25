// CORE-10 stage 2: how the exported page answers its buttons, its timeline, its speeds and its keys, and what it says.
// The page is handed in: its parts, its clock and its key presses. So all of it is tested without a page, and
// player.ts only finds those things and hands them over.
// Its claim:
// 1. One function for each command, whichever way it was asked for: a button and its key cannot differ.
// 2. The timeline follows the playing whether or not it has focus, as the editor's does (v3's stood still while it had
//    focus). Only a pointer holding the thumb keeps the frames from moving it. Its value in words, which a screen
//    reader may read at each change, changes at most once a second by the clock while the scene plays, however fast;
//    it is brought up to date at once by whatever the person does, and when the playing stops.
// 3. A key moves on from the moment playing now, never from the thumb.
// 4. The speed chosen is the speed played at. The transport goes back to normal at each stop (DEF-15), so it is set
//    again after each start, read from the page's list, which cannot then show another.
// 5. Something is said only for what happened, once, and the newest wins. The timeline and the speeds say their own
//    values, so nothing more is said for them. A move by the page's arrows is said once they rest; anything said, or
//    another move, before it is said takes it back. A speed chosen does not, nor does a key on the timeline that moves
//    nothing: the move is still true. A skip not yet said is taken back by a move of either kind; if the playing had
//    stopped too, that is said in its place, so the last words heard never have a stopped scene playing.
// 6. A key that the focused control uses itself is left to it, as is one pressed with a modifier or already taken.
//    Held down, only the arrows and the Page keys repeat; a held Enter would play and pause at the keyboard's rate.
// 7. The controls are shown last, once every one of them answers.
import type { Player } from './frame';
import { formatTime, movedTo, PLAY_BUTTON, position, SPOKEN } from './words';

/** The timeline's range is 0 to this: thousandths of the scene, as the editor's. */
export const TIMELINE_MAX = 1000;
/** The value in words changes no more often than this while the scene plays. */
const VALUE_REST_MS = 1000;
/** The region is empty this long before each message, so that one said twice running is a change and is heard twice. */
const EMPTY_MS = 100;
/** How long a message stays in the region. */
const SAID_MS = 2000;
/** The page's arrows have rested once this long has passed since the last (v3's). */
const MOVED_REST_MS = 300;

/** Milliseconds each key moves by, with the page and with the timeline focused. */
const PAGE_STEPS: ReadonlyMap<string, number> = new Map([['ArrowLeft', -1000], ['ArrowRight', 1000]]);
const TIMELINE_STEPS: ReadonlyMap<string, number> = new Map([
  ['ArrowLeft', -5000], ['ArrowDown', -5000], ['ArrowRight', 5000], ['ArrowUp', 5000],
  ['PageDown', -10_000], ['PageUp', 10_000],
]);

type Text = Pick<HTMLElement, 'textContent'>;
type Listens = Pick<HTMLElement, 'addEventListener'> & EventTarget;

/** The page's parts the controls answer to and write in, by their names in parts.ts. */
export interface ControlParts {
  readonly controls: Pick<HTMLElement, 'hidden'>;
  readonly play: Listens & Text;
  readonly skipToStart: Listens;
  readonly timeline: Listens & Pick<HTMLInputElement, 'value' | 'setAttribute'>;
  readonly timeNow: Text;
  readonly timeInAll: Text;
  readonly speed: Listens & Pick<HTMLSelectElement, 'value'>;
  readonly spoken: Text;
}

/** A key press, by what is read of it. */
export type Press = Pick<KeyboardEvent,
  'key' | 'target' | 'repeat' | 'defaultPrevented' | 'isComposing' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
  | 'preventDefault'>;

/** The page's time: a clock that only goes forwards, and a wait that gives back the call that ends it early. */
export interface PageClock {
  readonly now: () => number;
  readonly after: (ms: number, run: () => void) => () => void;
}

/** What the controls are bound from. */
interface Controlled {
  readonly player: Pick<Player, 'transport' | 'playback' | 'whenComplete'>;
  readonly parts: ControlParts;
  readonly clock: PageClock;
  /** Hands every key press on the page to `listener`. */
  readonly keys: (listener: (press: Press) => void) => void;
}

const write = (part: Text, words: string) => {
  if (part.textContent !== words) part.textContent = words;
};

/** The page's one writer of its live region (the claim's point 5). */
function createVoice(region: Text, after: PageClock['after']) {
  const none = () => undefined;
  /** Ends the wait before the next change to the region, and the wait for the arrows to rest. */
  let endTurn: () => void = none;
  let endRest: () => void = none;
  /** Whether what waits to be written says where the page is, which a move since would make untrue. */
  let placeWaits = false;
  /** Whether it plays, or how it stopped, in the words for that; null once those words, or any later, are written. */
  let news: string | null = null;

  const dropMove = () => {
    endRest();
    endRest = none;
  };
  const put = (words: string) => {
    dropMove();
    endTurn();
    region.textContent = '';
    endTurn = after(EMPTY_MS, () => {
      placeWaits = false;
      news = null;
      region.textContent = words;
      endTurn = after(SAID_MS, () => { region.textContent = ''; });
    });
  };
  /** Says that it plays, or how it stopped. */
  const say = (words: string) => {
    placeWaits = false;
    news = words;
    put(words);
  };
  const sayPlace = (words: string) => {
    placeWaits = true;
    put(words);
  };
  /** The place not yet said is no longer true: takes it back, but not that playing stopped. */
  const dropPlace = () => {
    dropMove();
    if (!placeWaits) return;
    placeWaits = false;
    endTurn();
    if (news !== null) say(news);
  };
  return {
    say,
    dropPlace,
    /** Says where a skip went; `stopped` when it also paused a playing scene, which those words tell as well. */
    saySkipped: (words: string, stopped: boolean) => {
      if (stopped) news = SPOKEN.paused;
      sayPlace(words);
    },
    /** Says where the arrows moved to, once they rest. */
    sayMoved: (words: string) => {
      dropPlace();
      endRest = after(MOVED_REST_MS, () => { sayPlace(words); });
    },
  };
}

/** Which keys the focused control keeps: all of them, only those that press it, or none. */
function keptBy(target: EventTarget | null): 'all' | 'press' | 'none' {
  const name = target !== null && 'tagName' in target ? target.tagName : null;
  if (name === 'SELECT' || name === 'INPUT' || name === 'TEXTAREA') return 'all';
  return name === 'BUTTON' || name === 'A' || name === 'SUMMARY' ? 'press' : 'none';
}

/** Makes the page's controls work its player, then shows them; call it once the player is ready to play. */
export function bindControls({ player, parts, clock, keys }: Controlled): void {
  const { transport, playback } = player;
  const { play, timeline, speed } = parts;
  /** The page's scene never changes, so neither does its length. */
  const lengthMs = transport.length();
  const voice = createVoice(parts.spoken, clock.after);
  /** The pointer holding the timeline's thumb, or null. */
  let holder: number | null = null;
  let value = { words: '', atMs: -Infinity };

  /** Shows the moment held; `asked` when the person did something, which moves a held thumb and is never put off. */
  const show = (asked: boolean) => {
    const { playing, atMs } = playback.playback();
    write(play, playing ? PLAY_BUTTON.pause : PLAY_BUTTON.play);
    write(parts.timeNow, formatTime(atMs));
    if (holder !== null && !asked) return;
    const thumb = String(lengthMs > 0 ? Math.round((atMs / lengthMs) * TIMELINE_MAX) : 0);
    if (timeline.value !== thumb) timeline.value = thumb;
    const words = position(atMs, lengthMs);
    const nowMs = clock.now();
    if (words === value.words || (playing && !asked && nowMs - value.atMs < VALUE_REST_MS)) return;
    value = { words, atMs: nowMs };
    timeline.setAttribute('aria-valuetext', words);
  };

  const setSpeed = () => { transport.setSpeed(Number(speed.value)); };
  const playPause = () => {
    if (playback.playback().playing) {
      transport.pause();
      voice.say(SPOKEN.paused);
    } else {
      transport.play();
      setSpeed();
      voice.say(SPOKEN.playing);
    }
    show(true);
  };
  const skip = (toMs: number, words: string) => {
    const { playing } = playback.playback();
    transport.pause();
    transport.seek(toMs);
    voice.saySkipped(words, playing);
    show(true);
  };
  const skipToStart = () => { skip(0, SPOKEN.skippedToStart); };
  const skipToEnd = () => { skip(lengthMs, SPOKEN.skippedToEnd); };
  /** The focused timeline says its own value, so a move takes back a place not yet said; with none, it is still true. */
  const moveTimeline = (toMs: number) => {
    const from = playback.playback().atMs;
    transport.seek(toMs);
    if (playback.playback().atMs !== from) voice.dropPlace();
    show(true);
  };
  const movePage = (byMs: number) => {
    const from = playback.playback().atMs;
    transport.seek(from + byMs);
    show(true);
    const { atMs } = playback.playback();
    // At an end the arrow moves nothing, so nothing is said to have moved.
    if (atMs !== from) voice.sayMoved(movedTo(atMs, lengthMs));
  };

  const onPage: ReadonlyMap<string, () => void> = new Map([
    [' ', playPause], ['Home', skipToStart], ['End', skipToEnd],
  ]);
  const onTimeline: ReadonlyMap<string, () => void> = new Map([
    [' ', playPause], ['Home', () => { moveTimeline(0); }], ['End', () => { moveTimeline(lengthMs); }],
  ]);

  const press = (event: Press) => {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const { key, target } = event;
    const focused = target === timeline;
    const kept = focused ? 'none' : keptBy(target);
    if (kept === 'all') return;
    if (kept === 'press' && (key === ' ' || key === 'Enter')) {
      if (key === 'Enter' && event.repeat) event.preventDefault();
      return;
    }
    const byMs = (focused ? TIMELINE_STEPS : PAGE_STEPS).get(key);
    const command = (focused ? onTimeline : onPage).get(key);
    if (byMs === undefined && command === undefined) return;
    event.preventDefault();
    if (byMs === undefined) {
      if (!event.repeat) command?.();
    } else if (focused) {
      moveTimeline(playback.playback().atMs + byMs);
    } else {
      movePage(byMs);
    }
  };

  const letGo = () => {
    if (holder === null) return;
    holder = null;
    show(true);
  };
  timeline.addEventListener('pointerdown', (event) => {
    if (event.button === 0) holder ??= event.pointerId;
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    timeline.addEventListener(type, (event) => {
      if (event.pointerId === holder) letGo();
    });
  }
  // A release the timeline is never told of (a menu the press opened, the page left) must not hold the thumb for good.
  for (const type of ['change', 'blur', 'contextmenu'] as const) timeline.addEventListener(type, letGo);
  timeline.addEventListener('input', () => { moveTimeline((Number(timeline.value) / TIMELINE_MAX) * lengthMs); });

  play.addEventListener('click', playPause);
  parts.skipToStart.addEventListener('click', skipToStart);
  speed.addEventListener('change', setSpeed);
  keys(press);
  playback.subscribe(() => { show(false); });
  player.whenComplete(() => { voice.say(SPOKEN.complete); });

  write(parts.timeInAll, formatTime(lengthMs));
  show(true);
  parts.controls.hidden = false;
}
