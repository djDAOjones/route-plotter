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

## 2026-12-29 — CORE-10 — Stage 5: the exported page in a real browser
**Decision:** The gate's browser run now opens the pages Export HTML makes, from
disk, as a viewer does, and holds their picture's size, keys, order, words,
pointer and refusals, because until now no test opened one; what that showed to
be wrong in the page is mended, and a first frame that cannot be drawn is told
to the viewer; a part of a frame that alone fails is not (CORE-10.A42).
**Rationale:** What was built. In `tests/a11y/project.mjs`, under "CORE-10
stage 5": helpers that make a page in the built editor, one of each kind for
each worker, save it in the run's own folder and open it by its `file:` address;
a listener, put on each page once and there from its first opening to the test's
end, that reads every request in one place: it lets through the page being
opened and `data:` and `blob:` addresses, and any other, a neighbouring file
too, fails the test at once, on every ending, naming the address; the state
`exported-page`, paused at 0:05 of 0:10, with a picture and two labels; ten
keyboard functions, `exported-page-*`; and five journeys, `exported-page-draws`
(the sizing INTAKE.15 asked for), `-order`, `-says`, `-pointer` and
`-cannot-start`. Two of the functions are of one key each,
`exported-page-timeline-to-its-end` and
`exported-page-timeline-back-by-its-arrow`, since End and then ArrowLeft end
where they began, and two dead keys passed. One of the editor's helpers grew:
`exportProject` takes a list of labels, one a stop.
What plays holds the page's clock (Playwright's `page.clock`), so how fast the
machine is changes nothing it reads: the journeys, the state's look after "play
with Space", and its function "Space plays and pauses". In that function alone,
six seconds pass after the second Space, so a page that ignores Pause fails.
Only the functions `plays-by-space` and `plays-by-enter-on-play` still run on
the real clock, since the shared runner presses their keys; they ask an
observer, put on the Play button by the state's setup before any key, whether it
has ever read "Pause", which a slow machine does not change. The first frame
must show the map's blue and the white edge before Play is pressed; the route's
line has a most, one and a half times its thickness, as well as a least; and the
picture's box is measured, 192 px high, in a window of 320 by 256 with text at
200%. `-order` reads the labels' words and their places down the screen. `-says`
reads where focus is after every message, the French page's heading, and that
every part of the page's own is English.
Mended in the page:
- `src/exported/player.ts` draws the first frame inside `start()`'s own `try`,
  before the controls are bound. It was drawn by the `ResizeObserver`, outside
  it, so a drawing that threw left a blank picture over working controls (wish
  CORE-10.5, narrowed to a later frame).
- `src/exported/controls.ts`: a key on the timeline that moves nothing no longer
  takes back words still true (CORE-10.8), and a page arrow takes back the
  earlier move's words when they wait to be written (CORE-10.9). Each had a test
  seen red first.
- `src/adapters/html/styles.ts`: what is kept from sight is clipped alone, at
  the page's width, where a box of 1 px cut its words; the summary's paragraphs
  keep their gap below; the picture's least height is in px, so that at 200%
  the words alone grow; and with scripting off no empty picture stands by the
  reason (both of CORE-10.10).
Held in Node besides: the controls show only once the keys and the end of the
playing are bound, and a scene of no length gives the timeline "0" (CORE-10.4),
each seen red with a fault planted.
The harness reads a screenshot by fetching it, as a `data:` address, inside the
page, which the page's own policy refuses (`connect-src 'none'`). The state's
setup answers that one kind of address, a PNG held in full, with the bytes it
holds, whoever in the page asks for it (`answerScreenshots`); the policy stays
as a viewer has it, and every other fetch still meets it (CORE-10.A40). The
plan's recommended way, two lines of `tests/a11y/helpers.ts`, was built first
and taken out: criterion 4 does not name that file and only the owner can widen
it. So no file outside the criterion changes.
The three choices the stage's plan left to the owner were settled for the
night, on his word of 25 December, quoted in the item's notes: the harness's
screenshots, A40; the ids of pictures, A41, since changed; and
Firefox, Safari and a real screen reader, named here as limits and offered in
"What to try", as recommended.
By measure, in Node on this Mac and not in the editor: `buildPage` with a 16 MB
picture takes 384 to 414 ms, seven runs, for a page of 22.4 million characters.
The first whole run was red in two tests of 722, both on one reading: at 320 px
the route's line is 0.5 px thick, as the owner chose to keep it on the page
(FINDING-272), and lies between two rows, each a quarter of the way to its
colour, where the test asked a hair more of one of them. The page was right. The
test now adds up the column and asks for three quarters of the line's own
thickness, which asks more of every larger size. Tried by hand in Chromium, its
canvas in software as the gate's is: over 762 widths from 300 to 3,000 px a true
line reads 0.80 to 1.20 of its thickness, and on an exported page a line of 2 px
where 3 is due is found at none of the 17 places.
Codex (gpt-6-astra, max) read e130d87 before the gate and said revise, on five
points, each true and mended: the announcements' journey failed correct code
when the keys came slowly; a request made after the page had opened was
collected and never read; `helpers.ts`, above; §16.4's look back, promised to
this stage by three entries, was not made; and lines past the house length. Its
sixth is mended too: the contrast read under a pointer took the arrow beside the
speeds for the words. Tried by hand in Chromium, on an exported page with
Playwright's own clock in it: with half a second between the presses the region
says one move, played to its end the timeline's value changes about a second
apart, a PNG is decoded and any other fetch refused.
The reviews after it. Codex's round 2 (gpt-6-astra, max) read 9fce0973 and said
revise: a request made after the last press was still never read, the pointer
journey pressed Play before it held the clock, the contrast reading did not
scale with the screenshot, the state's setup pressed with the mouse by touch,
and a space stood at a line's end. All five were mended on 29 December
(f84b5ea4). Round 3 (gpt-6.3-astra, max) read 0ea45b2d and said revise: its
earlier findings were all mended; one new one would stop a landing, in its words
"Four playback checks still depend on automation speed", and "The check can
therefore falsely certify that Pause works"; four were to mend and two small.
All seven were mended the same day, the first in part (a6365c92) and wholly in
add29324. Round 4 (gpt-6.3-astra, max) read a6365c92 and this record, staged,
and said revise: both keyboard functions that play could still fail a right page
asked seven seconds or more after the key, since the region is cleared two
seconds after it speaks; seven were to mend, five in the checks and two in the
record, and five small. All of the checks' mends but one are in add29324; that
one, A40's, is said as it is instead. Round 5 (gpt-6.3-astra,
max) read add29324 and this record, staged, and found nothing that would stop a
landing: five to mend, all in the browser checks and none a fault of the page,
are wish CORE-10.18; three are small. After it only this entry, the item's note,
the wishes and the message changed.
The pictures' names (0ea45b2d). An exported page now calls its pictures
`picture-1` and so on, in its list and wherever the scene names one, passing
over a number that a route, a line or a point has; the project itself is not
changed. Neutral names are the owner's word, by his card of 25 December. Its own
question said "pictures in shared pages get neutral names, so file details don't
leak"; the orchestrator read it on 29 December in the chat where it was put
(25 December, 19:18 UTC), for the answers file gives only the option he chose.
Their timing, in this stage, is the orchestrator's. NOT renamed: routes, lines
and points. The app makes its own ids for them, but a project file made
elsewhere keeps the names it came with, and an exported page carries them (wish
CORE-10.17). A page once shared cannot be taken back.
By touch. The journey `exported-page-pointer`, run by hand on add29324 in
Chromium's touch emulation, not on a device, passes: 2.5.2 and 2.5.7 both pass,
and by mouse too. Before the setup's mend it had never truly run by touch: both
rows were not run. Its first true run failed 2.5.2, a fault of the test and not
of the page: a finger's slide off Play scrolls the page, and the test then
pressed where Play had stood; it now finds Play again first (8b273fb8). No
script of the project runs the touch project for this journey: Playwright's own
command line did, and the gate runs the mouse alone.
Faults planted: thirty-five trials, all as wanted, each run by the orchestrator
in a clean copy. In the browser, on 8b273fb8, eight, the clean tests passing
first:
- a made-up outside request after the last press, and the page itself asking for
  an outside picture when paused: each fails the test with "the exported page
  asked for https://planted.invalid/a.png" (the row had already been recorded as
  a pass; the test's own failure is what stops the run);
- six seconds let pass while the scene plays: still green, the clock being held;
- Play answering the press and not the release: red, "Play acted before the
  release";
- the hover reading at density 2: still green; the same with the speeds faint
  under the pointer: red, "fails (speed 1.01:1)";
- by touch, the mouse put back in the state's setup: both rows not run, "pressed
  with the mouse 2 time(s)";
- by touch, the old place pressed again after the slide: red, "a whole press on
  Play did not play".
In the unit tests, on 0ea45b2d, seven, all red with their words: the project's
own list embedded; the head's, the markers' and a stop's picture each left as it
was; two references swapped; no number passed over; the project's own scene
renamed in place.
In the browser, on a6365c92, eleven. Seven red in their words:
- the second Space ignored: "6000 ms after Space it reads "Play" at 0:10, not
  "Play" at 0:06";
- Space doing nothing; the timeline's End doing nothing; its ArrowLeft doing
  nothing;
- the first frame not drawn: "the map is 0, 0, 0, 0";
- the least height put back to 12rem: "384 px high, not 192";
- a neighbouring file asked for.
Four green, each with six seconds let pass at one of the four checks round 3
named.
In the browser, on add29324, nine. Seven red: Space doing nothing; Enter on Play
doing nothing; the labels drawn from the bottom up; Skip to start letting go of
its focus; the French heading with no words; Skip to start marked as French; and
the editor's least thickness of line on the exported page. Two green: eight
seconds let pass before each of the two functions that play is asked. On
add29324 all 29 of the stage's browser tests pass clean.
Not mended: the page draws its first picture twice, when the size watcher first
speaks (`keepFitted`, `src/exported/player.ts`), which changes nothing a viewer
sees.
Not proved. Firefox, Safari and a real screen reader are untested, by the
owner's card of 29 December: "Land it, named untested (Recommended)", the card
saying "Cost: a fault in those browsers, or for screen reader users, could reach
people before anyone finds it. Do not promise those three work until they are
tried." The keys inside the open list of speeds: headless Chromium passes it
none. How long the editor itself stands still for a 16 MB picture. That a
browser test here fails for its fault, where neither a trial nor a reading above
names it. A picture drawn late, because its box had no area when the page
opened, and any later frame that throws, are told only to the console. Editor,
video and page agreeing is stage 6's.
The abstraction plan's §16.4, the look back which stage 2, stage 3 and the mend
of stage 3 left to this stage, each against §16.2's eight warning signs, now
that the gate opens a page with them:
- `bindControls`, with `createVoice` inside it (`src/exported/controls.ts`):
  kept. Two faults were mended within it here and its contract did not change;
  its four parts are handed in once and passed no further; its test needs
  stand-in elements and a clock, not the app.
- `summaryOf` and the words (`src/exported/words.ts`), and `writeSummary`
  (`src/exported/summary.ts`): kept. Neither has a flag, nor a special case at
  a caller. `writeSummary` does more than forward: it marks the author's words
  with their language, which `exported-page-says` now reads in a real page.
- `whenComplete` (`src/exported/frame.ts`): kept. One consumer, and it is a
  real one: "Animation complete" is said by it in the browser run.
- `buildPage` (`src/adapters/html/page.ts`): kept. The consumer it was built
  for came, Export HTML, and needed no case of its own.
- `STYLES` (`src/adapters/html/styles.ts`): kept. Its one "no", that nothing
  tested its effect, is answered: the state and the journeys do.
- `numbersFrom` and `anyPage` (`src/exported/standins.ts`), `tagsOf` and
  `partOf` (`src/adapters/html/standins.ts`), for tests alone: kept, unchanged.
No sign of §16.2 has appeared in any of them, so none is revised or put back
inline. Nothing new is asked §16.1: this stage adds no module and no export.
Standards applied, each digest in `project/digests/` by its rule:
- WCAG 2.2, by its digest: 1.4.6, 1.4.8, 2.1.3, 2.4.12, 2.4.13, 2.5.5 and 3.2.5.
  From WCAG 2.2 itself: 1.3.2, 1.4.4, 1.4.10, 2.2.2, 2.4.3, 2.5.2, 2.5.7, 3.1.2
  and 4.1.3, for the exported page alone. No exception is taken.
- Carbon: "Spacing", as literals, since the page holds no Carbon.
- Nielsen: 1, the state is shown and said; 4, the editor's words; 9, a page that
  cannot start says why. A departure from 1 and 9, in three cases: CORE-10.A37.
  Another from both: CORE-10.A42.
- The app opinion: Line 3, the player holds no editor part, React or Carbon.
- House conventions: Code style (120 characters in code, 80 in Markdown),
  Minimal change, Documentation and Testing (what is unproved is named).
  Exception to the 80: the wish lines this stage writes or narrows, CORE-10.5,
  CORE-10.10, CORE-10.17 and CORE-10.18, because that file's form is one line a
  wish.
- JSDoc: rules 1 and 2.
- Architecture: no new module, export or edge.
The owner's review of A36 to A41 was his card of 25 December, by 19:18: "Accept
them all (Recommended)"; the entry "The owner reviews the night's assumptions
himself" gives it, and "The orchestrator settles A36 to A41, three choices" what
he accepted. CORE-10.A42 came after his card, from Codex's round 5, and waits
for his review.

**Assumption:** CORE-10.A36 — the gate opens the pages from disk, as a viewer
does — undo: serve them.
**Assumption:** CORE-10.A37 — only a first frame that cannot be drawn shows the
failure part. Three cases are told to the console alone: a later frame that
fails; a first frame drawn late, because its box had no area at the start; and
"Playing animation", which may then be false. This departs from Nielsen 1
(status visible) and 9 (errors say what next). Stage 6's duty: words when a page
stops, or wish CORE-10.5 says why not — undo: hold stage 5 until the words are
built.
**Assumption:** CORE-10.A38 — the exported page is one state of the browser run,
and the rest is journeys — undo: declare more states.
**Assumption:** CORE-10.A39 — the coverage feature `page-set` stays absent,
since an exported page is one page with no link — undo: mark it present, with
its rows.
**Assumption:** CORE-10.A40 — the exported page's state answers one kind of
address inside the page, a PNG held in full as a `data:` address, whoever in the
page asks for it, and nothing else (`answerScreenshots`,
`tests/a11y/project.mjs`) — undo: decode the harness's screenshot as an image in
`tests/a11y/helpers.ts`, two lines, once the owner widens criterion 4 by that
name.
**Assumption:** CORE-10.A41 — an exported page names its pictures by number,
done in this stage; the ids of routes, lines and points stay as the project has
them — undo: put the pictures' own ids back, and tell the author in the sentence
on sharing.
**Assumption:** CORE-10.A42 — where one part of an exported page's picture alone
cannot be drawn, in any frame, the first included, the rest is drawn and playing
goes on (`compose`, `src/player/compose.ts`); the console alone is told, once
(`src/exported/frame.test.ts`), and the viewer is not. This departs from Nielsen
1 (status visible) and 9 (errors say what next). Stage 6's duty: words for the
viewer, or wish CORE-10.5 says why not — undo: show the failure part when any
part of the picture cannot be drawn.
**Supersedes:** none
**Reviewed:** CORE-10.A36, CORE-10.A37, CORE-10.A38, CORE-10.A39, CORE-10.A40,
CORE-10.A41
**Deferred:** CORE-10

## 2026-12-29 — PLAN-10 — The owner's reviews of 28 December
**Decision:** The owner has reviewed and accepted PLAN-10.A6, FEAT-10.A12 and
CORE-24.A1, and seven choices without a number that said "owner review pending";
his answers take the place of those words, because he gave them by card.
**Rationale:** His cards of 28 Dec 2026, each option word for word as another
chat wrote it down from them (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 20); the session
writing this did not see the cards.
- PLAN-10.A6, PROG-04 opened without his word, by 12:30: "Accept it
  (Recommended)", the card saying "The orchestrator's choice, recorded as
  reviewed by you. No cost." (not chosen: "Reject the choice"). It ends the wait
  told in "PROG-04's opening still waits for the owner's review".
- FEAT-10.A12, stage 1b's builders on Opus 5.6, by 10:59: "Accept, update the
  policy (Recommended)", the card saying "The last questions chat's
  recommendation. The orchestrator prepares a pull request that changes 5.5 to
  5.6 in the policy; you merge it and I give you the steps. Cost: one merge by
  you, and the policy becomes this project's own, signed by you, instead of the
  shared one. Codex advised leaving the policy alone unless you ask for this."
  (not chosen: "Accept, leave the policy"; "Only use 5.5"). Asked by 12:30 of
  the policy's second row that names Opus 5.5: "Yes, both rows (Recommended)",
  the card saying "My recommendation: the policy then matches what actually
  runs, in one pull request. Cost: none beyond the merge you already agreed to."
  (not chosen: "Routine build only"). This entry does not change
  `project/model-policy.md`: that is the pull request he merges himself.
- CORE-24.A1, no note yet where the limit softens a sequence, by 11:25: "Accept
  for now (Recommended)", the card saying "The orchestrator's choice. The note
  is added when the panels arrive. Cost: until then an author gets no
  explanation of why a quick sequence looks softer." (not chosen: "Hold the last
  stage").
- The seven, on one card, by 12:30: "Accept all seven (Recommended)", the card
  saying "My recommendation; the orchestrator asked only that they be set out
  for you. Each is either already done, follows from something you chose, or is
  easy to undo. They are recorded as reviewed by you, so they never count
  towards the limit of five. No cost." (not chosen: "Step through them"; "All
  but the queue order"). So they get no number here.
The seven as the card put them, each with the entry it belongs to:
- "The flashing limit was opened as its own item, CORE-24, first in the queue.":
  "One shared limit on flashing joins Phase 8 as CORE-24", of 28 Dec.
- "The Vite upgrade sits after CORE-11 stages 2 and 3 and before CORE-22.": "The
  Vite upgrade joins Phase 8 as STACK-10", of 25 Dec, for its place in the
  queue; the upgrade itself was already his word.
- "Usage habits: a reading before every start and every two hours, a notice to
  you at 50% and 70%, and at 85% the working writer is asked to hand over.":
  "The owner says carry on; building stops at 85%", of 25 Dec. The card does not
  name that entry's hourly reading above 75%, its stopping of the background
  runner or its longer reach for a hand-written brief, so this answer is not
  read as covering them. The answers file gives its rule on Fable as already
  his.
- "A publish by hand goes out only in the gap between two landings.": "A
  publication waits for the gap between two stages", PUB-01, of 25 Dec.
- "On 25 Dec the record was joined by hand once and proved by script (you
  accepted the same method for FEAT-03 on 27 Dec).": "One join of the record may
  be made by hand, and proved", of 25 Dec.
- "Nineteen open items' check lines now name the Codex model you merged in pull
  request 316.": "Open items' check lines name the new second model", MODEL-01,
  of 28 Dec. It is the review that wish MODEL-01.2 asks for.
