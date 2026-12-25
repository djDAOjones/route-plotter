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

## 2026-12-25 — FEAT-06 — The camera is told how large the picture is placed
**Decision:** Every added scene feature is told how large the background's zoom
places the picture, and the camera divides its reach by it, because without it a
fast lead left the frame once the background was drawn larger.
**Rationale:** Codex's first reading, of 008aa64: on a 1920 by 1080 picture and
frame, with the background at 200 per cent, the camera at 16 times and the lead
at speed 4 from (0.1, 0.5) to (0.9, 0.5), the lead was at x 2112 at 100 ms, off
the frame. The camera could not know: only the core's background is told its own
zoom.

- `placement` joins `AddedSceneInput` (`src/core/feature/contract.ts`): 1 is the
  picture fitted to the frame. `sceneStage` in `src/player/compose.ts` hands on
  what the core's modules, which run first, have given. No core module is told
  it, and no recording changes.
- **For the other features' builders:** a test that makes an `AddedSceneInput`
  by hand now supplies `placement`, 1 where the background's zoom is not what it
  tests.
- Proved through the composer (`src/player/cameraModule.test.ts`), written first
  and seen to fail: Codex's case; then the lead's place on the frame with the
  background at 50, 100 and 400 per cent, the camera at 1, 2 and 16 times, and
  the lead at speeds 0.001, 0.2 and 4 and at the shortest total time, together,
  across, up and aslant, on pictures of three shapes in a 16:9 frame, at eight
  moments of each.
- Not held, and not a fault: a picture drawn past the frame has parts no view
  goes to, since the view stops at the frame's edge (the owner's answer to
  FEAT-08.A2). A lead on such a part is not seen, with a camera or without. So
  the item's criterion "stays in view at every zoom and speed" stays open.

FEAT-06.6 — retired — paid: the camera is told, and its reach allows for it.

Standards: house conventions (a focused test for the fault mended; 80 characters
for Markdown); JSDoc rules 1 and 2; app opinion (no React in the core or the
player).
**Assumption:** FEAT-06.A9 — two shared files and two of the player's tests join
the paths this stage may change (`src/core/feature/contract.ts`,
`src/player/compose.ts`, `src/player/addedFeatures.test.ts` and
`src/player/cameraModule.test.ts`), by the orchestrator, owner review pending —
undo: take out the member and the composer's line, leave the criterion open and
file wish FEAT-06.6 again.
**Supersedes:** 2026-12-25 — FEAT-06 — The lead stays in view; the owner reviews
A1 to A4
**Deferred:** none

## 2026-12-25 — FEAT-06 — The owner reviews FEAT-06.A5 and A6
**Decision:** The lead kept within 0.6 of the way to the view's edge, but for
where the view is held inside the frame, and "Camera movement" kept with the
camera and flattening preview and video alike, stand as built, because the owner
accepted both by card.
**Rationale:** His answer by card in the chat "Questions walkthrough" on 25 Dec
2026, between about 02:00 and 02:10, word for word as that chat wrote it down:
"Accept all three (Recommended)", on one card that described FEAT-06.A5,
FEAT-06.A6 and FEAT-09.A5. Nothing changes in the module.
**Supersedes:** none
**Reviewed:** FEAT-06.A5, FEAT-06.A6
**Deferred:** none

## 2026-12-25 — FEAT-06 — Stage 1 joins the catalogue, its scenes recorded
**Decision:** The camera is in the catalogue and five scenes of it are recorded
through the composer, so stage 1 is whole; the app still refuses a project that
holds one, because opening added features is FEAT-08's stage 2.
**Rationale:** One line in `src/features/catalogue.ts`, in the commit that holds
the recordings, as FEAT-08's scenes test asks. The editor's catalogue has no
place for an added feature yet: that line is stage 3's.

The scenes (`src/features/camera/scenes.ts`): across, a rest, then up; out of a
corner of the picture; the closest zoom at the fastest speed; a fork whose ways
rejoin; and movement off. The line is hidden in them, since what the camera
does is all in each frame's transform. Read before the commit: in all 39 frames
the lead is on screen, at 16 times and 4 widths a second too; two moments of one
rest draw one view; the picture's corner is not left behind; and with movement
off nothing is transformed. No frame gives a report, and no recording of the
core's changed.

Not proved here: that a still view queues no frame (DEF-44.1), and play at
10,000 stops by CORE-15's method. Both need a project with a camera open in the
app (FEAT-06.7).

Standards: house conventions (a recording is read before it is committed);
JSDoc rules 1 and 2; app opinion (no React in the model).
**Supersedes:** none
**Deferred:** FEAT-06

## 2026-12-25 — FEAT-06 — The lead stays in view; the owner reviews A1 to A4
**Decision:** The camera smooths its view less where it would otherwise lose the
lead, and gains a "Camera movement" setting that shows the whole picture and
keeps every zoom, because the owner chose both by card; FEAT-06.A1, A3 and A4
stand, and A2 is for viewers of a shared page alone.
**Rationale:** A read-only review found that the average trails a steady lead
by 300 ms of its travel at every zoom, while half the view shrinks as 0.5/zoom.
Measured on 25 Dec on a 16:9 picture: at 16 times and the usual speed the lead
was 1.9 half-views away going across and 3.4 going up; at 2 times it was lost
from about 0.9 widths a second across. No test asked that it stay in view; one
does now, over zooms 1.01 to 16 and speeds 0.001 to 4, across, up and aslant.

The owner's answers by card in the chat "Questions walkthrough" on 25 Dec 2026,
by 01:47, word for word as that chat wrote them down. To R6, how to keep a fast
lead in view: "Smooth the view less (Recommended)"; "Only when it would
otherwise lose the lead. Cost: sharper camera movement when zoomed in close or
moving fast." (not chosen: "Let the view run ahead"; "Limit the zoom by
speed"). To R3 and A2, a viewer of a shared page who asks for less motion:
"Whole picture, still (Recommended)". To R7, his own editor: "No, viewers only
(Recommended)"; "Your preview always shows the camera, so it matches your
video. Cost: strong movement in your preview even if your computer asks for
less, and the plan must change, since it says the preview obeys." To R8,
version 3's "Camera movement" switch: "Yes, bring it back (Recommended)"; "You
can make a flat video without losing your zooms. Cost: one more setting." To
R5, the paused preview: "Video's view, with help (Recommended)"; "Hidden parts
show faintly, and a switch shows the whole picture so you can reach every stop."
To A1, A3 and A4: "Accept all three (Recommended)". On the notes the tools do
not count, "Accept all seven (Recommended)": one is that the view may start or
stop a little sharply at the frame's edge, to be judged on screen.

R7 changes nothing in the module, which goes by the wish it is handed; R5 and R7
are in the editor's files (FEAT-06.4, FEAT-06.5).

The rest of the review, mended with it. The main head is read from its own path
(`model/headPath.ts`), set up once for a kept timeline: it is the walk's first
unbroken run of lines, and tests hold it equal to `leadAt` every 10 ms over a
pause, a bend, a fork, a rejoin, a loop and a line that takes no time. One
evaluation in Node at 10,000 stops goes from 23 ms to 0.01, which let the window
be sampled each 10 ms, not 50, so a very fast leg no longer jerks. Where the
route ends at a join, settling counts from the main head's own arrival. An
earlier draw at another size or shape changes nothing (UI-06.11).

A camera just added shows the whole picture until it has a route (FEAT-06.2).

Not held: a background zoom above about 167 per cent makes the view smaller than
the module is told, so a fast lead can still leave it (FEAT-06.6).

Tried in a scratch copy on FEAT-08's composer draft (e36cea6), not committed:
the lead stayed between the middle and 0.6 of the way to the edge at 16 times
and speed 4, with no reports. Planted faults: nine failed a test each; of three
that did not, none could change an answer, and two showed guards not needed,
now gone. Not run: the gate, a browser, Codex.

Standards: house conventions (a focused test for each new part); JSDoc rules 1
and 2; app opinion (no React in the model).
**Assumption:** FEAT-06.A5 — on each axis the lead is kept within 0.6 of the way
from the view's centre to its edge, which leaves room for its head; nearer the
frame's edge the composer holds the view inside the frame (FEAT-08.A2) and the
lead may come closer to the view's edge: 0.76 of the way at the start of the
scene `out-of-a-corner`. On a wide picture at the usual speed the 0.6 is felt
from about 5 times across and 3 up — undo: another share, `LEAD_WITHIN` in
`src/features/camera/model/camera.ts`.
**Assumption:** FEAT-06.A6 — "Camera movement" is kept with the camera and
flattens the preview and the video alike, where v3 kept it with the export —
undo: drop `movement` from the camera and give the export its own switch.
**Supersedes:** 2026-12-24 — FEAT-06 — Stage 1's module: the view follows the
lead
**Reviewed:** FEAT-06.A1, FEAT-06.A2, FEAT-06.A3, FEAT-06.A4
**Deferred:** FEAT-06

## 2026-12-25 — FEAT-08 — Stage 1 closed: the composer, the scenes test, the ripple's wait and the hidden tint
**Decision:** Stage 1 is complete: the composer binds, ends, evaluates and
draws an added feature only where it is held, one test records each feature's
own scenes, a feature may ask the lead to wait at stops, and a reveal hides the
tint with the picture, because the phase's features need these four from one
place and the owner has answered every question that held one of them.
**Rationale:** It builds what the two entries of 24 December below settled;
where this differs, this is right. The catalogue still adds nothing, so every
recorded frame of the core is unchanged and a person sees nothing new.

The owner's answers, by card in the chat "Questions walkthrough", as that chat
wrote them down (the lane's JOE-ANSWERS-2026-12-24-questions-walkthrough.md and
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session writing this did
not see the cards), each the label chosen, word for word, times local (GMT).
- 24 Dec, by 21:55. To FEAT-08.A1, the order of glows and arrival effects:
  "Beneath everything (Recommended)" (not chosen: "Each route on top in turn").
  To A2, the view kept inside the frame: "Stop at the frame edge (Recommended)"
  (not chosen: "Let the camera go past"). To A3, no picture and no fixed link
  to a stop in an added feature's settings: "Accept (Recommended)", the card
  saying it gets hard to undo once people have saved such projects (not chosen:
  "Allow links to stops"). To A4, A5, A6 and A7: "Accept all four
  (Recommended)" (not chosen: "Step through them").
- 24 Dec, by 21:55. To whether a ripple holds the lead until its last ring has
  gone: "Yes, with a switch (Recommended)", the card saying it would have its
  own switch and would never shorten a longer pause (not chosen: "No wait"). To
  whether the lead's heading may move into the shared core: "Yes, move it
  (Recommended)" (not chosen: "No, keep it apart"); FEAT-03 moves it, and pays
  wish FEAT-08.1. To whether criterion 5 may say height over width: "Yes,
  change the wording (Recommended)" (not chosen: "No, keep the wording"); the
  item's file is changed.
- 24 Dec, by 21:55. To PLAN-10.A1, A3, A4 and A5: "Accept all four
  (Recommended)". They stand in PLAN-10's prose and not as fields, so the
  Reviewed line below cannot name them.
- 25 Dec. To R9, whether a part a reveal hides also hides Darken and Lighten:
  "Yes, hide it too (Recommended)", its text "Hidden parts show nothing at all.
  Cost: a small change in a shared file." (not chosen: "No, leave the tint").
- 25 Dec. To R16, whether a project holds at most 20,000 crowd dots in all, as
  in version 3: "Yes, 20,000 in all (Recommended)", its text "Cost: one more
  check, built with FEAT-08's files." (not chosen: "No overall limit"). It is
  owed by stage 2, before any file can hold a crowd: wish FEAT-08.4.
- 25 Dec. To the seven notes no tool counts: "Accept all seven (Recommended)".
  One is the composer's: the view may start or stop a little sharply at the
  frame's edge, to be judged on screen with FEAT-06.

The tint. In `src/player/compose.ts` the mask's cut, and the colour laid behind
it, follow the `backgroundEffects` layer and no longer the background's, so one
cut takes both. The background's own drawing is not told of a reveal. It pays
wish FEAT-03.3, which is on FEAT-03's branch and is retired there.

The wait. `pauses` is an optional member of `AddedRouteModel`, asked before a
route is timed, so it is given no timeline (`AddedRouteUntimed`).
- `routeTiming` in `src/player/compose.ts` is the one place a route is timed.
  Frames and the exported page's summary (`src/exported/words.ts`) both use it,
  so the summary names no label the lead is held short of. `summaryOf` takes an
  optional third argument, the catalogue, as `compose` does.
- Each stop takes the longest of its own pause and the waits asked. A wait that
  is not finite, or at a bend, changes nothing; one at the lead's start
  lengthens nothing, since a start's pause is never taken. A longer wait than a
  stop's longest pause (`LIMITS.pauseMs`, 10 minutes) is taken as that, or one
  faulty feature could make the scene endless.
- `pauses` is declared with no `this`, so the composer may know it by its
  identity: the waits are kept under the route's own timeline, by the route and
  each asking feature's id and function, and asked for once while the route is
  the same frozen one. A failure is kept with them, and every frame reports it.
- `src/core/timing` is not edited. The default in `sceneLength.ts` stays, as
  only tests reach it.

The scenes test, `src/player/featureScenes.test.ts`, asks more than the entry
of 24 December said: a scene's name is a file's name and used once in its
folder; a further moment is a time; a scene holds its own folder's feature and
passes the check at Open; a frame that gives any report fails; and a recording
that is no scene's fails, recording or comparing. A feature's line therefore
goes into the catalogue before its scenes, in one commit.

A pin made exact, none weakened: `src/player/keptSetUp.test.ts` counts a marker
as showing only at a scale above 0, since FEAT-10 lists markers at scale 0.

Speed: a frame of 10,000 points is not timed yet; it is timed before the landing.

A fresh reader (Claude Opus) read the stage at a6ee3ca and broke the composer
one line at a time. It found no wrong frame, and two faults, both mended in
670d9c5: the wait had no upper limit, and ten promises of the contract had no
test that would fail, among them the wish for less motion reaching a scene
feature and the lead read through a wait. Each now has one, and sixteen such
breaks each turn a test red.

The review of the paper (the lane's `REVIEW-feat-08-design.md`) is answered but
for its point 9, what an editing overlay reads of added settings, which is
stage 3's. Codex reads the whole stage at its landing.

§16.1 for the one new shared part, `pauses` with `routeTiming`: yes to each but
question 7, answered as for the contracts, on cohesion with the composer; one
optional member more on a route model, five in all.

Standards: house conventions (120 characters for code; a focused test for each
new part); JSDoc rules 1 and 2 (every export says why); app opinion (the player
and the core stay free of React).
**Assumption:** FEAT-08.A8 — a wait that a feature asks for is not counted in
the 24-hour limit on a route's pauses (`routePausesMs` in
`src/core/config/limits.ts`), which holds what an author types; each is held to
the 10 minutes of one pause, so the length stays finite — undo: add the waits
up in `routeTiming` and report the feature that passes the limit.
**Supersedes:** none
**Reviewed:** FEAT-08.A1, FEAT-08.A2, FEAT-08.A3, FEAT-08.A4, FEAT-08.A5,
FEAT-08.A6, FEAT-08.A7
**Deferred:** FEAT-08

## 2026-12-24 — FEAT-06 — Stage 1's module: the view follows the lead
**Decision:** The camera is an added scene feature that keeps a route's id and
one zoom, and its view is the lead's place averaged over the last 600 ms of
scene time, because v3's easing by frame and by wall clock drew one instant
differently. It is in no catalogue yet, so the app does not show it.
**Rationale:** Built on FEAT-08's contract at 5a662ab, which fits: nothing in
its files needs changing. The window is thirteen samples, one each 50 ms, both
ends included, taken through `travellerAt`; the mean is a running one, so a
place that does not change comes back exactly. The composer keeps the view in
the frame (FEAT-08.A2).

The followed route is kept by name (FEAT-08.A3). With none chosen, one that is
gone or one with no points, the view is the whole picture, and not a report: it
is a state an author can be in, for stage 3's panel to say.

Settling: `end` is the window after the main head's last arrival, and not
before `followed(ref).endMs` (FEAT-08.A6). A last pause of 600 ms or more so
adds nothing. At 1 times nothing moves, and no time is added.

v3's tests (`v3/tests/cameraDomain.test.js`): the pins at :273, :305, :324 and
:350 stand inverted, one view whatever was drawn before and at any frame rate.
The flat view at 1 times is written new, since v3 has it as a helper and not as
a test. The pin at :361 (DEF-05) is of zoom at stops, stage 2's. Seven faults
planted in the module each failed a test.

Cost, in Node, one frame's evaluation: 0.2 ms at 100 stops, 1.8 at 1,000 and 23
at 10,000, nearly all of it the core's `leadAt`, asked thirteen times
(FEAT-06.1).

Not proved: the view applied by the composer, a recorded scene, and that a
still view queues no frame in the app; each waits for FEAT-08's next commit.

Asked of the owner in this session's chat, not holding up the build: what a
viewer who asked for less motion sees (FEAT-06.A2).

