// CORE-12, stage 4: the hand-over of focus as a control goes, proved on its own function with stand-ins for the page
// (no page, no jsdom), moved here with the function from the Line section's test; the page's run proves it on a page.
// PROBE-279 (finding W-1): the hand-over looks once the control has gone, and moves only focus that fell to the body.
import { describe, expect, it } from 'vitest';
import { handFocusOn, type Around } from './handFocus';

describe('as Trail length goes', () => {
  /**
   * A stand-in for the page: which element holds focus, the ids focused, in order, and the looks put off till
   * later.
   */
  function page(focusedInside: boolean) {
    const focused: string[] = [];
    const inside = { name: 'the trail slider' };
    const outside = { name: 'another control' };
    const body = { name: 'the body' };
    const document = {
      activeElement: (focusedInside ? inside : outside) as { readonly name: string } | null,
      body,
      getElementById: (id: string) => ({ focus: () => focused.push(id) }),
    };
    // A stand-in, not an element: only the members the hand-over reads.
    const around: Around<{ readonly name: string }> = { ownerDocument: document, contains: (node) => node === inside };
    const looks: (() => void)[] = [];
    const later = (look: () => void) => looks.push(look);
    return { around, focused, document, body, outside, looks, later };
  }

  it('hands focus it held to Appearance once the slider has gone and focus fell to the body', () => {
    const { around, focused, document, body, looks, later } = page(true);
    handFocusOn(around, 'line-appearance', later);
    expect(focused).toEqual([]);
    document.activeElement = body;
    looks.forEach((look) => look());
    expect(focused).toEqual(['line-appearance']);
  });

  it('hands focus over when it fell to nowhere', () => {
    const { around, focused, document, looks, later } = page(true);
    handFocusOn(around, 'line-appearance', later);
    document.activeElement = null;
    looks.forEach((look) => look());
    expect(focused).toEqual(['line-appearance']);
  });

  it(
    'keeps focus that was placed elsewhere before it looks (a change of route), ' +
      'or never left (a cleanup with nothing gone)',
    () => {
      const placed = page(true);
      handFocusOn(placed.around, 'lead-visible', placed.later);
      placed.document.activeElement = placed.outside;
      placed.looks.forEach((look) => look());
      expect(placed.focused).toEqual([]);
      const stayed = page(true);
      handFocusOn(stayed.around, 'lead-visible', stayed.later);
      stayed.looks.forEach((look) => look());
      expect(stayed.focused).toEqual([]);
    },
  );

  it('moves no focus held elsewhere, and nothing when it was never on a page', () => {
    const { around, focused, looks, later } = page(false);
    handFocusOn(around, 'line-appearance', later);
    handFocusOn(null, 'line-appearance', later);
    expect(looks).toEqual([]);
    expect(focused).toEqual([]);
  });
});
