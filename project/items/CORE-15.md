# CORE-15 — Long routes play smoothly in the editor, and the route limit and the file limit agree

## Intent

A long route played jerkily in the editor: about 17 frames a second at 1,000 stops and 10 at 6,500 when CORE-05
timed it (brief 96, 25 Nov 2026), and 16, 14.5 and 7.5 at 1,000, 6,500 and 10,000 stops on main at `fd9300a`
(3 Dec 2026), while a route as large as the model allows could not be opened from a file (wish CORE-05.3). The owner
chose to give this its own item (D228, "Own item later (Recommended)"). An author who builds or opens a long route
should see it play as smoothly as a short one, and a scene at the model's counts should save and open on the file's
stated basis (`src/adapters/io/limits.ts`: ids as the app makes them, texts 40 emoji, scene settings at defaults).
The work goes cause by cause, largest first, each measured on the built page before and after, with the frames drawn
unchanged.

## Acceptance criteria

- [x] On the Mac Pro (Intel Xeon W-3223, 48 GB), by brief 96's method (the built page at 1280 by 800, one route opened by
    Open project and played 5 s from the start, the gaps between the page's own frames): a route of 1,000 stops plays
    at 60 frames a second, its median gap at most 16.8 ms and none over 33.4 ms (D310, the orchestrator's choice,
    listed for the owner's review).
- [x] By the same method, a route of 10,000 stops, the model's limit (`src/core/config/limits.ts`), plain and with every
    stretch wavy, has no gap over 33.4 ms, two of a 60 Hz display's frames (D310, as above).
- [x] The route limit and the file limit agree for counts: a scene at the model's limits (10,000 points, 20,000 lines,
    every look set) saves and opens on the file's stated basis (ids as the app makes them, texts 40 emoji, scene
    settings at defaults; `src/adapters/io/limits.ts`), by a test (`src/adapters/io/project.property.test.ts`).
    Longer texts and ids, which the model allows, are outside that basis (Open question).
- [x] Wishes CORE-04.12, CORE-05.3, CORE-13.5 and CORE-13.6 are each met or retired with a reason on the wish list.
- [x] The frames drawn are unchanged, except where D316 changes how a wavy or randomised line is drawn, by the owner's
    choice (D319): no drawn golden changes, and a frame drawn from what a stage keeps equals a fresh
    one, by a test; the core, the features' model and draw folders and the composer stay pure
    (`src/core/model/purity.test.ts`).
- [x] The gate is green, Codex has reviewed each stage read-only, and the pull request has `## What to try`.

## Now

Updated: 2026-12-04

Next step: None.

Open question: None.

## Context and sources

