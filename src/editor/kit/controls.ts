// CORE-05, stage 4: the logic of a slider and of a number field, with no page. A React component is thin over it: it
// asks what to show, and passes on what the user did. The control is handed a `Setting`: the value held, read when
// asked, and an edit scoped to that one setting. It never reaches the store, the shell or the transport (the plan's
// rule 3: a feature's panel reaches the kit, never the store); the shell fits the store's gesture to this shape
// (src/editor/shell/settings.ts). Nothing here reads a clock, sets a timer or names anything of the browser.
//
// The claim, which the code is held to:
//
// 1. What a control shows is worked out from the value held, each time it is asked. A control keeps no copy of the
//    held value, so there is nothing to bring into step at start-up, after Open or after Undo (DEF-20.1). What it keeps
//    is text being typed, an edit it has begun and not yet ended, and, for a slider, what its widget was handed and has
//    not yet said back, and where the widget's thumb stands (point 3): never read as the value held.
// 2. Text typed into a number field is kept exactly as typed until the user commits it (Enter, or leaving the field)
//    or gives it up (Escape). No change to the held value from elsewhere, no refused commit and no re-reading replaces
//    it (DEF-97). A commit that is not a number, or that the edit refuses (the model's check; another change in
//    progress), changes nothing held, keeps the text, and gives back why in words a field can show. A commit that is
//    taken shows the held value again. Committing text that means the value already held changes nothing and makes no
//    step.
//    One thing more gives the text up, as Escape does (FINDING-269, the owner's "Drop it on open (Recommended)", 8 Dec
//    2026): another project opened under the field. The text was typed for the project that is gone, and kept, it
//    would be shown as the opened project's and entered into it on leaving. A setting that says which opening of a
//    project it is read from (`opening`) is asked when text is typed and again before that text is shown or
//    committed; text from another opening is dropped, its refusal with it, and nothing of it is entered. An edit, an
//    Undo and a Redo are not an opening: under them the text is kept, as above. A setting that does not say is
//    taken as read from one project for its life, true or not: its field keeps typed text across an Open, as every
//    field did before. The scene panel's settings say (src/editor/panels/sections.ts); the shell's own fitters
//    (`routeSetting`, `stopSetting` and a bare `sceneSetting`, src/editor/shell/settings.ts) do not yet, so a number
//    field drawn over one of them keeps the old fault until its panel names the opening as `fittedOf` does.
//    Not held, and not reachable on the page today: text typed is stamped with the opening read at that key, so a
//    key that landed after an Open and before any draw would carry the old text on as the opened project's (the
//    page schedules the draw at the Open, before any input event can come); and a commit made inside the store's
//    own telling of an Open, before the count has risen, would still enter the old text (sections.ts says why
//    nothing commits there).
//    Reset to route gives the text up too (Codex round 1 of CORE-12 stage 5a): it empties the stops' own value, so
//    text typed for that value, refused or not, is no longer the user's for what shows. A setting that counts its
//    resets (`resets`) is asked as it is asked its opening; one that does not count them gives nothing up for them.
// 3. A slider's drag is one edit: begun at its start, each position set at once, committed once at its end. A pause in
//    the middle is nothing, since no timer exists to see it. So one drag is one undo step, and a drag that ends where it
//    began is none (the store's own rule, D170). Given up (Escape, the pointer lost), the edit is cancelled and the
//    held value is as before. A key's nudge is an edit of one: begun, set and committed at once; during a drag it is
//    one more position of that drag.
//    The kit's slider is the browser's own range input (CORE-16; SettingSlider). It reports only the user's own moves,
//    never a position the page gives it, so it never echoes: SettingSlider tells this logic each position it draws as
//    a widget drawn there (`drawn()`), which awaits nothing, and never calls `handed()`. The press reading below holds
//    for it; the rules for a widget that echoes (awaited positions, the trail, a behind widget in point 6) are not
//    reached by it. They are kept for such a widget (Carbon's slider, the kit's until CORE-16) and held by this file's
//    tests.
//    A slider's widget that reports only where its thumb now stands is read through a press: what it
//    reports while the pointer is down is a position of the drag, or nothing once the drag is given up or was refused;
//    what it reports with no press is a key's nudge. Such a widget also reports where a position it was handed puts its
//    thumb, and may do so late, after the value held has moved on (Carbon's followed its `value` prop in an effect and
//    reported from another, two passes later). So the slider is told each position its widget is handed, and where the
//    widget stood when it was drawn. A handed position is awaited unless the thumb already stands there, or will once
//    what is awaited has come (a widget that reports changes only will say nothing). A report of an awaited position
//    is the widget's echo, pointer down or not: it begins nothing, sets nothing and makes no step, and it clears that
//    position and every one handed before it (the widget may skip straight to the latest). A report of the position
//    held now is also an echo, as before, whatever else is open. Anything else is the user's. At most four positions
//    are awaited, the oldest let go first: in React's order only two can be owed at once (the one whose echo is due,
//    and the one just handed), and a position left waiting that never comes would swallow a later move onto it. A
//    widget drawn anew stands where it was drawn and awaits nothing. Where the thumb stands is a forecast from what was
//    handed and reported, not a reading of the widget. An awaited position that never comes waits until a later echo,
//    the bound or a new widget clears it: no clock. The slider also keeps the position its widget was last handed or
//    drawn, and says the widget stands off it only when the thumb is known, nothing is awaited, and the thumb is
//    elsewhere: that is when a refused or empty report, or a release, draws the widget again (SettingSlider), and
//    never while a handed position is awaited or for an echo that comes after the value held has moved on (that value
//    is on its way to the widget). With Carbon's widget, a key of the kit's own (Home, End, Page Up, Page Down) and a new
//    setting or scale drew a new widget without asking; the range input keeps one element and is told it is drawn. What the rule costs: while a position is awaited, a move of the user's that lands exactly on it
//    is taken for the echo and lost (for an arrow during a playing, measured by brief 79).
//    In a drag every handed position is one the thumb has just reported, so none is awaited; yet on a slow page the
//    widget follows a position handed before late, after the drag has gone on, and once took that for a move of the
//    drag: the two answered each other until React gave up (brief 88, error 185). So a position handed during a press
//    where the thumb already stands goes on a trail, apart from what is awaited (it changes neither `awaiting()`, nor a
//    readout, nor `standsOff()`). A report of a trail position other than the one last handed moves nothing and makes
//    no step, press or no press; the thumb is noted there, and the trail positions handed before it are let go (the
//    widget follows in the order handed). A report of the position last handed lets go of the whole trail: the widget
//    has followed the newest. A release that finds the thumb where such a report left it, off the value held, with
//    nothing awaited, moves the drag there first and then ends it. The release's timing does not tell a late follow
//    from a drag back onto a place just left; it only settles which way the case goes: if the widget follows the newest
//    before the release, the value stands (S1); if the release comes first, the drag ends where the thumb was let go
//    (S3). Told of no hand-over after such a release, the logic alone would take a late report of the newest for a
//    key's nudge; on the page the value's change is handed (or a new widget drawn) before any further report. Handed,
//    the newest is then on the trail and its report sets nothing; a new widget awaits nothing and takes it as the
//    user's. The trail is let go at the next press and at a new widget, and holds at most as many positions as are
//    awaited. What it costs: a drag back exactly onto a place it just left shows the older value until the next move
//    or the release; if the release comes after a late follow but before the widget follows the newest position, the
//    drag commits the older position even though the user did not move back; a real move back, then the widget's
//    follow of the newest before the release, has S1's calls and loses the move back; and until the widget follows the
//    newest, a key that lands on a trail position is taken for a late follow (one press lost; the widget is drawn
//    again from the value held). A press while one is down (a second finger) is nothing until the release, also
//    after a give-up or a refusal, so one press begins at most one edit. What that costs: if a release is ever lost,
//    the next press is nothing, and its release clears it.
// 4. A refused begin changes nothing: the control shows what is held, and says why and that nothing held changed. A
//    control never sets, commits or cancels an edit it did not begin, and never leaves one open: every edit it begins
//    ends in exactly one commit or one cancel, whatever order the events come in (a move with no start, two starts,
//    two ends, an end after a give-up).
// 5. A slider takes Home, End, Page Up and Page Down itself, as a browser's own range input does (D193), where the
//    widget handles only the arrows: Home moves to the range's start, End to its end, Page Up up by a tenth of the
//    range and Page Down down by a tenth, a tenth being whole steps, never fewer than one, and the result kept inside
//    the range. With Control, Alt or Meta held the key is not the slider's; Shift changes nothing. While a press is down,
//    given up or not, the four keys move nothing (a drag given up stays given up), but they are still the slider's. A
//    held key repeats, as an arrow does. A move is a key's nudge (point 3): an edit of one.
// 6. A slider's thumb reads out the value its position stands for, and where it shows the value held, the value held
//    exactly (on a scale two values can stand at one position). A widget asked for the words of another position with
//    no press down is behind, not moved, when that position is the one it was last handed or drawn and its thumb has
//    not moved since (it still stands there), or, whatever the position, while a position it was handed is still
//    awaited: it reads out the value held. Carbon's widget drew once with its old thumb in the pass where the value held
//    had stepped, before it was handed the new position (the frames of a playing, brief 86): read as its own value, a long
//    scene's words would go back a second for that frame. Anything else, a drag's thumb or a key's before its report,
//    reads out its own value; so does a key that goes back to the position last handed, its thumb having moved off it.
//    What the rule costs: a key pressed while a handed position is awaited reads out the value held for its one draw
//    before its report.
//
// It does not claim to withstand code written to break it, nor a `Setting` that breaks the contract below.

