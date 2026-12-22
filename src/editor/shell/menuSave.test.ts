// CORE-07, Codex round 2's limit on ContextMenu.tsx: Save project's chord, pressed in an open context menu, closes the
// menu, runs Save and is cancelled, so the browser's own Save Page never opens; every other key stays the menu's. A
// keydown is walked as the page walks it: first the menu's listener (`keptInMenu`, with what Preview.tsx hands it,
// `passesMenu`), then, only if it was not stopped there, the real dispatch, which cancels what it takes (keydown.ts).
// The page's own walk, focus included, is tests/a11y/project.mjs's.
import { describe, expect, it } from 'vitest';
import { newScene } from '../../core/model/scene';
import { keptInMenu } from '../kit/ContextMenu';
import { enterDraft, holdRefused } from '../kit/draft';
import { createStore } from '../store/store';
import { dispatchKey, type PressPlace } from './dispatch';
import { passesMenu, type KeyPress } from './keys';

const IN_MENU: PressPlace = { typing: false, dialogOpen: false, focus: 'menuitem' };

/** Presses `key` in an open menu on `mac`; gives what ran, in order, and whether the browser's default was cancelled. */
function pressInMenu(mac: boolean, key: string, held: Partial<KeyPress> = {}) {
  const ran: string[] = [];
  const log = (what: string) => () => {
    ran.push(what);
  };
  let stopped = false;
  const event = {
    key,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    defaultPrevented: false,
    repeat: false,
    isComposing: false,
    ...held,
    stopPropagation: () => {
      stopped = true;
    },
  };
  const kept = keptInMenu(event, (press) => passesMenu(press, mac), log('menu closed'));
  expect(kept).toBe(stopped);
  if (stopped) return { ran, cancelled: false };
  const cancelled = dispatchKey({
    press: event,
    mac,
    place: IN_MENU,
    singleKeys: true,
    store: createStore({ project: { scene: newScene(() => 's'), images: [] }, nextId: () => 'n' }),
    transport: {
      playPause: log('playPause'),
      reverse: log('reverse'),
      forward: log('forward'),
      skipToStart: log('skipToStart'),
      skipToEnd: log('skipToEnd'),
      stepBack: log('stepBack'),
      stepForward: log('stepForward'),
    },
    openHelp: log('help'),
    openProject: log('open'),
    saveProject: log('saved'),
    enterDraft,
    saveStopped: log('save stopped'),
    escape: () => false,
    edit: () => false,
    endNudge: () => undefined,
  });
  return { ran, cancelled };
}

/** The platform's command key held. */
const command = (mac: boolean): Partial<KeyPress> => (mac ? { metaKey: true } : { ctrlKey: true });

describe('CORE-07, Codex round 2: Save project’s chord in an open context menu', () => {
  it('closes the menu, then saves once, and the browser’s default is cancelled', () => {
    for (const mac of [true, false]) {
      expect(pressInMenu(mac, 's', command(mac))).toEqual({ ran: ['menu closed', 'saved'], cancelled: true });
    }
  });

  it('a refused text left in a field: the menu closes, nothing is saved, the stop is said, focus in the field', () => {
    for (const mac of [true, false]) {
      let focused = 0;
      const input = () => ({ focus: () => void (focused += 1), matches: () => false });
      const clear = holdRefused({ enter: () => false, input });
      const pressed = pressInMenu(mac, 's', command(mac));
      clear();
      expect(pressed).toEqual({ ran: ['menu closed', 'save stopped'], cancelled: true });
      expect(focused).toBe(1);
    }
  });

  it('every other key stays the menu’s: nothing of the editor’s runs and the menu’s own listener decides', () => {
    for (const mac of [true, false]) {
      for (const key of ['s', 'Delete', 'ArrowDown', ' ', 'Escape', 'j', '?']) {
        expect(pressInMenu(mac, key), key).toEqual({ ran: [], cancelled: false });
      }
      for (const key of ['z', 'd', 'a']) {
        expect(pressInMenu(mac, key, command(mac)), key).toEqual({ ran: [], cancelled: false });
      }
      // The other platform's command key is no chord here.
      expect(pressInMenu(mac, 's', command(!mac))).toEqual({ ran: [], cancelled: false });
    }
  });

  it('a menu handed no `passes` keeps every key, as before', () => {
    let stopped = 0;
    let closed = 0;
    const event = { stopPropagation: () => { stopped += 1; } };
    expect(keptInMenu(event, undefined, () => { closed += 1; })).toBe(true);
    expect([stopped, closed]).toEqual([1, 0]);
  });
});
