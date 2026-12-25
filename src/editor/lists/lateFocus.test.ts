// CORE-07 stage 6: the lists' late focus, proved on stand-ins for the page (no page, no jsdom). "Add route" and "Add
// point" give focus to the new row one frame after the press; the frame is forced here to fall before and after the
// user's own move, the order the journey `route-panel-route-change` met by chance (focus pulled from the Width slider
// to Route 1's row). The page's run proves it on a page, in `add-route-focus`.
import { describe, expect, it } from 'vitest';
import { focusLater, type FocusPage } from './lateFocus';

/** A stand-in for the page: what has focus, the frames put off, and what the late move focused. */
function page() {
  const button = { name: 'Add route' };
  const body = { name: 'the body' };
  const width = { name: 'the Width slider' };
  const state: { activeElement: { readonly name: string } | null; readonly body: typeof body } = {
    activeElement: button,
    body,
  };
  const frames: (() => void)[] = [];
  const focused: string[] = [];
  const at: FocusPage<{ readonly name: string }> = state;
  const later = () => {
    focusLater(at, () => focused.push('the new row'), (frame) => frames.push(frame));
  };
  const runFrames = () => {
    for (const frame of frames.splice(0)) frame();
  };
  return { state, button, body, width, focused, later, runFrames };
}

describe('the late focus after "Add route" and "Add point"', () => {
  it('goes to the new row while focus is still on the button pressed', () => {
    const { focused, later, runFrames } = page();
    later();
    expect(focused).toEqual([]);
    runFrames();
    expect(focused).toEqual(['the new row']);
  });

  it('goes to the new row when the button has gone and focus fell to the body, or to nothing', () => {
    for (const fell of ['body', 'nothing'] as const) {
      const { state, body, focused, later, runFrames } = page();
      later();
      state.activeElement = fell === 'body' ? body : null;
      runFrames();
      expect(focused, fell).toEqual(['the new row']);
    }
  });

  it('never pulls focus back once the user has moved it, before the frame', () => {
    const { state, width, focused, later, runFrames } = page();
    later();
    state.activeElement = width;
    runFrames();
    expect(focused).toEqual([]);
    expect(state.activeElement).toBe(width);
  });

  it('goes to the row for a press made with focus elsewhere, where focus has not moved since', () => {
    // A screen reader may press a button without moving focus to it.
    const { state, width, focused, later, runFrames } = page();
    state.activeElement = width;
    later();
    runFrames();
    expect(focused).toEqual(['the new row']);
  });
});
