// CORE-12 stage 4, sub-chat 288 (Codex round 4, WCAG 4.1.3; CORE-12.A57): a control's refusal reaches the live region
// however busy the announcement queue is. Codex's sequence, on the real store, the real refusal helpers and the real
// queue, its step words said as the page's session says them (session.ts, `stepWords`): while an Undo announcement
// shows, Width is held, a colour (or a dash, the lead's switch, a number field) is refused, Width is let go, and Undo,
// Redo and Undo follow at once. Three routine messages then wait behind the refusal, one more than the queue's cap;
// before this fix the refusal was the oldest routine message and gave way, so it was never heard, and the helper,
// remembering its words as shown, stayed silent on a retry. The refusal is essential now, so it never gives way.
import { describe, expect, it } from 'vitest';
import { newScene, type IdSource } from '../../core/model/scene';
import { createAnnouncementQueue } from '../kit/announce';
import {
  createChoice,
  createColour,
  createToggle,
  fieldRefusal,
  pickChoice,
  pickColour,
  pressSwitch,
} from '../kit/choices';
import { createNumberField, editOfOne } from '../kit/controls';
import { OKABE_ITO } from '../kit/swatches';
import { stepWords } from '../canvas/words';
import { createStore } from '../store/store';
import { routeFittedOf, type RouteFitted } from './routeSections';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** The page as the queue sees it: every text written to the live region, in turn, and the timer run by hand. */
function page() {
  const heard: string[] = [];
  const region = {
    setAttribute: () => undefined,
    get textContent() {
      return heard.at(-1) ?? '';
    },
    set textContent(text: string | null) {
      if (text) heard.push(text);
    },
  };
  const timers: (() => void)[] = [];
  const queue = createAnnouncementQueue(region, (callback) => timers.push(callback));
  const flush = () => {
    for (let guard = 0; timers.length > 0 && guard < 100; guard += 1) timers.shift()?.();
  };
  const ids = counter('route');
  const store = createStore({
    project: { scene: newScene(ids), images: [] },
    nextId: counter('new'),
    stepped: (step) => {
      const words = stepWords(step);
      if (words !== null) queue.announce(words);
    },
  });
  const route = store.getState().project.scene.routes[0];
  if (route === undefined) throw new Error('no route');
  return { heard, flush, store, fitted: routeFittedOf(store, route.id), announce: queue.announce };
}

/** The line's dashes, as its section offers them (a feature is reached only through the catalogues). */
const DASHES = ['solid', 'dashed', 'dotted'] as const;

type Page = ReturnType<typeof page>;
/** A control on the page: each try, while Width is held, gives the refusal's words, given the words showing. */
type Control = (fitted: RouteFitted, announce: Page['announce']) => (shown: string | null) => string | null;

const CONTROLS: readonly (readonly [string, Control])[] = [
  ['a colour pick', (fitted, announce) => {
    const colour = createColour(fitted.line.colour, OKABE_ITO);
    return (shown) => {
      const now = fitted.line.colour.read()?.toLowerCase();
      const other = OKABE_ITO.find((swatch) => swatch.hex.toLowerCase() !== now);
      if (other === undefined) throw new Error('no other swatch');
      return pickColour(colour, other.hex, shown, announce);
    };
  }],
  ['a choice pick', (fitted, announce) => {
    const choice = createChoice(fitted.line.dash, DASHES);
    return (shown) => {
      const other = DASHES.find((each) => each !== fitted.line.dash.read());
      if (other === undefined) throw new Error('no other dash');
      return pickChoice(choice, other, shown, announce);
    };
  }],
  ['a switch press', (fitted, announce) => {
    const toggle = createToggle(fitted.lead.visible);
    return (shown) => pressSwitch(toggle, fitted.lead.visible.read() !== true, shown, announce);
  }],
  // The number field keeps the words it shows itself, so `shown` is its own; SettingField hands it `fieldRefusal`.
  ['a number field commit', (fitted, announce) => {
    const field = createNumberField(fitted.lead.speed, undefined, fieldRefusal(announce));
    // Typing clears its refusal, so a retry commits the same text again, as Enter pressed twice does.
    return (shown) => {
      if (shown === null) field.type(String((fitted.lead.speed.read() ?? 1) + 1));
      field.commit();
      return field.shown().problem;
    };
  }],
];

describe('a refusal said while the queue is busy (Codex round 4’s sequence)', () => {
  it.each(CONTROLS)('%s refused under a held Width reaches the live region, in turn, and once', (_name, control) => {
    const { heard, flush, store, fitted, announce } = page();
    const attempt = control(fitted, announce);
    // Two Width steps, then Undo: "Undo" shows, and there is one step to undo and one to redo.
    expect(editOfOne(fitted.line.thickness, 5).ok).toBe(true);
    expect(editOfOne(fitted.line.thickness, 7).ok).toBe(true);
    flush();
    heard.length = 0;
    expect(store.undo().ok).toBe(true);
    expect(heard).toEqual(['Undo']);

    // Width held, unchanged; the attempt is refused and its words are said.
    const held = fitted.line.thickness.begin();
    if (!held.ok) throw new Error('Width could not be held');
    const why = attempt(null);
    expect(why).not.toBeNull();
    // Let go with nothing changed (no step, so nothing said), then Undo, Redo, Undo at once.
    expect(held.edit.commit().ok).toBe(true);
    expect(store.undo().ok).toBe(true);
    expect(store.redo().ok).toBe(true);
    expect(store.undo().ok).toBe(true);
    flush();
    expect(heard).toEqual(['Undo', why, 'Undo', 'Redo', 'Undo']);

    // A40's once-only rule still holds for words that were delivered: refused again while they show, nothing more.
    const again = fitted.line.thickness.begin();
    if (!again.ok) throw new Error('Width could not be held again');
    expect(attempt(why)).toBe(why);
    again.edit.cancel();
    flush();
    expect(heard.filter((text) => text === why)).toHaveLength(1);
  });
});
