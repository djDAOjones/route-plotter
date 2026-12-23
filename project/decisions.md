# Decisions

<!-- Newest first. Never edit an old entry; supersede it. Rule 1 reads
     exactly the latest ten entries' heading, Decision line and Deferred
     line, newest first. The Decision line states the what and its
     one-line why; Rationale holds evidence and detail, read on demand.
     The slice fails at close over 1,000 words. Entries the migration
     inventory lists are inherited and read as heading and Deferred
     line only; this ledger inherits none — the canon decision log is
     frozen under pm_skills/ and indexed by project/history.md. Grammar:
     ## YYYY-MM-DD — ID — title
     **Decision:** what was decided and its one-line why.
     **Rationale:** evidence and detail, in the terms another session
     would need.
     **Supersedes:** YYYY-MM-DD — ID — title, or "none".
     Optional **Deferred:** comma-separated target IDs, or "none".
     A PLAN-N entry also has **Items:** with its phase IDs. A later
     PLAN-N Items list replaces the whole list and supersedes the
     earlier; a closed phase is checked against the list no other
     supersedes. Optional **Retired:** names items retired unshipped,
     comma-separated, the reason in the entry: neither open nor
     shipped, never reopened.
     Budget 45 live entries: when the validator warns, tools/archive.mjs
     moves the oldest entries verbatim to project/decisions-YYYY-MM.md,
     beside this file, listed in project/archive-index.md — on the
     owner's word, as the rules file says. -->

## 2026-12-23 — CORE-10 — Stage 2: the exported page's controls, keys and words
**Decision:** The exported page plays, pauses, skips, moves and changes speed by
button, timeline and key, says what it did, and describes its scene by the
counts and the labels that show, in route order, which overrides v3's rule that
no label is given.
**Rationale:** The owner, 22 Dec 2026, 01:16 UTC, word for word: "Counts and
labels (Recommended)", the card saying "The counts, plus the labels of stops
that show one, in route order. This overrides v3's choice to leave labels out"
(v3's rule: `v3/src/player/playerAccessibility.js`).
`src/exported/words.ts` holds every word, the summary as data;
`src/exported/controls.ts` all of the behaviour, the page handed in, so it is
tested in Node on the real player; `src/exported/player.ts` finds the page's
parts, fills them in and binds them, and shows the controls last. The words are
the editor's own where it says the same thing, held equal by a test, and the
glossary's (UI-06.7: no polygon, no vertex). The keys:

| Key | On the page | On the timeline |
| --- | --- | --- |
| Space | play or pause | the same |
| Home | Skip to start | to the start |
| End | pause, skip to end | to the end |
| Left, Right | 1 s | 5 s |
| Down, Up | none | 5 s |
| Page Down, Page Up | none | 10 s |

The owner left K out (CORE-10.A5). A press with a modifier, or already taken, is
left alone. Held, only the arrows and the Page keys repeat. A held Enter on a
focused button does not, though a browser would repeat it into play, pause,
play.
A start that fails names one of two causes and what to do next. The words the
page's markup needs are in `words.ts` and what the markup promises the player is
in the head of `src/exported/parts.ts`, both for stage 3.
What no test reaches until stage 5 opens a page: `src/exported/player.ts`, real
focus, real keys and speech. No accessibility entry is added yet, as there is no
page to run one on. How a screen reader speaks a focused timeline while the
scene plays is not confirmed.
Codex's four limits on stage 1b are in wish CORE-10.3; the first is mended here:
`src/exported/previewFrames.test.ts` lets only a route's own line differ in
width in a narrow page, by the preview's least. A marker's outline planted at
99 px passed the old test and fails the new one.
Mended after three read-only reviews, before it landed. The summary left out a
label that had begun to fade in on a stop the lead does not reach (155 labels
over 3,000 made scenes): it now asks the labels' own module which show, and a
test holds it equal to what the composer draws over 400 made scenes. "Playing
animation" could be the last words heard on a stopped scene, when a skip was
followed within 100 ms by a move of the timeline: how the playing stopped is now
said in the skip's place, and a test walks 2,000 runs of controls used from 0 ms
apart.
A review of those mends found two more, mended here. A speed chosen within
300 ms of an arrow on the page took back a "Moved to" that was still true, and
nothing ever said it (WCAG 4.1.3, AA). The stage's brief had asked for that, in
its line "later actions drop it"; this departs from the line, knowingly: only
something newer said, or a move of the timeline, now takes back a move not yet
said, since a speed changes no place. The choice of a speed itself still says
nothing in the status region, so CORE-10.A7 means what the owner reviewed. The
walk now also asks that nothing still true goes unsaid, and was red on the code
before. And the head of `src/exported/parts.ts` said a test holds the builder's
ids equal to the player's: there is no builder and no such test until stage 3,
and it now says so. What that review left is wish CORE-10.8.
The abstraction plan's §16.4 asks each new abstraction to answer its §16.1's
eleven questions, so, for this stage's four:
- `src/exported/controls.ts` (`bindControls`, with its parts, its key press and
  its clock handed in). (1) One concept, what the page's controls do and say.
  (2) One reason to change, a control's behaviour. (3) Its contract is the seven
  points at its head: the player, the parts, the clock and the keys go in, and
  nothing comes out. (4) Its caller, `player.ts`, need know only the parts'
  names, not the rules of focus, speech or held thumbs. (5) It touches no
  `document`, window or timer, only what it is handed. (6) Tested alone in
  `controls.test.ts`. (7) One consumer in the page: it stands on side-effect
  isolation, as its head says, and its test is the second caller. (8) Its
  nearest like, the editor's transport and its announcements, may not be
  reached from here (the boundary rules) and differs on purpose: the editor
  queues messages, the page keeps the newest; so the two stay apart. (9) One
  function over all of the behaviour. (10) No flags or modes from its caller.
  (11) Named for the page's controls. `createVoice`, inside it and not
  exported, is the region's one writer.
- `src/exported/words.ts` (`summaryOf` and the words). (1) One concept, what the
  page shows or says in words. (2) One reason to change, the wording. (3) A
  checked page and its length in, blocks of text out; the rest are constants and
  three formats of a time. (4) No caller need know which labels show. (5) It
  makes no element, and asks the labels' own module through the catalogue. (6)
  Tested alone in `words.test.ts`. (7) Two consumers today, `controls.ts` and
  `player.ts`; stage 3's test will be a third. (8) The words the editor says too
  are written twice, since the page may not reach the editor: safer than
  coupling them, with a test holding them equal. (9) Smaller than what it hides,
  the walk and the labels' fades. (10) No flags. (11) Named for what it holds.
- `whenComplete` (`src/exported/frame.ts`). (1) One concept, a playing that
  reached its end by itself. (2) One reason to change, what counts as an end.
  (3) A listener in; one call at each such end, after its last frame. (4) and
  (5) The caller need not tell an end from a Pause, a skip or a move, nor know
  the transport's `ended`. (6) Tested in `frame.test.ts`. (7) One consumer,
  `controls.ts`: it stands on cohesion, since only the player sees the
  transport's own ends; the reason is point 6 of its file's head. (8) No copy is
  kept. (9) One method. (10) No flags. (11) Named for what the page says,
  "Animation complete".
- `src/exported/standins.ts` (`numbersFrom`), for tests alone. (1) One concept,
  numbers that look random and are the same at every run. (2) One reason to
  change, how they are made. (3) A seed in, a function out. (4) and (5) A test
  need know only its seed. (6) It is pure. (7) Two consumers, `words.test.ts`
  and `controls.test.ts`. (8) `src/core/geometry/lineShape.ts` has the same sum
  inside it for a line's shape, which saved scenes depend on; a test's numbers
  must be free to change, so the two stay apart. (9) One function. (10) No
  flags. (11) Named for what it gives. The stand-in elements themselves are not
  in it: `controls.test.ts` alone uses them, so they stay there.
None has two answers of "no", nor a sign of §16.2. §16.4's look back after one
wave falls to stage 5, the first to open a page with them.
Standards applied, each digest by its rule:
- WCAG 2.2: 2.1.3, in the digest's checklist for controls, and 2.5.7, in its
  list of criteria; from WCAG 2.2 itself, as the digest does not list them,
  1.1.1, 2.1.1, 2.1.4, 4.1.2 and 4.1.3.
- Carbon: "Component first", whose custom control "needs a reason": the page's
  are the browser's own button, range and select, since the app opinion keeps
  Carbon out of the player; and "Accessibility", which leaves keyboard paths and
  no autoplay to the product: every control has its keys, and the page never
  starts by itself. Its type, spacing and tokens wait for stage 3's look.
- Nielsen: 1, status visible (what happened is said; Play reads Pause); 3,
  control and freedom (each move can be moved back); 4, consistency (one word
  for each concept, the editor's); 7, efficiency (the keys); 9, errors (the
  cause and what to do next).
- The app opinion: Level (an AA failure blocks); The editor, whose last line is
  the player's (no React, no Carbon, no network) and whose keys stand down in
  widgets that own them; and Line 3, by its recorded exception (the labels'
  module is reached through the player-safe catalogue).
- JSDoc: rule 1, a doc comment on each export the stage adds, and rule 2, the
  comments say why.
- House conventions: Code style, 120 characters for code and 80 for Markdown
  (a wish is one line by its own list's rule, so it runs on); Naming, files and
  functions in camelCase and constants in UPPER_SNAKE_CASE; Minimal change, an
  abstraction only where it isolates fragile logic or is reused, as answered
  above; Documentation, the ties to WCAG written where the code meets them;
  Testing, a focused test for each regression, and what stays unproved named.
The owner reviewed A7, A8, A9, A10 and A11 by card in the chat "Questions
walkthrough 4", by 09:45 UTC on 23 Dec 2026, word for word: "Accept all five
(Recommended)"; the option said: "All stay as built, including the three
differences from v3 (A7, A8, A9), and are recorded as reviewed by you. Each has
a written way to undo it." The card described each in a sentence and said no
real screen reader has been tried (not chosen: "Step through them"). The owner
read them as they stood before the mends above, which change none of the five.
A6 was not put to the owner, as its words were changing, so it is not reviewed.
**Assumption:** CORE-10.A6 — a route with no points is neither counted nor
numbered; v3's crowds, networks and areas are not counted, since v4 has none
yet; and a stop counts as showing a label only if the page draws that label at
some moment of the scene, by the labels' own rule: one that fades in counts once
it starts to show, a little before the lead is there, and not when the scene
ends before that; one drawn beyond the picture's edge counts too — undo: count
them all
**Assumption:** CORE-10.A7 — nothing is said when the page is ready, and nothing
more is said for the timeline and the speeds than their own values, where v3
said a message for each — undo: v3's messages
**Assumption:** CORE-10.A8 — the timeline follows the playing while it has
focus, as the editor's own does (`src/editor/kit/SettingSlider.tsx` never asks
about focus), a departure from v3's page, which froze it
(`v3/src/player/playerEntry.js:102-104`); a frozen one would show and say a
moment the scene has left. Its value in words changes at most once a second by
the clock while the scene plays, at any speed, and at once for what the person
does or when the playing stops; the keys count from the moment playing now. The
editor's own words change at each second of the scene, with no such limit —
undo: freeze it while focused
**Assumption:** CORE-10.A9 — a focused button keeps only Space and Enter, as in
the editor, so the other keys work after a click on Play, where v3's button kept
every key; the list of speeds keeps all — undo: a button keeps every key
**Assumption:** CORE-10.A10 — a person who asks for less motion still sees the
scene play, since only their own Play starts it — undo: open the page at the end
**Assumption:** CORE-10.A11 — an arrow pressed at an end, which moves nothing,
says nothing — undo: say where the page is
**Supersedes:** none
**Reviewed:** CORE-10.A7, CORE-10.A8, CORE-10.A9, CORE-10.A10, CORE-10.A11
**Deferred:** CORE-10

## 2026-12-23 — CORE-08 — The export journey no longer passes or fails by the machine's speed
**Decision:** The browser journey `export-a-video` holds its export from ending
until "Exporting WebM 75%" has been said, and reads the status region only once
it is empty again, because main's Verify went red by chance when a fast machine
ended the export sooner; no app code changes.
**Rationale:** Verify on main at 3df1899 (run 51257915519, 06:02 UTC on 23 Dec
2026) failed on this one test of 611, and the publish was skipped. The region
said the start, 25%, 50% and the end; the test wanted 75% too. The app was
right. Each message keeps the region 2 s, so 75% is said 6 s after the start at
the soonest; an export that ends sooner takes back the lines still waiting, so
none is read after its end: `exporterLogic.ts` point 4, "withdrawn at the end"
in the item's table of messages, and in line with CORE-08.A24, reviewed by the
owner, where the newest result takes back "the older still unheard". The test's comment had it that a busier machine only exports more slowly;
the hazard was a faster one. The test took 9.0 s in the red run, and 10.9 and
13.1 s in two green ones on GitHub. Codex had named it in round 2 of stage 3's
review, among the limits: "a faster encoder can correctly finish and withdraw
progress before the test hears all three". Proved here with the test as it was
and its scene cut from 480 s to 220: red in the same words; cut to 150 and to
100, red with 50% missing too.
The hold is in the test alone: in the page it makes the browser's own
`VideoEncoder` answer its one flush, after the last frame, only once the line has
been said, or after 20 s, as a slow encoder would. So the journey still asks for
the start, 25, 50 and 75% and the end, each once, in turn and nothing else, and
its edit during the export no longer races the export's end either. Accepting
fewer lines was not chosen: it would have asked less of the page. The old journey read the region as soon as the end was said, and passed
with a progress line planted after it; the new one fails.
What the journey no longer meets by chance, an export that ends with lines
waiting, has a unit test on the real queue (`exporterLogic.test.ts`): 256 ways
for an export to end, with none, one, two or all three lines heard; what was
heard stands, then the end, then nothing. `exporterHeard.test.ts` could not
prove that: it leaves the progress lines out of what it judges.
Planted in the app, one at a time, each red in the journey: a line said twice, a
line after the end, no end, no progress, no 75%; and with the taking back left
out, the unit test is red and `exporterHeard.test.ts` is not.
Digest rule applied: WCAG 4.1.3, status messages.
**Supersedes:** none
**Deferred:** none

## 2026-12-23 — CORE-07 — Stage 4: the outline on the page, read and choose
**Decision:** The page has an Outline region above the lists: at rest one closed
row, "Scene", that opens to every route and each route's points, read there and
chosen from there by pointer or keyboard, and nothing more yet; because the
owner answered "Closed line above lists (Recommended)".
**Rationale:** The owner's answer by card on 21 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-21-1958-core-07-08-gate-08.md, item 1), word for word:
"Closed line above lists (Recommended)", the card saying "One closed line above
Routes and Points that opens to the whole scene." Both lists stay.
`src/editor/outline/Outline.tsx` draws stage 1's rows as a tree;
`outlineView.ts` holds what a key does, which rows are drawn and what choosing a
row selects, opens or closes, without a page; a choice goes to the store's one
selection, a point's by the points list's own function, and is never an undo
step. The tree is our own on Carbon's tokens, as the lists are (D325): Carbon's
`TreeView` stops every key pressed in it, Save's chord among them, and gives a
row no place in its set. Its rows stand flat, each saying its level, its place
in its set, whether it is open and whether it is chosen; one row takes Tab.
`[role="treeitem"]` joins the menu's items in `keydown.ts`, so Shift with an
arrow on a row does not nudge the chosen stop and Shift with Space does not
play.
Proof on the page, in `tests/a11y/project.mjs`: two states,
`outline-stop-chosen` (three levels, a stop chosen whose label is 95 characters
long) and `outline-long-route` (450 stops, rows 201 to 400 of 453 drawn). The
first is held to every check a state is given; the second to every one but the
state cues, since its rows are the first's and 200 of them pass that check's
limit of 20. And three journeys: `outline-by-keys` (2.1.1, 2.4.3),
`outline-by-pointer` (2.5.2) and, from the stage's review, `outline-buttons-go`
(2.4.3, below). The states and the first two journeys were each seen red under
planted faults, ten in all that bite where meant: the role left out of
`keydown.ts` (Shift with an arrow moved the stop, Shift with Space played), Left
going to the row above, a choice elsewhere opening its route, an Open leaving
the outline open, names that do not wrap, no edge with colours forced, rows and
a button too low, the tree with no name, and "Show earlier rows" going to the
first row (the lane's PROBE-339/plants.txt). The pack's checks of targets and of
state cues now read tree rows too (`tests/a11y/helpers.ts`, one selector each).
What those found, all mended here. In the outline: with focus, the ring left 1
px of a chosen row's 4 px edge in the same blue, so a row with focus barely said
whether it was chosen (1.4.11); that edge is now 8 px with focus. The line
"Showing rows 201 to 400 of 453." stood 8 px from the help under it (1.4.8,
AAA); it now stands over its two buttons. In the lists, on main before this
stage: a stop chosen whose label has a long run with no space made the page 677
px wide in a window of 320 (1.4.10, AA), as the line that quotes the label under
"Move point down" did not wrap; and a name of three lines or more stood 2 px
over the row above (2.4.12, AAA). Two declarations in `listLook.css` mend them
(`listLook.test.ts`).
Two journeys older than the stage, `stop-rename` and
`route-order-by-pointer`'s second, now scroll a route's row into view before
they aim a drag at it. A rename opens under the points and the browser scrolls
it into view; the outline makes the column 100 px taller, so in a window of 1280
by 800 that now leaves Route 1's row above the window. The same happens without
the outline at 1280 by 720, 1366 by 650 and 320 by 640 (measured): it starts at
a greater height, and no way of working is lost. A person scrolls back and
drags, the field with focus is in the window at every size measured, and Alt
with an arrow and the two "Move route" buttons stand. No step or check of either
journey was taken out.
Main was merged with CORE-08's Export video on the page (`3ddde9d`). Each side
had counted its own additions alone; on the page built from both, the reading
order at rest is 30 blocks, "Outline" and "Format" both new, Tab makes 21 stops,
"Scene", "Format" and "Export video" the new ones, and the walk at 320 px with a
refusal showing meets 22 controls, none outside the window or covered. Three
snapshots taken after a step in Export video's states (a cancel, WebM picked,
MP4 picked) had been written with no outline on the page; the whole run failed
on them, and each now lists "Scene" too. No check was loosened. In the code only a header comment of `App.tsx` had met; Save and
Export video are main's, unchanged.
With the outline open and long, 200 rows are about 15,000 px high in a window
1280 px wide, where each stop's words take two lines, and the lists stand under
them. By keyboard they are one Tab away, or up to three past the two buttons. By
pointer, while the first 200 rows are drawn, a press on the arrow of "Scene"
closes the outline and brings them back, nothing chosen being lost; past row
200 "Scene" is not drawn, so "Show earlier rows" comes first, once for each 200
rows, or the lists are reached by scrolling, as they stand right under the
buttons. No AA rule asks for more, and the points list does the same to what
stands under it. A quick way back is part of wish CORE-07.28.
The stage's three reviews (the lane's REVIEW-core-07-s4-*.md) found one fault of
AA, mended here: with focus on "Show earlier rows" or "Show later rows",
anything but its own press that took the button away or turned it off (Undo,
Redo, Delete, an Open by its chord, a route closed by a click that brings no
focus) left focus on the page's body, where Space plays (2.4.3). Focus now goes
to the row that takes Tab (`focusLost`, `outlineView.ts`); the journey
`outline-buttons-go` was red in each of those ways before the mend. A held Space
or Enter acting once on a row, true before, now has its unit test. What the
reviews left is wish CORE-07.28.
The plan's §16.1, for `Outline` with `outlineView.ts`: one concept, the scene as
rows to read and choose from; one reason to change, what a row says or does; its
contract is a store and its subscription in, and only selections out; its one
consumer is the page (`App.tsx`), which the plan's outline slot asks for, so it
stands on cohesion and not on two users; it needs no flag; what it decides is
tested without the page. No new abstraction is shared.
Paths beyond criterion 4's `src/editor/outline/**`, named as widened:
`src/editor/App.tsx` (the mount), `src/editor/shell/keydown.ts` (one role),
`src/editor/lists/listLook.css` and its new test, `tests/a11y/project.mjs`,
`tests/a11y/helpers.ts` and `project/a11y/coverage.json`.
Not confirmed: how a real screen reader speaks the tree, and Safari and Firefox
(A11Y-03). What the lists still show of the same two faults of marks is wish
CORE-07.26; a function of stage 1 that nothing uses is wish CORE-07.27.
The owner reviewed A17 to A21 by card on 22 Dec 2026, by 18:51 UTC (the lane's
JOE-ANSWERS-2026-12-22-1851-core-07-a13-a21.md). On A17, word for word: "No,
only mark it (Recommended)", the card saying "As built. The row is marked if the
outline is already open there; otherwise it stays closed. Nothing moves on the
page as you work. Opening a project closes the outline." (not chosen: "Yes, open
to show it"). On A18, A19, A20 and A21, word for word: "Accept all four
(Recommended)", each described on the card, which said "All stay as being built
and are recorded as reviewed by you. Each has a written way to undo it." (not
chosen: "Step through them").
A22 is not yet reviewed. The stage's accessibility review found that with A18
alone a person using a touch screen reader, with no keyboard, could open a route
of 450 stops and not close it: the arrow is hidden from assistive technology,
and a press on an open route's row did nothing. The route list still keeps the
points chosen when its chosen route is pressed; the outline lets go of them, or
a person with a stop chosen could not get to the press that closes. A
double-click on a closed route opens and closes it, as one on "Scene" does. The
line of help says it: "do so again on a route to close it". So pressing the row
of a route whose stop is chosen moves the settings from "Stop 1" to "Every
stop", as its heading says: the next setting changed there is every stop's. No
undo step is made, and nothing of the project changes, by the press itself.
Digest rules applied: WCAG 2.2, AAA the aim (44 px rows, 7:1 text, a 3 px ring);
house conventions, 80 characters for Markdown and 120 for code; JSDoc on each
export; Carbon's tokens.
**Assumption:** CORE-07.A17 — a choice made elsewhere marks its row in the
outline but opens nothing; opening a project closes the outline — undo: open the
outline to the chosen row
**Assumption:** CORE-07.A18 — the arrow keys move focus only; a click, Space or
Enter chooses one row; choosing a closed route opens it, so people using a touch
screen reader can open one — undo: choosing never opens (one line in `enter`,
`Outline.tsx`)
**Assumption:** CORE-07.A19 — at most 200 rows are drawn, with "Show earlier
rows" and "Show later rows" under the tree; an arrow key past the edge moves on
— undo: draw all (`ROW_LIMIT`, `outlineView.ts`)
**Assumption:** CORE-07.A20 — on a row, Delete, Backspace and Cmd or Ctrl+D do
nothing, as focus may be off the selected point — undo: let them through (two
lines in `outlineKeyAct`)
**Assumption:** CORE-07.A21 — his "One closed line above Routes and Points that
opens to the whole scene" is a closed row named "Scene" under the heading
"Outline"; the reading is the brief writer's, not his words — undo: drop the
heading, or name the row otherwise
**Assumption:** CORE-07.A22 — a click, Space or Enter on the row of an open
route that is all that is chosen closes it; with a stop of it chosen, the first
press chooses the route alone and closes nothing, and the next closes it; the
row of a closed route, pressed with a stop of it chosen in the lists, opens it
and lets go of the stop too, where under A18 the stop stayed chosen; this amends
A18, which he accepted on 22 Dec — undo: `opensTo` closes no route, `choiceOf`
keeps the points chosen (one line in each, `outlineView.ts`), and "do so again
on a route to close it" goes from the line of help under the tree
(`OUTLINE_HELP`, the same file), which would then be untrue
**Supersedes:** none
**Reviewed:** CORE-07.A17, CORE-07.A18, CORE-07.A19, CORE-07.A20, CORE-07.A21
**Deferred:** CORE-07

