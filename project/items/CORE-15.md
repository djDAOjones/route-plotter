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

- On the Mac Pro (Intel Xeon W-3223, 48 GB), by brief 96's method (the built page at 1280 by 800, one route opened by
  Open project and played 5 s from the start, the gaps between the page's own frames): a route of 1,000 stops plays
  at 60 frames a second, its median gap at most 16.8 ms and none over 33.4 ms (D310, the orchestrator's choice,
  listed for the owner's review).
- By the same method, a route of 10,000 stops, the model's limit (`src/core/config/limits.ts`), plain and with every
  stretch wavy, has no gap over 33.4 ms, two of a 60 Hz display's frames (D310, as above).
- The route limit and the file limit agree for counts: a scene at the model's limits (10,000 points, 20,000 lines,
  every look set) saves and opens on the file's stated basis (ids as the app makes them, texts 40 emoji, scene
  settings at defaults; `src/adapters/io/limits.ts`), by a test (`src/adapters/io/project.property.test.ts`).
  Longer texts and ids, which the model allows, are outside that basis (Open question).
- Wishes CORE-04.12, CORE-05.3, CORE-13.5 and CORE-13.6 are each met or retired with a reason on the wish list.
- The frames drawn are unchanged: no drawn golden changes, and a frame drawn from what a stage keeps equals a fresh
  one, by a test; the core, the features' model and draw folders and the composer stay pure
  (`src/core/model/purity.test.ts`).
- The gate is green, Codex has reviewed each stage read-only, and the pull request has `## What to try`.

## Now

Updated: 2026-12-03

Next step: stage 2, the markers' and labels' set-up kept for an unchanged timeline (wish CORE-04.12), the largest
cause left (Notes, 2026-12-03).

Open question: Owner: are 60 frames a second at 1,000 stops and no gap over 33.4 ms at 10,000 the floors you want
(D310)? And is the file's counted basis enough, or must a scene with longer texts (a label may hold 100,000
characters) save too (Notes, 2026-12-03, Codex 224)?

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
  `src/editor/store/own.ts`) and the aspect the same, in a WeakMap of plain data, no clock read; a frame hands its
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