- `project/decisions.md` — PLAN-8's entry (D228: long routes play jerkily, "Own item later (Recommended)"; D147's
  one named cause), D306 (each line its own samples left to CORE-15), and D310 (this item's floors and stages)
- `project/items/CORE-05.md` — Notes, 2026-11-25, brief 96's stage 4: the method and the first figures
- `project/wish-list.md` — CORE-04.12, CORE-05.3, CORE-13.5, CORE-13.6
- `src/player/compose.ts`, `src/core/timing/timeline.ts`, `src/core/timing/sceneLength.ts` — where a frame builds a
  route's timeline
- `src/core/config/limits.ts`, `src/adapters/io/limits.ts`, `src/adapters/io/project.property.test.ts` — the model's
  limits, the file's, and the test that a full scene saves and opens
- `project/digests/app-opinion.md` — "Rules that bite here": the canvas loop and frames in plain TypeScript, outside
  React
- `reviews/v4-architecture-plan-2026-11-18.md` — names no frame-rate target, so the floors are proposed here

## Notes

- 2026-12-03 — Stage 1, sub-chat 224 (probes in the lane, PROBE-224). Measured on main at `fd9300a`, Mac Pro (Intel
  Xeon W-3223 at 3.5 GHz, 48 GB, Node 24.22.2, headless Chromium 141), brief 96's method rebuilt (its probe was lost
  with the lane on 26 Nov): one route of N stops on a serpentine across the picture, each line to the next stop, saved
  by the app's own Save; Open project, Skip to start, Play, then 5 s of the page's frames. Before: 100 stops 60 frames
  a second (median gap 16.7 ms, worst 16.8); 1,000, 16.0 (66.6, worst 83.4); 6,500, 14.5 (66.7, worst 100.0); 10,000,
  7.5 (133.3, worst 166.7); 10,000 with every stretch wavy, 6.4 (150.0, worst 216.7). A route of 10,000 stops saved by
  the app now opens (CORE-13's limits, D304 and D305): wish CORE-05.3's refusal no longer happens for it.
  `src/adapters/io/project.property.test.ts` proves the full scene's counts save and open on the file's stated basis
  (`src/adapters/io/limits.ts`: ids as the app makes them, texts 40 emoji, scene settings at defaults), not every
  scene the model allows: Codex 224 made a 200-stop route with 100,000-character labels, 20 MB of JSON, past the 15 MB
  file limit; whether that must save is the owner's (Open question). One frame profiled in Node at 10,000 stops (the
  composer with a canvas that draws nothing, so no drawing cost; each module's set-up timed; mean of 20 frames): on a
  scene not frozen (PROBE-224/profile-before.txt), 217.7 ms a frame; one timeline build timed apart 77.6 ms, so the
  two builds a frame (`src/player/compose.ts` :132 and `src/core/timing/sceneLength.ts` :34, wish CORE-13.6) an
  estimated 155 ms (71%); the markers' evaluation 26.4 ms (wish CORE-04.12), the labels' 11.5 ms, the line's 10.2 ms,
  the lead's 1.0 ms. On a scene frozen through, as the editor holds it and as the after run was (sub-chat 225,
  PROBE-225/profile-before-frozen.txt), 236.3 ms; one build 86.7 ms, two an estimated 173 ms (73%); markers 30.5 ms,
  line 12.5 ms, labels 12.5 ms, lead 1.0 ms. Built: `routeTimeline` (`src/core/timing/timeline.ts`) keeps a route's
  timeline while the route is the same object frozen through (the editor's store freezes every project,
  `src/editor/store/own.ts`) and the aspect the same, in a WeakMap, no clock read (a timeline is data built from the
  model: maps and lists, no function); a frame hands its
  timelines to `contentEndMs`, so a route not frozen is built once a frame. Tests: `src/core/timing/timeline.test.ts`
  and `src/player/composeOnce.test.ts` (built once a frame; once while unchanged; the same frames frozen or not, in
  any order of times); four plants each red alone (PROBE-224/plants.txt). After: 1,000 stops 60 frames a second (16.7,
  worst 16.8); 6,500, 58.0 (16.7, worst 33.4); 10,000, 33.1 (33.3, worst 50.1); 10,000 wavy, 33.0 (33.3, worst 66.7).
  In Node at 10,000 stops, frozen (PROBE-224/profile-after.txt), a frame is now 52.0 ms, against 236.3 frozen before:
  the markers' evaluation 27 ms, the labels' 11 ms, the line's 10 ms (wavy: the lead's 15 ms); sub-chat 225's rerun
  gave 52.6. Wish CORE-13.6 is met by this stage (retired at the close). Stages proposed, one cause each, largest
  first (D310): 2, the markers' and labels' set-up kept for an unchanged timeline (CORE-04.12); 3, what is left,
  profiled in the page (the line's evaluation, the wavy lead's, the canvas's own drawing), to the 10,000-stop floor;
  4, each shaped line its own samples (CORE-13.5), its frame cost measured, then the four wishes settled and the
  close.
- 2026-12-03 — Stage 2, sub-chats 226 and 229 (probes in the lane, PROBE-226), wish CORE-04.12. Built: the markers and
  the labels each set up what no moment changes (each stop's look, place and course or text, and their timing's passes
  over the points) once for a timeline the core keeps (`routeTimeline`), and keep it in a WeakMap by timeline (plain
  data built from the model and pure functions built from it: each timing's moment, a closure over arrays made once,
  which reads no clock and changes nothing) (`keeper` in `src/core/timing/timeline.ts`) while every value they read
  beside it is the same (`Object.is`, in order: the points, the lines for the markers, and each setting by key,
  `settingsRead`) and was frozen through when kept; anything else is set up each call, as before. No clock is read. A
  moment's own work is a walk over typed arrays, made only when a marker shrinks or a label fades. Tests:
  `src/player/keptSetUp.test.ts` (frames from what is kept equal fresh ones, frozen or not, in any order of times;
  each module equal to a fresh one at every arrival, pause and departure; set up once a route while frozen and
  unchanged, once a frame when not; each setting the two read changed alone, one case a key, from a base evaluated
  just before it on the same kept timeline, at a moment the change shows, the cases checked to cover every key each
  module selects and to change that key alone (a setting that shows only with another has that other in its base: the
  picture under the route's own picture, the line's colour under markers in it, markers in the line's colour under a
  line not vermilion); the points and the lines each changed alone; never served stale; another aspect, with markers
  and labels whose showing hangs on the times, at a moment both differ, set up for its own timeline; a timeline built
  apart for a frozen route, a shape not frozen, or frozen at the top only, read again; the keeper comparing how many
  values it reads, and the settings read by key and in key order; `e996b8f`, Codex 229). Six plants, each red alone
  (PROBE-226/plants.txt): no memo, a key on the timeline alone, the settings left out of the key, unfrozen reads kept,
  and the markers' and labels' moment passes wrong (caught by their own timing tests and four drawn goldens, since a
  kept and a fresh set-up share that code). Planting first showed two of 226's tests blind (the settings test changed
  the points too; the points and lines test changed what did not show): tightened in `bf232ea`. Codex 229 asked for
  the plants guard by guard: six more (P6a to P6e, d as two), each red alone on `e996b8f`: a set-up stored for a timeline
  `routeTimeline` did not make, the frozen check made shallow, the reads' count not compared, a setting's key name
  lost, the keys' order lost, and the timeline left out of the key; against `9b273cf`'s tests four stayed green
  (PROBE-232/plants-on-old-tests.txt), each now caught by a new case. The merge `4cea2f9` keeps git's own title
  without a Verify line, an exception recorded as D313. Measured back to back on the Mac Pro with other chats running
  (load 5.5 to 6.8), each pair twice, the before on a copy of `7ff5e09` (main's code): page, frames a second (worst
  gap), before then after: 1,000 stops 60.0 (16.8) and 60.0 (16.8); 6,500, 57.2 and 58.2 (33.4) then 60.0 (16.8);
  10,000, 31.5 and 32.7 (50.0, 50.1) then 60.0 (16.8); 10,000 wavy, 31.3 and 33.5 (50.1, 50.0) then 60.0 (16.8). Node
  at 10,000 stops, frozen, a frame 52.0 and 54.4 ms before, 18.3 and 17.7 after (markers' evaluation 27.1 to 3.6 ms,
  labels' 10.7 to under 0.05); wavy 66.7 and 66.8 before, 32.4 and 32.0 after, the rest the line's evaluation (10 ms)
  and the wavy lead's (15 ms). The page at 10,000 stops now has no gap over 33.4 ms in this probe, though the Node
  frame wavy is still 32 ms: the page's frame is not yet profiled (stage 3). Sub-chat 226's before-run, on the same
  code with load 27.7, gave 23.1 frames a second at 10,000: compare only pairs run back to back. Wish CORE-04.12 is
  met by this stage (retired at the close). Criteria ticked by D314: 1,000 stops at 60 frames a second, measured on
  main's code (`7ff5e09`, both pairs above, and stage 1's after-run); the file limit's test on main
  (`src/adapters/io/project.property.test.ts`, CORE-13, `3ab748f`); both still under the owner's Open question. The
  10,000-stop floor is met on this branch only, so it stays unticked until it merges.
