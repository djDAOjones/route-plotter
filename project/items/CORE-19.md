# CORE-19 — The six untrue controls and the sliders' number

## Intent

Six of CORE-12's controls say or offer something the drawing does not do,
and the settings sliders show their value only at their ends and to a
screen reader. An author who moves Trail length past 80%, Tint past 60%, or
Marker turns on a plain marker sees words change and nothing drawn change.
This item makes each of the six true and gives every slider its number, as
one short piece of work right after CORE-12, on the owner's answers by card
of 17 Dec 2026, word for word: on the six, "Right after stage 7
(Recommended)"; on the sliders' number (B-06), "With the six controls
(Recommended)".

## Acceptance criteria

- [x] Marker turns and Marker angle are offered only where the drawing uses them
  (wish CORE-12.43). `46667fc`, MarkerSection.test.ts "Marker turns only
  while the marker is your own picture"; since Codex's round 1, nowhere while
  the preview draws a picture marker as a dot (CORE-19.A18): `2d881fb`,
  MarkerSection.test.ts "no Marker turns or angle while the preview draws no
  marker picture" and markersModule.test.ts "as the preview asks, with no
  pictures handed in, a picture stop draws the same whatever its turn".
- [x] Marker turns and Marker angle on a stop say "As route" and offer Reset to
  route only if the route has such a setting (wish CORE-12.44). The route has
  none: `d8d2e9f`, stopSections.test.ts "Marker turns and Marker angle show
  their real value: Fixed and 0° when empty".
- [x] Trail length's range or words say what is drawn past 80% of the way walked
  (wish CORE-12.25). The range ends at 80%: `cd534ab`, LineSection.test.ts
  (end "80%") and open.test.ts "the check alone ... refuses Trail length 81%";
  saved values lowered, `bcfdd94`, open.test.ts and recovery.test.ts.