/** What an edit gives back: taken, and whether anything held changed; or refused, with words a field can show. */
export type Result = { readonly ok: true; readonly changed: boolean } | { readonly ok: false; readonly why: string };

/**
 * An open edit of one setting. `set` shows its value at once (or is refused, the edit still open); `commit` keeps what
 * was set as one step, none when the value ends as it began; `cancel` puts back what was held at the begin. Either of
 * `commit` and `cancel` ends the edit, taken or refused.
 */
interface Edit<V = number> {
  set(value: V): Result;
  commit(): Result;
  cancel(): Result;
}

/** A begun edit, or why none could begin (another change in progress; the setting no longer there). */
export type Begun<V = number> = { readonly ok: true; readonly edit: Edit<V> } | { readonly ok: false; readonly why: string };

/**
 * What a control is handed: the value held, read each time it is asked; how to begin an edit of it; and how a page
 * learns that it may have changed, so that it asks again.
 */
export interface Setting<V = number> {
  /**
   * The value held now; undefined when there is none to show, such as a setting of a route since removed, or stops
   * that hold different values (CORE-12 stage 2). `V` is a number for a slider or a number field, a word for a choice,
   * a colour, or on and off for a switch.
   */
  read(): V | undefined;
  /** True when there is none to show because the selected stops hold different values (a stop's field only). */
  mixed?(): boolean;
  begin(): Begun<V>;
  /**
   * Calls `listener` after any change that may have changed the value held, and after `opening` has changed; gives
   * back the call that stops it.
   */
  subscribe(listener: () => void): () => void;
  /**
   * Which opening of a project the setting is read from: a count, the same until another project replaces the one
   * held (an Open) and never the same after, whatever is edited, undone or redone in between. A control that keeps
   * something of the user's for one project, a number field's typed text, gives it up once this has changed (point 2,
   * FINDING-269). Without it a control takes the setting as read from one project for its life and gives nothing up
   * at an Open: so a fitter over a store that can open another project should name it (the scene panel's does; the
   * shell's route and stop fitters do not yet, point 2).
   */
  opening?(): number;
  /**
   * How many times Reset to route has emptied the stops' own value under it (CORE-12 stage 5a): a count that rises at
   * each Reset that is taken. A number field gives up its typed text, and that text's refusal, once this has changed,
   * as it does at an opening (point 2). A stop's setting with a Reset says it, and the video's Width and Height, whose
   * count is of the sizes picked in Video size (CORE-08 stage 4).
   */
  resets?(): number;
}

