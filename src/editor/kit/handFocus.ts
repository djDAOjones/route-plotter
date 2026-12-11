// CORE-12, stage 4: the hand-over of focus as a control goes, moved here from the Line section so the Lead section
// hands focus back the same way without reaching another feature (the boundaries' rule 4). As a control shown only
// while another allows it goes (Trail length as the line stops being a trail; the lead's head controls as the lead is
// hidden), focus held in it is handed to the control that took it away, and never falls to the page's body.
// PROBE-279 (the walk, finding W-1): the hand-over waits until the control has gone, and acts only if focus then fell
// to the page's body. An effect's cleanup is also run where nothing goes: React's StrictMode runs a new control's
// cleanup once at its mount, and the route panel's change of route goes through the cleanups as the old route's
// controls go, then puts focus on the same control in the new route itself (RoutePanel.tsx). Moving focus in the
// cleanup itself took focus from the route panel's choice to "Show lead" on the page, and so it waits and looks.

/**
 * What the hand-over reads of an element on a page (an `HTMLElement`'s own members), so it can be proved on
 * stand-ins.
 */
export interface Around<N> {
  readonly ownerDocument: {
    readonly activeElement: N | null;
    readonly body: N | null;
    getElementById(id: string): { focus(): void } | null;
  };
  contains(node: N | null): boolean;
}

/**
 * As a control inside `around` goes, hands focus held there to the control with the id `to`, so it never falls to the
 * page's body. It looks once the control has gone (`later`: a microtask, after React's commit and its effects): only
 * focus left on the page's body (or nowhere) is moved, so focus another part of the page has placed is kept. Nothing
 * moves when focus is elsewhere as it goes, or when `around` was never drawn.
 */
export function handFocusOn<N>(
  around: Around<N> | null,
  to: string,
  later: (look: () => void) => void = queueMicrotask,
): void {
  if (around === null) return;
  const page = around.ownerDocument;
  if (!around.contains(page.activeElement)) return;
  later(() => {
    const now = page.activeElement;
    if (now === null || now === page.body) page.getElementById(to)?.focus();
  });
}
