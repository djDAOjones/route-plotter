// CORE-05, stage 4: a number field on Carbon's own `TextInput`, thin over the kit's logic (controls.ts). Its text and
// its error text are what the logic shows; an input event is `type()`; Enter and leaving the field are `commit()`;
// Escape is `escape()`, and goes no further when there was typed text to give up (one key, one effect: DEF-13.1).
// Carbon's `TextInput` and not its `NumberInput`, which keeps and corrects a value of its own (D181): `type="text"`
// with `inputMode="decimal"`, so the text stays exactly as typed (DEF-97).
// CORE-12, stage 3 (the owner's answer to FINDING-264, 8 Dec 2026, "Kit asks for large size (Recommended)"): Carbon's
// large size, 48 px high, as the kit's choice asks for, since Carbon's default is 40 px, under the house's 44 px target
// (WCAG 2.5.5); the first page to show a field measures it (tests/a11y/project.mjs, the scene panel's targets).
// CORE-12, stage 3 (the owner's answer to FINDING-269, 8 Dec 2026, "Drop it on open (Recommended)"): text typed and
// not entered is given up when another project is opened under the field, as Escape gives it up, so the field shows
// the opened project's value and leaving it enters nothing. The rule is the logic's (controls.ts, point 2); this file
// only draws again at an opening.
// CORE-12, stage 3 (the owner's answer to FINDING-270's second point, 8 Dec 2026, "Announce it, as stage 1 does
// (Recommended)"): a refused field is described by its error, `aria-describedby` naming Carbon's own error `<div>`
// (which has no role, so the description adds no live announcement of its own), as well as tied by Carbon's
// `aria-errormessage`; and the refusal's words, the very words under the field, are said once in the shell's one
// status region, through the announcer the panel hands down (`FieldAnnouncer`, set by the scene panel from the page's
// session as the lists are handed theirs). When to say them is the logic's (controls.ts, `refused`). The description
// goes with the error; the status message is the queue's, and times out as stage 1's does.
// PROBE-282 (WCAG 2.4.12): Carbon's warning icon, drawn inside a refused field's box over its text, is not drawn
// (settingFieldLook.css): the words under the field carry the refusal, so nothing hides part of the focused field.
// CORE-12, stage 5a: a field may carry a line under it (`help`, Carbon's helper text, such as "As route"), tied to the
// input by `aria-describedby` as the choice's and the colour's are; while refused, Carbon draws the error in its place
// and the input is described by the error. Stops that hold different values (`mixed`) show an empty field with "Mixed"
// as its line (the house's multi-edit rule). `asRoute` draws the value in the kit's faint style (`rp-as-route`,
// settingFieldLook.css): the stop shows the route's value, which the words "As route" in its line say (WCAG 1.4.1).
// Codex round 1 of stage 5a: Reset to route gives up the field's typed text and its refusal (controls.ts, point 2),
// and the field is drawn again at it.
// CORE-07 stage 2, Codex round 1's blocker 2: while it has focus the field holds the kit's draft slot (draft.ts), so
// Save project's chord, pressed inside it, enters its typed text first, as Enter would, and focus stays where it is;
// Open project's chord does not (typed text is dropped on open, the owner's answer to FINDING-269); leaving the field,
// or the field going, lets the slot go. Codex round 2's limit: a text the field refuses is handed back as refused, so
// the save stops there, the text and its refusal shown as at Enter. The review of that limit: while the field shows a
// refusal, focused or not, it is held as refused (draft.ts, point 4), so no way of saving goes past it and focus comes
// back to it; let go as the refusal clears or the field leaves the page.
import { TextInput } from '@carbon/react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react';
import type { Announce } from './announce';
import { holdDraft, holdRefused } from './draft';
import './settingFieldLook.css';
import { fieldRefusal, MIXED } from './choices';
import { createNumberField, fieldKeyAct, type NumberField, type Setting } from './controls';

/**
 * The announcer a number field, a switch, a colour and a choice say their refusals through: the shell's one status
 * region. None, nothing is said.
 */
export const FieldAnnouncer = createContext<Announce | undefined>(undefined);

interface FieldProps {
  /** The field's id; its label is tied to it. */
  readonly id: string;
  /** The visible label. */
  readonly labelText: string;
  /** The line under it, read with it (CORE-12 stage 5a): "As route", or why it cannot change. */
  readonly help?: string | undefined;
  /** The value shown is the route's, not the stop's own (CORE-12 stage 5a): drawn in the kit's faint style. */
  readonly asRoute?: boolean | undefined;
}

export interface SettingFieldProps extends FieldProps {
  /** The setting it shows and edits, made by the shell (src/editor/shell/settings.ts). */
  readonly setting: Setting;
  /** How the value held is written in the field; `String` by default. */
  readonly format?: (value: number) => string;
}

/**
 * A number field for one setting that holds a number; empty with "Mixed" as its line while the selected stops differ.
 */