/** A size in pixels as one word, width first, such as `1920x1080`: what a choice of sizes picks from. */
export type SizeWord = `${number}x${number}`;

/** Something read and watched, never edited: the project's pictures, or the chosen stop's ways out. */
export interface Watched<T> {
  read(): T;
  subscribe(listener: () => void): () => void;
}

/**
 * One way out of a stop as its switch shows it (CORE-13.8): its React key, its switch's id, its name ("Line to Stop
 * 3") and its lines' setting. Declared here once, as the stop panel's fitting makes it and the line's section draws it.
 */
export interface LineWay {
  readonly key: string;
  readonly id: string;
  readonly name: string;
  readonly setting: Setting<boolean>;
}

/** How a slider's thumb position stands for a value, and back: a pair from sliderScales.ts, or the identity. */
export interface Scale {
  toPosition(value: number): number;
  toValue(position: number): number;
}

/** A thumb whose position is the value itself. */
export const IDENTITY: Scale = { toPosition: (value) => value, toValue: (position) => position };

/** What a field says when the text it commits is not a number. */
export const NOT_A_NUMBER = 'Enter a number in figures, such as 12 or 0.5.';

const NOTHING: Result = { ok: true, changed: false };

/** A number in figures: an optional sign, digits with at most one decimal point, and nothing else. */
const FIGURES = /^[-+]?(\d+\.?\d*|\.\d+)$/;