- "CORE-11: two edits to the interface standards that follow your 24 Dec
  answers, and one test file named in a criterion; these are made with stage
  3.": "The orchestrator accepts A9, settles three changes", CORE-11, of 25 Dec,
  for the three changes alone. Wishes CORE-11.3 and CORE-11.5 track them.
Other entries still say those words though his earlier answers cover them. By
Codex's table (`CODEX-DECISION-decisions-b26-r1.md` in the lane folder), each
after the entry that holds his answer:
- "The owner reviews the night's assumptions himself": "The orchestrator accepts
  A11 and A12" (FEAT-04), "The orchestrator accepts A8" (FEAT-08) and "The
  orchestrator accepts A30 to A36" (CORE-07).
- "The owner accepts FEAT-06.A9 and FEAT-10.A10": "An effect past 24 hours plays
  whole" and "The camera is told how large the picture is placed".
- "The fast ripple is fixed first; FEAT-08 stage 2 waits": "The flash bound is
  held at normal speed only" and "The flash bound is owed before any route to a
  viewer". Its own added rule on waiting is answered in "Stage 2 waits for the
  fast ripple and the shared limit".
- "The owner brings a reveal under the shared limit": "A reveal comes under the
  limit of three flashes".
- "The owner keeps the hour rule and accepts two others": "How pull request 315
  reached main; lines paid" and "A changed ground sends a grade A decision to
  Codex".
- "Record slices may run on a hand-written brief": "A fifth record slice on a
  hand-written brief".
- "The owner accepts three rulings on how work is run": "Its record joined by
  hand, for a second cause", "A fourth record slice on a hand-written brief" and
  "The landing tool's mend joins Phase 8 as LAND-01".
The answers file counts MODEL-01's opening as covered too, by his merge of pull
request 316; Codex's table does not, for its place in the phase, so it is not
listed here.
Not here: his answers on CORE-24 (the fourth cue, "later", CORE-24.A3) go with
CORE-24's stage 1; those on CORE-11's criteria 2 and 3 with its stage 3; those
on the shortened paths are in their own entries.
Standards: record-only; house conventions, 80 characters.
**Reviewed:** PLAN-10.A6, FEAT-10.A12, CORE-24.A1
**Supersedes:** none
**Deferred:** none

## 2026-12-29 — PLAN-10 — The owner accepts ten working habits
**Decision:** The owner has reviewed and accepted ten working habits of the
orchestrator's, nine told here and the tenth in the next entry, because he gave
his answer by card; and joining the record by hand is no longer allowed: a
refusal by `node tools/lanes.mjs union` is parked for him.
**Rationale:** His card of 29 Dec 2026, by 16:15, word for word as another chat
wrote it down from the card (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 23); the session
writing this did not see the cards. "Accept all ten (Recommended)", the card
saying "My recommendation; the orchestrator has made none yet. Each is done,
protects your privacy or avoids wasted work, and can be undone later. It also
matters now: at five unreviewed choices the project may start no new item. Cost:
none that I can see." (not chosen: "Step through them").
That round settled twelve choices that had said "owner review pending" and had
never been put to him. Eleven are in this entry and the next. The twelfth, what
CORE-10's stage 5 left untried, is in that stage's own entry, "Stage 5: the
exported page in a real browser". None gets a number: a choice he has accepted
waits for nobody.
The cards were put by the questions chat, on Opus 5.6 at his typed "continue on
opus" there, without Codex's blind draft and though the signed model policy's
first row gives owner questions to Fable. He was told so at the end of the
round.
The nine, as the card put them, each with its entry and an undo from today:
- "The item renaming the Codex model went next in the queue (done; you merged
  it).": "The second model's name joins Phase 8 as MODEL-01", of 27 Dec. Undo:
  none is left for its place in the queue, since the item has shipped; the line
  it changed stays, unless he merges another change to the rules file.
- "Usage is read hourly once above 75% (it is now 76%).": "The owner says carry
  on; building stops at 85%", of 25 Dec. Undo: his word; the reading every two
  hours alone.
- "At 85% its background runner stops too.": the same entry. Undo: he names
  another ceiling, or lets the runner go on past this one.
- "A second writer may prepare while the first one's work lands, in files nobody
  else is using.": "Two writers were started without the overlap check", of
  26 Dec. Undo: start each writer only after the last has landed, by that entry
  about 30 minutes slower an item.
- "Only the orchestrator hands out the "locks", the markers that stop two test
  runs or landings colliding.": "How the orchestrator works on that word", of
  25 Dec, its point "Locks". Undo: his word, naming who else may take or hand on
  a lock.
- "A lock is freed by rewriting its note, never by deleting it.": the same
  point. Undo: go back to removing the lock's folder, which would need his
  permission.
- "Full tests are never run early, before the landing ahead is in: the result
  would not count.": the same entry, its point "Gates". Undo: run the gate
  early, and again after the landing ahead of it.
- "Every landing is first searched for your Mac's folder paths.": "A home-folder
  path reached the public record", of 28 Dec. Undo: his word; the search stops
  for later landings.
- "~/ is written for your home folder everywhere.": the same entry, whose rule
  names every tracked file, commit message and pull request. Undo: his word, for
  what is written later; the paths already shortened stay so.
NOT among those twelve: joining the record by hand. "One join of the record may
be made by hand, and proved", of 25 Dec, let a writer take main's files whole
and add its own item's entries where the tool refused, the orchestrator proving
the result by script before landing. The owner accepted the one join of 25 Dec
by his card of 28 Dec (the entry above), and the same method for FEAT-03 on
27 Dec.
- The same exception was used twice more, for FEAT-09 and FEAT-02, as the notes
  of their stage 1 in `project/decisions-2026-12.md` say. Both were proved by
  script, as the entry asks: for each the lane's file gives every entry of main
  there, none missing, changed or doubled, and three new, with 45 live. Both
  trees reached `main` unchanged (d8de58ca and 1b1e30a9).
- What ends here is the standing permission to make such joins. The joins
  already made and proved stand. So does that entry's rule that a join is proved
  before it lands: one whose proof fails stops there.
- From this entry on, any refusal by the tool is parked for the owner. This is
  the orchestrator's choice, not his card's; it narrows what the orchestrator
  may do. Undo: his word gives the permission back, with its proof.
What needed no card: the owner's typed first line to this orchestrator, at 12:43
on 27 Dec, as the lane's OWNER-WORDS-2026-12-27-this-chat-2.md has it, begins
"Take over from the other orchestrator and carry on, following
ORCHESTRATOR-PROMPT-v2.md in route-plotter-lane." What lines 25 to 31 of that
prompt settle was his instruction already; this slice's entry on how the work is
run gives those.
The count, by the drive's own rule (`inspect` in `tools/ledger.mjs`, its
`unreviewed`): on main at b8996272, four of 373 assumptions wait for his review,
PLAN-10.A6, FEAT-10.A12 and CORE-24.A1, which the entry above clears, and
CORE-10.A42, which "The owner's two answers on the exported page's gaps" clears;
with this slice's entries so far, none of 373. At five the project's drive
starts nothing new, the item in hand excepted (`tools/drive.mjs`), and his
answers keep it clear of that.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-25 — PLAN-10 — One join of the record may be made by
hand, and proved
**Deferred:** none

## 2026-12-29 — PUB-01 — The owner accepts two rules of publishing by hand
**Decision:** The owner has reviewed and accepted that a publication made by
hand joins the "What to try" of every stage landed since the last, and that a
publication is never taken back to a build that cannot open a save format
already released, because he gave both answers by card.
**Rationale:** His cards of 29 Dec 2026, by 16:15, word for word as another chat
wrote them down (the same file and section as the entry above); the session
writing this did not see them. Both rules are in "Publishing by itself is paused
while stages queue", of 25 Dec, which said "owner review pending". Neither gets
a number, for the reason the entry above gives.
The joined notes, the tenth habit of the card "Accept all ten (Recommended)",
quoted whole in the entry above: "A publish by hand carries the "What to try"
notes of every stage since the last."
- Why by hand: the workflow's own run takes the first "What to try" it finds,
  newest first, among at most five commits since the last publication
  (`tryFromLandings` in `scripts/publish.mjs`), so the notes of the stages
  before that one are not shown.
- Its limit: the joined notes are themselves held to ten points of at most 600
  characters each (`TRY_MOST`, `TRY_LONGEST` and `whatToTry`, the same file). A
  longer point is left out whole, and so is any after the tenth; whoever joins
  them keeps them within that.
- Undo: his word; later publications by hand then carry the note the workflow
  finds. What is already published stays.
Going back to an older published version: "Never go back that far
(Recommended)", the card saying "The orchestrator's choice, and my
recommendation. Nobody loses access to saved work. Cost: when the save format
has changed, a faulty preview stays live until a repair lands, usually an hour
or more. Going back to a version that opens every saved file is still allowed."
(not chosen: "Ask me each time"). "Usually an hour or more" is the questions
chat's estimate, from the time a landing takes, and not a measurement.
- What it means: a fault in such a build is mended forward, by a new landing and
  a new publication. A publication may still be taken back to a build that opens
  every saved file.
- Undo: his word, and authors must still be able to reopen what they have saved.
  So the older build is first given the reading of every save format released
  by then, in a landing of its own, and only that build is published. The
  formats already released stay readable whatever he says of this rule.
NOT among these cards:
- the pause while two or more stages wait to land, and publishing by hand when
  the queue falls to one, at least every eight hours and before the owner is
  expected. His instruction of 27 Dec, quoted in the entry above, directs them:
  step 7 of the prompt it names says "Publishing stays paused while two or more
  stages wait to land, and you publish by hand as the strategy says", and the
  strategy's line "Publishing is paused while two or more stages wait to land"
  gives the rest (`STRATEGY-2026-12-25-v2.md` in the lane folder);
- the gap between two landings, in which alone a publication by hand goes out.
  He accepted it by his card of 28 Dec ("The owner's reviews of 28 December").
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-29 — CORE-10 — The owner's two answers on the exported page's gaps
**Decision:** The owner has reviewed and accepted that the names of routes,
lines and points in an exported page stay a wish, CORE-10.17, and that until
stage 6 a page may leave out a part of the picture without telling the viewer,
CORE-10.A42, because he gave both answers by card.
**Rationale:** His cards of 29 Dec 2026, word for word as another chat wrote
them down (the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section
24); the session writing this did not see them. In the order he gave them:
- CORE-10.17, by 20:42: "Leave it as a wish (Recommended)", the card saying "The
  orchestrator's choice, and mine; Codex agrees with the scope. The record
  states the limit. Cost: until it is built, anyone sharing a page from a
  project file made elsewhere could give away names in it." (not chosen: "Build
  it as its own stage"). Nothing is numbered, and the wish stays open. Until it
  is built, a page made from a project file made elsewhere can give away names
  in it, and a shared page cannot be called back, as the card told him. Undo:
  his word makes the wish a stage; pages already shared keep their names.
- CORE-10.A42, by 20:44: "Accept until stage 6 (Recommended)", the card saying
  "The orchestrator's recommendation, and mine: it should be rare, and a page
  that mostly works is better than none. Nothing changes in the landing under
  way. Cost: until stage 6, a viewer could miss something, such as a label,
  without knowing." (not chosen: "Show the failure message"). "It should be
  rare" is the questions chat's judgement, not a measurement. He accepts it on
  the terms of the three cases of CORE-10.A37: stage 6 adds words for the viewer
  or records why not. Undo: his word; a later landing then shows the failure
  part when any part of the picture cannot be drawn. Until one lands, the page
  stays as stage 5 left it.
Told elsewhere, and not again here:
- his card on what stage 5 left untried, "Land it, named untested
  (Recommended)", and his review of CORE-10.A41: in "Stage 5: the exported page
  in a real browser";
- his answer on wish CORE-10.16: in that landing's commit message (b8996272);
- his other answers of that evening, on CORE-07's keyboard test and on CORE-08's
  two findings: they go with those items' own records.
Standards: record-only; house conventions, 80 characters.
**Reviewed:** CORE-10.A42
**Supersedes:** none
**Deferred:** CORE-10

## 2026-12-29 — PLAN-10 — Codex's twenty-five points on the twelfth record slice
**Decision:** Each of the twenty-five points Codex named when the twelfth record
slice landed (a477132), and twelve of its thirteen points on the old overview's
landing (4517c73), is mended in the record, tracked by a wish, already recorded,
recorded as a limit or left for a named later piece of work, because the landing
tool asks that each be written into the record.
**Rationale:** From `LIMITS-slice-13.txt` in the lane folder, numbered in its
order; line numbers in the record are those of a477132. "The stage 1b account"
below is the entry "Codex's eighteen points on the ripple's stage 1b".
- 1, a limit: an archived entry's "the entry above", on the owner's battery
  ruling, means "The owner accepts three rulings on how work is run"
  (section 13 of his answers). The archive is not edited; the class is
  PLAN-10.13's.
- 2, a limit: the stage 1b account says "the entry below" three times, in its
  points 1, 2 and 11. Each means "The three-flash bound, with its limits said".
  PLAN-10.13 again.
- 3, mended here: the entry "PROG-04's ticks rest on its commit on main" takes
  the place of the one whose Decision said the pull request had merged.
- 4, put right here: the stage 1b account says the eleventh slice's first commit
  was made on instructions Codex had not read, and not which. aae84ef9 was the
  checked Part A. 0917dfed was made on a commit-only instruction that Codex had
  not read and that allowed the message to be amended. f112610b had a correction
  brief, which Codex read first. The checked brief was also continued for its
  second writer (`BRIEF-plan-10-record-11-B.md`, lines 76 to 84, in the lane
  folder); Codex could not establish that the continuation was read before use.
- 5, a limit, the standing one of evidence kept outside the checkout: reports,
  context readings, reads of briefs, CI results and looks at the published site
  cannot all be checked from it.
- 6, put right here: "The way back after PROG-04 shipped" says in its Rationale
  that MODEL-01.1 "stays retired". It was promoted to PROG-04, not retired.
- 7, already recorded, as CORE-12.1, which carries a measured figure: the gate's
  log for FEAT-10's stage 1b gives 1,259 seconds for v4 against 600, so 659
  over. The stage 1b account's point 18 had left that open.
- 8 and 9, mended here: the entry "The three-flash bound, and what it does not
  show" says where every speed was wrongly claimed, and what is claimed of WCAG
  2.3.2. Beside them, FEAT-10.13 now covers the public progress page.
- 10, tracked: FEAT-10.10 now holds the sweep's lost coverage.
- 11, put right here: the stage 1b account's "nothing protects the whole-number
  sizes" was wrong. They are enforced at run time; a regression test is what is
  missing, and FEAT-10.15 now says so.
- 12, mended: a new dated note in `project/items/FEAT-10.md`, on the marker's
  own scaling in version 3.
- 13, mended: the same note, and FEAT-10.6, on version 3's exception for video.
- 14, left for FEAT-10 before its stage 3 and for FEAT-08's stage 2, as already
  recorded; neither place is changed.
- 15, mended in `project/items/CORE-24.md`, a clarification of fact: the
  recorded four and seven are completed uncoverings at the place the lead starts
  from; the other has three and six, and the two together seven and thirteen.
- 16, left for CORE-24's stage 1, to reconcile with its new clauses at its
  close: the true frame comes back only when the protection has ended and the
  allowance admits it. A seek keeps the speed, and the paused or playing state
  (`src/player/transport/transport.ts`, 218 to 221).
- 17, left for the same close: the first-frame example holds for the appearance
  "at arrival". "Always" and "until arrival" still give full opacity from the
  timing there, and "never" gives none, whatever the start
  (`src/features/highlighted-areas/model/timing.ts`, 55 to 67).
- 18, mended: PROG-04.2, PROG-04.3, PROG-04.6 and PROG-04.7 say what was run,
  the 28 progress tests that only read.
- 19, mended: PROG-04.7 says that its equality covers open items of the record
  only, and that the planted example checks neither total.
- 20, mended: PROG-04.8 covers the five `NAMES_THE_COMMAND` openings, not the
  six `REAL` near misses.
- 21, mended: FEAT-10.11 counts three comment blocks.
- 22, mended: FEAT-10.12 gives the gap that escapes, strictly between 300 and
  305 ms, and no longer says that every short gap does.
- 23, mended: FEAT-10.14 says what other sizes are checked for.
- 24, mended: FEAT-10.12, FEAT-10.14 and FEAT-10.15 claim the feature's own
  tests, with the four recordings for the first two.
- 25, lines past 80 characters: PLAN-10.4, in step with the files again.
Beside the twenty-five, its last line is evidence and no limit: the record-only
gate and the commit check passed, and so did the 28 progress tests that only
read. The four that need a temporary directory could not run read-only. That is
not a writer's full run, and is not to be read as one.

Codex's points on the landing of the entry "The old crowd overview's fifteen
links shortened", from `LIMITS-plan-10-overview-landing.txt` in the lane folder,
in its order. "That entry" below is the overview's.
- O1, a limit, by the owner's word: an optional Markdown checker reads the
  fifteen links as broken, since it takes `~` for a folder's name.
- O2, a limit: the file's first line, and `pm_skills/project/file-map.md`, line
  187, still say "verbatim". That entry holds the exception; neither file is
  touched.
- O3, put right here: the old targets name folders of the owner's computer. That
  they opened there is not shown.
- O4, put right here: that entry says too much of `tools/migrate.mjs`. The
  ordinary gate does not read the overview's old fingerprint; but the tool also
  checks other preserved files (465 to 469, 614 to 641), and a rollback
  reconciles the snapshot's.
- O5, tracked by PLAN-10.13: "the entry before this one" in that entry means
  "Twelve real paths in the record shortened".
- O6, a limit, by the owner's word: the old paths stay in public history, and
  two in the migration snapshot.
- O7, put right here: 037d093d has three `Checked:` lines, not two; the third is
  its landing review's.
- O8, a limit, as point 5: the cards, the review before it and the read of its
  brief are outside the checkout.
- O9, tracked: PLAN-10.4 holds both long lines, the archive index's and its own.
- O10, tracked: CORE-12.1 is the gate's time, 1,274 seconds against 600 there.
- O11, a limit: that commit's `Verify:` lines give the gate's result and not the
  counts of tests that `project/digests/house-conventions.md`, 123 to 125, asks
  for. A landed message cannot be changed; this slice's own line is to give
  them.
- O12, already recorded: the builder's model, Opus 5.6, is assumption
  FEAT-10.A12, which the owner accepted on 28 December.
This slice's brief was hand-written. Codex read it before any writer started
(batches 30, 32, 34 and 35), its corrections put into the brief.
Undo: none needed; corrections of fact.
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the preview's
recorded exception to 2.3.3 stands); record-only; house conventions, Markdown:
80 characters, a wish one line.
**Supersedes:** none
**Deferred:** FEAT-10, FEAT-08, CORE-24

