// CORE-07 stage 2, Codex round 1's blocker 2: the text typed in the focused number field and not yet entered, entered
// by Save project's chord, which runs inside the field and moves no focus, so the file saved meets the value the
// person sees. A number field enters its text on Enter or on leaving it (SettingField.tsx); a chord does neither, so
// without this slot Save wrote the value from before the typing and said "Project saved". Open project's chord never
// enters it: the owner's answer to FINDING-269, "Drop it on open (Recommended)", gives the typed text up when another
// project is opened under the field.
//
// Its claim:
// 1. One slot, since a document has one focused element: the field holds it while it has focus (`holdDraft`, from its
//    focus) and lets it go as focus leaves (the call `holdDraft` gives back). A later hold replaces an earlier one; an
//    earlier field's let-go never clears a later field's hold.
// 2. `enterDraft` calls the holder's own entry once, as Enter would: the text becomes the value held, or stays with
//    its refusal shown and said, as at Enter. With no holder it does nothing. Focus is not touched. It gives back
//    whether the command may go on: false only when the holder refused its text (Codex round 2's limit on
//    SettingField.tsx), so Save never writes the value from before a text the field still shows as refused.
// 3. A throw from the holder's entry is dropped: the command that asked goes on with the store as it stands (true).
// No DOM and no React: the field's view holds it (SettingField.tsx), the dispatch calls it (dispatch.ts), and Node
// proves both through the real field, store, saver and opener (src/editor/shell/saveDraft.test.ts).

/** The focused field's entry of its typed text, or null while no number field has focus. */
let holder: (() => boolean) | null = null;

/**
 * Holds the slot for the field just focused: `enter` enters its typed text, as Enter does, and gives back false when
 * the field refused it. Gives back the call that lets it go, which does nothing once another field holds it (point 1).
 */
export function holdDraft(enter: () => boolean): () => void {
  holder = enter;
  return () => {
    if (holder === enter) holder = null;
  };
}

/**
 * Enters the focused field's typed text, if a field holds the slot; false when the field refused it, so the command
 * that asked must not go on. Never throws, never moves focus (points 2, 3).
 */
export function enterDraft(): boolean {
  try {
    return holder?.() ?? true;
  } catch {
    // The command that asked goes on with the store as it stands (point 3).
    return true;
  }
}