## 2026-12-23 — CORE-08 — The owner reviews CORE-08.A21 to A26 and GATE-08.A2 to A4: all kept, Export video to match Save next
**Decision:** CORE-08.A21 to A24 and A26, and GATE-08.A2 to A4, stand as built;
CORE-08.A25 stands for this landing only, and a small follow-up straight after
it makes Export video stop beside a refused text and take the author to the box,
as Save does; because the owner answered so by card.
**Rationale:** The owner's answers by card in the chat "Questions walkthrough 4"
at 01:00 UTC on 23 Dec 2026, word for word. To CORE-08.A25: "Match Save, just
after (Recommended)"; the card said: "Export video lands as it is, so nothing is
held up. A small follow-up then makes it stop and take you to the box, as Save
does. Until then a video could use an old value without saying so." To
CORE-08.A21, A22, A23, A24 and A26: "Accept all five (Recommended)"; each was
described, and the card said: "The cost: when a lot happens at once, a message
can be spoken up to about 16 seconds late, or 22 in the worst case. Nobody has
tried it with a real screen reader yet." To GATE-08.A2, A3 and A4: "Accept all
three (Recommended)"; the card said: "No checks were dropped." GATE-08 landed at
525f71a and nothing of it changes; its three are recorded here as GATE-08.A1 was
in CORE-19's review entry of 18 Dec. To the two faults on main in wish
CORE-08.5: "After the work in hand (Recommended)"; the card said: "Fixed
together as the next small job, once Export video, the exported page's next part
and the outline have landed, and before any new stage starts." He answered while
the last fault in Save's part was still being mended, as the card said; the two
entries below are that mend and its review's, and neither changes what A24 or
A26 says.
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** none
**Reviewed:** CORE-08.A21, CORE-08.A22, CORE-08.A23, CORE-08.A24, CORE-08.A25, CORE-08.A26, GATE-08.A2, GATE-08.A3, GATE-08.A4
**Deferred:** CORE-08

## 2026-12-23 — CORE-08 — Stage 3: a new save clears the older result too, so its own is heard
**Decision:** A new save clears Save's older result from the status region, as
it already did an older stop's words, because the same result twice within 2 s
was said once, leaving "Saving project..." the last heard of a save that had
ended (WCAG 4.1.3, an AA failure, which blocks).
**Rationale:** Saved, Save pressed again within 2 s, saved: the second "Project
saved" merged into the first, still showing, so it was not read. "Project file
saved; newer changes remain unsaved." and "Save cancelled" did the same. The
review of the entry below found it, tried the mend and left it as a wish; lead 5
ruled it in scope, reading 4.1.3 strictly. The mend is the reviewer's one line,
`takeBack(RESULT, true)` in `save` (`saveLogic.ts`), beside the stop's. Its cost:
a first result not yet read gives way at the press, not at the second result,
as CORE-08.A24 has it. The rest of the entry below stands: two keys, and a
refusal leaves a later stop's words.
`saveAndExportHeard.test.ts` now counts "Saving project..." among what is heard
of Save. Each time the queue runs out, the last heard must be true: with no save
being made, a result, never the busy line; from a press until its save ends or
is stopped, the busy line, never an older result. A press alone is now a step in
the drawn walks and in the one of every state. The code before fails it in all
five walks, and in three sequences by name; the mended code has no fault: 203,472,
154,944, 341,208 and 40,000 walks, and every state Save and the queue can reach,
now 16,628 by 203,628 runs. They were 30,031, and are fewer for two reasons: a
press leaves none of Save's older words behind, and the walk no longer tells two
states apart by what was heard before the press. With that kept, as this mend's
review ran it, they are 37,895 states by 469,294 runs, still with no fault. The
one case counted, not a fault, is as it was. No screen reader was used.
Digest rules applied: the app opinion's Level ("an AA failure blocks");
Nielsen 1; house conventions.
**Supersedes:** 2026-12-23 — CORE-08 — Stage 3: a stop has its own key, and a new save clears it
**Deferred:** none

## 2026-12-23 — CORE-08 — Stage 3: a stop has its own key, and a new save clears it
**Decision:** Save's stop is told under a key of its own, so a refused save
always clears Save's older result from the status region and leaves only a later
stop's words, and a new save clears those, because in three sequences within 2 s
"Could not save the project" was still the last heard though a save had worked
since (WCAG 4.1.3, an AA failure, which blocks).
**Rationale:** The review of the entry below found the first: saved; a save under
way stopped, then failed; saved again. With one key for all of Save's results a
refusal cleared all or nothing, and after a stop it cleared nothing, so "Project
saved" from before the stop stayed and the last save merged into it, unsaid. The
reviewer's fix, two keys, mends it: each result still takes back all that waits
of either (`result`, `stopped` and `refuse` in `saveLogic.ts`). The completed
walk then found two more of the kind, a stop merging into a stop from before the
alert: stopped, the older save failed, then saved and stopped again; and the
same, the last stop pressed while the new save was being made, which then
worked. So `save` takes the stop's words back, and clears them if they show:
they are an older press's. A stop, a new save and a stop within 2 s are now two
stops heard, with "Saving project..." between. When a save runs or stops, the
file, focus, the rename tried again, the menu's chord and the button are as they
were.
Three reviews in turn had each found a sequence `saveAndExportHeard.test.ts` did
not walk, so its Save steps are now complete: made, made with newer changes,
cancelled, failed (its alert heard at once), stopped, and stopped while an older
save is being made, which then ends in each of those ways, by itself or joined
by a new press. Its walks: beside an export, every four of the main steps
(203,472 walks), and every five of those with every four of all (154,944); Save
alone, up to four results with every pause after each (341,208); 40,000 longer
ones of five to twelve steps, drawn with a fixed seed; and every state Save and
the queue can reach (30,031, by 345,826 runs), so sequences of any length at any
pace, beside two routine messages and one essential one of another feature's.
The stand-in region no longer counts the same words written over themselves as
heard again. No fault; the code before fails the three sequences by name.
One case is counted, not a fault: stopped, the older save failed, stopped again
within 2 s of the first stop's words, no save asked for between. They still
show, so they are not written again and the alert is last; both say, truly, that
the project is not saved. Clearing them there too was tried and dropped: where
they were written after the alert, they were then read twice running.
Digest rules applied: the app opinion's Level ("an AA failure blocks");
Nielsen 1; house conventions.
**Supersedes:** 2026-12-22 — CORE-08 — Stage 3: a save that works straight after one that failed is heard
**Deferred:** none

## 2026-12-23 — CORE-10 — Stage 1b: the exported page's frames are held to the playing preview's, and playing on works out no route again
**Decision:** The exported page's frames are held by a test to the ones the
editor's preview draws while it plays, and the page's scene is frozen when it is
checked, so playing on works out no route again.
**Rationale:** `src/exported/previewFrames.test.ts` runs the editor's own path
(its store, inputs, picture, drawer and paint) and the page's (its data written
out, read back, checked and played) from one project, on the same frame times,
and compares each frame's draw calls with their styles, transforms and clips, to
a thousandth of a pixel. It does so at the start, along a leg, in a stop's wait,
where a route's line is complete and at the end, then at every frame of a whole
playing. Frames are matched by the moment they show, since the preview draws a
moment one animation frame after the page does. Two differences are the
preview's own and are held as the only ones: its editing marks, of which it
draws none while it plays with nothing chosen, and its least line width, which
the owner kept from the page (2026-12-09, CORE-12 stage 3, FINDING-272, "Line
floor, keep layout (Recommended)"). Six faults planted in the player, among them
a moment 1 ms late and a dot 1 pixel to the right, each turned it red.
`checkPage` gives the scene back frozen through, as the editor's store holds
one, since the timing keeps only a frozen route's timeline (wish CORE-10.2's
first part, paid here). `src/exported/frame.test.ts` counts the work: one short
playing built 71 timelines before and builds one now, and the markers' and the
labels' set-ups likewise.
Codex's limits on stage 1 that were left to this stage: a page hidden while it
plays was still drawn (`src/exported/frame.ts`, line 115 as it stood), which was
waste and is mended, its clock going on and its moment drawn when it shows
again; the three lines it named are held to 120 characters; and stage 1's entry
named no digest rule, so this one names them. Digest rules applied at stage 1:
the app opinion's line 3 and its player line (no React, no Carbon, no network),
and house conventions. Digest rules applied here: the app opinion's line 2 (the
same inputs give the same frames) and house conventions, 120 characters for
JavaScript and 80 for Markdown.
**Supersedes:** none
**Deferred:** none

## 2026-12-22 — CORE-08 — Stage 3: a save that works straight after one that failed is heard
**Decision:** A refused save now also clears Save's older result from the status
region while that is still showing, so the same result straight after it is said
again, because a project saved, refused and saved again within 2 s ended on
"Could not save the project" (WCAG 4.1.3, an AA failure, which blocks).
**Rationale:** The accessibility review of the entry below ruled its one counted
exception (119 cases) the same failure as its case 1: the project was saved, the
success was never said, and the last word was that it was not. The queue does
not write words over themselves, so "Project saved" merged into the copy still
showing from before the refusal. The older result is out of date once the
refusal's alert speaks, so `withdraw` takes a second argument that also clears
the message showing if it is under the key, its 2 s going on, and `refuse` in
`saveLogic.ts` alone uses it. A refusal that comes from an older save after a
stop leaves the stop's words alone, since they are the later press's and must be
read; as built here it then also left an older result showing, which was the
same fault again, not walked here, and is mended by the entry above. The
exception is gone from
`saveAndExportHeard.test.ts`, which now asserts the rule bare: 341,352 cases, no
fault, the bounds unchanged (119 faults before the mend, and the case by name).
The export's own walk is unchanged and green. The fix is the reviewer's. This
branch's entry below, not yet landed, has CORE-08.A24's undo put right, as the
logic review asked; the rest of that entry stands. Digest rules applied: the app
opinion's Level ("an AA failure blocks"); Nielsen 1; house conventions.
**Supersedes:** 2026-12-22 — CORE-08 — Stage 3, where Save and Export video meet: the last result heard of each is the last that happened
**Deferred:** none

## 2026-12-22 — CORE-08 — Stage 3, where Save and Export video meet: the last result heard of each is the last that happened
**Decision:** Every message that tells the RESULT of what the author asked for
is essential and belongs to its feature, and Save's results now follow the rule
the export's do: a newer one takes back Save's older ones still unheard and
joins the end of the queue; because with an export's messages waiting the last
heard of Save could be "Project saved" when the last save was stopped (WCAG
4.1.3, an AA failure, which blocks).
**Rationale:** Merging main put Save's stop beside the export's messages, and two
faults showed on the built page. Case 1: a save stopped, corrected and made,
then one more press: "Project saved", routine, was pushed out, and "Project not
saved" was the last heard. It is on main today (4.0.0-preview.56), with three
quick messages after the save and no export, until this lands. Case 2: an export
cancelled, a save stopped, one made, one stopped: the second stop merged into
the first, still waiting, so "Project saved" was the last heard and the work was
not saved. The rule is lead 5's ruling. It changes CORE-07's landed messages
under CORE-08's change, because the fault is where the two meet; it changes only
how they queue. When Save stops, where focus goes, the file, a refused rename
tried again, the chord from an open menu and the visible page are as the owner
reviewed them (CORE-07.A13 to A16).
One implementation: the exporter's `tell` moves to the kit as `createTeller`
(`src/editor/kit/announce.ts`), called by both. The export's news is a story,
each message keyed by its own words, and is told as before; each of Save's makes
the older untrue, so all share one key. The two the ruling names were not
enough: "Project file saved; newer changes remain unsaved." merged in the same
way, "Save cancelled" could be pushed out, and a refusal, said at once by its
alert, could be followed by an older "Project saved". So all four are told under
the key, and a refusal takes back what waits; its alert is unchanged. The stop
is said by the saver (`stopped`, `saveLogic.ts` point 10) and no longer by
`keydown.ts`, so all of Save's words are in one place.
`saveAndExportHeard.test.ts` walks the real saver, exporter and queue, 341,352
cases: every sequence of four of seven steps (Save stopped or made; an export
started, refused, cancelled, finished or failed) with none, one or four routine
messages after each, and of five, and of four with all of Save's endings, with
the same after each. No fault, with one exception, counted (119): a save refused
and then the same result again within 2 s of its words last being written, where
the alert is the last heard; never "Project saved" when it was not (wish
CORE-08.5). The last result reaches the region within 16 s. Red before the mend:
both cases, both walks, and the journey save-heard-past-an-export. The export's
walk is unchanged and green.
The plan's §16.1, for `createTeller`: one concept, a feature's result told so
that the last heard is true; one reason to change, how the queue keeps results;
two consumers, Save and Export video; tested without the page. Digest rules
applied: the app opinion's Level ("an AA failure blocks"); Nielsen 1; house
conventions; JSDoc on each export.
**Assumption:** CORE-08.A24 — the rule itself, lead 5's ruling: every result is
essential and belongs to its feature, and the newest of Save's takes back the
older still unheard, so someone who saves twice quickly hears the last result
alone — undo: in `saveLogic.ts` say `saved` and `cancelled` as routine and give
`tell` no key, which brings case 1 back, not case 2: a stop would still take
back its own words
**Assumption:** CORE-08.A25 — Export video beside a text the page refused stays
as built for now: it makes a video from the last accepted value, which the page
does not show, and says "complete"; the other way, to refuse the export as Save
refuses the save, is left for the owner (wish CORE-08.4) — undo: a later commit
has "Export video" ask `enterDraft` first, as `askToSave` does
**Assumption:** CORE-08.A26 — a save stopped while an older save is still being
made is the last said: the older one still makes its file and marks it, but its
"Project saved" is not said, since the last press saved nothing — undo: drop
`stoppedSince` from `saveLogic.ts`, and "Project saved" follows the stop, or
takes its place if the stop still waits to be heard
**Supersedes:** none
**Deferred:** none

## 2026-12-22 — CORE-08 — Stage 3, the mend's review: every start, end and refusal of an export is heard, in order
**Decision:** The exporter tells each start, second press, cancel, end and
refusal through the announcement queue as essential, each in the place it
happened, and a refusal's notice is no longer an alert, because the last thing
heard of exports must never contradict what the exporter is doing (WCAG 4.1.3,
an AA failure, which blocks).
**Rationale:** The review of the mend below found one blocker: after a cancel
and a start straight after it, three edits pushed "Starting..." out unheard, so
"Video export cancelled" was the last thing said while an export ran. The entry
below kept the start routine as confirming the author's own press; that reason
is withdrawn. The review's mend, the start essential under a key of its own, is
taken, but a walk of the exporter's every step from every state, on the real
exporter and queue, showed it does not close the class. Four faults were left:
a refusal, an alert, was heard at once, so its own export's "Starting..." could
follow it with nothing running; so could an older cancel or end; a start within
2 s of a refused one merged into the "Starting..." still showing and was never
said; and two videos finished within one second share a name, so the second's
end merged into the first's and "Starting..." came last. One rule mends all
five: every such message takes back its own words still waiting, then joins the
end of the queue. That needs the refusals in the same queue, as
`UI-STANDARDS.md` asks of important status changes. Autosave's notice also has
no role and is said by the queue (`recovery/Notice.tsx`, point 4), but as
assertive (`recovery/noticeLogic.ts`), ahead of what waits; so an export's
refusal is the one notice said politely. `exporterHeard.test.ts` walks 247,584
cases: every sequence of up to four steps with none, one or four edits after
each, and of five and six with the same edits after each, over four paces, with
the region quiet or a message showing. It finds no fault; the last news is heard
within 16 s of its happening, 14 s for one export alone, and an older ending in
other words still unheard would add 2 s. The journey export-notices-past-edits
now starts again straight after its cancel, and was red before the mend with
both starts lost. Digest rules applied: the app opinion's Level ("an AA failure
blocks"); Nielsen 1 and 9; house conventions. What the entry below decided is
kept and widened: a cancel and a rounded size stay essential, and CORE-08.A21
stands as given there.
**Assumption:** CORE-08.A22 — a refused export is said in its turn, politely, a
few seconds late at most, and no longer at once as an alert; its notice looks
the same and shows at once — undo: `role="alert"` on the notice in
`ExportVideo.tsx` for `NO_ROLE`, and no `tell` in `refuse`, which brings the
first three faults back
**Assumption:** CORE-08.A23 — the same news told again before it was heard is
said once, in the later place, so someone who starts and cancels quickly hears
the last start and cancel, not every one — undo: drop `takeBack(key)` from
`tell` and let the queue keep each, which makes the wait grow with every press
**Supersedes:** 2026-12-22 — CORE-08 — Stage 3, Codex round 1: a cancel and a rounded size are always heard
**Deferred:** none