## 2026-12-29 — PLAN-10 — PROG-04's ticks rest on its commit on main
**Decision:** Each of the sixteen points Codex named when PROG-04 landed
(af3d515) stays tracked by a wish, brought into step or recorded as a limit, and
PROG-04's last two criteria stay ticked, because the tree that was checked
reached `main` as that commit and their evidence is in hand.
**Rationale:** The superseded Decision, restated with one fact put right: it
said the pull request had merged. The checked commit, dfcba169, reached `main`
by squash as af3d5151, with the same tree (52bc3643), and pull request 322 was
closed unmerged, as the landing tool does. Both ticks are kept. The sixteen,
from `LAND-prog-04.log` in the lane folder, "Named limits", in its order; 1 to 7
are gaps in `scripts/publish-progress.test.mjs`:
- 1, Done items are left out of the search for leaks: PROG-04.2.
- 2, the publishing step's own path is not searched: PROG-04.3.
- 3, a semicolon after "0 failures" makes a false alarm: PROG-04.4.
- 4, brackets within brackets hide a review line: PROG-04.5. "Whatever its
  brackets hold", in PROG-04's entry, is true of one level only.
- 5, no near miss holds a model's name alone: PROG-04.6.
- 6, a hidden line dropped from the count goes unseen: PROG-04.7.
- 7, one opening sentence used by two items fails the test: PROG-04.8.
- 8, the plant's revision: 22 leaks on the base, b2e3a68, and 21 on the landed
  tree, af3d515, because PROG-04 itself had closed.
- 9, the landing message's "What to try" sent the owner to "Phase 8", where the
  page says "4. Features"; and 10, it held a paragraph on the checker's
  warnings, which the publisher took as a second instruction. A landed message
  cannot be changed. The orchestrator's log told the owner, and the correction
  went out in 4.0.0-preview.77. For later messages: PUB-01.9.
- 11, the builder's model, Opus 5.6: recorded as assumption FEAT-10.A12.
- 12, two check statuses in one message: LAND-01.5.
- 13, the test file's long lines and double quotes: PROG-04.9.
- 14, Markdown lines past 80 characters: PLAN-10.4.
- 15, PROG-04.1 put above older lines: it was retired then, as paid by the two
  ticks, so it needed no move.
- 16, a limit of Codex's own review: it ran 28 progress tests and both record
  checks. Four tests that need a temporary directory could not run read-only,
  and it did not run the full gate again.
The evidence for the ticks is in a dated note in `project/items/PROG-04.md`.
Undo: untick the two criteria and file what PROG-04.1 held under a new ID.
Standards: record-only; house conventions, Markdown: 80 characters.
**Supersedes:** 2026-12-28 — PLAN-10 — Codex's sixteen points on PROG-04
**Deferred:** none

## 2026-12-29 — FEAT-10 — The three-flash bound, and what it does not show
**Decision:** Every ripple has three nominally equal rings in a total time that
does not change, so one ripple played once straight through with the view fixed,
in either direction, shows a ring at most three times; stage 1b's tick stays on
that evidence, which does not show how often the rendered picture flashes.
**Rationale:** The superseded entry restated, two things put right; the owner's
answer, "Three rings (Recommended)", and the cadence stand as they were.
- Put right, the speeds: the superseded entry says that the landed one, "Stage
  1b built: a ripple's three rings, same time", twice owns that not every speed
  was tested. The landed one describes the sweep correctly in one place, as
  sampled speeds. In two others, on the flash test and in FEAT-10.4's line, it
  wrongly claims every speed.
- Put right, the claim: the flash test counts the times a shape is there or not.
  A ripple comes into view three times in its whole life, so no speed can show
  more; that bounds how often a shape appears. It does not establish rendered
  flashes.
The evidence, unchanged: the sweep takes 162 sampled speeds at each of the 3,501
whole sizes from 500% to 4000%, both ways, and its worst is three, where the old
four-ring shape gives four. The two recorded fast cases, 500% at 2× and 1000% at
4×, went from four to three. The ripple's total time and its wait are what they
were.
The limits, unchanged: the view is fixed. A moving view, replaying, seeking and
effects that overlap are CORE-24's. The rings are equal in nominal time and not
contiguous to the eye: nothing is drawn at an opacity of a hundredth or less,
which leaves about 39 ms of scene time between visible rings at 1000%.
What the tests can still miss is FEAT-10.7 to FEAT-10.15.
Undo: on the owner's word, four rings again, the shortest ripples lasting
longer.
Standards: WCAG 2.2, 2.3.2 — the test counts non-null shapes. Rendered flashing
remains unverified. No claim for one ripple or the item. The recorded 2.3.3
preview exception stands. House conventions, Markdown 80 characters.
**Supersedes:** 2026-12-28 — FEAT-10 — The three-flash bound, with its limits
said
**Deferred:** FEAT-10, CORE-24

## 2026-12-29 — PLAN-10 — The old crowd overview's fifteen links shortened
**Decision:** The fifteen links in `specs/dot-crowd-navigator/app-overview.md`
that gave a real path on the owner's computer now begin at `~/`, because the
repository is public; nothing else in the file changes.
**Rationale:** Wish PLAN-10.9, its last part. The owner ruled on 28 Dec 2026, by
card, in another chat; his words are as the orchestrator's brief gives them, and
the session writing this did not see the cards.
- The label chosen, then its text: "Shorten it (Recommended)": "The
  orchestrator's recommendation, and mine. Done in its own small landing, from a
  hand-written brief that Codex checks first. Cost: one landing (about an hour,
  mostly waiting), perhaps a preview number with nothing new, a line in the
  record saying the links were shortened, and an exception to your rule that
  hand-written briefs are for record-only work."
- The form, from another card the same day: "Each path becomes ~/ followed by
  the project's own folder and file; the cloud folder's name is dropped."
What changed: fifteen link targets on thirteen lines (8, 13 to 17, 19, 23 and 28
to 32). In each, the home-folder part and the cloud-storage and parent folders
became `~/`, so each target begins `~/dot-crowd-navigator/` and keeps its file
and its line number. The links' visible words are as they were.
What that means:
- The file calls itself "archived verbatim". It is so except for these fifteen
  targets; this entry, not the file, says what changed, as his card allows.
- The links pointed at a working copy on one computer. They opened nowhere else
  before, and open nowhere else now.
- The migration snapshot's fingerprint of the file, in
  `project/migration/inventory.json` and `project/migration/upgrade-v3.1.json`,
  is of the file as it was at the snapshot, and is not changed. No gate compares
  it: `tools/migrate.mjs` holds only carried directories under `tools/` and
  `verbs/` to their snapshot bytes. The same is true of the ten prompts
  shortened in the entry before this one.
- Exception, for this file alone: the thirteen lines stay longer than the
  house's 80 characters, as archived text whose bytes are kept but for the
  fifteen targets.
- History is not rewritten: the old lines remain in earlier commits.
- With this, the real paths left in the current files are the snapshot's two, by
  his word.
The named limits of the landing before this one (037d093; Codex's verdict:
approve), each with what is done about it. Put right here, by this entry: the
snapshot's two paths (`project/migration/upgrade-v3.1.json`, lines 5642 and
5646) hold an account name and scratch folders, not the cloud folder's name that
the card quoted in that entry gives them; the twelve paths were twelve
occurrences of three distinct paths; and the search's matches also include an
illustrative placeholder that names no account
(`reviews/codebase-abstraction-and-auditability-plan-2026-09-22.md`, line 3810).
Paid here: PLAN-10.4 still listed PLAN-10.8. The long lines: PLAN-10.4 tracks
the archive index's, and PLAN-10.9's own goes with it; the three that landing
shortened and left over 80 characters, in this ledger, in GATE-06's item file
and in the big-run prompt, PLAN-10.4 does not name, and they are recorded here
as a limit. Recorded as limits: the cards are seen only through the
orchestrator's copy; the shortened prompts no longer name the first place
exactly; the mark that a quotation is shortened stands in another entry; the
edit to GATE-06's file counts towards the progress page's revision, though that
landing published nothing; and the reports behind the commit's two `Checked:`
lines cannot be read from the repository.
Undo: his word; the old lines are in git's history.
Standards: house conventions, 80 characters, with the exception above.
**Supersedes:** none
**Deferred:** none

## 2026-12-29 — PLAN-10 — Twelve real paths in the record shortened
**Decision:** Twelve lines of the record, one in each of twelve files, now give
a real path on the owner's computer from `~/`, one of them inside a landed entry
by his one-off permission, because the repository is public.
**Rationale:** Wishes PLAN-10.8 and PLAN-10.9. The owner ruled on 28 Dec 2026,
by card, in another chat. The label chosen, then its text, in his words as the
orchestrator's brief gives them; the session writing this did not see the cards:
- PLAN-10.8: "Shorten it to ~/ (Recommended)": "The orchestrator's
  recommendation. A one-off edit of that one entry replaces the home-folder part
  with ~/. Cost: a small record update with a Codex check, and a one-time
  exception to "old entries are never edited"."
- PLAN-10.9: "Shorten the real ones (Recommended)": "The last questions chat's
  recommendation and mine; the orchestrator has none. The 28 real paths become
  ~/...; the test examples are left alone. Cost: your permission to edit old
  files; one record update with a Codex check; the orchestrator must first
  confirm that no tool depends on those exact lines (the migration file
  especially). Old versions stay in git's history."
- PLAN-10.9, the cloud folder's name: "Shorten those too (Recommended)": "The
  orchestrator's recommendation, and mine. Each path becomes ~/ followed by the
  project's own folder and file; the cloud folder's name is dropped. Cost:
  nothing beyond the record update you already allowed. Those links already work
  on nobody else's computer. The old lines stay in git's history."
- PLAN-10.9, the upgrade's snapshot file: "Leave those two (Recommended)": "The
  orchestrator's recommendation: the file is the tool's own snapshot and stays
  true to what the tool wrote. Cost: your account name and the cloud folder's
  name stay in that one public file."
- PLAN-10.9, the old overview under `specs/`: "Shorten it (Recommended)": "The
  orchestrator's recommendation, and mine. Done in its own small landing, from a
  hand-written brief that Codex checks first. Cost: one landing (about an hour,
  mostly waiting), perhaps a preview number with nothing new, a line in the
  record saying the links were shortened, and an exception to your rule that
  hand-written briefs are for record-only work."
What changed, one line in each file and nothing else on it:
- This file, in the entry "The orchestrator waits inside the owner's turn"
  (2026-12-28): the home-folder part became `~`, so the path begins
  `~/Developer/route-plotter-lane/`.
- `project/items/GATE-06.md`: the home-folder part became `~`, so the path
  begins `~/Code/route-plotter-prep/`.
- Ten old prompts under `reviews/`: the home-folder part became `~` and the
  cloud-storage folders were dropped, so each path is `~/Route Plotter v3`. They
  are `route-plotter-review-remediation-continuation-prompt-2026-08-26.md`, and
  `route-plotter-continuation-prompt-` followed by `2026-08-27.md`,
  `2026-09-22.md`, `2026-09-23.md`, `w2-2026-09-23.md`, `2026-09-24.md`,
  `2026-09-25.md`, `2026-09-28.md`, `big-run-2026-09-28.md` and
  `open-calls-2026-09-28.md`.
What that means for the record:
- The edit inside the landed entry is a one-off by his permission. It is the
  home-folder part of one line of a quotation of his own message; the entry
  otherwise says what it said, so nothing is superseded. The rule against
  editing old entries stands.
- The quotation there is now shortened, and this entry is where the record says
  so. PLAN-10.8 asked for it to be said in the entry itself; his permission
  reaches the path alone.
- History is not rewritten: the old lines remain in earlier commits, by the rule
  against forced pushes. The change is to what the current files show.
- The count of 28 on his card was right for PLAN-10.9. PLAN-10.8 adds one
  quotation of its own, bringing the two together to 29 paths on 27 lines in 14
  files. Twelve are shortened here.
- What stays: the snapshot's two values, in
  `project/migration/upgrade-v3.1.json`, by his word; the made-up paths in tests
  and in the diagnostics code; and, for now, the overview under `specs/`,
  fifteen paths on thirteen lines, which follows in its own landing from a brief
  Codex reads first: PLAN-10.9.
- No tool depends on the twelve lines, as the orchestrator's search and Codex's
  read of this slice's brief found.
Undo: his word; the old lines are in git's history.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — Codex's twenty-two points on the eleventh record slice
**Decision:** Each of the twenty-two points Codex named when the eleventh record
slice landed (9975580) is mended in the record, tracked by a wish, left for a
named stage or recorded as a limit, because the landing tool asks that each be
written into the record.
**Rationale:** From the landing of pull request 325, "Named limits", kept in
`LIMITS-slice-12.txt` in the lane folder and numbered in its order. Each was
read at source. "The PROG-04 account" below is the entry "Codex's sixteen points
on PROG-04".
- 1, a limit: the original reports and the brief reviews are outside the
  checkout, so that the 37 points are complete, in order and timed as said
  cannot be checked from it.
- 2, a limit: the checkout bears out PROG-04's two commit trees and the
  publication. The pull request's own text, the CI results and the look at the
  published page rest on the orchestrator's account.
- 3, put right here: the PROG-04 account says "its pull request has merged". The
  landing tool pushes the checked commit to `main` as a squash and closes the
  pull request unmerged (`tools/land.mjs`, lines 1250 to 1269).
- 4, put right here: the correction to preview.76's note, which the PROG-04
  account calls still to come, went out in 4.0.0-preview.77
  (`docs/version.json`), published at 09:56 on 28 Dec 2026 from c00d4ac.
- 5 and 6, a new dated note in `project/items/PROG-04.md`: a sighted reader sees
  ticks, "Met" being text for assistive technology; and the page's row could not
  show the two criteria newly ticked. The eleventh slice's landing message has
  both faults in its "What to try" and cannot be changed. What does change on
  the page at the next publication is CORE-24's criteria.
- 7, mended: PROG-04's Intent no longer speaks of the old test as current or of
  its publication as to come.
- 8, mended: PROG-04's note on its build is back word for word, as at 49e7f5ba,
  with its account of the two criteria then unticked. The eleventh slice had
  rewritten it; a dated note is history.
- 9, two ways back for PROG-04: settled by the entry "The way back after PROG-04
  shipped".
- 10, one level of brackets: settled by the entry "Where the review mark ends".
- 11, a limit: the archived entry "2026-12-26 — FEAT-10 — The fast ripple is
  fixed first; FEAT-08 stage 2 waits" says "the shared limit of the entry
  above". It means "2026-12-26 — FEAT-10 — The owner wants one shared limit on
  flashing", which stood above it only while both were live. The archive is not
  edited. For later entries: PLAN-10.13. Part A's entries of this slice were
  written before that wish and still say "the entry below".
- 12 to 15, mended in `project/items/CORE-24.md`, each mechanism left to its
  stage 1: what the recorded four and seven counted; that the first area is
  whole at time zero only under some start settings; that counting fill and edge
  apart is a proposal; and that a drag let go while 4× playback goes on cannot
  bring the true frame back. CORE-24's Now is another writer's.
- 16, left for the builder of FEAT-08's stage 2, as the owner's recorded
  exception says (`project/decisions-2026-12.md`, "The owner answers its plans
  for stages 2 and 3"): the stage's line still has the preview hand in the wish
  for less motion.
- 17, mended: PROG-04.3 to PROG-04.8 each name the test's file.
- 18, 19 and 20, mended: PROG-04.4, PROG-04.7 and PROG-04.8 say what the test
  does.
- 21, lines past 80 characters: PLAN-10.4, in step with the files again.
- 22, a limit of Codex's own review: the gate and the checker passed, and the 28
  progress tests that only read passed. Four more need a temporary directory and
  could not run read-only: not run, not failed.
How the eleventh slice reached main, as the orchestrator gives it: 9975580 at
10:10 on 28 Dec 2026, after which the publishing workflow decided "Nothing to
publish". Preview.77 was published by hand before it (49e7f5b); that run's own
watch job reported the site serving that commit's page, and the orchestrator did
not load the site.
This slice's brief, and Codex's read of it before work, are in the entry
"Codex's eighteen points on the ripple's stage 1b".
Undo: none needed; corrections of fact.
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the preview's
recorded exception to 2.3.3 stands); record-only; house conventions, Markdown:
80 characters, a wish one line.
**Supersedes:** none
**Deferred:** CORE-24, FEAT-08

## 2026-12-28 — PLAN-10 — The way back after PROG-04 shipped
**Decision:** Phase 8's list stands as it is, PROG-04 in it, and what PROG-04
shipped stays whatever the owner says of its place, because the opening entry's
undo, to take the item out and file the wish again, no longer fits an item that
is on `main`.
**Rationale:** Two ways back stood side by side: that undo, and the one in
assumption PLAN-10.A6, written after the item shipped (af3d515). This entry
replaces the first and nothing else: the promotion from MODEL-01.1, the place
after STACK-10 and before FEAT-01, the shipped work, its history and its tests
all stand. MODEL-01.1 stays retired. PLAN-10.A6 still waits for the owner's
review, which is not given here, and PLAN-10.12 stays open.
Undo: if the owner rejects the placement, a new PLAN-10 decision supersedes the
membership decision then standing, gives the complete replacement list and says
where PROG-04 belongs.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — PLAN-10 — The progress page's leak test joins Phase
8 as PROG-04
**Items:** CORE-24, FEAT-08, LAND-01, MODEL-01, CORE-11, FEAT-04, FEAT-09,
FEAT-10, FEAT-03, FEAT-06, FEAT-02, STACK-10, PROG-04, FEAT-01, CORE-22,
CORE-23, FEAT-05, FEAT-07
**Deferred:** none

## 2026-12-28 — PROG-04 — Where the review mark ends
**Decision:** The progress page's test still knows a leaked process line by
marks of its own that name no model; its mark for a Codex review allows text in
brackets only as far as the first closing bracket, because the expression does
not balance brackets.
**Rationale:** The landed decision says of that mark "whatever its brackets
hold", which is true of one level only: in `scripts/publish-progress.test.mjs`,
line 392, the optional part stops at the first closing bracket, so a line such
as `Codex (gpt-6.3-astra (max)) reviews it` goes unseen. The rest of that
decision stands: the other marks, the plant, the tests kept and the limits it
names. So does wish PROG-04.5, which is to mend the mark.
Undo: none needed; a correction of fact.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — PROG-04 — A leaked check line is known by what it
says was done
**Deferred:** none

## 2026-12-28 — PLAN-10 — Codex's eighteen points on the ripple's stage 1b
**Decision:** Each of the eighteen points Codex named when FEAT-10's stage 1b
landed (c00d4ac) is mended in the record, tracked by a wish or recorded as a
limit, because the landing tool asks that each be written into the record.
**Rationale:** From `LAND-feat-10-s1b.landed-c00d4ac.log` in the lane folder,
"Named limits", numbered in its order. Each was read at source; the faults it
planted in 3, 4, 5 and 10 were followed in the code, not run again here.
- 1, the bound was accepted for a fixed view: the item's Now says so, and the
  FEAT-10 entry below puts the landed decision right. Two code comments lack it
  too (`shapes.ts`, lines 10 to 12; `settings.ts`, 22 to 24): FEAT-10.11. A view
  that moves is CORE-24's.