export function SettingField({ id, labelText, setting, format, help, asRoute }: SettingFieldProps) {
  // One field for one `Setting`, whatever `format` is passed: a new formatter (an inline one, drawn again) must not
  // drop text being typed (DEF-97), so it is used when drawing, not when the field is made.
  // The page's announcer is one function for the page's life, so the field is made once for its setting as before.
  const announce = useContext(FieldAnnouncer);
  const field = useMemo(
    // Sub-chat 288 (Codex round 4, WCAG 4.1.3; CORE-12.A57): said as essential, so the queue never drops a refusal.
    () => createNumberField(setting, undefined, fieldRefusal(announce)),
    [setting, announce],
  );
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useCallback(() => setting.read(), [setting]);
  useSyncExternalStore(subscribe, read, read);
  // FINDING-269: drawn again when another project is opened under it, though it hold the very value the last one
  // held. The logic has by then given up text typed for the project that is gone; without this draw the page would
  // go on showing that text, since `read` gives the same value and asks for no draw. Focus stays where it is.
  const opening = useCallback(() => setting.opening?.(), [setting]);
  useSyncExternalStore(subscribe, opening, opening);
  // Codex round 1 of stage 5a: so too at Reset to route, which may leave the value read as it was (the stop's own 8
  // emptied to the route's 8); the logic has by then given up the text and its refusal.
  const resets = useCallback(() => setting.resets?.(), [setting]);
  useSyncExternalStore(subscribe, resets, resets);
  // A mix and a stop or route gone both read as nothing; only a mix says so, and the two can swap with no change read.
  const readMixed = useCallback(() => setting.mixed?.() === true, [setting]);
  const mixed = useSyncExternalStore(subscribe, readMixed, readMixed);
  return (
    <NumberFieldView
      id={id}
      labelText={labelText}
      field={field}
      format={format}
      help={mixed ? MIXED : help}
      asRoute={asRoute}
    />
  );
}

interface ViewProps extends FieldProps {
  readonly field: NumberField;
  /** How the value held is written, when it is not the field's own way. */
  readonly format?: ((value: number) => string) | undefined;
}

/** Draws `field` on Carbon's `TextInput` and passes on what the user does; drawn again after each of those. */
export function NumberFieldView({ id, labelText, field, format, help, asRoute = false }: ViewProps) {
  const [, drawAgain] = useReducer((n: number) => n + 1, 0);
  // The draft slot's hold while focused (draft.ts): taken at focus, let go at blur or as the view goes; a new field
  // drawn while focused takes the hold over, so the field entered is the one shown.
  const held = useRef<(() => void) | null>(null);
  const enter = useCallback(() => {
    const { ok } = field.commit();
    drawAgain();
    return ok;
  }, [field]);
  const hold = useCallback(() => {
    held.current?.();
    held.current = holdDraft(enter);
  }, [enter]);
  const letGo = useCallback(() => {
    held.current?.();
    held.current = null;
  }, []);
  useEffect(() => letGo, [letGo]);
  useEffect(() => {
    if (held.current !== null) hold();
  }, [hold]);
  const shown = field.shown(format);
  // Held as refused while its refusal shows (draft.ts, point 4), from the draw that shows it, before any later press.
  const input = useRef<HTMLInputElement>(null);
  const refused = shown.problem !== null;
  useLayoutEffect(
    () => (refused ? holdRefused({ enter, input: () => input.current }) : undefined),
    [refused, enter],
  );
  // Carbon's error `<div>`, under the field while it is refused (its id is Carbon's, `<id>-error-msg`); at rest, the
  // field's line (Carbon's helper, `<id>-helper-text`). Carbon draws one or the other under the field, never both, so
  // the input is described by the one drawn. With neither, nothing is set and Carbon's own rule stands.
  const described =
    shown.problem !== null
      ? { 'aria-describedby': `${id}-error-msg` }
      : help === undefined
        ? {}
        : { 'aria-describedby': `${id}-helper-text` };
  const onKeyDown = (event: KeyboardEvent) => {
    // A key of an input method's composition is the input method's (fieldKeyAct): this handler runs before the
    // shell's document-level guard, so it asks for itself.
    const act = fieldKeyAct(event.key, event.nativeEvent.isComposing || event.keyCode === 229, field.shown().typing);
    if (act === 'commit') {
      field.commit();
      drawAgain();
    } else if (act === 'escape') {
      field.escape();
      drawAgain();
      event.stopPropagation();
      event.preventDefault();
    }
  };
  return (
    <TextInput
      ref={input}
      id={id}
      className={asRoute ? 'rp-number-field rp-as-route' : 'rp-number-field'}
      labelText={labelText}
      helperText={help}
      size="lg"
      type="text"
      inputMode="decimal"
      value={shown.text}
      invalid={shown.problem !== null}
      invalidText={shown.problem ?? undefined}
      {...described}
      onChange={(event) => {
        field.type(event.target.value);
        drawAgain();
      }}
      onFocus={hold}
      onBlur={() => {
        letGo();
        field.commit();
        drawAgain();
      }}
      onKeyDown={onKeyDown}
    />
  );
}