## 2026-12-22 — CORE-08 — Stage 3, Codex round 1: a cancel and a rounded size are always heard
**Decision:** "Video export cancelled" and the notice that a video's size was
rounded are marked essential in the announcement queue, as the export's end is,
because Codex showed both could be pushed out unheard by edits (WCAG 4.1.3, an
AA failure, which blocks).
**Rationale:** Codex gpt-6-astra, round 1 on stage 3 (#282), revise, Floor: no:
"Cancellation and size-rounding notices can disappear unheard", and of the wish
that held them, "Listing these in CORE-08.2 defers them; it does not grant an
exception." The queue keeps every essential message and says it in turn, 2 s
each, so none starves another. Three rules keep the mend from adding a fault:
what waits of one export is heard in the order it happened, start, size,
progress, end; a second cancel while the first's words still wait is said once,
after the second start, since merged into the first it would leave "Starting..."
the last thing heard with nothing running; and a refusal takes its own size
notice back (CORE-08.A21). The exporter's other messages were weighed. The end
and "A video export is already running." are essential already; a refusal is the
page's alert. The start and 25, 50 and 75% stay routine: they confirm the
author's own press or are overtaken by the next mark and the end, which is
always heard, and focus goes to Cancel as an export starts. Tests, each red with
its part of the mend taken out: the real exporter on the real queue
(`exporterLogic.test.ts`), and the journey export-notices-past-edits, Undo and
Redo pressed twice after each notice. CORE-08.2 no longer lists the two; the
limits Codex named that no record held are CORE-08.3. Digest rules applied: the
app opinion's Level ("an AA failure blocks"); Nielsen 1; house conventions.
**Assumption:** CORE-08.A21 — a size notice still waiting when its export is
refused is taken back, not said: "The video is 1920 by 1080" after the alert
"Video not exported" would tell of a video that was not made; one already
showing, or shared with a finished export, stays — undo: drop the two
`takeBack(sizeKey)` calls in `exporterLogic.ts`
**Supersedes:** none
**Deferred:** none

## 2026-12-22 — GATE-08 — The two slowest browser tests are split in two
**Decision:** "orientation: pen-drawn" is two tests, portrait and landscape, and
"journey: route-order-by-pointer" is two journeys, each part on a page of its
own, with every step and check kept and the 60 s limit, no retry and the number
at once as they were, because one of them passed the owner's mark of 57 s.
**Rationale:** The owner's answer by card on 21 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-21-1958-core-07-08-gate-08.md, item 6), word for word: "When
one passes 57 s (Recommended)"; the card said that past 57 s the two are split
before the next landing, and no work until then. On main both ran about 54 s; on
CORE-07's stage 4, not yet landed, route-order-by-pointer took 57.2 s on 22 Dec
(the lane's PROBE-329). That reading came from a failing run, narrowed to two
tests, on the branch core-07/stage-4: a step waited out words that never came.
The read-only review of this split puts a passing run there at about 55 s, its
estimate, so the mark was read cautiously (GATE-08.A2). Measured, each
orientation is half of the first, 27 s of it opening the slow state six times;
the second is spread along its twelve steps. So the first asks for its
orientations apart (`orientationsApart` on the state, read in
`tests/a11y/adaptation.spec.ts`), and the second keeps steps (1) to (4) and (6)
to (8) in one journey and (5) and (9) to (12) in the other. On the split branch,
off main at `6726009`, each part passed alone three times: portrait 27.0 to 27.2
s, landscape 26.9 s, the first journey 27.5 to 27.7 s, the second 31.0 to 31.2
s. In a whole accessibility run (525 passed in 13.6 minutes, where main had
523), with other worktrees' browser runs beside it, they took 26.5, 26.5, 26.9
and 30.4 s; the slowest test is now "forced colours: stop-panel-label-more",
48.9 s in that run, 42.2 s on main. Proof that nothing was dropped: the
journey's code before holds 55 checks, and the two after hold every one, with
one set-up check more (the lane's PROBE-331/checks.txt); and planted faults,
each alone, in one run against the test as it was and its parts
(PROBE-331/plants/RESULTS.txt). Of the eighteen faults the journey's header
lists, fourteen turned the whole red and each turned one part red; four turn
neither red now, a later guard covering each, and with that guard out too all
four do. Of twelve planted against the orientation test (content, cue, each kept
function, in one orientation or both), eleven turned the whole red, and a part;
the line left undrawn turned neither, as the guide draws over it, and with the
guide gone too turned all three (wish GATE-08.2: the check of the drawn line
reads the guide as the line). Where the whole ended within its limit the
failures' words were the same, but for the page's height in one. Row 2.5.7 is
claimed by the first journey alone, which holds the drag and both buttons; a
set-up check that fails in the second fails row 2.5.2 there, where it failed
both rows before. `project/a11y/coverage.json` counts no tests and is unchanged
by this; its dated evidence for 2.5.7 keeps the journey's name before the split.
Wish GATE-08.1 — retired — paid by this entry. Digest rules applied: house
conventions, 80 characters for Markdown and 120 for code.
**Assumption:** GATE-08.A2 — the owner's mark counts as passed when a branch not
yet landed passes it, so the split lands before that branch; and it counts
though the 57.2 s came from a failing, narrowed run on core-07/stage-4 that
waited out a missing message, where the reviewer estimates a passing run at
about 55 s, under the mark: a cautious reading — undo: revert this entry's
change to `tests/a11y/`
**Assumption:** GATE-08.A3 — only the two tests he named are split; the next
slowest (41 to 49 s in the whole run) stay whole — undo: `orientationsApart:
true` on a state whose orientation test is slow
**Assumption:** GATE-08.A4 — step (5), Escape during a drag, stands in the
second journey, so that in an engine with no synthesised touch each journey
still does something — undo: move it back after step (4)
**Supersedes:** none
**Deferred:** none

## 2026-12-22 — CORE-07 — Codex round 1's limits on stage 3 named; what its entry said of `toggleTap` corrected
**Decision:** Stage 3's entry said `toggleTap` reads `workedRoute`; it does not:
it takes the route of the point under the tap; because Codex's review of stage 3
found the entry wrong, and its other four limits not yet in the record are named
as wishes CORE-07.16 to .19.
**Rationale:** Codex gpt-6-astra approved stage 3 (`0d28d06`) at round 1 with no
blocking finding and named eight limits. Three stood already in wish CORE-07.6.
On this one, word for word: "The rationale incorrectly says `toggleTap` reads
`workedRoute`; it uses the hit point's route directly." The code is as Codex
says (`src/editor/canvas/pen.ts`): `workedRoute` is read by `chooseTap`,
`penTap` and, in `editKeys.ts`, `selectedOnRoute` and `selectAll`. This entry
supersedes stage 3's for that clause alone, the rest of it standing. The other
four, each a wish line: criterion 4's paths (CORE-07.16), the abstraction plan's
§16.1 for `workedRoute` (CORE-07.17), the landing message's Standards line
(CORE-07.18) and long lines (CORE-07.19). No code changes for any of them.
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** 2026-12-22 — CORE-07 — Stage 3: the canvas works on the chosen
route
**Deferred:** CORE-07

## 2026-12-22 — CORE-07 — Codex round 2's limits on Save: the two a person meets are mended, the rest named as wishes
**Decision:** While any field on the page shows a text it refused, no way of
saving saves: nothing is written, focus goes to that field, its refusal still
shown, and the page says the project was not saved; and Cmd or Ctrl+S in an open
context menu closes it and saves; because Codex round 2 on Save showed the value
from before the typing saved under the words "Project saved", and the chord lost
in the menu.
**Rationale:** Codex gpt-6-astra approved Save (`bc6c6dd`) at round 2 and named
twelve limits; the lead asked for the two a person meets to be mended and the
others named. The first, word for word: "SettingField.tsx:129 ignores a draft
commit's refusal: an in-memory check with Width `9999999` saved the previous
`1920` and announced "Project saved", leaving the invalid draft displayed." The
draft slot's entry (`src/editor/kit/draft.ts`) now gives back whether the field
took its text, and the dispatch (`dispatch.ts` point 3) runs Save only then,
else the page's `saveStopped`, one more status message. The key is taken either
way. Tests, each seen red with its part of the mend out:
`dispatch.test.ts` (the save runs whatever the field answers),
`saveDraft.test.ts` (9999999 in Width on the real field, store and saver) and
the journey `save-stopped-by-refused-text` (the field's view answering true).
The review of this mend found it one path wide: once focus had left the field,
"Save project", the chord pressed elsewhere or in the preview's menu, and the
chord over a refused rename, focused or not, still said "Project saved" over the
refused text. So each field that shows a refusal is held while it shows it
(`holdRefused`, `draft.ts` point 4: the number fields and the stop's rename),
`enterDraft` asks those too and puts focus in one that still refuses, and the
button asks as the chord does (`askToSave`, `dispatch.ts`). A field corrected,
given up by Escape or no longer drawn is let go, so nothing out of sight stops a
save; a rename typed and never refused is still left out (wish CORE-07.2); Open
is unchanged. The review of that found the stop's own words leading a rename
back to the fault: its error clears as the label is shortened, so it was let go,
and the next save wrote the old label and said "Project saved". So a rename once
refused is held until it is entered or closed (`OpenRename`, `listLogic.ts`),
and a save tries it as it tries a number field, by the commit Enter runs
(`enterRename`): taken, it is one Undo step before the file is made, and the
rename closes; refused again, the save stops. Tests, each seen red:
`saveDraft.test.ts` (corrected; past the limit again; never refused; its stop
gone) and the journey `save-stopped-by-refused-rename`, the label corrected. The
review of that found the rename so closed taking focus to its stop's row a frame
after the save had put it in another field still refused, where Backspace then
deleted the stop. So `enterDraft` alone decides where focus goes, once every
held field has been asked: the rename gives back its move, made only when none
refuses (`draft.ts` point 5). Tests, each seen red: `saveDraft.test.ts` (the
chord, the other field refused before the rename or after) and the journey
`save-stopped-behind-corrected-rename`; the button, never at fault, is held too.
Wish CORE-07.7, which had named the button, is paid off by this and struck.
Tests, each seen red: `saveDraft.test.ts` (the button, the chord elsewhere, a
rename) and `menuSave.test.ts` (the menu) with `enterDraft` asking the focused
field alone; the journeys `save-stopped-after-leaving-field` and
`save-stopped-by-refused-rename` with that, with each view's hold out, and with
the button not asking. The plan's §16.1, for `holdRefused`: one concept, a field
showing a refused text; one reason to change, what stops a save; its users are
the number field and the rename, its one reader `enterDraft`; tested without the
page.
The second, word for word: "ContextMenu.tsx:116 stops Cmd/Ctrl+S before the
dispatcher without cancelling its default: Save does not run from an open
context menu, and browser Save Page remains available." The kit's menu now takes
an optional `passes`: a key the page names as its own closes the menu, focus
back to its opener, and travels on uncancelled to the editor's one listener,
which runs it and cancels it (`keptInMenu`, `ContextMenu.tsx` point 6). The page
names Save project's chord alone (`passesMenu`, `keys.ts`), so the menu keeps
every other key; Open project's chord has the same fault there and was not in
Codex's limit (wish CORE-07.8). Tests, each seen red with its part out:
`menuSave.test.ts` (the pass taken out of `keptInMenu`) and the journey
`save-from-open-menu` (`passes` left off the preview's menu).
The other ten limits, each a wish line. Three stood already: a rename not
entered is left out of a save (CORE-07.2), and two the owner accepted, the
download in Safari and Firefox (CORE-07.4) and a Save window always blocked
(CORE-07.5). Seven are new: CORE-07.9 to CORE-07.15.
The plan's §16.1, for `keptInMenu` with `passes`: one concept, whether a key in
the menu is the menu's; one reason to change, which keys the page keeps; its
consumer is the preview's two menus, and the kit cannot read the key table
itself, which is the shell's; tested without the page. Paths beyond the item's
`src/editor/outline/**`, named as widened: `ContextMenu.tsx`, `SettingField.tsx`
and `draft.ts` in `src/editor/kit/`; `dispatch.ts`, `keydown.ts`, `keys.ts`,
`saveLogic.ts`, `Save.tsx` and `Preview.tsx` in `src/editor/shell/`, with their
tests; `src/editor/App.tsx` and `src/editor/lists/Lists.tsx`;
`tests/a11y/project.mjs` and `project/a11y/coverage.json`. Digest rules applied:
house conventions (120 characters for code, 80 for Markdown); JSDoc on each
export; Nielsen 1 and 9 (a stopped save is said, with what to do); WCAG 2.1.1
(the chord works from the menu), 2.4.3, 3.3.1 and 4.1.3.
The owner reviewed A13 to A16 by card on 22 Dec 2026, by 18:51 UTC (the lane's
JOE-ANSWERS-2026-12-22-1851-core-07-a13-a21.md). On A13 and A14, word for word:
"Save nothing until fixed (Recommended)", the card saying "Stays as built, with
those words. What you see on the page is always what is in the file. The catch:
one bad value holds up saving everything else until you fix it or press Escape."
(not chosen: "Save the last good value"). On A15 and A16, word for word: "Accept
both (Recommended)", the card saying "Both stay as built, once A16's last repair
has passed its tests and review." (not chosen: "Accept A15, drop A16";
"Neither"); that repair, where focus goes, passed its review with no findings.
What the four read-only reviews left is wish CORE-07.20.
**Assumption:** CORE-07.A13 — while any field on the page shows a text it
refused, a number field's or a stop's rename, saving by any way ("Save project",
or Cmd or Ctrl+S pressed anywhere) saves nothing at all, rather than saving the
value held before, and focus moves to that field — undo: a later commit has
`askToSave` save whatever `enterDraft` gives back
**Assumption:** CORE-07.A14 — a save so stopped is said each time, after the
field's own refusal: "Project not saved. Correct the value in the field, then
save again." — undo: a later commit drops `SAVE_WORDS.stopped` and its call
**Assumption:** CORE-07.A15 — Cmd or Ctrl+S in an open context menu closes the
menu, no item chosen and focus back on the preview, then saves; it does not wait
for the menu to be closed by hand — undo: a later commit leaves `passes` off the
preview's menu
**Assumption:** CORE-07.A16 — a save first tries each refused text again, a
number field's or a stop's rename, the rename as it now reads if corrected since
and not entered, so one that would be taken by now is entered, as Enter would,
and saved; with more than one still refused, focus goes to the one refused
first, or stays in one that has it — undo: a later commit has `enterDraft` stop
at each refused field without asking it again, and holds a rename only while its
error shows (`renameHeld`, `Lists.tsx`), or one corrected would stop every save
until Enter or Cancel rename; a correction not entered is then left out of the
file again, with "Project saved" said
**Supersedes:** none
**Reviewed:** CORE-07.A13, CORE-07.A14, CORE-07.A15, CORE-07.A16
**Deferred:** CORE-07

## 2026-12-22 — CORE-07 — Stage 3: the canvas works on the chosen route
**Decision:** The pen, Delete, Duplicate, Select all and the nudge act on the
chosen route, the one the selection is on, and a plain click on another route's
point chooses that route with that point alone selected, never an undo step;
with no route chosen they act on the scene's first route, as before; because
the owner answered "The chosen route (Recommended)".
**Rationale:** The owner's answer by card on 21 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-21-1958-core-07-08-gate-08.md, item 2), word for word: "The
chosen route (Recommended)". The card said: "Clicking another route's point
chooses that route; the pen, Delete, Duplicate, Select all and the nudge act on
it." Built in `src/editor/canvas/` only: `workedRoute` (pen.ts) names the route
the canvas works on, and the four places that took the scene's first route
(`penTap`, `toggleTap`, the Editing keys' `selectedOnRoute` and `selectAll`)
read it; `chooseTap` is asked before the pen for a plain tap. Unit tests in
dom.test.ts (the describe "the chosen route", 9, and three earlier tests
changed where the old behaviour was pinned), each seen red with its part taken
out (the lane's PROBE-321/red-checks.txt). The journeys on the page are three,
in `tests/a11y/project.mjs` (stage 3b, sub-chat 323, on the same branch):
`pen-on-the-chosen-route` draws on Route 2 and leaves Route 1 unchanged, then
chooses Route 1 by its point; `pen-with-no-route-chosen` draws on Route 1 with
none chosen; `edit-keys-on-the-chosen-route` does Select all, the nudge,
Duplicate and Delete on Route 2; each seen red under planted faults, five in all
(the lane's PROBE-323). `project/a11y/coverage.json` is unchanged: they prove
rows 2.5.2 and 2.1.1, already required there, and add no feature. Paths beyond
the brief's: `project/decisions-2026-12.md` and `project/archive-index.md`,
where `tools/archive.mjs` moved the log's oldest entry to keep 45 live, as the
owner asked at each landing.
The owner reviewed A9 to A12 by card on 22 Dec 2026, by 15:14 UTC (the lane's
JOE-ANSWERS-2026-12-22-1514-core-07-a9-a12-escape.md), word for word: "Accept
all four (Recommended)", each described on the card, which said "All stay as
built and are recorded as reviewed by you. They follow your 21 December answer,
"The chosen route"." (not chosen: "Step through them", "Lines choose a route
too"). On Escape letting go of the chosen route, so that the next edit goes to
Route 1 and Select all then Delete empties it, until Undo, he answered by card
at the same time, word for word: "In stage 5's design (Recommended)", the card
saying "Left as it is for now, and settled before "Add route" lets anyone make a
second route. Nothing is held up." (not chosen: "Fix it now"). So stage 5
settles it before it adds "Add route"; wish CORE-07.6 holds it with the review's
two others.
**Assumption:** CORE-07.A9 — a click on another route's point selects that point
alone, so the pen stands on it and the next click on the picture joins from it —
undo: choose the route with no point selected
**Assumption:** CORE-07.A10 — with no route chosen, a click on another route's
point than the first's chooses that route too, as a click on the first route's
point selects it — undo: with nothing chosen, only the first route's points
answer a click
**Assumption:** CORE-07.A11 — the command key with a click on another route's
point chooses that route with that point alone, as a plain click does, where
before it meant nothing — undo: the command key acts on the chosen route only
**Assumption:** CORE-07.A12 — a click on another route's line, or its "+", still
means nothing; only a point chooses — undo: a line chooses its route too
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** none
**Reviewed:** CORE-07.A9, CORE-07.A10, CORE-07.A11, CORE-07.A12
**Deferred:** CORE-07

## 2026-12-22 — CORE-10 — Stage 1, the exported page's real player, is built ahead of CORE-08's close, on the owner's word; criterion 4's paths widened by name
**Decision:** CORE-10's stage 1 is built beside the landing queue, before
CORE-08 has merged, because it needs nothing from Export video: the exported
player checks its scene, draws it through the one composer, plays it on the one
transport and fits its canvas to its box, with nothing on the page yet.
**Rationale:** The item's Now line said "Start once CORE-08 has merged"; D326
set the same kind of line aside for CORE-09. Asked in an outside chat "Shall I
ask lead 4 to start HTML export's stage 1 alongside the current queue?", the
owner answered, word for word: "if it sounds a fine approach to you, given
earluer discussions". Asked then "Shall I start drive 15 and sub-chat 313
now?", he answered: "great. carry on as you see fit with my full permission".
Stage 1 only: not stages 2 or 3, not a merge, not a release.
`src/exported/frame.ts` is the player without its page, tested in Node;
`src/exported/player.ts` finds the page's parts and hands them over, and no test
reaches it until stage 5. `src/exported/parts.ts` names every part's id, the
controls' included, so stages 2 and 3 can be built side by side; the page starts
the player by `RoutePlotterPlayer.start()`. The page's data gives the background's
size even when the picture is left out, since the scene is measured by it.
The build refused the real player for the words "a video export is made" in a
description (wish STACK-09.2, paid off here and struck): its pattern for an
import or export statement is replaced by Node's own parser, which compiles the
script as the plain script the page holds and never runs it. Every statement the
pattern refused is still refused, with `import"x"` and `import.meta`, which it
missed. The parity test with the playing preview is a stage 1b, as the brief
said it should be once the builder's context passed its line. The
editor's seed and canvas size are written a second time for the player, each
pair held equal by a test, until wish CORE-10.1 moves them.
The owner reviewed A1 to A5 by card on 22 Dec 2026, put at about 13:51 UTC and
answered by 15:05 UTC (the lane's
JOE-ANSWERS-2026-12-22-1505-core-10-a1-a5.md), word for word: to A3, "Dots for
now (Recommended)", the card saying "HTML export goes ahead, and a listed wish
(CORE-13.4) fixes the preview, video and page together later, with no date set.
This departs from the v4 plan, which said the page would load these pictures."
(not chosen: "Pictures from the start"); to A1, A2, A4 and A5, "Accept all four
(Recommended)", each described on the card, which said "All stay as planned and
are recorded as reviewed by you. A2 and A5 differ from v3." (not chosen: "Step
through them", "Hold HTML export"). So A3's departure from the plan's §14 stands
on his word.
**Assumption:** CORE-10.A1 — criterion 4's paths are widened by name to
Vitest's list and the build's check in `vite.config.mjs`, `tests/bundle/` and
the records, as D327 did for CORE-09 — undo: restore the criterion and move the
changes to an item of their own
**Assumption:** CORE-10.A2 — a scene with no picture can be exported, where v3
refused, since v4's preview plays without one — undo: refuse it in stage 4
**Assumption:** CORE-10.A3 — the project's own pictures and the drone stay dots
on the page, as in the preview and the video, until wish CORE-13.4 mends all
three, a departure from the plan's §14 — undo: hand the page's pictures in
**Assumption:** CORE-10.A4 — the page never starts by itself, as v3's did not —
undo: play once started
**Assumption:** CORE-10.A5 — v3's K key is dropped on the page, since a
single-letter shortcut needs an off switch (WCAG 2.1.4); Space, Home, End and
the arrows stay — undo: add the key with its switch in stage 2
**Supersedes:** none
**Reviewed:** CORE-10.A1, CORE-10.A2, CORE-10.A3, CORE-10.A4, CORE-10.A5
**Deferred:** CORE-10

## 2026-12-22 — CORE-21 — The owner accepts CORE-21.A1 to A5 by number, unread
**Decision:** CORE-21.A1 to A5 are recorded as reviewed, because the owner
answered "Accept all 21" to the 21 assumptions written inline and never put to
him, CORE-21.A1 to A5 among them; he accepted them by number without reading
them.
**Rationale:** The owner's answer by card in the chat "Questions walkthrough 2"
by 00:25 UTC on 22 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-22-0025-core-20-08-media-assumptions.md), word for word:
"Accept all 21". The card covered CORE-08.A1 to A9, A14 and A15, CORE-07.A1 to
A5 and CORE-21.A1 to A5, and said they would all be recorded as reviewed now,
without his seeing them; the recommended option had been to step through them.
So the record says he accepted these five, not that he read them; each stays
open to his later word. The other sixteen are recorded with their own items.
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** none
**Reviewed:** CORE-21.A1, CORE-21.A2, CORE-21.A3, CORE-21.A4, CORE-21.A5

## 2026-12-22 — CORE-07 — Stage 2, blocker 1: a Save window in Chrome and Edge, the download elsewhere a named limit
**Decision:** Where the browser has a Save window (Chrome and Edge on a
computer) each save asks for the place first and marks the project saved only
once the file is written; Cancel says "Save cancelled" and keeps the warning;
elsewhere the download stands, flaw included; because the owner answered "Save
window in Chrome, Edge (Recommended)", which changes his 17 Dec answer there.
**Rationale:** The owner's answer by card at about 10:13 UTC on 22 Dec 2026
(lane `JOE-ANSWERS-2026-12-22-1013-save-277-core-21.md`), word for word: "Save
window in Chrome, Edge (Recommended)". The card said: "Every save there opens a
Save window with the dated name filled in; Cancel says "Save cancelled" and
keeps the warning. Safari and Firefox stay as now, flaw included. About a stage
of work. Changes your 17 Dec answer that each save simply downloads a new dated
file." So this changes his 17 Dec answer ("a new dated file at each save", the
entry of 2026-12-21 above) for Chrome and Edge on a computer; elsewhere that
answer stands, with its flaw. Not chosen: "Always keep the warning", "Only
change the words". It mends Codex round 1's blocker 1 ("A cancelled or failed
download still marks the project saved") where the browser can tell, and names
it a limit where it cannot (`HANDOVER-315-save.md`, phase A: a link download
tells the page nothing afterwards, in any browser), with wish CORE-07.4 for a
later answer there. Built by builder 317: `src/editor/shell/picker.ts`, the
page's half, finds `showSaveFilePicker` at each press and asks it at once with
the dated name, inside the press's user activation; the saver
(`saveLogic.ts` point 9) is handed it as `askPlace`, makes the file only once
a place is given, writes it there instead of downloading it, and marks the
store and says "Project saved" only once the write and the browser's `close()`
resolve. Cancel (an `AbortError`) makes and marks nothing and says "Save
cancelled" (`SAVE_WORDS.cancelled`), as Open's "Open cancelled"; a failed
write or close is a refusal in io's words with the next action, as a failed
download is. The button and Cmd or Ctrl+S take the same path, the draft of
Codex round 1's blocker 2 entered first. That draft commit is Save's only:
Cmd or Ctrl+O in a field gives the typed text up, as the owner answered on
FINDING-269, "Drop it on open (Recommended)" (builder 318, check r3). The
dated name is now read at the press, before the file is made, on both paths. No new dependency; Save's own
files only. Tests: Node with a stand-in Save window (saved, marked only after
the write, Cancel, a failed write, a failed window, no window, one save at a
time), each seen red with its part of point 9 taken out; on the page the
download journeys run with the window taken off, and the journey
save-window-cancel-keeps-warning, with a stand-in window, shows "Save
cancelled" with the warning kept and a save to the place given. Digest rules
applied: house conventions (120 characters for code, 80 for Markdown); JSDoc on
`Place`, `askPlace` and the new members; Nielsen 1 ("Save cancelled" said), 3
(Cancel leaves everything as it was) and 9 (a failed write names the next
action). The owner reviewed A6 to A8 by card on 22 Dec 2026 (by 12:47 UTC):
A6, "Show an error (Recommended)", to a card that said "if something on a
computer always blocks the window, trying again fails too, so you couldn't
save in that browser" (not chosen: "Download instead"), a named limit, wish
CORE-07.5; A7 and A8, "Accept both (Recommended)".
**Assumption:** CORE-07.A6 — a Save window that fails other than by Cancel
(not allowed, or no window after all) is a refusal with the next action, never
a fall back to the download — undo: a later commit downloads instead
**Assumption:** CORE-07.A7 — "Saving project…" shows from the press while the
Save window is open, since one save at a time holds from the press — undo: a
later commit shows the busy line only once a place is given
**Assumption:** CORE-07.A8 — the Save window offers one kind, "Route Plotter
project" (.zip), and opens where the browser chooses (no start folder) — undo:
a later commit names a start folder or more kinds
**Supersedes:** none
**Reviewed:** CORE-07.A6, CORE-07.A7, CORE-07.A8
**Deferred:** none

## 2026-12-22 — CORE-07 — The owner accepts CORE-07.A1 to A5 by number, unread
**Decision:** CORE-07.A1 to A5 are recorded as reviewed, because the owner
answered "Accept all 21" to the 21 assumptions written inline and never put to
him, CORE-07.A1 to A5 among them; he accepted them by number without reading
them.
**Rationale:** The owner's answer by card in the chat "Questions walkthrough 2"
by 00:25 UTC on 22 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-22-0025-core-20-08-media-assumptions.md), word for word:
"Accept all 21". The card covered CORE-08.A1 to A9, A14 and A15, CORE-07.A1 to
A5 and CORE-21.A1 to A5, and said they would all be recorded as reviewed now,
without his seeing them; the recommended option had been to step through them.
So the record says he accepted these five, not that he read them; each stays
open to his later word. The other sixteen are recorded with their own items.
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** none
**Reviewed:** CORE-07.A1, CORE-07.A2, CORE-07.A3, CORE-07.A4, CORE-07.A5

## 2026-12-21 — CORE-08 — Stage 3, Export video on the page: Format, progress, Cancel, the download and refusals in words
**Decision:** Export video goes on the page after the Video export section: a
Format Select (MP4 or WebM), the Export video button, a progress bar and
Cancel while it runs, the download, and refusals in words, over stage 2's job
and stage 1's encoder, through one exporter the page's session makes; the
author keeps editing while it runs. v3's "MP4 resolution too large" dialog is
held to stage 4 (wish CORE-08.1); because the brief (lane
`BRIEF-309-core-08-stage-3.md`) and the plan's stage 3 ask for exactly that,
and its size line moves the dialog when the chat's context passes 100k.
**Rationale:** The context passed 100k before any building (97.5k of it the
chat's tools and prompt), so the size line held the dialog, as written, not
cut silently; an MP4 refused for its size still gets the probe's words, which
name a smaller size or the other format. Playwright's Chromium has no H.264
encoder or decoder (every H.264 setting answered false), so the journeys prove
WebM and MP4 is proved in Chrome by hand. In a browser: a WebM encoded, played
back at the export's size and length, unchanged by Width edited during the
run (DEF-58); two exports straight after opening give the same first, middle
and last frame, 0 values differing (REL-725.2); Cancel by button and by Escape
inside the controls; nothing to play refused. Stage 2's limits mended: a
Cancel while the muxer is cleaned up no longer replaces an encoder's failure
(a test red without the mend); `probeCodec` takes a signal and tries no
candidate after Cancel; the picture's failure words give a way out. Digest
rules applied: house conventions and JSDoc (a purpose comment on every
export); Nielsen 1 (progress shown and said), 3 (Cancel), 9 (each refusal says
what to do); Carbon's Select, button, progress bar and notification; WCAG 2.2
AAA by the pack, which failed Carbon's radios (2.1.1, 2.5.5, 1.4.11, 1.4.1,
2.4.11, 2.4.12), as PROBE-282 found for the swatches. The abstraction plan's
§16.1: `createExporter` is one concept, one export at a time over the job, with
one consumer, the panel; it takes its parts as stage 2's job does, so Node
tests every ending. The owner's answers by card in the chat "Questions
walkthrough 2", by 00:25 UTC on 22 Dec 2026 (the lane's
`JOE-ANSWERS-2026-12-22-0025-core-20-08-media-assumptions.md`), word for word:
to whether video export sets coverage's `media` feature present, "Keep it
absent (Recommended)", which overrides STACK-08's note that an export people
watch sets it; the note now says why an exported file does not count. To
CORE-08.A10 to A13 and A16 to A18, this stage's visible choices, each put to
him with its recommendation, "Accept all seven (Recommended)". To CORE-08.A1 to
A9, A14 and A15, on a card that also held CORE-07.A1 to A5 and CORE-21.A1 to
A5, "Accept all 21": the card told him they would be recorded as reviewed
without his seeing them, so he accepted them by number, unread, and the
recommended option, to step through them, was not taken. A1 to A9 were written
inside the paragraphs of stage 1's and stage 2's entries, which the checker
does not count and which are not edited; they are given their own lines here,
word for word, so the review can name them. Lead 3 ruled A18 kept before the
card. To CORE-08.A19 and A20, by card in the chat "Questions walkthrough 4" at
15:34 UTC on 22 Dec 2026 (the lane's
`JOE-ANSWERS-2026-12-22-1534-core-08-a19-a20.md`), word for word: to A19, what
lies behind the route in a video from a project with no picture, "White, as
with Show image off (Recommended)", the card having told him that the editor's
preview stays a very pale grey (#f4f4f4) while the video is pure white until
stage 4 turns the preview white; to A20, how that white is drawn, "Accept as
built (Recommended)".
**Assumption:** CORE-08.A1 — (stage 1's entry, 2026-12-17) the loop answers
`done`, `cancelled` or `failed` and never rejects, where v3 threw — undo: throw
on failure
**Assumption:** CORE-08.A2 — (stage 1's entry) mediabunny is reached through a
one-line plain JavaScript loader typed narrowly beside it, as io types jszip,
because its own types clash with v4's DOM library — undo: read mediabunny's
types once v4's library takes them
**Assumption:** CORE-08.A3 — (stage 1's entry) v3's two-second still start is
not ported, since Hold at start does that job — undo: add a start buffer to the
frame plan
**Assumption:** CORE-08.A4 — (stage 1's entry) the loader is named
`#mediabunny` through `package.json`'s `imports` and typed by an ambient
`declare module`, the shape knip reads as a declaration (a module-shaped `.d.ts`
beside the `.js` was reported unused; mediabunny's `exports` closes jszip's
untyped-subpath shape) — undo: import `./mediabunny.js` and list its `.d.ts` in
knip's ignore
**Assumption:** CORE-08.A5 — (stage 2's entry, 2026-12-18) the job probes the
encoder itself, as only it knows the rounded size — undo: take a ready `Probe`
and refuse one of another size
**Assumption:** CORE-08.A6 — (stage 2's entry) a module's reports go to a
required `onReports` for each frame with any, and the export goes on — undo:
collect them into the answer
**Assumption:** CORE-08.A7 — (stage 2's entry) a picture whose header cannot be
read is loaded and closed but the frame takes no image, as the preview does —
undo: refuse in words
**Assumption:** CORE-08.A8 — (stage 2's entry) only a length of 0 or less is
refused as nothing to play, so an empty scene with Hold at end exports the
background, where v3 refused a blank project in words (`noRouteExport.test.js`'s
export items) — undo: refuse a scene with no line, or leave it to stage 3's
`hasSomethingToPlay`
**Assumption:** CORE-08.A9 — (stage 2's entry) the composer's `catalogue` is an
optional part, handed in only by the report test — undo: drop it for a real
failing scene
**Assumption:** CORE-08.A10 — Format is a Select, as Scene length is — undo:
ARIA radios on the kit's `radioKey` and `radioTabStop`
**Assumption:** CORE-08.A11 — Export video stays on while an export runs and a
second press is refused in words ("A video export is already running.") —
undo: disable it
**Assumption:** CORE-08.A12 — Escape cancels only with focus inside the
export's controls, where v3 took Escape for the whole window — undo: a window
listener
**Assumption:** CORE-08.A13 — a refusal is an alert notification and not said
through the queue as well, so it is heard once, as Open's — undo: say it too
**Assumption:** CORE-08.A14 — a frame's reports are gathered and given to the
page's `reportError` once, at the end — undo: one per frame
**Assumption:** CORE-08.A15 — frames are drawn on an OffscreenCanvas, and the
file's object URL is let go 40 s after the click — undo: a page canvas, or let
it go at once
**Assumption:** CORE-08.A16 — nothing to play is the Play button's rule
(`hasSomethingToPlay`), which answers A8's weighing: a blank project is
refused, as in v3 — undo: the job's 0-second rule alone
**Assumption:** CORE-08.A17 — progress is said in v3's words, "Exporting WebM
25%", not "Exporting video" — undo: change the words
**Assumption:** CORE-08.A18 — a disabled Format Select keeps the theme's strong
lower border (3.3:1) where Carbon makes it transparent (1.10:1 under the pack's
1.4.11) — undo: exempt disabled controls in the pack's helpers, which WCAG
allows
**Assumption:** CORE-08.A19 — a video's background is white wherever no picture
is drawn, in a scene with no picture as with Show image off: a review found it
black there, where the editor shows pale grey and the default head all but
vanished. The owner was asked only what lies behind the route with Show image
off, and chose "White (Recommended)", in preview and video (by card, 21 Dec
2026, the lane's `JOE-ANSWERS-2026-12-21-1958-core-07-08-gate-08.md`); a scene
with no picture is this reading of it, and the preview stays pale grey until
stage 4 — undo: take `behind` out of `exportJob.ts`'s frame, or give it the
editor's grey
**Assumption:** CORE-08.A20 — that white is asked of the composer, by a new
optional field of its frame request, `behind`, which names no asker and only the
video passes; laid under each finished frame by the job alone, it slowed a
software canvas's video by a quarter and took two browser tests past 60 s —
undo: drop the field and lay the white under each frame in `exportJob.ts`
**Supersedes:** none
**Deferred:** none
**Reviewed:** CORE-08.A1, CORE-08.A2, CORE-08.A3, CORE-08.A4, CORE-08.A5, CORE-08.A6, CORE-08.A7, CORE-08.A8, CORE-08.A9, CORE-08.A10, CORE-08.A11, CORE-08.A12, CORE-08.A13, CORE-08.A14, CORE-08.A15, CORE-08.A16, CORE-08.A17, CORE-08.A18, CORE-08.A19, CORE-08.A20

## 2026-12-21 — CORE-21 — Older files open, anything missing at its default
**Decision:** Open takes a v4 file of save format 1 up to this preview's,
each scene field it lacks at its declared default, through the schema's own
`filled`; anything else wrong is refused as before. A newer format is refused,
saying a newer preview made it. Recovery restores the same way. This amends
PLAN-7 and D82, under which a preview opened its own format only.
The default comes from `defaultOf` (src/core/schema/fill.ts), never a second
list of fields; a value outside its range, a missing id or reference, and a
file lacking its mark (`app`, `format`, `version`) are refused; the images
are never filled. A file Save would refuse once filled is refused by Open, in
its too-large words, so a file opened can always be saved.
**Rationale:** The owner's card at 20:41 UTC on 17 Dec 2026, to "Once Save
exists, later previews open older files and fill anything missing with its
default": "Yes, once Save exists (Recommended)". Filling through the
declarations keeps the check the one judge, so a field declared later is
filled with no change to Open. Seven fixtures, the journeys' golden as Save
wrote it at f4b7bad (format 1) and at six CORE-13 commits (format 2), each
open equal to today's golden, and open, save, open is stable. The abstraction
plan's §16.4 asks `filled` to answer its §16.1: (1) one concept, a declared
field's default where a value lacks it, the one `defaultOf` gives a new entity;
(2) one reason to change, what a declaration holds; (3) its contract is its doc
comment's two lines; (4) a caller lists no fields; (5) the schema is coupled to
nothing new, as it walks declarations as `check` and `defaultsOf` do; (6) Node
tests it alone (fill.test.ts); (7) one consumer, older.ts, so it stands on
cohesion with the schema, as fill.ts's header says; (8) duplication is not
safer, as a second list would drift from the declarations; (9) one function
over a recursive walk; (10) no flag; (11) named for the domain, filled. Each
test was seen red on the old Open; six planted faults are each caught
(sub-chat 306's PROBE-306). Codex round 1 (mend 316): an earlier file just
under 15 MB opened and, filled, could not be saved; Open now measures the
project as Save writes it (written.ts) and refuses past Save's limits. A file
an app build wrote that this preview opened before needs no filling, so it is
saved to the same bytes and opens as before. Filling also skips a list past its
count, and copies a frozen value. The owner reviewed A6 by card at about 10:13
UTC on 22 Dec 2026: "Refuse at Open (Recommended)", to a card that said "As
built: the app says the file is too large and opens nothing, so anything that
opens can be saved. That rare project couldn't be opened in this version.
Nothing you can open today is lost." (not chosen: "Raise the limit a little"
and "Save smaller files").
Merged with main's CORE-20 by sub-chat 314 (no code conflict); the assumptions
below were written inline here until then and are restated, unchanged, one to
a field.
**Assumption:** CORE-21.A1 — every format from 1 to this one is filled, this
one too, since version 2 was raised once for CORE-13 and its later stages added
fields without a raise (the fixtures prove such files exist) — undo: fill only
formats below this one
**Assumption:** CORE-21.A2 — the mark (`app`, `format`, `version`) and the
images are never filled; a file lacking one is refused — undo: fill them too
**Assumption:** CORE-21.A3 — a format of 0, below 0 or fractional is left to
the check (invalid), no longer "another preview" — undo: refuse it as another
preview's again
**Assumption:** CORE-21.A4 — a file opened from an earlier format is not
counted as changed, and Save then writes this one — undo: mark it changed on
open
**Assumption:** CORE-21.A5 — the reason `other-preview` is renamed
`newer-preview`, read by io alone, so no page code changes — undo: keep the old
name
**Assumption:** CORE-21.A6 — a file that, filled, Save would refuse is refused
by Open in its too-large words, saying as this preview would save it — undo:
open it, and let Save say why it cannot save it
Digest rules applied: Nielsen's error wording (each refusal says what happened,
why and what to do), JSDoc on each export, house conventions (120 characters
for code, 80 for Markdown).
**Supersedes:** 2026-11-19 — PLAN-7 — Phase 7, the core end to end, opens
with what Phase 6 taught written into each item
**Reviewed:** CORE-21.A6
**Deferred:** none

## 2026-12-21 — CORE-07 — Stage 2, Save project: a new dated file at each save, beside Open, by button or Cmd or Ctrl+S
**Decision:** "Save project" stands after Open in the header with the preview's
notice beside it; a press or Cmd or Ctrl+S saves the store's project through
io's `saveProject` to a new download named
`route-project-YYYY-MM-DD-HHMMSS.zip`, marks the store saved and says v3's
"Project saved"; because the owner answered "Yes, after Choose picture
(Recommended)" to "each save downloads a new dated file, as in v3".
**Rationale:** The owner's answer by card at 20:41 UTC on 17 Dec 2026 (lane
`JOE-ANSWERS-2026-12-17-2041-next-four.md`), word for word above; the rest is
the lead's reading. Built in two parts by sub-chats 305 and 305b. The store's
`saved(project)` makes the project read at the press the baseline, so
`changed()` reads false until the next step, an edit made during the save stays
changed, and Open after a save asks nothing; a project an Open has replaced is
never marked. The saver (`src/editor/shell/saveLogic.ts`) makes one save at a
time, holds a refusal for an alert (never the queue) in io's words, and says
v3's "Project file saved; newer changes remain unsaved." when the store still
differs; v3 said nothing when an Open had replaced the project, and v4 says
that second line. The chord is taken everywhere as Open's (D207), so the
browser's Save Page never opens over the editor, and in a dialog runs nothing.
Words that said v4 had no Save now name it: Open's question, autosave's
`notKept` and the Restore refused over unkept changes. Tests seen red first
under plants in the lane's `PROBE-305/` and `PROBE-305b/`, outside the
repository. Paths beyond the item's `src/editor/outline/**`, named as widened:
`src/editor/store/store.ts` and its `store.test.ts`, `src/editor/kit/`
(Codex's round 1: `draft.ts` and SettingField, so a chord pressed in a number
field enters its typed text first), `src/editor/shell/` (saver, Save, download,
session, keys, dispatch, keydown, Help, openLogic, ReplaceQuestion, frameLook),
`src/editor/App.tsx`, `src/editor/recovery/` (autosave, offerLogic,
noticeLogic, Notice) and one line in `src/editor/lists/listLogic.ts`, where a
save heard leaves a held route press standing, with its test; and the shared
`tests/a11y/project.mjs` and `project/a11y/coverage.json`. CORE-07.A1 to A4
were written inline in stage 1's entry (2026-12-17, CORE-07, "Stage 1, the
outline's model"), each "undone by a later commit", which the checker does not
count; they stand below as fields with A5, Save's own, and are not changed.
The abstraction plan's §16.1, for the new abstraction: `createSaver` is one
concept, a project into one new file; it changes for one reason, how a save
is made and told; its contract is its header's claim; its consumers are Save's
button, Cmd or Ctrl+S and the notice.
Its download, decoder and clock are handed in (side-effect isolation), which
lets Node test every ending; it is smaller than what it hides, takes no flag
and replaces no copy elsewhere. `download.ts` is the browser's half, v3's link
clicked once. Digest rules applied: house conventions (120 characters for
code, 80 for Markdown, single quotes); JSDoc (a purpose comment on every
export, `SaveProps`, `Saver` and `SaverOptions` included since Codex's round
1); Carbon (Button, InlineLoading and InlineNotification as Open's, a refusal
an alert with one Close); Nielsen 1 (the busy line and "Project saved"), 3
(Close, one save at a time) and 9 (a failure's words end with what to do
next, since round 1). Codex's round 1 (revise) found a chord in a number field
saved the value from before the typing; it now enters the typed text first.
Its other blocker, a cancelled or failed download still marking the project
saved, waits on the owner's answer (the lane's `HANDOVER-315-save.md`).
**Assumption:** CORE-07.A1 — the scene's row in the outline is called "Scene"
— undo: a later commit renames it
**Assumption:** CORE-07.A2 — a point's key holds its route's id and its own,
never its kind, label or place, so a stop made a bend, a rename or a move along
its run keeps its row — undo: a later commit changes the key
**Assumption:** CORE-07.A3 — a row a closed row hides hands focus to the
nearest row shown above it, and a key the project no longer holds is dropped, as
v3's was — undo: a later commit moves focus elsewhere
**Assumption:** CORE-07.A4 — a route's row is selected when the route is
chosen, as in the route list — undo: a later commit unlinks the two
**Assumption:** CORE-07.A5 — the saved file is named to the second in local
time, `route-project-YYYY-MM-DD-HHMMSS.zip`, v3's UTC date-only name with the
time added, so each save is a new dated file — undo: v3's name
**Supersedes:** none
**Deferred:** none

## 2026-12-21 — CORE-20 — The owner accepts the 30 assumptions open; the log archived to 45 at each landing
**Decision:** The owner accepts CORE-19.A18 to A20 and CORE-20.A1 to A27, and
each item's last commit archives the log's oldest entries down to 45; because he
answered by card "Accept all three (Recommended)" and "Yes, at each landing
(Recommended)".
**Rationale:** The owner's answers by card in the chat "Questions walkthrough 2"
at 19:45 and 19:46 UTC on 21 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-21-1946-core-19-20-assumptions.md), word for word: to
CORE-19.A18, A19 and A20, "Accept all three (Recommended)"; to how to review
CORE-20.A1 to A24, "Step through here now (Recommended)", the card saying the
less obvious ones come by card and the rest are accepted on the recommendation;
to the control's name (CORE-20.A7), "Choose image (Recommended)"; to CORE-20.A4
and A18, "Accept, I'll look in preview 51 (Recommended)"; to CORE-20.A6,
"Accept, keep the wish (Recommended)"; to CORE-20.A2 and A14, "Accept 80 MB
(Recommended)"; so the other 18 are accepted on the recommendation. To the log
over 45 entries, "Yes, at each landing (Recommended)", the card saying each
item's last commit moves the oldest entries to the archive word for word so main
stays at 45, and nothing more is asked about it. `tools/archive.mjs` moves them,
verbatim. To SAVE_NOTICE, "Keep it until v4.0 (Recommended)": nothing changes.
To CORE-20.A25, A26 and A27, which sub-chat 310 made in mending Codex round 1,
"Accept all three (Recommended)", by card in "Questions walkthrough 2" by 00:25
UTC on 22 Dec 2026 (the lane's
JOE-ANSWERS-2026-12-22-0025-core-20-08-media-assumptions.md).
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** none
**Reviewed:** CORE-19.A18, CORE-19.A19, CORE-19.A20, CORE-20.A1, CORE-20.A2,
CORE-20.A3, CORE-20.A4, CORE-20.A5, CORE-20.A6, CORE-20.A7, CORE-20.A8,
CORE-20.A9, CORE-20.A10, CORE-20.A11, CORE-20.A12, CORE-20.A13, CORE-20.A14,
CORE-20.A15, CORE-20.A16, CORE-20.A17, CORE-20.A18, CORE-20.A19, CORE-20.A20,
CORE-20.A21, CORE-20.A22, CORE-20.A23, CORE-20.A24, CORE-20.A25, CORE-20.A26,
CORE-20.A27

## 2026-12-21 — CORE-20 — Choose image: a picture of your own as the background, one undo step
**Decision:** CORE-20 is built on its branch: "Choose image", first in the
Background section, makes a PNG, JPEG or WebP the project's background as one
undo step through io's one gate, turning Show image on with it, autosaved and
recovered as any step; and the pictures only the undo history holds are bounded
at 80 MB; because the owner answered "Yes, right after CORE-19 (Recommended)".
**Rationale:** The owner's answer by card in "Questions walkthrough", 20:41 UTC
on 17 Dec 2026, to a card that said "A small job adding a "Choose picture"
control.", word for word: "Yes, right after CORE-19 (Recommended)". Everything
past that is sub-chat 304's reading, built as assumptions. Six commits, each
test seen red first (the lane's STATUS-304-core-20.md, plants in
PROBE-304/plants/): `d530f46` the command `choosePicture` (command.test.ts, 5);
`c5dd344` the history's bound (pictureHistory.test.ts, 3); `985fe30` the
chooser, `src/editor/shell/pictureLogic.ts`, modelled on Open's
(pictureLogic.test.ts, 12), and io's words `chosen…`; `ee2fcf3` the control
(BackgroundSection.test.ts, 11); `0db9e7d` autosave and recovery with a chosen
picture and Undo to none (pictureRecovery.test.ts, 3); `d39bb83` two states and
six journeys, and the one-line mend the journeys found (the refusal's Close ring
2.31:1 on the dark notice: frameLook.css now names `.open-notice`). Undo's
cost: unbounded, 150 steps each holding a distinct 16 MB picture could keep
2.4 GB in the tab; now at most 80 MB beyond the project's own 40 MB, the oldest
steps dropped past it. No change to the saved format: the background stays the
project's first picture (wish CORE-05.1). v3 set the export size to the
picture's; v4's is a scene setting (D202), left alone (wish CORE-20.2, for
CORE-08); dropping a picture on the canvas is wish CORE-20.1. The abstraction
plan's §16.1: `createPictureChooser` is one concept, a file made the background
once admitted; it changes for one reason, how a picture is taken; its contract
is its header's claim; its consumers are the Background section and its tests.
It stands on side-effect isolation (the decoder handed in, so Node tests every
ending) and mirrors `createOpener`'s latest-ask-wins rather than sharing it, as
the two settle different things (a project, a step). `PictureControl` is the
section's one view of it; `withinPictures` and `HISTORY_PICTURE_BYTES` are the
store's bound, a policy of one place. Each is tested, smaller than what it
hides, named for what it does; none takes a flag. Digest rules applied: house
conventions, a persisted value's round trip (pictureRecovery.test.ts), 120
characters for code, 80 for Markdown. Written with it, the eight limits Codex
gpt-6-astra named when it approved CORE-19 in round 2 (`ffc9255`; the lane's
CODEX-CORE-19-round-2-limits.md) are wishes CORE-19.2 to CORE-19.9, one line
each; CORE-20.1 and .2 shortened under 80 characters, as the seventh asks. Gate
mend 308: the check's three red journeys (2.4.3, 3.3.1) counted Choose image's
file input, the kit's FileButton's, which carries `hidden`; their selectors now
skip `[hidden]`, and fixed-length-hand-over's known targets gain
"background-choose-image" first, ten to eleven. This is no weakening: a `hidden`
element is outside the layout, the tab order and the accessibility tree, so it
is neither a target nor a field, and a known control that went hidden would
still turn the whole-list comparison red. Choose image's two states now review
4.1.2's states after Show image is turned off by a click.
Codex round 1 (gpt-6-astra) sent it back with three blocking findings, each
mended by sub-chat 310 with a test seen red first. (1) Choosing a picture could
leave a project Save and autosave refuse: 128 pictures and one more, or
project.json eight bytes under 15 MB. Save's measure of project.json is now one
function, io's `writtenFile` (written.ts), which `saveProject` uses and
`choosePicture` runs on the project it makes, its new id included; past it the
store refuses the step, `unsaveable`, said in io's words (`chosenUnsaveable`).
(2) The 80 MB bound held only at a commit: six 16 MB pictures chosen, then all
undone, kept 96 MB for Redo. `withinPictures` now runs whenever steps move, a
step kept, an Undo or a Redo, reading outward from the project held, one undo
step and one redo step at each distance, dropping every step from the distance
that passes the bound; the nearest either way is always kept. (3) A file name
with no spaces overflowed Choose image's busy line and refusal title at 320 px:
frameLook.css's one wrap rule, `overflow-wrap: anywhere`, now names their class,
`file-notice`, beside `.frame__notice`; the state choose-image-refused takes a
60-character name and a third state, choose-image-loading-long-name, holds the
busy line. Of its named limits, an Open that ends a refusal while its Close held
focus now leaves focus on the button (journey choose-image-close-returns-focus),
and the long lines are wrapped; the baseline's pictures outside the bound and
the repeated `Watched` shapes are wishes CORE-20.3 and CORE-20.4. Check r3
(mend 312): the busy line's spinner track, Carbon's #e0e0e0 at 1.3:1 on the
panel, is not drawn (frameLook.css, `.file-notice .cds--loading__background`),
as the offer's in CORE-09 stage 3, so the moving stroke alone meets 1.4.11.
**Assumption:** CORE-20.A1 — the old background is dropped unless a scene field
still names it — undo: keep every old picture
**Assumption:** CORE-20.A2 — the history's pictures are bounded at twice a
project's total, 80 MB — undo: another bound, or none
**Assumption:** CORE-20.A3 — the chooser is modelled on Open's: the latest ask
wins and an opened project supersedes it — undo: queue choices
**Assumption:** CORE-20.A4 — the control is a file button above Show image, its
refusal an alert whose Close returns focus — undo: move or restyle it
**Assumption:** CORE-20.A5 — an empty project shows one line of help under the
button; the canvas is unchanged — undo: invite on the canvas too
**Assumption:** CORE-20.A6 — the export size does not follow the picture —
undo: wish CORE-20.2
**Assumption:** CORE-20.A7 — the word is "Choose image", the owner's card said
"Choose picture" — undo: "picture" throughout
**Assumption:** CORE-20.A8 — whether the old background is named is asked of
the scene's own check; a kept one goes second — undo: list reference fields
**Assumption:** CORE-20.A9 — "Image chosen" is the step's own words, said once
by the session; Undo says "Undo" — undo: the chooser says its own
**Assumption:** CORE-20.A10 — refusals are io's `chosen…` words, each ending
"Choose … Nothing was changed." — undo: other words
**Assumption:** CORE-20.A11 — an Open or a restore puts the chooser at rest at
once, a held refusal cleared — undo: keep the refusal shown
**Assumption:** CORE-20.A12 — if what the project keeps changes while the gate
works, the pictures are admitted again — undo: refuse the choice
**Assumption:** CORE-20.A13 — a step the store refuses (a gesture under way) is
said in the chooser's own words — undo: wait for the gesture
**Assumption:** CORE-20.A14 — the bound counts a picture by its bytes' identity,
only those the project does not hold — undo: count every step's
**Assumption:** CORE-20.A15 — the refusal carries Open's notice class, so the
forced-colours and focus rules draw it — undo: its own class
**Assumption:** CORE-20.A16 — the section is handed the chooser as a second
argument to `draw`, every scene panel given one — undo: put it in `Fitted`
**Assumption:** CORE-20.A17 — `FileButton` takes an optional `describedBy` —
undo: wrap it instead
**Assumption:** CORE-20.A18 — the button is Carbon's primary kind, as Open's;
its look in the panel unseen by the owner — undo: a quieter kind
**Assumption:** CORE-20.A19 — each choice decodes the kept pictures again beside
the new one — undo: remember sizes admitted
**Assumption:** CORE-20.A20 — the control at rest is proved by the shell's
state and one journey, not a state of its own — undo: add a state
**Assumption:** CORE-20.A21 — only the not-an-image refusal runs on the page;
size and damage refusals stay in Node — undo: a journey each
**Assumption:** CORE-20.A22 — Undo to none is claimed under 3.3.6 and Show
image turned on under 3.2.2 — undo: other rows
**Assumption:** CORE-20.A23 — the busy line is checked by its words; Carbon's
spinner also says "loading", as Open's does (wish CORE-05.12) — undo: silence it
**Assumption:** CORE-20.A24 — the panel's fold journey now meets ten controls,
its words still say nine — undo: reword it
**Assumption:** CORE-20.A25 — a picture that would make the project unsaveable
is refused with "Choose an image once the project holds fewer images or routes."
— undo: reword `chosenUnsaveable`
**Assumption:** CORE-20.A26 — through Undo and Redo the bound drops the steps
farthest from the project held, one undo and one redo step at each distance —
undo: favour one side in `withinPictures`
**Assumption:** CORE-20.A27 — an Open ending a refusal whose Close held focus
puts focus on "Choose image" — undo: drop `Refusal`'s layout effect
**Supersedes:** none
**Deferred:** CORE-20

## 2026-12-18 — CORE-19 — The owner keeps sub-chat 302's three choices and accepts the 19 assumptions open; the log archived to 45
**Decision:** CORE-19 lands as built: a saved value past a new limit is lowered
on opening without asking (CORE-19.A5), Show line brings a stretch back in the
route's colour (A14), and a line past a fork at a bend is hidden by its
right-click menu alone (A15). The owner reviews and accepts CORE-19.A1 to A17,
GATE-07.A1 and GATE-08.A1, and the live decisions are archived down to the guide
of 45.
**Rationale:** The owner's answers by card in the chat "Questions walkthrough"
at 15:31 UTC on 18 Dec 2026, each card naming every assumption by number with a
plain reading, word for word: to the three choices sub-chat 302 built and left
to him, "Keep all three (Recommended)"; to CORE-19.A1 to A4 and A10 to A13,
"Accept all eight (Recommended)"; to CORE-19.A6 to A9, A16, A17, GATE-07.A1 and
GATE-08.A1, "Accept all eight (Recommended)"; and to archiving the oldest
entries down to 45 when CORE-19 lands, "Archive oldest down to 45
(Recommended)". The first answer settles wish CORE-19.1, the card's "asked
first" branch, as not wanted now; the wish stands as written.
`tools/archive.mjs` moves the oldest entries to the month's archive, verbatim.
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** none
**Reviewed:** CORE-19.A1, CORE-19.A2, CORE-19.A3, CORE-19.A4, CORE-19.A5, CORE-19.A6, CORE-19.A7, CORE-19.A8, CORE-19.A9, CORE-19.A10, CORE-19.A11, CORE-19.A12, CORE-19.A13, CORE-19.A14, CORE-19.A15, CORE-19.A16, CORE-19.A17, GATE-07.A1, GATE-08.A1

## 2026-12-18 — CORE-19 — The misleading controls made true, every slider's number, and Hide line
**Decision:** CORE-19 is built on its branch: Marker turns and Marker angle show
only on a picture stop, at their real value, with no "As route" or Reset, and
only once the preview draws that picture (until then a line says why); Trail
length ends at 80% and Tint at 60% either way, a saved value past them lowered
silently on opening; every setting slider shows its number; and one stretch of
line may be hidden, v3's "None", from the line's menu or the stop panel; because
the owner answered "Yes, start it next (Recommended)", "Add it to CORE-19
(Recommended)" and "Yes, add it that way (Recommended)". This is D333.
**Rationale:** The owner's answers by card on 17 Dec 2026: at 17:03 UTC "Yes,
start it next (Recommended)" for the controls and "Add it to CORE-19
(Recommended)" for v3's "None"; at 17:46 UTC "Yes, add it that way
(Recommended)" for where it is offered, the card naming "Hide line" and "Show
line" in a line's right-click menu, a matching switch in the stop panel, and the
head gone along a hidden stretch, as in v3. The controls' card said: "Saved work
with a value past the new limit is lowered on opening, or you're asked first if
it's not small." Lowering is built; asking first is not (CORE-19.A5, wish
CORE-19.1). Ten commits, each test seen red first (the lane's
STATUS-302-core-19.md): `46667fc` and `d8d2e9f` (Marker turns and angle),
`bcfdd94` (open lowers, `src/adapters/io/lower.ts`), `cd534ab` (Trail length),
`e0186ba` (Tint), `9027f3d` (the sliders' number, UI-06 B-06), `552ab24`
(Codex's three test points from #268: DEF-88's journey gives the second stop
other values and failed on a planted fault), `a3ab76f`, `55cd770` and `df4488e`
(the hidden line: saved, drawn, the menu, the switch). Head colour and Marker
colour change nothing: they are true of what is drawn, as no caller hands
pictures in (`src/player/compose.ts` :234 takes none as empty; the preview hands
none, `src/editor/shell/previewLogic.ts` :34-35), so a drone or own-picture head
draws as a dot in Head colour (`src/features/lead/draw/lead.ts` :39, :62-63) and
a picture marker as a dot in Marker colour
(`src/features/markers/draw/markers.ts` :53, :94-99). Wishes CORE-12.8,
CORE-12.10, CORE-12.25, CORE-12.43, CORE-12.44 and CORE-13.8 — retired — paid by
this item; CORE-12.26 and CORE-12.42 — retired — carried to wish CORE-13.4,
which looks at both again when pictures are drawn. On a fresh build of
`df4488e`, two at once, the two slowest browser tests ran 54.0 s (orientation:
pen-drawn) and 54.5 s (journey: route-order-by-pointer) of their 60 s; GATE-08's
branch, not yet on main, files their split as its wish GATE-08.1. The owner's
word to archive came on 18 Dec (the entry above) and the log stands at 45 live
entries on this branch: wish GATE-07.4 — retired — paid by this item. Digest
rules applied (AGENTS.md rule 8): house
conventions, a persisted value's save and reload round-trip test (the hidden
line's `none`, `src/adapters/io/save.test.ts`), serialisation assumptions
documented (`src/adapters/io/format.ts`'s header), every import at the top, and
120 characters for code, 80 for Markdown.
**Assumption:** CORE-19.A1 — two or more stops chosen whose markers differ show
no Marker picture, Marker turns or Marker angle, Marker picture's own rule —
undo: show them for a mix with "Mixed"
**Assumption:** CORE-19.A2 — a stop made your own picture with no picture chosen
yet still shows Marker turns — undo: show it only once a picture is chosen
**Assumption:** CORE-19.A3 — when Marker angle or Marker turns goes from the
panel with focus in it, focus goes to Marker turns, else to Marker (a new
optional `orElse` on the hand-back) — undo: hand focus to More's button
**Assumption:** CORE-19.A4 — Marker turns and Marker angle offer no "As route"
or Reset in any state, a stop's own value and a mix among them, so an author can
no longer empty these two fields — undo: give back Reset for a stop's own value
**Assumption:** CORE-19.A5 — lowering at open is always silent: the card's
branch "you're asked first if it's not small" is not built (wish CORE-19.1) —
undo: ask before lowering past a margin the owner names
**Assumption:** CORE-19.A6 — the lowering table lowers each field to its own
limit, so a later narrowing of those two ranges lowers silently too — undo: list
each narrowing's value in the table
**Assumption:** CORE-19.A7 — FORMAT_VERSION stays 2: the two ranges are lowered
on reading, so every file that opened before still opens, and `none` is a new
value of a field files already hold, refused by an older preview's colour check
(`src/adapters/io/format.ts`'s header) — undo: raise it to 3 with a migration
**Assumption:** CORE-19.A8 — TST-03.1 now walks a trail of 0.8 and expects an 8
s fade, and still checks through the model that 1 and 4 draw the same comet —
undo: walk 4 again
**Assumption:** CORE-19.A9 — the drawing's own cap on the tint's cover at 60%
(`TINT_COVER_MAX`) is kept, as `sceneModules.test.ts` feeds it 80 and -100
directly — undo: take the cap out with that test
**Assumption:** CORE-19.A10 — a slider's number is the words of its
`aria-valuetext` ("Mixed" for a mix, nothing when it holds no value) — undo:
show the bare number
**Assumption:** CORE-19.A11 — the timeline shows no number
(`valueShown={false}`), as its two ends show both times — undo: show it there
too
**Assumption:** CORE-19.A12 — a slider's label and number share one line that
wraps, in the end labels' type and `--cds-text-primary` — undo: a line of its
own under the label
**Assumption:** CORE-19.A13 — a screen reader hears a slider's value twice, as
its value and in its description, the lead's choice — undo: leave the number out
of `aria-describedby`
**Assumption:** CORE-19.A14 — a hidden line holds `none` as its own colour
(`HIDDEN_LINE`), and Show line empties its own colour, back to the route's, as
v3 did; hovered, a hidden line shows in the guide's look — undo: keep the colour
it held before
**Assumption:** CORE-19.A15 — a stop's way out runs through its bends to the
next stop and ends at a bend with two or more other ways out or none, named for
that bend ("Line to Bend 6"); lines past a fork at a bend have no switch — undo:
a switch for each line past a fork
**Assumption:** CORE-19.A16 — the switches stand after Pause in the stop panel's
first view, ids `stop-line-N`, their help "Off hides this stretch of line and
the lead along it. The lead keeps its timing." — undo: move them into More
**Assumption:** CORE-19.A17 — a press naming a line that is gone is refused
whole, nothing hidden — undo: hide the lines still there
Codex's round 1 on #275 (verdict revise; the lane's CODEX-CORE-19-round-1.md),
mended by sub-chat 307: a "Line to …" switch named for a long stop pushed past a
320 CSS px window (1.4.10), so the kit's switch (`switchLook.css`) now holds its
cell at most the panel's width and wraps its label, the a11y state
`stop-panel-line-long` proving it under each adaptation; and the preview, which
hands in no pictures, draws a picture marker as a dot, so Fixed at 0° and With
the route at 90° drew alike (`markersModule.test.ts`), and Marker turns and
Marker angle now wait for wish CORE-13.4 (`stopSections.ts` `PICTURES_DRAWN`),
which makes criterion 1 and wish CORE-12.43's retirement true. Its named limits:
a way's switch read the route's lines once for each of its lines at every store
notification (1.4 to 2.1 s at 5,000 points), now once for each route held;
`LineWay` and `Watched` are declared once, in the kit's `controls.ts`; an Undo
that takes a focused switch away hands focus to the first switch left, else
Pause; the mixed-style test passes a real mix; and the changed lines keep to 120
characters.
The abstraction plan's §16.4 asks each new abstraction to answer its §16.1.
`lowerPastLimits` (`src/adapters/io/lower.ts`) is one concept, a saved value
brought inside a narrowed range; it changes for one reason, a range narrowed;
its contract is its header's table; its one consumer is `judge()`, which files
and sessions both reach. `lineShownSetting` is one concept, whether a way's
lines show, as one switch; one reason, how a hidden line is held
(`HIDDEN_LINE`); its contract is the kit's `Setting`; its one consumer is the
stop panel's fitting. `waysFrom` with `linesOf` is the stop's ways out and their
names, read live, for that same consumer. `HandsBack` (the kit) and `LineWay`
and `Watched` (`controls.ts`) stand on reuse: each has two consumers, the Marker
section and the line's, which may not reach each other (the boundaries' rule 4).
Each is tested without the page, is smaller than what it hides, takes no flag
and is named for what it does; none replaces a copy elsewhere but the two it
joins.
**Assumption:** CORE-19.A18 — while the preview draws a picture marker as a
dot, Marker turns and Marker angle show on no stop, a picture stop's More
showing the line "The preview shows your own picture as a dot for now, and a
dot does not turn, so there is no turn to set yet." in their place; A2's case
(your own picture, none chosen) is one of these — undo: show them, disabled,
with those words
**Assumption:** CORE-19.A19 — as an Undo takes a focused "Line to …" switch
away, focus goes to the first switch left, else to Pause — undo: hand it to
More stop settings
**Assumption:** CORE-19.A20 — a switch's words "On" and "Off" stand at the
foot of its cell, so a wrapped label carries them down with the track; Carbon's
track row is laid as a block, not on a line of its label, so the track's foot is
the cell's foot and the words stay on the track's line, 8 px from it, as before;
the switch is 2 px shorter, the line's gap under the track gone — undo: place
the words by the label's measured height
**Supersedes:** none
**Deferred:** CORE-19

## 2026-12-18 — CORE-08 — Stage 2, the export job: a frozen copy of the scene into video frames, nothing on the page
**Decision:** `src/editor/export/exportJob.ts` reads the store's project once,
rounds an odd side down to even and says so, measures the length by `contentEnd`
and `playLength`, decodes the background picture before frame 0 inside a wait
Cancel ends, composes each frame synchronously through `compose.ts` with no
overlays, viewing, pixel ratio or images, and hands the frames to stage 1's
`encodeVideo`, letting the picture and the canvas go at every ending; because
the brief (lane `BRIEF-303-core-08-stage-2.md`) and the plan's stage 2 ask for
exactly that, unmounted.
**Rationale:** Plain `.ts` under `src/editor/export/`, as the plan found:
adapters cannot reach the composer and no `.tsx` may draw. DEF-58: the project
is immutable, so the one reference read at the start is the frozen copy; an
edit, an Undo and an Open between frames change no recorded call. DEF-99.1: a
selected stop draws what nothing selected draws. REL-725.2: frame 0 waits for
the picture and two exports straight after an Open draw the same calls; v3 never
found that fault's cause, so a picture not yet decoded is the lead's reading,
not a proven cause. INTAKE.17: Show image off keeps the picture's size, so every
place stays. Own pictures and the drone stay dots, as in the preview (wish
CORE-13.4). Eleven tests, each red under its plant first (the lane's
`PROBE-303/plants/`, outside the repository). With it, two mends from Codex's
third review of stage 1 (#271): the comment on `Muxer.cancel` no longer claims
nothing is written, as mediabunny finishes a buffer cancelled while finalizing
and `encodeVideo` withholds it; and the muxer test checks the warning the last
`cancel()` gives. knip met the job as it met stage 1: its test imports every
export, `Rounding` included. Digest rules applied: house conventions (80
characters for Markdown, 120 for code, single quotes) and JSDoc (a purpose
comment on every export); Nielsen 9, a way out in the picture's failure words,
waits for stage 3, which puts the words on the page. Assumptions, each undone
by a later commit:
CORE-08.A5, the job probes the encoder itself, as only it knows the rounded size
— undo: take a ready `Probe` and refuse one of another size; CORE-08.A6, a
module's reports go to a required `onReports` for each frame with any, and the
export goes on — undo: collect them into the answer; CORE-08.A7, a picture whose
header cannot be read is loaded and closed but the frame takes no image, as the
preview does — undo: refuse in words; CORE-08.A8, only a length of 0 or less is
refused as nothing to play, so an empty scene with Hold at end exports the
background, where v3 refused a blank project in words (`noRouteExport.test.js`'s
export items) — undo: refuse a scene with no line, or leave it to stage 3's
`hasSomethingToPlay`; CORE-08.A9, the composer's `catalogue` is an optional
part, handed in only by the report test — undo: drop it for a real failing
scene. The abstraction plan's §16.1, for the new abstractions: `runExport` is
one concept, a frozen scene into one video; it changes for one reason, how a
scene becomes frames; its contract is its header's claim; its one consumer is
stage 3's panel. `ExportParts` and `ExportCanvas` have that one consumer and
stand on side-effect isolation, the browser's canvas, decoder and encoder behind
them, which lets Node test every ending. `Rounding` and `ExportAnswer` are its
words to the caller. Each is tested, smaller than what it hides and named for
what it does; none takes a flag, and none replaces a copy elsewhere.
**Supersedes:** none
**Deferred:** none

## 2026-12-17 — GATE-08 — GitHub takes four browser tests at once
**Decision:** On GitHub, which sets `CI`, the accessibility run and its planted
faults take four browser tests at once, the 60 s limit, no retry and every test
as before, because a whole run there at four passed in 20 minutes against about
70 at one, and the owner answered by card at 22:36 UTC on 17 Dec 2026, "Yes,
trial again, land if clean (Recommended)".
**Rationale:** Two trials on a branch never merged. The first passed 453 of 454:
the check `panelSeen` looked at a section while it was still opening, and now
waits for the page's finite animations. The second, with that mend, passed 454
of 454, the slowest test 54.0 s (the item's Notes). Four is the number tried;
six, the Mac's, was not. The extended and sample runs keep one. This entry
replaces GATE-07's for GitHub's part alone: six on a person's machine stands.
`tests/architecture/a11y-workers.test.mjs` holds each case. Digest rule applied:
house conventions, 80 characters for Markdown and 120 for code.
**Assumption:** GATE-08.A1 — four on GitHub's machine whatever its size, as
tried there; GATE-07.A1's undo, `CI=1`, now gives four, not one — undo: change
`AT_ONCE` in `tests/a11y/playwright.config.ts`.
**Supersedes:** 2026-12-17 — GATE-07 — The full check takes six browser tests at
once on the Mac
**Deferred:** none

## 2026-12-17 — CORE-07 — Stage 1, the outline's model, is built ahead of CORE-12's close, on the owner's "Start both (Recommended)"
**Decision:** CORE-07's stage 1 (v3's stable keys and the rows of scene, routes,
stops and bends, nothing on the page) is built now on a local branch and lands
once CORE-12 closes, because the owner chose "Start both (Recommended)" for
CORE-08 stage 1 and CORE-07 stage 1 ahead, and it writes only
`src/editor/outline/` with no file of another lane.
**Rationale:** The item's Now line said "Start once CORE-06 and CORE-12 have
merged"; CORE-06 has, and CORE-12, at stage 7 when this began, closed as
`3413154` before it landed. Stage 1 needs `travelOrder` from CORE-12's stage 6
(`bb4a30a`), so it is cut from there, as CORE-09's early start was (D326). The
stage plan is the lead's (lane `PLAN-LEAD-core-07-stages.md`, read against the
code by sub-chat 299). Assumptions, each undone by a later commit: CORE-07.A1,
the scene's row is called "Scene"; CORE-07.A2, a point's key holds its route's
id and its own, never its kind, label or place, so a stop made a bend, a rename
or a move along its run keeps its row; CORE-07.A3, a row a closed row hides
hands focus to the nearest row shown above it, and a key the project no longer
holds is dropped, as v3's was; CORE-07.A4, a route's row is selected when the
route is chosen, as in the route list.
The abstraction plan's §16.4 asks each new abstraction to answer its §16.1, so,
for the two modules. `outlineKey` (`outlineKeys.ts`) is one concept, a row's
stable name; it changes for one reason, what may be in an id; its contract is
its doc comment's two lines; a caller joins and escapes nothing; it is used by
every row and by `outlineFocus`. `outlineRows` with `outlineFocus`
(`outlineRows.ts`) is one concept, the rows an author is shown and where focus
stands among them; one reason, what the outline lists; a caller hands in the
project, the selection and the open keys and reads no model. Their one consumer
is stage 4's page: they stand on cohesion, kept apart from the page so Node
proves them, as the header says. Both are tested without the page, are smaller
than what they hide, take no flag and are named for the outline; the names and
the travel order are the lists' own (`pointName`, `routeName`, `travelOrder`),
shared and not copied.
**Supersedes:** none
**Deferred:** none

## 2026-12-17 — CORE-08 — Stage 1, the frame plan and the encoder, is built ahead of CORE-12's close, on the owner's "Start both (Recommended)"; criterion 5's paths widened by name
**Decision:** CORE-08's stage 1 (v3's frame plan, codec probe and WebCodecs
loop, with mediabunny loaded on demand, nothing on the page) is built now on a
local branch and lands once CORE-12 closes, because the owner chose "Start both
(Recommended)" for CORE-08 stage 1 and CORE-07 stage 1 ahead; and criterion 5's
paths are widened by name, as D322 did for CORE-12, the lead's choice, standing
unless the owner objects.
**Rationale:** The item's Now line said "Start once CORE-06 and CORE-12 have
merged"; CORE-06 has, and CORE-12, at stage 7 when this began, closed as
`3413154` before it landed. Stage 1 writes `src/adapters/video/`, admits
mediabunny in `.dependency-cruiser.cjs`, lists the video tests in
`vite.config.mjs` and names the loader `#mediabunny` in `package.json`; no file
of another lane. The stage plan is the lead's (lane
`PLAN-LEAD-core-08-stages.md`, corrected against the code by sub-chat 298 and
the agent that finished it). The widened paths are those the stages name
(`.dependency-cruiser.cjs`, `vite.config.mjs`, `package.json`,
`src/editor/App.tsx`, `src/editor/shell/`, `src/editor/panels/`,
`src/features/export/editor/`, `src/features/background/draw/`, `src/player/`,
`src/core/config/settings.ts`, `src/adapters/io/format.ts`,
`project/wish-list.md`, and stage 5's only if the owner places Save project
there), written into the criterion. Thirty-three plants, each red alone at
`56aead8`; their logs are the lane's, outside the repository
(`PROBE-LEAD-core-08-r2/`), so they cannot be checked from it alone.
Assumptions, each undone by a later commit: CORE-08.A1, the loop answers `done`,
`cancelled` or `failed` and never rejects, where v3 threw — undo: throw on
failure; CORE-08.A2, mediabunny is reached through a one-line plain JavaScript
loader typed narrowly beside it, as io types jszip, because its own types clash
with v4's DOM library — undo: read mediabunny's types once v4's library takes
them; CORE-08.A3, v3's two-second still start is not ported, since Hold at start
does that job — undo: add a start buffer to the frame plan; CORE-08.A4, the
loader is named `#mediabunny` through `package.json`'s `imports` and typed by an
ambient `declare module`, the shape knip reads as a declaration (a module-shaped
`.d.ts` beside the `.js` was reported unused; mediabunny's `exports` closes
jszip's untyped-subpath shape) — undo: import `./mediabunny.js` and list its
`.d.ts` in knip's ignore. Written with it, the limits Codex gpt-6-astra named
when it approved GATE-07 (#270, landed as `46e36ae`): a wish line for the
archiving the checker asks for (GATE-07.4), which waits for the owner's word as
this entry makes 47 against the guide of 45; wish GATE-07.2 reworded;
corrections in the Notes of GATE-07, CORE-12 and CORE-19. Not changed:
trajectory and backlog lines, each one line by the ledger's grammar, and
decision headings. Codex's first two reviews of #271 each asked for a revision,
as the code stopped on Cancel or an error less completely than the record said;
what was mended is in the item's Notes.
The abstraction plan's §16.4 asks each new abstraction to answer its §16.1, so,
for the four here. `FramePlan` (`framePlan.ts`) is one concept, which moment
each frame shows and when; it changes for one reason, how a length becomes
frames; its contract is its header's first three lines; a caller asks for a
sample and does no arithmetic; its two consumers are the encoder's loop now and
stage 2's drawing next. `Probe` (`codecs.ts`) is one concept, what the browser
will encode for one format or why not; one reason, the browsers' codecs; the
loop takes it whole. `EncodeParts` (`encode.ts`) and `Muxer` with `LoadMuxer`
(`mux.ts`) have one consumer each, the loop, and stand on side-effect isolation:
the browser's encoder and a third-party library sit behind them, which is what
lets Node test every ending, as their headers say. Each is tested alone, is
smaller than what it hides and is named for what it does; none takes a flag (the
format is the author's choice, not a mode), and none replaces a copy elsewhere,
so question 8 does not arise.
**Supersedes:** none
**Deferred:** none

## 2026-12-17 — GATE-07 — The full check takes six browser tests at once on the Mac
**Decision:** The accessibility run and its planted faults take six browser
tests at once on a person's machine, the 60 s limit, no retry and every test as
before; GitHub, which sets `CI`, and the extended and sample runs keep one at a
time; because the owner answered by card at 17:03 UTC on 17 Dec 2026, "Yes,
change and land it (Recommended)".
**Rationale:** The card named six at once on this Mac, the 60 s limit kept and
GitHub at one until it is tried there. Three whole runs at six gave the
one-at-a-time run's results, and v4's whole gate at six and 60 s took 1,044 s
against 73 minutes at one (the item's Notes).
`tests/architecture/a11y-workers.test.mjs` holds each case. Written with it, the
record points Codex gpt-6-astra named when it approved CORE-12's close (#269,
landed as `3413154`): v3's "None" line colour comes with CORE-19, on the owner's
"Add it to CORE-19 (Recommended)", no longer with CORE-12's line panel, which
supersedes D308's entry for that place alone, its wish CORE-13.8 reworded to
match; CORE-12's Now and its line on stage 5a mended; CORE-19's question marked
as the owner's; the checker's warnings that had no follow-up given wishes
GATE-07.2 and GATE-07.3, and six on GitHub GATE-07.1. This entry makes 46 live
decisions against the guide of 45; archiving waits for the owner's word. Digest
rule applied: house conventions, 80 characters for Markdown and 120 for code;
the test beside the architecture's others.
**Assumption:** GATE-07.A1 — six whatever the machine's size, though only this
Mac was tried — undo: `CI=1` in the environment gives one at a time, or change
`AT_ONCE` in the configuration.
**Supersedes:** 2026-12-03 — CORE-13 — v3's "None" line colour (a hidden leg)
comes later, with CORE-12, not in #203
**Deferred:** none

## 2026-12-17 — CORE-12 — The item closes; D324's branch line corrected
**Decision:** CORE-12 closes in the record, record only, its criteria read
against the landed code; criterion 7 also admits stage 7's four files on the
owner's answer "Accept all and close (Recommended)"; and D324's "or a point
beside one, does not move" now reads: a point beside a fork or join may move
away from it, never onto it (CORE-12.A94).
**Rationale:** Stage 7 landed as `d074b3f` (#268; Codex gpt-6-astra, round 1 of
7: approve; CI passed on its head `c3b40f0`). The item's Notes of this date give
each landing's commit and number, the path-by-path check of criterion 7 and each
held line's evidence. Criterion 7's four files are `src/editor/shell/Frame.tsx`,
`Frame.test.ts` and `frameLook.css` (D332) and
`tests/architecture/measures.test.mjs`, the test of `scripts/measures.mjs`.
Criterion 8 rests on DEF-73 passed by analogy (`order.test.ts`: the travel order
keeps each run together, and v4 has no Leg card to misname). The owner accepted
both, and CORE-12.A98 to A101, stage 7's assumptions, on one card that named
each, answered at 17:03 UTC on 17 Dec 2026, word for word: "Accept all and close
(Recommended)". Owed and not built in CORE-12: v3's "None" line colour, a hidden
stretch of line, which his D308 answer of 3 Dec 2026 ("Later, with CORE-12
(Recommended)", wish CORE-13.8) put with this item's line panel; no stage took
it up, and on his card of 17 Dec 2026, "Add it to CORE-19 (Recommended)", it is
now a criterion of CORE-19. Criterion 9's published page was checked by the lead
on preview 44, built from `d074b3f` (the item's Notes). D324's Decision line
said a fork or join, or a point beside one, does not move; CORE-12.A94 as
reworded in stage 7 refuses a step onto a fork, a join or the lead's start, not
a step away, and the code (`runSpan` in `src/core/model/commands/order.ts`)
moves such a point away from it, as `order.test.ts` proves (its line 152); this
entry supersedes D324's entry for that clause alone, the rest of D324 standing
(Codex's named limit at #268). Codex's other named limits at #268 are in the
item's Notes: two new wish lines, CORE-12.64 and .65; the v3 count of 50 a dated
constant, a Note; three test-only points in CORE-19's Notes. The form mends
Codex named at #267, CORE-09's close: CORE-09's Now holds no status, its Note of
17 Dec is wrapped to 80, and wish CORE-09.10 stands at the list's end within 80
characters, its detail in CORE-09's Notes. Not wrapped: trajectory and wish
lines, each one line by the ledger's grammar, and decision headings, which this
file's rule keeps as written. The live decisions stood at 49 against the guide
of 45; on his card of 17 Dec 2026, "Archive the four oldest (Recommended)",
`tools/archive.mjs` moves stage 1's third to sixth reviews of 6 Dec 2026 to
`decisions-2026-12.md`, verbatim. Digest rule applied: house conventions, 80
characters for Markdown, to this entry and the item files.
**Reviewed:** CORE-12.A98, CORE-12.A99, CORE-12.A100, CORE-12.A101
**Supersedes:** 2026-12-16 — CORE-12 — Stage 6: a point moves along its own run
(D324)
**Deferred:** CORE-19

## 2026-12-17 — CORE-12 — Stage 7, the close: D332 built, the record finished
**Decision:** D332 is built: under 50rem the preview and its play bar come
before the lists in the page's own order, wide screens unchanged; stage 7's
other choices are CORE-12.A98 to A101; the six untrue controls and the
sliders' number (B-06) go to CORE-19, right after CORE-12, on Joe's answers.
**Rationale:** D332, the owner's answer of 5 Dec 2026 by card (the lane's
`JOE-ANSWERS-2026-12-05-2300-d332-d330-d331.md`), word for word: "Preview
first, from stage 3 (Recommended)"; it had no entry in the decisions files
and was never built. `405b194` builds it in `src/editor/shell/Frame.tsx` (a
width query, the columns keyed, focus given back across the boundary; no CSS
order), so reading and Tab follow what is seen (WCAG 1.3.2, 2.4.3): unit test
`Frame.test.ts`, the journey narrow-preview-first and the 320 px walk, a plant
red (the lane's `EVIDENCE-300-core-12.md`). The owner's answers by card, by
01:40 UTC 17 Dec 2026, word for word: on the six controls, "Right after stage
7 (Recommended)"; on the sliders' number, "With the six controls
(Recommended)", so B-06 (wish CORE-12.8) is set aside for now and CORE-19
holds both; on criterion 7's list, "Add them all (Recommended)", so the five
test files under other names and the line floor's drawing files are written
into it by name. Stage 7's commits: `6177388` (the archive), `51aaaa1`
(criterion 5), `d6c5623` (DEF-88 end to end), `d05f2a8` (the wording),
`6aec679` (v3's meaning, A96 and A97), `dcafa8b` and `fdd277f` (the count, 15
and 50), `531854d` (the review's small points), `405b194` (D332), `3917b89`
(DEF-32.1 met with no mend; DEF-13.2, J-06, B-13 checked), `df12f92` (main
merged). DEF-73 stays "passed by analogy" (`order.test.ts`, the travel order
keeps each run together; v4 has no Leg card), for the owner to accept or not.
Codex's second review of #266, named limits taken here: CORE-12.A94's line,
above, is reworded in place to say what is refused, and no more (an end, or a
point beside a branch, may still move inward or away from it; the choice the
owner reviewed is unchanged); wish CORE-12.23 gains reordering points with
ids of unequal length; and D324's §16.1 answers for `travelOrder` and
`runSpan` (`order.ts`) are completed here, after one wave. (1) One concept, a
point's place in the lead's travel. (2) One reason to change, what the walk
reaches (`leadWalk`): both consumers change together. (3) Contract: route to
ids in travel order; route and point to how far it may move each way and why
no further. (4) Less context: no caller reads the walk's lines. (5) Coupling
reduced, not moved: the lists and the stop panel read these two, not the walk,
and the refusal's kinds are a closed union that `listLogic.ts`'s switch on
`refused` must cover; the cost is that both now hang on `order.ts`. (6) Tested
alone in `order.test.ts`. (7) Two consumers each: `travelOrder` the points
list and the stop panel's heading, `runSpan` the list's buttons and drop and
`movePointAlong`. (8) Duplication is not safer: a copy could name a point
"Stop 3" in the list and another in the panel (A92), or offer a move the
command refuses. (9) Two signatures over about 150 lines. (10) No flags.
(11) Named for the owner's words, travel and run. Retained, none of §16.2's
signs.
**Assumption:** CORE-12.A98 — the lead's start that a line from an unreached
point comes into refuses with words of its own, "a line from a point the lead
does not reach comes into it" (`d05f2a8`) — undo: say "it is a join" again
**Assumption:** CORE-12.A99 — D332's "about 800 px" is 50rem, so from 50 to
66rem the one column still stands the lists first — undo: query 66rem
**Assumption:** CORE-12.A100 — the empty lists' words and buttons' labels are
constants in `listLogic.ts`, drawn by `Lists.tsx` — undo: put the literals
back in `Lists.tsx`
**Assumption:** CORE-12.A101 — B-13 (a swatch's edge at 3:1) is tested on the
stylesheet and its token, not on the colours drawn — undo: a browser step
measuring the drawn edge
**Supersedes:** none
**Deferred:** CORE-19, CORE-12

## 2026-12-17 — CORE-12 — The owner accepts two differences from v3's reordering
**Decision:** CORE-12.A96 and A97 stand, reviewed by the owner: D324 keeps
DEF-54, DEF-55 and DEF-73 but not v3's meaning, and no longer claims it.
**Rationale:** The review of #266, finding 3, found two differences from v3
that D324 and CORE-12.A93 did not name; the lead asked by card in its chat,
answered by 01:29 UTC 17 Dec 2026 (the lane's
`JOE-ANSWERS-2026-12-16-stage-7.md`), and the owner chose, word for word,
"Accept both (Recommended)". The claim is taken out of `order.ts`'s header and
of D324's Rationale.
**Assumption:** CORE-12.A96 — a bend is a place of its own: on Stop A, Bend,
Bend, Stop B, "Move point up" on B gives A, Bend, B, Bend, so B takes three
presses to pass A; v3 moved a stop with the bends after it
(`v3/src/app/wiringControllers.js:33`) — undo: move a stop with the bends
after it
**Assumption:** CORE-12.A97 — a line's colour, width, dash, shape and speed
stay with the place on the run, so they do not move with the point; v3 kept
them on the stop (`v3/src/models/Waypoint.js`) — undo: carry the look and
speed with the point
**Reviewed:** CORE-12.A96, CORE-12.A97
**Supersedes:** none
**Deferred:** CORE-12

## 2026-12-17 — CORE-09 — store.test.ts added to criterion 4; the item closes
**Decision:** CORE-09's paths criterion also admits
`src/editor/store/store.test.ts`, and the item closes in the record, record
only; because the owner answered "Add it and close (Recommended)" on
2026-12-17.
**Rationale:** The lead chat's card, by 01:40 UTC 17 Dec 2026 (the lane's
`JOE-ANSWERS-2026-12-17-0138-next-lanes.md`, point 3); the option said the
close is record only and lands after #266 with Codex's review. The four
landings (`898663e`, `449bc5c`, `f4c5381`, `6365d64`) touch one file outside
the list: stage 3's tests of an Open as changed, 43 lines in `6365d64`, wish
CORE-09.4, now retired. The other criteria were read against the code and
tests at `bb4a30a`, the evidence in the item's Notes of 2026-12-17. Held
lines DEF-66, INTAKE.13, TST-05.1 and DEF-28.1 passed; DEF-28.1's two tabs are
proved in Node on stand-in locks, and a real two-tab check is wish
CORE-09.10. Digest rule applied: house conventions, 80 characters for
Markdown, to this entry.
**Supersedes:** none
**Deferred:** none

## 2026-12-16 — CORE-12 — The owner accepts CORE-12.A92 to A95
**Decision:** CORE-12.A92 to A95 (stage 6's point reordering, D324) stand as
written, reviewed by the owner.
**Rationale:** The outside chat "Questions walkthrough" asked by question card
on 16 Dec 2026, after sub-chat 294 built stage 6 on `core-12/stage-6`; the
owner's answers are recorded word for word in the section "Added by the outside
chat" (12:39 UTC 16 Dec 2026) of the lane's
`BRIEF-295-core-12-stage-6-snapshots.md`. On CORE-12.A92 and A93 (travel order
and a point named by its row; the lead's start and the marks stay with the
place on the run): "Accept both (Recommended)". On CORE-12.A94 and A95 (no
move beside a branch, at a run's end or for a point the lead does not reach,
with a command label of its own; on touch, a drag by the grip alone): "Accept
both (Recommended)". The entry lands in stage 6's last commit, on its branch.
**Reviewed:** CORE-12.A92, CORE-12.A93, CORE-12.A94, CORE-12.A95
**Supersedes:** none
**Deferred:** CORE-12

## 2026-12-16 — CORE-12 — Stage 6: a point moves along its own run (D324)
**Decision:** D324: the points list moves a point along its own run (Alt with
an arrow, a drag along the run, "Move point up" and "Move point down"), by
relabelling it with its run neighbour in the lines' ends, the lead's start and
the marks; a fork or join, or a point beside one, does not move and says why;
the list shows the points in travel order, each named by its row; one undo
step (`src/core/model/commands/order.ts`, `src/editor/lists/`); because Joe
answered "Move along its route".
**Rationale:** Asked on 4 Dec 2026 what dragging a point in the Points list
does, the owner first asked "what do you reccomend?" and, after orchestrator
103's recommendation, chose option A, verbatim: "Move along its route" (the
lane's `JOE-ANSWERS-2026-12-04-1136-d324-point-reorder.md`; option A swaps a
point with its neighbour on its own run, a fork or join saying why it cannot
move, DEF-54, DEF-55, DEF-73; the claim of v3's meaning was taken out on 17
Dec, see CORE-12.A96 and A97). Built by sub-chat 294 for drive
11 (the lane's `BRIEF-294-core-12-stage-6-build.md`) on branch
`core-12/stage-6` over `a574e45`: `a17480d` (5b's folds), `7035f99` (White in
Label's text colour, CORE-12.48), `998b5ec` (the model's `travelOrder`,
`runSpan` and `movePointAlong`; the points list's moves; the store's refusal
`refused-order`; the stop panel naming a point by its row), `22c795e` (the
journeys point-order-by-keys, point-move-refusal-said and
point-order-by-pointer; coverage.json's pointer gestures; CORE-12.55's long
lines wrapped) and `4ed1bbf` (the cold review mended: a press gone with its
row, the tab stop by point). The lines keep their ids, directions, speeds and
saved order, so the walk keeps its shape; a refused move gives back the same
route. Seven plants, each red alone, are in the lane's `PROBE-294/plants/`
(the seventh, `pf-held-press-stuck`, from `4ed1bbf`). Codex's
first round on the pull request found a join missed where the lead reaches
one arm only (`A → B ← C`, the lead from A): sub-chat 296 counts every line
into and out of a point, whatever the lead reaches, so that join, and a line
from an unreached point into the lead's start, refuse as a join (a plant, red
alone, in the lane's `PROBE-296/plants/`).
The abstraction plan's §16.4 asks for a review after one wave, which 5b's
entry left to stage 6: stage 6 gave 5a's and 5b's `ResetToRoute`, `asRoute`,
`resets()` and `stopFittedOf` no new caller, flag or special case (the stop
panel's heading changed beside `stopFittedOf`, not in it), so no §16.2 sign
has appeared and each is retained. Question 8, which 5b's answer left out:
for none is duplication safer, since Marker and Label are to reset, look "As
route" and drop a refusal alike, and `stopFittedOf` has one consumer.
CORE-12.54 — retired — paid by this answer. Stage 6's one new shared
abstraction, `useRowPress` (`src/editor/lists/rowPress.ts`, the route list's
press and drag moved so both lists use it, then changed for both by
`4ed1bbf`: `within`, `pressOrphaned`, `sameDrop`, and `pressed()` asking
whether the row still holds the pointer), answers §16.1: one
concept, a press and drag on a list's row (one pointer, 4 px, a release
outside or a change under it abandons, a click owed nothing chooses nothing);
one reason to change, a pointer rule true of any row, as each of stage 1's
Codex rounds it names (3, 6, 7, 8) was; its contract is its header's first
lines; a list keeps only what a drop does; it reads the store only to see the
project unchanged; its decisions are `listLogic.ts`'s, tested alone in
`lists.test.ts`, the hook itself only in the browser journeys, half a "no";
two consumers, the route and points lists; duplication is not safer, since a
copy would miss the next round's fix; eight options and four returns over 250
lines; no flags, the points' touch grip being the stylesheet's; named for a
row's press. It earns its place: half a "no", none of §16.2's signs. The
model's `travelOrder` and `runSpan` (`order.ts`), a second shared
abstraction, answer §16.1 alike: one concept, a point's place in the lead's
travel; the points list, its logic and the stop panel consume them; pure,
tested alone in `order.test.ts`; no flags; none of §16.2's signs.
**Assumption:** CORE-12.A92 — travel order is the lead's first reach then
unreached points in saved order, and a point's list name ("Stop 3") is its
row, in the list and the stop panel — undo: name by saved order
**Assumption:** CORE-12.A93 — the lead's start and the start/end marks stay
with the place on the run (they follow the relabelling); the point keeps its
own label, pause and settings and its x, y — undo: let marks follow the point
**Assumption:** CORE-12.A94 — refused: any move of a fork or join, of a point
the lead does not reach, or of the lead's start where a line from such a point
comes in; a step onto a fork, a join or that start; a step past the run's
first or last place (a fork's run stays where it was); a command label of its
own, 'Move point along its route', apart from the canvas's 'Move point' —
undo: allow the swap beside a branch
**Assumption:** CORE-12.A95 — touch drags a point only by its grip (⋮⋮) so a
swipe still scrolls the list; mouse and pen drag from the row — undo: drag the
row on touch after a long press
**Supersedes:** none
**Deferred:** CORE-12

## 2026-12-16 — CORE-12 — The owner accepts CORE-12.A88 to A91
**Decision:** CORE-12.A88 to A91 (stage 5b's Label) stand as written, reviewed
by the owner; for A88, Label's text colour gains White after "Near black" in
stage 6 (wish CORE-12.48).
**Rationale:** Drive 11 asked by question card at about 05:15 UTC on 16 Dec
2026, after stage 5b landed as `75037a3` (#263); the owner answered by 07:33
UTC, recorded word for word in the lane's `DRIVE-11-QUESTIONS-2026-12-16.md`.
On CORE-12.A90 (the kit slider's 2 px line): "Accept (Recommended)". On
CORE-12.A88 with wish CORE-12.48 (Label's swatches, no white text): "Accept,
White in next stage (Recommended)". On CORE-12.A89 and A91 (the size refusals;
the sliders' words and opacity's scale): "Accept both (Recommended)". On
#263's named limits (Codex gpt-6-astra's round 1, the lane's
`DRIVE-11-PROBE/land-5b-r1.log`): "Fold into stage 6 (Recommended)"; the new
ones are wishes CORE-12.49 to .57, written in stage 6's first commit, one line
each, their detail in CORE-12's Notes; the rest extend CORE-12.8, .9, .18,
.22, .23, .32 to .38 and .48, with no new line. CORE-12.51 — retired — paid
by this change, which mends CORE-12.48's Note: it overstated, since light
swatches are offered and v4 opens no v3 project. On the decisions archive:
"Fold into stage 6 (Recommended)"; `node tools/archive.mjs` runs once in that
commit, 51 live entries to 45. DEF-102.1 — retired — paid by that archive
run, which brings the live decisions to the budget of 45. Both folds land on
stage 6's branch, since the 6 Dec grant covers no record-only change to the
open CORE-12.
**Reviewed:** CORE-12.A88, CORE-12.A89, CORE-12.A90, CORE-12.A91
**Supersedes:** none
**Deferred:** CORE-12

## 2026-12-16 — PROG-03 — The progress page counts an item's stages built
**Decision:** An item built in stages lists them in its file's `## Stages`
section, each ticked in the commit that lands it, and the progress page's bar
for it counts the stages built in place of the criteria met; because the owner
found the criteria too high a bar, CORE-12 reading 0 of 10 with five of its
seven stages on main.
**Rationale:** The owner's words, typed on 2026-12-16: "create a prompt for
https://djdaojones.github.io/route-plotter/progress/ to be improved to count the
work more usefully (acceptance is too high bar), then change this chat agent to
opus high with codex checking, then execute the task". The measure, stages
built, is this chat's reading of "more usefully", not his choice, listed for his
review and standing unless he objects: a stage is the unit the lanes already
land one at a time (CORE-12's and CORE-09's stage plans), so the bar moves as
work merges, where a criterion often waits on several stages. It changes D314
for an item with stages only: such an item's bar counts stages, its criteria are
listed under "Done when", ticked as before; an item without stages is counted by
its criteria, as D314 has it. A Done item counts every stage built, as it counts
every criterion met. An item marked to do with a stage built shows in progress,
as one with its own branch does, so CORE-09 reads "3 of 3 stages built", in
progress, until its close. The stage titles are plain English for a client; the
stage plans stay in the lane. It supersedes D314's entry for the bar of an item
with stages alone; the rest of D314 stands.
**Supersedes:** 2026-12-03 — PROG-02 — The progress page shows each item's
code, its criteria ticked, a bar and a drop-down; criteria become tick boxes
**Deferred:** none

## 2026-12-16 — CORE-12 — Stage 5b: Label in the stop panel
**Decision:** The stop panel's Label is the labels' own editor part
(`src/features/labels/editor/LabelSection.tsx`): Label in the first view and
its seven in More stop settings, on 5a's rules ("As route" faint, Reset to
route while own or mixed, "Mixed", several stops in one step); with no stop
chosen they set the route's own label values; because Joe answered "Yes, same
as Marker (Recommended)". A new route still counts 15 of M5's 15.
**Rationale:** Built by sub-chat 293 on design 289 (the lane's
`DESIGN-289-core-12-stage-5.md`) on branch `core-12/stage-5b` over `47c447f`:
`1fb59a3` (5a's Codex limits as wish lines, folded), `52cc816` (#261's plain
faults), `53f0095` (Label and the stop panel's save-and-open proof),
`2b5a4c1` (Label's accessibility states, journey and the kit slider's line)
and the cold review's mends (REVIEW-293). The owner, asked by drive 10 on 15
Dec 2026, handed stage 5b on, verbatim: "Hand 5b to a drive 11
(Recommended)". Stage 5a's record, first #262, did not land: Codex's round 1
there found the 6 Dec grant does not cover a record-only change to an open
item; the owner chose "Fold it into 5b's landing (Recommended)", so `1fb59a3`
lands here. CORE-12.A82 is undone as it said: Label appearance left
`src/editor/panels/StopLabelSection.tsx`, which is removed. Label's 16 colour
targets are measured across two states, the background's in stop-panel-more
and the text colour's in stop-panel-label-more, since all sixteen in one state
took 59.7 s of its 60 s forced-colours test; none is measured less. The size
refusal has its own journey, `stop-panel-label-size-refused` (3.3.1, 4.1.3).
Plants pa to pe and the faults' red tests m1 to m3 are in the lane's
`PROBE-293/plants/`. CORE-12.39 — retired — paid by `52cc816`, a Reset that
works takes a choice's and a colour's refusal away. CORE-12.40 — retired —
paid by `52cc816`, a Reset that changes nothing counts none. CORE-12.41 —
retired — paid by `52cc816`, Pause refuses seconds finer than a millisecond.
CORE-12.45 — retired — paid by criterion 5's round trip at the limits,
`src/editor/panels/stop.authorable.test.ts`, authoring only offered values.
CORE-12.46 — retired — paid by this entry's §16.1 assessment below.
CORE-12.47 — retired — paid by `52cc816`'s wraps and the review's three
more. CORE-12.38, .42, .43 and .44 stay wish lines, not mended here. The cold
review (the lane's `PROBE-293/REVIEW-293.md`) found nothing blocking; its
mends: a test pins the slider's new line, red on the old band
(`settingSliderLook.test.ts`); the round trip authors only offered swatches;
5a's last three long lines wrapped; Label size's faint value measured hovered
too; `useHeld` subscribes once. Its question on white label text is wish
CORE-12.48.
The abstraction plan's §16.4 asks each new abstraction to answer its §16.1,
so, for 5a's and 5b's: `ResetToRoute` (`src/editor/kit/ResetToRoute.tsx`,
drawn by `StopReset`) is one concept, a stop's own value emptied on every
chosen stop; it changes for one reason, how a reset hands focus and speaks;
its contract is its header's first three lines; a section draws it with one
line and no focus code; it reaches the store only through `reset()`; tested
alone (`ResetToRoute.test.ts`); two consumers, Marker and Label; no flags;
named for its words. The `asRoute` look (`rp-as-route`, `asRouteOf`) is one
concept, a value shown as the route's, faint, with the words "As route"; one
reason, the faint colour at 7:1; a boolean and a line; a section passes
`asRouteOf(whose)`; tested in `asRoute.test.ts`; consumers the field, choice,
colour and slider in Marker and Label; its one flag is the state it draws, not
a caller's mode. The `resets()` count (`src/editor/shell/settings.ts`) is one
concept, how many Resets worked; one reason, what a Reset empties; one method;
a control drops typed text or a refusal without knowing of stops; read by the
field, choice and colour through `refusalUnder` and `refusalShown`
(`choices.ts`, 5b's, the same concept); tested in `settings.test.ts`; no
flags. `stopFittedOf` (`src/editor/panels/stopSections.ts`) is one concept,
the settings for one selection kept for the store's life; one reason, which
settings a stop section is handed; three lines; sections get settings, never
the store; it couples them to `StopFitted` alone; tested on a real store
(`stopSections.test.ts`); one consumer, `StopPanel`, justified by cohesion
(the header says so); no flags; named for what it fits. 5b's slider line is
a change of look in the kit, not an abstraction; `LABEL_SIZE_WHOLE` has one
consumer, Label. None has two "no" answers; §16.4's review after one wave
falls to stage 6.
**Assumption:** CORE-12.A88 — Label text colour and Label background offer the
route's default first, named "Near black" and "White", then the Okabe-Ito
eight; the text colour offers no white — undo: change `TEXT_SWATCHES` or
`BACKGROUND_SWATCHES` in `LabelSection.tsx`
**Assumption:** CORE-12.A89 — a Label size is refused outside 16 to 48 ("A
label is 16 to 48 pixels.") or with a fraction ("A label is a whole number of
pixels, such as 20."), never clamped, as Marker size is (A83) — undo: drop
`LABEL_SIZE_WHOLE` and round
**Assumption:** CORE-12.A90 — the kit slider's 2 px line is the track's own
box, the thumb centred by a negative margin, in every slider of the app: a band
inside a 44 px track blurred to 3.00:1 (1.4.11) where Label's sliders sat 0.19
px off a pixel — undo: restore the band in `settingSliderLook.css`
**Assumption:** CORE-12.A91 — Label's sliders read "15% of the picture’s
width", "10% right" or "left", "10% down" or "up", their ends bare percents;
opacity is held 0 to 1 and moved in whole percents — undo: reword or rescale
in `LabelSection.tsx`
**Supersedes:** none
**Deferred:** CORE-12

## 2026-12-15 — CORE-12 — The owner accepts CORE-12.A59 to A87, DEF-102.A1 to A3
**Decision:** CORE-12.A59 to A87 (stage 5a's stop panel) and DEF-102.A1 to A3
stand as written, reviewed by the owner: A78 and A79, the two departures from
the design, and A86 accepted one by one, the other 29 together; no wish and no
change follow.
**Rationale:** Drive 10 asked by question card at about 06:01 UTC on 15 Dec
2026, while stage 5a's landing ran; the owner answered by about 09:55 UTC,
recorded word for word in the lane's `ASSUMPTION-REVIEW-2026-12-15.md`. On
CORE-12.A78 (Marker angle shows while "Marker turns" is "With the route"):
"Accept (Recommended)". On CORE-12.A79 ("Your own picture" listed only while
held): "Accept (Recommended)". On CORE-12.A86 (a swatch's 8 px scroll margin,
reaching the scene and route panels' swatches): "Accept (Recommended)". On the
other 29 (CORE-12.A59 to A77, A80 to A85 and A87; DEF-102.A1 to A3): "Accept all
(Recommended)". Written by sub-chat 292 with Codex round 1's fix to stage 5a,
the next record change, as the review asked.
**Reviewed:** CORE-12.A59, CORE-12.A60, CORE-12.A61, CORE-12.A62, CORE-12.A63,
CORE-12.A64, CORE-12.A65, CORE-12.A66, CORE-12.A67, CORE-12.A68, CORE-12.A69,
CORE-12.A70, CORE-12.A71, CORE-12.A72, CORE-12.A73, CORE-12.A74, CORE-12.A75,
CORE-12.A76, CORE-12.A77, CORE-12.A78, CORE-12.A79, CORE-12.A80, CORE-12.A81,
CORE-12.A82, CORE-12.A83, CORE-12.A84, CORE-12.A85, CORE-12.A86, CORE-12.A87,
DEF-102.A1, DEF-102.A2, DEF-102.A3
**Supersedes:** none
**Deferred:** none

## 2026-12-14 — CORE-12 — Stage 5a: the stop panel's Marker and Pause
**Decision:** The stop panel (`src/editor/panels/StopPanel.tsx`) draws Marker,
Label appearance and Pause for the chosen stops, each stop control saying "As
route" and drawn faint while it shows the route's value, with Reset to route
while the stops hold their own value or a mix; with no stop chosen, headed
"Every stop", it sets the route's own marker and label values; a new route's
stops view shows 5 controls, 15 of M5's 15 with the route panel, so CORE-12.A39
keeps 10; because Joe answered "Stop panel, no stop chosen (Recommended)" and
"Marker, colour, label, pause, More (Recommended)". Label's further controls are
stage 5b's.
**Rationale:** Built by sub-chat 291 on design 289 (finished by sub-chat 290;
the lane's `DESIGN-289-core-12-stage-5.md`) on branch `core-12/stage-5` over
`8cc4585`: `c4997f5` (the pause command `setStopPauses` and `pauseSetting`,
`markerColourSetting`, the kit's helper line for a number field, the faint
`rp-as-route` look and `ResetToRoute`) and `ca13adf` (`StopPanel`, the Marker
and Pause sections, the catalogue's `stop` list, the mount in App.tsx after
`RoutePanel`). Joe's four answers, by card from the Questions walkthrough chat
at about 17:29 UTC 14 Dec 2026, verbatim: where the route's own marker and label
values are set, "Stop panel, no stop chosen (Recommended)"; the count (A39),
"Marker, colour, label, pause, More (Recommended)"; Label's half of D301, "Yes,
same as Marker (Recommended)"; Pause, "Several stops and total only
(Recommended)". The faint value is `$text-secondary` (#393939), measured 10.50:1
on the field and 9.43:1 hovered (the design's section 3), never the cue alone
(WCAG 1.4.1). Pause has no route value, so the no-stop view draws none; it is
set on several stops as one undo step and refused past 600 s a stop or 24 h a
route. `StopPanel.test.ts` pins the count, 5 in the stops view and 15 with the
route panel. A59 to A69 are the design's; A70 to A87 are the build's own
choices, A83 to A87 from the walk (WALK-291) and its review (REVIEW-291).
Two depart from the design: A78 (Marker angle under "With the route", not
Fixed; A66) and A79 ("Your own picture" listed only while held, where the
design's table lists it always); A76 and A77 cover what the design did not.
**Assumption:** CORE-12.A59 — the faint value is `$text-secondary` (#393939),
measured 10.50:1 on the field and 9.43:1 hovered; the words "As route" carry the
meaning — undo: change `.rp-as-route`'s colour, re-measuring at 7:1 hovered
**Assumption:** CORE-12.A60 — "As route" is the control's helper line, the kit's
existing `help` slot (with a new `help` for `SettingField`) — undo: move the
words into the value text
**Assumption:** CORE-12.A61 — Reset to route is a ghost button under the
control, drawn only while the stops hold their own value or a mix, so a new
route spends none of M5 — undo: draw it always, disabled, and refold the count
**Assumption:** CORE-12.A62 — Reset hands focus to its control and says "<Label>
reset to route" — undo: leave focus on the panel heading
**Assumption:** CORE-12.A63 — the no-stop view is headed "Every stop", draws no
Pause and says "Choose a stop to set its pause." — undo: change the heading or
show Pause disabled
**Assumption:** CORE-12.A64 — Pause is entered in seconds, up to three decimals
(whole ms), 0 to 600 — undo: enter minutes and seconds
**Assumption:** CORE-12.A65 — the Pause total's refusal reads "Stops' pauses on
a route add up to at most 24 hours; this would make <h> h <m> min." — undo:
reword in `PauseSection`
**Assumption:** CORE-12.A66 — More stop settings is a Carbon accordion item,
closed on each selection; Marker appearance shows in it only with no stop
chosen; rotation and angle only with stops — undo: remember it open, or show
route-only fields disabled
**Assumption:** CORE-12.A67 — Marker colour with no stop chosen offers "Line's
colour" first (`colourFrom` = line) on the Head colour pattern; a stop's colour
offers swatches only, showing the route's follow as "As route: Line's colour" —
undo: give stops a follow option once the model holds one
**Assumption:** CORE-12.A68 — two stages, 5a (panel, Marker, Pause) and 5b
(Label) — undo: build them as one
**Assumption:** CORE-12.A69 — a mixed slider rests at the first stop's value,
valuetext "Mixed" — undo: rest at the route's value
**Assumption:** CORE-12.A70 — Pause seconds finer than a millisecond are
refused, not rounded: "A pause is in seconds to at most three decimal places,
such as 1.5 or 0.25." (`PAUSE_PRECISION`) — undo: round to whole ms
**Assumption:** CORE-12.A71 — the total's minutes round up, so 24 h and 1 ms
reads "24 h 1 min", and whole hours print "0 min" — undo: reword in
`pauseTotalWords`
**Assumption:** CORE-12.A72 — while a number field is refused, Carbon draws the
error in place of the helper line, so `aria-describedby` names whichever is
drawn — undo: draw both and name both
**Assumption:** CORE-12.A73 — each Reset's accessible name adds its control's
label, unseen: "Reset to route (Marker)" — undo: the visible words alone
**Assumption:** CORE-12.A74 — "<Label> reset to route" is said polite and
routine; a reset's refusal essential — undo: say it as essential
**Assumption:** CORE-12.A75 — an as-route slider draws its knob faint (a slider
shows no value text) at rest, not while focused, and not in forced colours —
undo: the helper words alone
**Assumption:** CORE-12.A76 — a selected bend is ignored; bends alone selected
show "Every stop" — undo: show a line saying bends have no stop settings
**Assumption:** CORE-12.A77 — with no route chosen the stop panel draws an empty
"Stop settings" group, the route panel already saying to choose a route — undo:
draw the route panel's line again
**Assumption:** CORE-12.A78 — Marker angle shows while "Marker turns" is "With
the route", not Fixed as the design said, since the model reads the turn only
then (look.ts, `turnOf`) — undo: show it under Fixed
**Assumption:** CORE-12.A79 — "Your own picture" is listed only while held, as
in `LeadSection`; over stops "None" is listed only while the stops show no
picture; pictures are named "Picture 1", "Picture 2" by place — undo: list them
always, or name pictures once the model holds names
**Assumption:** CORE-12.A80 — Marker size is refused outside 4 to 16 as "A
marker is 4 to 16 pixels."; a stop colour showing the route's says "As route:
Vermillion #D55E00" as its one value line, the name shown once (A84) — undo:
reword in `SIZE_RANGE` or `asRouteColourWords`
**Assumption:** CORE-12.A81 — a mixed slider rests at the first stop in
selection order; focus inside More on a change of selection goes to the More
button — undo: rest at the route's value, or focus the container
**Assumption:** CORE-12.A82 — Label appearance's control sits in
`src/editor/panels/StopLabelSection.tsx` until 5b moves it into the labels
feature — undo: move it now
**Assumption:** CORE-12.A83 — a Marker size with a fraction is refused "A
marker is a whole number of pixels, such as 8." (`SIZE_WHOLE`, through
`withinRange`), not the model's words, which end "or null" (WALK-291, W-5) —
undo: drop `SIZE_WHOLE` and show the model's words
**Assumption:** CORE-12.A84 — a stop colour's "As route" words replace its
value line, one paragraph, rather than a helper under it (`SettingColour`,
WALK-291, W-4) — undo: draw both lines, spaced as text blocks
**Assumption:** CORE-12.A85 — Reset to route is named by its `aria-label`,
"Reset to route (Marker)", not a visually hidden span, whose clipped text the
reflow and spacing checks read as clipped (WALK-291, W-3) — undo: a hidden
span, once those checks pass it
**Assumption:** CORE-12.A86 — a swatch's radio takes the panels' 8 px scroll
margin as fields, selects and buttons do (`panelLook.css`), so its focus ring
is not hidden at the window's foot (WALK-291, W-6); the rule reaches the scene
and route panels' swatches too — undo: limit it to `.stop-panel`
**Assumption:** CORE-12.A87 — Reset to route hands focus to its control
whenever it goes with focus in it, pressed or not (an Undo or Redo, or a change
of the stops elsewhere), on the control's place for focus (a colour's picked
swatch), as `HandsBack` does (`handsBackAsItGoes`; REVIEW-291, B1) — undo:
hand focus over on a press only
**Supersedes:** none
**Deferred:** CORE-12

## 2026-12-13 — REFACTOR-02 — The review's five staged refactors filed as one item
**Decision:** The five local `refactor/*` branches of the review of
8 December are one small item, REFACTOR-02, each landed singly in the
review's order with main merged in first; because the owner answered
"One small item (Recommended)" on 2026-12-09, and "After stage 4
(Recommended)" for when.
**Rationale:** No branch changes behaviour or a test assertion; the
first pays wish CORE-04.11, retired with it.
**Supersedes:** none
**Deferred:** REFACTOR-02

## 2026-12-13 — CORE-12 — The owner reviews CORE-12.A25 to A58: all stand, A30 gains a wish, A48's objection is met
**Decision:** CORE-12.A25 to A58 stand as written, reviewed by the owner. A30 (Speed in image widths a second) gains wish CORE-12.30, a friendlier unit over a scale. A48 was objected to, its refusal to be spoken at stage 5; stage 4 as landed (`604a9c5`) already says it (A48 as rewritten, A57), so no wish is written. A43 stands, no check changing.
**Rationale:** The owner reviewed A25 to A52 by question card in an outside chat on 12 Dec 2026 (about 01:25 UTC), recorded word for word in the lane's `ASSUMPTION-REVIEW-2026-12-12.md`: on A48, "Object: speak it in stage 5 (Recommended)"; on A30, "Accept, add a wish (Recommended)"; on A43, "Accept (Recommended)"; then, typed, verbatim: "I accept all the changes, bring up the most contensious ones for me to approve with your reccomendation", which covers the other 25. A53 to A58, added by sub-chats 286 to 288 in Codex's rounds 3 and 4, he accepted by card on 13 Dec 2026 (about 01:00 UTC), verbatim: "Accept all six (Recommended)". Written once stage 4 was on main (`604a9c5`), where A25 to A58 first stand, by drive 8, on his answer by card at about 02:50 UTC 13 Dec, verbatim: "Drive 8 does it now (Recommended)".
**Reviewed:** CORE-12.A25, CORE-12.A26, CORE-12.A27, CORE-12.A28, CORE-12.A29, CORE-12.A30, CORE-12.A31, CORE-12.A32, CORE-12.A33, CORE-12.A34, CORE-12.A35, CORE-12.A36, CORE-12.A37, CORE-12.A38, CORE-12.A39, CORE-12.A40, CORE-12.A41, CORE-12.A42, CORE-12.A43, CORE-12.A44, CORE-12.A45, CORE-12.A46, CORE-12.A47, CORE-12.A48, CORE-12.A49, CORE-12.A50, CORE-12.A51, CORE-12.A52, CORE-12.A53, CORE-12.A54, CORE-12.A55, CORE-12.A56, CORE-12.A57, CORE-12.A58
**Supersedes:** none
**Deferred:** none

## 2026-12-12 — DEF-102 — Open's refusal drawn in paired system colours when colours are forced, as autosave's notice is
**Decision:** `OpenNotice` (`src/editor/shell/Open.tsx`) carries the class
`open-notice`, and the shell's look (`src/editor/shell/frameLook.css`) draws it,
with colours forced, in Canvas with its words, left edge, icon and Close's cross
in CanvasText; because Carbon's forced theme left its words at 1.49:1 and its
Close ring at 1.04:1 in a dark scheme (FINDING-275), and the owner chose the
finding's option 1, autosave's mend (2026-12-10).
**Rationale:** Built by sub-chat 281 after CORE-12 stage 4 landed (`604a9c5`).
The keep function `openNoticeInk` (`tests/a11y/project.mjs`, in the state
refused-long-name, before the notice is closed) reads the notice by `noticeInk`
and its Close, reached by Tab from Help, plain and with colours forced in a
light and a dark scheme; a planted fault, the forced-colours rule taken away,
turns it red alone (the lane's `PROBE-281/`). Coverage: the feature user-input,
beside autosave's notice.
**Assumption:** DEF-102.A1 — The Close ring keeps the notice place's own forced
rule, Highlight (`frameLook.css`), now drawn on a Canvas box, the pair the
browser draws every focus ring on, not a new colour — undo: a ring colour of its
own for `.open-notice`'s Close in `frameLook.css`
**Assumption:** DEF-102.A2 — Close's cross is also drawn in CanvasText, beyond
the criteria's list, as Carbon's forced cross is dark in both schemes and would
vanish on a Canvas box in a dark one — undo: drop
`.cds--inline-notification__close-icon` from the rule in `frameLook.css`
**Assumption:** DEF-102.A3 — One line of `src/editor/shell/Open.test.ts`,
beyond criterion 3's paths, now expects the class: it pinned the alert's whole
class attribute, so any class of its own (criterion 1) broke it; the assertion
asks more, not less; the owner's answer by question card, about 01:55 UTC 13
Dec 2026, verbatim: "Allow the one line (Recommended)" — undo: the owner names
another way to give the notice its class, or widens criterion 3 by that line
**Supersedes:** none
**Deferred:** none

## 2026-12-11 — CORE-12 — Stage 4: the route panel's Line and Lead, mounted
**Decision:** The route panel (`src/editor/panels/RoutePanel.tsx`) draws the
catalogue's Line and Lead for the selected route above the scene's panel, ten
controls on a new route, the head's colour one swatch group whose first option
is "Line's colour", one undo step over two fields (the heading's "Line's
colour"); and a switch says its refusal once through the panel's announcer, as a
number field does; because the plan's §9 lists Line and Lead for the route
panel, criterion 4 asks that the head's colour read the line's, and the owner
objected to CORE-12.A13 ("Object: speak it (Recommended)"). A colour's refusal
is drawn under its swatches, so wish CORE-12.7 — retired — paid by sub-chat
284's fix (Codex's round 1 of stage 4, blocking).
**Rationale:** Built unmounted by sub-chat 279 on 278's design (`0dc889f`, the
lane's `HANDOVER-279-core-12-s4.md`) and mounted by sub-chat 280 once CORE-09
stage 3 was on main: `RoutePanel` in App.tsx's `panels` slot with
`EDITOR_SECTIONS.route` (`src/features/line/editor/LineSection.tsx`,
`src/features/lead/editor/LeadSection.tsx`) and the page's announcer; the head's
colour over `headColourFrom` and `headColour` keeps the hidden own colour (the
kit's `FOLLOW`, additive); the route's settings share the scene's Open count
(`withOpening`, factored out of `fittedOf`), so FINDING-269's rule covers route
fields too. The owner's answers to 279's question and walk, by question card in
an outside chat on 10 Dec 2026 at about 20:35 UTC (the lane's `questions.md`),
verbatim: on the count, "Keep 10, settle at stage 5 (Recommended)", so A39
stands as built and stage 5's design settles it; on W-3, "Wish, as drafted
(Recommended)", wish CORE-12.16. The switch presses through `pressSwitch`
(`src/editor/kit/choices.ts`) with `FieldAnnouncer`; the rest of A13 stands.
279's five wish drafts, numbered CORE-12.12 to 16 in the lane's `PROBE-279/`,
are CORE-12.13 to 17 here, CORE-12.12 being taken on main. Accessibility: seven
states, ten journeys and five plants in `tests/a11y/project.mjs` (the lane's
`PROBE-280/PLANTS-a11y.md`), the eighth journey, `route-panel-colour-refusal`,
sub-chat 284's with its plant P11 (`PROBE-284/`), the ninth,
`route-panel-colour-refusal-said`, sub-chat 286's with its plants P12 and P13
(`PROBE-286/`), the tenth, `route-panel-choice-refusal-said`, sub-chat 287's
with its plants P14 and P15 (`PROBE-287/`); the switch's three plants in
`PROBE-280/PLANTS-switch.md`. Codex's round 1 of stage 4 was mended by sub-chats
284 and 285, on the owner's answers by question card in an outside chat on 11
Dec 2026, verbatim: "This chat starts 284 now (Recommended)", "This chat starts
285 now (Recommended)" and, for Width's export note, "Wish line (Recommended)":
the colour's refusal drawn (A48), `radioKey` leaving composing keys alone (A49),
`RoutePanel.tsx`'s header saying App.tsx mounts it, Width's note wish CORE-12.20
(A50) and the 46th live decision wish CORE-12.21 (A51). The abstraction plan's
§16.4 asks each new abstraction to answer its §16.1, so: `withOpening`
(`src/editor/panels/sections.ts`, factored out of `fittedOf`) is one concept, a
setting over a store that also says the store's Opens, the same for scene and
route fields; it changes for one reason, how an Open reaches a field
(FINDING-269); its contract is its three-line comment; a section makes a setting
without knowing of Opens, so callers need less; the panels share the store's
count, not each other; it is tested without the app (`routeSections.test.ts`,
`ScenePanel.test.ts`); it has two consumers, the scene's and the route's
sections; a second count would be less safe, one panel keeping text typed for a
project since replaced; one function of two arguments, no flags, named for the
Open. `handFocusOn` (`src/editor/kit/handFocus.ts`, moved from the Line section)
is one concept, focus handed back as a control shown only while another allows
it goes; it changes for one reason, how React's commit and StrictMode run a
cleanup (walk W-1); its contract is three lines; Line and Lead need not know
that timing; it sits in the kit so Lead does not reach Line's feature (the
boundaries' rule 4); it is tested on stand-ins (`handFocus.test.ts`); it has two
consumers, Line and Lead, the Timing section keeping its own copy (wish
CORE-12.15); one function, no flags, its `later` only the tests' seam, named for
what it does. Neither has a "no"; §16.4's review after one wave falls to stage
5.
**Assumption:** CORE-12.A25 — Speed and Total time are one choice, Timed by, and
one field, the one chosen; focus held in the field that goes is handed to Timed
by — undo: one control that holds both, or both fields shown in
`LeadSection.tsx`
**Assumption:** CORE-12.A26 — "Your own picture" is listed under Head only while
a route holds it, since no command adds a picture — undo: list it always once a
command adds a picture (`HEAD_CHOICES` in `LeadSection.tsx`)
**Assumption:** CORE-12.A27 — The head's size, rotation, turn and picture, and
the line's shape, amplitude and frequency, have no control in this stage (wishes
CORE-12.13, CORE-12.14) — undo: add the controls to `LeadSection.tsx` and
`LineSection.tsx`
**Assumption:** CORE-12.A28 — Trail length shows only while Appearance is Trail;
focus held in it as it goes is handed to Appearance — undo: draw it always in
`LineSection.tsx`
**Assumption:** CORE-12.A29 — Head and Head colour show only while the lead
shows; focus held in either as they go is handed to Show lead — undo: draw them
always in `LeadSection.tsx`
**Assumption:** CORE-12.A30 — Speed is entered in image widths a second, the
model's unit (A6's reason) — undo: a field in another unit over a scale
**Assumption:** CORE-12.A31 — The head's colour is one swatch group whose first
option is "Line's colour" (the kit's `FOLLOW`, the word `follow`); a swatch
picked while following is one undo step setting `headColourFrom` and
`headColour`, named "Change the lead settings", and picking "Line's colour" sets
`headColourFrom` alone, so the own colour is kept; without a `follow`, `FOLLOW`
is refused as no colour, so the scene's colours are unchanged; the words under
it say "Line's colour" alone — undo: a choice (own, line's colour) and a colour
control, two steps, in `LeadSection.tsx`, and `headColourSetting` removed from
`src/editor/shell/settings.ts`
**Assumption:** CORE-12.A32 — The Okabe-Ito eight and the words "Line’s colour"
live in the kit (`src/editor/kit/swatches.ts`), shared by the line and the head,
since a feature's editor part may not reach another feature or the shell — undo:
each feature its own list, the words handed in by the catalogue
**Assumption:** CORE-12.A33 — The head's swatches are "Near black" #111111 (v3's
head default) and then the Okabe-Ito eight; the "Line's colour" chip shows the
route's line colour, where a following head takes a stretch's own colour if it
has one (wish CORE-12.17) — undo: edit `HEAD_SWATCHES`; fill the chip otherwise
**Assumption:** CORE-12.A34 — Width reads "N pixels" in whole pixels; Trail
length reads as a share of the route in percent, the thumb "20% of the route"
and the ends "4%" and "400%", short so the track keeps its width at 320 px (walk
W-2) — undo: change `pixelsWords`, `trailWords` or `TRAIL_WORDS` in
`LineSection.tsx`
**Assumption:** CORE-12.A35 — A route's settings are made once for each store
and route id and kept for the store's life, so an Undo that brings a route back
finds the same ones — undo: drop a route's entry from `routeFittedOf`'s map when
the route goes
**Assumption:** CORE-12.A36 — `RouteFitted` fits every line and lead field,
shown or not, and the head's colour over two fields as `headColourOrLine` beside
them — undo: narrow the type to the fields shown, or rename
**Assumption:** CORE-12.A37 — The route panel is one group named "Route
settings" (tabIndex -1) holding the no-route line or the sections; on a change
of route focus goes to the control with the same id, else to the group — undo:
separate containers, or no name
**Assumption:** CORE-12.A38 — A control's hand-over of focus (`handFocusOn`,
`src/editor/kit/handFocus.ts`) waits a microtask and moves focus only if it fell
to the body, so StrictMode's second mount and a change of route keep it where it
is (walk W-1) — undo: hand over at once in the cleanup
**Assumption:** CORE-12.A39 — Line and Lead spend ten of M5's fifteen controls
on a new route, leaving five for stage 5's Marker, Label and Pause (the owner's
answer, 10 Dec 2026: "Keep 10, settle at stage 5 (Recommended)"; stage 5's
design settles the count) — undo: fold the head's and the timing's details
behind the head's choice
**Assumption:** CORE-12.A40 — a switch's refusal is said as a number field's is:
its words once in the shell's one status region as the refusal begins
(`pressSwitch`, `src/editor/kit/choices.ts`), a press refused again with the
same words still showing saying nothing; the rest of A13 stands (the switch's
state said, its refusal drawn) — undo: drop the `announce` call in
`pressSwitch`, A13 as first written
**Assumption:** CORE-12.A41 — the switch takes the announcer the panel hands its
number fields (`FieldAnnouncer`, `src/editor/kit/SettingField.tsx`), polite and
routine as a field's, not a context of its own, so neither panel changes — undo:
a context of the switch's own in `SettingSwitch.tsx`, set by both panels
**Assumption:** CORE-12.A42 — the switch's refusal is reached on the page while
a slider's drag is held, and the accessibility suite's existing journey
`panel-switch-refusal-shown` now checks it is said as well as shown; unit tests
with three plants prove the once-only rule (`choices.test.ts`,
`choiceControls.test.ts`) — undo: the journey back to checking it drawn alone,
with A40
**Assumption:** CORE-12.A43 — a colour's swatches are the APG radio group:
`role="radio"` spans with a roving tabindex in
`src/editor/kit/SettingColour.tsx`, one Tab stop a group (the checked swatch,
else the first), the arrows moving and picking, Space picking, the fieldset no
role of its own and its legend naming the row's `role="radiogroup"`; because the
suite counts every enabled `input` as a Tab stop (`tests/a11y/helpers.ts`),
which a native radio group never passes (2.1.1) — undo: native radios back, with
a check that counts a named radio group as one Tab stop, a check change on the
owner's word
**Assumption:** CORE-12.A44 — a refused number field shows no warning icon
inside its box (Carbon's in-box icon `display: none`,
`src/editor/kit/settingFieldLook.css`): the words under the field and its
invalid edge carry the refusal (1.4.1), and the focused field is no longer
partly hidden by the icon (2.4.12) — undo: drop the rule, the icon back
**Assumption:** CORE-12.A45 — "Add point" and "Add route", stage 1's button in
an empty list, newly measured at 5.00:1 in `route-panel-new-route`, take a
colour scoped to `.rp-list-empty` in `src/editor/lists/listLook.css`: blue 70
#0043ce at rest, 7.79:1, and filled blue 80 #002d9c under white on hover, focus
and press, 11.32:1, for the AAA 7:1 (1.4.6), the theme untouched; a CORE-12 path
but stage 1's file, accepted by the owner, "Accept (Recommended)", 11 Dec 2026 —
undo: drop the rule
**Assumption:** CORE-12.A46 — the accessibility journey
`panel-switch-refusal-shown` again checks the result of `quiet(page)`, wrong if
the status region still holds words after 5 s; sub-chat 280's narrowing had
dropped that result, which a cold review found measured less (before stage 4 the
journey asked that the words leave the whole page) — undo: none wanted, as
dropping it would weaken a check
**Assumption:** CORE-12.A47 — each swatch's 44 px radio is drawn as the swatch,
with its own 2 px edge in border-inverse (3:1 or more on Carbon's surfaces), the
chip filling it inside with no edge of its own, the picked ring inside the chip
and the focus ring outside the radio; "Line's colour" is a bordered option round
its 28 px chip and its words (`src/editor/kit/swatchLook.css`); so the box
pressed, focused and seen are one and the suite measures the radio's own edge
(1.4.11), no check changed; the owner's answer, "Chip fills the 44 px target
(Recommended)", 11 Dec 2026 — undo: the 32 px chip with its edge inside a
transparent radio, with a check that measures an ARIA radio by its pixels
**Assumption:** CORE-12.A48 — a colour's refusal is shown and said: its words
are drawn under the swatches (`.rp-swatches > .cds--form-requirement` in
`src/editor/kit/swatchLook.css`, as `switchLook.css` draws the switch's), red 70
#a2191f at 7.79:1, tied by the group's `aria-describedby`, and said once in the
shell's status region through the panel's announcer (`pickColour`,
`src/editor/kit/choices.ts`, called in `SettingColour`'s `pick`), under A40's
rule: the same words refused again while shown are not said again, and focus
stays on the radio. Codex's round 2 found the silence fails WCAG 4.1.3, Status
Messages (AA), which blocks. The owner, on A48's review card, 12 Dec 2026:
"Object: speak it in stage 5 (Recommended)"; then, on drive 7's card for round
2: "Speak it now, lane chat (Recommended)"; and to drive 7 at 09:57 UTC: "please
check we are proceeding and fix if not then proceed", so it is said in stage 4
(sub-chat 286; journey `route-panel-colour-refusal-said`, plants P12 and P13) —
undo:
drop the announcer's call in `pickColour`, on the owner's word
**Assumption:** CORE-12.A49 — the swatches' keys leave a composing key alone:
`radioKey` (`src/editor/kit/choices.ts`) returns nothing on `isComposing`,
`nativeEvent.isComposing` or key code 229, so an input method's keys never move
or pick a swatch — undo: drop the early return in `radioKey`
**Assumption:** CORE-12.A50 — Width's note that exports scale its size
(UI-STANDARDS.md's map-bound sizes) is wish CORE-12.20, not a mend, as it needs
help on the kit's shared slider, every slider's look and the reviewed snapshots,
which CORE-12.8 left to the owner; the owner's answer, "Wish line
(Recommended)", 11 Dec 2026 — undo: give `SettingSlider` a help line and Width
the house's words, on the owner's word
**Assumption:** CORE-12.A51 — the live decisions stay at 46 of 45: this entry is
one decision and cannot shrink to remove an entry without losing one, and the
archive file is the owner's to run, so the next archive run takes the count to
budget (wish CORE-12.21) — undo: run `tools/archive.mjs` on the owner's word
**Assumption:** CORE-12.A52 — stage 4's Markdown is wrapped to 80 but its wish
lines stay one line each, since the wish list's format and the checker
(`WISH_LINE`, `tools/ledger.mjs`) read a wish as one line; its heading is
shortened to 80, its words kept in the Decision; eight added test lines stay
past 120, each one regex literal that cannot be split without changing it
(`LeadSection.test.ts`, `LineSection.test.ts`, `followColour.test.ts`,
`choiceControls.test.ts`) — undo: rewrap the wish lines once the checker reads a
wrapped wish
**Assumption:** CORE-12.A53 — the scene panel's first section, Background,
takes the sections' 2rem above it after the route panel's wrapper
(`.route-panel + .panel__section` in `src/editor/panels/panelLook.css`), as
Codex's round 2 named Background sat against Lead, the wrapper keeping them from
being siblings; mended, not wished, as one rule on the panels' own sheet with no
snapshot of pixels to change — undo: drop the rule
**Assumption:** CORE-12.A54 — a choice's refusal is shown and said: the kit's
SettingChoice (Dash, Appearance, Head and Timed by, and the scene panel's Scene
length) shows its words as Carbon's error text and says them once in the shell's
status region through the panel's announcer (`pickChoice`,
`src/editor/kit/choices.ts`), under A40's rule: the same words refused again
while shown are not said again, and focus stays on the select. Codex's round 3
found the silence fails WCAG 4.1.3, Status Messages (AA), which blocks. The
owner, on drive 7's card for round 2: "Speak it now, lane chat (Recommended)";
to drive 7 at 09:57 UTC 12 Dec 2026: "please check we are proceeding and fix if
not then proceed"; drive 7's reading, for the owner to correct, that round 3's
finding is the same kind and covered; and the owner's answer by question card in
an outside chat about 14:15 UTC, "This chat starts 287 now (Recommended)", which
confirmed that reading (sub-chat 287; journey `route-panel-choice-refusal-said`,
plants P14 and P15) — undo: drop the announcer's call in `pickChoice`, on the
owner's word
**Assumption:** CORE-12.A55 — stage 4's sweep of its controls finds every
refusal shown and said (the colours A48, the switch A40, the choices A54, the
number fields `controls.ts`'s `refused`) but the two sliders', Width and Trail
length, which discard a refusal, neither shown nor said: that is the shared
slider and stays wish CORE-12.9, on the owner's answer by question card about
14:15 UTC 12 Dec 2026, "Leave it as the wish (Recommended)" — undo: show and say
the slider's refusal in `SettingSlider`, on the owner's word
**Assumption:** CORE-12.A56 — two of Codex's round 3 limits are wished, not
mended: the slider's keys ignoring composition flags (`SettingSlider.tsx`, the
shared slider, which CORE-12.8 left to the owner) is wish CORE-12.22, and a
route edit pushing a project past Save's size limit (`routeSections.ts`, D304's
text-size basis) is wish CORE-12.23, as each reaches beyond stage 4's own files
— undo: mend either in its own item
**Assumption:** CORE-12.A57 — a kit control's refusal is said as essential, so the
announcement queue never lets it give way to routine messages (Codex round 4,
blocking, WCAG 4.1.3: an Undo showing, Width held, a colour refused, Width let
go, then Undo, Redo, Undo dropped the refusal as the oldest routine message and
the helper, remembering its words as shown, stayed silent on a retry). The
colour's, choice's and switch's helpers say through `sayRefusal` and a number
field through `fieldRefusal` (`choices.ts`), so words remembered as shown are
words delivered and A40's once-only rule holds only for those; the test
`refusalQueue.test.ts` walks Codex's sequence on the real store, helpers and
queue for all four kinds, and plant P16 (no `essential`) turns it alone red
with Codex's own log. On the owner's "Speak it now, lane chat (Recommended)",
read by drive 7 as covering this finding too and confirmed by the owner's card
about 20:50 UTC 12 Dec 2026, "This chat starts 288 now (Recommended)" — undo:
drop `essential` in `sayRefusal`
**Assumption:** CORE-12.A58 — Codex's round 4 limits are wished, not mended,
as each changes behaviour or an existing check: a route picked during a held
slider drag (CORE-12.24), Trail length's range words (CORE-12.25), Head colour
for picture heads (CORE-12.26) and the follow option's colour in text
(CORE-12.27, pinned by `headColour.test.ts`); the lists' and the transport's
own refusals, still routine, beyond stage 4's paths (CORE-12.28); three added lines over 120
characters are wrapped — undo: mend each in its own item
**Supersedes:** none
**Deferred:** CORE-12