- 2, the sweep samples 162 speeds, not every speed: the entry below.
- 3, a gap between the test's 5 ms probes: FEAT-10.12.
- 4, a renewed rise from a faint ring is not counted: FEAT-10.13.
- 5, a last ring cut short at 500%: FEAT-10.14.
- 6 to 9: already tracked, FEAT-10.7 to FEAT-10.10 in that order. FEAT-10.8 now
  names its file.
- 10, nothing protects the whole-number sizes: FEAT-10.15.
- 11, the rings are not contiguous to the eye: the entry below; the comment in
  `shapes.ts` joins FEAT-10.11.
- 12, criterion 6 still promises settled effects in the preview: already
  tracked, FEAT-10.6. The stage's close cited only 2.3.2 of the motion
  checklist, which also holds 2.3.3.
- 13, what version 3 did for less motion: criterion 6 overstates it. Its words
  wait for their authorised rewording, FEAT-10.6, which now covers both errors;
  a new dated note in the item corrects the older one.
- 14, retired wishes in PLAN-10.4's list: already mended by the eleventh slice;
  neither FEAT-10.4 nor FEAT-10.5 is named there now.
- 15, lines past 80 characters: PLAN-10.4 names the index's line and all four
  wish lines. It does not cover the landed entry's Undo line, 81 characters. A
  limit of its own: a landed entry is not shortened.
- 16, Opus 5.6 where the policy says 5.5: already recorded, FEAT-10.A12, the
  owner's review still pending.
- 17, a standing limit: earlier review dispositions and the builders' effort
  cannot be established from the checkout, as point 1 of "Codex's nineteen
  points on the ninth record slice" says.
- 18, a separate limit: the gate's receipt gives 1,280 seconds overall and no
  lane timings, so the profile's 600-second budget for a v4 change is not shown
  met. The budget is tracked as CORE-12.1.
Three context readings were owed and not taken; none of the three chats is shown
to have passed 170,000 tokens. Readers A and B of CORE-24's contract did not
read after each group (last readings 152,452 and 164,795); the eleventh slice's
second writer took none between its two groups. Their status files say so. That
slice's first commit was made on instructions Codex had not read, against the
owner's condition; the orchestrator's log told him.
This slice's brief was hand-written. Codex read it before any writer started
(decisions batch 25, round 1, D1, gpt-6.3-astra at max, read-only): "CHANGE",
its corrections put into the brief.
Undo: none needed; corrections of fact.
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the preview's
recorded exception to 2.3.3 stands); record-only; house conventions, Markdown:
80 characters, a wish one line.
**Supersedes:** none
**Deferred:** FEAT-10, CORE-24

## 2026-12-28 — FEAT-10 — The three-flash bound, with its limits said
**Decision:** Every ripple has three equal rings, each a third of a total time
that does not change, so one ripple played straight through with the view fixed,
in either direction, never flashes more than three times in a real second, at
any speed; stage 1b stays closed on that.
**Rationale:** The landed decision, restated with three things put right; all
else in its entry stands: the owner's answer, the cadence, the evidence, the
changed tests, what is not proved, and FEAT-10.4 and FEAT-10.5 retired.
- The view is fixed. The landed Decision line left that out, though the
  criterion and the entry's "Not proved" say it. A moving view is CORE-24's.
- Not every speed was tested. The entry says so twice, of the flash test and in
  FEAT-10.4's line. The sweep samples 162 speeds, at every whole size, both
  ways. The bound at any speed rests on something else: a ripple comes into view
  three times in its whole life, so no speed can show more.
- The rings are not contiguous to the eye. A ring starts as the one before it
  ends, but nothing is drawn at an opacity of a hundredth or less, which leaves
  about 39 ms of scene time between visible rings at 1000%. The ripple's nominal
  time and its wait are unchanged.
Undo: as in the entry superseded: on the owner's word, four rings again, the
shortest ripples lasting longer.
Standards: WCAG 2.2 (2.3.2: met by one ripple as above, not claimed for the
item); record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — FEAT-10 — Stage 1b built: a ripple's three rings,
same time
**Deferred:** FEAT-10, CORE-24

## 2026-12-28 — PLAN-10 — Codex's sixteen points on PROG-04
**Decision:** Each of the sixteen points Codex named when PROG-04 landed
(af3d515) is tracked by a wish, brought into step or recorded as a limit, and
PROG-04's last two criteria are ticked, because its pull request has merged and
their evidence is now in hand.
**Rationale:** From `LAND-prog-04.log` in the lane folder, "Named limits", each
checked at source; numbered in its order. Points 1 to 7 are gaps in
`scripts/publish-progress.test.mjs`, each reproduced in a throwaway copy or by
the mark itself; the page is right today.
- 1, Done items are left out of the search for leaks: PROG-04.2.
- 2, the publishing step's own path is not searched: PROG-04.3.
- 3, a semicolon after "0 failures" makes a false alarm: PROG-04.4.
- 4, brackets within brackets hide a review line: PROG-04.5. PROG-04's entry
  says "whatever its brackets hold"; that is true of one level only.
- 5, no near miss holds a model's name alone: PROG-04.6.
- 6, a hidden line dropped from the count goes unseen: PROG-04.7.
- 7, one opening sentence used by two items fails the test: PROG-04.8.
- 8, the plant's revision, stated here: it gives 22 leaks on the base, b2e3a68,
  and 21 on the landed tree, af3d515, because PROG-04 itself had closed.
- 9, the landing message's "What to try" sent the owner to "Phase 8", where the
  page says "4. Features"; 10, it also held a paragraph on the checker's
  warnings, which the publisher took as a second instruction. A landed message
  cannot be changed. The orchestrator's log told the owner, and the correction
  goes out in the next publication's notes. For later messages: PUB-01.9.
- 11, the builder's model, Opus 5.6: already recorded, assumption FEAT-10.A12,
  the owner's review pending.
- 12, two check statuses in one message: already tracked, LAND-01.5.
- 13, the test file's long lines and double quotes: PROG-04.9.
- 14, Markdown lines past 80 characters: PLAN-10.4, now in step with the files.
- 15, PROG-04.1 put above older lines: it is retired here, so it needs no move.
- 16, a limit of Codex's own review, no action: it ran 28 progress tests and
  both record checks. Four tests that need a temporary directory could not run
  read-only, and it did not run the full gate again.
Trace, with the evidence in a dated note in `project/items/PROG-04.md`:
- PROG-04.1 — retired — paid: both criteria are ticked.
Beside them, `project/items/FEAT-08.md` no longer waits for FEAT-10's stage 1b,
which has landed (c00d4ac). Its stage 2 still waits for CORE-24's stage 5.
Codex read this slice's brief, and only that, before work, as the entry below
says.
Undo: untick the two criteria and file PROG-04.1 again under a new ID.
Standards: record-only; house conventions, Markdown: 80 characters, a wish one
line.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — Codex's twenty-one points on the tenth record slice
**Decision:** Each of the twenty-one points Codex named when the tenth record
slice landed (b2e3a68) is mended, listed for CORE-24's first stage, tracked by a
line or recorded as a limit, because the landing tool asks that each be written
into the record.
**Rationale:** From `LAND-plan-10-record-10.log` in the lane folder, "Named
limits", each checked at source; numbered in its order.
- 1, a standing limit: the nineteen findings, the usage readings and the two
  reviews of briefs are kept in the lane folder, outside the checkout, so this
  record cannot show that they are complete, or when they were made.
- 2, left, no conflict: orchestration rule 1 governs status files and
  hand-overs. The landing tool keeps its review reports in Git's common
  directory on purpose (`tools/land.mjs`, about lines 422 and 543).
- 3, Phase 8's list stands under PLAN-10, where the tools look for PLAN-8:
  PLAN-10.12, for the owner before that phase closes.
- 4, PROG-04's owner review: the assumption PLAN-10.A6, in the entry below.
- 5, already mended by PROG-04 in its item: it no longer says clients see
  nothing new. The publication took the page from 62 items to 64, CORE-24 and
  PROG-04 joining; Codex's 63 to 64 compared two candidates of the record.
- 6 and 7, already paid by PROG-04: its test catches a check line that names no
  model and a scope line that names files, and plants both
  (`scripts/publish-progress.test.mjs`, about lines 391 to 396, 411 and 417).
  The Intent's generalisation about open items is mended in the item.
- 8, the areas lie over one another, mended in `project/items/CORE-24.md`; the
  first frame, and fill and edge counted apart: listed there for stage 1.
- 9, the reveal's measured conditions: restored in the same file.
- 10, a drag's end and the permitted paths; 12, a jump while paused; 13, the
  editing overlays: listed there for stage 1, none answered.
- 11, a scrub made while playing leaves the preview playing: mended there. Its
  count of questions, now sixteen, and its word on stage 1b are in step.
- 14, the same edge at ordinary speed: `project/items/FEAT-09.md` now points to
  the question under CORE-24. The owner's preview-only thin edge stands.
- 15, FEAT-09.4 reaches files outside the item's paths: said in both places.
- 16, FEAT-09.5's background drawn larger: named in the item.
- 17, the ripple's wait as four rings' time: the FEAT-10 entry below.
- 18, GATE-01.2: reworded, giving no work to STACK-01 or STACK-02.
- 19, MODEL-01.2 and LAND-01.5: moved below the older lines, word for word.
- 20, lines past 80 characters: tracked by PLAN-10.4, which this slice brings
  into step with the file in its second part.
- 21, the rules file's Always section: already tracked, CORE-07.3.
This slice's brief was hand-written. Codex read the brief, and only that, before
the writer started: `CODEX-DECISION-decisions-b23-r1.md` in the lane folder,
gpt-6.3-astra at max; D1, "CHANGE", its corrections put into the brief.
Undo: none needed; corrections of fact.
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the author's
preview moving under reduced motion stays the recorded exception to 2.3.3);
record-only; house conventions, Markdown: 80 characters, a wish one line.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — PLAN-10 — PROG-04's opening still waits for the owner's review
**Decision:** The orchestrator's choice to open PROG-04 in Phase 8 is now listed
as an assumption, because its entry said "owner review pending" with no ID, so
the drive's count of outstanding reviews left it out.
**Rationale:** The choice is in "The progress page's leak test joins Phase 8 as
PROG-04", below, and does not change. The item has since shipped (af3d515). The
review is not answered here. An item's file has no field for an assumption, and
an assumption's ID is its entry's own (`tools/ledger.mjs`, about lines 194 to
198 and 264 to 267), so it stands here under PLAN-10.
Undo: none needed; the review is listed, not given.
Standards: record-only; house conventions, 80 characters.
**Assumption:** PLAN-10.A6 — the progress page's leak test was opened and built
in Phase 8 as PROG-04, at Routine build, on the owner's word of 24 Dec for the
phase and no word of his on this item — undo: what shipped stays (af3d515, its
history and its tests); if the owner rejects the choice, a new PLAN-10 entry
corrects the phase's list and says where PROG-04 belongs.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — FEAT-10 — A ripple's wait is its three rings' whole time
**Decision:** Where the entry on the ripple's switch gives the wait as "four
rings' time", read three slower rings in the same duration, still 4 s at the
default size, because stage 1b changed the count of rings and not their total.
**Rationale:** Those three words alone are replaced
(`project/decisions-2026-12.md`, about lines 5665 to 5666). The total is a value
of its own since c00d4ac (`rippleMs`,
`src/features/arrival-effects/model/shapes.ts`), so no wait changes. The rest
stands: the switch, a longer pause never cut short, and FEAT-10.A3.
Undo: with the entry "Every ripple has three rings, in the same total time".
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the preview's
recorded exception to 2.3.3 stands); record-only; house conventions, 80
characters.
**Supersedes:** 2026-12-24 — FEAT-10 — A ripple holds the lead by a switch: its
own side
**Deferred:** none

## 2026-12-28 — FEAT-10 — Stage 1b built: a ripple's three rings, same time
**Decision:** Every ripple has three equal rings, each a third of a total time
that does not change, so one ripple played straight through never flashes more
than three times in a real second, at any speed; stage 1b is closed on that.
**Rationale:** The owner's card of 27 Dec 2026, as the entry "Every ripple has
three rings, in the same total time" holds it: "Three rings (Recommended)", its
text "Every ripple gets three slower rings. Cost: ripples no longer look exactly
as they did in version 3, even at normal speed."
- Built, in `src/features/arrival-effects/` alone: the count of rings and the
  total time are two values, where the time was worked out from the count.
  `rippleMs` equals the old value to the last bit at all 3,501 legal sizes, so
  the ripple's wait and the scene's end are unchanged.
- The cadence is the builder's choice within his answer, not his words: three
  equal rings, each starting as the one before it goes. A ring lasts a third
  longer than it did (1,333 ms at 1000%, 667 ms at 500%) and keeps version 3's
  growth and fade. Undo, for the cadence alone: another spacing in the same
  total time, the flash tests run again.
- The two recorded fast cases, 500% at 2× and 1000% at 4×: four flashes before,
  three after, forwards and backwards. Both ends of the second are counted.
- The sweep: every whole size from 500% to 4000%, at the sampled speeds across
  the transport's range, both ways. Worst three; the old shape's worst is four.
- Between the sampled speeds: a ripple comes into view three times in its whole
  life, at every size, either way, so no speed can show more.
- The old four-ring shape stays in the tests as a control, expected to give
  four, so that the flash tests can still fail.
- Codex (gpt-6.3-astra, max, read-only) read it four times as `feat-10-s1b`:
  549a0e8f, 6022b3e0, 69fa506f and e5acdb4d, each "nothing that would stop a
  landing". Every point of rounds 1 to 3 is mended. Round 4's three, on what the
  tests can miss, are FEAT-10.7 to FEAT-10.9. The commit was then rebased over
  f353454d; the feature's folder is identical.

Not proved: anything but one ripple played straight through with the view fixed.
Replaying, seeking, a moving view and effects that overlap are CORE-24's. That
an exported page agrees from end to end waits for FEAT-08's stage 2.

Tests whose expectation changed, each because his answer slows the rings:
- `model/arrivalEffects.test.ts`, four radii read at a fixed moment, when a
  slower ring is smaller: 20 is now 15 twice, and 40 is now 30 twice. The
  build's brief said that this file would pass unchanged; the brief was wrong.
  Its waits and ends are untouched.
- `model/shapes.test.ts`, the tests of a ring's shape: they use a 750% ripple,
  whose rings last one second as those of 1000% did; "no fifth" is "no fourth".
- The same file, the flash test at normal speed: replaced by those at every
  speed. It expected a 250% ripple to break the bound, and with three rings no
  size can; the old shape does that work now.
- Goldens: the three ripple recordings are made anew, in radius and opacity
  alone; `ripple-round-a-stop` gains a frame, 1,250 ms after arrival, for a ring
  nearly gone. The glow's is unchanged.

Wishes:
- FEAT-10.4 — retired — built: the bound on one ripple is tested at every speed.
  What it held back still waits for CORE-24, as FEAT-08's Now says.
- FEAT-10.5 — retired — paid: the comment on the least size in
  `model/settings.ts` no longer rests the flash bound on that size.
- FEAT-10.10 is new: the sweep's speeds are numbers of its own.

Undo: on the owner's word, four rings again, the shortest ripples lasting longer.
Standards: WCAG 2.2 (2.3.2, three flashes: met by one ripple as above, not
claimed for the item); JSDoc 1 and 2; house conventions (testing: a focused test
for each fault, none deleted, skipped or weakened); app opinion (deterministic
timing, no wall clock).
**Supersedes:** none
**Deferred:** FEAT-10, CORE-24

## 2026-12-28 — FEAT-10 — The old 500% ripple at 1.5× flashed four times
**Decision:** The record's figure of three flashes in a real second for the old
500% ripple at 1.5× is corrected to four, because its four rings came 333⅓ ms
apart there, and a second that holds both its ends takes in all four.
**Rationale:** The figure stands in "The flash bound is held at normal speed
only" ("At 1.5× a 500% ripple is at the limit, three"), and the entry superseded
kept it with "its measurements included". Found by stage 1b's sweep and worked
out again by Codex. It is the old shape's figure: with three rings it is three.
- Only the figure changes. The entry superseded keeps its deadline, the bound
  owed before any route to a viewer, and its owner review, as they stand.
Undo: none; it is a measurement.
Standards: WCAG 2.2 (2.3.2: how a flash is counted); record-only; house
conventions, 80 characters.
**Supersedes:** 2026-12-25 — FEAT-10 — The flash bound is owed before any route
to a viewer
**Deferred:** none

## 2026-12-28 — FEAT-10 — Stage 1b's builders ran on Opus 5.6
**Decision:** The builders of stage 1b, and of the same night's other work, ran
on `claude-opus-5-6` at high, where the signed policy names Opus 5.5 at high,
because the app offers 5.6 as its Opus; by the orchestrator, owner review
pending.
**Rationale:** `project/model-policy.md`, the row "Routine build to a settled
design". The orchestrator read the owner's typed instruction of 25 Dec 2026,
"build with opus (any effort is ok)" (`project/decisions-2026-12.md`), as
covering it: he named the family and left the effort free. He did not name 5.6;
the reading is the orchestrator's, grade B in its log, 28 Dec, 07:12.
- The effort is the one each chat was started with; no commit can prove it.
- The signed policy is unchanged. Only the owner's signature changes it.
Standards: record-only; house conventions, 80 characters.
**Assumption:** FEAT-10.A12 — "build with opus (any effort is ok)" covers Opus
5.6 for a routine build — undo: hold later builders to the policy's row once the
app offers Opus 5.5, or the owner signs a row that names 5.6.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — CORE-11 — Stage 2: About and the privacy notice, in Help
**Decision:** Help ends with two sections of text, About and Privacy, readable
with no project open: the open page's version, the licence and two links to
GitHub, each opening a new tab and saying so; and what a saved project, a shared
HTML page and this browser hold, with nothing uploaded; because the author
should know which page is open and where the work is kept before trusting it.
**Rationale:** The words (`src/editor/help/words.ts`) are each a fact of the
code named beside them. One thing v3 said is not carried: that a project holds
its pictures' names. The criterion says v4's holds none; the notice says less,
that Route Plotter does not add them, since a picture's own details can hold a
name. One thing is added: that this browser may hold a copy. v3 kept recovery
data too, pictures included (`README.md` 141 to 150), and its privacy words said
that nothing was uploaded automatically (`v3/src/app/privacy.js` 17 to 31), not
that nothing was kept, as this entry first had it. What a shared page holds is
Export HTML's own sentence, imported, so one promise is written once.
- The version is asked for as the page opens, not as Help does: a version
  published in between is not this page's. No answer, or another build's, leaves
  the build named, with why and what to do.
- From this landing every commit gives the page other bytes, so a merge of v4's
  tests or tools alone publishes a new number, as stage 1's entry says.
