# CORE-24 — One shared limit on flashing

## Intent

Nothing a viewer sees should flash more than three times in any one second,
whatever the author combines: highlighted areas, arrival effects and reveals, in
the editor's preview, an exported page and a video alike. Today nothing bounds
them together, and no viewer can meet them until this is built. That is the aim.
The proof is narrower: what is counted stands in for flashing, since no
validated flash analyser is used here.

## Acceptance criteria

- [x] The contract under "What stage 1 must settle" is written and backed by
  counterexample tests, and Codex has read it (its stage check, as the owner
  accepted) before any builder starts on the rule. Limit: the rule was begun on
  the contract as read at f5062a16; clauses changed later were read later, those
  of 45d61b0a by the landing's own review.

  Evidence: the clauses C, F, W, P and O below, and the 60 tests of
  `src/core/flashing/counterexamples.test.ts`, with a slow, plain counter of
  their own. Codex read it in the stage's check, six readings, none with
  anything that would stop a landing. The third read the whole contract, at
  b1b26d4d, and the fourth its mends, at f5062a16; the rule's builder then began
  from that commit, on a branch of its own. Limits: clauses changed after that,
  in aa9ae23e, 0b461a47, 520e409a and d47a1b18, and later readings read them, so
  the rule was begun before their last words. What 45d61b0a changed came after
  the last reading. And a test holds part of a clause only where the clause says
  `Held by:`.
- [ ] The rule is pure, in src/core/flashing/: at most three beginnings and
  three endings in any closed window, of the length it is given, so that no real
  second as painted holds a fourth, at any place. Tests hold the edge of exactly
  three and windows that cross a whole second; order and repetition do not
  change the answer, up to the most that one call may be given (F10); a planted
  fourth fails.
- [ ] Three counterexamples are tests that fail without the rule's counting: a
  shape moving within one place; a dip that does not reach nothing; an edge
  crossing a pixel again by the camera's motion.
- [ ] Areas and effects, with the whole frame as one place: the recorded area
  cases (several areas over one another, stops 0.05 widths apart, no pauses, the
  lead at its usual 0.2 image widths a second, "at arrival", fades of 100 ms:
  five in the first second, nine at 2×; at 0.08 apart, three and six) and
  effects at close stops give at most three. A scene with nothing added draws as
  before; one area alone and one effect alone draw as before where they keep the
  limit. A fade of 0 ms in a hand-written project obeys. A changed setting
  changes the answer at the next frame.
- [ ] Reveals, with places on the screen: the recorded case (a lead going by
  turns between two places 0.15 widths apart, 14 stops, no pauses, 1 width a
  second, a hard spotlight of the usual size, 60 frames a second on 1920 by
  1080, counting completed uncoverings, each time it uncovers a place and leaves
  it, in the first second: four at the place it starts from, seven at 2×; three
  and six at the other; seven and thirteen together) gives at most three; one
  pass of the lead alone draws as before where it keeps the limit; the camera's
  transform is in the count, and so is a line's added edge.
- [ ] Scenes that mix areas, effects and reveals, with and without the camera,
  keep the limit. They are built in memory, so none waits for FEAT-08.
- [ ] At the limit a sequence softens: the lead's timing, the stops and the
  scene's length do not change (the owner, 27 Dec).
- [ ] Above 2×, during a drag, and after a drag or a jump, the picture is held
  or shown without added features, which go and return in counted stages (F12),
  and a reveal keeps the cover it had, never the whole picture (the owner's card
  of 27 Dec on double speed, dragging and jumping). A reversal is treated so
  too, by the orchestrator, for stage 1 to settle. The transport's whole
  accepted range, 0.1 to 16 in both directions, is tested, with seeks, drags,
  reversals, repeated pause and resume, and changes of mode.
- [ ] The preview, a video and an exported page show the same thing at the same
  moment in ordinary play up to 2×. The page cannot be set faster; a second of
  video never covers more of the scene's time than the top speed allows.
- [ ] A test fails when a feature is left out of the pass, when the camera's
  transform is, and when the rule above 2× is removed.
- [ ] A browser test on real canvases shows that the features were drawn; the
  cost is measured on a long scene; `project/a11y/coverage.json` says what is
  and is not measured. WCAG 2.3.2 is claimed no further than that evidence.
- [ ] The pull request that brings the shared rule answers the abstraction
  plan's §16, and a decision holds the answers.