/** The number `text` means, or null when it is not one written in figures. Spaces around it are allowed. */
export function parseNumber(text: string): number | null {
  const trimmed = text.trim();
  return FIGURES.test(trimmed) ? Number(trimmed) : null;
}

export interface Slider {
  /** The value to show: the value held, read now. */
  shown(): number | undefined;
  /**
   * Whether a drag this slider began still waits for its end (`end()` or `giveUp()`). Its edit may already have been
   * closed elsewhere (Open ends the store's gesture); the drag is still reported until one of those ends it here.
   */
  dragging(): boolean;
  /** A drag starts (pointer down on the thumb or track): begins an edit; refused, it changes nothing. */
  start(): Result;
  /** The drag moves to `value`: shown at once. With no drag open, nothing. */
  move(value: number): Result;
  /** The drag ends (pointer up): one commit, so one undo step, or none if it ends where it began. */
  end(): Result;
  /** The drag is given up (Escape, the pointer lost): the edit is cancelled, the held value as before. */
  giveUp(): Result;
  /** A key moves the slider to `value`: an edit of one, or one more position of the drag open. */
  nudge(value: number): Result;
  /** Where the thumb shows the value held: its position on the scale; undefined when nothing is held. */
  position(): number | undefined;
  /**
   * The value a thumb at `position` stands for, as read out: the value held, exactly, where the thumb shows it, or
   * where the widget is only behind it (no press, and the position last handed or drawn with its thumb still there,
   * or any position while one handed is still awaited; point 6).
   */
  readout(position: number): number;
  /** Whether the pointer is down on the slider: between `press()` and `release()`, given up or not. */
  pressed(): boolean;
  /**
   * The pointer goes down on the slider: a press, and the drag begun (`start()`); refused, the press changes nothing.
   * While a press is down, given up or refused or not, another is nothing until `release()`.
   */
  press(): Result;
  /**
   * The widget says its thumb now stands at `position`. A position it was handed and has not yet said back, or the
   * position held already, is its echo: nothing (an awaited one is cleared, with every one handed before it); so is a
   * position on the trail other than the one last handed, a late follow (point 3). Else, during a press, one more position of the drag, or nothing once it is given up or was refused; with no press, a
   * key's nudge.
   */
  report(position: number): Result;
  /**
   * The widget is handed `position` to show (its value changed): awaited, unless its thumb stands there already; then,
   * during a press, put on the trail (point 3).
   */
  handed(position: number): void;
  /** A new widget is drawn standing at `position`: it will say nothing of it, so nothing is awaited. */
  drawn(position: number): void;
  /** Whether a position the widget was handed is still awaited. */
  awaiting(): boolean;
  /** Where the widget's thumb stands, or will once what is awaited has come; undefined until it is drawn or reports. */
  thumb(): number | undefined;
  /**
   * Whether the widget's thumb stands off the position it was last handed or drawn, with nothing awaited: only then
   * must it be drawn again to show what it was handed. Asked of what the slider was told, never of the value held: a
   * value held that differs from the position last handed is on its way to the widget, which hands it.
   */
  standsOff(): boolean;
  /**
   * The pointer is let go: the press ends, and so does its drag (`end()`), if one is still open; first moved to the
   * thumb where a report on the trail left it off the value held (point 3).
   */
  release(): Result;
}

/** How many handed positions a slider awaits at most (point 3): two can be owed at once, the rest is room. */
export const AWAITED_AT_MOST = 4;

/**
 * A slider's logic over `setting`, its thumb placed by `scale`. Its state is the edit of a drag it began and has not yet
 * been told the end of, whether the pointer is down on it, the positions its widget was handed and has not yet said
 * back, oldest first, and where the widget's thumb stands.
 */
