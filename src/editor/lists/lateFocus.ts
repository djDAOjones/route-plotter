// CORE-07 stage 6: the lists' focus moves that come a frame after a press ("Add route" and "Add point", whose button
// gives way to the list). The frame gave focus to the new row whatever had focus by then, so a Tab, or a journey's own
// focus, made between the press and the frame was undone: the journey `route-panel-route-change` met it about once in
// many runs, focus pulled from the Width slider to Route 1's row. The move is now made only if focus has not moved
// since the press: Lists.tsx's own rule, that focus the user moved away "is never pulled back". A rename's "New line"
// (Rename.tsx) gives focus back to its field by the same rule.

/** What the late move reads of a page (a `Document`'s own members), so it can be proved on stand-ins. */
export interface FocusPage<N> {
  readonly activeElement: N | null;
  readonly body: N | null;
}

/**
 * Calls `focus` in the next frame (`later`), unless focus has moved since this call: it is made while focus is where
 * it was at the press (on the button, or wherever a screen reader left it as it pressed), or on the page's body, or
 * nowhere, where the button going left it.
 */
export function focusLater<N>(
  page: FocusPage<N>,
  focus: () => void,
  later: (frame: () => void) => void = (frame) => {
    requestAnimationFrame(frame);
  },
): void {
  const pressed = page.activeElement;
  later(() => {
    const now = page.activeElement;
    if (now === pressed || now === null || now === page.body) focus();
  });
}
