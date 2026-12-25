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
//    its refusal shown and said, as at Enter. With no holder it enters nothing. Focus is not touched. It gives back
//    whether the command may go on: false when the holder refused its text (Codex round 2's limit on
//    SettingField.tsx), so Save never writes the value from before a text the field still shows as refused.
// 3. A throw from a field's entry is dropped: the command that asked goes on with the store as it stands (true).
// 4. A field that shows a refused text stops the command too, focused or not (the review of that limit): leaving a
//    field empties the slot and keeps the refusal, so "Save project" pressed, or the chord pressed elsewhere, said
//    "Project saved" over it. Each such field is held while it shows its refusal (`holdRefused`) and let go once the
//    text is corrected, given up or no longer drawn, so nothing out of sight ever stops a save. A stop's rename is not
//    entered by leaving it, as a number field is, so it is held while its typed text is not the stop's label, refused
//    or not, and, once refused, until it is entered or closed, its text corrected or not (`renameHolds`, listLogic.ts):
//    let go, it left the old label in the file and "Project saved" said. One first refused by this very save counts as
//    refused from when it was typed. After the slot, `enterDraft` asks each to enter its text again (it may be
//    corrected, or what refused it may have passed); while any still refuses, focus goes to the one refused first, or
//    stays in one that has it, and the answer is false. They are asked in the order each was last typed in
//    (`countTyping`), not the order each was first held: two renames may be open on one stop, the list's and the
//    outline's, and the text typed last is the one to stand. Which was refused first is told apart from that.
// 5. Where focus goes is decided here alone, once every held field has been asked. A field that closes as it is
//    entered (a rename) moves no focus itself: it gives back the move its closing asks for, made only when none
//    refuses. Made by the field, it came a frame later and took focus out of the field that had stopped the save.
// No React and no browser global, only a field's own focus: the views hold it (SettingField.tsx, and the stop's rename
// in lists/Rename.tsx), Save's chord and button ask it (`askToSave`, dispatch.ts), and Node proves it through the real
// field, store, saver and opener (src/editor/shell/saveDraft.test.ts).

/** The focused field's entry of its typed text, or null while no number field has focus. */
let holder: (() => boolean) | null = null;

/** A field held for a text it refused, or a rename for one typed and not entered (point 4). */
interface RefusedField {
  /** Enters its text again, as Enter does; false while the field still refuses it. Taken: true, or, from a field that
   *  closes so with focus in it, the call that moves focus on (point 5). */
  readonly enter: () => boolean | (() => void);
  /** The field on the page, which takes the focus; null when it is not drawn. */
  readonly input: () => { focus(): void; matches(selector: string): boolean } | null;
  /** When its text was last typed, by `countTyping`; asked before those that say, in the order held, without it: a
   *  number field, whose value no other field on the page holds. */
  readonly typed?: () => number;
}

/** How many typings have been counted. */
let typings = 0;

/** Counts one change of a held field's text, and gives back its number, higher than any before it (point 4). */
export function countTyping(): number {
  typings += 1;
  return typings;
}

/** Every field held now (point 4), the one refused first at the head. */
const refusedFields = new Set<RefusedField>();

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
 * Holds `field` as one that refused its text, or a rename typed and not entered, so no save is made over it (point 4).
 * Gives back the call that lets it go, made as its refusal clears (a rename: as it is entered or closed) or it leaves
 * the page.
 */
export function holdRefused(field: RefusedField): () => void {
  refusedFields.add(field);
  return () => {
    refusedFields.delete(field);
  };
}

/** Whether `enter` took its text; a throw counts as taken, so the command goes on with the store as it is (point 3). */
function took<Answer>(enter: () => Answer): Answer | true {
  try {
    return enter();
  } catch {
    return true;
  }
}

/**
 * Enters the focused field's typed text, if a field holds the slot, then asks each held field to enter its text
 * (point 4); false while any refuses, so the command that asked must not go on, and focus is then in a refusing field.
 * Never throws (points 2 to 5).
 */
export function enterDraft(): boolean {
  if (holder !== null && !took(holder)) return false;
  const held = [...refusedFields];
  const typed = (field: RefusedField) => field.typed?.() ?? 0;
  const refusing = new Set<RefusedField>();
  const moves: (() => void)[] = [];
  for (const field of [...held].sort((one, other) => typed(one) - typed(other))) {
    const answer = took(field.enter);
    if (answer === false) refusing.add(field);
    else if (answer !== true) moves.push(answer);
  }
  const first = held.find((field) => refusing.has(field));
  if (first === undefined) {
    for (const move of moves) took(move);
    return true;
  }
  if (![...refusing].some((field) => field.input()?.matches(':focus'))) first.input()?.focus();
  return false;
}