Standards: house conventions (a focused test for each new part; comments say
why); JSDoc rules 1 and 2; app opinion (no React in the model).
**Assumption:** FEAT-06.A1 — a camera just added looks at 2 times, not v3's 1,
since at 1 adding it would show nothing — undo: the default in
`src/features/camera/model/camera.ts`, free until the camera lands.
**Assumption:** FEAT-06.A2 — a viewer who asked for less motion sees the whole
picture, still, where v3 moved it all the same — undo: drop the test of
`lessMotion` in the module.
**Assumption:** FEAT-06.A3 — a scene lasts until the view has settled, so up to
600 ms longer where the last stop's pause is shorter than that — undo: `end`
gives null, and the view stops just short of the last stop.
**Assumption:** FEAT-06.A4 — the camera has one zoom of its own, which holds
wherever no stop sets another (stage 2) and for a crowd (stage 4) — undo: keep
zoom on the stops alone, as v3, and a crowd's apart.
**Supersedes:** none
**Deferred:** none

## 2026-12-24 — FEAT-08 — Stage 1 built outside the player; four points mended
**Decision:** The shape is built as settled, but for what follows, because a
review of the paper found four gaps two features would fill differently, and
building it found one more. The composer waits for CORE-08's stage 4.
**Rationale:** The review (the lane's `REVIEW-feat-08-design.md`) was checked
against the code. This entry amends the one below, which otherwise stands. The
hardest type, `Values` with an optional key, compiles as settled and changes
no other file.

The review's four points:
- The camera's limit (its A2). Mended as the review says: the view is kept
  inside the frame as drawn at zoom 1, in canvas pixels after the picture is
  placed, not inside the picture, as v3 kept it inside the canvas
  (`v3/src/services/CameraService.js:165`). An axis whose view is as wide as
  the frame, or wider, is centred; `Frame.view` carries the kept centre as
  image fractions. A tall picture and a background zoom prove it.
- `followed(ref)` (its A4). Null wherever `travellerAt` finds no such
  traveller, as the review says. Its `endMs` is not the review's "later of the
  two": it is the followed module's own end when it gives one, else its
  route's lead's end, which is the lead's own case. The route's timeline is
  handed over beside it, so a camera wanting the later takes it in one line,
  while from the later alone it could not tell when a short crowd had ended.
  A cycling part is turned into a time by `contentEndMs` with that one part,
  so `src/core/timing` is not edited.
- The per-feature scenes test (its A5). A feature keeps
  `src/features/<id>/scenes.ts`, exporting `SCENES`: for each a name, a scene
  and any further moments in scene milliseconds, typed by `FeatureScene` in
  the core's contract, which a feature may import. Recordings are
  `src/features/<id>/goldens/<name>.txt`. The mask surface's calls are
  recorded with the frame's. It fails for an added feature in the catalogue
  with no scene or no recording. The type arrives with the test, in the
  composer's commit, as the dead-code check allows no unused type.
- The ripple's wait, if the owner says yes, costs more than one optional
  member. Taken from the review: routes' timelines then come from one function
  in `src/player`, which `src/exported/words.ts` uses too, or the page's
  summary could name a label the scene never reaches; and it hands
  `routeTimeline` a frozen copy kept for each route, or every set-up is built
  again each frame. `src/core/timing` needs no edit. It is still additive.

Found in building:
- An empty `features` is refused, not left out: the store keeps the value it
  checks and not the copy, so the two would differ and an undo step could
  change nothing. It is refused as unknown, by its place, which is what
  `src/adapters/io/classify.test.ts` has held since CORE-03; that test is
  unchanged. A removal therefore drops the key with its last feature.

The review's small points, taken: a scene feature declares no line settings,
which it could never read; an id is one plain word used once across the core's
modules and the added, as they share seeds and travellers' names; a rule may
say `order`; the settings, the core's settings and the shape's lists handed to
a feature are the scene's own objects; declared defaults must pass their own
rules. "Every test of today unchanged" was too much: three pins move, in
`src/adapters/render/scale.test.ts` (the layers, done),
`src/player/compose.test.ts` (the request's fields) and
`src/player/pointOverlays.test.ts` (the catalogue's lists, when `CATALOGUE`
gains its empty `added`). What an editing overlay may read is stage 3's. The
core contract's `stopSettings`, `lineSettings` and `startSettings` stay: the
pauses module and its test, outside the paths, use the first.

§16.1, said in words where "yes" misleads: question 8, duplication is not the
safer choice, since five features would each write the check at Open; question
10, each part is removed with its key, its contract or its layer, and no saved
file holds one before stage 2.

The assumptions stand below as fields, A1 to A5 in place of the list in the
entry below, which the tools do not count (`tools/ledger.mjs` reads the field
at a line's start), A2 to A5 as mended here.

For the owner, asked in this session's chat, none holding up the build: the
ripple's wait; whether the lead's heading moves to the core, for FEAT-03
(FEAT-08.1); whether criterion 5's "width to height" becomes "height over
width"; whether a crowd's share is set at a start on a bend (FEAT-08.2).

Standards: house conventions (an abstraction only for real reuse; a focused
test for each new part); JSDoc rules 1 and 2 (every export says why); app
opinion (the player and the core stay free of React).
**Assumption:** FEAT-08.A1 — two layers are added, `lineEdges` under `lines` and
`arrivalEffects` under `markers`, so that every edge lies under every line and
no route's glow covers another's marker — undo: drop them and draw added
modules before the core's.
**Assumption:** FEAT-08.A2 — the composer, not the camera, keeps a scene
module's view inside the frame as drawn at zoom 1, not inside the picture —
undo: remove it, and hand scene modules the frame's shape.
**Assumption:** FEAT-08.A3 — added settings hold no id and no reference, so no
picture and no stop by reference; a name is text, and its module says what it
does when the thing is gone — undo: allow an optional reference and have the
core's delete clear it, free until the first feature that keeps a name lands,
and after that a step of the save format's version.
**Assumption:** FEAT-08.A4 — a scene module is told when what it follows has
ended (`followed(ref).endMs`), so a camera can settle after a crowd — undo:
drop it; the camera then ends with the lead alone.
**Assumption:** FEAT-08.A5 — one test in `src/player` records the scenes each
feature keeps in its own folder, `src/features/<id>/scenes.ts` — undo: each
feature asks the owner for `src/player/goldens.test.ts`.
**Assumption:** FEAT-08.A6 — `endMs` is the followed module's own end when it
gives one, else its route's lead's end — undo: take the later of the two in
the composer.
**Assumption:** FEAT-08.A7 — an added feature's id is one plain word, used by
no other feature and no core module — undo: widen the pattern in
`src/features/catalogue.ts`.
**Supersedes:** none
**Deferred:** none

## 2026-12-24 — FEAT-08 — Stage 1's shape, settled on paper, not yet built
**Decision:** An added feature's settings live under an optional `features`
key on the scene, a route, a point and a line, checked by a new schema kind and
handed in by whoever reads the catalogue; added modules get their own two
contracts and their own catalogue list, because that leaves every file, frame
and test of today unchanged. Not yet compiled or run.
**Rationale:** Settled from two blind drafts of the same sources at d98d6bc:
Codex's (gpt-6-astra at max, the lane's `DRAFT-feat-08-codex.md`) and three by
Opus helpers with a judge's paper and a checker's 19 corrections. Each point
below was checked against the code by this session (Fable 5.2, xhigh). The
build may still correct it; a correction is a new entry.

Where the drafts differ, and what is taken:
- No feature added. Codex: an empty `features` on every holder. Taken: no key
  at all, and an empty one left out by the check. A required key breaks tests
  outside the paths that build a point by hand
  (`src/core/timing/timeline.test.ts:31`), changes every saved file, and so
  would raise the format's version in stage 1, which is ruled out.
- A point's settings. Codex: `{ stop?, start? }` under each id. Taken: one
  group for each feature on a point, `pointSettings`; whether it means a stop
  or a start is the feature's, and when its part shows is stage 3's.
- A point or line with no key reads as the declared defaults, one shared
  object, so a default is stated once. A feature's point and line defaults
  must therefore mean "nothing set".
- The picture's shape. Codex: a new `widthToHeight`. Taken: `aspect`, height
  over width, the number every core function a module calls already takes
  (`src/core/geometry/units.ts:11`); the comment says which way round.
- Order. The judge: added modules before the core's on a route, so an edge
  falls under its line. Codex: an underlay slot inside each route's lines.
  Taken: neither. The plan's order stands (the core's modules, then added, in
  catalogue order) and two layers are added: `lineEdges` under `lines`, and
  `arrivalEffects` under `markers`. Every edge then lies under every line, as
  a map's casing does, and one route's glow never covers another's marker.
- A marker's size: an added route module may give `markerScales`, by point id,
  from its evaluation. It replaces the marker's own scale, as v3's did
  (`v3/src/services/RenderingService.js:2367`); the first given is kept; none
  given changes nothing. The drawing reads it from the frame.
- Timing. Codex puts a `timing` offer (an intro, and pauses) in stage 1. Not
  taken yet: the intro is the lead's "Starts at" already (the plan, line 321),
  and whether an effect may hold the lead is the owner's, asked below. It
  would be one optional member, so adding it later changes no builder's code.
- The version: stage 2 raises it, as PLAN-10's A4 and the brief say. Stage 1
  writes nothing new into a file with no feature.

The shape:
- `src/core/schema`: a kind `added`, a map from feature id to a group. The
  key may be absent; a present id must be declared, else it is reported as
  unknown by its path; each value is checked and filled as its group, and only
  inside ids that are present.
- `src/core/model/added.ts`, new: `Added`, the declarations by id for route
  and scene features (`settings`, and optional `pointSettings` and
  `lineSettings`, each a group so it can carry rules), and `NO_ADDED`.
  `sceneOf(added)` builds the scene's declaration; `SCENE` is
  `sceneOf(NO_ADDED)`; `checkScene(value, imageIds, added = NO_ADDED)`. One
  new rule: a point's or line's id needs that feature on its route, or on the
  scene for a scene feature.
- `src/core/feature/contract.ts`: `AddedRouteModel<S, P, L, R>` is given its
  own `settings`; `core`, the route's core settings; `route`, the shape and
  timeline with `features` hidden by type; `own.point(id)` and `own.line(id)`;
  `aspect`, `seed`, `scale`; and, for a moment, `timeMs`, `lead` and
  `lessMotion`. `end` is never told `lessMotion`. Optional: `pointSettings`,
  `lineSettings`, `traveller`, `markerScales`. `AddedSceneModel<S, P, R>` is
  given `settings`, `aspect`, `seed`, `scale` and `followed(ref)`, which
  answers only for what `refersTo` names: that route's shape and timeline,
  `point(id)` for this feature's settings there, and `endMs`, when what it
  follows has ended; and, for a moment, `timeMs`, `travellerAt`,
  `contentEndMs` and `lessMotion`. Optional: `pointSettings`, `view`. The Add
  list's groups are the plan's §9: travellers, at stops, background, line,
  view.
- `src/features/catalogue.ts`: `Catalogue.added?`, two ordered lists, and
  `declarationsOf(catalogue)`, which refuses a declaration that repeats an id
  or holds an id or a reference.
- `src/player/compose.ts`: an added module is bound, ended, evaluated and
  drawn only where its id is held. `FrameRequest.lessMotion?` and
  `Frame.markerScales?` are optional, since tests outside the paths build
  both by hand. A scene module's view is kept inside the picture, as v3's was
  (`v3/src/services/CameraService.js:165`), and `Frame.view` carries the view
  as kept.
- `src/adapters/render`: `createRadialGradient` on `DrawContext`; the
  recorder writes its circles and stops.
- `splitLine` copies the line's `features` to both halves.
- Proof: a feature made for the tests in `src/player`, in no catalogue; and
  one test there that composes whatever scenes each feature keeps in its own
  folder, found by a glob, so no feature needs `src/player/goldens.test.ts`.

Assumptions, each with its undo:
- FEAT-08.A1: the two layers. Undo: drop them and draw added modules first.
- FEAT-08.A2: the view kept inside the picture by the composer, not by the
  camera. Undo: remove it, and hand scene modules the frame's shape.
- FEAT-08.A3: added settings hold no id and no reference, so no picture and
  no stop by reference; a name is text and its module says what it does when
  the thing is gone (FEAT-04's release, FEAT-06's route). Undo: allow an
  optional reference and have the core's delete clear it.
- FEAT-08.A4: `followed(ref).endMs`, so a camera can settle after a crowd.
  Undo: drop it; the camera then ends with the lead alone.
- FEAT-08.A5: the test that finds each feature's scenes. Undo: each feature
  asks the owner for `src/player/goldens.test.ts`.

§16.1, for the four new shared parts (the `added` kind with `Added`, the two
added contracts, `markerScales`, the two layers): each answers yes but
question 7, where the first stands on a trust boundary (Open) and the rest on
cohesion with the composer, both to be said in their headers. Optional
members: four on a route model, two on a scene model, two in a declaration,
and `Catalogue.added`, `FrameRequest.lessMotion`, `Frame.markerScales`.

Not this item's, and said to the orchestrator: FEAT-03's angle of view needs
the lead's heading, which is in the lead's own model and not the core's
(FEAT-08.1); the contract hands on the core's own lead moment, so it changes
with it. The paused preview under a reveal or a camera, FEAT-09's line-width
rule and CORE-22's place in the phase are those items' questions.

For the owner: should a ripple hold the lead at its stop until its last ring
has gone, as v3's "Wait during ripple" did? It is asked in this session's
chat; FEAT-10's criterion names "the ripple's wait", and nothing in v4 lets a
feature change the lead's times.

Wishes, new: FEAT-08.1, the lead's heading; FEAT-08.2, a start on a bend has
no stop panel for a crowd's share; FEAT-08.3, an added range narrowed later
has no home. Stage 2's and stage 3's open questions are in the item's Notes.

Standards: record-only; house conventions (80-character Markdown lines, a
wish line for what lies outside the item).
**Supersedes:** none
**Deferred:** none

## 2026-12-24 — CORE-08 — The owner strikes stage 5 and reviews CORE-08.A29 to A35 and CORE-07.A23 to A29
**Decision:** CORE-08's stage 5, Save project, is struck, because CORE-07 built
it and it is in the editor; CORE-08.A29 to A35 and CORE-07.A24 to A29 stand as
built; and CORE-07.A23 is changed, so that "Add route" always shows, all as the
owner answered.
**Rationale:** The owner's answers by card in the chat "Questions walkthrough"
on 24 Dec 2026, as that chat wrote them down (the lane's
JOE-ANSWERS-2026-12-24-questions-walkthrough.md; the session writing this did
not see the cards), each the label chosen, word for word, times local (GMT).
- By 20:51: to whether stage 5 is struck, "Strike it (Recommended)" (not chosen:
  "Keep stage 5").
- By 21:52: to CORE-08.A30, "Hide everywhere (Recommended)" (not chosen: "Hide
  in exports only"); to A31, "Accept as built (Recommended)", the card saying
  "The size never changes without you choosing it. The wish is closed as done."
  (not chosen: "Set size from the image"; "Accept, but keep the wish"), so wish
  CORE-20.2 stays retired; to A29, A32, A33, A34 and A35, "Accept all five
  (Recommended)", the card saying "All five stay as built and are recorded as
  reviewed by you, including the wider set of files in A34." (not chosen: "Step
  through them").
- By 21:51: to CORE-07.A25 and A27, "Accept both (Recommended)" (not chosen:
  "Ask before deleting"; "Choose nothing after"); to A24, A26, A28 and A29,
  "Accept all four (Recommended)", the card saying "All four stay as built and
  are recorded as reviewed by you. Each has a written way to undo it." (not
  chosen: "Step through them"); to A23, "Always show Add route (Recommended)",
  the card saying "A small change in the next CORE-07 stage. The other add and
  delete buttons stay inside "Scene", so the panel stays short." (not chosen:
  "Accept as built"; "Always show all four").
CORE-07's are recorded here because this lands before CORE-07's next stage, and
the drive starts no new item while so many wait. A23 is the one change to an
earlier entry, CORE-07's stage 5, and the rest of that entry stands; the change
is wish CORE-08.26, for CORE-07's next stage. No code changes with this entry.
Digest rule applied: house conventions, 80 characters for Markdown.
**Supersedes:** 2026-12-24 — CORE-07 — Stage 5: add, move and delete from the outline; Escape keeps the route
**Reviewed:** CORE-07.A23, CORE-07.A24, CORE-07.A25, CORE-07.A26, CORE-07.A27,
CORE-07.A28, CORE-07.A29, CORE-08.A29, CORE-08.A30, CORE-08.A31, CORE-08.A32,
CORE-08.A33, CORE-08.A34, CORE-08.A35
**Deferred:** CORE-07, CORE-08

## 2026-12-24 — CORE-08 — Stage 4: the video's size and what is in it
**Decision:** Video export gains "Video size" presets, a "Text labels" switch
and, when an MP4 is refused for its size, a smaller MP4 or a WebM to press for;
the preview is white behind the route, because an author must see the video they
will get, and a refusal must lead to one they can have.
**Rationale:** What was built, by file.
- `src/features/export/model/export.ts` lists the sizes: 1920 by 1080 (16:9),
  1080 by 1080 (1:1) and 1080 by 1920 (9:16). `ExportSection.tsx` beside it
  shows them as one select over Width and Height, with the image's own size
  while the project has one ("as the image") and a typed size as "custom".
- `src/editor/shell/settings.ts` (`videoSizeSettings`) makes the two sides one
  choice: one pick is one undo step, and gives up text refused in either field.
  `src/editor/panels/sections.ts` reads the image's size, and
  `src/features/catalogue.editor.ts` hands both in, as a feature may not reach
  another.
- Text labels is a scene setting, `export.textLabels`, on at first. Off, the
  composer (`src/player/compose.ts`) leaves the labels layer out, so the
  preview, a video and an HTML page all lose them; the words stay in the
  project. The HTML page's data holds none of them (`src/adapters/html/page.ts`)
  and its summary lists none (`src/exported/words.ts`).
