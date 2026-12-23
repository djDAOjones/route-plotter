# CORE-12 — The core panels and the points list

## Intent

A new route shows only the core (the plan's §9): the points list and the Line, Lead, Marker, Label and Pause sections, with the scene's Background, Timing and Export sections. This item builds those panels and lists in the shell's slots.

## Acceptance criteria

- [x] The points list selects and reorders by drag and keyboard; the scene's
  route list reorders by drag and keyboard and sets the drawing order
  (INTAKE.2's reorder).
- [x] The route panel's Line and Lead sections, the stop panel's Marker, Label
  and Pause sections and the scene panel's Background, Timing and Export
  sections are the core modules' `editor/` parts, listed in
  src/features/catalogue.editor.ts.
- [x] The stop panel's Marker section (the owner's D301 answer, 2 Dec 2026,
  "Yes, all three (Recommended)"), and its Label section by the same rule (brief
  219's application, the orchestrator's, for stage 5's per-stop labels, which
  share the form; listed for the owner's review): a field the stop has not set
  shows the route's value faintly ("as route"), so the stop's own settings stand
  out; each field has "reset to route"; a field can be set on several selected
  stops at once.
- [x] The route panel's Lead section: the head's colour choice reads the line's
  colour (`headColourFrom`, D296), shown as such (Codex 206 Q4).
- [x] The panels' half of "what the interface can author, a project can open",
  each control at its limits (the plan's §15, rule 6).
- [x] A new route shows about fourteen controls (M5); the panel shows what is
  selected however it was selected (DEF-88).
- [x] It changes only these paths: src/editor/panels/**, src/editor/lists/**,
  the editor parts of the core modules under src/features/,
  src/features/catalogue.editor.ts, and (D322) src/editor/App.tsx,
  src/editor/kit/, src/editor/shell/settings.ts, src/editor/store/command.ts,
  each with its tests, src/core/model/commands/order.ts with its test, and
  scripts/measures.mjs; and, on the owner's answer of 17 Dec 2026, "Add them all
  (Recommended)", src/editor/shell/headColour.test.ts,
  src/editor/shell/settingControls.test.ts,
  src/editor/shell/markerColour.test.ts, src/editor/shell/pauseSetting.test.ts
  and src/editor/store/pause.test.ts, and the line floor's drawing files,
  src/adapters/render/layers.ts, src/player/compose.ts and
  src/editor/shell/previewLogic.ts, each with its test,
  src/player/lineFloor.test.ts, src/features/line/draw/line.ts and
  src/features/line/draw/overlays.ts; and, on the owner's answer of 17 Dec 2026,
  "Accept all and close (Recommended)", stage 7's src/editor/shell/Frame.tsx,
  src/editor/shell/Frame.test.ts and src/editor/shell/frameLook.css (D332) and
  tests/architecture/measures.test.mjs.
- [x] Its held lines in the plan's §16 are passed or weighed, each named in the
  pull request; UI-06's open findings are read as inputs to the panels.
- [x] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered in `tests/a11y/project.mjs` and
  `project/a11y/coverage.json`, shared files where it may add its own entries
  beyond its own paths; and its merge, which publishes, leaves the published
  page working (PLAN-7).
- [x] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the route list and the points list
- [x] Stage 2: the shared choice and colour controls
- [x] Stage 3: the scene panel: background, timing and video export
- [x] Stage 4: the route panel: the line and the lead
- [x] Stage 5: the stop panel: marker, label and pause
- [x] Stage 6: reordering points along their route
- [x] Stage 7: the close: control count, end-to-end checks, records

Tick a stage in the commit that lands it on main.

## What to try

- Click the preview three times to draw Stop 1, Stop 2 and Stop 3 in a
  row. Open the middle stop's menu on the preview and choose "Set lead
  start". In the Points list choose the first row, where the lead now
  starts: "Move point up" and "Move point down" are off, and the line under
  them says a line from a point the lead does not reach comes into it, not
  that it is a join.
- Make the window narrower than about 800 pixels: the preview and its play
  bar come first and the lists below them, and Tab meets the preview before
  the lists. Widen it again and the page is as before.
- In the Points list, click Stop 1, then Shift-click Stop 2: both are
  chosen and focus stays on Stop 2's row (an arrow key then moves from
  there). Command-click (Ctrl-click off a Mac) a row: focus stays on the row
  clicked, never lost to the page.
- With two stops and the second chosen, count the controls in the route and
  stop panels: 15 (Line 4, Lead 6, the stop 5), about 50 counted v3's way,
  each colour swatch as one.

## Now

Updated: 2026-12-17

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §9, §12, §15, §16, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list
- `reviews/ui-06-gui-review-2026-10-08.md`: UI-06's findings

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "Core with storytelling basics" (Q9); "The lead is in the core" (Q24); "An Add feature list (Recommended)" (Q17). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A8 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-11-21 — PLAN-8: for D124 the owner chose "Raise file limit (b)" (`reviews/v4-owner-answers-bulk-2026-11-20.md`): a saved file is to hold a full scene. Owed, not done (wish PLAN-8.1): until io's limits are raised, a project with each control at its limits may be refused by Save.
- 2026-11-27 — Moved here from CORE-06 by D277 (provisional, stands unless the owner objects), owed from CORE-05's close, because the first setting slider arrives with these panels: DEF-42.1's page half, a setting slider being dragged rebuilds the timing at most once a frame; and the proof that a new setting gets a new Carbon slider.
- 2026-12-03 — Three requirements from the owner's D301 answer (2 Dec 2026, by question cards: he asked "what is your opinion on best ux?" and chose "Yes, all three (Recommended)"), written into the criteria by CORE-13 stage 7 (D305): in the stop panel's Marker section (and, by the orchestrator's brief 219, not the owner's words, its Label section), an unset field shows the route's value faintly ("as route"), each field has "reset to route", and a field can be set on several selected stops at once. With Codex 206's note (Q4) that the Lead section shows the head's "line's colour" choice.
- 2026-12-04 — D322 (the orchestrator's choice, standing unless the owner objects; listed for his review): the seventh criterion's paths are widened to add src/editor/App.tsx, src/editor/kit/, src/editor/shell/settings.ts, src/editor/store/command.ts (each with its tests), src/core/model/commands/order.ts (with its test) and scripts/measures.mjs, since filling a slot edits App.tsx, the kit has no choice or colour control, the shell's fitter fits numbers only, no command sets or clears a field on several stops or reorders, and M5 is owed in scripts/measures.mjs (sub-chat 244's plan, "What the code says first").
- 2026-12-04 — Stage 2 of seven built (sub-chat 245), nothing mounted: the kit's `Setting` takes any kind of value; a choice (Carbon's large `Select`), a colour (swatches, the house's own on Carbon's tokens since Carbon has none, each a 44 px target with a 3:1 edge) and a switch for a setting, their logic in `src/editor/kit/choices.ts`; the shell's fitter fits any field kind; the stop fitter (`stopSetting`) shows the route's value while no selected stop holds one ("as route"), nothing while they differ, sets a field on every selected stop as one step and resets it to the route; the commands `setPointSetting` and `clearPointSetting`. Left to stages 3 to 5: the panels that mount them, "as route" shown faintly, the swatch lists and contrast measured on the page. No criterion is wholly met yet.
- 2026-12-04 — Stage 2 after Codex 245's changes (sub-chat 247): picking the colour held, in any case, keeps it as spelt and makes no undo step; a mix is still set. A swatch picked is a ring inside its chip and focus Carbon's ring outside it, so both show at once; in forced colours the chip keeps its colour (`forced-color-adjust: none`), its edge and picked ring take CanvasText and Canvas and focus takes Highlight. jsdom is not in the suite, so `choiceControls.test.ts` reads these rules from the stylesheet; the accessibility run in `tests/a11y/` is to check a picked-and-focused swatch on the page, normal and forced colours, once stage 3 or 4 mounts the swatches. The colour says the colour held in words under the swatches (swatch name and hex, the hex alone for no swatch, "Mixed"); the choice, colour and switch say "Mixed" for stops that differ and "Not available" (held) when there is nothing there, the switch never showing Off for either; the switch and colour show a refusal's words. The stop fitter's `read` may give none (null) where an empty field draws as nothing (a stop's picture with no route picture), while an edit sets only a stop's own value; `mixed()` tells a mix from a route or stop gone. "As route" is what an empty field draws, which is the route's value except for the marker's rotation (upright) and turn (0), which the route has no setting for; stage 3 words those as the default, not "as route". Not tested: that each component's press handler hands the refusal to its state (no page in the suite); `refusalOf` and the markup with a refusal are.
- 2026-12-04 — Stage 2 after Codex 247's changes (sub-chat 249): the choice, colour and switch draw from one snapshot of the value and the mix (`heldOf` in `choices.ts`), a new one when either changes, so a mixed selection whose route is removed shows "Not available" and shows "Mixed" again on Undo although its value reads as none throughout (tested on the snapshot; no page in the suite to watch the redraw). The stop fitter refuses an empty selection while its route is still there, as with its route removed. The store's comments say an empty rotation or turn is upright and 0, not the route's.
- 2026-12-04 — Stage 1 of seven built (sub-chat 252), mounted in the Points region: the route list (select a route; move it by drag or by Alt with an arrow key, one undo step that keeps the selection and is announced with where the route is now drawn; a drop outside the list changes nothing) and the points list (select one, a run with Shift, add or take away one with Ctrl or Command; F2 or a double-click renames a stop's label, J-13), each empty state naming its keyboard way (Add route, Add point; J-06), each list's help a visible line (B-07), in sentence case (B-15); the commands `moveRoute` and `renameStop` in src/editor/lists/commands.ts; D325 records why the lists are the house's own. Left: the lists' entries in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, and the accessibility run over them; a route's name (none in the model yet); reordering points (stage 6). No criterion is wholly met yet.
- 2026-12-04 — Stage 1's accessibility, part done (sub-chat 254): a route row shows its point count in words, "(3 points)", where a visually hidden span had clipped its own text under text spacing and at 320 px (1.4.10, 1.4.12, 1.4.8); a press on a route row moved off it, or dragged, and released no longer selects it (the row holds the pointer for the drag, so the browser clicked it: 2.5.2), and a move under 4 px is a click, not a drag. Found, not fixed: the run's contrast and forced-colours tests time out because the shared state-cue check finds a control again by a selector that names its unselected state (FINDING-254). Left: the lists in the journeys and coverage, focus on a selected row (2.4.12, 2.4.13) and the 320 px walk (1.3.4).
- 2026-12-05 — Stage 1's accessibility, continued (sub-chat 256): D330 (the shared state-cue check pins the control it pressed; Space and Enter select a route row); a list row's focus ring is drawn inside it, where the next row had painted over the theme's outer ring (2.4.13); the pen-drawn setup reads the preview's place before each tap, since the lists above it at 320 px and in portrait move it down; the 320 px walk meets the route row. The journeys are left.
- 2026-12-05 — Stage 1's accessibility, two faults closed (sub-chat 258): D330's plant ran red alone (the unpinned state-cue check times out); the pen-drawn measure opens its state again (the cue check had left Stop 1 selected, so the ring read 0.00:1) and reads the way arrow's own fill, not its blend into the white edge (3.52:1; a faint planted fill fails at 2.10:1); list rows stand 1 px apart, so a focused row no longer reads as partly under the next (2.4.12). The journeys (pointer, forms, keyboard 3.2.2 and 2.4.3, order 1.3.2), P09 and coverage.json are left for the next chat.
- 2026-12-05 — Stage 1's journeys (sub-chat 259): the two lists named by their visible headings (aria-labelledby); READING and FOCUS read as sequences (the banner, the Points column, the Preview column beside it), decided by orchestrator 103; journeys for 1.3.2, 1.3.5, 2.4.3, 2.5.2 (a route chosen on the up-event), 3.2.2 (the route list's keys change no context), 3.3.2 and 3.3.5 (its help), seven plants red alone (lane PROBE-259/plants).
- 2026-12-06 — Stage 1 finished in the drive: the reviewed ARIA snapshots of the five states list the Points column as the page shows it (its region and headings, the routes list and its route, its help, and in pen-drawn the points list with Stop 2 selected), the point menu's snapshot lists the two lists as the menu leaves them (Stop 1 selected), and refused-long-name and project-open each review choosing the route by a click (its row selected; Add point, or the two stops), since a route row is a stateful control (4.1.2); read from the page's own tree, the points list's help left out since its words name Command or Ctrl by platform. The owner's instructions for this item in force: "Widen grant to stages" (2026-12-06), so each stage lands by `node tools/land.mjs land CORE-12`; none other is recorded.
- 2026-12-06 — Stage 1 after Codex's round 1: the route list gains "Move route up" and "Move route down" under its help, the single-pointer way to reorder (2.5.7), off at the ends, with no route chosen or one route, then described by a visible line; the rename field stands under the points list, outside the listbox (4.1.2), Enter and Escape standing down while an input method composes; Add point moves focus to the new stop's row. Six journeys cover reordering by drag, keys and buttons, the points list's selection by pointer and keys, renaming and focus after Add point, each red alone under a plant; coverage.json and the reviewed snapshots follow. Assumptions CORE-12.A1 to A4 (the decision of this date).
- 2026-12-06 — Stage 1 after Codex's round 2: Escape while a route is pressed abandons the press (its pointer let go, the click after it selecting and moving nothing, "Route not moved: the drag was cancelled" said; 2.5.2); a row's name wraps anywhere, so a stop's label with no space stays in the Points column at 320 px (1.4.10); only route rows set `touch-action: none`, so a swipe on a point row scrolls; Add route and Add point are Carbon's 48 px buttons (2.5.5); add-point-focus now compares the rows. Covered by route-order-by-pointer's step 5 and two of pen-drawn's kept functions, each red alone under a plant; the touch-action reason is the decision of this date.
- 2026-12-06 — Stage 1 after Codex's round 3: only the pointer that pressed a route moves or drops it (a second finger is ignored, 2.5.2); the dragged row keeps its text at full contrast and is outlined as Carbon marks a drag (1.4.6); a label over 100,000 characters is refused with Carbon's error under the rename field, tied to it and cleared when the label is short enough or the field closes, its words in red 70 at 7:1; an arrow, Home or End landing on the chosen route keeps its points. Covered by route-order-by-pointer's step 6, stop-rename, points-select-by-keys and two contrast moments (helpers.ts), each red alone under a plant; v4's gate overrun of its 600 s budget is on the wish-list (the decision names it); no new assumption (the decision of this date).
- 2026-12-06 — Stage 1 after Codex's round 4: a held route drag leaves Escape to text entry, an input method and a dialog (the drag stays held; a release outside the list still abandons it); Add route moves focus to the new route's row; the drop destination is a Highlight line in forced colours; the third-finger step taps a route not chosen; the theme, the accessibility runner and the moments hook are back as on main, the rename error's 7:1 red scoped in `listLook.css` (the theme's 5.0:1 text-error a wish of its own, in this round's decision) and the round-3 contrasts measured inside route-order-by-pointer and stop-rename; `tests/a11y/helpers.ts` still carries D330's state-cue pin alone, outside the paths criterion by D330's own ruling.
- 2026-12-06 — Stage 1 after Codex's round 5: a rename closes, draft and error with it, when another project is opened (even a copy with the same ids), another route is chosen or its stop goes (Undo and Redo among them); a pointer ignored during another's press chooses nothing when lifted after it; the selected rows keep forced colours, so their words are CanvasText, and the dragged row's outline is CanvasText (measured at 7:1 and 3:1 in a light and a dark forced scheme); the drop line stands on the edge the route lands against, above on a move up and below on a move down; the route drag takes no Escape of its own, by the one-dispatcher rule (CORE-12.A5, for the owner's review): the shell's Escape clears the selection and a release outside the list abandons the drag.
- 2026-12-06 — The owner reviewed and kept CORE-12.A1 to A5 (outside chat, about 15:45 UTC); A5's undo, Escape for a held drag through the shell's dispatcher, is a wish of its own, "noted for upgrade" in his words.
- 2026-12-06 — Stage 1 after Codex's round 6: a route's press belongs to the project's opening and the routes' order it began in; another project opened (even a copy with the same ids), an Undo or a Redo, a move or a route added or taken away gives it up, its pointer let go, and its release moves nothing and says "Route not moved: the route list changed during the drag"; while a press is held both move buttons are off, described by a visible line that says why, and Alt with an arrow key says the route was not moved; a cancelled press owes no click, and a click owed nothing belongs to its own pointer and row, forgotten at the next pointerdown or keydown or after a second, so an assistive technology's activation of a route is never swallowed. The drag's own review also gives up a press whose capture is lost or whose pointer presses again unheard, keeps the press in one place the handlers read, and gives focus to the pressed row when the buttons turn off under it.
- 2026-12-06 — Stage 1 after Codex's round 7: a held route press is given up at any change to the project, whatever it touches (an Undo or a Redo that keeps the routes' order, a gesture's move, an Open of the same project included), so its release moves nothing and says the list changed; a click no pointer made (an assistive technology's, a key's, a script's) is owed nothing and always chooses its route, and only the owing pointer's own click spends a debt. Covered by route-order-by-pointer's steps 11 and 12, each red alone under a plant.
- 2026-12-06 — #222's CI was red on Linux from round 2 on, unseen while the landing tool passed the local gate: a selection left across the route rows let the browser start a text drag that cancelled a route's drag (rows now select no text and start no native drag), and the swipe keep now sends the fingers' CDP touch events.
- 2026-12-06 — Parked by a drive: seven rounds of the second check
  without an approval; its work is on core-12/stage-1 at 248926c, and
  nothing of it has shipped.
- 2026-12-07 — Since the park, core-12/stage-1 has moved on from the kept
  checkpoint 248926c to 48a2d67, three commits outside it for PR #222's
  Linux CI: a route row selects no text and starts no native drag, and the
  touch-swipe keep uses the fingers' own touch events. GitHub's Verify
  workflow passed at 48a2d67 on both runs (47727000084, push, and
  47727005149, pull request, 7 Dec 2026). Any further check is of that head.
  The owner merges this notice himself, the decision of this date.
- 2026-12-07 — The owner's answer to the park, whose notice is on main as
  74d324d: "Grant two more checks" (the drive chat, about 12:15 UTC).
  Stage 1's second check has two rounds past its seven. The landing tool
  lands this answer, his word of this date, in its decision entry.
- 2026-12-07 — Taken up again on the owner's two further checks: main merged
  into core-12/stage-1 (the parking notice and his answer), main's copy of
  the record kept, with stage 1's own CI decision, Notes line and Now put
  back; round 8 of the second check is next, of nine.
- 2026-12-07 — Stage 1 after Codex's round 8: a route's drop counts only
  where the list itself is under the pointer, so a release over Help's
  dialog, opened during the drag, moves nothing; a Shift run starts at a
  fixed anchor, so Shift the other way shrinks it; F2 again on the stop
  being renamed goes back to its field, the draft kept. Round 9, the last
  the owner granted, is next.
- 2026-12-07 — Before round 9, on the owner's word "ask codex for every
  finding, not just the top few", an extra read-only check of bfd7de7,
  uncounted, on gpt-6.2-sol and gpt-6-astra ("try both"); sol, finding
  more, is kept for the drive's extra checks. Its fixes are in the decision
  of this date; round 9 is next, on the head that carries them.
- 2026-12-07 — Round 9 of 9 asked for changes (four findings) and the
  landing tool stopped; the owner chose "Reset the count (Recommended)",
  removing the landing record himself, so the count begins again with no
  park. The four are fixed in the decision of this date.
- 2026-12-08 — Round 1 of the count begun again asked that a rename be
  measured as Save writes it, escapes included; done, in the decision of
  this date.
- 2026-12-08 — Round 2 of that count: Select all on the preview no longer
  keeps the list's old anchor, the rename field is a text area that keeps
  a label's line breaks, Tab leaves the route list from a moved row, and a
  focused row's drag shows; in the decision of this date.
- 2026-12-08 — Round 3 of that count: the anchor is set aside however
  focus leaves the lists, a New line button gives a label's line break
  without Shift+Enter, and a label keeps its own line endings; in the
  decision of this date.
- 2026-12-08 — Round 4 of that count: no blank line lost beside a lone
  CR, the anchor set aside when focus goes to nothing, and the rename's
  problem asked again at each change while it shows; in the decision of
  this date.
- 2026-12-08 — Round 5 of that count, the first on gpt-6-astra at max
  effort: the draft opens with LF endings, so New line lands at its
  caret, and untouched lines keep their endings; a label's drawn line
  breaks are wish CORE-12.5; in the decision of this date.
- 2026-12-09 — Stage 3, built ahead of the drive: the scene panel, with
  Background and Timing under Settings and Video export under Export,
  ten controls of the kit's; a number field's refusal described and said
  in the status region, the switch's drawn, and typed text dropped when
  another project opens, on the owner's answers; assumptions A6 to A22,
  wish CORE-12.7, and FINDING-272 (the preview's line under a pixel
  wide) open, the owner's, in the decision of this date.
- 2026-12-09 — FINDING-272 answered and built: in the editor's preview
  alone the route's line, and its hover redraw, is drawn no thinner than
  1.5 CSS pixels, told by a pixel ratio only the preview passes, on the
  owner's answers to FINDING-272 and FINDING-273; the frame's three
  columns stand; assumptions A23 and A24, in the decision of this date.
- 2026-12-10 — Drive 4 closes stage 3 for its landing, on the owner's
  answers of 8 and 9 Dec 2026, quoted word for word: round 6's named
  limits, "On CORE-12 stage 3 (Recommended)", so wish CORE-12.6 is
  written and CORE-06.1, met by stage 1's rename, is retired; the race
  mend, "With stage 3 (Recommended)"; the gate's lint step, "One-line
  change (Recommended)", so `tests/a11y/project.mjs` lints only the
  JSX and TSX files under `src/`, an accessibility lint run before and
  after crediting the same rows over the same JSX and TSX files.
- 2026-12-10 — Stage 3's round 1 of 7 (Codex gpt-6-astra, max): revise,
  two findings mended, each test red alone under a planted fault: a
  number field leaves Enter and Escape to a composing input method
  (`fieldKeyAct`), and only the pressing pointer ends a slider's press
  (`watchRelease`); the four sections' props documented; the sliders'
  visible values and spoken refusals are wishes CORE-12.8 and CORE-12.9;
  long lines stay with STACK-04.3.
- 2026-12-10 — The owner reviewed CORE-12.A6 to A24 with CORE-09's (the lane's `ASSUMPTION-REVIEW-2026-12-10.md`; decisions, "The owner reviews 43 assumptions"). A13, verbatim: "Object: speak it (Recommended)": the next stage speaks the switch's refusal through the announcer (`SettingSwitch.tsx`), the rest of A13 standing. A6: "Accept, add a wish (Recommended)", wish CORE-12.12. The rest accepted.
- 2026-12-10 — Stage 4 built unmounted (sub-chat 279, on 278's design):
  the route panel draws Line and Lead for the selected route, keyed by
  its id, ten controls on a new route; the head's colour offers "Line's
  colour" first, one undo step over two fields; the route's settings
  share the scene's Open count. Walked under a local mount: two mended
  (focus under StrictMode, the trail slider's track at 320 px), one for
  the owner (Undo and Redo on a choice, wish CORE-12.16 drafted).
- 2026-12-11 — Stage 4 mounted (sub-chat 280): the route panel above the
  scene's in App.tsx's `panels` slot, its accessibility entries and
  coverage rows, the decision entry with CORE-12.A25 to A42 and wishes
  CORE-12.13 to CORE-12.17 (279's drafts, renumbered past main's
  CORE-12.12). On the owner's objection to A13, the switch says its
  refusal once through the panel's announcer (A40 to A42). The owner's
  answers of 10 Dec, verbatim: on the count, "Keep 10, settle at stage 5
  (Recommended)"; on W-3, "Wish, as drafted (Recommended)" (CORE-12.16).
- 2026-12-13 — Stage 4 landed as `604a9c5` (#251; Codex gpt-6-astra
  round 5 of 7: approve). Its squash title says "every kit control's
  refusal shown and said", which overstates: the two sliders, Width and
  Trail length, still discard a refusal, neither shown nor said
  (CORE-12.A55, wish CORE-12.9), as round 5 named. The owner reviewed
  CORE-12.A25 to A58; A30 gains wish CORE-12.30; in the decision of this
  date. The archive run of this date brings the live decisions to the
  budget, as CORE-12.A51 and wish CORE-12.21 ask.
- 2026-12-13 — The record change's Codex round 1 of 7 (#252, approve)
  named limits, answered here: wish CORE-12.21 is met by that change's
  archive run (`df3dbbd`, 47 to 45 live decisions) and is retired; wish
  CORE-12.30 left .29 unused, and is not renumbered, as an ID is never
  issued twice; the owner's words for the review, quoted in the decision
  of this date, are, on A48, "Object: speak it in stage 5 (Recommended)",
  on A30, "Accept, add a wish (Recommended)", on A43, "Accept
  (Recommended)", and for A53 to A58, "Accept all six (Recommended)".
  The rest are wish CORE-12.31.
- 2026-12-14 — Stage 5a built (sub-chat 291, `c4997f5`, `ca13adf`):
  the stop panel after the route panel, Marker, Label appearance and
  Pause, "As route" and Reset to route; CORE-12.A59 to A87 in the
  decision of this date, A78 and A79 where it differs from the design.
- 2026-12-15 — Codex round 1 of stage 5a (sub-chat 292): the stop
  panel's settings were keyed by stop ids joined with a line break, so
  stops "a" and "b" shared settings with a stop "a\nb" (blocking); the
  key is now JSON's. Reset to route now gives up a number field's typed
  text and its refusal. Its other named limits are wishes CORE-12.32 to
  .37; the owner's review of A59 to A87 and DEF-102.A1 to A3 is the
  decision of this date.
- 2026-12-15 — Stage 5a landed as `73d51b1` (#261; Codex gpt-6-astra round 2 of
  7: approve; CI passed). Its new named limits, all from Codex's round 2 of
  stage 5a (#261), are wishes CORE-12.38 to .47, each one line of at most 80
  characters, since the ledger's wish grammar takes no wrapped line; their
  detail is here. CORE-12.38: typing the inherited Marker size, or choosing the
  inherited swatch, cannot pin that value as the stop's own; another value must
  be chosen first (`src/editor/kit/controls.ts`,
  `src/editor/kit/SettingColour.tsx`). CORE-12.39: a choice's or a colour's
  refusal stays shown after a Reset to route that worked, their own error state
  not following the kit's `resets()` count (`src/editor/kit/SettingChoice.tsx`,
  `src/editor/kit/SettingColour.tsx`). CORE-12.40: a Reset that changes nothing
  still raises the reset count for a moment, so a field may drop its typed text
  though `changed` is false; the panel hides Reset then
  (`src/editor/shell/settings.ts`, `reset`). CORE-12.41: Pause's precision
  tolerance takes 1.0000000001 s and stores 1 s, where CORE-12.A70 refuses
  anything finer than a millisecond (`src/editor/shell/settings.ts`).
  CORE-12.42: Marker colour stays active for a picture marker, where moving
  between the plain swatches shows no change
  (`src/features/markers/editor/MarkerSection.tsx`). CORE-12.43: Marker turns
  and Marker angle stay offered for the styles that are not a picture, whose
  drawing ignores them (`src/features/markers/editor/MarkerSection.tsx`).
  CORE-12.44: Marker rotation and angle say "As route" and offer Reset to route,
  but the route has no such settings and they fall back to fixed values
  (`src/editor/panels/stopLooks.ts`). CORE-12.45: no test saves and reopens the
  stop panel's authored values at their limits, so criterion 5 has no stop-panel
  round-trip evidence (`src/editor/panels/stopSections.test.ts`). CORE-12.46:
  stage 5a's new shared pieces (`ResetToRoute`, `asRoute`, `resets()`,
  `stopFittedOf`) went in without the abstraction plan's §16.1 answered as §16.4
  asks. CORE-12.47: stage 5a added source lines past the house's 120 characters
  (`src/editor/kit/SettingColour.tsx`, `src/features/catalogue.editor.ts`, the
  added tests). The rest of #261's limits extend CORE-12.8, .9, .16, .18, .22,
  .23, .27 and .32 to .37, with no new line. Stage 5b closes .39, .40, .41, .45
  (if its test fits), .46 and .47 in its later commits, which retire them. The
  owner handed 5b to the next drive: "Hand 5b to a drive 11 (Recommended)". This
  record, first #262, did not land (Codex round 1: the 6 Dec grant does not
  cover a record-only change to an open item); the owner chose "Fold it into
  5b's landing (Recommended)", so it lands with stage 5b. The decision for the
  hand-off and the fold is stage 5b's entry.
- 2026-12-16 — Stage 5b built by sub-chat 293 on core-12/stage-5b (its
  decision entry, Stage 5b: Label in the stop panel): Label in the first
  view and its seven in More stop settings, as the labels' own editor part,
  with criterion 5's round trip for the stop panel. It closes wishes
  CORE-12.39, .40, .41, .45, .46 and .47, retired in that entry; #261's other
  limits, CORE-12.38, .42, .43 and .44, are not mended and stay wish lines.
  CORE-12.48: Label text colour offers Near black and the Okabe-Ito eight, so
  on a dark Label background white text is not offered, only the eight's
  lighter colours, such as yellow and sky blue (REVIEW-293, its second
  should-fix; `TEXT_SWATCHES` in `src/features/labels/editor/LabelSection.tsx`;
  CORE-12.A88). No criterion is ticked here: criterion 3 is met for Marker and
  Label in substance, left for the landing and Codex's review to judge.
- 2026-12-16 — Stage 5b landed as `75037a3` (#263; Codex gpt-6-astra round 2
  of 7: approve; CI passed). The owner accepted CORE-12.A88 to A91 and chose
  White in Label's text colour for stage 6 (the decision of this date). His
  word folded #263's round 1 limits and the decisions archive into stage 6's
  first commit: the archive ran once, 51 live entries to 45; the new limits
  are wishes CORE-12.49 to .57, the rest extending CORE-12.8, .9, .18, .22,
  .23, .32 to .38 and .48. CORE-12.49: Label width reads "of the picture’s
  width" (`widthWords`), but the drawing measures the video frame, which is
  not the picture when the background is letterboxed or zoomed.
  CORE-12.50: Opacity's readout rounds a stored value: a project holding
  0.854 reads "85%" and keeps 0.854. CORE-12.51, retired here: the Note
  above on CORE-12.48 said no light text is offered and that a v3 project's
  white text could not be picked again; the eight hold yellow and sky blue,
  and v4 opens no v3 project, so the Note is mended. CORE-12.52: the stop
  panel's round trip (`src/editor/panels/stop.authorable.test.ts`) skips
  Marker picture and the route-only Marker paths (Marker shows, the colour
  that follows), so it covers less than every stop-panel control.
  CORE-12.53: `project/a11y/coverage.json` leaves Label's four sliders'
  pointer edits untested. CORE-12.54: 5b's §16.1 assessment (the decision
  Stage 5b: Label in the stop panel) leaves question 8, whether duplication
  is safer, unanswered. CORE-12.55: 5b added 26 lines over the house's 120
  characters to `tests/a11y/project.mjs`, up to 183. CORE-12.56: the
  landing's squash took the last commit's message, "Record-only" and
  "Nothing in the app changes", not one for the whole change, so it gives
  no What to try for Label's controls. CORE-12.57: the journey
  route-panel-route-change failed once in main's Verify (run 49723831690,
  attempt 1) on a tree that passed elsewhere: its 2.4.3 check found focus on
  the panel's line after Undo took the route away; a check that does not
  always give the same answer (the lane's
  DRIVE-11-PROBE/verify-75037a3-attempt1-failure.txt).
- 2026-12-16 — Stage 6 built by sub-chat 294 for drive 11, on the branch
  core-12/stage-6 over `a574e45`: `a17480d` (5b's folds), `7035f99` (White in
  Label's text colour, after "Near black"; CORE-12.48 retired), `998b5ec`,
  `22c795e` and `4ed1bbf` (D324; the last, the cold review's mends). D324,
  the owner's answer of 4 Dec 2026, word for word: "Move along its route"
  (he first asked "what do you reccomend?", then chose
  option A). The points list shows a route's points in travel order, each
  named by its row, as the stop panel now names it; Alt with an arrow, a drag
  along the run (by the grip on touch) or "Move point up" and "Move point
  down" move the chosen point along its own run, one undo step, by
  relabelling it with its run neighbour in the lines' ends, the lead's start
  and the marks (`src/core/model/commands/order.ts`); a fork or join, or a
  point beside one, does not move and the list says why. The route list's
  press and drag moved into `src/editor/lists/rowPress.ts`, which both lists
  use, and `4ed1bbf` then changed it for both (`within`, `pressOrphaned`,
  `sameDrop`, `pressed()` reading the live hold). Three journeys,
  point-order-by-keys, point-move-refusal-said and point-order-by-pointer;
  seven plants, each red alone, in the lane's PROBE-294/plants (the seventh,
  pf-held-press-stuck, from `4ed1bbf`). CORE-12.55 retired by `22c795e`
  (the 26 long lines wrapped); CORE-12.54 retired by the decision of this
  date, which answers §16.4's review after one wave and writes CORE-12.A92
  to A95. Criterion 1 is ticked: the route list's half since stage 1, the
  points list's now.
- 2026-12-16 — Stage 6, Codex round 1 ("revise"): a join the lead reaches by
  one arm only (`A → B ← C`) moved. Sub-chat 296 counts every line into and
  out of a point, whatever the lead reaches, so it refuses as a join; a
  property keeps every line from an unreached point where it was. The round's
  named limits: the record's §16 note mended; CORE-12.58 to 61 written; the
  move refusals' queue extends CORE-12.28. CORE-12.58: the points list
  (`src/editor/lists/Lists.tsx`, `travelOf`) keeps each point's run
  (`runSpan`) once asked, as long as its route object lives, so visiting
  every point of a 10,000-point chain holds about 99,990,000 point
  references. CORE-12.59: the row press (`src/editor/lists/rowPress.ts`,
  `onPointerMove`) does not ask where a touch began, so a finger's move of
  4 px from a point row's name reaches the drop unless the browser's panning
  cancels it first; CORE-12.A95's grip-only drag rests on that cancelling.
  CORE-12.60: the points list's grip (`Lists.tsx`, `.rp-list-grip`, ⋮⋮) is
  unpadded text, with no measured 44×44 target and no recorded 2.5.5
  exception for the Move point buttons that do the same. CORE-12.61:
  `project/archive-index.md` has lines past the house's 80 characters
  (three at 17 Dec); `tools/archive.mjs` writes them, and sub-chat 296 was
  ruled out of `tools/`.
- 2026-12-17 — Stage 7, the review of #266's small points (the lane's
  FABLE-REVIEW-266.md, findings 4, 6 and 7), records and comments only.
  Mended: `rowPress.ts`'s header and D324's Rationale no longer say the
  press moved unchanged (`4ed1bbf` changed it); D324 and stage 6's Note
  count seven plants and name `4ed1bbf`; CORE-12.58 to .61 have their
  detail above; `order.test.ts`'s comment names `D > B`, the line drawn;
  `tests/a11y/project.mjs`'s swipe comment says a finger drags a point by
  its grip. Not mended, a wish line each: CORE-12.62, no journey drags a
  point's grip by touch (point-order-by-pointer presses with the mouse in
  `openForked`, and the review reads the touch project as marking such a
  journey not run), so `touch-action: none` on the grip (`listLook.css`)
  and CORE-12.A95 have no browser proof; CORE-12.63, the drag journeys move
  Stop 2 one place down beside a fork only, none upwards, two places or at
  a join, so the drop's wiring in `Lists.tsx` is proved there alone (the
  model and list tests cover all three). The Now is left to the stage's
  record.
- 2026-12-17 — Stage 7, the close (sub-chat 300; the decision of this date,
  Stage 7, the close). D332 built (`405b194`): under 50rem the preview and
  its play bar come before the lists. The ticks and what each rests on:
  2, `catalogue.editor.test.ts` and the panels' tests (the lane's
  `EVIDENCE-297-core-12.md`); 3, `StopPanel.test.ts`, `stopSections.test.ts`,
  `asRoute.test.ts`, `ResetToRoute.test.ts` and the journey
  stop-panel-own-reset; 4, `headColour.test.ts`, `LeadSection.test.ts` and
  the journey route-panel-follow-pick; 5,
  `src/editor/panels/panels.authorable.test.ts` (`51aaaa1`, a plant red
  alone); 6, M5 counted on the built page, 15 v4's way and 50 v3's
  (`fdd277f`), on the owner's "Show both figures (Recommended)", and DEF-88
  by the journey stop-panel-same-however-chosen (`d6c5623`, a plant red); 8,
  DEF-54, DEF-55 and INTAKE.2 by their tests and journeys, DEF-88 above,
  DEF-32.1 met by points-select-by-pointer's focus step (`3917b89`, a plant
  red), DEF-13.2 by points-select-by-keys, DEF-73 passed by analogy
  (`order.test.ts`; the owner's to accept, else 8 is unticked), and UI-06's
  findings read: J-06 by `lists.test.ts`, B-13 on the stylesheet
  (CORE-12.A101), B-06 set aside for now on the owner's "With the six
  controls (Recommended)", to CORE-19. Not ticked: 7, since stage 7's D332
  files (`src/editor/shell/Frame.tsx`, its test, `frameLook.css`) and
  `tests/architecture/measures.test.mjs` are outside its list, widened here
  by name on "Add them all (Recommended)" for the files his answer named;
  9, the published page is proved only after the merge; 10, the gate, CI
  and Codex's review are the drive's. Each journey ran alone by `--grep`;
  the whole gate and the whole accessibility run were not run in the stage.
- 2026-12-17 — Closed in the record, record only, after stage 7 landed. The
  landings, each by `tools/land.mjs` with Codex gpt-6-astra's approval and CI
  passed on its head unless named: stage 2 `9b1090a` (#221, merged on GitHub
  before the landing tool, CI passed, Codex's reviews 245 and 247 in the Notes
  above), stage 1 `f110ba4` (#222, round 6 of 9), stage 3 `91685b3` (#240, round
  2 of 7), stage 4 `604a9c5` (#251, round 5), stage 5a `73d51b1` (#261, round
  2), stage 5b `75037a3` (#263, round 2), stage 6 `76f12b7` (#266, round 2) and
  stage 7 `d074b3f` (#268, round 1; CI passed on its head `c3b40f0`, runs
  49992531260 and 49992534400); and four record-only landings, `74d324d` (#231),
  `356f7bf` (#232), `ad2abaa` (#241) and `df3dbbd` (#252). Criterion 7, checked
  path by path: the twelve landings change 100 paths outside `project/`, each in
  its list but four, stage 7's `Frame.tsx`, `Frame.test.ts`, `frameLook.css` and
  `measures.test.mjs`, written in on the owner's answer by card at 17:03 UTC on
  17 Dec 2026, "Accept all and close (Recommended)"; `tests/a11y/project.mjs`
  stands under criterion 9's shared files;
  `src/features/catalogue.editor.test.ts` (40 lines in `604a9c5`) under "each
  with its tests"; `tests/a11y/helpers.ts` (D330's state-cue pin, 6 lines in
  `f110ba4`) outside the list by D330's own ruling, the orchestrator's, standing
  unless the owner objects. Criterion 8, the held lines of the plan's §16 for
  this item, each passed or weighed: DEF-54 and DEF-55 (`order.test.ts`,
  `lists.test.ts` and the journeys point-order-by-keys and
  point-move-refusal-said), DEF-88 (the journey stop-panel-same-however-chosen),
  DEF-32.1 (points-select-by-pointer's focus step), DEF-13.2
  (points-select-by-keys) and INTAKE.2 (criterion 1) passed; DEF-73 passed by
  analogy, v4 having no Leg card and the travel order keeping each run together
  (`order.test.ts`), on the same answer, which also accepts CORE-12.A98 to A101;
  D277's two debts, DEF-42.1's page half by `sceneRebuild.test.ts` and one
  slider for one setting by `fittedOf` (`sections.ts`); UI-06 read, J-06 and
  B-13 checked, B-06 to CORE-19. Criterion 10: every stage approved and CI
  passed as above; `node tools/check.mjs` and `--commit HEAD` at `d074b3f`, 0
  failures, 15 warnings. Criterion 9: the published page was opened by the lead
  at 08:50 UTC on 17 Dec 2026 in a fresh Chromium, preview 44, built from
  `d074b3f` (the lane's PROBE-LEAD/published-44/): three clicks drew Stops 1 to
  3; Move point down moved the first and Undo took it back; after "Set lead
  start" on the middle stop the first row's two buttons were off and the line
  gave the unreached point as the reason; Shift-click chose two and a
  Command-click kept focus on its row; Play ran; at 412 px the preview stood
  before the lists, on screen and in the page's order, and after them again at
  1,280; a second visit offered the session and restored its route; no error in
  the console and no failed request. Stage 5a's #261 carried no `## What to
  try`, neither in its body nor in `73d51b1`'s message, a lapse; the section
  above covers its controls. Codex's named limits on #268 (the lane's
  DRIVE-12-PROBE/land-7-r1.log): criterion 7's four files and DEF-73, above;
  D324's line on a point beside a branch, corrected in the decision of this
  date; the live decisions over 45, archived to 45 on his card of 17 Dec 2026,
  "Archive the four oldest (Recommended)"; record text past 80, wrapped here
  where its grammar allows a wrap; the round trip without Marker picture and the
  route's Marker controls, wish CORE-12.52; the panels' fixture writing two
  values a fresh project's controls do not offer (white Line colour, a custom
  head), wish CORE-12.64; a rename's draft, caret and composition across the
  breakpoint untested, wish CORE-12.65; the v3 count of 50 a dated constant in
  `scripts/measures.mjs` that its test checks and nothing counts again, so a
  change to v3's count goes unseen; three test-only points to CORE-19's Notes.
  Owed and not built here: v3's "None" line colour (D308, wish CORE-13.8),
  promised with this item's line panel, now a criterion of CORE-19 on his card
  of 17 Dec 2026, "Add it to CORE-19 (Recommended)".
- 2026-12-17 — Corrected after Codex's review of the close (#269): the line
  above that the section covers stage 5a's controls is wrong. `## What to try`
  gives no steps for the stop panel's Marker, Label, Pause or Reset to route;
  CORE-19, which changes Marker, gives them.
- 2026-12-17 — Corrected after Codex's review of GATE-07 (#270): CORE-19 holds
  no `## What to try` yet; it is to give those steps when it lands.
- 2026-12-23 — Wish CORE-12.28 — retired — paid under CORE-08 for a stop's
  rename and "Finish renaming ... first"; the lists' other refusals and the
  transport's "nothing to play" are now in wish CORE-08.5.