- [ ] It changes only these paths: src/core/flashing/**;
  `src/core/feature/contract.ts`; `src/player/compose.ts`;
  src/player/transport/**; src/features/{highlighted-areas,arrival-effects,
  reveal-background}/**; src/features/camera/**; src/features/line-glow/**;
  src/features/markers/{model/markers,draw/markers}.ts;
  `src/features/catalogue.ts`; `src/editor/shell/previewLogic.ts`; the video's
  `src/editor/export/exportJob.ts` and `src/adapters/video/framePlan.ts`;
  src/exported/**; tests/a11y/** and `project/a11y/coverage.json`; and their
  tests, the player's tests of them included. Each stage's brief completes its
  own list first.
- [ ] Its pull request has a `## What to try` section for the owner, and its
  merge, which publishes, leaves the published page working (PLAN-7's line, wish
  PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: Scoping: the contract for what is counted and what is presented,
  on paper and by counterexample tests, read by Codex
- [ ] Stage 2: the rule, pure, in src/core/flashing/
- [ ] Stage 3: the contract's member, the composer's pass, areas and effects,
  the whole frame as one place; after FEAT-10's stage 1b
- [ ] Stage 4: reveals, the scene's view, a line's added edge, and places on the
  screen
- [ ] Stage 5: above the top speed, every output path, and the proof

Tick a stage in the commit that lands it on main.

## What stage 1 must settle

What follows is the settled design, not yet built. It was made from three
readers' drafts on the code, the orchestrator's decisions, Codex's blind draft
and four plan reviews, stage 2's and stage 3's designs of 2 Jan 2027, and the
owner's answers of 27, 28 and 29 Dec and of 1 Jan 2027. The proof belongs to
stages 2 to 5; a counterexample test holds part of a clause now only where the
clause says `Held by:`. The clauses run C, F, W, P and O. The earlier questions
are mapped to them at the section's end.

**Counting**

- C1. An event is one element's rise in drawn strength and the fall after it:
  one beginning, at the rise, and one ending, at the fall. A renewed rise is a
  new event, even after a dip that does not reach nothing. What is lit in the
  first frame begins at time 0. Held by: the example of such a dip in
  `src/core/flashing/counterexamples.test.ts`. To prove: stage 2, the count;
  stage 3, the listing (C9).
- C2. An area's fill and edge take one rise together while they share one fade;
  either alone takes that rise, and neither showing takes none. Where the two
  overlap in unlike colours, one fade can brighten and darken a place by itself,
  as a black edge over a white fill does on black: over a whole fade in and out,
  one rise is counted and two are seen. Open: how that is charged, for stage 3
  (C7). Parts timed apart are separate elements; footprints are checked apart
  wherever movement can renew the strength at a place (C4). A ripple is three
  events, one a ring; a glow is one. Pop, grow and pulse are counted by the
  passages of the marker's edge, for each shape, over each fixed point: out and
  back are two where an edge passes the point once each way, and a shape can
  pass it more often (a flag's pop, four times in all). The last partial growth
  and a shrink to nothing are included; at zero amplitude there are none. Rests
  on: `src/features/highlighted-areas/draw/areas.ts`;
  `src/features/arrival-effects/model/shapes.ts`; `swells.ts`, 43 to 97, on the
  held branch. Held by: the examples of a pulse on a square and of a pop on a
  flag, in `src/core/flashing/counterexamples.test.ts`. To prove: stage 3; pop,
  grow and pulse, FEAT-10's stage 2.
- C3. A reveal is one event for each stretch (C4) of each head's travel, for a
  spotlight and an angle of view alike. The same rule of counting holds at any
  softness, but a soft edge can renew the strength at a place that a hard one
  keeps lit, so it is checked for the softness set (C4). Rests on: `leadAt` in
  `src/core/timing/timeline.ts`, which answers for any time; the reveal's
  `evaluate` sees one moment. To prove: stage 4.
- C4. An event passes any point once at most. A path on the screen, after the
  camera, starts as short straight pieces. Two are joined only within one
  element, and only where a pure check shows that no point is left and met again
  or has its strength renewed, as a dotted edge carried straight across it does;
  changing size and heading are in the check. What is not proved is split.
  Rests on: `src/features/highlighted-areas/draw/areas.ts`, 14 to 18 and 56 to
  69. Held by: the example of an edge the camera carries, in the same test file.
  To prove: stage 4. Open: how finely a dotted edge is split, for stage 4.
- C5. Places. At stage 3 the whole frame is one place and every event touches
  it. At stage 4 a fixed grid, in shares of the frame, replaces it: an event
  touches each cell its whole swept footprint meets, through the camera. That
  errs only toward softening or leaving out. Stage 3's expected values are
  replaced at stage 4, never weakened. Author sees: at stage 3, areas far apart
  soften each other. Held by: the example of a shape moving within one place. To
  prove: stages 3 and 4. Open: the grid's fineness, by measurement in stage 4.
  Open too, for stages 4 and 5: which way a cell last went (P5), where one side
  of a moving element brightens a point in it and the other darkens another.
  (CORE-24.A2)
- C6. The scene's view is itself a counted element, with nothing else added too:
  its pan, its zoom and a change of the background's placement can give every
  place a beginning and an ending, and are charged at every place unless a
  smaller bound is proved. A view that does not change takes nothing. A speed or
  a distance alone proves no bound for an arbitrary picture. Only the author's
  own zoom and pan of the preview are outside the count, and `coverage.json` is
  to say so. Rests on: `src/editor/shell/previewLogic.ts`, 30 to 35. Held by:
  the examples of the view alone over a still picture, in the same test file. To
  prove: stage 4. (CORE-24.A2)
- C7. Areas over one another are measured twice: in the recorded first second,
  the first area counted at 0, and in the worst closed second of at least eleven
  stops. The recorded five and nine, three and six agree with one showing for
  each area, the first at 0; how they were counted is not on record. Stage 3
  measures the first and the worst closed second with the fill alone, the edge
  alone, both, and both in different colours over one another, through both
  halves of the fade. A reveal has two measures, kept apart: flashes drawn at an
  end place (at the starting place the recorded four, and seven at 2×; at the
  other three, and six at 2×) and stretches charged. The held branch's growing
  intro is measured apart from both. Author sees: a reveal softened more than
  its drawn flashes need. Rests on: `reveal.ts` at d1772747, 162 to 169 and 242
  to 259. To prove: stages 3 and 4. Open: the count of stretches, for stage 4.
- C8. The pass sits in `compose`, straight after `contentStage` and before any
  feature is evaluated, so the markers' scales are limited too. Its answer is
  built once for a scene frozen through, for each case of less motion, and read
  at every frame; asking a scene's length builds none, and no renderer keeps
  state. It hangs on the scene, the picture's shape, the content's end, that
  case, and what the catalogue's features declare, their waits included, in
  order; from stage 4 on the frame's shape too, as the export settings give it,
  never on pixels. So what it charges must hold at every size a picture is drawn
  at: an added edge's fade has a stroke for each pixel it spans, 32 at most, so
  a place that stays level at one size can fall and rise at another (C11). Rests
  on: `src/player/compose.ts`. To prove: stage 3. Open: the cost in a browser at
  1,000 and 10,000 stops, of a build, a frame and an edit, for stage 5.
- C9. Each counted form has two halves: it lists its events, and it draws the
  joined ones held. A test removes each half and must fail. Holding needs the
  prepared shapes, since the evaluated value omits invisible areas and expired
  effects. Every added feature declares its flashes, or the stage that will
  count it, or that it is not counted, with the wish that holds it; the last is
  for what P1 leaves out alone, the crowd among the added features (CORE-24.6).
  A cue with no kept form is not drawn. Where a listing fails, the feature is
  not drawn on that route, and that is reported; a reveal stays covered instead
  (F6, F8). A pure function of the feature's says whether its drawing shows at a
  moment, and is taken off before the rule is called; where it fails, the cue is
  left out, and that is reported. Rests on:
  `src/features/highlighted-areas/model/areas.ts`, 94 to 99;
  `src/features/arrival-effects/model/arrivalEffects.ts`, 142 to 146. To prove:
  stage 3, in its part 2 that a crowd so declared passes, that a feature that
  declares nothing fails, and that a counted feature claiming the crowd's
  exclusion fails too; reveals, stage 4.
- C10. The flash limit takes the proposed cues, their events at each place and
  the window. It returns one schedule and the reason for each change or refusal.
  It reads no clock and draws nothing. The kept cover (P9) and the allowance
  (P5) are not in it. Times are the scene's; light present at the start is
  charged from 0 to the end of its rise. The composer alone turns the content's
  times into the scene's. What is drawn at the content's first moment rises
  from 0. Any other change begins at its own moment: a fall at the first stop,
  when the lead really leaves it, even where it takes no time. A change that
  begins at the last moment shown, or later, is listed only if its own drawing
  shows it there; one under way is charged up to it. A cue that never draws is
  not listed. A time before the scene's start is wrong, as `before-scene`. A cue
  carries the plain values its forms are made from; each feature gives one maker
  of forms. They come as authored first, then with the fewest gaps held, then
  the earlier gap; the first that passes is kept. A wrong cue, or one with no
  proved form that passes, is left out alone. A name given more than once is one
  cue where every detail is the same; where any differs, its place in the order
  included, all of them go. A wrong window leaves out every cue, and so do too
  many given in one call (F10). An event is known by its cue and its own name.
  To prove: stage 2; the times, stage 3.
- C11. A line's added edge counts wherever its drawn strength rises again:
  passages of each trail, returns on one route, round ends, the inner edge
  beside the line, the outer fade, and what shows through the moving gaps of a
  dotted or dashed line, on one straight trail too. The line actually drawn is
  followed, with its widths, the view and the preview's least widths (O1).
  Strokes that make one fade are one drawing. Held by, in part: the examples of
  an added edge, on trails that follow one another and under one dotted line, in
  the same test file. To prove: stage 4, with one scene drawn at 960 by 540 and
  at 1920 by 1080, sampled at 25 frames a second without preview width
  adjustments: a solid white trail of length 0.04 and thickness 2, its black
  edge reaching 10 reference pixels at softness 100, whose lead goes in 800 ms,
  with no pauses, between nine stops by turns 6.5 and 5.5 from a place.
  Unlimited, it gives that place one beginning at the smaller size, four
  beginnings and four endings at the larger. The same safe schedule is required
  at both sizes.

**The fourth cue**

- F1. Softening comes first, within one element only, and is then fixed: a
  ripple's joined rings are drawn as one swelling disc, and an element is held
  lit rather than falling and rising again. Elements at different spots are
  never joined: that shows a later point early. The lead, the stops, the route
  and the scene's length never move. A pulse that would break the limit is held
  at its size between neighbouring swells, as few as pass, at the most from its
  first peak to its last; its ending, the lead's times and the scene's end stay.
  Author sees: rings as one disc, or a cue held lit. The view is settled first.
  Its own count comes first: a continuous sweep is a succession of changes, not
  one. The authored view is kept where that count passes in both directions;
  else the scene is drawn with the camera centred at zoom 1, in all three
  outputs, the camera's share of the scene's length kept. The background's own
  placement, the camera's settings and every authored time stay. Every other cue
  is then counted through the view chosen; another view means the whole count
  again. Author sees: the camera stays still for that scene, and a note. (The
  owner, 1 Jan 2027: still for the whole scene, not counted jumps.) Held by, in
  part: the adjustments chosen by hand, and the pulse held from its first peak
  to its last, in `src/core/flashing/counterexamples.test.ts`. To prove: stages
  2 to 4; the pulse, FEAT-10's stage 2, which follows stage 3; the view, stage
  4; FEAT-06's zoom stage proves it again.
- F2. Step one, the owner's decision. A cue is an area's whole showing, one
  effect at one stop (its joined rings or softened swells included) or one
  opening of a reveal. One that, softened, would still be a fourth beginning or
  ending within one window (W1), at any place it touches, is left out, whole:
  never early, never moved, never cut short. An effect or area that alone still
  fails, or cannot be proved, is left out, its settings kept. A route's added
  edge is one cue. Where it cannot keep the limit, it is left out for the whole
  route and the line stays as authored. (The owner, 1 Jan 2027.) Author sees: a
  fourth quick cue missing, not late. To prove: stages 2 to 4.
- F3. Cues are admitted in the order of their authored first light; ties go by
  the project's own order, the feature's place in the catalogue, the route's in
  the scene and the stop's on its route, a stored key carried with each cue, and
  last by its own name, never the order a list arrives in. Later cues are
  counted without the ones left out. The result is counted again, whole, for
  both directions drawn: four fade-ins that end together begin weakening
  together in reverse. That count is made afresh from the chosen forms, outside
  the ceiling (F10); if it fails, every cue is left out, each with its reason,
  and a reveal stays covered. Charged whole (W3), one count is safe for both
  directions: whatever it lets through holds no four within the window, played
  either way, in a scene of up to a day (W1). It rounds the time between two
  moments to seven decimals of a millisecond, then to whole microseconds, so its
  answer is the same both ways for times of up to seven decimals. Times an
  author sets are whole milliseconds; a time reckoned from a length and a speed
  can have more decimals, and there, about half a microsecond past the window's
  end, the two ways can differ, harmlessly. A light still on at the scene's end
  is no beginning backwards (P3, P5). Held by, for the need to count again: two
  adjustments in the same test file, safe at one place and not beside it. To
  prove: stage 2, with shuffled input.
- F4. Four areas set to show always, or until arrival, in one part of the
  picture are four beginnings at once. The owner chose: "the first three show,
  the rest are left out with a note, and a reveal that would be unsafe stays
  covered". First means F3's order among every cue there, not among areas alone:
  each event admitted earlier at that place and within one window of theirs
  (W1), an effect's first glow with a still view too, takes one of the three,
  beginnings and endings apart; a cue can hold several (C2). Beside an effect
  that rises at 0, 4,000 and 8,000 ms, two areas lit from 0 show; beside one
  that rises at 0, 1,200 and 2,400, none. One area alone draws as before where
  it keeps the limit, the criterion's own promise. Where the camera's view
  moves, its changes are counted first (F1), and even one move can take the
  third area's place. Where the camera carries the area's edges across one place
  a fourth time within a window, the area is left out (F2). (The owner, 1 Jan
  2027.) To prove: stage 3, with an effect's first glow, then each of those two
  effects, ordered before four areas always lit; with the camera, stage 4.
- F5. The rule yields, with the timetable, a report of each cue left out: which
  stop, which element and why. The silence accepted under CORE-24.A1 covers
  softening only. Author sees: a note saying which stop and why, due when
  authors can first meet such a project. It names the stop, or the route or the
  scene where no single stop is the cause; it says what was changed and what the
  author can try; it is announced as a must-hear message (`UI-STANDARDS.md`,
  System status, Error prevention and recovery). To prove: stage 2; the note,
  FEAT-08's stage 2. Open: the note's design, for the owner, by then.
- F6. A reveal is one element whose drawing is replaced as a whole, never added
  to. It starts with nothing uncovered. After each admitted opening it draws
  those admitted so far, as softened, and from then on the cover as it then was,
  kept in the scene. That is what "stays covered" draws; with none admitted this
  reveal uncovers nothing, and the background stays covered but for what another
  route's reveal uncovers. A cover kept on the screen instead would show places
  the lead has not reached. Rests on: `src/player/compose.ts`, 588. To prove:
  stage 4.
- F7. The camera carries a kept cover's edges across places for as long as it
  stays. So each further opening is counted in the whole drawing to the scene's
  end, the change into the kept cover included, in both directions drawn. What
  cannot be proved is refused; the drawing already checked stays, with nothing
  rolled back. Every form is frozen when kept: the moving head, the growing
  introduction and the trail, growth included. A later opening never shows a
  refused stretch. Rests on: `reveal.ts` at d1772747, 128 to 143. To prove:
  stage 4, with an opening that replaces an older one and the same opening
  refused.
- F8. Nothing uncovered is safe only while the mask is drawn; without it the
  whole background shows, and a drawing that throws can mark a shared mask. So
  each element's mask work is isolated and failed work discarded; where no safe
  picture can be made, a checked one is held or the output stops, in the preview
  and the exports alike. Rests on: `src/player/compose.ts`, 442 to 446, 556 to
  565 and 583 to 603. To prove: stage 4. Open: how it is built, for stage 4.
- F9. The cost. An opening that would pass one place a fourth time is lost.
  Where the camera sways, one can also be refused for its kept edge, though a
  later opening would have replaced it. In the recorded case (14 stops by turns,
  150 ms legs, 2×) a kept edge sways about 9 pixels at 1920 and one point has
  five beginnings in 2,000 scene ms (arithmetic, not drawn), so the reveal may
  never open, if F1 leaves that camera moving, which is not shown here. A still
  camera can cost as much: where three areas set to show always overlap at a
  spot from the start and the reveal's opening comes there 250 ms later, the
  opening is the fourth, and if it is the scene's only one the reveal stays
  covered for the scene. Stage 4 may admit several openings together, counted
  whole, to lose fewer. Open, for stage 4: which goes first, where another cue
  was authored between them (F3). Author sees: a reveal that can stay covered
  for a whole scene, as the owner accepted for step one on 29 Dec 2026. To
  prove: stage 4. (CORE-24.A3)
- F10. Why the pass is safe and ends. (i) It admits cues as counted; not shown:
  that each form lists its events rightly (C9). (ii) Events are counted by
  element, so removing a cue adds none to another element; refusing an opening
  can add to its own reveal, since the older cover stays longer (F7). Not shown:
  that no other element gains any in the visible picture, where an area can hide
  a reveal's moving edge. Only strengths measured apart, with timing and camera
  fixed, are independent, and the whole-drawing check needs no more. (iii) The
  empty drawing passes, the list is finite and each admission keeps the whole
  within three and three; not shown: that each check ends, so splitting (C4) has
  a stated bound and a cue unresolved there is refused. (iv) A reveal only takes
  a drawing counted to the scene's end; not shown: that it ever opens. The
  ceiling is 1,000,000 a call, provisional: each charge (one event at one
  place), form tried and piece looked at spends one as it is made, failed ones
  too. It is spent in F3's order, once the cues' details have settled repeats
  and conflicts. A cue finished with the last unit is kept where that form
  passes, and left out where it proves a fourth; F3's last count stands over
  both. One unfinished there is left out whole, and so is every later one. What
  one call may be given is a limit of its own: 1,000,000 cues, one given again
  counted each time; past it none is shown, and one report says so,
  `too-many-given`. Stage 3 proves that the composer stays within it. A maker
  cuts a path at every turn, and halves a piece a stated number of times at
  most. Author sees: in a very large scene, later cues missing that were safe,
  each with a note. To prove: stages 2 and 4. Open: the number of halvings, and
  the ceiling measured again, for stage 4.
- F11. (v) Also not shown: that the count stands for what is seen where one
  element is drawn over another; the window (W1); recovery (F12). The proof is
  of counted events and does not by itself establish the whole WCAG criterion on
  flashes (2.3.2).
- F12. Recovery after a jump. Four areas lit seconds apart can return together,
  four beginnings even after an empty second, and go together, four endings. So
  features are restored and removed in stages, each picture between counted as
  presented and each change charged, until the last is restored or refused. A
  new seek starts again from the picture then shown and never refills the
  rolling allowance. A press during play only pauses; a pending Move keeps its
  own handling; a press while paused on a picture between is taken only if the
  geometry shown is current and safe. Author sees: features returning in steps;
  now and then, a refused press. Rests on: `src/editor/canvas/dom.ts`, 133 to
  139 and 434 to 457. To prove: stage 5.
- F13. Step two, "later", is not built by these stages and not proved. Before it
  is built, a delayed cue is first proved safe at every place, in both
  directions and at every speed up to 2×, and proved to finish inside the scene.
  A cue left out by step one would show whole at the first moment with room,
  never early and at most 3 seconds of timeline late, the owner's figure; if
  later still, or unable to finish inside the scene, it is left out with a note.
  A delayed opening is dark until its shifted start. One timetable serves every
  speed up to 2×. Open: its design, after these stages, with Codex's blind draft
  and up to three reviews.

**The window**

- W1. The window is all the scene's time whose rises or falls can be painted
  within one closed real second at up to 2×: 2,400 ms, both ends counted. Four
  changes of one kind at one place share a window where the last of the four to
  begin does so no more than 2,400 ms after the first of them to finish, or
  before it, as where they overlap or nest. Any four are compared, however they
  overlap or nest, not neighbours alone. Each change is charged whole (W3), so
  it runs from the picture before that second's first: twice the sum of 1,000
  and two of the transport's longest steps. It holds in uninterrupted play, each
  advance painted once, in order, at most one tick late on the same clock. P4
  and P5 guard play begun again and advances not painted. Save for a clock's
  rounded steps, told of below, the arithmetic here and in F3 is promised for a
  scene of up to a day, 86,400,000 ms: in a longer one the moments themselves
  are rounded, the count promises nothing, and what holds is P5's admission,
  which counts what is painted. Two cases near 9,174,926,078,203,100 ms, with no
  test, since no one makes such a scene: a span of 2,401 ms is 2,400 when turned
  about, and an advance of 7.143 ms is 8. Within a day too, a clock's many small
  steps can each be rounded up and together carry the scene further in one
  second than is reckoned here, though none is too long: P5's admission catches
  that before it is painted. Advancing and painting stay apart. Rests on:
  `src/player/transport/transport.ts`, 181 to 184;
  `src/editor/shell/previewLogic.ts`, 54 to 57. Held by, only for any four and
  for the length given: the two examples of five spans in
  `src/core/flashing/counterexamples.test.ts`. To prove: stage 2, by hand-run
  clock tests of rises and of falls; each output, stage 5. (CORE-24.A4)
- W2. Three clock cases at 2× show 2,200 scene ms to be too small: four rises in
  a painted second that covers 2,220; four, 749 apart, in one of 2,300; and four
  falls begun across 2,520. Charged whole, 2,400 is enough for this preview, in
  a scene of up to a day, a clock's rounded steps apart (W1), and 2,200 where
  each advance is painted at once. All are arithmetic from the drawing order.
  Held by, for the need alone, in the same test file: one painted second at 2×
  by two clocks, and the falls by a clock of their own, in stage 2's test "keeps
  three of four fades, though they begin across 2,520 ms". To prove: as W1.
- W3. A peak no picture shows can hide where a fall starts. So a rise or a fall
  is charged for the whole interval in which the strength could be growing or
  weakening, continuations included. To prove: stage 2. Open: charging a moving
  shape for the whole time its footprint could cross a place, for stage 4.

**Presentation**

- P1. A counted feature is an area, an effect, a reveal, the scene's view or a
  line's added edge. The ordinary line, the lead, markers and labels, and the
  crowd are outside the count, and can flash by themselves: an open shortfall,
  neither claimed nor measured against WCAG 2.3.1 or 2.3.2, and `coverage.json`
  is to say so (CORE-24.6: measure them, then count them or record an
  exception). A picture is true (as ordinary play draws it), still (P2), held
  (nothing is painted; the last picture stays, the camera too) or between: some
  counted features drawn and others not, as at one stage of a staged return or
  removal (F12). A picture between is counted as presented, each change charged
  like any other; the staging ends at the last feature restored or refused. One
  refused stays out of every later picture until its return is admitted (P5). A
  picture that lacks it stays between, after the staging ends too; it is true
  again once every difference from ordinary play has gone (P10), each missing
  feature admitted or no longer drawn there. Ordinary play is W1's uninterrupted
  play: it is left at the first advance not painted, or part that fails to draw,
  and joined again at the first true picture, with nothing then left to restore.
  Joining it again forgets nothing: what was painted keeps its count, and the
  way it last went (P5). Held by, for what is not counted: the examples of the
  lead by itself and of a black ordinary line, in the same test file. To prove:
  stage 5.
- P2. In the still form the camera is centred at zoom 1 and no area, effect or
  added edge shows; a marker keeps its ordinary size and a reveal its cover
  (P9). The change into it and out of it is charged at every place. All else is
  drawn. Where the added features cannot all go at once, they go in counted
  stages first (F12): each picture between is admitted, then held until the next
  one is. Where no stage is admissible, as when centring the camera would lose
  four at once, the last checked picture is held whole, camera and route with
  it, until one is, however long that takes. A hold that only an act of the
  author's or the viewer's can end stays, but is told of: a status, seen and
  announced, says so and offers a way back to a request that is safe
  (`UI-STANDARDS.md`, System status, User control and freedom). That way back
  cancels what was asked and not yet painted: the playhead returns to the
  picture shown, paused, at normal speed. Open, for stage 5: the way back where
  a change of size or an edit caused the hold, since this undoes neither.
  Cancellation clears only the unpresented requests withdrawn, including their
  seek marks, and what was owed for them alone. It makes no new seek or paint.
  The last picture, cover, counts and directions stand. P5 admits the next
  paint. The still form, once painted, lasts at least one real second from its
  first painted picture, the first with none of those features, even if play is
  back at 1× sooner. Author sees: a second or more without areas, effects or a
  line's added edge after fast play, the camera centred; in a hold that no wait
  ends, that status. Rests on: `src/player/compose.ts`;
  `src/features/catalogue.ts`. To prove: stage 5, entering 4× with four lasting
  areas, admitted seconds apart, three of which can go at once and the fourth
  more than a second later; and at zoom 2 with four spotlights, admitted apart,
  that end together at the centre, entering that hold and leaving it by the way
  back, with nothing painted between; and a jump made while paused, held, then
  cancelled by the way back, with a fourth change tried at once, which P5
  refuses. (CORE-24.A5)
- P3. Play in one direction up to 2× is true, once any still form and any staged
  return (F12) are over and nothing refused is still missing (P1). That is
  ordinary play's: a part that fails to draw interrupts it (P1), at 1× too, and
  the picture may then be between, or held, as P5 admits. Play above 2×, either
  way, is still, the route moving once the still form is admitted; until then
  the added features go in stages, the picture held from one to the next (P2). A
  seek, a drag or a change of direction is still until one real second after the
  last of them, a single jump while paused included. The still form's second
  always starts at the fully stripped picture (P2). Play pressed at the end
  restarts at 0 if the speed is forwards, and else plays backwards from the end;
  either is true if admitted (P5), else still. Play pressed before a staged
  return has ended starts from the picture then shown: what is shown plays on at
  once; what is not yet restored is admitted or refused as any cue is (F3),
  sharing the one rolling allowance (P5) with play's own cues, and nothing shows
  uncounted or early. Author sees: areas go during a drag and return in steps
  when the thumb rests, let go or not. Rests on:
  `src/player/transport/transport.ts`. To prove: stage 5, with a part that fails
  at 1× and recovers, with no seek, staged return or refused cue. (CORE-24.A6)
- P4. A seek is marked at the player's `seek` operation, and the mark is kept
  until its picture is presented, or P2's way back withdraws the seek; the size
  of a step cannot tell one. Speed above 2× is read from the playback. The speed
  and direction of an advance stay with the position it produced until that
  position is presented; a stop, a pause or a later change of speed cannot erase
  the protection owed for it; only P2's way back can, by withdrawing the advance
  itself. Where several advances precede one paint, every protection due is
  kept. Rests on: `src/player/transport/transport.ts`, 218 to 222. To prove:
  stage 5, with a last fast step either way, a pause before the paint, a change
  of speed before it, and small repeated seeks. Open, for stage 5: small,
  repeated seeks in a drag; and when a seek's mark is cleared if a later seek
  overtook it before a paint, since the preview paints once for several.
  (CORE-24.A6)
- P5. One allowance lists the beginnings and endings painted in the last closed
  real second, by place. It is written after a paint, never at a tick; a paint
  that throws is charged. Play is charged the schedule's events where every
  advance was painted; any other change, every beginning and every ending it
  makes at each place since the last picture painted, so features return, and
  are removed, in counted stages (see F12). Catching up after advances not
  painted is such a change, and ordinary play is left there (P1). So is a change
  of drawing width, as when the pixel ratio or the preview's size changes, even
  where every advance was painted or none was due: it is admitted before the
  next redraw, whatever asks for that redraw. So is a picture that loses, or
  regains, a part whose drawing failed: it is admitted for that, or a checked
  picture is held. In play a true picture is admitted only if what it changes,
  the last second and the schedule's next keep the limit together. This
  admission, not the schedule's count, is what holds a change the schedule
  cannot know of. It also holds, within a day as in a longer scene, a second in
  which the scene's clock has gone further than W1 reckons, by one step or by
  the sum of many, and it looks before the picture is painted. The list keeps
  which way each element's strength last went at each place, through a pause and
  after ordinary play is joined again (P1): a rise that begins again there after
  a fall is charged (C1), within one scheduled event too. The still form may end
  on a scheduled beginning, the two rises being one where they are one element's
  (F1). Rests on: `src/player/compose.ts`, 443 to 446 and 556 to 565;
  `createDrawer` in `src/editor/shell/previewLogic.ts`; `src/exported/frame.ts`.
  To prove: stage 5, with advances left unpainted, as on the exported page
  fitted to no size from dark to 9,000 ms and then restored; a part that fails
  and recovers; a clock driven by hand from 80,000,000 ms at 2×, two advances of
  100 ms and then one each microsecond, with lights due 0.001, 800, 1,600 and
  2,400.002 ms later, which would paint four beginnings, at 0, 200.001, 600 and
  1,000 ms; and two cases on a drawing surface fixed at 960 by 540 of its own
  pixels, not in a box of that size on the page, where the pixel ratio goes from
  three to one. Over a dotted line, areas are admitted at 3,000, 3,300 and 3,600
  ms and it changes at 3,700, in play and while paused; today's drawing key
  (`keyNow`, 341 to 345) misses that, so the next redraw would paint it
  uncounted. Beside a white line of thickness 2, growing from (0.3125, 0.5) to
  (0.9125, 0.5) over 19,200 ms, its black edge reaching 10 reference pixels at
  softness 100, areas begin at 3,000 and 3,300 ms, the ratio changes while
  paused at 3,600, and play goes on: four of each at (412.5, 270), where either
  ratio alone gives three. Open: whether a resume that changes nothing counted
  is free, for stage 5. (CORE-24.A7)
- P6. Every affected place is admitted apart: a scheduled beginning in one
  cannot pay for a feature restored in another, and each keeps its own count and
  the way it last went (P5). A kept opening that moves with the camera is
  charged, and so is every removal, the last counted feature's too. Each stage
  of a return or a removal (see F12) is admitted so; if any place fails, the
  stage waits and the picture is held. Author sees: a freeze at each stage that
  waits, of no promised length (P2). Rests on: `src/player/compose.ts`, 526 and
  588. To prove: stages 4 and 5. Open: a dense scene may stay still for long,
  for stage 4. (CORE-24.A7)
- P7. With the playhead still, the limit wins over an edit, an undo or a redo.
  The rule's answer changes at the next frame; the picture shows it when
  admitted, with a redraw booked for the newest state. A change that leaves
  every counted value, the view and the drawn widths (P5) alone is free. Author
  sees: a lit feature's setting, dragged, updates about three times a second (an
  estimate; the three may come together, then a noticeable wait). Rests on:
  `keyNow` and `changed` in `src/editor/shell/previewLogic.ts`. To prove: stage
  5. (CORE-24.A8)
- P8. `drawNow()` answers true for a true or still picture and false for a held
  one; for a picture between (P1), after the staging ends too, true only when
  the geometry shown is current and safe to use (see F12). Author sees: a press
  on a held picture is refused; a press during play works, since it only pauses,
  by the owner's ruling; a press while paused on a picture between is taken or
  refused by that answer. A pending Move keeps its own handling. Rests on:
  `src/editor/canvas/dom.ts`, 438 to 457. To prove: stage 5, with a press on a
  picture between and a Move already pending (338 to 348); three features
  restored and the fourth, an effect, refused, then a pause and a press; and the
  same once that effect has expired. (CORE-24.A10)
- P9. A kept cover is the opening last shown, in a true picture or not, so after
  a partial recovery too. It is kept as geometry that does not change or as
  every input that rebuilds it, joins and the picture's dimensions included. It
  is the frame's fourth input, not a flag. It is drawn under the view actually
  admitted, at today's size, never on a replaced picture; where no view is
  admissible, the last checked picture is held, and told of where no wait can
  end that (P2). A reveal new since then uncovers nothing; one since removed is
  not drawn. A new seek starts the staging again from the picture then shown,
  and the rolling allowance is kept across it (see F12). Author sees: the
  opening stays behind as the lead moves on. Rests on: `src/player/compose.ts`,
  47 to 56, 318 to 319 and 520. To prove: stage 5, with a replacement and a
  resize, and with a reveal restored at a new place, another feature refused
  last, then a new seek. Open: which of the two is kept, for stage 5.
  (CORE-24.A9)
- P10. Recovery. Paused, frames are booked only while a redraw is due: one paint
  for each stage of the return (see F12), when admitted, until the last feature
  is restored or refused, then none, on the page too. Playing at up to 2×, once
  the still form's second is over, what is not yet restored is admitted or
  refused with play's own cues (P3); the picture is true only when it is what
  ordinary play draws there, and between until then (P1). Rests on:
  `src/player/transport/transport.ts`; `src/exported/frame.ts`. To prove: stage
  5, with Play pressed just after a refusal.
- P11. A protected reveal fails safely. Today a mask that fails lets the whole
  background show; F8's rule binds the preview and the exports alike: failed
  mask work is discarded, and where no safe picture can be made, a checked one
  is held or the output stops. Rests on: `src/player/compose.ts`, 583 to 590. To
  prove: stage 4. Open: how it is built, for stage 4.

**The outputs and the proof**

- O1. Preview, video and page share one `compose` and one schedule, built from
  the project and the frame, never from speed or frame rate. The preview's least
  widths (O2) can close gaps that the page and a video leave open, so the
  schedule must pass the count with them, at every pixel ratio the preview uses,
  and without. A change from one to another is charged apart (P5). The exported
  page offers and plays at most twice normal speed: the owner's card, "Keep
  double speed". Only a listed speed is passed on, on a change and on starting
  again; both lists end at 2, and a test holds them equal. The one schedule
  allows for twice normal speed whatever the viewer chooses.
  `project/a11y/coverage.json` is to say that a viewer's own player can play a
  video faster. The proof compares, at the video's own moments, the schedule's
  joins exactly, then the counted features' draw calls at one size. Author sees:
  at normal speed, softening that only double speed needs. Rests on:
  `src/exported/controls.ts`, 174 and 261; `src/exported/words.ts`, 49 to 51;
  `src/adapters/html/page.ts`, 74 to 77; `src/player/compose.ts`. It hangs on
  the frame's shape alone, never its size (C8). To prove: stage 5.
- O2. Differences that stand: the preview's least widths, which a second test
  shows are the only ones; its selection rings and guides, left out; the white
  behind the picture, the page's coming from its stylesheet; and less motion,
  which FEAT-08's stage 2 gives to a viewer of the exported page alone: the
  owner keeps effects and the camera moving in his own preview, as in the video,
  whatever the computer asks (his cards of 25 and 26 Dec 2026). Video rounds odd
  sides down; the page rounds its fitted size. Rests on:
  `src/adapters/html/styles.ts`, 59; `src/editor/export/exportJob.ts`, 246 to
  254; `src/player/size.ts`, 23 to 29. To prove: stage 5. Open: the comparison
  at real, unequal sizes, for stage 5.
- O3. Eight walks, each on a dense and a calm scene at even and uneven paints:
  each speed end to end; 2×, just above, and back; reversals; seeks while
  playing; seeks while paused; pause and play by turns; a short scene restarted
  rapidly; and a mix. A seeded random walk, short seeks and real mask calls are
  added. The count is taken from painted strengths, never from the allowance.
  Rests on: `src/player/transport/transport.ts`. To prove: stage 5.
- O4. The order is PLAN-11's: this item's stage 2, then 3; FEAT-10's stage 2 may
  follow stage 3; this item's stages 4 and 5; FEAT-08's stage 2; FEAT-03's stage
  2; FEAT-08's stage 3 and the features' own sections. Stage 4 proves the
  reveal, the camera and the added edge as they are on main then. Each later
  form (FEAT-03's reveal forms, FEAT-06's zooms, FEAT-02's drawn shapes) repeats
  the proof as it lands. So do CORE-23's custom markers, which scale an
  arbitrary picture with no drawn edge. Stage 4 proves the moving head of
  today's spotlight and angle of view. A form for less motion, still or stepped,
  is counted beside everything else drawn, and the result counted again, as any
  other is (F3). Three things stand before FEAT-08's stage 2 opens sharing, and
  its criteria name them. Rests on: the items' stages;
  `src/features/markers/draw/markers.ts`, 71 to 82. To prove: stage 5, over
  every form then on main. Open: the proof over each later form, for the stages
  that land them.
- O5. FEAT-08's stage 2 can open a hand-written project, so a minimal notice
  ships with it, before such projects open. It names each cue left out (the
  stop, the element and the reason, from F5's report) and says when a sequence
  was softened. It names the stop, or the route or the scene where no single
  stop is the cause; it says what was changed and what the author can try; it is
  announced as a must-hear message (`UI-STANDARDS.md`, System status, Error
  prevention and recovery). The editor counts a project both with less motion
  and without, since a viewer may ask for it where the author did not, and the
  page can tell no author. Both counts are for its reports; what it shows is the
  video's case (O2). Author sees: that notice, in the owner's words "a note
  saying which stop and why". Rests on: the way back for CORE-24.A1; F5. To
  prove: FEAT-08's stage 2, with accessibility tests, and with the preview, a
  video and the page compared while the computer asks for less motion. Open: the
  notice itself, for that stage.

**Where the earlier questions went**

The earlier list held 31 questions: ten on the design, four marked "still open",
sixteen from Codex at three landings, and the abstraction plan's. `Open:` names
the clause that leaves the rest to a stage.

- The mechanism chosen: C8, C9, F1 and W1. That 2× is the exported page's
  fastest: O1.
- What is counted: C1 to C3; backwards, F3.
- An event passes any point once at most: C4. Open: C4, for stage 4.
- Places: C5. Open: C5, the grid's fineness, for stage 4.
- When an event is charged: W3; the adjusted drawing, C4, F3 and F7. Open: W3,
  a moving shape's whole crossing, for stage 4.
- The still form: P2.
- One allowance at presentation: P3, P5 and P6. Open: P6, for stage 4.
- Changes without the playhead moving: P7 and C8. Open: P5, a resume that
  changes nothing counted, for stage 5.
- A suppressed reveal: P2 and P9. Open: P9, what is kept, for stage 5.
- Recovery: P3, P10 and F12.
- The brief's mandate: P9, C8 and O1.
- Still open, where the pass belongs: C8.
- Still open, whether the reveal's model sees where the lead was: C3.
- Still open, how pop, grow, pulse and the reveal's forms give their stretches:
  C2, C3 and C9. Open: C7, the count of a reveal's stretches, for stage 4.
- Still open, the cost on a long scene: Open: C8, for stage 5 at the latest.
- Codex at ad25ba1, holding against redrawing: P7 and P10.
- The preview's held picture against `drawNow()`: P8.
- The fourth input as a flag: P9. Open: P9, what is kept, for stage 5.
- "Added features" and the camera: P1 and P2.
- The match up to 2×: O1 and O2. Open: O2, real, unequal sizes, for stage 5.
- The order of the proof: O4. Open: O4, later forms, for the stages that land
  them.
- CORE-24.A1's way back: O5 brings the notice, on softening too, to FEAT-08's
  stage 2, so the silence ends there and not at its stage 3. An undo that works:
  "hold the opening of projects in FEAT-08's stage 2 until O5's notice works".
- Codex at af7e8a8, what is drawn during a drag: P2 and P3.
- Line glow in the still form: P2.
- When ordinary play resumes: P1, P2 and P3.
- Codex at b2e3a68, the first frame: C1; the recorded counts, C7.
- An area's fill and its edge: C2. Whether the recorded counts parted them: C7,
  which says that it is not on record; stage 3 measures each way.
- A drag's end: P3 and P4. Open: P4, small, repeated seeks, for stage 5.
- The permitted paths: P3 and P4, which need no word that the thumb was let go.
- A jump made while paused: P3, P10 and F12.
- Editing overlays in the match: O2.
- The abstraction plan's §16.1, all eleven questions: stage 2's decision holds
  the answers, for the rule's contract in C10; question 5 is answered for the
  rule alone. Question 7 is "no", justified by cohesion. Question 9 is yes;
  stage 3's decision will say why. Question 10 is "no", in its favour: each
  feature checks its own values and joins, and the composer needs no check; it
  is asked again at stage 5.

Beyond that list, and in no clause: smooth following might come back if the app
could read how light and dark a picture is. That is a possible design of its
own, not promised.

## Now

Updated: 2027-01-02

Next step: stage 2's close. The rule is built, in `src/core/flashing/`, on the
branch core-24/stage-2; main is taken in and its decision is written. Codex's
reading of the whole branch, the gate and the landing are left. Nothing calls
the rule yet. Then stage 3, whose design is settled and not built.

Eight assumptions wait for the owner's review: CORE-24.A2, and CORE-24.A4 to
CORE-24.A10 (CORE-24.8). They are to be put to him in plain words, each with
what an author would see and its undo, before stage 3 lands. No viewer meets an
added feature before stage 5 is on main.

Open question: Owner: the eight above (CORE-24.8).

## Context and sources

- [The decisions](../decisions.md): CORE-24, 2027-01-02; PLAN-10 and CORE-24,
  2026-12-28; CORE-24's first two, on softening and on fast play, are in [the
  archive](../decisions-2026-12.md)
- [FEAT-02](./FEAT-02.md), [FEAT-03](./FEAT-03.md), [FEAT-10](./FEAT-10.md) and
  [FEAT-08](./FEAT-08.md): what is limited, and what waits for it
- `reviews/codebase-abstraction-and-auditability-plan-2026-09-22.md`: §16
- `project/digests/wcag-2.2-aaa.md`: 2.3.2, three flashes

## Notes

- 2026-12-28 — Opened by PLAN-10 from wishes FEAT-02.2, FEAT-03.6 and FEAT-10.2.
- 2026-12-28 — Stage 1's tests are written, ahead of the rule they will hold: 27
  in `src/core/flashing/counterexamples.test.ts`, with a slow, plain counter of
  their own that no other code can import. They show counts that look reasonable
  passing four flashes in a second (a shape moving within one place, a dip that
  does not reach nothing, an edge the camera carries across a place),
  adjustments chosen by hand that bring each to three, the edges of the count,
  and one painted second at double speed by two clocks. Codex read the first of
  them (41f33f02): nothing that would stop a landing, six points to mend and
  three small. The counter changed (87ea2d17): an element lit in its first frame
  begins there; elements at one place are followed apart; times are compared in
  whole microseconds; a pulse on its own before four catches a count that tries
  only the first window; and an event can be charged for the whole span in which
  it could cross a place. The examples changed (c0a88e81): two adjustments, safe
  at the place first tested, gave five and six beside it; both stay as
  counterexamples, and the two that replace them give at most three of each at
  every place on the screen, in the frames tested. No test says what becomes of
  a fourth cue. Nothing is ticked: the rule is stage 2, and the contract's text
  and Codex's stage check are still to come.
- 2026-12-28 — The contract's text was written on 28 Dec 2026 in five parts
  (1aaa8cd4, 4fe50d0a, acd7246f, fce55f58 and the commit that adds this line),
  from the owner's answers of 27 and 28 Dec, the orchestrator's decisions and
  Codex's reads. The earlier questions were mapped to its clauses and their list
  removed.
- 2027-01-01 — The owner answered stage 1's three questions, word for word: "for
  each question, go with your recommendation, and carry this approach into the
  new writers". Each was put to him with the option now in force marked as
  recommended: the camera stays still for a whole scene where it cannot be
  proved safe (F1); a route's added edge that cannot keep the limit is left out,
  the line staying (F2); one area or one effect alone draws as before where it
  keeps the limit, and is else softened or left out (F1, F2, F4). Sixteen more
  examples (d800cd68), traces of numbers that build no rule, show why. The view
  alone, panning or zooming over a still picture, flashes a place four or five
  times in a second; quick trails with an added edge, or one straight dotted
  line, four times; the edge of one pulse on a square passes a place five times
  at 2×, and that of one pop on a flag four times at normal speed. Two of them
  state what is not counted: the lead by itself and a black ordinary line. So
  C6, C11 and P1 now count the view and the added edge, and C2 counts an effect
  by its edge's passages. C10 states the rule's contract; C5, C7, F5, P2, P4,
  P9, O1, O4 and O5 are brought into line. Nothing is ticked, and Codex's stage
  check is still to come.
- 2027-01-02 — The contract's words for stages 2 and 3, and its record. Stage
  2's settled design changed the clauses at b1b26d4d. Codex then read the whole
  contract: its 27 findings are mended at dce5b95a and f5062a16, its fourth
  reading's at aa9ae23e and its fifth's at 0b461a47. Stage 3's settled design
  changed the clauses at 520e409a, and C9's last words came in with the record:
  where a feature's answer fails, the cue is left out, and a reveal stays
  covered. Main was taken in first; its recorded counts for the reveal stand in
  the criterion, and three cited lines moved with its code. The record is seven
  decisions of this date, with nine assumptions, one of them reviewed by the
  owner, and wishes CORE-24.4 to CORE-24.7; the number CORE-24.3 is kept for a
  record slice that has not landed. Stage 2's rule is built on this contract, on
  a branch of its own, and is not landed. Nothing is ticked, and Codex's stage
  check is still to come.
- 2027-01-02 — Stage 1 closed: the contract is written, tested by example and
  read, and no rule is on main. Codex's sixth reading, of d47a1b18, found the
  ten points of the fifth mended, and gave 0, 9 and 6 of its own (would stop a
  landing, should be mended, small). Those fifteen are mended in 45d61b0a; no
  test changed. Four of them change what the contract asks and not its words
  alone, each put to Codex before it was written: what is charged holds at every
  size drawn (C8); the way back from a hold takes back what was not painted
  (P2); a feature may declare that it is not counted, only where P1 leaves it
  out (C9); and the notice of O5 is a criterion of FEAT-08. The mended whole is
  read again by the landing's own reading. The owner's words in force for this
  item, by card but for the last, as they were written down (the decisions of
  this date name the file; the session writing this did not see the cards). 26
  Dec 2026: "Limit areas and effects (Recommended)". 27 Dec: of reveals, "Yes,
  the same limit (Recommended)"; at the limit, "Soften it (Recommended)"; above
  double speed, dragging and jumping, "Yes, protect those too (Recommended)". 28
  Dec: on who checks, "Accept the stage check (Recommended)"; on a fourth cue,
  "Two steps (Recommended)"; for step two alone, "3 seconds (Recommended)" at
  the longest, "Leave it out (Recommended)" where a late cue cannot finish, and,
  of a second model's own design for it, "Accept, do it fully later
  (Recommended)"; "Keep double speed (Recommended)"; of lasting things that
  crowd, "Keep the first three (Recommended)"; of CORE-24.A1, "Accept for now
  (Recommended)". 29 Dec: of CORE-24.A3, "Accept for step one (Recommended)".
  Typed on 1 Jan 2027: "for each question, go with your recommendation, and
  carry this approach into the new writers".
- 2027-01-02 — Stage 2's rule and its record. Five parts, da23f072 to 2439a59a:
  the window, the count, the cues' details, the rule, and stage 1's own counter
  set to judge it. Codex read it twice, at 2439a59a and at 105dd216, and found
  nothing that would stop a landing; what was taken of its points is mended at
  ccbd3afc, 105dd216 and a85e9840. The rule was built on the contract as it
  stood at f5062a16; fa277c2f brings its words to the later clauses and gives
  one call a limit of its own (F10), and cb82c264 renames the reason for a wrong
  window, `wrong-window`, to `wrong-span`, since the built player's network
  guard takes the old word for the browser's own. At 41a5e166 the third of the
  three counterexamples that a criterion names, the dip that does not reach
  nothing, is put to the rule, as the other two were at 2439a59a. Left to stage
  3, with its makers: a bound on the details of all cues together; joins that no
  maker changes later; a test of how often one very long change is walked past.
  Codex's points on code written to deceive are not taken. Nothing is ticked.
- 2027-01-02 — The review that approved stage 1's landing (66e304cd) named
  limits. Each is now in its clause, in stage 2's decision, in FEAT-08's open
  question, or here. Stage 1's counter rounds once, to whole microseconds, where
  F3 rounds twice: for moments at 0, 800, 1,600 and 2,400.0005 ms, in a scene of
  120,000, it finds three forwards and four backwards. It judges in tests; the
  rule does not use it. Tracked already: FEAT-10.6, FEAT-10.13, PLAN-10.4 and
  CORE-12.1.