- The save format goes to version 3 and the page's shape, `PAGE_SHAPE`, to 2.
  Version 1 and 2 files open with the switch on; the last version 2 golden is
  kept as `src/adapters/io/older/v2-87f78d7.project.json`.
- The preview's box is painted white in its style, with a thin line round it.
  The canvas stays clear, since the browser pack reads its undrawn pixels.
- `src/editor/export/exportJob.ts` answers an MP4 refused for its size with
  offers: the first the browser takes of four smaller sizes of the same shape,
  and WebM at the full size if it takes that. `exporterLogic.ts` says the
  refusal and the offers as one message, and `ExportVideo.tsx` shows a button
  for each. An accepted offer changes that one file, never the project; if the
  size has changed since, it is refused in words; and an offer that comes to
  nothing gives Format back to what the author had chosen. When only WebM can
  be made the refusal says so and advises no smaller size (v3's second dialog);
  when neither can, it does not advise the other format.

An offer still shows once the size has changed, and is refused if pressed: it is
what the refusal above it says, and taking a button away as the author edits
could take keyboard focus with it.
The image's size is scaled, its shape kept, where a video cannot be that large
or small; the choice then reads "(the image's shape)".
Leaving the image out (v3's path-only) stays under one control, "Show image",
which Video export now names in a line of help. Labels have their own switch.
v3's third switch, Camera movement, has nothing to act on until FEAT-06 (wish
CORE-08.24).
Held lines. DEF-58 and DEF-53: a size, Show image or Text labels changed between
two frames is the next video's (`exportJob.test.ts`, with the image and without
it; v3's `exportSizeDuringExport.test.js` is in the tree, and the item's note of
18 December that says it is not is wrong). DEF-99.1: its test stands, unchanged.
REL-725.2: its journey is mended, as said below. INTAKE.17: with Show image off
every place is kept, now read at the three sizes (`exportJob.test.ts`).
Tried by hand in the app's own browser, on the build, on 24 December: the
presets and the image's size each reshaped the preview; Show image off left it
white; Text labels off and on took the labels and brought them back; a 7680 by
4320 MP4 was refused with "Export MP4 at 4000 by 2250" and "Export WebM at 7680
by 4320", the first of which made an MP4 with the project still at 7680 by 4320.
That file was not played.
A review by Claude, read-only, found two blockers, both mended: the offers'
buttons were Carbon's blue on white, 5.0:1 against 7:1 (1.4.6), and a refused
offer left Format at WebM, so that the advice shown made the wrong file. It also
found that an offer refused in its turn offered a WebM at the smaller size, and
a button wider than a narrow panel with large text: both mended.
A second, by the lane's Opus helpers, found no blocker and eleven faults. Ten
are mended: a cancelled offer, or one whose download failed, also left Format
changed; a smaller size was advised where none could be made; the accessibility
coverage did not name the two controls; places were compared at one size only;
the help promised "the routes alone" with labels still drawn; "as the image" was
said of a scaled size; the forced colours choice was not put to the owner (A35);
a type was written twice; v3's tests had no account (the item's note); and some
comments were out of date. The eleventh, an offer that stays after the size
changes, is kept, as said above. A second look at those mends found no blocker
and six slips in tests, comments and this record, all mended. A third, on the
merged tree, found no blocker: no test held that a page's data leaves the labels
out, and a refusal with nothing to offer advised the other format; both mended.
The first whole browser run was red on one fault of the pack's own: two sizes
typed into the select within a second were read as one word. CORE-07's stage 5
landed first and is merged in, both lanes' lines kept; Escape pressed in the
export's own controls still cancels it and does nothing else.
REL-725.2's journey, `export-twice-same-frames`, had failed by chance on GitHub
three times in about 73 runs. The likely cause, found by reading Chromium: it
drew a video's frame as soon as `seeked` came, which can be before the new frame
is in place, so one file's old frame was compared with the other's new one. The
pack's reader (`tests/a11y/project.mjs`, `frameAt`) now draws only once the
browser says the frame asked for is the one showing, and fails in words if it
never comes. The tolerance stays 0, and it asks more than before: with a seek
planted to stop short, both files showed the same old frame, which the old test
would have passed and this one fails. That it cures the chance failure on Linux
is not yet proved: wish CORE-08.25.
What this changes in stage 3's entry of 21 December: a refusal for size now
comes with offers and, where no smaller size can be made, no longer advises one;
the "MP4 resolution too large" dialog held there is these offers; and the
preview is white, not pale grey. The rest of that entry stands. PLAN-10's A4
stands too: this raises the save format for a setting of the core, to 3, and
FEAT-08 raises it once for all the features, to 4.
The abstraction plan's §16.1 for the three new parts with a rule of their own,
its eleven questions in turn. The other new names are pieces of a module that
has its answers already: `BEHIND`, one colour the preview and the video share;
`pictureSizeOf`, a reading beside the panel's others; `smallerSizes` and
`sizeChoices`, pure steps exported for their tests; and `SizeWord`, the kit's
type for a size.
- `videoSizeSettings`. (1) One concept, a video's size as one choice. (2) One
  reason to change, what a pick does to the two sides. (3) A store in, three
  settings out. (4) and (5) The controls need not know of undo or refused text.
  (6) Tested alone. (7) One consumer, `sections.ts`: it stands on cohesion, the
  three settings sharing one count of picks. (8) No copy. (9) One function. (10)
  No flags. (11) Named for what it gives.
- `VIDEO_SIZES` and `videoSizeFor`. (1) One concept, the sizes offered. (2) One
  reason to change, which they are. (3) A picture's size in, a size within the
  limits out. (4) and (5) The section need not know the limits. (6) Pure. (7)
  One consumer, the section: kept from its markup. (8) No copy. (9) Two names.
  (10) No flags. (11) Named for what they give.
- `Offer` on `ExportRefusal`, and the exporter's `accept`. (1) One concept, what
  can be made instead. (2) One reason to change, which are offered. (3) An offer
  in, an export or a refusal out. (4) and (5) The buttons need not know of
  codecs. (6) Tested with stand-ins. (7) Two consumers, the exporter and its
  controls. (8) No copy: it is a start like any other. (9) One call. (10) No
  flags. (11) Named as the act.
None has two answers of "no". §16.4's look back: the kit's `resets`, `inTurn`
and `fitSetting` are each used once more, unchanged and with no flag.
The log is archived to 45, its oldest entry moved word for word, as the owner
asked for at each landing (2026-12-21, CORE-20).
Standards applied, each digest in `project/digests/` by its rule:
- WCAG 2.2: 1.4.6, the offers' words at 7.8:1; 1.4.11, the preview's edge at
  3.3:1 on white; 2.1.3 and 2.5.5, the select, switch and buttons; 3.3.1 and
  3.3.3, the refusal and its offers; and from WCAG itself 1.3.1, 2.4.3, 3.2.2,
  3.3.2, 4.1.2 and 4.1.3.
- Carbon: "Component first" (its select, toggle and tertiary button).
- Nielsen: 1, the preview shows the video; 3, one undo for one pick; 9, a
  refusal says what can be done and does it.
- The app opinion: Line 1, the store the one owner of the project.
- House conventions: Minimal change, Documentation and Testing.
- JSDoc: rules 1 and 2, a doc comment on each export.

**Assumption:** CORE-08.A29 — Text labels goes in now: the item's first
criterion asks for "what to include", wish CORE-04.15 gave the switch to this
item, and the lead's note of 17 December names it; he had not ruled on it then
— undo: take the switch out; a label can still be Off stop by stop.
**Assumption:** CORE-08.A30 — off hides labels everywhere, in the preview, a
video and an HTML page, as Show image does — undo: in exports alone.
**Assumption:** CORE-08.A31 — the sizes are one select, not v3's four buttons,
and choosing an image does not set the size (CORE-20.A6 stands). The owner's
wish CORE-20.2, which he kept, is retired as paid: the image's size is a choice
there — undo: buttons over the same setting; the wish put back.
**Assumption:** CORE-08.A32 — Show image is the one control for leaving the
image out, with a line under Video export naming it — undo: a second switch over
the same setting.
**Assumption:** CORE-08.A33 — an offer sits in the refusal, not in a dialog, and
changes that file only, where v3 changed the project's size too — undo: a
dialog; set Width and Height.
**Assumption:** CORE-08.A34 — criterion 5 is widened by name to
`src/editor/shell/settings.ts`, `previewLogic.ts`, `Preview.tsx` and
`frameLook.css` there, `src/editor/kit/controls.ts`,
`src/features/export/model/`, `src/features/catalogue.editor.ts`,
`src/adapters/html/page.ts`, `src/adapters/io/older.ts` and `older/`, and
`frame.ts`, `words.ts` and `standins.ts` in `src/exported/` — undo: the item
cannot build this stage without them (wish CORE-08.8).
**Assumption:** CORE-08.A35 — the preview stays white with colours forced, as
the video is and as CORE-10.A17 has the exported page — undo: the browser's own
colour.
**Supersedes:** 2026-12-21 — CORE-08 — Stage 3, Export video on the page: Format, progress, Cancel, the download and refusals in words
**Deferred:** CORE-08

## 2026-12-24 — CORE-07 — Stage 5: add, move and delete from the outline; Escape keeps the route
**Decision:** From the outline a person adds and deletes routes and points,
moves both in their order and types a point's place, by keyboard or pointer; and
Escape lets go of the chosen points but keeps their route, because the owner
answered "Keep the route".
**Rationale:** The owner sent Escape to this stage's design (22 Dec 2026, "In
stage 5's design (Recommended)"). Asked on 24 Dec 2026 "What should Escape do to
the chosen route?", he answered, word for word, "Keep the route". Before, the
next click, or Select all then Delete, worked on Route 1 even while Route 2 was
being drawn. Now Escape, and Cmd or Ctrl+click on the only chosen point, leave
the route chosen (`editKeys.ts`, `pen.ts`). The cost, told to him: no key gets
back to "no route chosen", so the grey dots on a chosen route's bends stay on
the picture during Play, never in an export; wish CORE-07.39.
Under the tree, while "Scene" is open or there are no routes, stand a line that
says what is chosen, four buttons ("Add route", "Add point", "Delete point",
"Delete route") and, with one point chosen, "Horizontal position (%)" and
"Vertical position (%)" (`OutlineEdit.tsx`; what they decide is `editNow.ts` and
`placeSetting.ts`, proved without the page). The buttons act on the store's one
selection, never on the row that last had focus, so Delete on a row still does
nothing (CORE-07.A20). On a row Alt with Up or Down moves the route or the
point, in the lists' own words. Each is one undo step.
Wish CORE-07.6's two smaller points are settled too: where points of two routes
lie equally near a click the chosen route's is taken (`hit.ts`), and Select all
names the route where there are several (`words.ts`).
Escape's change uncovered a fault, mended here: on "Move point up" it now only
turns the button off, and the browser takes focus from such a button a frame
later, when the lists' keeper had already looked, so focus was left on the page
(2.4.3). The keeper now looks in the frame, and in the one after (`Lists.tsx`).
Proof on the page, in `tests/a11y/project.mjs`: the state
`outline-place-refused`; the journeys `outline-edit-by-keys` (2.1.1, one Undo
for each edit among it, and 2.4.3), `outline-moves-heard` (4.1.3) and
`outline-edit-by-pointer` (2.5.2); the outline's rows in `list-keys-compose`
(wish CORE-07.29) and the arrows across row 200 in the state
`outline-long-route` (wish CORE-07.30). Four journeys that used Escape to choose
no route reach it another way, each assertion kept:
`edit-keys-on-the-chosen-route`, `move-button-escape-focus`,
`route-order-by-pointer-2-of-2-given-up-and-owed-clicks` and
`point-order-by-pointer`. No fault was planted to see the new journeys red.
Which of v3's outline tests the stage takes (`v3/tests/sceneOutline.test.js` and
`sceneOutlineApp.test.js`, by line), on v4's controls: where a new point goes
follows what is chosen (308), in `editNow.test.ts`; a refused number changes
nothing and is said (App 161), a place off the picture is taken as far as a
project can store one and refused past it (596; App 253, 333), and two decimals
are shown while the exact value stands (App 1245, 1255), in
`placeSetting.test.ts`; deleting what is not chosen keeps the choice (App 759),
in `command.test.ts`. The rest wait for stage 6 or v4's crowds.
The held input UI-06, weighed: J-06, an empty state names the keyboard's way, is
met by the line and "Add route" shown with no routes; C-2, a refused field keeps
its red mark, is met by the kit's own field; the rest are v3's stylesheet and
its crowd fields, not on v4's page.
The abstraction plan's §16.1, for `stepPoint` (`lists/stepPoint.ts`, moved out
of `Lists.tsx`): one concept, a point moved along its run and what happened
said; one reason to change, those words; its contract is a store, an announcer,
a point and a number of places in, its new row out; the caller need know nothing
of runs or refusals; it couples the outline to the lists' words, which is the
point; it is tested without the page; its two consumers are the lists and the
outline; two copies would let the words drift; it is smaller than what it holds;
it takes no flag; it is named for what an author does. `addPointAfter`
(`canvas/commands.ts`) has one consumer and stands on cohesion with the canvas's
other commands. `placeSetting` repeats the small fitting `shell/settings.ts`
keeps private, as that file was another writer's; duplication is the safer here.
Paths beyond criterion 4's `src/editor/outline/**`, named as widened (wish
CORE-07.16): `src/editor/App.tsx` (one line, the announcer, lent by the
orchestrator); in `src/editor/canvas/`, `commands.ts`, `dom.ts`, `editKeys.ts`,
`hit.ts`, `pen.ts`, `words.ts`; in `src/editor/lists/`, `Lists.tsx`,
`stepPoint.ts`, `listLogic.ts`, `rowPress.ts`; in `src/editor/shell/`,
`keys.ts`, `dispatch.ts`, `keydown.ts`; `src/editor/store/command.ts`; their
tests; `tests/a11y/project.mjs` and `project/a11y/coverage.json`; and
`project/decisions-2026-12.md` and `project/archive-index.md`, as
`tools/archive.mjs` moved the log's oldest entry there, which the owner asked
for at each landing (21 Dec 2026, CORE-20).
An Opus review of c381e58 (24 Dec 2026) gave nine findings, each true at source
and each mended: a step in `point-order-by-pointer` that pressed a button no
longer drawn; a refused place's words at 5.0:1, now 7.8:1; the outline's words
heard by no test, so its announcer is now required and `outline-moves-heard`
hears it; Undo proved for the moves and deletes alone, now for each add and a
typed place; "Add point" landing on earlier stops from the eleventh press, now
the nearest free place; a walk of the route at each choice, now kept; five
sentences that still said Escape clears the selection; long lines; and two paths
unnamed here. The first two were also all that CI's run on c381e58 found
(51643211818: 675 browser tests passed, 3 failed, the words measured at 5.00:1).
Its two doubts are met too: `scroll-margin-block` for a control met at the
window's foot, and more space over the editing's first line. A second look at
the mends gave four more, true and mended: two journeys claimed criteria the
catalogue does not let a keyboard journey claim, so the browser run would not
have started; "Add point" after a point far off the picture stacked stops; two
places still said Escape clears the selection; and A26 said "free" too broadly.
The lines over 120 characters this stage did not write are left as they were.
No earlier decision ruled what Escape does to the route, so none is superseded;
two of CORE-12's entries (7 Dec 2026) mention it clearing the selection.
Digest rules applied: WCAG 2.2 (2.1.1, 2.4.3, 2.5.2, 2.5.7, 3.3.1, 4.1.3; 44 px
targets; 7:1 text); Nielsen 1 (the line), 3 (Undo for each) and 9 (a refusal
gives the range), and 5 by Undo in place of a question; house conventions, 80
characters for Markdown and 120 for code; JSDoc on each export; Carbon's Button
and number field on its tokens.
Not confirmed: a real screen reader, touch, Safari and Firefox (A11Y-03).
**Assumption:** CORE-07.A23 — the editing shows only while "Scene" is open, or
with no routes — undo: one condition in `Outline.tsx`
**Assumption:** CORE-07.A24 — the two adds keep focus on their button, and the
new row becomes the tree's tab stop; the two deletes give focus to the next row,
else the one before, else the parent — undo: `showAdded` and `gone`,
`Outline.tsx`
**Assumption:** CORE-07.A25 — the deletes ask nothing first, as Delete on the
picture asks nothing; Undo restores — undo: ask in a dialog
**Assumption:** CORE-07.A26 — "Add point" goes halfway along the line the lead
walks first from the chosen point; with no line onward, 5% right and down of it,
or the nearest place on the picture free of its own route's points; in an empty
route, the middle of the picture — undo: `addPointAfter`, `canvas/commands.ts`
**Assumption:** CORE-07.A27 — "Delete route" on the chosen route chooses the
next, else the one before — undo: `removeRoute`, `store/command.ts`
**Assumption:** CORE-07.A28 — a click equally near points of two routes takes
the chosen route's — undo: the tie in `hitTest`, `canvas/hit.ts`
**Assumption:** CORE-07.A29 — the outline has no Move buttons, which the lists
have; a route already first or last does not move and nothing is said, as in the
route list — undo: add them; announce it in `move`, `Outline.tsx`
**Supersedes:** none
**Deferred:** CORE-07

