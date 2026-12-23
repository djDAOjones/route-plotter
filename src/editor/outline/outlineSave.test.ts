// CORE-07 stage 4: Save project's chord with focus on a row of the outline. A keydown is walked as the page walks it:
// first the row's own keys (`outlineKeyAct`), which stop what they take, then, only if it was left alone, the real
// dispatch, as from a menu item, which is what the listener on `document` calls a tree's row (shell/keydown.ts). The
// refused text is held by the kit's real slot (kit/draft.ts). The page's own walk is the accessibility run's.
import { afterEach, describe, expect, it } from 'vitest';
import { newRoute, newScene } from '../../core/model/scene';
import { enterDraft, holdRefused } from '../kit/draft';
import { dispatchKey } from '../shell/dispatch';
import type { KeyPress } from '../shell/keys';
import { NOTHING_SELECTED } from '../store/selection';
import { createStore } from '../store/store';
import { outlineRows, SCENE_KEY } from './outlineRows';
import { outlineKeyAct } from './outlineView';

let made = 0;
const nextId = () => `n${String((made += 1))}`;
const PROJECT = { scene: { ...newScene(nextId), routes: [newRoute(nextId)] }, images: [] };
const ROWS = outlineRows(PROJECT, NOTHING_SELECTED, new Set([SCENE_KEY]));

/** Presses `key` on the row at `at`; gives what ran, in order, and whether the browser's default was cancelled. */
function pressOnRow(at: number, mac: boolean, key: string, held: Partial<KeyPress> = {}) {
  const ran: string[] = [];
  const log = (what: string) => () => {
    ran.push(what);
  };
  const press: KeyPress = {
    key,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    defaultPrevented: false,
    repeat: false,
    isComposing: false,
    ...held,
  };
  const { altKey: alt, shiftKey: shift, repeat } = press;
  const act = outlineKeyAct({ key, alt, shift, command: press.ctrlKey || press.metaKey, repeat }, ROWS, at);
  if (act !== null) return { ran: [`row: ${act.act}`], cancelled: true };
  const cancelled = dispatchKey({
    press,
    mac,
    place: { typing: false, dialogOpen: false, focus: 'menuitem' },
    singleKeys: true,
    store: createStore({ project: PROJECT, nextId }),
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

let letGo: () => void = () => undefined;
afterEach(() => {
  letGo();
});

describe('CORE-07 stage 4: Save project’s chord on a row of the outline', () => {
  it('saves once from the scene’s row and from a route’s, and the browser’s default is cancelled', () => {
    expect(ROWS.map((row) => row.kind)).toEqual(['scene', 'route']);
    for (const mac of [true, false]) {
      for (const at of [0, 1]) {
        expect(pressOnRow(at, mac, 's', command(mac))).toEqual({ ran: ['saved'], cancelled: true });
      }
    }
  });

  it('a refused text left in a field elsewhere: nothing is saved, the stop is said once, focus goes to the field', () => {
    for (const mac of [true, false]) {
      let focused = 0;
      letGo = holdRefused({ enter: () => false, input: () => ({ focus: () => void (focused += 1), matches: () => false }) });
      expect(pressOnRow(1, mac, 's', command(mac))).toEqual({ ran: ['save stopped'], cancelled: true });
      expect(focused).toBe(1);
      letGo();
      // The text put right: the same chord on the same row saves.
      expect(pressOnRow(1, mac, 's', command(mac))).toEqual({ ran: ['saved'], cancelled: true });
    }
  });

  it('Space on a row is the row’s, and never plays', () => {
    for (const at of [0, 1]) expect(pressOnRow(at, true, ' ')).toEqual({ ran: ['row: enter'], cancelled: true });
  });
});
