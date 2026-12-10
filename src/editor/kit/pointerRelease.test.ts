// CORE-12 stage 3, Codex's round 1: one pointer owns a press on a kit control. Another pointer's release or
// cancellation neither ends the press nor gives it up; the pressing pointer's first end ends it, once.
import { describe, expect, it } from 'vitest';
import { watchRelease } from './pointerRelease';

/** A pointer event as the window hears it: its type and its pointer's id. */
const end = (type: 'pointerup' | 'pointercancel', pointerId: number) => Object.assign(new Event(type), { pointerId });

const watched = (pointerId: number) => {
  const view = new EventTarget(), log: string[] = [];
  const off = watchRelease(view, pointerId, () => log.push('up'), () => log.push('cancel'));
  return { view, log, off };
};

describe('a press’s end, heard on the window', () => {
  it('ends at the pressing pointer’s release', () => {
    const { view, log } = watched(1);
    view.dispatchEvent(end('pointerup', 1));
    expect(log).toEqual(['up']);
  });

  it('is given up at the pressing pointer’s cancellation', () => {
    const { view, log } = watched(1);
    view.dispatchEvent(end('pointercancel', 1));
    expect(log).toEqual(['cancel']);
  });

  it('lets another pointer’s cancellation and release by, and still ends at its own', () => {
    const { view, log } = watched(1);
    view.dispatchEvent(end('pointercancel', 2));
    view.dispatchEvent(end('pointerup', 2));
    expect(log).toEqual([]);
    view.dispatchEvent(end('pointerup', 1));
    expect(log).toEqual(['up']);
  });

  it('ends once: after its end, and after the stop it hands back, nothing more is heard', () => {
    const first = watched(1);
    first.view.dispatchEvent(end('pointerup', 1));
    first.view.dispatchEvent(end('pointercancel', 1));
    expect(first.log).toEqual(['up']);
    const second = watched(1);
    second.off();
    second.view.dispatchEvent(end('pointerup', 1));
    expect(second.log).toEqual([]);
  });
});