- 2026-12-03 — Stage 3, sub-chat 237 (probes in the lane, PROBE-237), measured only, nothing built. On main at
  `1d7a9da` (stages 1 and 2 merged), the Mac Pro, by the same method and probe as stage 2 (PROBE-226's, copied in for
  the run and removed after), three page runs back to back at 23:14-23:17 UTC; the load average was waited for until
  under 3 (2.62 at 23:14:30) but rose with other chats running, 3.1 to 4.8 across the runs (PROBE-237/loads.txt).
  Page, frames a second (median gap, worst gap), the same on each of the three runs: 100 stops 60.0 (16.7, 16.8);
  1,000, 60.0 (16.7, 16.8); 6,500, 60.0 (16.7, 16.8); 10,000, 60.0 (16.7, 16.8); 10,000 wavy, 60.0 (16.7, 16.8);
  each 300 or 301 gaps, the clock moving 0:00 to 0:05 and Pause shown (PROBE-237/page-1.txt to page-3.txt). The
  10,000-stop floor (no gap over 33.4 ms, plain and wavy, D310) is met on every run, so its criterion is ticked by
  D314, still under the owner's Open question; nothing is left to build for it. One frame profiled in Node at 10,000 stops, frozen, twice
  (PROBE-237/profile-1.txt and profile-2.txt): plain 15.8 and 16.3 ms (the line's evaluation 8.9 and 9.3 ms, the
  markers' 2.8 and 3.1, the lead's 0.7); wavy 30.6 and 31.0 ms (the wavy lead's 15.1 and 14.8 ms, the line's 9.3 and
  9.2, the markers' 3.0 and 3.6); the labels' under 0.05 ms. That Node frame is not the page's (no drawing; the page
  measured above gave no gap over 16.8 ms), so the wavy lead's and the line's Node costs are recorded here as an
  observation only; no stage or wish follows from them, since the page meets the floor.
