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

- [ ] Marker turns and Marker angle are offered only where the drawing uses them
  (wish CORE-12.43).
- [ ] Marker turns and Marker angle on a stop say "As route" and offer Reset to
  route only if the route has such a setting (wish CORE-12.44).
- [ ] Trail length's range or words say what is drawn past 80% of the way walked
  (wish CORE-12.25).
- [ ] Tint's range or words say what is drawn past 60% (wish CORE-12.10).
- [ ] Head colour and Marker colour are true of what is drawn for picture heads
  and markers (wishes CORE-12.26, CORE-12.42).
- [ ] Every setting slider shows the value it holds, tied to it by
  `aria-describedby` (UI-06 B-06, wish CORE-12.8).
- [ ] An author can give one stretch of a route's line v3's "None" colour, which
  hides it; it is drawn, saved and opened so (D308, wish CORE-13.8).
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-17

Next step: build in its own worktree cut from main, on the owner's answers of
17 Dec 2026 in the Notes.

Open question: Owner: where is "None" offered? v4's Line panel colours the whole
route, and no panel sets one stretch's own colour (Notes).

## Context and sources

- [CORE-12](./CORE-12.md) (stage 7's Notes, 2026-12-17)
- [The decisions](../decisions.md): CORE-12, "Stage 7, the close"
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