- Two faults the mends found in the Help dialog, and their rules in
  `src/editor/help/helpLook.css`. With a version number shown, About's first
  link and its focus ring sat under the 80 px that Carbon fades at the foot of
  the scrolled dialog (2.4.11, 2.4.12, 2.4.13): `scroll-padding-block-end`. The
  notice's last line sat under the same fade at every font size tried (1.4.3):
  room at the foot of the last section, inside the scroller. Room on the
  scroller itself made the fade come and go (2.2.2), so the journey watches it
  over many frames and window heights. Both leave out the short dialog, where
  Carbon draws no fade. Links are at least `max(44px, 2.75rem)` tall (2.5.5):
  words that wrap make one taller.
- Codex (gpt-6.3-astra at max, read-only) read the one commit, as amended, seven
  times (`core-11-s2`): 1, 75f35540, two points; 2, 3d7827ce, revise: the notice
  promised too much, and five test weaknesses; 3, bb07c51e, nothing that would
  stop a landing, six to mend; 4, d81f06b8, revise: About's advice could lose an
  exported page's title and language; 5, 22a94183, revise: the last line under
  the fade; 6, e4a3450e, revise: the fade that came and went; 7, cf5fd861,
  "nothing that would stop a landing", with "I would hold no part of stage 2's
  close for these findings". Each stopping point was mended and confirmed in the
  next round. The seven points left are CORE-11.12 to CORE-11.18. Codex reads
  the work again at the landing.
- Proved: unit tests of the words, the version held and the drawing. One, in
  `About.test.ts`, calls recovery's own `write` directly to show that a refused
  write leaves the older copy; opening and changing a second project are not
  done there. The journey `help-about-and-privacy`, by the keyboard, answers
  `version.json` with this build's record and another's, opens both links, and
  observes the editor page's own HTTP(S) requests while a project is opened,
  exported as HTML and saved: each only reads a file of the page's own site. The
  app supplies no credential of its own; its fetch does not itself leave out
  credentials the browser manages for the same origin.
- The orchestrator ran that journey and `reading-and-focus-order` by the pack's
  own command in a real browser, on cf5fd861: both passed. That narrowed run's
  report exits 1, with 79 rows unverified. The writers' planted cases ran only
  on a one-process stand-in outside the checkout, not in the pack.
- Read again for this close: cf5fd861, since rebased as 6d2ae751 with the same
  `src/` and `tests/`. The words of `words.ts`, and Export HTML's sentence in
  them, were read by hand against the glossary (M6, whose measure reads `.tsx`
  files alone): none of its retired words (node, edge, path, guide, emitter,
  flow layer, waypoint) is shown.
- Not proved (CORE-11.19): painted contrast; a Tab press at 320 px, with text at
  200% and in a short window; forced colours; what a screen reader says. No test
  shows, in one real tab, a second project's changed copy taking the first one's
  place in recovery, though other journeys do open one project after another. A
  video's export is not in the journey. That a browser may remove what it keeps
  is a fact of browsers. Open Help has no scanned state of its own. The
  published page is not ready until the landing's merge publishes it: its own
  number is seen only then, and is to be checked there.
- Departures from the writers' briefs: in round 4 the mends were written
  together and each plant run on the old and new journeys afterwards, and that
  writer passed its 160,000 stop line during the checks; in round 5 three plants
  ran together before the first of their mends.
- The incident PLAN-10's entry "A writer reads its own context after each part"
  leaves to this one: on 27 Dec 2026 a writer of this stage was seen at 306,168
  tokens, past the 200,000 its brief gave it and the profile's Session line of
  300k, without having seen it. Its commit was unchanged when it stopped; later
  writers amended it. Whether the commit came before the line was crossed is not
  shown. CORE-11.7 is retired by this.
- CORE-11.5, criterion 3's agreed correction, waits for stage 3: this stage
  changes neither `Dialog.tsx` nor its test, and the fix, its tests and the
  owner's word for them come with stage 3.
- The close was 300c3f17; 8e6a22e4, the merge of `main` into it, is the head
  pushed as pull request 323. After that the landing's review asked for one
  mend: with Help open before the version is known, a request that
  then fails changed About's words with nothing said to a screen reader (4.1.3).
  Two commits made it. 8a9d36c1 says About's words, as the wait ends, through
  the house's announcement queue, in an empty polite status region inside About
  (`src/editor/help/heard.ts`; `About.tsx` 27). The region is inside the dialog
  because the editor's own stands outside it, where a reader that keeps to an
  open dialog may not hear it. An answer that came before Help opened is not
  announced. 75b7ec11 holds this in the journey, for this build's number,
  another build's record and a request that fails late.
- What that does not show: no test lets the wait run out. A time-out is taken to
  end as a failed request does, since both refuse the one request
  (`src/editor/help/siteRecord.ts` 8 to 10), and only the failure is tested. The
  browser shows a status region's role, politeness and words, never speech. Real
  screen-reader speech is NOT verified.
- The owner's word of 28 Dec 2026, "take another 7", allows this stage seven
  more reads by Codex. The first of them, the eighth in all, read 3c44b471, the
  owner's sentence already in it, and found nothing that would stop a landing:
  eight new points to mend, six already
  held as CORE-11.12 to CORE-11.17, and three small, the last already
  CORE-11.18. Points 1 and 2 are mended in afe8e782; 5, 6 and 7, and the other
  two small ones, in 50458a5c; 3, 4 and 8 are CORE-11.20 to CORE-11.22.
- 3c44b471 adds the sentence the owner asked for to the notice: a page closed
  during a project's first save may leave its pictures with no saved session
  listed. Its test in `About.test.ts` closes the page between the pictures and
  the record. The closing is simulated: no real tab is closed.
- 50458a5c makes two phrases of the notice exact (CORE-11.A14), and four tests
  of `About.test.ts` hold them and the closing: another tab checking a copy; a
  Discard refused its record; a Discard refused its pictures; and the clearing
  tried, refused, then allowed. Eight planted faults each failed a test. They
  run on a stand-in for the browser's storage, not in two real tabs. No storage
  code changed.
- afe8e782 makes the journey hold the announcement's whole history
  (`tests/a11y/project.mjs` 2970 to 3040 and 8220 to 8275): empty, the words
  once, empty again, with focus unmoved; and it reads the region while it is
  full, in the browser's accessibility tree: role status, polite, not hidden.
  The orchestrator built that tree and ran the journey in Chromium: it passes;
  it passes when it looks three seconds late; and it fails under each of five
  planted faults: cleared early, not live, hidden, focus moved, said twice. It
  does not show Firefox or WebKit (CORE-11.21), a second saying after its last
  read (CORE-11.25), or speech.
- 1ade2a1f merges `main`. It has no check of its own.
- The two landing reviews end with 28 and 26 named limits. Each has one home,
  listed one by one in a Note of 28 Dec in `project/items/CORE-11.md`: tracked
  by a wish 11 and 10, mended 5 and 3, stated in this entry 4 and 4, and a new
  wish 8 and 9 (CORE-11.26 to CORE-11.37, of which CORE-11.32 is since paid).
- Limits those reviews named that this entry had not said. The journey hears the
  editor page's own HTTP(S) requests alone, and knows the project by one label,
  so it does not show that every possible request carries nothing of a project.
  Nor are drawing, choosing a picture or the browser's own Save window in it: it
  saves by download. The close, 300c3f17, did not report the close-out check of
  the console and of the version shown (`DEV-INFRASTRUCTURE.md` 142 to 151):
  both are NOT verified.
- The ninth read (28 Dec 2026, `core-11-s2` round 9 of 14, 59a088e1 over
  a477132e) found nothing that would stop a landing. It replayed reviewed
  functions in memory, with controlled stand-ins: the journey's held timer,
  where a cancelled clear still runs; its history, which starts after Help opens
  and discards the busy property; a comparison of seven characters planted in
  place of the version's rule, which passed the examples there are; and
  recovery's write and clearing, where a refused first record whose clean-up is
  refused too leaves a picture and no session. These, and the drag journey's
  failure message, are CORE-11.24 and CORE-11.38 to CORE-11.41. Its corrections
  to the record are made in this entry, the item's file and `coverage.json`.
- What the ninth read did not check: it ran no build, browser, unit suite, gate
  or record checker; it did not reproduce the orchestrator's three journeys on
  the merged tree, the late look or the five planted faults; and it did not see
  the owner's cards. Still unverified: real speech; painted contrast; focus seen
  during a late answer and under the adaptations CORE-11.19 names; composition;
  a real tab closed; storage the browser clears; video export; the links' live
  destinations; CI; and the published page, its console and the version it shows
  included.
- Outstanding when this entry was written for the close: the gate on the close's
  tree, CI, the landing's own review and the published page. The gate was green
  before the close, 4f0f1eb1, was made, and that commit carries its result.
- The landing's third review (28 Dec 2026, `tools/land.mjs`, round 3 of 7, on
  4f0f1eb1) said revise, on one blocking finding. About's advice said to save
  and then reload, but while Help is open the Save chord is taken and runs
  nothing (`src/editor/shell/dispatch.ts` 185 to 187), and nothing says so. A
  keyboard user who followed the advice from inside Help, when the browser had
  also refused its recovery copy, could reload and lose work.
- Three ways were weighed. Let Save run while Help is open: it changes a landed
  rule of the shortcuts and a landed journey. Keep the rule and say that nothing
  was saved: it needs new words and plumbing in the shell. Change the advice so
  that following it is safe: chosen, as the smallest and inside this stage.
  Codex checked the choice before any writer started (`decisions-b27`, round 2):
  it agreed and gave the words, adding the step of confirming the files, since a
  save can be cancelled, be refused, or miss an edit made while an earlier save
  ran.
- The mend changes three pieces of words, and no rule of the shortcuts
  (345ca474, eb63e31b; nielsen 5, error prevention). About's advice
  (`words.ts`). Was: "When you have finished working, save your project and
  export anything you need, then reload the page to check." Now: "When you have
  finished working, close Help. The Save project shortcut does nothing while
  Help is open. Save your project and export anything you need. Once you have
  confirmed that the files contain your latest changes, reload the page to check
  the version." The notice (`words.ts`). Was: "To keep your work, use Save
  project." Now: "To keep your work, close Help and use Save project." The
  description of Help's switch (`switchHelp` in `src/editor/shell/Help.tsx`).
  Was: its words ended "Duplicate and Select all keep working." Now: the same
  words, then "Close Help to use these shortcuts."
- Its tests. Unit: the order close, save, confirm, reload; no instruction to
  save before the one to close; the notice's whole sentence; the switch's words.
  The journey `help-about-and-privacy`: both late answers that fail show the
  shortcut sentence, written out in the journey. The journey `save-by-keyboard`
  (as ba1c10a5 leaves it): with Help open the chord is taken and downloads
  nothing; after Escape it saves. It does this twice: after a fresh width of
  640, with the chord first tried inside Help, and of 960, with Help only opened
  and closed. Each saved record is parsed, its width compared as a number and
  the whole record compared with the 800 save's; there is exactly one download;
  and "Project saved" is heard after its own press.
- Three of those hold only within limits, each shown by a counterexample that
  passes. "No instruction to save before the one to close": the unit test
  accepts some contradictions put before the right words (CORE-11.49). "Exactly
  one download": the journey counts from Help's opening to the end of that
  visit's checks, and one that comes long after Escape, or between two visits,
  can escape (CORE-11.47). "After its own press": the history is marked just
  before the real key, so words a moment early count (CORE-11.46), and a save
  that Escape itself starts late can be taken for the chord's (CORE-11.48).
- The orchestrator ran, on tree b43c154a (head ba1c10a5), the build, which exits
  0, and the journeys `help-about-and-privacy`, `reading-and-focus-order` and
  `save-by-keyboard`, which pass. It planted faults in the built page and put
  each back. The shortcut sentence removed: the first journey fails on its
  assertion. A dialog once open counted as open for ever: the keyboard journey
  fails, with no file, no words and 0 downloads in both passes. One press
  starting two downloads: it fails, "started 2 downloads, not exactly 1". Saves
  made silent once Help has been open: it fails, "never said".
- NOT caught: "Project saved" said twice for one save, at once or 400 ms later,
  passes. What was planted is a repeated request, and the real queue
  (`src/editor/kit/announce.ts` 142 to 155) makes one write of two identical
  requests, so the journey hears one (CORE-11.43). Two separate announcements
  that can be observed do fail its "said once" check, in Codex's replay. Not
  planted in the built page, only replayed by the writer against a stub page: a
  stale snapshot, a fractional width and malformed JSON (CORE-11.45).
- The writers' checks on each of the three commits: 3,454 unit tests pass;
  typecheck, lint, boundaries and deadcode exit 0; `node tools/check.mjs` gives
  0 failures and 14 warnings.
- The tenth read (28 Dec 2026, `core-11-s2` round 10 of 14, 345ca474 over
  4f0f1eb1) found nothing that would stop a landing: the mend clears the
  blocker. It replayed the dispatcher, the saver, recovery and the project file
  in memory. With Help open the key is taken and no save attempted; with Help
  closed the project is saved, and reopens with the edit; a cancelled Save
  window or a refused field leaves no file, and the edit still marked unsaved.
  It found no other instruction inside Help that sends a reader to save and
  reload unsafely. Of its eight further points, six are answered by eb63e31b and
  ba1c10a5, which it did not read, and two go to the record: CORE-11.A10 below,
  and the wish CORE-11.42, on the silent chord and the other items' messages
  that say to save or reload. "Project saved" said twice is another wish,
  CORE-11.43.
- What the tenth read did not run: the build, the unit suite, the journeys, the
  gate or the landing tool.
- The eleventh read (28 Dec 2026, `core-11-s2` round 11 of 14, ba1c10a5 over
  345ca474) found nothing that would stop a landing. It found the switch's new
  sentence true and plain, rendered in memory with a known version, both switch
  settings and both keyboard platforms, and reopened twelve saved files at
  widths of 800, 640 and 960. It did not run the build, the unit suite, the
  journeys, the gate or the landing tool.
- It also found that the new sentence had weakened the keep "help's words
  reachable": the word `Close` now came from the sentence as well as from the
  button's label. aa76b921 mends that, with its points 3 and 4 and its small
  points 1 and 2: the Close button is required by its own name, and the keyboard
  journey gains a third visit, which saves at once after Escape with nothing
  changed. Its point 1, the item's permitted paths, is added to CORE-11.5, and
  the owner has answered it, by card on 28 Dec 2026 by 14:10: "Add both to the
  list (Recommended)": "The orchestrator's recommendation. When the list is next
  rewritten (with stage 3), it names both files, together with the test file you
  already allowed on 24 December. Cost: none; until then the record notes the
  difference." Its points 5 to 11 and small point 3 are CORE-11.43, CORE-11.44
  and CORE-11.46 to CORE-11.51.
- The orchestrator ran, on tree 3735348f (head aa76b921), the build, which exits
  0, and the three journeys and the whole `shell` state, 15 tests, which pass.
  It planted six faults in the built page, each failing where meant, and put
  each back: the shortcut sentence removed; a dialog once open counted as open
  for ever; one press starting two downloads; saves silent once Help has been
  open; Save dead for one second after Escape, which only the third visit
  catches; and the Close button's label removed, where the keep fails with "no
  button labelled "Close" was judged for reach" in four adaptations.
- The twelfth read (28 Dec 2026, `core-11-s2` round 12 of 14, aa76b921 over
  ba1c10a5) found nothing that would stop a landing. It rendered Help sixteen
  ways and found the check of the Close button back at its former strength in
  every pass. It compared the Was and Now words across six revisions, and they
  match. It did not run the build, the unit suite, the journeys, the `shell`
  state, the gate or the landing tool.
- It also showed that the visits' order in aa76b921 had lost a case that the
  journey on `main` catches: the chord tried inside Help's first opening.
  c643b506 restores it as that read found it, after an edit; the landing's
  fourth review, below, found one more, on an unchanged project, now held by a
  journey of its own. The visits are now 640, the chord tried inside that first
  opening; 960, not tried; then, with no edit, tried, and pressed again at once
  after Escape. That answers its points 1 to 3. With the tried visit first, the
  second can inherit that attempt, the eleventh read's point 4 again: now
  accepted as a limit, CORE-11.55.
- Its points 4 and 6 and its small point 2 are CORE-11.52, CORE-11.53 and
  CORE-11.54; its point 5 extends CORE-11.47; its points 7 to 10 and small point
  1 are mended in this entry.
- The orchestrator's last run, on tree 3b340d99 (head c643b506): the build exits
  0, and the three journeys and the whole `shell` state, 15 tests, pass. It
  planted eight faults in the built page, one at a time, each failing where
  meant, and put each back: the shortcut sentence removed (the About journey); a
  dialog once open counted as open for ever; one press starting two downloads;
  saves silent once Help has been open; Save dead for one second after Escape,
  which the third visit alone catches; the Close button's label removed, where
  the keep "help's words reachable" fails in four adaptations; Save let through
  inside Help until the first Escape, where the first visit fails with "with
  Help open the chord downloaded"; and Save dead for one second after an Escape
  that follows an attempt inside Help, which the third visit catches.
- The third landing read's named limits (4f0f1eb1) each have a home: a wish that
  stood already; one extended, CORE-11.19, CORE-11.24 or CORE-11.39; a new one,
  CORE-11.56 to CORE-11.63; or this entry. That the test of the advice to reload
  calls the serializer, and cannot see the chord held back in the real dialog,
  is answered by the mend's journey `save-by-keyboard`. Drawing, choosing
  pictures, a video's export, the browser's own Save window and GitHub's real
  pages, for which a stand-in answers, are outside the journey
  `help-about-and-privacy` by design. This is the thirteenth live entry, so it
  is outside the ten read at a session's start; `project/items/CORE-11.md`
  points to it. The evidence on PDFs in `project/a11y/coverage.json` now names
  Help's two links.
- The landing's fourth review (28 Dec 2026, `tools/land.mjs`, round 4 of 7, on
  f6c08fe9) approved the stage. One of its limits, on the visits of
  `save-by-keyboard` in `tests/a11y/project.mjs`, showed a case lost against
  `main`: "The first Help opening now follows an edit. In an in-memory replay, a
  save allowed exclusively on the first opening of an unchanged project failed
  the base journey and passed this one."
- The orchestrator planted that fault in the built page: the chord let through
  inside an open dialog while no Escape has yet been pressed and nothing has
  been edited since the last download. The journey at f6c08fe9 passed, so the
  case was lost. The orchestrator stopped the landing before GitHub's checks
  finished; nothing was merged.
- Three commits mend it. 6668395a put the try in front of the three visits, on
  the same page. Codex, checking the orchestrator's decisions the same day,
  showed that a visit in front loses two cases f6c08fe9 caught: Save let through
  on Help's first opening only after an edit, and the shortcut dead after Help's
  first closure until its second opening. The orchestrator planted both, and the
  journey at 6668395a passed both. So 2977e48c gives the try a journey and a
  page of its own, `save-by-keyboard-unchanged`.
- 219cf37b writes that journey again, because 2977e48c's writer said in its own
  status that it had not read `UI-STANDARDS.md`, the WCAG digest or most of the
  developer guide first. A chat that had read the whole routed set replaced the
  journey and took in what Codex's thirteenth read asked for: a second opening
  of Help after an edit, the chord tried inside; one history of every status
  region, begun before the first save, behind every "Project saved" check; and
  Help's own region watched as well as the shell's. Help is now opened by Enter,
  not by the click that read named among its limits. `save-by-keyboard` is as at
  f6c08fe9, to the byte: against it the file has 104 lines added and none
  removed.