export function createSlider(setting: Setting, scale: Scale = IDENTITY): Slider {
  let drag: Edit | null = null;
  let down = false;
  let awaited: number[] = [];
  let thumb: number | undefined;
  let last: number | undefined;
  /** Positions handed during this press where the thumb already stood, oldest first: not awaited (point 3, the trail). */
  let trail: number[] = [];
  /** Whether the thumb was last reported on the trail, where nothing was moved for it. */
  let parked = false;

  const move = (value: number): Result => (drag === null ? NOTHING : drag.set(value));
  const start = (): Result => {
    if (drag !== null) return NOTHING;
    const begun = setting.begin();
    if (!begun.ok) return { ok: false, why: begun.why };
    drag = begun.edit;
    return NOTHING;
  };
  const end = (): Result => {
    if (drag === null) return NOTHING;
    const edit = drag;
    drag = null;
    return edit.commit();
  };
  const position = (): number | undefined => {
    const held = setting.read();
    return held === undefined ? undefined : scale.toPosition(held);
  };
  const nudge = (value: number): Result => (drag === null ? editOfOne(setting, value) : move(value));

  return {
    shown: () => setting.read(),
    dragging: () => drag !== null,
    start,
    move,
    end,
    giveUp: () => {
      if (drag === null) return NOTHING;
      const edit = drag;
      drag = null;
      return edit.cancel();
    },
    nudge,
    position,
    readout: (at) => {
      const held = setting.read();
      if (held === undefined) return scale.toValue(at);
      const behind = !down && ((at === last && thumb === last) || awaited.length > 0);
      return at === position() || behind ? held : scale.toValue(at);
    },
    pressed: () => down,
    press: () => {
      if (down) return NOTHING;
      down = true;
      trail = [];
      parked = false;
      return start();
    },
    report: (at) => {
      const echo = awaited.indexOf(at);
      if (echo !== -1) {
        // Where the thumb will stand is unchanged: the last awaited position, or, that one come, this one.
        awaited = awaited.slice(echo + 1);
        return NOTHING;
      }
      thumb = at;
      // Carbon's late follow of a position on the trail: the thumb is noted there, nothing moves. Its follows come in
      // the order handed, so those before it are let go; its follow of the newest lets go of them all.
      const late = trail.indexOf(at);
      if (late !== -1 && at !== last) {
        trail = trail.slice(late + 1);
        parked = true;
        return NOTHING;
      }
      parked = false;
      if (at === last) trail = [];
      if (at === position()) return NOTHING;
      return down ? move(scale.toValue(at)) : nudge(scale.toValue(at));
    },
    handed: (at) => {
      last = at;
      if (at === thumb) {
        if (down) trail = [...trail, at].slice(-AWAITED_AT_MOST);
        return;
      }
      thumb = at;
      awaited = [...awaited, at].slice(-AWAITED_AT_MOST);
    },
    drawn: (at) => {
      awaited = [];
      trail = [];
      parked = false;
      thumb = at;
      last = at;
    },
    awaiting: () => awaited.length > 0,
    thumb: () => thumb,
    standsOff: () => thumb !== undefined && last !== undefined && awaited.length === 0 && thumb !== last,
    release: () => {
      down = false;
      // A thumb let go where a report on the trail left it, off the value held: the drag moves there first, then ends.
      if (parked && thumb !== undefined && awaited.length === 0 && thumb !== position()) move(scale.toValue(thumb));
      parked = false;
      return end();
    },
  };
}

/** One edit begun, set to `value` and committed; a refused set is cancelled. */
export function editOfOne<V>(setting: Setting<V>, value: V): Result {
  const begun = setting.begin();
  if (!begun.ok) return { ok: false, why: begun.why };
  const set = begun.edit.set(value);
  if (!set.ok) {
    begun.edit.cancel();
    return set;
  }
  return begun.edit.commit();
}

/** A key as a slider reads it: its name and the modifiers held. */
export interface SliderKey {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly metaKey: boolean;
}

/** A slider's range and step, as positions. */
export interface SliderRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

/**
 * What a key pressed in a number field does: Enter enters the text (`commit`); Escape gives up text typed (`escape`),
 * only while there is some; anything else is the field's own. A key that is part of an input method's composition
 * (`composing`: the event's `isComposing`, or its key code 229, as `src/editor/shell/keydown.ts` reads it) is the input
 * method's: Enter there picks a candidate and Escape drops the composition, so neither enters nor gives up the draft
 * (Codex's round 1 of CORE-12 stage 3; the rows' and the rename field's rule in stage 1, `renameKey`).
 */
export function fieldKeyAct(key: string, composing: boolean, typing: boolean): 'commit' | 'escape' | null {
  if (composing) return null;
  if (key === 'Enter') return 'commit';
  if (key === 'Escape' && typing) return 'escape';
  return null;
}

/**
 * What one of a slider's own keys (point 5) does: nothing, being no such key (`taken` false: leave it to the page); or,
 * being one, the position it moves the thumb to, null when it moves nothing (a press is down; the thumb already there).
 */