- [x] Tint's range or words say what is drawn past 60% (wish CORE-12.10). The
  range ends at 60% either way: `e0186ba`, BackgroundSection.test.ts ("60%
  darker") and open.test.ts (Tint 61% refused, 100% lowered to 60%).
- [x] Head colour and Marker colour are true of what is drawn for picture heads
  and markers (wishes CORE-12.26, CORE-12.42). No caller hands pictures in
  (`src/player/compose.ts` :234, `src/editor/shell/previewLogic.ts` :34-35),
  so a picture head is a dot in Head colour (`src/features/lead/draw/lead.ts`
  :39, :62-63) and a picture marker a dot in Marker colour
  (`src/features/markers/draw/markers.ts` :53, :94-99); no change, the wishes
  carried to CORE-13.4.
- [x] Every setting slider shows the value it holds, tied to it by
  `aria-describedby` (UI-06 B-06, wish CORE-12.8). `9027f3d`,
  settingControls.test.ts "a slider's readout > is shown after the label,
  outside it, and describes the slider".
- [x] An author can give one stretch of a route's line v3's "None" colour, which
  hides it; it is drawn, saved and opened so (D308, wish CORE-13.8).
  `a3ab76f`, save.test.ts "a hidden line saves as `none`" and
  leadModule.test.ts "no head along a hidden line"; `55cd770`, menu.test.ts
  "Hide line hides that line alone"; `df4488e`, LineStopSection.test.ts;
  a long "Line to …" wraps at 320 CSS px, `6d321b5`, the a11y state
  stop-panel-line-long.
- [x] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.
  `ffc9255` (#275): its `Verify: tools/land.mjs` and `Checked:` lines, Codex's
  round 2 approving bb6fe69; CI on `main`, Verify run 50732985777, passed.

## What to try

1. Click the preview three times to draw Stop 1, Stop 2 and Stop 3. Choose
   Stop 2 and open "More stop settings": Marker size is there, Marker turns
   is not, as a dot never turns. On a stop whose marker is your own picture,
   from a project saved with one (no control adds a picture yet), Marker turns
   is not there either: a line in its place says the preview shows that
   picture as a dot for now, and a dot does not turn.
2. In the route panel set Appearance to Trail: Trail length's track ends at
   "80%", and its number shows after its name. With nothing chosen, move
   Tint to either end: its number reads "60% darker" or "60% lighter".
3. Every slider shows its number after its name, and it changes as you move
   it.
4. Before this lands, in the current preview set Trail length to 400% and Tint
   to 100% darker. After it lands, open the new preview in the same browser
   and take back the work it offers: it opens, Trail length at 80%, Tint at
   60% darker.
5. Right-click a line between two stops: the menu reads "Make line two-way",
   "Reverse line", "Hide line". Choose "Hide line" and play: no line and no
   moving head along that stretch, and the route takes as long as before.
   Right-click the same place, choose "Show line": it is back, in the route's
   colour.
6. Choose Stop 1 alone: the stop panel shows a switch "Line to Stop 2", on.
   Turn it off: that stretch hides. Undo turns it on again.
7. Choose Stop 2. Set Marker to Square: the marker changes and "Reset to
   route" appears under it. Set Label to On, then type 601 in Pause and press
   Enter: refused, with words saying a pause is 0 to 600 seconds. Press
   "Reset to route" under Marker: back to Dot, the button gone.
8. Give Stop 2 a long label, such as "University of Nottingham School of
   Geography field trip meeting point", choose Stop 1 and narrow the window to
   a phone's width: the switch "Line to Stop 2, …" wraps inside the panel,
   with no sideways scroll, its "On" beside the track.

## Now

Updated: 2026-12-27

Next step: None.

Open question: None.

## Context and sources

- [CORE-12](./CORE-12.md) (stage 7's Notes, 2026-12-17)
- [The decisions](../decisions.md): CORE-12, "Stage 7, the close"; CORE-19
  (D333, 2026-12-18)
- [The wish-list](../wish-list.md): CORE-12.8, .10, .25, .26, .42, .43, .44
  and CORE-13.8
- reviews/ui-06-gui-review-2026-10-08.md (B-06)
- src/features/markers/editor/MarkerSection.tsx, src/editor/panels/stopLooks.ts
- src/features/line/editor/LineSection.tsx,
  src/features/background/editor/BackgroundSection.tsx
- src/features/lead/editor/LeadSection.tsx, src/editor/kit/SettingSlider.tsx

## Notes

- 2026-12-17 — Filed by CORE-12 stage 7 (sub-chat 300) on the owner's two
  answers quoted in the Intent; the number is the next free after CORE-18.
  CORE-12 closes with B-06 set aside for now.
- 2026-12-17 — From Codex's review of CORE-12 stage 7 (#268, round 1, the
  lane's DRIVE-12-PROBE/land-7-r1.log), for the next code change in these
  files, tests only: DEF-88's journey stop-panel-same-however-chosen
  (`tests/a11y/project.mjs`) chooses two stops with the same settings, so it
  could pass on stale values; give the second stop other values and see it
  fail on a planted fault.
- 2026-12-17 — From the same review:
  `src/editor/panels/panels.authorable.test.ts` uses double quotes against
  the house's single quotes, and `lists.test.ts` (line 810) and
  `Frame.test.ts` (line 145) import after the tests begin, against the rule
  that every import stands at the top.
- 2026-12-17 — From the same review: seven lines stage 7 added to
  `tests/a11y/project.mjs` run past the house's 120 characters.
- 2026-12-17 — The owner's answers by card at 17:03 UTC, word for word. On the
  controls, "Yes, start it next (Recommended)": Marker turns and Marker angle
  show their real value, with no "As route" and no reset that does nothing;
  Trail length stops at 80% and Tint at 60%; every slider shows its number;
  saved work with a value past a new limit is lowered on opening, or he is
  asked first if that is not small. On v3's "None" line colour, "Add it to
  CORE-19 (Recommended)", the criterion above; v3 set it leg by leg, and hid
  the head there too (`v3/src/services/RenderingService.js` :2023), while a
  stretch's own colour in v4 is saved and drawn but set by no control, so
  where it is offered is asked before it is built. He was told that Head colour
  and Marker colour are true of what is drawn today, a dot in that colour, so
  four controls need mending, not six; they are looked at again when pictures
  are drawn (wish CORE-13.4).
- 2026-12-17 — `## What to try` also gives steps for the stop panel's Marker,
  Label, Pause and Reset to route, which CORE-12's did not (Codex at #269).
- 2026-12-17 — After Codex's review of GATE-07 (#270): the `## What to try` the
  note above asks for is still to be written. Tests only, with the points from
  #268: in `tests/architecture/a11y-workers.test.mjs`, lines 1, 3 and 19 run
  past 120 characters and line 26 uses double quotes.
- 2026-12-18 — Built by sub-chat 302 in ten commits on its branch, each test
  seen red first (the lane's STATUS-302-core-19.md), Codex's three test
  points and the #270 points among them (`552ab24`); the decision CORE-19,
  D333, with assumptions CORE-19.A1 to A17. Saved work is lowered silently on
  opening; the card's "or you're asked first if it's not small" is not built
  (A5, wish CORE-19.1). `## What to try` above gives the stop panel's Marker,
  Label, Pause and Reset to route (step 7).
- 2026-12-21 — Codex's round 1 on #275 (verdict revise, floor no; the lane's
  CODEX-CORE-19-round-1.md), mended by sub-chat 307 in five commits and the
  record: the two blocking findings, a long "Line to …" that would not wrap at
  320 CSS px (`6d321b5`) and Marker turns over a picture the preview draws as a
  dot (`2d881fb`, CORE-19.A18); and the named limits: the switches' quadratic
  read (`873d175`), `LineWay` declared once (`873d175`), the 120-character lines
  (`6ad8c19`), focus handed on when an Undo takes a focused switch away
  (`38ec744`, CORE-19.A19), the mixed-style test, GATE-07.4 struck and D333's
  §16.1 paragraph. Found on the way, not mended here: Codex's own long stop name
  on three lines in the Points list leaves its row 2 px shorter than its
  content, which spills over the row above, so the a11y focus check reads that
  row as partly hidden (2.4.12); the new state names the stop more briefly, and
  the lane's HANDOVER-307 hands the fault to the lead.
- 2026-12-27 — Closed in the record, record only; nothing in the app changes. It
  landed as `ffc9255` (#275) on 21 Dec 2026, Codex's round 2 approving, and this
  close was left undone, so the progress page went on showing it in progress.
  The owner asked by chat on 27 Dec 2026, of that page: "appears stuck for some
  items, can you fix". His words still in force: "Keep all three (Recommended)",
  18 Dec 2026, to silent lowering (A5), Show line in the route's colour (A14)
  and a line past a fork hidden by right-click alone (A15). Wishes CORE-19.1 to
  CORE-19.9 stay open.
- 2026-12-28 — On this item's commit of pull request 312, ba2fc757, whose
  message cannot be changed. Its `Verify:` line says "0 failures" and leaves out the
  checker's warnings; the lines that track them are GATE-01.2, CORE-07.3,
  TST-18.2 and GATE-07.2. It names claude-opus-5-6 without its effort: the app's
  record of that chat showed xhigh at 12:58 on 27 Dec 2026; whether it was so at
  the commit is not shown.
- 2026-12-28 — Left out of the closing note, and still in force: to CORE-19.A18,
  A19 and A20 the owner answered by card, 21 Dec 2026, "Accept all three
  (Recommended)" (CORE-20's entry of that date).