- The orchestrator, not this entry's writer, ran 219cf37b's file on 28 Dec 2026,
  after the run called its last above. The build and four journeys pass,
  `help-about-and-privacy`, `reading-and-focus-order`, `save-by-keyboard` and
  `save-by-keyboard-unchanged`, and so do the `shell` state's 15 tests. It
  planted thirteen faults in the built page, one at a time, each failing where
  meant. Eight are those of the run on c643b506. The ninth is the review's own
  fault. The tenth and eleventh are the two cases 6668395a had lost. The twelfth
  lets Save through inside Help only on a later opening with unsaved edits. The
  thirteenth puts "Project saved" into Help's own status region when the chord
  is pressed inside Help.
- An incident of this stage: three pieces were written without all the routed
  reading. The announcement of a late version answer (8a9d36c1, 75b7ec11): the
  orchestrator's own brief withheld `UI-STANDARDS.md`. The notice's sentence on
  a closed tab (3c44b471): the developer guide's last lines were cut off; where
  exactly is not known. The journey (2977e48c): as above. Its rewrite's writer
  (219cf37b) read the whole routed set, but not the README that the developer
  guide tells a reader to read first: a narrower miss, which Codex read for
  afterwards, in a check of the orchestrator's decisions on 28 Dec, and found no
  defect from.
- Codex's thirteenth read of fourteen (28 Dec 2026) read the three pieces, after
  the fact, against the documents missed. The first two conform. The third, as
  2977e48c had it, had three points to mend and one small, all taken in
  219cf37b. What that read could not judge: real screen-reader speech, and a
  real tab closing.
- A reading after the fact does not meet the rule's timing, so the stage was
  parked for the owner on 28 Dec 2026. By card on 29 Dec 2026 he chose "Accept
  all three (Recommended)", which the card put in these words: "The
  orchestrator's recommendation and Codex's. A note goes in the record, the full
  tests run again (22 minutes) and the stage lands: about an hour. Cost: an
  exception to your read-first rule, resting on Codex's reading after the fact.
  What reading cannot show (real screen-reader speech, a real tab closing) is
  still untried." It is his exception, for these three pieces alone, to the rule
  that a chat edits nothing before it has read what its task is routed to and to
  the rule that the UI standards are read before accessibility work; both rules
  stand. Not chosen: "Have them written again".
- From 28 Dec 2026 every brief names the routed reading in full and tells its
  writer to hand over rather than skip it.
- The fourth review's other limits are still to be written into the record, once
  the stage has landed.
- Outstanding after the mend: the gate on the new close's tree, CI, the
  landing's review again and the published page.
- The announcement, the sentence and the two phrases were read against
  `UI-STANDARDS.md` ("System status", "Robust") and the digests, from the
  changes and not in a browser: nothing was found that falls short. The notice's
  last paragraph is now long (nielsen 8 and 10); splitting it is the owner's
  call. The new sentences of the notice were read by hand against the glossary:
  none of its retired words is shown.
- Exception to the house's 80 characters for Markdown: the wish lines this stage
  files, CORE-11.20 to CORE-11.25, because that file's form is one line an
  entry. The same holds of CORE-11.1, CORE-11.2, CORE-11.8 to CORE-11.19,
  CORE-11.26 to CORE-11.31 and CORE-11.33 to CORE-11.55, and of line 5 of
  `project/archive-index.md`, one line an entry too, which PLAN-10.4 tracks.
Standards: wcag-2.2-aaa (A and AA: 1.4.3, 2.2.2, 2.4.11, 4.1.3; AAA: 1.4.6,
1.4.8, 2.4.12, 2.4.13, 2.5.5, 3.2.5); app-opinion, its level (AA the floor, AAA
the aim, a shortfall recorded, then fixed or excepted, never silent: the faults
found at 1.4.3, 2.2.2, 2.4.11 and 4.1.3 were mended, and what is not measured is
CORE-11.19) and its targets, 44 px or a named exception to 2.5.5, none
needed, by the journey's measure; carbon, its Link and type tokens; nielsen
1, status visible and announced, 2 and 4, plain words with one meaning, 8 and
10, short help, and 9, errors say what next; house-conventions, one source for a
fact, a focused test for each claim, and line length; jsdoc 1 and 2.
The owner's answer, by card in the chat "Questions walkthrough" on 24 Dec 2026,
by 21:52 GMT, as that chat wrote it down: to CORE-11.A3, A4 and A5, among six on
the card, "Accept them all (Recommended)" (not chosen: "Step through them"). A6
to A9 are stage 3's.
His answers, by card on 28 Dec 2026. To CORE-11.A10, shown the notice's whole
last paragraph: "Accept, and add the case (Recommended)": "One plain sentence is
added before Codex's next check, so that check covers it too. Cost: a small
change now, and a slightly longer notice." To CORE-11.A11 and A12: "Accept both
(Recommended)": "The orchestrator's recommendation. The words stand as shown. No
cost." To CORE-11.A14, by 12:32: "Accept both (Recommended)": "The
orchestrator's recommendation and Codex's. The words stand. No cost; the stage
is landing now with them."
His answers on the mend, by card the same day. By 13:39, to CORE-11.A15, A16 and
A17: "Accept all three (Recommended)": "The orchestrator's recommendation; the
words are Codex's, and Codex's tenth read found that they clear the fault. No
cost. Tracked separately for a later decision of yours: whether Save should
work, or say that nothing was saved, while Help is open." That later decision is
CORE-11.42. To CORE-11.A13: "Accept (Recommended)": "The orchestrator's choice.
Codex tried the announcement for every way the wait can end and found it right.
No cost." That card showed A15's sentence ending "reload the page to check.", as
345ca474 had it; eb63e31b then added "the version", on the tenth read's
suggestion. By 13:53, by a further card on the sentence as it lands: "Accept it
(Recommended)": "The orchestrator's recommendation, on Codex's point: the words
say what is being checked. No cost." Of this stage's assumptions A3 to A5 and
A10 to A17 are all reviewed; none awaits him.
**Assumption:** CORE-11.A3 — the notice adds that a copy of the work is kept in
this browser, and each way it can go. The words he accepted called this "a thing
v3 never did"; v3 did it, and its privacy words did not say so — undo: its last
paragraph.
**Assumption:** CORE-11.A4 — the parts' licences are linked on GitHub, since the
site does not ship their notices (CORE-11.1) — undo: ship and link them.
**Assumption:** CORE-11.A5 — `version.json` is read once, at each opening of the
page, with no wait shown — undo: read it as Help opens.
**Assumption:** CORE-11.A10 — the notice's last paragraph promises only what the
browser can be held to. First draft: "As you work, this browser keeps a copy of
your project and its pictures, in case the page closes. When you next open Route
Plotter it is offered under “Saved sessions”. It stays in this browser until you
discard it there, clear the browser’s data, or open another project in the same
tab and change it; the browser may also remove it to save space. To keep your
work, use Save project. On a shared computer, anyone who uses this browser after
you can open it." Now: "As you work, this browser tries to keep a copy of your
project and its pictures, in case the page closes. When you next open Route
Plotter, any copy it finds is listed under “Saved sessions”, unless another tab
is using or checking it. A saved session stays in this browser until you discard
it there, clear the browser’s data, or a newer copy replaces it: the browser
tries to save one when you change the project, or open another project in the
same tab and change it. If the browser cannot save the newer copy, the older one
stays; the browser may also remove it to save space. When Discard succeeds, it
removes the saved session. If it fails, the session may still be available.
After you discard a session or a newer copy replaces it, data from its pictures
may remain in this browser if the browser refuses to delete it. If the page
closes while the browser is saving its first copy of a project, the project’s
pictures may remain in this browser with no saved session listed. To keep your
work, use Save project. On a shared computer, anyone who uses this browser after
you may be able to open a copy it has kept." Changed because a browser can
refuse to save, or to delete pictures' data, and a copy open in another tab is
not listed. Accepted by the owner on 28 Dec 2026 with the sentence on a page
that closes added (3c44b471); two phrases changed after that (CORE-11.A14), and
then one sentence, "To keep your work, use Save project.", which the "Now" above
still gives as he was shown it (CORE-11.A16 has today's) — undo: other accurate
words of the owner's, not the first draft, which is untrue in those cases. They
must still say that the browser only tries to keep a copy, and that an older one
stays if a newer cannot be saved; each way a copy can go; that a copy another
tab is using or checking is not listed, and that a failed Discard may leave the
session (both CORE-11.A14); that pictures' data may remain after a Discard or a
newer copy, or if the page closes during the first save; that someone else who
uses this browser may be able to open a kept copy; and that Help is closed
before saving (CORE-11.A16). No decision on `main` is superseded: A10 as the
close at 300c3f17 had it was pushed on the branch and never reached `main`. This
entry keeps it: that first draft is the one above, and the wording it chose is
the one above without the sentence 3c44b471 added and with the two phrases
CORE-11.A14 gives as "Was".
**Assumption:** CORE-11.A11 — while the version is awaited, About shows the
build alone, "This is build …". First draft: the words for a version not known,
with "or not finished" and the advice to reload. Changed because nothing is
wrong yet, so there is nothing to mend. Accepted by the owner on 28 Dec 2026, at
3c44b471, and unchanged since; a later change to the sentence goes back to him —
undo: `versionWords` without `waiting`.
**Assumption:** CORE-11.A12 — when the version cannot be found, About's advice
puts the work first. First draft: "Save your project, then reload the page to
check." Now: "When you have finished working, save your project and export
anything you need, then reload the page to check. A reload closes your project,
and clears what a saved project does not keep, including the page title and
language you set for Export HTML, and the steps you could undo or redo." Changed
because a saved project does not hold an exported page's title and language, nor
the steps, so the first advice could lose them. Accepted by the owner on 28 Dec
2026, at 3c44b471, in the words given here as "Now". Their first sentence
changed after that, and he accepted it as CORE-11.A15; the rest is unchanged —
undo: other accurate words of the owner's that still tell the reader to close
Help before saving and to confirm the files before reloading, not the first
draft.
**Assumption:** CORE-11.A13 — every late end of the wait for the version,
whether found, not found or timed out, is announced politely in Help's own
status region. First draft: the version not found alone. The landing's first
review already named three such ends, a request that fails, one that times out
and another build's answer, each leaving no number; announcing a number that is
found, too, is this stage's own choice. Changed because About's words change at
each of those ends, and an author who cannot see the change should hear it
whichever it is. Accepted by the owner on 28 Dec 2026 — undo: in `heard.ts`,
announce only when the version is not found.
**Assumption:** CORE-11.A14 — two phrases of the notice's last paragraph changed
after the owner accepted it (50458a5c). Was: "unless it is open in another tab."
Now: "unless another tab is using or checking it." Was: "Discard removes the
saved session, and a newer copy replaces it, but data from its pictures may
remain in this browser if the browser refuses to delete it." Now: "When Discard
succeeds, it removes the saved session. If it fails, the session may still be
available. After you discard a session or a newer copy replaces it, data from
its pictures may remain in this browser if the browser refuses to delete it."
Changed because Codex's eighth read ran the code and showed that the old phrases
promised more than the browser keeps: a tab only listing the sessions hides them
from another for a moment, and a refused Discard leaves the whole session.
Accepted by the owner on 28 Dec 2026 — undo: other accurate words of the owner's
choosing, not the two phrases as they were.
**Assumption:** CORE-11.A15 — About's advice, when the version cannot be found,
has Help closed before the save and the files confirmed before the reload. Its
first sentence, as the owner accepted it (CORE-11.A12), became: "When you have
finished working, close Help. The Save project shortcut does nothing while Help
is open. Save your project and export anything you need. Once you have confirmed
that the files contain your latest changes, reload the page to check the
version." Changed because following the old words from inside Help could lose
work. Accepted by the owner on 28 Dec 2026, its ending "to check the version"
by a card of its own — undo: other accurate words of the owner's that still tell
the reader to close Help before saving and to confirm the files before
reloading.
**Assumption:** CORE-11.A16 — the notice's sentence on keeping your work has
Help closed first. Was, as the owner accepted it (CORE-11.A10): "To keep your
work, use Save project." Now: "To keep your work, close Help and use Save
project." Changed because following the old words from inside Help could lose
work. Accepted by the owner on 28 Dec 2026 — undo: other accurate words of the
owner's that still tell the reader to close Help before saving.
**Assumption:** CORE-11.A17 — the description of Help's switch for the
single-key shortcuts ends with one more sentence: "Close Help to use these
shortcuts." Added because it said that Save project keeps working, and following
that from inside Help could lose work. Accepted by the owner on 28 Dec 2026 —
undo: other accurate words of the owner's that still tell the reader to close
Help before saving.
**Supersedes:** none
**Reviewed:** CORE-11.A3, CORE-11.A4, CORE-11.A5, CORE-11.A10, CORE-11.A11,
CORE-11.A12, CORE-11.A13, CORE-11.A14, CORE-11.A15, CORE-11.A16, CORE-11.A17
**Deferred:** CORE-11

## 2026-12-28 — PROG-04 — A leaked check line is known by what it says was done
**Decision:** The progress page's test knows a leaked process line by marks of
its own that name no model, not by the second model's name, because that name
changes and some check lines carry none.
**Rationale:** Built in `scripts/publish-progress.test.mjs` alone.
- The marks (`LEAK_MARKS`): the gate is green; Codex has reviewed, reviews or
  approves, whatever its brackets hold; 0 failures, or `npm run check:v4` exits
  0, at the line's end; the `## What to try` section; a line that begins "It
  changes only"; the held lines in the plan's §16. They stand in the test and
  are not read from `progress/process-lines.json`: a test that borrowed the
  page's own patterns could not see one of them stop working.
- The plant, in the test's data only. With the page's three check-line patterns
  dropped, 22 open items showed their check line, 21 naming `gpt-6.3-astra` and
  STACK-10's naming no model; the test passed before the mend and fails after
  it. The true record passes both times.
- Kept as tests: eleven planted lines, each a leak when shown and none when
  hidden, eight of which the old mark missed; every line the page hides in the
  record, 151 today, known by the marks; and the near misses, none a leak. Each
  of the seven marks, taken out, fails a test.
- Codex's three points on this item (named limits at the landing of PLAN-10's
  tenth record slice), each true at source: a check line that names no model,
  and a scope line that does not say "these paths", are now caught; the Intent's
  "Clients see nothing new" is put right.
- One thing the old mark did is given up: a shown criterion that only mentions
  the old model's name is no longer called a leak. It was a false alarm when it
  came (MODEL-01, 2026-12-27).
- Limit: a check line worded in none of these ways would still pass unseen.
- Left open: the item's last two criteria, ticked after the merge (wish
  PROG-04.1).
Undo: revert the commit; the page itself is unchanged by it.
Standards: house conventions, Testing and persistence (a focused test for a
regression; no test deleted, skipped or weakened); 80 characters for Markdown.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — Codex's nineteen points on the ninth record slice
**Decision:** Each of the nineteen points Codex named when the ninth record
slice landed (af7e8a8) is mended, listed for CORE-24's first stage, tracked by a
line or recorded as a limit, because the landing tool asks that each be written
into the record.
**Rationale:** From `LAND-plan-10-record-9.log` in the lane folder, "Named
limits", each checked at source; numbered in its order.
- 1, a standing limit, said once: the landing logs, Codex's reports and the
  owner's cards live in the lane folder, outside the checkout, by
  `verbs/orchestrate.md` rule 1. A reader of the repository alone cannot check
  them.
- 2, the reset's hour. The app's usage reading gives the weekly reset as
  2026-12-31T01:00:00Z (read by the orchestrator at 04:14 on 28 Dec 2026). The
  owner's card says "Thursday's reset"; 31 Dec 2026 is a Thursday, and this Mac
  keeps UK time, which is UTC in December.
- 3, the ninth slice's brief. Codex read it before its writer started:
  `CODEX-DECISION-decisions-b18-r1.md` in the lane folder, gpt-6.3-astra at max,
  finished 03:59 on 28 Dec 2026; D1, "CHANGE", its corrections put into the
  brief as given. The writer started at 04:01.
- 4, the orchestrator's effort. The app's session tool gives its session
  (claude-fable-5-2) as xhigh, read at 04:17 on 28 Dec 2026. The session opened
  at 12:43 on 27 Dec, and nothing records a change; the setting when the draft
  was written, on 27 Dec, is not proved.
- 5, the owner's review of nineteen reworded check lines: MODEL-01.2.
- 6 and 7, what "all else stands" left standing: the FEAT-10 entry below.
- 8, which criterion compares what: the CORE-24 entry below.
- 9, the lead's speed and the first second in the two measured area cases;
  10, the drag itself in the criterion: mended in `project/items/CORE-24.md`.
- 11, line glow in the still form: listed for CORE-24's stage 1. FEAT-09's
  criterion on the match: the CORE-24 entry below.
- 12, less motion on the shared page, not built yet: mended in the same file.
- 13, the preview's least widths of line and glow, in the question on the match;
  14, when ordinary play resumes after the hold; and, from 10, what is drawn
  during a drag: listed for CORE-24's stage 1, none answered.
- 15, two retired wishes in PLAN-10.4's range: mended there.
- 16, lines past 80 characters: PLAN-10.4, widened by this slice's own.
- 17, WCAG 2.3.2 and 2.3.3: named in this slice's entries and commit message.
- 18, the checker's warnings: the commit message names each one's line:
  CORE-07.3, GATE-01.2, TST-18.2 and GATE-07.2.
- 19, two check statuses in one squash message: LAND-01.5.
Beside them, GATE-01.2 gives the checker's present count of words, 3,386.
Undo: none needed; corrections of fact.
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the author's
preview moving under reduced motion stays the recorded exception to 2.3.3);
record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — CORE-24 — The match up to double speed, criterion by criterion
**Decision:** FEAT-09's criterion on the match now says "in ordinary play up to
double speed", as those of FEAT-02, FEAT-08 and FEAT-10 do, because the owner's
card keeps the match for that play; and FEAT-08's compares two outputs, not
three.
**Rationale:** The entry superseded says that all three criteria compare the
preview, a video and an exported page. Those of FEAT-02 and FEAT-10 do;
FEAT-08's compares the exported page with the preview only. The rest of that
entry stands. FEAT-09's compares all three. The card is the same one, of 27 Dec
2026 (section 17, the bullet on double speed, dragging and jumping, of the
lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md): "Yes, protect those
too (Recommended)"; the file's summary adds "that ordinary play up to double
speed still matches in preview, video and page". The session writing this did
not see the card. FEAT-09's Now says the same; nothing is ticked.
Undo: the old words, if that exception goes.
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the preview's
recorded exception to 2.3.3 stands); record-only; house conventions, 80
characters.
**Supersedes:** 2026-12-28 — CORE-24 — The match holds for ordinary play up to
double speed
**Deferred:** none

