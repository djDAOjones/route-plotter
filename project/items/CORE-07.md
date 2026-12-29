# CORE-07 — The scene outline

## Intent

Keyboard-only authoring is how v4 meets AAA for people who cannot use the canvas. This item builds the accessible outline of the scene, its routes, stops and features, through which every core action can be done.

## Acceptance criteria

- [x] The outline lists the scene, its routes, each route's stops and, later, each added feature; its keys port v3's stable encoding.
- [x] Every core action (add a route, add and move a stop, set a label, marker or pause, play, save, export) can be done from the outline by keyboard alone, tested in Playwright.
- [x] It is mounted in the shell's outline slot.
- [x] It changes only these paths: src/editor/outline/**, src/editor/canvas/**,
  src/editor/lists/**, src/editor/shell/**, src/editor/store/command.ts; any
  further file is named in the record (widened on the owner's "Yes, widen it
  (Recommended)", 24 Dec 2026).
- [x] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the outline's model: v3's keys and the rows, nothing on the page
- [x] Stage 2: Save project
- [x] Stage 3: the canvas works on the chosen route
- [x] Stage 4: the outline on the page: read and choose
- [x] Stage 5: add, move and delete from the outline, settling first what Escape does to the chosen route
- [x] Stage 6: a stop's settings and lines from the outline
- [x] Stage 7: the close: one keyboard journey to export, evidence, records

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-29

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §9, §15, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "Standard now, extended before v4.0 (Recommended)" (Q22). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A32 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-12-17 — Stage 1 landed ahead of the page that will use it:
  `src/editor/outline/` turns the project into the outline's rows, the scene,
  its routes, their stops and bends, under v3's stable keys, says where focus
  goes when a closed row hides its own, and drops a key the project no longer
  holds. Nothing on the page shows it yet; stage 4 does.
- 2026-12-17 — Where v3's assertions went (the architecture plan's §15, rule 1).
  Of `v3/tests/sceneOutline.test.js`'s model tests, the four on keys and a stale
  selection (from lines 167, 210, 250 and 266) are in `outline.test.ts`, on v4's
  routes and points instead of v3's crowds and graphs; the key strings are the
  same but for the kind's name, and the length bound is v3's 600,000 characters
  at the same longest id, 256. Not ported: the projection of every v3 noun
  (124), which v4's rows replace, and unnamed crowds (282), until v4 has crowds.
  The tests of v3's outline on the page (from 294 on, and
  `sceneOutlineApp.test.js`) wait for stages 4 to 6, each to say which it takes.
- 2026-12-18 — Codex gpt-6-astra's named limits on stage 1 (`ef8ada4`, #273),
  written here by CORE-08's stage 2: `outline.test.ts:44` ports v3's colon and
  surrogate keys without v3's assertions at the projection level, on keys and
  selection, and the note on v3's assertions above did not say so; this item
  named `PLAN-LEAD-core-07-stages.md`, which lies in the lane, outside the
  repository; and the landing message's Standards line left the rule on a
  purpose comment for every export unstated, though each export has one.
- 2026-12-21 — Stage 2 put Save project on the page, beside Open, by button
  and Cmd or Ctrl+S: each save downloads a new file named to the second
  (CORE-07.A5), and Open after a save asks nothing. Proven in Node with a real
  store and io's own Save and Open, and on the page by the accessibility
  journeys `save-by-keyboard` and `save-then-open-asks-nothing` in Chromium,
  where Playwright catches the download. Not shown yet by a real person's
  browser: where the file lands, and Safari's and Firefox's handling of the
  link. Criterion 2's save is reached from the header, not yet from the outline
  (stage 4 on).
- 2026-12-22 — Codex round 1's blocker 1 (a cancelled or failed download still
  marked the project saved) is mended in Chrome and Edge on a computer and named
  a limit elsewhere, on the owner's "Save window in Chrome, Edge
  (Recommended)", which changes his 17 Dec answer there: each save asks for the
  place in the browser's Save window first, marks the project saved only once
  the file is written and closed, and on Cancel says "Save cancelled" and keeps
  the warning (`picker.ts`, `saveLogic.ts` point 9). In Safari, Firefox and on
  phones the download stands, flaw included: a link download tells the page
  nothing of a Cancel or a failure; wish CORE-07.4. Proven in Node with a
  stand-in Save window and on the page by `save-window-cancel-keeps-warning`,
  also with a stand-in; not yet with a real person's Save window in Chrome or
  Edge.
- 2026-12-22 — The draft commit of Codex round 1's blocker 2 is Save's only:
  Cmd or Ctrl+S in a number field saves what it shows, while Cmd or Ctrl+O
  gives the typed text up, as the owner answered on FINDING-269, "Drop it on
  open (Recommended)" (`dispatch.ts` point 3, `saveDraft.test.ts`).
- 2026-12-22 — Stage 3 built on its branch: the canvas works on the chosen
  route, the owner's "The chosen route (Recommended)" (21 Dec, by card). The
  pen, Delete, Duplicate, Select all and the nudge act on the route the
  selection is on, and a click on another route's point chooses that route;
  with none chosen they act on the first route, as before. Unit tests in
  `src/editor/canvas/dom.test.ts`; three journeys on the page (stage 3b) in
  `tests/a11y/project.mjs`: the pen on Route 2, the pen with none chosen, and
  the Editing keys on Route 2.
- 2026-12-22 — The owner's answer for stage 5, by card, by 15:14 UTC, on Escape
  letting go of the chosen route as well as its points, word for word: "In stage
  5's design (Recommended)". The card said: "Left as it is for now, and settled
  before "Add route" lets anyone make a second route. Nothing is held up." So
  stage 5 settles it in its design, before "Add route" shows once a route
  exists. Today, after Escape on Route 2, the next click on the picture, or
  Select all then Delete, acts on Route 1 (`src/editor/canvas/editKeys.ts` and
  `src/editor/canvas/pen.ts`, `workedRoute`). Wish CORE-07.6 lists it with two
  smaller points to settle by then.
- 2026-12-22 — Codex round 2 approved Save and named twelve limits. The two a
  person meets are mended: while any field shows a text it refused, a number
  field's or a stop's rename, no way of saving saves, focus goes to that field
  and the page says "Project not saved. Correct the value in the field, then
  save again." (CORE-07.A13, A14, A16); a rename once refused, then corrected
  and not entered, is entered by the next save, and takes no focus from another
  field that stops it; and the chord pressed in an open context menu closes it
  and saves (CORE-07.A15). The other ten are wishes CORE-07.2, .4 and .5, which
  stood, and CORE-07.9 to .15; CORE-07.8 is the second fault where its mend does
  not reach, Open's chord. Proven in Node and by the journeys
  `save-stopped-by-refused-text`, `save-stopped-after-leaving-field`,
  `save-stopped-by-refused-rename`, `save-stopped-behind-corrected-rename` and
  `save-from-open-menu`.
- 2026-12-22 — Codex gpt-6-astra's named limits on stage 3 (`0d28d06`): three
  stood in wish CORE-07.6; the stage's decision entry is corrected on
  `toggleTap`; the other four are wishes CORE-07.16 to .19, criterion 4's paths
  among them. The owner reviewed CORE-07.A13 to A16 by card, by 18:51 UTC: "Save
  nothing until fixed (Recommended)" and "Accept both (Recommended)" (the
  decision on Save's limits). What the reviews of that change left is wish
  CORE-07.20.
- 2026-12-22 — How Save's words queue in the status region changed under
  CORE-08 (its decision "the last result heard of each is the last that
  happened", CORE-08.A24 and A26): the newest result takes back the older ones
  still unheard. Nothing else of Save changed.
- 2026-12-23 — Stage 4 built on its branch, its review next: the Outline region
  above the lists, one closed row, "Scene", that opens to the routes and their
  points, to read and to choose from by pointer or keyboard; adding, moving and
  deleting there are stage 5's. Its decision names the two states and three
  journeys that prove it, what they found and mended, the owner's review of
  CORE-07.A17 to A21, and the paths beyond criterion 4's.
- 2026-12-23 — Which of v3's tests of its outline on the page
  (`v3/tests/sceneOutline.test.js`, by line) stage 4 takes, on v4's tree instead
  of v3's disclosures. Taken: only an open row's rows are on the page (343) and
  a long outline is bounded (934), in `outline.test.ts`, `outlineView.test.ts`
  and the state `outline-long-route`; open rows and focus stand through a redraw
  (423), in `outlineView.test.ts` and `outline-by-keys`; one click opens, the
  next closes, the row keeping focus (1259, 1275), in `outline-by-pointer` and
  `pointer-cancellation`. Of `sceneOutlineApp.test.js`: choosing changes no
  history (696), in `outlineView.test.ts`, and a project opened clears what was
  open (953), in `outline-by-pointer`. Not taken, as v4 rules otherwise: a new
  selection, or one an Undo brings back, opens its rows (1323, 1344; 937, 1128
  in the second file), since CORE-07.A17 marks the row and opens nothing. The
  rest, on forms, drafts, focus requests and crowds, wait for stages 5 and 6 and
  for v4's crowds.
- 2026-12-23 — Codex gpt-6-astra's limits on the change that stopped a save by a
  refused text (`94cf03f`, its first round, approved with no blocking finding):
  of eight, two stood in wish CORE-07.20 and one, long lines, in its landing
  message and wish CORE-07.15; the other five are wishes CORE-07.21 to .25, in
  its words. No code changes for them.
- 2026-12-23 — Stage 4's three reviews answered on its branch: focus kept when a
  button for rows not drawn goes from under it (the journey
  `outline-buttons-go`); an open route that is all that is chosen closed by a
  press on its row, for people using a touch screen reader (CORE-07.A22, which
  amends A18 and waits for the owner's review); two false sentences of the
  stage's decision put right; the rest is wish CORE-07.28.
- 2026-12-23 — The Routes and Points lists' chosen row told by its edge with
  colours forced and with focus, as the outline's is (wish CORE-07.26, on the
  owner's order; the decision "In the Routes and Points lists a chosen row is
  told by its edge"). It rides on CORE-08's branch of the two spoken faults.
- 2026-12-23 — The owner reviewed all of CORE-07.A22 by card: its first clause
  by 09:43 UTC, "Yes, a second press closes it (Recommended)", and the rest by
  09:45 UTC, "Accept as built (Recommended)" (the decision "The owner reviews
  CORE-07.A22, CORE-08.A27 and A28"). A side effect his first card named is
  wish CORE-07.37.
- 2026-12-23 — The journey outline-buttons-go, red once on GitHub with nothing
  wrong in the app, opens each project once the status region is empty (the
  decision "Two more browser journeys hold what they wait for", on CORE-08's
  branch). Tests only. What it leaves is wish CORE-07.38.
- 2026-12-24 — Stage 5 built: adding, moving and deleting routes and points from
  the outline, and a point's place typed there. The owner's instructions in
  force for it, verbatim: on Escape, "In stage 5's design (Recommended)" (22
  Dec), then, asked what Escape should do to the chosen route, "Keep the route"
  (24 Dec). Its decision holds what it assumes (CORE-07.A23 to A29, none yet
  reviewed by him), the paths beyond criterion 4's, UI-06 weighed, and which of
  v3's tests it takes. Paid: wishes CORE-07.6, .29 and .30. New: .39 and .40.
- 2026-12-25 — Stage 6, a stop's label, settings and lines from the outline,
  is built; what it is and why is the decisions' entry of this day. The owner's
  instructions in force, verbatim: "Always show Add route (Recommended)" and
  "Yes, widen it (Recommended)" (24 Dec 2026), the second for criterion 4, with
  "Any further files must still be named in the record"; and "continue
  development through to 08:00, I am going to bed so cannot answer any
  questions." (25 Dec 2026), under which CORE-07.A30 to A36 take the plan's
  recommended options, each his to change. Stage 7 asks him whether Play, Save
  and Export, which have their own controls, count as done "from the outline"
  when Tab or a shortcut reaches them (criterion 2).
- 2026-12-25 — Stage 6 closed over main at 08274ae. Under the owner's word, as
  the orchestrator's brief quotes it, "I need continuous development with you
  taking all decision but keeping a log of decisions for review, graded by
  importance", one assumption more, CORE-07.A37: the browser tests' shared Tab
  walk may take 120 presses. Left open: wishes CORE-07.41 and .44 to .48.
- 2026-12-25 — The landing's Codex round 1 on that close (69b853f) asked for
  three mends, made: Save and the exports enter a rename typed and not entered
  (CORE-07.A38, which supersedes part of CORE-07.A16), the rename's field is
  marked as of a language not known, and Join at the most lines says why. No new
  instruction of the owner's: the word quoted above is the one in force. Wish
  CORE-07.2 is paid off; CORE-10.14 is narrowed by the rename's field.
- 2026-12-25 — Its round 2, on bd9382cc, asked for one mend more, made: of two
  renames open on one stop, the text typed last is the one saved. A second fault
  found with it, a rename typed back to its label, is mended too, as are the
  limits it named. The owner's word in force is still the one quoted above.
- 2026-12-25 — Its round 3, on 72907b3, found one case more of the same kind: a
  rename refused and then typed back overwrote the other's text. What a save
  enters of a stop's open renames is now one rule, with all 128 combinations
  tested (CORE-07.A38's entry). Wish CORE-08.26 is paid off by this stage. The
  owner's word in force is still the one quoted above.
- 2026-12-25 — Its round 4, on 389ce183: a label undone came back at the next
  save. Mended in 35d54b69, with every short sequence of steps tested. Codex's
  read of that commit found nothing to stop a landing; its one point to mend is
  wish CORE-07.49. CORE-07.50 to .53 are the limits Codex named on PLAN-10's
  landing, written here for it: PLAN-10.2 repeats part of REFRESH-517.3; lines
  over 80 characters in its entries; its `Verify:` line's 13 warnings with no
  links to follow-ups, and no effort given there for Claude. The owner's word in
  force is still the one quoted above.
- 2026-12-25 — The owner answered this item's open question by card, by 19:18
  GMT: Play, Save and Export count as done "from the outline" at their own
  controls (criterion 2), "Yes, that counts (Recommended)" (not chosen: "No, put
  them in the outline"). By 19:20 he had reviewed CORE-07.A30 to A38 and
  accepted Save's change to A16; what he was shown is in PLAN-10's entry "The
  owner reviews the night's assumptions himself". New: wish CORE-07.54, the one
  limit Codex named on stage 6's landing that no line held.
- 2026-12-29 — Stage 7 built and the item closed. The evidence for the five
  ticked criteria, the owner's exception for the journey's first commit and what
  the journey does not show are in the decision "Stage 7: the outline closes".
  Criteria 6 and 7 wait for the merge, the published page, CI and the landing's
  Codex check, as PROG-04's last two did; a later record slice ticks them (wish
  CORE-07.55). Codex's last eight points are wish CORE-07.56. Paid: wishes
  CORE-07.11, .13, .25 and .31. The owner's instructions still in force,
  verbatim: "Standard now, extended before v4.0 (Recommended)" (Q22); "The
  chosen route (Recommended)" (21 Dec); "Save window in Chrome, Edge
  (Recommended)", "Drop it on open (Recommended)", "Save nothing until fixed
  (Recommended)" and "Accept both (Recommended)" (by 22 Dec); "Yes, a second
  press closes it (Recommended)" and "Accept as built (Recommended)" (23 Dec);
  "Keep the route", "Always show Add route (Recommended)" and "Yes, widen it
  (Recommended)", with "Any further files must still be named in the record"
  (24 Dec); "Yes, that counts (Recommended)" (25 Dec); and "Yes, keep it this
  once (Recommended)" (29 Dec), for commit 6abcd6bb alone.