## 2026-12-24 — PLAN-10 — Phase 8, features as modules, opens beside Phase 7
**Decision:** Phase 8 opens under Current with thirteen items, each one
builder's own folder; one new item, FEAT-08, makes the place added features are
kept, checked and drawn, and edits the save, the player and the panels once for
all of them, so the rest can be built side by side. Because the owner opened
the phase today and main cannot hold an added feature yet.
**Rationale:** The owner's words, typed to lead 5 at about 01:45 UTC on
2026-12-24 (the lane's `JOE-MESSAGE-2026-12-24-0145-turbo.md`): "I open Phase
8, features as modules, today. Write PLAN-8, have Codex check it, and start
every Phase 8 item that does not depend on an unfinished Phase 7 stage. Phase 7
keeps first call on the drive. Phase 9 stays closed." That is the instruction
to plan and execute which `verbs/plan.md` step 5 names.

The ID. His "Write PLAN-8" is the plan of Phase 8. The IDs PLAN-8 and PLAN-9
are spent: both name decisions of November 2026 and shipped lines in
`project/trajectory.md`. So this entry takes the next free number, PLAN-10. It
supersedes no list: no earlier entry listed Phase 8's items as a phase's.

What the review found, each at dec3530:
- `src/core/model/scene.ts` (`ROUTE_SETTINGS`, `SCENE_SETTINGS`) names each
  core module, so a file can hold no other; Open would refuse one as unknown.
- `src/core/feature/contract.ts` has `group: 'core'` alone, and
  `stopSettings`, `lineSettings` and `startSettings` that nothing composes or
  hands to a module.
- `src/player/compose.ts` runs every module on every route; none can be absent.
- `src/editor/panels/sections.ts`, `routeSections.ts` and `stopSections.ts`
  fit settings field by field for the core's modules.
- Two features need what another module works out, and none may import another:
  Line glow needs the part of the line drawn at a moment
  (`src/features/line/model/line.ts`), and pop, grow and pulse change the size
  of a marker only `src/features/markers/draw/markers.ts` draws.
- The architecture plan's §8 counted all this as already there ("The core is
  not edited") and its §19 gave FEAT-01 no core path. So "one folder and one
  line in each catalogue" becomes true only once FEAT-08 is built.
- v3's features that v4 saves and draws with no control: the line's shape, the
  head's size and turn, the size of everything, one line's speed; and with no
  port at all: Auto-position, choosing a picture for a head or a marker, and
  Clear all.
- `src/adapters/render/context.ts` has no radial gradient, which v3's arrival
  glow, reveal and soft edges are drawn with.

The cut. FEAT-01 is cut in four, so that each has one builder: FEAT-08, FEAT-09
(Line glow, with D161), FEAT-10 (Arrival effects) and FEAT-01 (the Add list).
CORE-22 and CORE-23 give the v3 controls above a home. The other seven are the
architecture plan's own. Each item's file names its paths, its stages, and each
shared file with the reason it is touched.

The order, and what waits. CORE-11 and FEAT-04's first two stages need nothing
that is not on main. FEAT-08 starts on the branch core-08/stage-4, not on main:
both write `src/adapters/io/format.ts`, `src/adapters/html/page.ts` and
`src/exported/frame.ts`. It needs nothing that stage does, but it lands after
it, and so does all that stands on it. FEAT-09, FEAT-10, FEAT-03, FEAT-06 and
FEAT-02 start from FEAT-08's first commit; their panels, FEAT-04's too, and all
of FEAT-01 stand on its third stage. CORE-22 and CORE-23 wait for the owner's
word, and CORE-23 lands after CORE-22, since both edit the Lead section. On
unfinished Phase 7 stages wait: FEAT-01's stage 3 (CORE-07's stages 5 and 6),
FEAT-02's stage 4 (CORE-07's stage 5), CORE-11's stage 4 (CORE-07's stage 5,
whose keys and gestures it describes) and CORE-23 (CORE-08's stage 4, CORE-07's
stage 5). FEAT-05 waits for FEAT-04; FEAT-07 for FEAT-05, its stage 2 for
FEAT-02's stage 4 too. CORE-11 lands before FEAT-01, as both edit
`src/editor/App.tsx`. No item needs CORE-10's stages 5 or 6, or DEF-103 to
DEF-106. CORE-07's stage 6 will edit the stop panel (`src/editor/panels/`) that
FEAT-08's stage 3, FEAT-01 and CORE-22 also edit: whichever is built second
starts from the first one's branch.

Landing. FEAT-08 lands before any item that adds a catalogue line. Two such
items never land at once: the second merges main first, and each adds its line
as it merges. A feature may land before the Add list does; its journeys open a
project that already holds it.

Assumptions, each with its undo:
- A1: this plan's ID is PLAN-10. Undo: a new entry under another ID.
- A2: CORE-22 and CORE-23 join the phase, though he did not name them, since v3
  is the measure of what is missing. Neither is built before his word. Undo:
  move their lines to Next.
- A3: FEAT-01 is cut in four. Undo: fold FEAT-08 to FEAT-10 back into it.
- A4: the save format's version goes up once, in FEAT-08, and not again for
  each feature: an older preview meets either the newer version or a feature it
  does not know, and refuses both whole. Undo: raise it with each feature.
- A5: an item may be built on another's branch before that lands, so FEAT-04
  and FEAT-06 start earlier than §19 has them. Undo: hold them to §19's order.

Wishes. PLAN-7.2 — promoted to FEAT-01 — its criterion line is now in every
item of the phase. CORE-12.13 — promoted to CORE-22 — the line's shape.
CORE-12.14 — promoted to CORE-22 — the head's controls; its picture half to
CORE-23. CORE-04.14 — promoted to CORE-22 — Auto-position. CORE-13.4 — promoted
to CORE-23 — pictures drawn everywhere. PUB-01.2 — promoted to CORE-11 — the
version shown. CORE-04.16 — promoted to FEAT-10 — sampling inside an effect's
window. CORE-02.1 — promoted to FEAT-04 — how long a crowd repeats. New:
PLAN-10.1, what v3 lets an author do that no item holds. PLAN-6.1 (laps that
vary) stays a wish by his own words. No guarded file needs a change.