- 2026-12-04 — Stage 4, sub-chats 238 and 239 (probes in the lane, PROBE-238 and PROBE-239), wish CORE-13.5, D316 (the
  owner's choice by card, "Build it, with a memo (Recommended)", superseding D306). Built: each wavy or randomised
  line takes its own samples of its piece of the curve, from its four stops alone, by its own length, at most 1,000
  spaces, 1,001 samples, a line, so its waves stay put when a stop outside its four moves or a line is added beyond
  them (a line added at either end of the route gives the old end line a new neighbour, so that one line may change);
  shaped lines leave the shared 50,000 budget, plain lines keep it; a memo keeps each shaped line as drawn while its
  four stops, look, direction and the aspect are the same (`src/core/timing/shape.ts`). The memo is its own, not the
  timeline keeper's: it also keeps a frozen line in a route the core keeps no timeline for, or drawn by a direct
  `composeTimeline` call; a WeakMap keyed on frozen lines, it holds nothing longer than the line and compares what it
  reads by value, so a kept line equals a fresh one. Tests in `src/core/timing/shape.test.ts` (238's six; seven for
  the memo: kept equals fresh, a moved stop redraws exactly the lines that read it, a change of look or aspect redraws
  every line, a line not frozen is never kept, and a two-way line walked the other way with its stops swapped, the
  places walked the same but its orientation and seed not, is drawn afresh). Plants P1 to P13, each applied alone on
  the head, are each red (PROBE-239/plants-237b.txt, by plants-237b.py; 239's own run is plants.txt): P3 rewritten so
  it compiles (the run's share shaped, as before D316; 239's P3 failed on a ReferenceError, not on the regression) is
  red on eight, among them the D306 regression's tests (a stop moved two lines on, lines added); P13 (direction left
  out of the memo's key) is red on the new two-way case alone, where 239's run had it green: the four stops' order
  does not imply the direction, since a two-way line's stops swapped and walked the other way give the same places in
  the same order. No drawn golden changes. Node, `composeTimeline` alone timed, on the Mac Pro, back to back with main
  `a2c42c7` (PROBE-239/drag.txt); a "drag" is one stop moved from the same `base` scene each time, so not one
  continuous drag. The final build is passes 3 and 4 (passes 1 and 2 ran before `30cb62e` moved the slice): a drag at
  10,000 wavy stops 88.3 and 95.8 ms, mean about 92.1, against main's 91.5 and 89.7 in the same passes (89.2 to 92.2
  over all four); main's build 99.5 to 102.3; at 1,000 wavy a drag 46.1 and 55.6 ms against main's 70.3 and 69.3; a
  first build (opening) at 10,000 wavy 255.1 and 263.3 ms against main's about 100, the cost D316 accepts. The page
  runs measure playback, not dragging. `b4ce79d` was amended locally before its push: nothing pushed was rewritten,
  but it breaks the no-amend rule; an exception, left as made, with no further rewriting. Wishes settled, their lines
  deleted from the wish list: CORE-04.12 met by stage 2's memo (#209, `2190fbf`); CORE-05.3 met by stage 1 (#208,
  `7ff5e09`: the limits agree, a full scene saves and opens) and stage 3 (#213, `a2c42c7`: 10,000 stops open and play
  at 60 frames a second); CORE-13.6 met by stage 1 (#208: each route's timeline built once a frame); CORE-13.5 met by
  this stage's pull request. The wishes criterion is ticked by D314; the frames criterion is left for the close.
- 2026-12-04 — The close's records, sub-chat 240 (lane `FINDING-240b-core-15-frames-criterion.md`), after #214 merged
  as `707306a`. Sixth criterion ticked (D314): each stage merged by pull request with `## What to try` in its body and
  Verify green, and each reviewed read-only by Codex (gpt-6-astra) to APPROVE on its merged head: stage 1 #208
  (`7ff5e09`, head `2a0eb87`; Codex 224 CHANGES, 225 APPROVE), stage 2 #209 (`2190fbf`, head `08e7047`; 229 CHANGES,
  232 and 233 APPROVE), stage 3 #213 (`a2c42c7`, head `050a99d`; 237 CHANGES, 237b APPROVE), stage 4 #214 (`707306a`,
  head `56f3866`; Verify push 47257444682 and pull request 47257447980 success; 239 CHANGES, 237c APPROVE); main's
  Verify on `707306a`, push run 47260618381: success. Fifth criterion (the frames) left unticked, two facts stated:
  no drawn golden changed in any of the four pull requests' first-parent diffs, a kept frame equals a fresh one by
  test (stage 2's `src/player/keptSetUp.test.ts`, stage 4's memo tests in `src/core/timing/shape.test.ts`) and the
  purity test runs in the v4 Verify lanes; but stage 4 changes how a wavy or randomised line is drawn (D316, the owner's
  choice), so "the frames drawn are unchanged" does not hold for shaped lines, which no golden draws. Whether the
  criterion is met is a ruling, not a tick; so CORE-15 is not closed here.
- 2026-12-04 — Closed (sub-chat 236, records on #218). The fifth criterion amended by D319 (orchestrator 102's ruling
  on lane FINDING-240b, after the owner's D316 card "Build it, with a memo (Recommended)") and ticked (D314): the
  first-parent diffs of #208 (`7ff5e09`), #209 (`2190fbf`), #213 (`a2c42c7`) and #214 (`707306a`) change no drawn
  golden; a kept frame equals a fresh one by test, stage 2's `src/player/keptSetUp.test.ts` and stage 4's memo tests
  in `src/core/timing/shape.test.ts`; the purity test runs in the v4 Verify lanes. Every criterion is now met. The
  owner's two review questions (the floors, D310; the file's counted basis, Codex 224) stay in D310 and the Notes of
  2026-12-03 for his review; they block nothing.