## 2026-12-28 — FEAT-10 — Three rings also replace the old cadence
**Decision:** Of stage 1's entry the cadence of the ripple's rings is replaced
as well as their count, because three slower rings in the same total time cannot
keep it; stage 1b's build sets the cadence within that unchanged total.
**Rationale:** Two points of the entry superseded, no more:
- "All else in the entry superseded stands" leaves out what had already been
  superseded in it (`project/decisions-2026-12.md`, about lines 6595 to 6599):
  the feature's id, the settings, three there and four since `rippleWait`, and
  the ripple's wait, "not built" there. Those changes stand.
- The old cadence, two rings started a second at the least size (the same file,
  about lines 5700 to 5702), goes with the count of four. The ripple's total
  time and the scene's timing do not change.
Undo: with the entry "Every ripple has three rings, in the same total time".
Standards: WCAG 2.2 (2.3.2 and 2.3.3: named, neither claimed; the preview's
recorded exception to 2.3.3 stands); record-only; house conventions, 80
characters.
**Supersedes:** 2026-12-28 — FEAT-10 — Three rings replace version 3's count of
four
**Deferred:** FEAT-10

## 2026-12-28 — PLAN-10 — The progress page's leak test joins Phase 8 as PROG-04
**Decision:** The test that no process line leaks onto the client's progress
page becomes the item PROG-04, opening at Routine build, because it knows a leak
by the old second model's name and would now miss one; by the orchestrator,
owner review pending.
**Rationale:** Phase 8, since that phase's items carry the check lines the test
must know. The finding it answers:
- MODEL-01.1 — promoted to PROG-04 — `scripts/publish-progress.test.mjs`, about
  line 395, looks for `gpt-6-astra`, while open items' check lines name
  `gpt-6.3-astra` since 28 Dec 2026. Codex asked that it be a named item before
  it is built.
- Its place, after STACK-10 and before FEAT-01, is this slice's choice: it is
  one small test, nothing waits for it, and the orchestrator may take it sooner.
- Deferred: nothing.
- The authority to plan and execute is the owner's instruction of 24 Dec, quoted
  in "Phase 8, features as modules, opens beside Phase 7"
  (`project/decisions-2026-12.md`).
- This slice's brief was hand-written, and Codex read it first
  (`CODEX-DECISION-decisions-b19-r1.md` in the lane folder, gpt-6.3-astra at
  max): D1, "CHANGE. Grade B is right.", its corrections put into the brief.
Undo: take the item out and file the wish again. Of the entry superseded only
the list of items changes, by PROG-04 added.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — PLAN-10 — One shared limit on flashing joins Phase
8 as CORE-24
**Items:** CORE-24, FEAT-08, LAND-01, MODEL-01, CORE-11, FEAT-04, FEAT-09,
FEAT-10, FEAT-03, FEAT-06, FEAT-02, STACK-10, PROG-04, FEAT-01, CORE-22,
CORE-23, FEAT-05, FEAT-07
**Deferred:** none

## 2026-12-28 — PLAN-10 — Codex's twenty-one points on the flashing plan
**Decision:** Each of the twenty-one points Codex named when the flashing plan's
record landed (ad25ba1) is mended, listed for CORE-24's first stage or tracked
by a line, because the landing tool asks that each be written into the record.
**Rationale:** From `LAND-plan-10-record-8.log` in the lane folder, "Named
limits", each checked at source; numbered in its order.
- Mended in `project/items/CORE-24.md`: 1, the video's speed bound; 4, what
  `lessMotion` does to the camera; 10, whose the treatment of reversals is; 14,
  the second measured case of FEAT-02.2; 19, the open question in its Now.
- Mended in `project/items/FEAT-10.md`: 11, the day reveals joined the limit;
  12, what the held stage 2 branch holds; 20, its next step in one paragraph;
  21, its one long line.
- Listed in CORE-24 under "What stage 1 must settle", none answered: 2, the way
  back of CORE-24.A1, which cannot be used as written until stage 1 gives one
  that works; 3, the camera; 5, a held picture and a change; 6, a held picture
  and a press; 7, the flag; 8, the match up to 2×; 13, the proof's order.
- By an entry below: 9, the three criteria; 15, the count of rings.
- 16, how the plan was made. The log beside each report gives the model and the
  effort, whatever the blind draft's own foot says: the draft and both reviews
  ran on gpt-6-astra at max, on 27 Dec 2026, started at 12:53, 18:59 and 19:08.
  That is before MODEL-01's merge, at 02:21 on 28 Dec. The effort of the
  orchestrator's own draft (Claude Fable 5.2) is not shown, and the orchestrator
  does not know its setting.
- 17, the same sentence in `project/architecture.md`: CORE-24.2, widened.
- 18, standards: "At the limit a sequence softens, never slows" leaves out
  Nielsen's rule 1, visibility of system status, which CORE-24.A1 leaves unmet
  until the author is told: CORE-24.1.
- 21, the long one-line entries: PLAN-10.4, widened.
Undo: none needed; corrections of fact.
Standards: record-only; Nielsen rule 1 (not met yet, as above); house
conventions, 80 characters.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — CORE-24 — The match holds for ordinary play up to double speed
**Decision:** The criteria of FEAT-02, FEAT-08 and FEAT-10 that the preview, a
video and an exported page match now say "in ordinary play up to double speed",
because the owner's card on flashing keeps the match for that play.
**Rationale:** His card of 27 Dec 2026, by 20:39 (section 17, fourth bullet, of
the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session
writing this did not see the card): "Yes, protect those too (Recommended)". The
file's summary says the card said "that ordinary play up to double speed still
matches in preview, video and page". The label and the card's other words are in
"Protected above double speed and after jumps". Nothing else in the three
criteria changes, and none is ticked.
Undo: the old words, if that exception goes.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — FEAT-10 — Three rings replace version 3's count of four
**Decision:** Of stage 1's entry, which gives the ripple version 3's shapes, the
count of rings alone is replaced: three, not four, because the owner chose three
by card and the entry that records it names nothing it supersedes.
**Rationale:** His answer is in "Every ripple has three rings, in the same total
time". All else in the entry superseded stands. The code draws four until stage
1b lands.
Undo: with that entry's.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-24 — FEAT-10 — Stage 1's ripple and glow built, not in
use yet
**Deferred:** none

## 2026-12-28 — PLAN-10 — Fable's 70% also stands in the waiting entry
**Decision:** Where the waiting entry says that nothing new starts once Fable
alone passes 60%, the figure is 70% until 01:00 on 31 Dec 2026 and 60% again
after it, because the owner raised it by card.
**Rationale:** The card is in the entry below, "Fable's limit is 70% until the
reset of 31 December"; a Supersedes line takes one heading, so each entry that
gives the figure has its own. Of the entry superseded only that figure and its
dates change: the hour rule and the stop at 85% stand, and so does "Whose the
two usage limits are", which says where each limit came from and no more.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — PLAN-10 — The orchestrator waits inside the owner's
turn
**Deferred:** none