Codex (gpt-6-astra, read-only, 2026-12-24) checked commit 88eaacc in two runs.
Its verdict there was CHANGES NEEDED: FEAT-04's first two stages could start as
cut, FEAT-08 and CORE-11 could not. Each of its fourteen findings was checked
against the code, held, and is mended in the items: FEAT-08's paths (autosave's
own check, the panels that draw a section) and its contract (the picture's
shape, less motion passed in, the followed route's whole timeline); CORE-11's
paths, its version and its privacy words; FEAT-03's test file; CORE-23's
background and its catalogue line; FEAT-07's first stage; the stages that wait
for FEAT-08's third; the two pairs that share a file. On the version it asked
for a mark built into the page and the publish paths to go with it; the item
leaves the way to its builder, since the commit built in and compared with
version.json's own needs no change to publishing. Its walk through v3's
controls found ten things with no home. Four joined items (one line's own look,
the reveal's six controls, an area's fill, a hidden crowd); five are wish
PLAN-10.1; a casing and a glow at once is not taken up, since the owner's words
in D161 ask for one edge that softens. The mended items have not been checked
again. Standards: record-only; no digest rule applies.
**Supersedes:** none
**Items:** FEAT-08, CORE-11, FEAT-04, FEAT-09, FEAT-10, FEAT-03, FEAT-06, FEAT-02, FEAT-01, CORE-22, CORE-23, FEAT-05, FEAT-07
**Deferred:** none

## 2026-12-24 — REFRESH-517 — The project takes pm-skills 5.1.8 by the refresh
**Decision:** The project goes from pm-skills 5.1.4 to 5.1.8, build fbc7483, by
the releases' refresh route, because the owner ordered every project upgraded
and 5.1.8 mends the fault for which he held 5.1.7; a close now runs the gate by
`node tools/land.mjs check <ID> --staged`.
**Rationale:** The owner's words, all of 2026-12-23. In canon's request to this
project, which quotes him: "then upgrade all projects". Typed to lead 5, at
about 10:05 UTC: "The refresh's own writes to tools/ and verbs/ have my word."
and "sooner is better please". By card, by 12:36 UTC, on 5.1.7: "Hold for the
mend (Recommended)". By card, by about 23:05 UTC, on 5.1.8: "Yes, between
landings (Recommended)", the card saying "Your hold was for this mend. Lead 5
moves the update from 5.1.7 to 5.1.8, and it goes back to Codex. It changes the
landing tool itself, so it waits for a quiet moment between two landings, and
you're still asked before it merges." So this entry holds no word of his for the
merge: it waits for him.
The refresh ran twice on this branch. The first run took 5.1.7 (canon's tag
v5.1.7, commit ca80af0). Codex reviewed that on 56ba372 and sent it back, and it
never reached `main`. The second took 5.1.8 (tag v5.1.8, commit fbc7483, its
`pm_skills/VERSION` 5.1.8), from a fresh full clone outside the repository, with
`main` at e306a8b merged in first. The Upgrade actions of 5.1.5 to 5.1.8 were
read. The second run's lines, word for word:
"written: 3 replaced (tools/VERSION, tools/brief.mjs, tools/land.mjs)"
"kept by decision: tools/a11y-coverage.mjs (its own line); tools/a11y-report.mjs
(its own line); tools/a11y-run.mjs (its own line); tools/a11y-sample.mjs (its
own line)"
Against `main` the two runs together replace 12 files (the stamp; the tools
brief, drive, harness, land, lanes, migrate and run; the verbs close, drive,
intake and plan) and add `project/model-policy.md`. Each of the 13 is byte-equal
to 5.1.8's, and so is every other installed tool and verb, `AGENTS.md` and
`CLAUDE.md`, but for the two accessibility tools named below. One refresh
straight from 5.1.4, tried on a throwaway copy of `main`, gives the same files.
No file was refused, no settings file changed, and none was edited by hand.
Codex's blocker on 5.1.7: `land` read the gate's recorded run once, before its
waits for the second model and for CI, so a run of the same tree that went red
meanwhile did not stop it. 5.1.8 mends it. In `tools/land.mjs` the record is
read before the waits (lines 1009 and 1010) and again, by `stillGreen` (line
1011), directly before each request that would publish: the arming of a merge
(line 1218), the merge asked for outright (line 1220) and the tool's own push to
`main` (line 1252, the push being line 1253). This project's landings take the
last, since GitHub holds no required checks on `main`. Where the run is gone or
is another, the call stops before that request. Shown here, beyond the reading:
canon's own test of it, run from the clone, passes with 5.1.8's tool, and with
5.1.7's tool put in its place it fails, the item landing; and `land` run with
Git and GitHub stubbed pushes with 5.1.7's text and stops with 5.1.8's, on both
of the routes tried, the push and the arming.
The gap canon leaves, and names in its own wish ONE-GATE.2: a run that removes
the record after that last read, while the push is made, or once GitHub is armed
to merge, is not seen by that call. And an older run that ends green can write
its record back after a newer one failed. The landing under way still stops,
since it asks for the very run its pass names, but a later `check` would take
that older run.
This item's own landing never reaches those reads: a change to `tools/` or
`verbs/` stops at the floor and is the owner's to merge by hand. So `check` is
run again just before that merge.
Codex's eight limits on 5.1.7, in its order. (1) A closed item's brief sent
readers to a line `main` does not have: gone, `tools/brief.mjs` line 77 now
names this branch's history too, where this item's line is. (2) The phase closed
with no recall and no next item: both are below. (3) Archiving put off: done,
the log is at 45. (4) The policy names gpt-6.3-astra and the rules file
gpt-6-astra: still so, wish REFRESH-517.3, the owner's. (5) Claude's effort not
named: named in this close's Verify line. (6) Lines past 80 and 120 characters:
still so in canon's own files, which nobody edits here, and in the lines whose
format is one line. (7) Checker warnings with no follow-up named: named in the
close's message. (8) No tests with the new tools: not this project's to add;
canon tests them in canon, and the refresh installs no test.
The accessibility tools, compared by hand with the pack's at v5.1.8 (wish
REFRESH-503.1), which 5.1.8 does not change: coverage and report are byte-equal;
run and sample are 5.1.4's. The pack's run reads every file's ESLint
configuration in one process, where ours starts ESLint once a file, and both of
the pack's let `A11Y_PORT` through to the run's children: wish REFRESH-517.2.
The model policy is canon's, signed by the owner in canon; nothing is signed
here. It was added because the profile's Harness line names both harnesses. The
checker now warns of a commit that ships an item with no `Checked:` line.
The digest: this project keeps its earlier JSDoc digest, its profile line, its
By-task row and its exceptions; the new one is the owner's (REFRESH-517.1).
The gate's flag is `--staged`, not `--fresh`: `scripts/gate.mjs` reads Git only
to sort the change, from the merge base with `origin/main` to the working tree,
staged files included. `--fresh` stays for what the record cannot see: an
ignored file, an installed package, the browser or the machine.
For the owner, none of it done here: the merge; REFRESH-517.1; REFRESH-517.2;
and REFRESH-517.3, whether the rules file gets the policy's By-task row, `|
briefing a session or second model; any close | project/model-policy.md | 400 |
the owner |`, and which Codex model is meant. No settings step is due: `node
tools/harness.mjs --widen --print` lists nothing to widen, and `node
tools/land.mjs setup`, without `--apply`, says the merge settings are already as
the landing wants them.
The phase closes by rule 11: its one item, this one, is done. The next item is
CORE-19, because it is the first open line of Phase 7, which is already under
way. Recall, local, 7 of 8, the answers made before the result was written: (1)
REFRESH-517, GATE-08, GATE-07 and CORE-12, newest first
(`project/trajectory.md`); (2) this entry, and its why above; (3) three wishes,
REFRESH-517.1 to .3 (`project/wish-list.md`); (4) CORE-19, in Phase 7
(`project/backlog.md`), scored 1, because its item file's Now still waits for a
check and a round that are past: it landed as ffc9255. Repair: wish
REFRESH-517.4.
The log is archived to 45, one entry of 2026-12-17 (CORE-12), as the owner asked
at each landing (CORE-20, 2026-12-21).
Digest rules applied: house conventions (80-character Markdown lines; a wish
line for what lies outside the item).
Added on 2026-12-24, after the merge: the owner approved it by card, by about
00:22 UTC that day, "Yes, merge it (Recommended)". It landed as dec3530, so the
merge no longer waits for him; the three wishes named above still do.
**Supersedes:** 2026-12-09 — REFRESH-514 — The project takes pm-skills 5.1.4 by the refresh route: five tools and the stamp replaced, the record and the settings kept
**Deferred:** none

## 2026-12-23 — PUB-01 — What to try is read from the landing's own message
**Decision:** The publishing step takes "What to try" from each landing's own
commit message, and from its pull request only where the message has no such
section, because GitHub ties no pull request to a squash that `tools/land.mjs`
pushes, so previews lost their steps.
**Rationale:** The criterion: "Each published preview comes with a short list of
what is new and what to try." The step asked GitHub for the pull requests of
each commit. `tools/land.mjs` pushes the squash itself and closes the pull
request unmerged, and GitHub's answer for such a commit is an empty list: read
for b329203, aaae16d and 4cd5d15, and for every other landing by the tool that
was looked at. The first published landing made so was f110ba4 (preview.27, 8
December), whose pull request, #222, had the section. From preview.27 to
preview.65 all but three, 31, 42 and 48, show only the plain default; those
three came through pull requests GitHub merged. Of the other 36, 25 had the
section in the landing's message too, which the step now reads, and four (27,
28, 30 and 34) in the pull request alone; 29, 45 and 54 had none to lose, and
four (32, 33, 40 and 51) were not traced.
The section now ends at the next heading, at the lines on Codex's review, the
proof or the standards, or at a trailer, since the messages often have no
heading after it. An item is a numbered or bulleted line with its wrapped lines,
or a paragraph; before, each line was one item and five the most, so a wrapped
step would have come out in pieces. The newest landing with a section still
wins, and one that says only that nothing is new is an answer.
The list is public, so an item is left out whole when it names what reads as a
path outside the repository or a lane file, or is over 600 characters; control
and hidden characters go; markup stays the words it is. A plain name with no
folder and no number, such as notes.md, cannot be told from a repository file
and would pass.
When and whether it publishes is unchanged. The old and the new code, replayed
read-only on GitHub's own records at the eight landings up to b329203 and at
main's tip then, a034220, gave the same decision, reason and commits nine times
out of nine; the old gave no steps for any of the eight, the new gives 3, 1, 3,
3, 7, 1, 6 and 6 items, newest first.
Tests: eleven new. Ten were red on the old code first; the other holds that an
address, a repository path or a time is not left out. One assertion went, that
seven lines "a" to "g" give five items: it held the rule this entry replaces,
and the most is held by a new test.
Tried again on 24 December, the same way, at the sources of preview.62 to 66,
the newest five: the same decision, reason and commits five times out of five,
and the old code gave the one plain line each of them holds. The new gives 3, 3,
1, 3 and 7 items. At first it gave preview.66 an eighth, the paragraph on who
had reviewed the change: that message begins it "Codex reviewed this change
once", and the section ended only at "Codex reviews this change". It now ends at
either, and at "Codex has not reviewed this"; the test of where it ends was red
on those words first. Of the 32 landings since 18 November whose message has a
section, no other let such a line in.
The owner's review of both assumptions below, by card in the chat "Questions
walkthrough 5" by about 21:47 UTC on 23 Dec 2026, word for word: "Accept all
nine (Recommended)" (not chosen: "Name file from the title"), nine with
CORE-10.A27 and A30 to A35, which the entry on the title box's language records.
The option said: "Recorded as reviewed by you, each with a written way to undo
it. A31 follows your earlier choice that the title isn't saved with the
project."
Found on the way: no page draws the list. It stands in the address's
`version.json` and in the publish's commit message alone (wish PUB-01.7).
Seen in Chromium on a copy of the build, with the eight steps drafted for
CORE-10's stage 4: `version.json` opened by itself at 320 px, text at 100% and
200%, shows all eight whole and does not scroll sideways, but as plain data, not
as a list a screen reader could count; the editor and the progress page neither
ask for that file nor show a step.
Digest rules applied, each digest in `project/digests/`:
- WCAG 2.2 AAA (`wcag-2.2-aaa.md`), the app opinion (`app-opinion.md`), Carbon
  (`carbon.md`) and Nielsen (`nielsen.md`): none applies. No screen, control or
  word of the app changes.
- JSDoc (`jsdoc.md`): rules 1 and 2, on the two exported functions.
- House conventions (`house-conventions.md`): Code style, 120 characters for
  code and 80 for Markdown; Naming, UPPER_SNAKE_CASE for a constant; Minimal
  change; Testing, a focused test for the regression.
- Node (`node.md`): none applies. No version, dependency or script is touched.
**Assumption:** PUB-01.A1 — a preview's list has at most ten items, each whole
and of at most 600 characters: the longest real lists have eight steps, a line
may lead into them, and the longest real step has 417 characters — undo:
`TRY_MOST` and `TRY_LONGEST` in `scripts/publish.mjs`
**Assumption:** PUB-01.A2 — where a landing's message and its pull request both
have the section, the message's is shown, as it is what was checked and landed —
undo: in `tryFromLandings`, ask for the pull request first
**Supersedes:** none
**Reviewed:** PUB-01.A1, PUB-01.A2
**Deferred:** PUB-01

## 2026-12-23 — CORE-10 — Stage 4, Codex round 1: the title box's language
**Decision:** The "Page title" box marks its own text with the language chosen
for it, because Codex found that it stayed marked as English whatever was
chosen, a WCAG 2.2 failure at AA; and the owner has reviewed CORE-10.A23 to A35.
**Rationale:** Codex (round 1, on e2567d7: revise) named one blocker, in its
words: "The editor leaves non-English page titles marked as English." "Assistive
technology cannot determine the title's chosen language when the author reviews
the field. This breaches WCAG 3.1.2, AA."
Mended in `src/editor/export/ExportHtml.tsx`: the box's `<input>` has the
language chosen as its own `lang`. "Another, or several" gives an empty one,
which says that the language is not known, as the exported page does. The label
and the help are the editor's English and carry none. It follows the choice at
once, and is English again when another project is opened. One text is English
whatever is chosen: "Route animation", which the page takes as its own words
(CORE-10.A23), so the box and the file agree. The title is shown nowhere else in
the editor and never spoken in its news: a file is named by its time.
What is claimed on 3.1.2 is claimed for the title box and the exported page, not
for the whole editor. The author's stop labels have no language of their own in
the editor: in the points list, the outline, the box that renames one, the
switches named "Line to" a stop, and the words said as a point moves. The
criterion excuses a proper name, not a label that is a sentence in another
language, and there the editor falls short. That is so since CORE-12 stage 1 and
was not recorded; this stage shows no label in the editor, so it is no new
failure, and it is not mended here. It is now in the coverage's "languages" and
in wish CORE-10.14, with the smallest mend. The choice made here cannot simply
be used there: it is the exported page's, starts as English, is not saved, and
goes back at each Open, so for most projects it would say English of words
nobody has said are English.
Proved: two unit tests on the drawn markup, and the browser journey
`export-html`, which reads the box, its label and its help in the page as each
language is picked, the last choice, Welsh, then English. All were red before
the mend. Four faults planted one at a time: no `lang`; the `lang` on a wrapper,
so that the label and the help took it; and the last choice leaving the
attribute out, each red in Node and in that journey; and "Route animation"
marked as chosen, red in Node alone. Claude's reviewer of the mend found it
holds, and tried 459 pairs of title and choice against `buildPage`: the box and
the file differ only when the title has nothing to see in it. Tried by nobody: a
real screen reader changing its voice, Firefox and Safari.
Codex's ten limits. Two mended: lines over the limit that this branch added, but
for wishes (each one line), the archive index (a tool's) and the coverage's
evidence (one string each); and a false claim, that the ids of pictures chosen
but not drawn "are random and name no file". The editor makes each at random,
but keeps an opened project's as they are, so such an id can hold a name. It is
corrected in the entry below; the same words in "Stage 3: the builder of the
exported page" are superseded by these, and nothing else there is. One is
answered by the owner, below: the sentence on sharing names neither those ids
nor the size of a background that does not show, and he accepted it whole. The
other seven are in wishes CORE-10.11 and CORE-10.13; one of them showed the
entry below to claim Carbon's tokens where lengths are written, now put right.
The owner's answers, by card in the chat "Questions walkthrough 5" on 23 Dec
2026, word for word. By about 21:40 UTC: to CORE-10.A24, "Yes, leave it out
there (Recommended)" (not chosen: "Keep the title in"); to A26, "Accept as built
(Recommended)" (not chosen: "Use v3's short names"); to A23, A25 and A16's true
limit, "Accept all three (Recommended)" (not chosen: "Check pictures fully"). By
about 21:47 UTC: to A28, the sentence on sharing, given in full, "Yes, use these
words (Recommended)" (not chosen: "Make it shorter"); the option said: "A
reviewer checked each part against real exported files and found it all true. If
the Text labels switch goes in, the "Left out" part will also mention labels
when that switch is off."; to A29, "Accept for now (Recommended)" (not chosen:
"Add right-to-left soon"); to A27 and A30 to A35, "Accept all nine
(Recommended)" (not chosen: "Name file from the title"), nine with PUB-01.A1 and
A2, which another branch records. Wish CORE-10.12 asked for these answers and is
closed by them.
No module or export is new, so the abstraction plan's questions do not arise.
Standards applied, each digest by its rule:
- WCAG 2.2: 3.1.2, Language of Parts (AA), from the criterion itself, as the
  digest does not list it, for the title box alone: the editor's stop labels
  fall short of it, as said above.
- The app opinion: Level (an AA failure blocks, so it is mended).
- House conventions: Code style, Minimal change, Documentation (the tie to WCAG)
  and Testing (what stays unproved is named).
- Carbon: "Component first": its text input, which passes `lang` to its box.
- Nielsen, JSDoc and Node: nothing they rule on changed.

**Supersedes:** 2026-12-23 — CORE-10 — Stage 3: the builder of the exported page
**Reviewed:** CORE-10.A23, CORE-10.A24, CORE-10.A25, CORE-10.A26, CORE-10.A27,
CORE-10.A28, CORE-10.A29, CORE-10.A30, CORE-10.A31, CORE-10.A32, CORE-10.A33,
CORE-10.A34, CORE-10.A35
**Deferred:** CORE-10

## 2026-12-23 — CORE-10 — Stage 4: Export HTML in the editor
**Decision:** The editor's Export region gains "HTML page": a title, the
language of the title and labels, a sentence on what a shared file holds, and
"Export HTML", which downloads one page that plays by itself, because an author
must be able to make the page stage 3 can build and must know what they give
away with it; criterion 4 is widened by name to the two files that wire it in.
**Rationale:** What was built, all in `src/editor/export/` unless said.
`htmlExporterLogic.ts` is the rule: a press reads the project, the title and the
language once, before anything is waited for, so that an edit, an Open or a new
title made meanwhile changes nothing in the file; it asks `buildPage` for the
page and hands it to the download Export video uses; it refuses in words; and it
says each piece of news once, through the queue. `playerText.ts` and
`playerFile.ts` load the player's script as the editor opens, keep it, and try
again at a press if that failed. `pageLanguages.ts` is the list.
`ExportHtml.tsx` and `exportHtmlLook.css` draw it.
`src/editor/shell/session.ts` makes the exporter and `src/editor/App.tsx` places
it (+3 lines), outside Export video's controls, whose Escape cancels a video.
The owner's answers it builds on, word for word: the sharing sentence, "Sentence
by the button (Recommended)"; the title, "A Page title box (Recommended)"; the
language, "Ask, in stage 4 (Recommended)"; and, of what stays in the file,
"Accept, and tell author (Recommended)".
What a shared page holds that the sentence does not name, and an author might
not expect: the width and height of a background that Show image leaves out, and
the ids of pictures chosen but not drawn. The editor makes each id at random,
but keeps an opened project's as they are, so one can hold a name. The page also
holds the scene's other settings: colours, sizes, and the video's width, height
and frame rate. The sentence at first said that picture file names are left out.
A picture's own stored details can hold one (a review put one in and read it
back from the page), so that clause is gone (CORE-10.A28).
Two reviews of the first half, Claude's, changing nothing. Logic (three
blockers), each mended:
- An editor the browser had kept could take a newer player and say "complete"
  over a page that could not start; the live site lets a page be kept for ten
  minutes. The page's data now carries a mark for its shape, `PAGE_SHAPE`, and
  so does the player's script. The editor refuses a player without its own mark,
  in words, and the player refuses a page without its own.
- The clause on file names, above.
- A comment of `exporterLogic.ts`, point 11, was made false by this stage's news
  in the same queue, and two of `pageParts.ts` by the page it now hands over.
Accessibility (one blocker), mended: Manx, Cornish and Scots were listed as
"gv", "kw" and "sco", since Chrome has no names for them (WCAG 2.4.6, AA). Every
name is now written in the module. Its two wishes are mended too: the language
chosen wraps in its box at 320 px with text at 200%, and an old "complete" line
goes at each press, so none stands beside a stop.
A third review read those mends and found two faults in tests and comments, none
that an author or viewer meets: the test that holds the mark beside the shape
stayed green when a field of a mark was added or renamed, or an empty field
changed its kind (its scene now has something in every field, and its name says
to give `PAGE_SHAPE` the next number), and two comments were false. It moved
through ten scenes in Chromium by the timeline and the keys, never left to play
on, in this player and in the published one, the same in pixels and words, and
gave `buildPage` 4,000 misshapen scenes: none throws. That last is one of
Codex's limits on stage 3 (`routes: null` threw): the scene is now checked
before it is read.
Two last reviews read the browser run's entries and these records, and found no
fault in the app. Each fault they named is mended: false or incomplete sentences
here, in the accessibility coverage's evidence and in one journey's, and two
journeys whose list of the panel's fields left out all of "HTML page", where
only its title box is no part of them.
The mark is written in two files, `src/adapters/html/page.ts` and
`src/exported/frame.ts`, held equal by a test, as the parts' ids are. Neither
may import the other, and of the folders both may read, `src/core/` and
`src/adapters/render/`, criterion 4 names neither. Lead 5 accepts this.
Codex's other limits on stage 3 (round 2, approve). Mended: a title of invisible
characters (CORE-10.A35). Met by the list, which passes exactly `en` for
English: `EN` and `en-GB`. Missing Supersedes line: this entry's own, below. In
wish CORE-10.11: private-use language tags, and long lines in two records. The
rest were recorded already, in CORE-10.10, in A26 and in this item's notes.
Supersession, in part. This entry supersedes "Stage 3: the builder of the
exported page" in three things alone, and all else in it stands: CORE-10.A14,
which CORE-10.A24 narrowed, though the entry that took A24 says "Supersedes:
none", which Codex named; CORE-10.A18, whose question the author is now asked
(A29); and CORE-10.A13, widened by A35.
One check of CORE-08's changes, `export-running` (its stage 3's state), because
this stage's section lengthens its run, by three more stops for the walk by Tab.
"forced colours: export-running" took 59.0 s of its 60 in this branch's first
whole run, and 46.7 s in stage 3's; how much of that was the machine is not
known. Measured by step: opening the state takes 4.3 s, five times over, as the
status region's own messages do; the rest was the page's answers to the test,
each kept waiting behind a frame of an export running free, so that walk alone
took over 20 s. The export is now held after its first frame (`exportHeld`).
Narrowed, three runs each on the same busy Mac: 57.8 s and twice past 60 before;
27.5, 26.5 and 26.5 s after. It checks what it checked before, but for a percent
that no test read moving. Wish CORE-08.23 is paid in part; its three other
checks still run free, and stay in it.
Proved in Node: the exporter, its words, its waits and the queue's order, the
keeping of the player, the list, the markup of each state, and the language
going back on Open. 57 faults planted in the first half, 57 red.
Proved in the gate's browser run, in Chromium alone: three states
(`export-html-waiting`, `-refused`, `-done`) and six journeys: `export-html`,
`-by-keyboard`, `-refused-then-made`, `-stopped-by-refused-text`,
`-beside-a-video`, and `video-started-while-a-page-waits`. Faults planted one at
a time in builds of a copy: 32 of 33 went red there, at least four on each new
journey, three on each new state and two on each of the two changed journeys
(`fields-and-status`, `keyboard-task`). The last, a chosen language that clears
the line under the button, went through the browser run and every unit test, and
a unit test now sees it. Two more would have gone through and are now asked for:
a page that holds another version's player, and a button that is off while the
page waits. An old line left beside the last one, which a reviewer planted and
no journey saw, is asked for too. Each new journey, and the states that wait,
stay green with a step 15 s late.
Proved by hand in Chromium, on the built editor, and in no gate: 56 checks: a
page made by keyboard and opened from disk with no network, its title and
language, its playing, what it leaves out, each refusal, the title's keys, axe,
reflow and targets at six widths and settings, the chosen language whole at 320
px with text at 200%, and a video started while a page waits. Each check was
also seen red on a build with a fault planted, 32 faults in all; three of the
checks by the run stopping there.
Not proved: how an exported page looks and works in the gate, which is stage
5's; a real screen reader; Firefox and Safari; how long a page with a 16 MB
picture holds the editor still.
The abstraction plan's §16.1, its eleven questions, for each new module or
export:
- `playerText.ts` (`keepPlayer`, `playerIn`, `PlayerText`, `OtherPlayer`). (1)
  One concept, the player's script as the editor holds it. (2) One reason to
  change, what makes a script the right one. (3) A loader in, the text or a wait
  for it out; a response in, its text or a named error out. (4) and (5) The
  exporter need not know of loads, statuses or marks. (6) Tested alone, with no
  browser. (7) One consumer each of its two functions, `session.ts` and the
  loader: they stand on a trust boundary, a text from outside going into a page
  others open, as the module's head says. (8) Nothing is written twice. (9) Two
  functions. (10) No flags. (11) Named for what they do.
- `playerFile.ts` (`loadPlayer`). (1) One concept, the browser's request for it.
  (2) One reason to change, how it is asked for. (3) Nothing in, the text out.
  (4) and (5) The address, the cache and the 30 s limit are its own. (6) It
  names the browser's globals, so only the browser run reaches it: the one "no".
  (7) One consumer, `session.ts`: it stands on side effects kept apart. (8) No
  copy. (9) One function. (10) No flags. (11) Named for its act.
- `htmlExporterLogic.ts` (`createHtmlExporter`, `HtmlExporter`, `HTML_WORDS`).
  (1) One concept, Export HTML's rule. (2) One reason to change, that rule. (3)
  Its points, 1 to 11. (4) and (5) The controls need not know of the store, the
  queue or the page's builder. (6) Tested alone, every part handed in. (7) One
  consumer, the session, as Export video's has: it stands on logic kept apart
  from the page. (8) Its words are in one table, but for the refusal of another
  version's player, written beside it; three of Export video's are used, not
  copied. (9) Five calls and a read. (10) No flags. (11) Named as Export video's
  is.
- `pageLanguages.ts` (`PAGE_LANGUAGES`, `ENGLISH`). (1) One concept, the
  languages offered. (2) One reason to change, which they are. (3) Two
  constants. (4) and (5) A tag's owner need not know its name. (6) Tested alone.
  (7) Two consumers, the exporter and the controls. (8) A second list would
  drift. (9) Two names. (10) No flags. (11) Named for what it lists.
- `ExportHtml.tsx` (`ExportHtml`). (1) One concept, the section. (2) One reason
  to change, what it shows. (3) The exporter in. (4) and (5) It reads the
  exporter's state and nothing else. (6) Its markup in Node, its acts in the
  browser run. (7) One consumer, `App.tsx`: it stands on cohesion, the section's
  markup apart from its rule, as its head says. (8) The notice's look is Export
  video's, shared and not copied. (9) One component. (10) No flags. (11) Named
  as its button is.
- `stampedName` and `whatOf` (`exporterLogic.ts`), the first taken out of
  `fileName`, the second only exported. (1) One concept each, a file's dated
  name and an error's words. (2) One reason each. (3) A time and an ending in, a
  name out; anything thrown in, words out. (4), (5) and (6) Pure, and tested
  through their users. (7) Two consumers each, the two exports. (8) Two copies
  would drift. (9) One function each. (10) No flags. (11) Named for what they
  give.
- `PAGE_SHAPE`, a constant on both sides, as said above: (7) two consumers, (8)
  written twice, held equal by a test. It is no function and hides nothing.
None has two answers of "no", nor a sign of §16.2. §16.4's look back:
`createTeller`, `enterDraft` and Export video's `download` are each used once
more, unchanged and with no flag; `exportHeld` now serves four journeys and one
state, and its first consumer's reasons still hold. In `tests/a11y/project.mjs`,
exporting nothing: `playerHeld` holds the player's request and its limit, for
two journeys and a state, and each fails if it held nothing.
Standards applied, each digest in `project/digests/` by its rule:
- WCAG 2.2, by its digest: 1.4.6, 1.4.8, 2.1.3, 2.4.10, 2.4.12, 2.4.13, 2.5.5,
  2.5.8, 3.2.5, 3.3.1, 3.3.3 and 3.3.5. From WCAG 2.2 itself, as the digest does
  not list them: 1.3.1, 1.3.2, 1.3.5, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12,
  2.1.1, 2.4.3, 2.4.6, 3.1.2, 3.2.2, 3.3.2, 4.1.2 and 4.1.3, each for what this
  stage builds; 3.1.2 for the title box and the exported page alone, not for the
  editor's stop labels (the entry above). No exception is taken.
- Carbon: "Component first": its text input, select, button and inline
  notification. "Spacing": its steps, but for the select's padding, where 28 px
  leaves room for the arrow at 320 px. "Tokens, not literals": met by the gap
  alone; the other spaces are written as lengths (wish CORE-10.13).
  "Type": its own.
- Nielsen: 1, a wait, an end and a refusal are each shown and said; 2 and 4,
  Export video's words and ways; 5, what cannot play is refused before a file is
  made; 6, languages by name; 9, each refusal says what is wrong and what to do;
  10, a line of help under each field.
- The app opinion: Level (an AA failure blocks, so all were mended); Both kinds,
  44 px targets, and nothing fetched but the app's own file; The editor (Carbon
  and React, and a logic part with no page); Line 1, the store the one owner of
  the project; Line 3, as its recorded exception reads it: the player still
  holds no editor part, React or Carbon.
- House conventions: Code style (120 characters in code, 80 in Markdown),
  Naming, Minimal change, Documentation (the ties to WCAG) and Testing (what is
  unproved is named).
- JSDoc: rules 1 and 2, a doc comment on each export; rules 3 to 6 by the
  recorded exception.
- Node: none applies. The line, `engines` and the packages are unchanged.

**Assumption:** CORE-10.A27 — criterion 4 is widened by name to
`src/editor/App.tsx` and `src/editor/shell/session.ts` — undo: restore it; wire
in an item of its own.
**Assumption:** CORE-10.A28 — the sentence on sharing reads, in full: "The HTML
file holds your routes, timings and labels, including lines and markers you have
hidden and labels that are never reached, and your whole background picture,
with any details stored inside it, such as where a photo was taken and on which
camera. Left out: labels set to Off, and the background picture when Show image
is off. Nothing is uploaded: this leaves your browser only if you share the
file." — undo: other words.
**Assumption:** CORE-10.A29 — the author is asked the language of the title and
labels, English at first, from a fixed list with none written right to left,
whose last choice marks them as not known — undo: take the choice out.
**Assumption:** CORE-10.A30 — the file is `route-animation-<time>.html`, stamped
as the video's is, never named from the title — undo: v3's
`route-animation.html`.
**Assumption:** CORE-10.A31 — the title and language go back to their first
values when another project is opened or a saved session restored, so one
project's title never goes out on another's page — undo: keep them for the
visit.
**Assumption:** CORE-10.A32 — Export HTML works while a video is being made —
undo: refuse it until the video ends.
**Assumption:** CORE-10.A33 — with nothing to play the button stays on and a
press is refused in words, as Export video's is — undo: disable it.
**Assumption:** CORE-10.A34 — the start is said only when the press has to wait
— undo: say it at every press.
**Assumption:** CORE-10.A35 — a title of only characters that show nothing
(zero-width spaces, direction marks, controls, the empty braille pattern) counts
as blank — undo: only spaces do.
**Supersedes:** 2026-12-23 — CORE-10 — Stage 3: the builder of the exported page
**Deferred:** CORE-10

## 2026-12-23 — CORE-10 — Stage 3, Codex round 1: language and timeline width
**Decision:** The exported page marks the author's title and labels with the
language `buildPage` is told they are in, and gives its timeline a row to itself
where the times would crowd it out, because Codex found each to fail WCAG 2.2 at
AA.
**Rationale:** Codex (round 1, on 1abdc1b: revise) named two blockers, in its
words. (1) "Non-English passages have no language marking": "A valid scene
containing "Tournez à gauche après le pont." exports successfully, with that
sentence in the summary and no language override. Assistive technology cannot
determine its language, contrary to WCAG 3.1.2 (AA)." (2) "Large text and
spacing can collapse the timeline": "At 320 CSS pixels, with 32px text and
0.12em letter spacing, native system-font measurements put the readouts and gaps
above 311px; the controls provide only 288px. No width remains for seeking along
the slider. This loses operation under text-spacing overrides, contrary to WCAG
1.4.12 (AA)."
(1), mended. The page stays in English, as its own words are. The owner has
since answered CORE-10.A18 (the entry below): "Ask, in stage 4 (Recommended)",
one language for "the title and labels together". `buildPage` now takes that
language as a tag. When it is not English the title is marked with it on the tab
and in the heading, and the player marks each label where it writes it, in the
summary (`src/exported/summary.ts`, new). The canvas's name then has no title in
it, and its description is the summary's counts alone, since neither can be
marked in part. The tag goes in the page's data, and both the builder and the
player's `checkPage` take only a well-formed one or an empty one: letters,
digits and hyphens, so none can add markup or script. The list that asks the
author is stage 4's; until then nothing in the editor calls `buildPage`.
Every place is found by a test, not by eye: `src/exported/page.test.ts` builds a
page from each of 60 made scenes, in three languages, runs the player's own
summary code on it, and holds that each text and attribute with the author's
words in it is marked with their language and that nothing else is.
(2), reproduced in Chromium 141 before the mend: a scene of 1440:00 at 320 px,
text at 200% and 1.4.12's spacing left the timeline 0 px, and the page scrolled
sideways (337 px in 320). Now it has 288 px there. The mend's reviewer measured
at least 224 px over a sweep of 320 to 1500 px wide (the least at 341 px, text
at 100%, with that spacing), and 244 px or more over 40 named layouts. Where the
timeline and its label have under 32 rem the times stand under it; a browser
that cannot measure that (no container queries) shows them there always.
Codex's limits. The list of speeds cut "0.25 times normal" at 320 px and 200%:
mended in Chromium, where the list the page now draws itself wraps its words.
Firefox's own style sheet forces no wrap, so there the longest words are still
cut at that width and size, as before the mend; Safari is untried. A scene was
checked after its hidden labels were blanked: mended, it is checked before. The
tests' reader of a page kept the last of two like attributes: mended, it refuses
them. The picture check reads the header alone: left, and said beside
CORE-10.A16 below; what follows from it, and the three limits already in wish
CORE-10.10, stay in that wish.
Proved in Node: 73 new tests in the two folders (293); 27 planted faults each
turned a test red. The player grew from 67,759 to 68,203 bytes. Proved by hand
in Chromium alone, and in no gate until stage 5: the whole try-out again, 59
checks, 30 of them new, each also red on a page with its fault planted. Of the
30, 20 are layouts from 320 to 1280 px wide, text at 100% and 200%, with that
spacing and without, each at the end of a scene a day long with the longest
speed chosen; the rest are the list's words whole, its arrow by its pixels,
forced colours included, a French page's every word and its language at rest,
while it plays, and after End, an arrow and Skip to start, a page whose language
is not known, axe on the French page, and damaged data. Tried by nobody: a real
screen reader changing its voice, Firefox (what is said of it above is read from
its style sheet) and Safari.
Two reviewers, Claude's, read this mend, changing nothing, and found no blocker.
By what they found, the slider's least width, the words on the list of speeds
and three long lines in this file are put right, and stage 4 is told that
English is exactly `en`. One wish was tried and left. A label that mixes Arabic
with a Latin name shows its two Arabic halves in swapped places, though the tree
reads it in order. `dir="auto"` on each label's list item put the words right in
Chromium, but moved the item's number past the list's right edge: at 320 px the
page scrolled sideways (322 px in 320, and 338 with text at 200%) and the number
was cut. It needs more than the attribute, so it waits in wish CORE-10.10.
The abstraction plan's §16.1, its eleven questions, for the one new module:
- `src/exported/summary.ts` (`writeSummary`, with `Writable`, what it needs of
  an element). (1) One concept, the summary as the page shows it. (2) One reason
  to change, how it is written there. (3) The two parts, a maker of elements,
  the page and its length in; the summary written. (4) `player.ts` need know
  nothing of languages. (5) It names no global of the browser's: the elements
  are handed in. (6) Tested alone, on stand-ins. (7) One consumer, `player.ts`:
  it stands on side effects kept apart, as its head says, since no test reaches
  that file. (8) Nothing is written twice. (9) One function. (10) No flags. (11)
  Named for what it writes.
No answer is "no" but (7)'s, and there is no sign of §16.2. §16.4's look back
falls to stage 5. `LANGUAGE` (`src/exported/words.ts`) is one word, not an
abstraction; it and the tag's pattern are written on both sides of the boundary,
as the ids are, and a test holds each pair equal.
Standards applied, each digest by its rule:
- WCAG 2.2: from the criteria themselves, as the digest lists none of them:
  3.1.2, Language of Parts (AA); 1.4.12, Text Spacing (AA); 1.4.4, 1.4.10,
  1.4.11 (the list's arrow), 1.1.1 and 4.1.2 (the canvas's name and
  description). By the digest: 2.5.5, the list's and the timeline's targets
  still 44 px. No exception is taken.
- Carbon: "Component first": the list of speeds is still the browser's own, with
  its look alone drawn here. "Spacing": the room for its arrow is 28 px, no step
  of Carbon's, so that "0.25 times" fits a line at 320 px and 200%.
- Nielsen: 5, a language that is no tag is refused at export.
- The app opinion: Level (an AA failure blocks, so both were mended, not wished
  for); The editor's player line, still true of the built player.
- House conventions: Code style, Minimal change, Documentation (the ties to
  WCAG) and Testing (what stays unproved is named).
- JSDoc: rules 1 and 2, on each export added or changed; rules 3 to 6 by the
  recorded exception.
- Node: none applies. The line, `engines` and the packages are unchanged.

**Assumption:** CORE-10.A23 — the title and each label are marked only when
their language is not "en", which the page is in already; an empty tag marks
them as not known; and "Route animation" is taken as the page's own words, even
if typed, and stays English — undo: mark them always
**Assumption:** CORE-10.A24 — when the author's language is not English the
canvas is named "Animated route map" alone, which narrows A14, and is described
by the counts alone; the heading and the summary's lists hold the rest, marked —
undo: keep the title and the labels in both, read as English
**Assumption:** CORE-10.A25 — a language tag is a language of two or three
letters, then a script, a region and variants if it has them; a page is not made
with any other, nor played — undo: take every tag that BCP 47 allows
**Assumption:** CORE-10.A26 — with little room the times stand under the
timeline, not at its ends, and the page draws its list of speeds so that long
words wrap in Chromium; Firefox's own style sheet forces no wrap, so there, at
320 px wide with text at 200%, the longest words are still cut, as before the
mend; Safari is untried — undo: the times under it at every width
**Supersedes:** none
**Deferred:** CORE-10

## 2026-12-23 — CORE-10 — Stage 3: the builder of the exported page
**Decision:** One pure function writes Export HTML's whole page, with the player
in it, and refuses by name what cannot stand in one; since the page is made to
be shared, a hidden picture, the ids of unused pictures and the labels
CORE-10.A12 names stay out of it.
**Rationale:** `src/adapters/html/page.ts` (`buildPage`) takes the title, the
scene, the background's bytes, the ids of the project's pictures and the
player's script as text, and gives the page's HTML, or a reason: `scene`,
`background` or `player` (and since Codex round 1, the entry above, `language`).
It fetches nothing, reads no page and asks no time; loading the player, the
button, the file's name and the words for each refusal are stage 4's. The look
is `src/adapters/html/styles.ts`.
The owner's answers it builds on, word for word: 22 Dec, the title, "A Page
title box (Recommended)", which stage 4 adds; the hidden picture, "Leave it out
(Recommended)" (UI-08); own pictures and the drone, "Dots for now (Recommended)"
(CORE-10.A3).
Safety: the title is escaped; the data is JSON with no `<` in it, v3's rule; a
player whose text could end its own script element is refused, never edited; the
security policy is v3's, whole. The picture's exact bytes go in, their type and
stated size read by the same readers Save uses. With Show image off its bytes
stay out and its size stays in, or the scene would be measured as a square.
The builder and the player may not import each other, so each keeps its own ids
and words; `src/exported/page.test.ts`, the one place that may read both, holds
them equal, with each part's kind, state and place, and holds the page's data to
draw and say what the scene handed in does, over 150 made scenes.
If the script never runs: with scripting off a line stands in the summary's
place, where it also describes the canvas; if the browser cannot read the
player's script, the page's last script, in ES5, fills in the reason and then
shows the failure part.
Wishes: CORE-10.6 and CORE-10.7 — retired — paid by this stage: the parts' test
names `failure` and `failureReason`, and the four promises are in the head of
`src/exported/parts.ts` and in the page. CORE-10.2 is paid in part and says what
is left. CORE-10.9 records the one limit Codex named when it approved stage 2;
it is not mended here, and nothing in this stage depends on it: the page only
gives the player its empty status region.
Proved in Node: 78 new tests in the two folders, and three over the real built
player (`tests/bundle/page.test.mjs`); a page without a picture is about 75 KB,
67,759 bytes of it the player. 66 planted faults each turned a test red. Its
review then planted four that turned none red: in the scripting-off words, the
language, the zoom and the failure part's place. Four of the 78 now hold those,
and seven faults planted in them each turned one red.
Proved by hand, in Chromium alone, on pages opened from their files: 29 checks,
each also red on a page with its fault planted. It plays with a picture and
without; the keys; no request and nothing in the console; axe with no finding at
A, AA or AAA; names, roles and states; no loss at 320 by 256, with text at 200%,
with WCAG 1.4.12's spacing and with both, under a 200-letter label; targets,
contrast, focus ring and forced colours by their pixels; Play as wide as Pause;
scripting off; a broken player; damaged data; a hostile title and label.
Unproved until stage 5 puts an exported page in the gate: all of that try-out,
which is not in the gate. Tried by nobody: a real screen reader, touch, Firefox
and Safari.
The abstraction plan's §16.1, its eleven questions, for each new module or
export:
- `src/adapters/html/page.ts` (`buildPage`, with `PageContent` and `BuiltPage`,
  what goes in and what comes out). (1) One concept, the exported page. (2) One
  reason to change, what the page holds. (3) Its contract is its types and the
  points at its head. (4) Its caller need know nothing of escaping, of
  which labels or pictures stay out, nor of the parts. (5) It touches no page,
  clock or network. (6) Tested alone in `page.test.ts` beside it. (7) One
  consumer to come, stage 4's button: it stands on a trust boundary, the
  author's text and bytes going into a page others open, as its head says. (8)
  The ids and words are written twice, since the boundary rules part the two
  sides; a test holds them equal. (9) One function over all of it. (10) No
  flags. (11) Named for what it makes.
- `src/adapters/html/styles.ts` (`STYLES`). (1) One concept, the page's look.
  (2) One reason to change, the look. (3) A constant; its head says what each
  choice is for. (4) `page.ts` must know its class names, and two things more:
  it writes `data-widest` on Play, the wider of the button's two words, and puts
  the failure part before the picture's box. (5) It imports nothing. (6) Its
  effect needs a browser, so it is tried by hand now and tested in stage 5: the
  one "no". (7) One consumer: it stands on cohesion, the look apart from the
  safety. (8) Its colours are written again, since an adapter may not reach
  the theme, and the page's look may part from the editor's. (9) One constant.
  (10) No flags. (11) Named for what it is.
- `src/adapters/html/standins.ts` (`tagsOf`, `partOf`, `Tag`), for tests alone.
  (1) One concept, reading a built page. (2) One reason to change, what a page
  may hold. (3) HTML in, its elements out; it throws at what it does not know.
  (4) and (5) A test need not know how tags are written. (6) It is pure. (7) Two
  consumers, the page's two tests. (8) Two readers could differ in what they
  miss. (9) Two functions. (10) No flags. (11) Named for tags and parts.
- `anyPage` (`src/exported/standins.ts`), moved there unchanged in what it makes
  from `words.test.ts`. (1) One concept, a made scene of any kind. (2) One
  reason to change, the kinds made. (3) A seed in, a checked page out. (4) and
  (5) A test need know only its seed. (6) It is pure but for its count of ids.
  (7) Two consumers, `words.test.ts` and `page.test.ts`. (8) Two makers would
  drift. (9) One function. (10) No flags. (11) Named for what it gives.
None has two answers of "no", nor a sign of §16.2. §16.4's look back falls to
stage 5, the first to open a page in the gate.
Standards applied, each digest by its rule:
- WCAG 2.2, by its digest: 1.4.6, 1.4.8, 1.4.9, 2.1.3, 2.4.10, 2.4.12, 2.4.13,
  2.5.5, 2.5.7 (the timeline also works by a click or a key), 2.5.8, 3.2.5 and
  2.3.3 (nothing moves but the scene, on Play). From WCAG 2.2 itself, as the
  digest does not list them: 1.1.1, 1.3.1, 1.3.2, 1.4.3, 1.4.4, 1.4.10, 1.4.11,
  1.4.12, 2.4.2, 3.1.1, 4.1.2 and 4.1.3. No exception is taken.
- Carbon: "Component first": the controls are the browser's own, since the app
  opinion keeps Carbon out of the player; the timeline's track and thumb are
  drawn again, as Chromium's own track measured 1.93:1 against the 3:1 the page
  promises. "Spacing": 4, 8 and 16 px round the parts and between the controls;
  in rem, at the usual size, 8 and 16 px inside a button or the list of speeds,
  48 px for the indent of the summary's list, and 36 px between its paragraphs,
  which is WCAG 1.4.8's and no step of Carbon's. "Tokens, not literals" cannot
  apply: the page can reach no token, so its colours are copied: white, the
  text's colour and two greys from v3's page, the two blues from v4's theme, the
  focus ring from Carbon, and the grey under a pointer from v4's menus. "Type":
  IBM Plex is not used, as the page loads no font.
- Nielsen: 1, status visible (the page says when it cannot start, and why); 2
  and 4, the glossary's words, one for each concept; 5, a page that could not
  play is refused at export; 8, nothing on the page but the picture, its
  controls and its summary; 9, each failure gives the cause and what to do next.
- The app opinion: Level (AAA aim; an AA failure blocks); Both kinds, 44 px
  targets and contrast measured, and nothing fetched; The editor's player line
  (no React, no Carbon, no network); Line 3, the builder being an adapter that
  reaches the core and adapters alone.
- House conventions: Code style, Naming, Minimal change, Documentation (the ties
  to WCAG) and Testing (what stays unproved is named).
- JSDoc: rules 1 and 2, a doc comment that says why on each export; rules 3 to 6
  by the recorded exception.
- Node: none applies. The line, `engines` and the packages are unchanged.

What a shared page still holds, though its author may think it does not, as
CORE-10.A12 leaves it in: labels that no moment reaches (the scene ends first,
or the label fades in on a stop no line joins); the points and settings of
hidden lines, and of a hidden lead or hidden markers; the ids of pictures chosen
but not drawn, which are random and name no file; a hidden background's width
and height; and a shown photo's own bytes, so the parts zoomed out of view and
whatever the photo records of itself, such as its place and its camera. Stage
4's sentence on sharing is to tell the author, as the owner chose.

The owner reviewed A12 to A22 by one card of four questions in the chat
"Questions walkthrough 5", by 13:41 UTC on 23 Dec 2026, word for word. To A12,
what an exported page leaves out: "Accept, and tell author (Recommended)"; the
option said: "Keep it as built. The sentence you chose for beside the Export
button will say these things are in the file. That sentence's exact words come
to you with stage 4." The card named what stays in the file: "labels the
animation never reaches, the points and settings of hidden lines and markers, a
hidden background's size, and the whole background photo, including zoomed-out
parts and its own details such as place and camera." It did not name one item of
the list above, the ids of pictures chosen but not drawn (not chosen: "Leave out
more"). To A18, the page's language: "Ask, in stage 4 (Recommended)"; the option
said: "Accepts English for the page's own words, and adds a language list beside
the Page title box, starting at English. It covers the title and labels
together, so not a mix of languages. Stage 4's plan already has this as a last
step that can be dropped." (not chosen: "Always English"). So stage 4 builds the
list. To A13, A14 and A15, the title and the words: "Accept all three
(Recommended)"; the option said: "Recorded as reviewed by you, each with a
written way to undo it." (not chosen: "Show the title on the page"). To A16,
A17, A19, A20, A21 and A22, the look and the refusals: "Accept all six
(Recommended)"; the option said: "Recorded as reviewed by you, each with a
written way to undo it. The reviewers called all six safe readings." (not
chosen: "Accept, but add a dark look").

Beside A16, its true limit, which Codex named after the owner's review: "real"
is judged by a picture's first bytes and stated size alone, so a file whose
header is sound and whose picture is not, or one that states 100,000 by 100,000
pixels, is exported, not refused; the editor held each of its pictures to the
project's limits, and decoded it, when it came in. Beside A22: Codex found it
untrue as first built, since a fault in a label the page leaves out was left out
with it; the scene is now checked before any label is, so A22 is true as it
reads.

**Assumption:** CORE-10.A12 — two kinds of label the map never draws, a stop's
whose labels are `off` (its own setting or its route's) and a bend's, are left
blank in the page's data, as a hidden picture is left out, since the page is
made to be shared; every other label goes in, one that no moment reaches
included — undo: keep every label
**Assumption:** CORE-10.A13 — a blank title becomes "Route animation"; spaces at
its ends are dropped — undo: refuse a blank title in stage 4
**Assumption:** CORE-10.A14 — the title is on the tab, in the canvas's name as
v3 had it ("Animated route map: …"), and in a level 1 heading kept from sight,
as v3's page showed none — undo: show the heading
**Assumption:** CORE-10.A15 — with scripting off the page reads "This page needs
JavaScript to play the route. Open it in a browser with JavaScript turned on." —
undo: other words
**Assumption:** CORE-10.A16 — a picture that is not a real PNG, JPEG or WebP is
refused, as v3 did, not exported without it — undo: export without it
**Assumption:** CORE-10.A17 — white lies behind the route where nothing is
drawn, forced colours included, as in the video — undo: the browser's own colour
**Assumption:** CORE-10.A18 — the page is marked as English, the language of its
own words; the author's labels and title are not marked, as the project does not
say their language. WCAG 3.1.2 (language of parts, AA) bears on it: a title or
label in another language is marked as English, though proper names are exempt;
stage 4, where an author could be asked the page's language, is to settle it —
undo: ask the author in stage 4
**Assumption:** CORE-10.A19 — one light look, whatever the device prefers —
undo: add a dark one
**Assumption:** CORE-10.A20 — with scripting on, a page that cannot start says
why at its top, and its empty picture is not shown — undo: keep the empty
picture above the reason
**Assumption:** CORE-10.A21 — the picture's box is never under 60% of the
window's height, so a long list of labels is scrolled to and does not shrink the
picture — undo: a least height of 12 rem alone
**Assumption:** CORE-10.A22 — a scene that its own check would refuse is refused
at export, not written into a page that could only say it is damaged — undo:
write the page
**Supersedes:** none
**Reviewed:** CORE-10.A12, CORE-10.A13, CORE-10.A14, CORE-10.A15, CORE-10.A16,
CORE-10.A17, CORE-10.A18, CORE-10.A19, CORE-10.A20, CORE-10.A21, CORE-10.A22
**Deferred:** CORE-10

## 2026-12-23 — CORE-08 — Two more browser journeys hold what they wait for
**Decision:** `save-heard-past-an-export` holds its export and the status
region's turns, and `outline-buttons-go`, a journey of CORE-07, opens each
project only once that region is empty, because each could go red with nothing
wrong in the app; `export-a-video` now fails unless frames are left to draw. No
app code changes.
**Rationale:** Codex named the first (round 1 on what became 4cd5d15), and four
more limits. GitHub showed the second: red there on 23 Dec 2026, "the project of
150 stops was not opened by the chord", on a branch that changes nothing under
`tests/a11y` or `src/editor`.
`save-heard-past-an-export`. It refuses a text in Height while an export runs,
then presses Escape on "Cancel". The export ran free, so one that ended first
took "Cancel" away. Shown on purpose: with Escape 40 s late, or 15 s late on an
eighth of the video, the old journey waits for a "Cancel" that has gone until
the test's 60 s are up. Now the export is held after its first frame until
Escape has cancelled it (`exportHeld`), and the region's turns from before the
export to the last press (`turnsHeld`), so all that follows its start waits, as
the journey says. A hold that took nothing fails it. It takes 11.5 s, 13.1 s
with the page slowed four times, and is green with 15 s put before each of its
28 steps in turn. Red with each of nine faults planted in a copy: a stopped save
never said, an older "Project saved" heard last, an export the refusal cancels,
"Cancel" missing or gone at the refusal, Escape ignored, the cancel never said,
and two that leave a hold nothing to hold.
`outline-buttons-go`. Its own Undo and Redo are each said for 2 s, and "Project
opened" waits behind up to three such messages, 6 s; the journey gave it 6 s
from the choice of the file. Here it came after 4.5 s, and 4.9 s with the page
slowed six times. With a file that takes 1 s to read it was red in GitHub's
words, the project open all the same. It now waits for the region to be empty
before each project, and reads from a record of all that is said, so a late look
misses nothing. It takes 16.4 s, 27.7 s slowed four times, and is green with a
file that takes 10 s to read and with 15 s before each of 40 steps in turn. Red
with five faults planted: "Project opened" never said, the chord dead, focus
lost when a button goes or when it is turned off, and focus taken back from
where the user put it (with both of the app's guards against that out; with one
out it holds, and is green).
`export-a-video`. Its check passed an export held at its last frame, too late
for the edits to show. Held there on purpose it was green, and is now red.
The other limits. The drawn walks of `saveAndExportHeard.test.ts` picked from
5,040 numbers, which do not go evenly into thirteen choices as their comment
said; they now pick from 720,720, which do, and 40,000 walks find no fault. Two
assertions have their indentation back. Criterion 5's paths are the owner's
(CORE-08.8).
What is left to the machine's speed is time limits: the 60 s of every browser
test, and inside it a shorter wait at each step, of 3 to 24 s, for one thing the
page does. A page so slow that it runs into one is red with nothing wrong in the
app. Other checks still run an export free (CORE-08.23) or wait 6 s for "Project
opened" (CORE-07.38).
The abstraction plan's §16.1 and §16.4: no new abstraction. `exportHeld` and
`turnsHeld` gain a second and a third consumer, which is the look back §16.4
asks: each does the same thing for it with no flag, and `exportHeld` no longer
rests on side-effect isolation alone. Neither shows a sign of §16.2.
Digest rules applied, each digest in `project/digests/`:
- WCAG 2.2 AAA (`wcag-2.2-aaa.md`): none is newly met or claimed; the journeys
  prove what they did, 4.1.3 and 2.4.3, which are WCAG's own, on the same page.
- The app opinion (`app-opinion.md`), Carbon (`carbon.md`) and Nielsen
  (`nielsen.md`): none applies. No screen, control or word of the app changes.
- JSDoc (`jsdoc.md`): rule 2, the comments say why; no export is added.
- House conventions (`house-conventions.md`): Code style, 2-space indentation,
  120 characters for code and 80 for Markdown (a wish is one line by its own
  grammar); Naming, UPPER_SNAKE_CASE for a constant; Minimal change, the two
  holds used and no new one; Testing, a fault planted for each claim.
- Node (`node.md`): none applies. No version, dependency or script is touched.
**Supersedes:** none
**Deferred:** none

## 2026-12-23 — CORE-08 — Three browser journeys hold what they wait for
**Decision:** `export-a-video` holds its export while its edits are made, and
`rename-refusal-heard` and `sessions-last-answer-heard` hold the status region's
turns while their steps are taken, because each could still go red on a slow run
with nothing wrong in the app; no app code changes.
**Rationale:** Codex named all three (round 1 on fbbdb29 and round 1 on
8e7536a). Each was first made to fail so: with one step 15 s late, all three
journeys as they were went red.
The export. As it was, its Width edit raced the export's end, and it did not
prove what it is there for: on a page whose running export read the live scene
at every frame it passed, since the video's size is taken once at the start
whatever the frames then show. Now the browser's own `scheduler.yield`, asked
for after each frame, is held after the first of the 12,000 frames until the
edits are made, and `VideoEncoder`'s flush until "Exporting WebM 75%" has been
said; neither has a time limit of its own. The edits are two, Width and Route
1's "Starts at" as a day, and the video's last frame must still draw Stop 1's
marker. The live scene planted, that marker is white and the journey red; red
too with the size read live, no 75% line, a line after the end, and an export
that never yields. Green with the edits 15 s late, with the page slowed four
times, and with an eighth of the frames, as on a fast machine.
The other two. The queue gives each message its 2 s by one timer; the page's
`setTimeout` keeps timers of that length from the first press to the last, then
starts them whole. So "had to wait" is true by what the queue did, not by how
soon the test asked, and all that waited is still said in its own time. Red with
two faults planted in each: in the sessions, main's code before 8e7536a, and
results that merge into an older copy; in the rename, refusals told as routine,
and a refusal left waiting as its field closes. A journey whose hold took
nothing fails and says so.
What is left to the machine's speed is time limits alone: a journey so slow that
it runs into one is red though nothing is wrong in the app. The first is the
60 s every browser test has. Inside it each step has a shorter wait, of 3 to
20 s, for one thing the page does at once or in its queue's own time. The
export's wait for its video had 40 s, which a review found ends the journey
before the 60 s do; it now has 60 s, so the test's own limit comes first. With
the page slowed seven times export-a-video, the longest of the three, is green
in 55.1 s (15.9 s at full speed); slowed eight times it is red, "Test timeout of
60000ms exceeded." Fewer frames is the way out, if a machine that slow ever runs
it.
Wish CORE-08.9 — retired — paid by this entry. Wish CORE-08.10 — retired — paid
by this entry. Wish CORE-08.16 — retired — paid by this entry.
The abstraction plan's §16.1, for the two holds, both in
`tests/a11y/project.mjs` and neither exported:
- `turnsHeld`. (1) One concept, the status region's turns kept from starting.
  (2) One reason to change, how the queue times a turn. (3) A page in; a call
  out that starts what was kept and says how many. (4) and (5) A journey need
  not know of the timer, and the page's own code is untouched. (6) It needs no
  app, only a page with a timer; no test of its own is kept, but a hold that
  kept nothing says 0, which fails the journey. (7) Two consumers, the
  two journeys above. (8) Two copies would have to agree on the queue's 2 s. (9)
  Two calls. (10) No flags. (11) Named for what it holds.
- `exportHeld`. (1) One concept, one export held after its first frame and at
  its end. (2) One reason to change, what an export waits for. (3) A page and
  the words that let the end go in; `comes`, `now` and `edited` out. (4) and (5)
  The journey need not know of the encoder or the scheduler. (6) As `turnsHeld`,
  on a page that encodes a video; `now` says whether it held. (7) One consumer,
  `export-a-video`: it stands on side-effect isolation, the browser calls it
  replaces kept in one place, as its comment says. (8) No copy is kept. (9)
  Three calls. (10) No flags. (11) Named for what it holds.
Neither has two answers of "no", nor a sign of §16.2. The helper `videosRead`
now takes its choices by name, with one more, the last frame's pixel; it is no
new abstraction. §16.4's look back at these two falls to stage 4, the next to
add an export's journey.
Digest rules applied: in the entry "Export video stops at a refused text", for
all five of this branch.
**Supersedes:** none
**Deferred:** none

## 2026-12-23 — CORE-08 — The owner reviews CORE-07.A22, CORE-08.A27 and A28
**Decision:** CORE-07.A22, CORE-08.A27 and CORE-08.A28 stand as built, and
CORE-08.A21 to A24 and A26 stay as accepted now that the delay is told truly,
with no fixed worst case; because the owner answered so by card.
**Rationale:** The owner's answers by card in the chat "Questions walkthrough 4"
on 23 Dec 2026, word for word. To the first clause of CORE-07.A22, by 09:43 UTC
(whether pressing a route already chosen and open closes it): "Yes, a second
press closes it (Recommended)" (not chosen: "No, keep it as accepted"). To the
rest of it, by 09:45 UTC (a stop chosen when its route's row is pressed):
"Accept as built (Recommended)"; the card said: "Changes what you accepted on 22
Dec. Pressing a route chooses that route, and your 'a second press closes it'
can always be reached." (not chosen: "Keep the stop chosen"). So all of A22 is
reviewed. To CORE-08.A27 and A28, by 09:45 UTC: "Accept both (Recommended)"; the
card said: "Both stay as built and are recorded as reviewed by you. Each has a
written way to undo it." (not chosen: "Change the wording"; "Step through
them").
The delay, by 09:45 UTC: "Keep as accepted (Recommended)"; the card said: "Your
acceptance stands with the true figures, and the records say so. Nobody is
likely to finish dozens of exports seconds apart." (not chosen: "Set a limit on
the delay"). It told him that the "22 in the worst case" he had accepted on was
wrong and that there is no fixed worst case: the last of thirty videos a second
apart is heard 33 s late, 93 s if each also gives a size notice, and 64 s even
at two seconds apart. Those are the figures of the entry below on how late an
export is heard, run on the real exporter and queue.
The first card also said that "a quick double-click on a closed route would open
it and shut it again, unless the fix guards against that". Nothing does: wish
CORE-07.37.
Digest rules applied: in the entry "Export video stops at a refused text", for
all five of this branch.
**Supersedes:** none
**Reviewed:** CORE-07.A22, CORE-08.A21, CORE-08.A22, CORE-08.A23, CORE-08.A24, CORE-08.A26, CORE-08.A27, CORE-08.A28
**Deferred:** CORE-07

## 2026-12-23 — CORE-08 — A press of Save after a stop is heard
**Decision:** Save, pressed after a stop while the older save is still being
made, now takes back the stop's words and says "Saving project...", because
"Correct the value in the field, then save again." could be said, and stay the
last heard, after the value had been corrected and that press taken (WCAG 4.1.3,
AA).
**Rationale:** Six of Codex's 30 limits were weighed, each reproduced first on
the real saver, exporter and queue. The bar for a mend here: an A or AA failure,
or a test that can fail by chance, and small.
1. `saveLogic.ts:219`, a failure by a strict reading, mended. The press joined
the save being made and said nothing, as any second press does, and left the
stop waiting; the save's own result put it right only at its end. The stop is
cleared, waiting or showing, and the busy line's words are told as a result is,
so what the save comes to takes their place. A second press with no stop before
it still says nothing. CORE-08.A24 and A26 stand: a stop is still the last said
until Save is pressed again. The walks take that press with a pause after it:
every state Save and the queue can reach is now 20,018 by 253,353 runs, with no
fault; the same walk of the code before finds 12,474.
2. `project.mjs:3693`, a test that can fail by chance: mended on main by a job
of its own (fbbdb29), whose own two limits, wishes CORE-08.9 and CORE-08.10, are
paid by the entry "Three browser journeys hold what they wait for".
3. `announce.ts:207`, not a failure, left (CORE-08.2, 5 and 6): the message
waits only while the presses go on, and is said in its turn once they stop (4 s
in the run of 60 presses); a refused box has the focus and shows its error at
once. The mend, leaving an unheard refusal where it waits, changes what
CORE-08.A23 says, "in the later place".
4. `announce.ts:147`, not a failure, left (CORE-08.2): what is heard is the
cancelled export's own notice, which CORE-08.A21 keeps, before "Video export
cancelled", and is said whether or not the second export runs.
5. `announce.ts:143`, not a failure, left (CORE-08.6): the words are true, still
showing and being read. Clearing them to say them again would cut them short.
6. `exporterLogic.ts:300`, not a failure, left (CORE-08.6): late, never lost, as
the entry below has it. A newer end taking the older back would bound the wait
and lose a true result.
Digest rules applied: in the entry "Export video stops at a refused text", for
all five of this branch.
**Supersedes:** none
**Deferred:** CORE-08

## 2026-12-23 — CORE-08 — How late and how often an export is heard, put right
**Decision:** Codex's 30 named limits on stage 3 are recorded one by one, and
three statements of the records are put right, the first being that a message is
heard 22 s late at worst: there is no fixed bound, because each finished video
is said by a name of its own.
**Rationale:** Codex gpt-6-astra approved the landing in round 2 of 7 with 30
named limits (the item's note of this day lists each with its file and line).
Two were false statements in `project/a11y/coverage.json`, put right there: an
export's refusal is a notice said once in the status region, no alert
(CORE-08.A22), and the page's downloads are two, Save's and the video's. One was
paid by the entry below. The rest are in wishes CORE-08.2, 3, 5, 6, 7 and 8.
How late. The landing's message says "up to about 16 s in the walks and 22 s at
worst", and the card on which the owner accepted CORE-08.A21 to A24 and A26 said
the same. The 16 s is the walks'. The 22 s counted one older ending, or three
refused fields, and is no bound: a message waits 2 s for the one showing and 2 s
for each ahead of it, and every video finished and not yet said is ahead of it
under its own name. Codex's case, 30 exports each finished as it started, a
second apart, is heard 33 s late, reproduced on the real exporter and queue;
60 are 63 s late. At one a second each adds 1 s, at 1.5 s apart each adds half a
second, and at 2 s apart or slower videos with no size notice add nothing (the
last 6 s late).
Two finished in one second share a name and are said once. A test of
`exporterHeard.test.ts` holds these figures, and that every end is heard, in
order. That is of videos finished with nothing else to say, and it would take
about 20 in 20 seconds to pass 22 s.
When a result is late. It is late by 2 s for each message still unsaid ahead of
it. News told again in the same words takes its older copy back, so starts,
cancels, second presses and refusals in one wording never add up. What has words
of its own does, whenever it comes faster than it can be said: the end of each
video finished; the notice of each different odd size, which a cancelled export
leaves waiting (CORE-08.A21) as a finished one does; each failure that says
something new; and other features' must-hear messages. So thirty exports of
different odd sizes, each cancelled, a second apart, leave the last "Video
export cancelled" 35 s late, and 60 leave it 65 s; at 2 s apart it is 8 s for
either. Finished instead, each leaves a notice and an end: thirty leave the last
end 93 s late a second apart and 64 s at 2 s apart, and only from 4 s apart does
nothing add up (10 s). And a refusal or a stop pressed again and again with an
edit between goes back to the end each time, so it is first said once the
presses stop (118 s in one run, CORE-08.6). Late is not lost: whatever must be
heard and is not taken back, by the same news told again or by news that makes
it out of date (an export started after a stop, one failed after its size
notice), is said in its turn. Run on the real exporter and queue.
How often. The item's note of 22 Dec says a repeated refusal "is now said
again". It is, once the first has shown for its 2 s. Pressed again sooner, as
Codex did 500 ms apart, it merges into the words still showing and is said once:
they are true, and being read.
The comments in `exporterLogic.ts` (point 11) and `announce.ts` say so now too.
No behaviour changes here. Digest rules applied: in the entry "Export video
stops at a refused text", for all five of this branch.
**Supersedes:** none
**Deferred:** CORE-08

## 2026-12-23 — CORE-08 — Export video stops at a refused text, as Save does
**Decision:** "Export video", pressed while a field or a rename on the page
shows a text it refused, exports nothing, puts focus in that box and says why,
because the owner chose for CORE-08.A25 "Match Save, just after (Recommended)".
**Rationale:** The card he answered on 23 Dec 2026 said: "Export video lands as
it is, so nothing is held up. A small follow-up then makes it stop and take you
to the box, as Save does. Until then a video could use an old value without
saying so." This is that follow-up; CORE-08.A25 ends here, and wish CORE-08.4 is
paid and leaves the wish-list.
Save's mechanism is used, not a second one: the session hands the exporter the
kit's `enterDraft` (`src/editor/kit/draft.ts`), which enters what is typed and
corrected, keeps a refused text as it is and puts focus in the first box that
refuses. The exporter asks it at each press at rest (`exporterLogic.ts` point
13), so a corrected rename not yet entered is in the video too. The words are
Save's, of a video: "Video not exported. Correct the value in the field, then
export again." They are said through the exporter's teller as a result that must
be heard (CORE-08.A24), and shown where Save's are: the box shows its own
refusal, and nothing is added under "Export video". They have a key of their
own, as Save's stop has, and the next press that is not stopped takes them back,
so "Correct the value" is not heard once the corrected value has been taken.
With nothing to play as well, the stop comes first and the other refusal at the
next press. The formats, progress, Cancel, the download and the other refusals
are as they were.
Proof: `src/editor/shell/exportDraft.test.ts`, on the real Width field, rename,
store, `enterDraft` and exporter, was red on main in seven of its eight tests:
the job was run with Width 1920 while the field showed 9999999. The walks take
the stop at every position: among the export's own events, 542,880 and 368,640
walks (they were 177,600 and 69,984), a second press beside a refused text among
them; beside Save's, 144,864 new ones and the 40,000 drawn. No fault. They now
also hold that a stop is not said after a press that was not stopped, that no
progress is the last heard with none running, and that the job runs once for
each start. Two planted faults, the stop's words not taken back and the stop
said as routine, turned four walks red each. The journey
export-stopped-by-refused-text was red on a page built from main's source, where
two videos were made beside the refused text. One journey rested on what the
owner has changed: save-heard-past-an-export started its export with Height
already refused. It now refuses Height once the export runs; what it asks is the
same. No screen reader was used.
The abstraction plan's §16.1 and §16.4. This branch adds no module and no export
to `src/`, but for one test file, `exportDraft.test.ts`, which exports nothing;
so there is no new abstraction there to answer for. It gives two that stood one
more use each, which is the look back §16.4 asks. `enterDraft` (`draft.ts`) now
stops Export video as well as Save: the same concept, the same answer (false,
focus moved) and no flag for either, so it stays as it is. `createTeller`
(`announce.ts`) tells Export video's stop, and "Saving project..." after one, by
the rule it had, with a key and no flag; it stays too. Neither shows a sign of
§16.2. The two holds this branch adds to the browser tests are answered for in
the entry "Three browser journeys hold what they wait for".
Digest rules applied, for the five entries of this branch, each digest by its
rule:
- WCAG 2.2: 3.3.1, in the digest's checklist for forms (the box says what is
  wrong); 2.1.3, in its list for controls (the stop is reached by keyboard as by
  pointer); and, from WCAG 2.2 itself, as the digest does not list it, 4.1.3.
- The app opinion: Level ("an AA failure blocks"), by which one of Codex's
  limits was mended and the rest, none an AA failure, were left as wishes; and
  The editor, whose export stays plain TypeScript.
- Carbon: "Component first". No control, colour, space or type is added or
  changed: the button and the field that shows its refusal are the Carbon ones
  that stood, so its other rules have nothing here to apply to.
- Nielsen: 1, status visible (the stop is said); 4, consistency (Save's way and
  Save's words); 9, errors (what is wrong, and what to do next).
- JSDoc: rule 1, a doc comment on what an exported shape gains (`enterDraft` and
  `EXPORTER_WORDS.stopped`), no export being new; rule 2, the comments say why.
- House conventions: Code style, 120 characters for code and 80 for Markdown (a
  wish, a Reviewed field, a table's row and a string in `coverage.json` are one
  line by their own grammar, so they may run on); Naming, camelCase for
  functions and UPPER_SNAKE_CASE for constants; Minimal change, Save's mechanism
  used and not a second one; Documentation, the ties to WCAG written where the
  code meets them; Testing, a focused test for the stop, and what stays unproved
  named.
- Node: none applies. No version, dependency or script is touched.
**Assumption:** CORE-08.A27 — while an export runs, "Export video" pressed
beside a refused text says "A video export is already running.", as before, and
moves no focus: none could start whatever the box holds, and "Video not
exported" would be the last heard with one running; Save, pressed while a save
is being made, does stop — undo: in `exporterLogic.ts`, ask `enterDraft` before
the check that an export runs
**Supersedes:** none
**Deferred:** none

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
The owner reviewed A6 by a card of its own in the same chat, by 10:23 UTC on 23
Dec 2026, as it reads below, word for word: "Accept as built (Recommended)"; the
option said: "The summary follows what the page draws, labels beyond the edge
included. Recorded as reviewed by you, with a written way to undo it." The card
gave each clause of A6 in plain words (not chosen: "Leave out labels past the
edge"; "Count everything").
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
**Reviewed:** CORE-10.A6, CORE-10.A7, CORE-10.A8, CORE-10.A9, CORE-10.A10,
CORE-10.A11
**Deferred:** CORE-10

## 2026-12-23 — CORE-07 — In the Routes and Points lists a chosen row is told by its edge, not by its edge's colour, and with focus too
**Decision:** The two lists take the outline's two rules for a chosen row: with
colours forced a row not chosen has no edge to be seen, and with focus a chosen
row's edge is 8 px, 5 of them inside the ring; because without them a chosen row
fell short of WCAG 2.2 AA (1.4.1 and 1.4.11), which blocks.
**Rationale:** The owner's order by card, 02:03 UTC on 23 Dec 2026, word for
word: "With the two spoken faults (Recommended)"; so it rides with CORE-08's
change of this date. In `listLook.css`, before: with colours forced the browser
drew a row's clear edge in CanvasText, 21:1, so every row had an edge and only
its colour told the chosen one; and the 3 px ring, in the edge's own blue, left
1 px of its 4 to be seen. Now, as `outlineLook.css` has it, the edge of a row
not chosen is Canvas there, and a chosen row with focus takes 4 px of its
padding for its edge, so nothing in it moves. Size, order, drag and the Move
buttons are as they were.
Read off the pixels in both lists: a chosen row's edge against its ground is
3.79:1 in a light and a dark scheme (the page has one look), 11.31:1 with
colours forced on white and 8.73:1 on black, the same beside the ring with
focus, where it was 1.00:1 in all four; a row not chosen reads 1.00:1.
Held by a kept function of the state `outline-stop-chosen` (`listMarksSeen`),
which runs at 320 px, turned, under text spacing and with colours forced, and
was red in all four before; and by two tests of the sheet. The shared state cue
(`stateCues`, `tests/a11y/helpers.ts`) had passed the lists since stage 1 of
CORE-12: it asks whether the pixels a choice changes stand out from those beside
them, not whether anything but their colour changed, and it reads each row with
focus taken away. It still cannot see either fault anywhere else (wish
CORE-07.36).
Wish CORE-07.26 — retired — paid by this entry.
Digest rules applied: WCAG 2.2, 1.4.1 and 1.4.11; the app opinion's Level ("an
AA failure blocks").
**Supersedes:** none
**Deferred:** CORE-07

## 2026-12-23 — CORE-08 — The last heard of the saved sessions and of a stop's rename is what the last answer did
**Decision:** Every result of answering a saved session and of renaming a stop
is told by the kit's `createTeller`, because the last heard of the sessions
could be untrue and a refused rename could go unheard (WCAG 4.1.3, an AA
failure, which blocks).
**Rationale:** The owner's order by card, "After the work in hand
(Recommended)": the two defects of wish CORE-08.5, fixed together as the next
small job. It is CORE-08's, since that wish names them and CORE-08.A24 is the
rule that mends them. It touches `src/editor/recovery/` and `src/editor/lists/`,
which the item's fifth criterion does not list; his order names both features.
Only how the messages are keyed, told and taken back changes: what Restore,
Keep for later, Discard and a rename do, their focus and dialogs, and their
words but for CORE-08.A28's two sentences, are as they were, and
`src/editor/kit/announce.ts` is unchanged.
The sessions (`offerLogic.ts`, point 11). Before: discard, keep, discard ended
on "kept for later"; keep, discard, keep on "discarded"; one that would not
restore on "restored"; the same failure twice within 2 s was said once, so
"Restoring the saved session..." was last; and "Discard cancelled", a routine
message, could be pushed out. Now each result is keyed by its own words, since
each is of another session and an older one stays true. An older one still
waiting is taken back only where it would be heard late: when an answer fails
(failures are assertive, so they go ahead of it), when a Restore or a Discard
starts (its busy line is read at once) and at "Look again". So of discard, keep,
discard with messages waiting, only "discarded" is heard, once: the second
Discard takes back the "kept for later" still waiting, which is heard only if it
was said before that press. That is CORE-08.A24's cost, a newer result replacing
an older one unheard.
Found by the review, and mended here: a Restore refused beside another change
spoke a field's very words, so while the field's copy showed it was never heard
(this branch's own fault); and "Look again" that finds none said nothing. Both
have words of their own now (CORE-08.A28).
A stop's rename (`renameSaid.ts`, new, called by `Lists.tsx`). A refusal,
"Finish renaming ... first", a bend's "has no label" and "Stop renamed" are
must-hear. A refusal still waiting is taken back once its rename is entered,
refused again or closed, since it says to shorten a text that has gone.
Tests: `offerHeard.test.ts` and `renameHeard.test.ts` walk each feature on the
real queue beside Save's and an export's messages: 358,952 walks of the
sessions, 71,688 of them with a field refused among the answers, and 172,748 of
the rename. Each also takes every state its answers and the queue can reach,
among routine messages alone, by fewer answers than there are. The sessions'
(38,937 states by 463,782 runs) takes seven ways an answer ends: restored and
not (its read failed), kept for later, Discard cancelled, discarded and not (the
delete failed), and refused beside another change. Those are one of each way a
result is told. The code has eighteen ways, and the test file names fourteen of
them: its other seven are failures told as those are, in other words (a Restore
whose project the editor cannot take, whose record cannot be read, whose lock
the browser refuses, whose session another tab has, that an Open overtook, or
that would lose changes not kept; and a Discard whose session another tab has),
and the drawn walks take all fourteen. The four it leaves out: a Restore whose
session is no longer there, whose pictures cannot be read or whose project
cannot be opened, and a Discard whose lock the browser refuses
(`src/adapters/storage/recovery.ts:254`, `:258`, `:260` and `:441`). No fault
hides there: each comes back as a refusal in words, and `offerLogic.ts` tells it
by the same line as the other failures (`say(answer.message, true)`). Run once
by hand with all fourteen: 93,098 states by 1,761,053 runs, no fault, but a
minute long; and on a copy with all eighteen: 131,530 states by 3,014,589 runs,
and 40,000 drawn walks, no fault. The rename's (21,514 by 231,403 runs) leaves
out a bend's words and Save's, which its other walks take. No fault, no
exception. With the code before, every named sequence and every walk of the
sessions fails; so do the rename's walks and all but one of its named sequences,
with the messages told as they were. Three planted faults in the sessions' code
and two in the rename's each turn their walks red. The journeys
`sessions-last-answer-heard` and `rename-refusal-heard` hold the page's own
part, and both fail on the page built from main. No screen reader was used:
"heard" means written to the status region.
Wish CORE-12.28 — retired — paid by this entry for the rename and "Finish
renaming ... first"; its other refusals, a route or a point not moved or not
added and the transport's "nothing to play", are now in wish CORE-08.5, which is
rewritten to what is left.
Digest rules applied: the app opinion's Level ("an AA failure blocks");
Nielsen 1; house conventions.
**Assumption:** CORE-08.A28 — two sentences are new, for the owner to see. A
Restore refused because another change is held says "This saved session was not
restored. Another change is in progress. Finish it, then try again.", on its row
and aloud: the last two sentences alone are a field's refusal too, and said
while the field's copy showed they were never heard, so "Restoring the saved
session..." was the last heard with nothing restored. And "Look again" that
finds none says "No saved sessions were found.", aloud only, since the offer
goes from the page and an earlier "could not be read" stayed the last heard —
undo: for the first, in `offerLogic.ts` give `held` back `WORDS.gestureOpen`
alone, which brings that fault back; for the second, take out `look`'s line that
says `noneFound`. Each undo turns tests and walks red that then have to be
changed with it (each tried on a copy, 23 Dec 2026). The first, four: in
`offerLogic.test.ts` the test of a Restore refused while a change is held, and
in `offerHeard.test.ts` one named sequence and two walks (a field refused among
the answers, and the drawn one); no browser journey asks for that sentence. The
second, five: in `offerLogic.test.ts` the test of "Look again" finding none, and
in `offerHeard.test.ts` one named sequence and three walks (from a failed
listing, the drawn one, and every state); and in the browser the journey
`the-offer-says-each-answer-once`, which fails too
**Supersedes:** none
**Deferred:** CORE-08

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