export type SliderKeyMove = { readonly taken: false } | { readonly taken: true; readonly to: number | null };

const PASSED: SliderKeyMove = { taken: false };

/** Point 5: what `press` does to a thumb at `at` in `range`, `pressed` saying whether the pointer is down on it. */
export function sliderKeyMove(press: SliderKey, at: number, range: SliderRange, pressed: boolean): SliderKeyMove {
  if (press.ctrlKey || press.altKey || press.metaKey) return PASSED;
  const { min, max, step } = range;
  const tenth = Math.max(1, Math.round((max - min) / 10 / step)) * step;
  let target: number;
  switch (press.key) {
    case 'Home':
      target = min;
      break;
    case 'End':
      target = max;
      break;
    case 'PageUp':
      target = at + tenth;
      break;
    case 'PageDown':
      target = at - tenth;
      break;
    default:
      return PASSED;
  }
  const to = Math.min(max, Math.max(min, target));
  return { taken: true, to: pressed || to === at ? null : to };
}

/** What a number field shows: its text, whether that is text being typed, and why its last commit was refused. */
interface FieldView {
  readonly text: string;
  readonly typing: boolean;
  readonly problem: string | null;
}

export interface NumberField {
  /**
   * What to show; the value held is written with `format` when one is given, else with the field's own. Text typed
   * for a project since replaced is given up first, so the value held is what shows.
   */
  shown(format?: (value: number) => string): FieldView;
  /**
   * The text in the field is now `text`: kept exactly as typed, for the project now held (point 2). The whole text is
   * taken as typed under the opening read now, with no look at the one before: not reachable wrongly on the page
   * today because the field is drawn again at an Open before any key can come.
   */
  type(text: string): void;
  /**
   * Enter, or leaving the field: the text typed becomes the value held, or stays with why it could not. Text typed
   * for a project since replaced is given up instead, and nothing is entered.
   */
  commit(): Result;
  /** Escape: the text typed is given up, and the field shows the value held. */
  escape(): Result;
}

/**
 * A number field's logic over `setting`; `format` writes the value held as the field shows it. Its one state is the
 * text being typed, null while none is, which opening of a project it was typed under (point 2), and why that text's
 * last commit was refused. Reading what it shows, or committing, gives up text typed under an opening since replaced.
 * `refused`, given, is told a refusal's words once, as the refusal begins (CORE-12 stage 3: the owner's answer to
 * FINDING-270, "Announce it, as stage 1 does (Recommended)", so the page says them in its status region): when the
 * field showed no refusal before the commit, or showed other words. A commit refused again with the same words still
 * showing (Enter refused, then leaving the field with the same text) tells it nothing; typing clears the refusal, so
 * the next refusal is a new one.
 */
export function createNumberField(
  setting: Setting,
  format: (value: number) => string = String,
  refused?: (why: string) => void,
): NumberField {
  let typed: string | null = null;
  let problem: string | null = null;
  /** The opening `typed` was typed under; undefined for a setting that names none. */
  let under: number | undefined;
  /** The setting's resets when `typed` was typed; undefined for a setting that counts none. */
  let underResets: number | undefined;

  const refuse = (why: string): Result => {
    if (problem !== why) refused?.(why);
    problem = why;
    return { ok: false, why };
  };
  const done = (result: Result): Result => {
    typed = null;
    problem = null;
    return result;
  };
  // FINDING-269: text typed for a project since replaced is not the user's text for the one now held; nor is text
  // typed for a value Reset to route has since emptied. Asked before the text is shown or committed, not listened
  // for: the logic has no end at which to stop listening.
  const dropIfReplaced = (): void => {
    if (typed !== null && (setting.opening?.() !== under || setting.resets?.() !== underResets)) done(NOTHING);
  };

  return {
    shown: (write = format) => {
      dropIfReplaced();
      if (typed !== null) return { text: typed, typing: true, problem };
      const held = setting.read();
      return { text: held === undefined ? '' : write(held), typing: false, problem: null };
    },
    type: (text) => {
      typed = text;
      problem = null;
      under = setting.opening?.();
      underResets = setting.resets?.();
    },
    commit: () => {
      dropIfReplaced();
      if (typed === null) return NOTHING;
      const value = parseNumber(typed);
      if (value === null) return refuse(NOT_A_NUMBER);
      if (value === setting.read()) return done(NOTHING);
      const result = editOfOne(setting, value);
      return result.ok ? done(result) : refuse(result.why);
    },
    escape: () => done(NOTHING),
  };
}