## 2026-12-28 — PLAN-10 — Fable's limit is 70% until the reset of 31 December
**Decision:** Until 01:00 on 31 Dec 2026 the orchestrator starts nothing new and
asks the owner once Fable alone passes 70%, not 60%; after that reset it is 60%
again, because the owner chose it by card.
**Rationale:** His card of 28 Dec 2026, by 03:00, as it was written down
(section 18 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Raise it to 70% (Recommended)", its
text "Until Thursday's reset only. Work can carry on past 60%, and the full stop
at 85% stays. Cost: less Fable left for your two other projects until then."
(not chosen: "Keep it at 60%"; "Only the 85% stop").
- Of the entry superseded only the figure of 60% and its dates change. The stop
  at 85% of the week, and all else in it that is in force, stand.
Undo: his word; by itself at the reset.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-25 — PLAN-10 — The owner says carry on; building stops
at 85%
**Deferred:** none

## 2026-12-28 — PLAN-10 — The owner keeps the hour rule and accepts two others
**Decision:** The hour rule stands, tonight too; the rule that a changed ground
sends a grade A decision to Codex is accepted; and pull request 315 stands as
merged, because the owner answered so by card.
**Rationale:** Three of his four cards of 28 Dec 2026, by 03:00, as they were
written down (section 18 of the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session writing this did
not see the cards). The fourth, Fable's limit, has two entries above.
- Long pieces tonight: "No, keep the hour rule", its text "Cheapest. Cost: one
  long piece could stop the work until morning, as happened for nearly 7 hours
  last night." It was not the recommended option (not chosen: "Yes, just for
  tonight (Recommended)"; "Yes, from now on"). What "The orchestrator waits
  inside the owner's turn" says of the hour is unchanged.
- Two of the orchestrator's working rules: "Accept both (Recommended)", its text
  "Fewer slips like these two. Cost: an extra Codex read now and then, and more
  handovers between writer chats." (not chosen: "Only the Codex re-read"; "Only
  the writer limit"). It is his review of MODEL-01's "A changed ground sends a
  grade A decision to Codex", and takes the place of "owner review pending"
  there. The other rule, "A writer reads its own context after each part",
  already carries his acceptance.
- Pull request 315: "Let it stand (Recommended)", its text "Nothing changes; the
  record already explains what happened. Cost: none, though it remains an
  exception to the usual checks." (not chosen: "Stand, but not again"). It is
  his review of "How pull request 315 reached main; lines paid", and takes the
  place of "owner review pending" there.
- Not put to him: the nineteen reworded check lines of "Open items' check lines
  name the new second model", which still wait for his review.
- PLAN-10.10 — retired — paid by this entry and the two above.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — The seventh slice's owed lines; LAND-01.3 paid
**Decision:** What Codex named when the seventh record slice landed (a0a5f9b) is
put right here or tracked by a line, and the landing tool's mend is taken as
proved on GitHub, because that landing's log shows it finish.
**Rationale:** From `LAND-plan-10-record-7.log` in the lane folder.
- LAND-01.3 — retired — paid: the log says pull request 318 "is closed already",
  then that PLAN-10 landed as a0a5f9b, the branch gone, the worktree detached at
  origin's main, and "land exit 0".
- PLAN-10.7 — retired — paid by this slice's entries under FEAT-10 and CORE-24.
  Two places had disagreed on which slice it waited for; it was this one.

The other limits, on entries of 28 Dec:
- "A writer reads its own context after each part" says the writer's commit was
  unchanged afterwards. That held when the writer stopped, no longer: 75f35540
  became 3d7827ce at 02:51 on 28 Dec, with `tests/a11y/project.mjs` changed.
- The same entry points to an incident under CORE-11 not yet written: CORE-11.7.
- It does not say which Codex rule the owner accepted with it. It is MODEL-01's
  "A changed ground sends a grade A decision to Codex": PLAN-10.10.
- "Whose the two usage limits are" gives no words for the 60% rule staying. The
  lane's file, section 16, a summary of the card: "The card said the other
  limits stay: nothing new starts and the owner is asked if Fable passes 60%".
- "A home-folder path reached the public record" makes the decision of 2 Oct a
  project-wide habit. It concerned the generated settings alone, and absolute
  paths were added after it.
- That entry's search lists file names, so it cannot show a new match in a file
  that already had one, nor read a commit message: PLAN-10.11.
- It names Codex's read of the seventh slice's brief without its outcome:
  `CODEX-DECISION-decisions-b16-r1.md`, gpt-6.3-astra at max, D1, "CHANGE",
  every correction taken; the path left unchanged, as Codex ruled.
- The lines past 80 characters: PLAN-10.4.
Undo: none needed; corrections of fact.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — FEAT-08 — Stage 2 waits for two named stages
**Decision:** FEAT-08's stage 2 starts once FEAT-10's stage 1b and CORE-24's
last stage, stage 5, are on main, because those now build the two things the
owner said it waits for.
**Rationale:** "Stage 2 waits for the fast ripple and the shared limit", of 27
Dec, left open which item or stage builds the limit. Nothing in it changes; this
names the builders. FEAT-08's Now says so, since `tools/brief.mjs` prints that
part into the stage's brief.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-10, CORE-24

## 2026-12-28 — CORE-24 — Protected above double speed and after jumps
**Decision:** The limit also covers play above double speed, dragging and
jumping: the picture may then be held or shown without added features, a narrow
exception to the brief's rule on what a frame depends on, because the owner
chose it by card.
**Rationale:** His card of 27 Dec 2026, by 20:39, as it was written down
(section 17 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Yes, protect those too
(Recommended)", its text "Cost: the exception to your brief, and authors
skimming at 4x won't see areas and effects." (not chosen: "Don't limit
dragging"; "Full limit up to 4x").
- The file's summary of the card, not its text: it named the exception to
  `project/brief.md` (a frame may also depend on what was just shown); it said
  that a reveal keeps its cover and never shows the whole picture, and that
  ordinary play up to double speed still matches in preview, video and page. The
  file adds that he has therefore accepted that narrow exception.
- The exception. The brief has the scene a pure function of (timelineMs,
  projectState, seed). Ordinary play in one direction at up to 2× keeps those
  three inputs. Fast play, drags, jumps, reversals and edits may hold the
  picture or show it without added features.
- Whose. The protection above double speed and of dragging and jumping, its cost
  and the reveal's cover are the owner's. How reversals and edits are treated,
  the second for which the still form is held, and the one allowance are the
  settled plan's, by the orchestrator; CORE-24's stage 1 settles them.
- The claim, no wider: the preview, a video and an exported page show the same
  thing at the same moment in ordinary play up to 2×. So above 2× the preview no
  longer shows what a video shows, which qualifies his reason of 26 Dec for the
  preview's exception to WCAG 2.3.3; that exception stands.
- `project/brief.md` is unchanged here: CORE-24.2.
Undo: record dragging and jumping as an exception, the person's own hand; or
build the schedule for 4×.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — CORE-24 — At the limit a sequence softens, never slows
**Decision:** Where added features would flash more than three times in a
second, they soften and run together; the lead is not slowed and no scene gets
longer, because the owner chose it by card.
**Rationale:** His card of 27 Dec 2026, by 20:39, as it was written down
(section 17 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Soften it (Recommended)", its text
"Timing stays exactly as the author set it, and no scene gets longer. Cost: in
very quick sequences, separate flashes run together." (not chosen: "Slow the
lead instead").
- It settles what "The owner wants one shared limit on flashing" (26 Dec) left
  open, how a sequence is slowed or softened. His earlier cards had said "slower
  or softer"; this narrows them to softer.
- An author whose sequence is softened should be told. That note has no home
  until FEAT-08's stage 3 brings the panels: CORE-24.1.
Undo: his word.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Assumption:** CORE-24.A1 — until FEAT-08's stage 3 brings the panels, nothing
tells an author that the limit has softened a sequence; a temporary omission, by
the orchestrator, owner review pending — undo: hold CORE-24's last stage until
the note can be shown.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — FEAT-10 — Every ripple has three rings, in the same total time
**Decision:** FEAT-10 gains stage 1b, "Keep a fast ripple within the flash
limit", before its stage 2: every ripple, at every size, has three slower rings
in the time its four take today, because the owner chose it by card.
**Rationale:** His card of 27 Dec 2026, by 20:39, as it was written down
(section 17 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Three rings (Recommended)", its
text "Every ripple gets three slower rings. Cost: ripples no longer look exactly
as they did in version 3, even at normal speed." (not chosen: "Keep four
rings"). The file's summary adds that the card said stops and scene lengths do
not change, and that a moving camera and going back over a ripple are the shared
limit's.
- The claim, no wider: three rings bound one ripple played straight through with
  the view fixed. The rest is CORE-24's.
- The time is kept, not the code as it is: `rippleMs`
  (`src/features/arrival-effects/model/shapes.ts`) multiplies one ring's time by
  the count of rings, so changing the count alone would shorten every ripple.
  The stage makes the total time a value of its own.
- Version 3's look: the item's intent brings v3's ripple, and no criterion names
  its rings. His answer accepts the difference; no criterion is reworded.
- FEAT-10.4 stays open until the stage proves it, and FEAT-10.5 now asks for
  three rings.
Undo: four rings again, the shortest ripples lasting longer.
Standards: WCAG 2.2 (2.3.2, three flashes: one effect meets it at normal speed
only, as before); record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-10

## 2026-12-28 — PLAN-10 — One shared limit on flashing joins Phase 8 as CORE-24
**Decision:** The shared limit on flashing over areas, effects and reveals
becomes the item CORE-24, first in Phase 8's queue and opening at Scoping,
because FEAT-08's stage 2 waits for it by the owner's answer and no item held
it; by the orchestrator, owner review pending.
**Rationale:** Phase 8, since what it limits are that phase's features and what
waits for it is that phase's stage. The findings it answers, each on record:
- FEAT-02.2 — promoted to CORE-24 — nothing holds several areas to three flashes
  a second (WCAG 2.3.2): five in the first second at normal speed, nine at 2×.
- FEAT-03.6 — promoted to CORE-24 — nothing holds a reveal to it: four in a
  second, seven at 2×.
- FEAT-10.2 — promoted to CORE-24 — nothing bounds effects over one another.
Their deadline moves with them: built before an area, an effect or a reveal can
reach a viewer by any route.
- The direction: a schedule prepared when the scene is built, not a guard that
  compares the frames shown. The guard would keep state against the brief's
  mandate, count a moving camera as flashing, and could only hold or skip.
- How it was made, as the model policy's Scoping row asks. Two drafts written
  unread of each other: the orchestrator's (Claude Fable 5.2) and Codex's, whose
  foot says "GPT-6-based Codex", its effort "not exposed to me". The differences
  were settled in writing. Codex reviewed that in two rounds, each foot saying
  gpt-6-astra at max: 3 agree, 4 change, 1 disagree; then 5, 3 and 0. Every
  change was taken. The files are in the lane folder, `*flash-limit*` and
  `CODEX-DECISION-plan-flash-r1.md` and `-r2.md`; the item carries what a
  builder needs of them.
- The limit of the proof: counting events stands in for flashing. No validated
  flash analyser is used, and WCAG 2.3.2 stays unverified beyond the evidence.
- What stands: the author's preview moving under reduced motion (2.3.3), and a
  shared page's viewer who asks for less motion being spared (FEAT-08, 26 Dec).
- Deferred: the ripple's own repair, which needs nothing shared, to FEAT-10's
  stage 1b, built first; the note to the author, CORE-24.1; the brief's
  sentence, CORE-24.2.
- The authority to plan and execute is the owner's instruction of 24 Dec, quoted
  in "Phase 8, features as modules, opens beside Phase 7"
  (`project/decisions-2026-12.md`).
- This slice's brief was hand-written, and Codex read it first
  (`CODEX-DECISION-decisions-b17-r1.md` in the lane folder, gpt-6.3-astra at
  max): D1, "CHANGE", its corrections put into the brief.
Undo: take the item out and file the three wishes again. Of the entry superseded
only the list of items changes, by CORE-24 added; MODEL-01 has shipped since.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-27 — PLAN-10 — The second model's name joins Phase 8 as
MODEL-01
**Items:** CORE-24, FEAT-08, LAND-01, MODEL-01, CORE-11, FEAT-04, FEAT-09,
FEAT-10, FEAT-03, FEAT-06, FEAT-02, STACK-10, FEAT-01, CORE-22, CORE-23,
FEAT-05, FEAT-07
**Deferred:** CORE-24, FEAT-10

## 2026-12-28 — PLAN-10 — Whose the two usage limits are
**Decision:** Of the two limits the waiting entry calls the owner's, stopping at
85% of the week is his; that nothing new starts once Fable alone passes 60%
began as the orchestrator's own addition, because the record of 25 Dec says so.
**Rationale:** Codex named it at the sixth record slice's landing.
- PLAN-10's entry of 25 Dec that holds "Carry on now", in
  `project/decisions-2026-12.md`, quotes his card: "Restarts at once and stops
  at 85% of the week." It lists the 60% rule among "The orchestrator's own
  additions to his word, owner review pending".
- His card of 27 Dec, by 17:44 (section 16 of the lane's
  JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session writing this
  did not see it), then named the 60% rule among the limits that stay.
- Of the entry superseded only that one attribution is replaced; the rest of it
  stands. This entry says where each limit came from, not what either is today.
Undo: none needed; a correction of fact.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — PLAN-10 — The orchestrator waits inside the owner's
turn
**Deferred:** none

## 2026-12-28 — PLAN-10 — A writer reads its own context after each part
**Decision:** Every writer's brief tells it to read its own context with the
app's usage tool after each part and to hand over at 170,000 tokens, because one
went far past its line without seeing it; the orchestrator's rule, accepted by
the owner by card.
**Rationale:** On 27 Dec 2026 a writer of CORE-11's stage 2 was seen at 306,168
tokens, past the 200,000 its brief gave it and the profile's Session line of
300k. It had not noticed.
- Its commit was unchanged afterwards. Whether the commit came before the line
  was crossed is not shown.
- The incident itself is recorded under CORE-11, at that stage's close.
- The two writers since then read 173,996 (the sixth record slice) and 173,346
  (CORE-11's mends).
- His card of 28 Dec 2026, by 03:00, on two of the orchestrator's working rules,
  this one among them, as it was written down (section 18 of the lane's
  JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session writing this
  did not see it): "Accept both (Recommended)", its text "Fewer slips like these
  two. Cost: an extra Codex read now and then, and more handovers between writer
  chats." (not chosen: "Only the Codex re-read"; "Only the writer limit").
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — A home-folder path reached the public record
**Decision:** The path stays as it is until the owner allows a landed entry to
be edited; from now `~/` stands for the home folder in every tracked file,
commit message and pull request, and the whole staged tree is searched before
every landing, because this repository is public; by the orchestrator, owner
review pending.
**Rationale:** Codex named it at the sixth record slice's landing.
- What is exposed: the absolute path of a folder in the owner's home folder,
  account name included, in his typed line of 28 Dec, 02:24, as the entry "The
  orchestrator waits inside the owner's turn" quotes it. The orchestrator had
  told that slice to quote the line word for word.
- It reached main in 747e3430. It is the first path of that account in the
  tracked files, and git's history keeps it, since history is not rewritten.
- The project has written the home directory as `~/` since its decision of
  2 Oct 2026, for the same reason.
- Shortening it to `~/` at the head of main waits for his one-off exception to
  the rule against editing old entries: PLAN-10.8.
- The search is `git grep --cached -l -F '/Users/' --`, with no exclusions, new
  matches told from old ones. The older matches: PLAN-10.9.
- The owner's typed words are kept whole in the lane folder, and a shortened
  copy says that it is shortened.

Also from that landing's report, and on this slice:
- "Record slices may run on a hand-written brief" says that Codex read the sixth
  slice's brief first, and names no report. It is
  `CODEX-DECISION-decisions-b15-r1.md` in the lane folder, 28 Dec 2026,
  gpt-6.3-astra at max: D1, "CHANGE", every correction taken into
  `BRIEF-plan-10-record-6.md` before the writer started.
- This slice's brief was hand-written too, and Codex read it first:
  `CODEX-DECISION-decisions-b16-r1.md`, the same day, model and effort.
- The sixth slice's commit message gives the gate's end as 02:46:44 GMT; the
  tool recorded it at 02:46:03, the later time being when the orchestrator's
  runner finished, so writers are now given the tool's recorded time.
Undo: for the rule, the owner's word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — How pull request 315 reached main; lines paid
**Decision:** Pull request 315 stands on main as merged, outside the landing
tool and with no second model's check before it, because its three dates are
right and Codex, reading it afterwards, found nothing that would stop a landing;
by the orchestrator, owner review pending.
**Rationale:** Read in git and in the lane's files, times GMT.
- Its three commits (25ab6261, 927f468d, 46019211) put right the done dates of
  CORE-19, CORE-20 and CORE-21 to the day each landed. The owner's chat
  "Progress page stuck items" merged it at 18:41 on 27 Dec 2026 (a4b8c0d3, a
  merge commit), not through `tools/land.mjs`, which `verbs/close.md` asks for.
- Whose word, as each commit quotes him: he asked "are the dates accurate?",
  and to the three dates put to him, "Correct and publish". Neither the
  orchestrator nor the session writing this saw that chat.
- Codex read it after the merge (`CODEX-done-dates-a4b8c0d3.md` in the lane
  folder): "Verdict: nothing that would stop a landing", three things to mend:
  - the published page still showed the old dates: it was generated again as
    4.0.0-preview.75 (fec87061) and shows the three;
  - the check was skipped: this entry accounts for it. Each commit says
    "Checked: none — skipped — record only, one date corrected; the owner
    ordered the merge", with no `<step>:` as `project/model-policy.md` asks. The
    right form is "Checked: none — skipped — Record-only: one date corrected;
    the owner ordered the merge". A commit's message cannot be changed;
  - the commits name claude-opus-5-6 without its effort. The app's record of
    that chat showed xhigh when the orchestrator read it on 27 Dec; whether it
    was so at each commit is not shown.

Lines this slice pays, each in the item it names:
LAND-01.4 — retired — paid: both criteria ticked, their evidence in a note.
CORE-21.1 — retired — paid: the item says the report is not to be had.
CORE-19.10 — retired — paid: a dated account under each of the four items.
CORE-19.11 — retired — paid: the effort, as far as shown, in the same notes.
CORE-19.12 — retired — paid: his acceptance of A18 to A20 is in the item.
CORE-20.9 — retired — paid: his acceptance of A25 to A27 is in the item.
CORE-21.2 — retired — paid: his acceptance of A1 to A5 is in the item.
CORE-08.30 — retired — paid: the right form is in a note in the item.
Undo: none needed; the dates are right.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — MODEL-01 — A changed ground sends a grade A decision to Codex
**Decision:** When a fact changes what a grade A decision rests on, the
orchestrator stops and has Codex read that one decision before going on, because
with MODEL-01 it did not; the orchestrator's own rule, owner review pending.
**Rationale:** The lane's `DECISIONS-LOG.md`, grade A, 27 Dec 2026, 19:06.
- Its grade A decisions are to be read by Codex before it acts. MODEL-01's
  writer found the owner's card of 8 Dec, so keeping the change became a new
  grade A decision. The orchestrator let the writer commit at 18:49 and took the
  change to pull request 316 before Codex had read that decision. Codex read it
  afterwards and agreed that the pull request should stand for his informed
  merge. Nothing had merged.
- The rule, in the log's words: "From now, when a fact changes what a grade A
  decision rests on, I stop and have Codex read that one decision before going
  on."
Undo: for the departure, none needed; for the rule, the owner's word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — MODEL-01 — Open items' check lines name the new second model
**Decision:** From 12f52d61 the check is by the model the rules file names, so
the unticked check line of nineteen open items now names `gpt-6.3-astra`; stages
landed before it were checked by the model the rules named then, and stand; by
the orchestrator, at Codex's asking, owner review pending.
**Rationale:** Codex named it at MODEL-01's landing: a check on the new model
cannot meet a criterion that asks for the old one.
- Changed, that one criterion alone, wrapped within 80 characters: A11Y-03,
  CORE-07, CORE-08, CORE-10, CORE-11, CORE-22, CORE-23, EX-01, FEAT-01 to
  FEAT-10 and PRESET-01. PROG-02 has shipped and keeps its line.
- `node --test scripts/publish-progress.test.mjs`: 30 of 30 pass. That test
  knows a leaked check line by the old model's name (MODEL-01.1, still open), so
  the progress data was read as well, built from this slice's files by
  `scripts/publish-progress.mjs` into a folder outside the repository: no item
  shows the check line, and all nineteen have it among their hidden ones.
Undo: put the old name back in the nineteen lines.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — MODEL-01 — The owner's merge replaces his choice of 8 December
**Decision:** The second model is `gpt-6.3-astra` in place of the `gpt-6-astra`
the owner chose on 8 Dec, because he merged pull request 316 himself, told by
card that it replaces that choice; the client, codex, and the effort, max, stand
as he chose them.
**Rationale:** His card of 27 Dec 2026, by 20:39, word for word as it was
written down (the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md,
section 17; the session writing this did not see it): "Yes, I'll merge it
(Recommended)", its text "The rules then match the policy, and landings start
again." (not chosen: "Keep my 8 December choice").
- He merged it at 02:21 GMT on 28 Dec 2026 as 12f52d61, one squashed commit. Its
  tree, 77556bea, is that of 13b475f8, which Codex had approved.
- The merge commit's `Checked:` line says "not yet read", because the tool stops
  for the owner before it writes the approval. The verdict: Codex gpt-6.3-astra
  at max, round 1 of 7, on 13b475f8: "Verdict: approve", "Floor: yes".
- "The second model's line follows the model policy", of 27 Dec, says that this
  replaces the choice but names only PLAN-10 on its Supersedes line; this entry
  gives the missing link. Of REFRESH-512's entry only the choice of model is
  replaced.
Undo: put the old name back by a pull request that he merges.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-08 — REFRESH-512 — Configured as canon asks: the second
check pinned to Codex gpt-6-astra at max effort, the Next review held, the
settings kept until canon's next patch
**Deferred:** none

## 2026-12-28 — PLAN-10 — Record slices may run on a hand-written brief
**Decision:** This record slice and later ones may use a brief written by hand
without asking the owner, as long as only records change and Codex checks the
brief first, because he answered so by card.
**Rationale:** His card of 27 Dec 2026, by 17:44, the label chosen, word for
word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 16; the session
writing this did not see the cards):
"Accept both, and future ones (Recommended)", its text "Later record updates may
also use a hand-written brief without coming back to you, as long as only
records change and Codex checks the brief first. Cost: you see those in the log
rather than being asked." (not chosen: "Accept both, this time only"; "Undo one
or both"). The card said that he still merges MODEL-01 himself.
- The two he accepts, both of 27 Dec: "A fifth record slice on a hand-written
  brief", whose review was pending; and, in "The second model's line follows the
  model policy", that MODEL-01's own check ran on `gpt-6.3-astra`. These are his
  own reviews; no Reviewed line, since that field takes an assumption's id.
- Of the entry superseded only one restriction is replaced, that the exception
  covered that slice alone. Codex read this slice's brief before it started.
- By card in the same round, "Yes, remove it (Recommended)": the folder
  `route-plotter-wt-closes` on this Mac was removed at 17:45 that day.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-27 — PLAN-10 — A fifth record slice on a hand-written
brief
**Deferred:** none

## 2026-12-28 — PLAN-10 — The orchestrator's chat is carried on when it fills
**Decision:** When the orchestrator's chat fills up it goes on in the same chat,
its notes brought up to date and read again, and asks for a new chat only if it
finds it has lost track, because the owner answered so by card.
**Rationale:** His card of 27 Dec 2026, by 17:44, the label chosen, word for
word (the same file and section as the entry above; the session writing this did
not see the cards): "Carry on in the same chat (Recommended)", its text "It
brings its notes up to date, lets the app shorten the chat, re-reads the notes
and goes on. It asks for a new chat only if it finds it has lost track. Cost:
each step in a fuller chat uses more, and some detail that isn't in the notes
can be lost." (not chosen: "Keep asking for a new chat").
- It departs, for this orchestrator, from `verbs/orchestrate.md`, rule 7, in one
  thing: asking him to open a successor, at a phase's close, past 175k tokens
  before a long wait and at the Session line.
- Everything else stands: the notes and the verb read on every wake, before each
  start and after a compaction; reports checked at source; and the whole of "A
  record writer worked past its context line", of 27 Dec, which is about
  writers.
- The verb and the profile are not changed: PLAN-10.6.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — The orchestrator waits inside the owner's turn
**Decision:** The orchestrator waits inside the owner's turn for a piece it
expects to take under an hour, then starts the next itself, and ends its turn
for longer ones, because the owner answered so by card; his limits on usage
stand.
**Rationale:** His card of 27 Dec 2026, by 17:44, the label chosen, word for
word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 16; the session
writing this did not see the cards):
"Yes, for up to an hour (Recommended)", its text "It waits for pieces it expects
to take under an hour, then starts the next one itself. For longer ones it ends
its turn as now. Cost: about 1 point an hour while waiting, so Fable's 60% point
comes sooner." (not chosen: "Yes, however long it takes"; "No, keep ending the
turn").
- Until then it ended its turn rather than wait. That rule lived in the lane's
  log (grade A, 25 Dec 2026, 14:07) and in his standing prompt, not in a
  decision here, so nothing is superseded.
- His typed lines in the orchestrator's chat, from the lane's OWNER-WORDS files.
  27 Dec 2026, 18:41: "Carry on in this chat; I am not opening a successor. My
  latest answers are in section 16 of
  JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md: wait inside this turn for
  pieces you expect to take under an hour, then start the next one yourself;
  when this chat fills up, update your notes, let the app shorten it, re-read
  them and go on. Start with MODEL-01." 28 Dec, 02:24: "Pull request 316 is
  merged and checked. My latest answers are in section 17 of
  ~/Developer/route-plotter-lane/JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md.
  Re-read your notes, then carry on: start the record slice, then CORE-11's
  writer. Your last slices took under 20 minutes, so wait inside this turn for
  each one and start the next yourself."
- 28 Dec, about 02:26: "will you be able to develop through the night? you have
  my permission and I am going to bed. act on your reccomendation when questions
  arise, raise them, and I'll check / verify answers in the morning. crack on as
  best you can". It changes no limit he set by card: building stops at 85% of
  the week, and nothing new starts once Fable alone passes 60%.
- Section 17 also holds three answers of his on flashing. They are in force from
  his answer; the next record slice writes them with the plan they answer:
  PLAN-10.7.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-27 — MODEL-01 — The second model's line follows the model policy
**Decision:** The rules file's "Second model" line names `gpt-6.3-astra` at max,
because the model policy does; MODEL-01's own check before the merge runs on
that model too, because the landing tool reads the line from the branch it
lands, and every other check keeps `gpt-6-astra` until the owner merges; by the
orchestrator, the owner's merge being his review of the line.
**Rationale:** One line of `project/rules.md` changes, and nothing else there.
- The ruling changed. PLAN-10's entry of 25 Dec, named below, has every check
  run `gpt-6-astra` at max until the owner merges this change. This item's own
  check cannot: `begin` in `tools/land.mjs`, which `check` and `land` both run,
  reads `project/rules.md` in the checkout it runs from, and an answer from any
  model but the one named there is not counted. Only that point is superseded;
  the rest of that entry stands.
- Whose word. That change of ruling is the orchestrator's, grade A in its log
  (27 Dec 2026, 13:24), asked for by Codex. The owner accepted it by card the
  same day: "Accept both, and future ones (Recommended)". The card said that he
  still merges MODEL-01 himself.
- What the line held was the owner's choice: by card on 8 Dec 2026, "codex
  gpt-6-astra max" (REFRESH-512's entry of that date), before the policy came
  with pm-skills 5.1.8 on 24 Dec. PLAN-10's entry of 27 Dec, "The second model's
  name joins Phase 8 as MODEL-01", says he has said nothing of this line, and
  the item's first note the same; both missed it. This change replaces that one
  value of REFRESH-512's; nothing else in that entry changes.
- The item's first criterion is reworded, its meaning unchanged: it no longer
  spells out the old model's name. A test of the progress page,
  `scripts/publish-progress.test.mjs`, takes that name in an open item's shown
  criteria for a process line that leaked, so it had failed on main since
  fa8f6114. With the new words, the item still open, 30 of its 30 tests pass,
  where 29 did. The test is not touched; its mark is now the old name:
  MODEL-01.1.
- Left as they are: the profile's Handoff line (PLAN-10.5) and the policy's
  By-task row (REFRESH-517.3).
- The record checker's 13 warnings were on main before this change. Each has its
  line: the rules file's Always section and the app opinion's digest, CORE-07.3;
  `DEV-INFRASTRUCTURE.md`, GATE-01.2; the order of the trajectory's phases,
  TST-18.2; nine paths missing from item files, GATE-07.2.
Undo: close the pull request unmerged; after a merge, put the old name back by
another that he merges.
Standards: record-only; house conventions, 80 characters for Markdown.
**Supersedes:** 2026-12-25 — PLAN-10 — How the orchestrator works on that word
**Deferred:** none

## 2026-12-27 — PLAN-10 — A fifth record slice on a hand-written brief
**Decision:** The exception that lets a brief for PLAN-10 be written by hand
covers this fifth record slice, and this one alone, because `tools/brief.mjs`
still refuses PLAN-10, a closed item; by the orchestrator, owner review pending.
**Rationale:** `verbs/orchestrate.md`, rule 3, makes a brief from that tool's
output. The cause is that of the first four slices, of 25 and 26 Dec: rule 1's
reading is kept, and no item is invented to satisfy the tool. The owner accepted
the fourth's exception by card (the entry below on three rulings); this one he
has not been asked about.
- What the slice holds: this date's entries under PLAN-10, FEAT-08 and FEAT-03,
  the item files and lines they name, and lines owed. No code and no test.
- Grade A in the orchestrator's log (27 Dec 2026, 12:59), checked by Codex
  before the start (`CODEX-DECISION-decisions-b11-r1.md` in the lane folder,
  D5). Undo: do not land the slice.

The record checker's warnings, each with the line that already tracks it, as
contract rule 10 and TRIAL-01.7 ask. It gives 13 where version 4 has been built
and 14 where it has not:
- the rules file's Always section past its guideline, and the app opinion's
  digest past its budget: CORE-07.3;
- `DEV-INFRASTRUCTURE.md` past its budget: GATE-01.2;
- the order of the trajectory's phases, Phase 7 below older ones: TST-18.2;
- item files that name missing paths, nine: CORE-06 two, CORE-09 two, GATE-04
  one, STACK-01 one, STACK-09 three; and a tenth, STACK-09's
  `dist/player/player.js`, where nothing is built: GATE-07.2.
None is left without a line, and none is mended here.
TRIAL-01.7 — retired — paid: it asked the next close to link each warning.
CORE-07.52 — retired — paid: it asked the same of PLAN-10's.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-26 — PLAN-10 — A fourth record slice on a hand-written
brief
**Deferred:** none
