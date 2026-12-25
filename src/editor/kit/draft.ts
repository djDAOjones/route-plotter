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
//    text is corrected, given up or no longer drawn, so nothing out of sight ever stops a save. After the slot,
//    `enterDraft` asks each to enter its text again (it may be corrected, or what refused it may have passed); while
//    any still refuses, focus goes to the one refused first, or stays in one that has it, and the answer is false.
//    A stop's rename is not entered by leaving it, as a number field is, and two may be open on one stop, the list's
//    and the outline's: each is held all the while it is open, with its `draft`, and what the save enters of the
//    drafts of one value is one rule's, `settleDrafts`, asked of them together, never of one alone (CORE-07.A38; the
//    landing's Codex round 3). A rename counts as refused from when it was typed, if this very save is the first to
//    refuse it.
// 5. Where focus goes is decided here alone, once every held field has been asked. A field that closes as it is
//    entered (a rename) moves no focus itself: it gives back the move its closing asks for, made only when none
//    refuses. Made by the field, it came a frame later and took focus out of the field that had stopped the save.
// No React and no browser global, only a field's own focus: the views hold it (SettingField.tsx, and the stop's rename
// in lists/Rename.tsx), Save's chord and button ask it (`askToSave`, dispatch.ts), and Node proves it through the real
// field, store, saver and opener (src/editor/shell/saveDraft.test.ts).

/** The focused field's entry of its typed text, or null while no number field has focus. */
let holder: (() => boolean) | null = null;

/** One open field's text for a value that other open fields may edit too (point 4). */
export interface OpenDraft {
  readonly text: string;
  /** Whether it was typed: false for one only opened, or typed back to the value. */
  readonly typed: boolean;
  /** Whether the value refuses it as it is now; a refusal since corrected, or typed back, is none. */
  readonly refused: boolean;
  /** When it was last typed in, by `countTyping`. */
  readonly at: number;
  /** Whether its field has focus. */
  readonly focused: boolean;
}

/** What a save, or an export, makes of the open drafts of one value (`settleDrafts`). */
export interface Settled<Draft> {
  /** The text the value then holds, or null when none is entered. */
  readonly text: string | null;
  /** Those entered and closed, in turn, so the last is `text` and each before it is an Undo step back. */
  readonly closes: readonly Draft[];
  /** Those left open as they are. */
  readonly stays: readonly Draft[];
  /** Those that refuse, so the command stops; each says why. */
  readonly refuses: readonly Draft[];
  /** The one to have focus, or null when none refuses: focus then moves only out of one that closes (point 5). */
  readonly focus: Draft | null;
}

/**
 * The one rule for what a save or an export enters of `drafts`, every field open on one value that now reads `value`,
 * the one refused first at the head (CORE-07.A38):
 * - A draft not typed in, typed back, or reading as the value does enters nothing and stays open, refused before or
 *   not. The rest are entered, in the order last typed in, so the text typed last is the one that stands.
 * - While any of those is refused, none is entered: all stay open, and focus goes to one that refuses. Entering the
 *   others would change the value under the refused one, and typing the value it was opened on back into it would then
 *   overwrite them.
 */
export function settleDrafts<Draft extends OpenDraft>(value: string, drafts: readonly Draft[]): Settled<Draft> {
  const enters = drafts.filter((draft) => draft.typed && draft.text !== value);
  const refuses = enters.filter((draft) => draft.refused);
  const focus = refuses.find((draft) => draft.focused) ?? refuses[0] ?? null;
  if (focus !== null) return { text: null, closes: [], stays: drafts, refuses, focus };
  const closes = enters.sort((one, other) => one.at - other.at);
  const stays = drafts.filter((draft) => !closes.includes(draft));
  return { text: closes.at(-1)?.text ?? null, closes, stays, refuses, focus };
}

/** A rename's draft as it is when a save asks (point 4). */
export interface ValueDraft extends Omit<OpenDraft, 'focused'> {
  /** Which value it is a draft of: the same for every field open on one stop's label. */
  readonly of: string;
  /** That value now. */
  readonly value: string;
}

/** A field held for a text it refused, or a rename while it is open (point 4). */
interface RefusedField {
  /** Enters its text again, as Enter does; false while the field still refuses it. Taken: true, or, from a field that
   *  closes so with focus in it, the call that moves focus on (point 5). */
  readonly enter: () => boolean | (() => void);
  /** The field on the page, which takes the focus; null when it is not drawn. */
  readonly input: () => { focus(): void; matches(selector: string): boolean } | null;
  /** A rename's draft, for `settleDrafts`, or null once its stop is gone; without it, a number field, whose value no
   *  other field on the page holds: it is asked to enter its text, before any rename. */
  readonly draft?: () => ValueDraft | null;
  /** The save entered another draft of the same value while this one read as that value did: it now counts as never
   *  typed in, so the next save does not put the old value back. */
  readonly passed?: () => void;
}

/** How many typings have been counted. */
let typings = 0;

/** Counts one change of a rename's text, and gives back its number, higher than any before it (point 4). */
export function countTyping(): number {
  typings += 1;
  return typings;
}

/** Every field held now (point 4), of those refused the one refused first at the head. */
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
 * Holds `field` as one that refused its text, or an open rename, so no save is made over it (point 4). Gives back the
 * call that lets it go, made as its refusal clears (a rename: as it is entered or closed) or it leaves the page.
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

/** A held field with its draft as it is now. */
type HeldDraft = OpenDraft & ValueDraft & { readonly field: RefusedField };

const hasFocus = (field: RefusedField) => field.input()?.matches(':focus') === true;

/** The drafts of `fields` as they are now; a field with none, or that throws, gives none (point 3). */
function draftsOf(fields: readonly RefusedField[]): HeldDraft[] {
  return fields.flatMap((field) => {
    const draft = took(() => field.draft?.() ?? null);
    return draft === null || draft === true ? [] : [{ ...draft, focused: hasFocus(field), field }];
  });
}

/**
 * Enters the focused field's typed text, if a field holds the slot, then asks each held field to enter its text
 * (point 4); false while any refuses, so the command that asked must not go on, and focus is then in a refusing field.
 * Never throws (points 2 to 5).
 */
export function enterDraft(): boolean {
  if (holder !== null && !took(holder)) return false;
  const held = [...refusedFields];
  const stopping = new Set<RefusedField>();
  const moves: (() => void)[] = [];
  /** Asks `field` to enter its text: whether it took it. */
  const ask = (field: RefusedField) => {
    const answer = took(field.enter);
    if (typeof answer === 'function') moves.push(answer);
    return answer !== false;
  };
  for (const field of held) if (field.draft === undefined && !ask(field)) stopping.add(field);
  // The drafts of each value are settled together, the value typed in longest ago first.
  const drafts = draftsOf(held);
  for (const of of new Set([...drafts].sort((one, other) => one.at - other.at).map((draft) => draft.of))) {
    const open = drafts.filter((draft) => draft.of === of);
    const { text, closes, stays, refuses, focus } = settleDrafts(open[0]?.value ?? '', open);
    for (const { field } of refuses) ask(field);
    // One that the rule enters may still be refused: another value, entered just before it, left it no room.
    const stop = focus ?? closes.find(({ field }) => !ask(field));
    if (stop !== undefined) stopping.add(stop.field);
    else if (text !== null) for (const { field } of stays) took(() => field.passed?.());
  }
  const first = held.find((field) => stopping.has(field));
  if (first === undefined) {
    for (const move of moves) took(move);
    return true;
  }
  if (![...stopping].some(hasFocus)) first.input()?.focus();
  return false;
}
