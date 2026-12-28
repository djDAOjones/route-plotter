# CORE-24 — One shared limit on flashing

## Intent

Nothing a viewer sees should flash more than three times in any one second,
whatever the author combines: highlighted areas, arrival effects and reveals, in
the editor's preview, an exported page and a video alike. Today nothing bounds
them together, and no viewer can meet them until this is built. That is the aim.
The proof is narrower: what is counted stands in for flashing, since no
validated flash analyser is used here.

## Acceptance criteria

- [ ] The contract under "What stage 1 must settle" is written and backed by
  counterexample tests, and Codex has read it (a third round, `plan-flash`)
  before any builder starts on the rule.
- [ ] The rule is pure, in src/core/flashing/: at most three beginnings and
  three endings in any closed window of a second at any place. Tests hold the
  edge of exactly three and windows that cross a whole second; order and
  repetition do not change the answer; a planted fourth fails.
- [ ] Three counterexamples are tests that fail without the rule's counting: a
  shape moving within one place; a dip that does not reach nothing; an edge
  crossing a pixel again by the camera's motion.
- [ ] Areas and effects, with the whole frame as one place: the recorded area
  cases (several areas over one another, stops 0.05 widths apart, no pauses, the
  lead at its usual 0.2 image widths a second, "at arrival", fades of 100 ms:
  five in the first second, nine at 2×; at 0.08 apart, three and six) and
  effects at close stops give at most three. A scene with nothing added, one
  area alone and one effect alone draw as before. A fade of 0 ms in a
  hand-written project obeys. A changed setting changes the answer at the next
  frame.
- [ ] Reveals, with places on the screen: the recorded case (a lead going by
  turns between two places 0.15 widths apart, 14 stops, no pauses, 1 width a
  second, a hard spotlight of the usual size, 60 frames a second on 1920 by
  1080, counting each time it uncovers one of the two and leaves it: four in a
  second, seven at 2×) gives at most three; one pass of the lead draws as
  before; the camera's transform is in the count.
- [ ] Scenes that mix areas, effects and reveals, with and without the camera,
  keep the limit. They are built in memory, so none waits for FEAT-08.
- [ ] At the limit a sequence softens: the lead's timing, the stops and the
  scene's length do not change (the owner, 27 Dec).
- [ ] Above 2×, during a drag, and after a drag or a jump, the picture is held
  or shown without added features, and a reveal keeps the cover it had, never
  the whole picture (the owner's card of 27 Dec on double speed, dragging and
  jumping). A reversal is treated so too, by the orchestrator, for
  stage 1 to settle. The transport's whole accepted range, 0.1
  to 16 in both directions, is tested, with seeks, drags, reversals, repeated
  pause and resume, and changes of mode.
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
  reveal-background}/**; `src/editor/shell/previewLogic.ts`; the video's
  `src/editor/export/exportJob.ts` and `src/adapters/video/framePlan.ts`;
  src/exported/**; tests/a11y/** and `project/a11y/coverage.json`; and their
  tests. Each stage's brief completes its own list first.
- [ ] Its pull request has a `## What to try` section for the owner, and its
  merge, which publishes, leaves the published page working (PLAN-7's line, wish
  PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: Scoping: the contract for what is counted and what is presented,
  on paper and by counterexample tests, read by Codex
- [ ] Stage 2: the rule, pure, in src/core/flashing/
- [ ] Stage 3: the contract's member, the composer's pass, areas and effects,
  the whole frame as one place; after FEAT-10's stage 1b
- [ ] Stage 4: reveals, and places on the screen
- [ ] Stage 5: above the top speed, every output path, and the proof

Tick a stage in the commit that lands it on main.

## What stage 1 must settle

What follows is the settled design, not yet built. It was made from three
readers' drafts on the code, the orchestrator's decisions, Codex's blind draft
and four plan reviews, and the owner's answers of 27 and 28 Dec. The proof
belongs to stages 2 to 5; a counterexample test holds part of a clause now only
where the clause says `Held by:`. The clauses run C, F, W, P and O. The list
of questions below stays until every question is mapped to a clause.

**Counting**

- C1. An event is one element's rise in drawn strength and the fall after it:
  one beginning, at the rise, and one ending, at the fall. A renewed rise is a
  new event, even after a dip that does not reach nothing. What is lit in the
  first frame begins at time 0. Held by: the example of such a dip in
  `src/core/flashing/counterexamples.test.ts`. To prove: stage 2, by the rule.
- C2. An area is one event while its fill and edge share one opacity; a form
  that times them apart makes two elements. A ripple is three events, one a
  ring; a glow is one. Pop and grow are one rise each. Pulse is one for each
  renewed growth, its last partial growth included; at zero amplitude it has
  none. Rests on: `src/features/highlighted-areas/draw/areas.ts`;
  `src/features/arrival-effects/model/shapes.ts`; `swells.ts`, 43 to 97, on the
  held branch. To prove: stage 3; pop, grow and pulse, FEAT-10's stage 2.
- C3. A reveal is one event for each stretch (C4) of each head's travel, for a
  spotlight and an angle of view alike. Softness moves its edge, not the count.
  Rests on: `leadAt` in `src/core/timing/timeline.ts`, which answers for any
  time; the reveal's `evaluate` sees one moment. To prove: stage 4.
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
  errs only toward softening. Author sees: at stage 3, areas far apart soften
  each other. Held by: the example of a shape moving within one place. To prove:
  stages 3 and 4. Open: the grid's fineness, by measurement in stage 4.
  (CORE-24.A2)
- C6. Only the author's own zoom and pan of the preview are outside the count,
  and `project/a11y/coverage.json` is to say so; today's preview supplies
  neither. The scene's camera and the background's placement are counted. Rests
  on: `src/editor/shell/previewLogic.ts`, 30 to 35. To prove: stage 4.
  (CORE-24.A2)
- C7. Areas over one another are measured twice: in the recorded first second,
  the first area counted at 0, and in the worst closed second of at least eleven
  stops. A reveal has two measures, kept apart: flashes drawn at an end place
  (the recorded four, and seven at 2×) and stretches charged. The held branch's
  growing intro is measured apart from both. Author sees: a reveal softened more
  than its drawn flashes need. Rests on: `reveal.ts` at d1772747, 162 to 169 and
  242 to 259. To prove: stages 3 and 4. Open: the count of stretches, for
  stage 4.
- C8. The pass sits in `compose`: built once a scene, after `contentStage`, and
  applied each frame before `viewStage`, the markers' scales included. The
  result is kept for the same inputs (O1), so a changed one builds it again; no
  renderer keeps state. Rests on: `src/player/compose.ts`. To prove: stage 3.
  Open: whether the frame counts among them by its size or by its shape alone,
  for stage 3; the cost at 1,000 and 10,000 stops, of a build, a frame and an
  edit, not yet measured, for stage 5 at the latest.
- C9. Each counted form has two halves: it lists its events, and it draws the
  joined ones held. A test removes each half and must fail. Holding needs the
  prepared shapes, since the evaluated value omits invisible areas and expired
  effects. Rests on: `src/features/highlighted-areas/model/areas.ts`, 94 to 99;
  `src/features/arrival-effects/model/arrivalEffects.ts`, 142 to 146. To prove:
  stage 3; reveals, stage 4.

**The fourth cue**

- F1. Softening comes first, within one element only, and is then fixed: a
  ripple's joined rings are drawn as one swelling disc, and an element is held
  lit rather than falling and rising again. Elements at different spots are
  never joined: that shows a later point early. The lead, the stops, the camera,
  the route and the scene's length never move. Author sees: rings as one disc,
  or a cue held lit. Held by, in part: the adjustments chosen by hand in
  `src/core/flashing/counterexamples.test.ts`. To prove: stages 2 to 4.
- F2. Step one, the owner's decision. A cue is an area's whole showing, one
  effect at one stop (its joined rings or softened swells included) or one
  opening of a reveal. One that, softened, would still be a fourth beginning or
  ending within one window (W1), at any place it touches, is left out, whole:
  never early, never moved, never cut short. Author sees: a fourth quick cue
  missing, not late. To prove: stages 2 to 4.
- F3. Cues are admitted in the order of their authored first light; ties go by
  the project's own order of scenes, features and elements, a stored key carried
  with each cue, never the order a list arrives in. Later cues are counted
  without the ones left out. The result is counted again, whole, in each
  direction drawn: four fade-ins that end together begin weakening together in
  reverse. Held by, for the need to count again: two adjustments in the same
  test file, safe at one place and not beside it. To prove: stage 2, with
  shuffled input.
- F4. Four areas set to show always, or until arrival, in one part of the
  picture are four beginnings at once. The owner chose: "the first three show,
  the rest are left out with a note, and a reveal that would be unsafe stays
  covered". First means F3's order. One area alone draws as before, the
  criterion's own promise. This clause qualifies it in one case: where the
  camera carries the area's edges across one place a fourth time within a
  window, the area is left out (F2). To prove: stage 3; with the camera,
  stage 4. Open: the owner, on that one case.
- F5. The rule yields, with the timetable, a report of each cue left out: which
  stop, which element and why. The silence accepted under CORE-24.A1 covers
  softening only. Author sees: a note saying which stop and why, due when
  authors can first meet such a project. To prove: stage 2; the note, FEAT-08's
  stage 2. Open: the note's design, for the owner, by then.
- F6. A reveal is one element whose drawing is replaced as a whole, never added
  to. It starts with nothing uncovered. After each admitted opening it draws
  those admitted so far, as softened, and from then on the cover as it then was,
  kept in the scene. That is what "stays covered" draws; with none admitted, the
  whole background is covered. A cover kept on the screen instead would show
  places the lead has not reached. Rests on: `src/player/compose.ts`, 588. To
  prove: stage 4.
- F7. The camera carries a kept cover's edges across places for as long as it
  stays. So each further opening is counted in the whole drawing to the scene's
  end, the change into the kept cover included, in both directions drawn. What
  cannot be proved is refused; the drawing already checked stays, with nothing
  rolled back. Every form is frozen when kept: the moving head, the growing
  introduction and the trail, growth included. A later opening never shows a
  refused stretch. Rests on: `reveal.ts` at d1772747, 128 to 143. To prove:
  stage 4.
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
  never open. A still camera can cost as much: where three areas set to show
  always overlap at a spot from the start and the reveal's opening comes there
  250 ms later, the opening is the fourth, and if it is the scene's only one the
  reveal stays covered for the scene. Stage 4 may admit several openings
  together, counted whole, to lose fewer. Author sees: a reveal that can stay
  covered for a whole scene; this part alone awaits the owner's review. To
  prove: stage 4. Open: the owner. (CORE-24.A3)
- F10. Why the pass is safe and ends. (i) It admits cues as counted; not shown:
  that each form lists its events rightly (C9). (ii) Events are counted by
  element, so removing a cue adds none to another; not shown: the same for the
  visible picture, where an area can hide a reveal's moving edge. Only strengths
  measured apart, with timing and camera fixed, are independent, and the
  whole-drawing check needs no more. (iii) The empty drawing passes, the list is
  finite and each admission keeps the whole within three and three; not shown:
  that each check ends, so splitting (C4) has a stated bound and a cue
  unresolved there is refused. (iv) A reveal only takes a drawing counted to the
  scene's end; not shown: that it ever opens. To prove: stages 2 and 4. Open:
  the bound, for stage 2.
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
- F13. Step two, "later", is not built by these stages and not proved. A cue
  left out by step one would show whole at the first moment with room, never
  early and at most 3 seconds of timeline late, the owner's figure; if later
  still, or unable to finish inside the scene, it is left out with a note. A
  delayed opening is dark until its shifted start. One timetable serves every
  speed up to 2×. Open: its design, after these stages, with Codex's blind
  draft and up to three reviews.

**The window**

- W1. The window is an obligation, not yet a figure: all the scene's time whose
  rises or falls can be painted within one closed real second at up to 2×. It
  runs to the last picture painted in that second from as far back as such a
  change can have begun; in today's preview, where a paint shows the tick
  before, that is two pictures before the first. Rests on:
  `src/player/transport/transport.ts`, 181 to 184;
  `src/editor/shell/previewLogic.ts`, 54 to 57. To prove: stage 2, by hand-run
  clock tests of rises and of falls; each output, stage 5. Open: the figure, and
  whether advancing and painting are brought together, for stage 2. (CORE-24.A4)
- W2. Three clock cases at 2× show 2,200 scene ms to be too small: four rises
  in a painted second that covers 2,220; four, 749 apart, in one of 2,300; and
  four falls begun across 2,520. With every tick painted in order, the careful
  bound for this preview is 2,600; advancing and painting together would give
  2,400. All are arithmetic from the drawing order; none establishes the
  window. Held by, for the need alone: one painted second at 2× by two clocks,
  in the same test file. To prove: as W1.
- W3. A peak no picture shows can hide where a fall starts. So a rise or a fall
  is charged for the whole interval in which the strength could be growing or
  weakening, continuations included. To prove: stage 2. Open: charging a moving
  shape for the whole time its footprint could cross a place, for stage 4.

**Presentation**

- P1. A counted feature is an area, an effect or a reveal. A picture is true (as
  ordinary play draws it), still (P2), held (nothing is painted; the last
  picture stays, the camera too) or between: one stage of a staged return or
  removal (F12), some counted features drawn and others not. A picture between
  is counted as presented, each change charged like any other; the staging ends
  at the last feature restored or refused. To prove: stage 5.
- P2. The still form draws no area or effect, and a marker keeps its ordinary
  size. A reveal keeps its cover (P9). All else is drawn, the camera and line
  glow included. It lasts at least one real second from its first painted
  picture, even if play is back at 1× sooner. Author sees: a second or more
  without areas or effects after fast play. Rests on: `src/player/compose.ts`;
  `src/features/catalogue.ts`. To prove: stage 5. (CORE-24.A5)
- P3. Play in one direction up to 2× is true, once any still form and any
  staged return (F12) are over. Play above 2×, either way, is still, the route
  moving. A seek, a drag or a change of direction is still until one real
  second after the last of them, a single jump while paused included. Play
  pressed at the end, which restarts at 0, is true if admitted (P5), else
  still. Play pressed before a staged return has ended starts from the picture
  then shown: what is shown plays on at once; what is not yet restored is
  admitted or refused as any cue is (F3), sharing the one rolling allowance
  (P5) with play's own cues, and nothing shows uncounted or early. Author sees:
  areas go during a drag and return in steps when the thumb rests, let go or
  not. Rests on: `src/player/transport/transport.ts`. To prove: stage 5.
  (CORE-24.A6)
- P4. A seek is marked at the player's `seek` operation, and the mark is kept
  until its picture is presented; the size of a step cannot tell one. Speed
  above 2× is read from the playback. Rests on:
  `src/player/transport/transport.ts`, 218 to 222. To prove: stage 5. Open:
  small, repeated seeks in a drag, for stage 5. (CORE-24.A6)
- P5. One allowance lists the beginnings and endings painted in the last closed
  real second, by place. It is written after a paint, never at a tick; a paint
  that throws is charged. Play is charged the schedule's events; any other
  change, every beginning and every ending it makes at each place, so features
  return, and are removed, in counted stages (see F12). In play a true picture
  is admitted only if the last second and the schedule's next keep the limit
  together. The still form may end on a scheduled beginning, the two rises being
  one where they are one element's (F1). Rests on: `createDrawer` in
  `src/editor/shell/previewLogic.ts`; `src/exported/frame.ts`. To prove:
  stage 5. Open: whether a resume that changes nothing counted is free, for
  stage 5. (CORE-24.A7)
- P6. Every affected place is admitted apart: a scheduled beginning in one
  cannot pay for a feature restored in another. A kept opening that moves with
  the camera is charged, and so is every removal, the last counted feature's
  too. Each stage of a return or a removal (see F12) is admitted so; if any
  place fails, the stage waits and the picture is held. Author sees: a freeze,
  up to about a second at each stage that waits. Rests on:
  `src/player/compose.ts`, 526 and 588. To prove: stages 4 and 5. Open: a dense
  scene may stay still for long, for stage 4. (CORE-24.A7)
- P7. With the playhead still, the limit wins over an edit, an undo or a redo.
  The rule's answer changes at the next frame; the picture shows it when
  admitted, with a redraw booked for the newest state. A change that leaves
  every counted value and the view alone is free. Author sees: a lit feature's
  setting, dragged, updates about three times a second (an estimate; the three
  may come together, then a noticeable wait). Rests on: `keyNow` and `changed`
  in `src/editor/shell/previewLogic.ts`. To prove: stage 5. (CORE-24.A8)
- P8. `drawNow()` answers true for a true or still picture and false for a held
  one; for a picture between (P1), true only when the geometry shown is current
  and safe to use (see F12). Author sees: a press on a held picture is refused;
  a press during play works, since it only pauses, by the owner's ruling; a
  press while paused on a picture between is taken or refused by that answer. A
  pending Move keeps its own handling. Rests on: `src/editor/canvas/dom.ts`, 438
  to 457. To prove: stage 5, with a press on a picture between and a Move
  already pending (338 to 348). (CORE-24.A10)
- P9. A kept cover is the opening in the last true picture or, where a new seek
  comes during a staged return, in the picture then shown, kept as geometry that
  does not change or as every input that rebuilds it, joins and the picture's
  dimensions included. It is the frame's fourth input, not a flag. It is drawn
  under today's camera and size, never on a replaced picture. A reveal new since
  then uncovers nothing; one since removed is not drawn. That seek starts the
  staging again from the picture then shown, and the rolling allowance is kept
  across it (see F12). Author sees: the opening stays behind as the lead moves
  on. Rests on: `src/player/compose.ts`, 47 to 56, 318 to 319 and 520. To prove:
  stage 5, with a replacement and a resize. Open: which of the two is kept, for
  stage 5. (CORE-24.A9)
- P10. Recovery. Paused, frames are booked only while a redraw is due: one paint
  for each stage of the return (see F12), when admitted, until the last feature
  is restored or refused, then none, on the page too. Playing at up to 2×, once
  the still form's second is over, what is not yet restored is admitted or
  refused with play's own cues (P3); the picture is true when nothing is left to
  restore. Rests on: `src/player/transport/transport.ts`;
  `src/exported/frame.ts`. To prove: stage 5.
- P11. A protected reveal fails safely. Today a mask that fails lets the whole
  background show; F8's rule binds the preview and the exports alike: failed
  mask work is discarded, and where no safe picture can be made, a checked one
  is held or the output stops. Rests on: `src/player/compose.ts`, 583 to 590. To
  prove: stage 4. Open: how it is built, for stage 4.

**The outputs and the proof**

- O1. Preview, video and page share one `compose` and one schedule, built from
  the project and the frame, never from speed or frame rate. The proof compares,
  at the video's own moments, the schedule's joins exactly, then the counted
  features' draw calls at one size. Rests on: `src/player/compose.ts`. To prove:
  stage 5. Open: whether from the frame's size or its shape alone, for stage 3,
  as in C8.
- O2. Differences that stand: the preview's least widths, which a second test
  shows are the only ones; its selection rings and guides, left out; the white
  behind the picture, the page's coming from its stylesheet; and less motion,
  whose case FEAT-08's stage 2 adds. Video rounds odd sides down; the page
  rounds its fitted size. Rests on: `src/adapters/html/styles.ts`, 55;
  `src/editor/export/exportJob.ts`, 246 to 254; `src/player/size.ts`, 23 to 29.
  To prove: stage 5. Open: the comparison at real, unequal sizes, for stage 5.
- O3. Eight walks, each on a dense and a calm scene at even and uneven paints:
  each speed end to end; 2×, just above, and back; reversals; seeks while
  playing; seeks while paused; pause and play by turns; a short scene restarted
  rapidly; and a mix. A seeded random walk, short seeks and real mask calls are
  added. The count is taken from painted strengths, never from the allowance.
  Rests on: `src/player/transport/transport.ts`. To prove: stage 5.
- O4. The order: this item's stages 2 and 3; FEAT-10's stage 2; FEAT-03's stage
  2a (its forms); this item's stages 4 and 5; FEAT-08's stage 2; FEAT-03's stage
  2b (its test of the exported frame); FEAT-08's stage 3 and the features' own
  sections. Rests on: the items' stages. To prove: stage 5, over every form then
  on main. Open: FEAT-06's later zoom changes and FEAT-02's drawn shapes repeat
  the proof, for the stages that land them.
- O5. FEAT-08's stage 2 can open a hand-written project, so a minimal notice
  ships with it, before such projects open. It names each cue left out (the
  stop, the element and the reason, from F5's report) and says when a sequence
  was softened. Author sees: that notice, in the owner's words "a note saying
  which stop and why". Rests on: the way back for CORE-24.A1; F5. To prove:
  FEAT-08's stage 2, with accessibility tests. Open: the notice itself, for that
  stage.

The mechanism is chosen: a schedule prepared when the scene is built, not a
guard on the frames shown. It takes every added feature's lit stretches and
holds the strength across the gap before a fourth flash. It is built for 2×, the
exported page's fastest. The contract settles the rest:

- What is counted: events, not lit places. An event is one renewed rise of one
  element's drawn strength: an area's opacity rising again after a fall, even
  one that did not reach nothing; one ring's passage; a reveal's edge passing in
  one stretch of the lead's travel. Backwards, a renewed fall. Proposed, and
  for the contract to settle: fill, timed opacity and a separately drawn edge
  each count if they rise.
- An event passes any point once at most. Where the lead turns back or crosses
  its own path within a reveal's reach, or the camera's travel reverses, the
  stretch is split into a new event.
- Places: a place on the screen counts every event whose whole swept footprint,
  through the camera, touches it. That errs only toward softening. The whole
  frame as one place is safe and harsh; a finer grid relaxes it.
- When an event is charged: for the whole span in which its footprint could
  cross the place, not at its beginning. Bridging is checked on the adjusted
  drawing through the camera, since holding a moving shape's strength does not
  by itself keep a place covered.
- The still form: areas, effects and reveals are not drawn as usual, while the
  route, the picture and the camera are. It is not `lessMotion`, under which the
  camera gives its still view of the whole picture. Once entered it is held for
  at least one real second.
- One allowance at presentation: entering and leaving the still form, seeks
  while paused, changes of direction (not every backward step) and the scheduled
  exposures are charged to one rolling allowance, kept from the frames actually
  painted. The preview schedules those apart from the transport's ticks. Where a
  change cannot yet be admitted, the last safe picture is held, the camera too.
- Changes without the playhead moving: a setting changed, undone or redone, a
  rebuilt schedule, and a resume draw on the same allowance.
- A suppressed reveal keeps the cover it had when the still form began.
- Recovery: when scrubbing stops, one explicit redraw that the allowance admits
  brings the true frame back. The preview then idles only if it is paused: a
  scrub made while playing leaves it playing
  (`src/editor/shell/timelineLogic.ts`, about lines 12 to 14). Nor is the true
  frame promised at every release: a seek keeps the speed and goes on playing
  (`src/player/transport/transport.ts`, about lines 218 to 221), so a drag let
  go while 4× playback goes on cannot bring it back, since the protected picture
  is still due there. When it comes back then is the contract's to say.
- The brief's mandate: a flag chosen from what was shown before is a fourth
  input beside the time, the project and the seed. Ordinary play in one
  direction up to 2× keeps the three. No renderer keeps state.
- Still open: where in the composer the pass belongs; whether the reveal's model
  can see where the lead was; how pop, grow, pulse and the reveal's forms give
  their stretches; the cost on a long scene.
- Design questions Codex named when this plan landed (ad25ba1), none answered
  here:
  - Holding against redrawing: a changed setting must show at the next frame,
    yet the last picture may be held. Recovery is given only after scrubbing, so
    an edit, an undo or a redo refused while paused has no redraw promised (this
    file, criteria and "What stage 1 must settle").
  - The preview's held picture against `drawNow()`, which promises that a
    pointer press never tests a frame older than the store
    (`src/editor/shell/previewLogic.ts`, about lines 294 to 298).
  - The fourth input as a flag: two earlier reveal covers may need different
    kept masks at the same destination with the same flag (this file, "A
    suppressed reveal" and "The brief's mandate").
  - "Added features" are not drawn while the camera is kept, though the
    catalogue lists the camera as an added feature (`src/features/catalogue.ts`,
    about lines 78 to 85).
  - The match up to 2× against the differences beside it. One is to come: a
    shared page's viewer who asks for less motion, which FEAT-08's stage 2 still
    owns; `src/exported/frame.ts` gives no `lessMotion` flag yet
    (`project/decisions.md`, "One shared limit on flashing joins Phase 8 as
    CORE-24"). Two exist, in the preview alone: the least width of an area's
    edge (FEAT-02's "Stage 1 closes", 26 Dec), and the least widths of a line
    and its glow (`src/features/line-glow/draw/lineGlow.ts`, about lines 44 to
    60 and 75), which can also give different pictures at ordinary speed. The
    owner's preview-only thin edge stands.
  - The order of the proof against FEAT-10's stage 2 and FEAT-03's stage 2: both
    bring forms the rule must count, and FEAT-03's test of the exported frame
    itself waits for FEAT-08's stage 2, which waits for this item's stage 5
    (this file, "Stages" and "Still open").
  - CORE-24.A1's way back goes in a circle: it holds this item's last stage
    until the author can be told, the telling needs FEAT-08's stage 3, and
    FEAT-08's stage 2, before it, waits for this item's stage 5
    (`project/items/FEAT-08.md`, "Stages" and "Now"). So that undo cannot be
    used as written until stage 1 gives one that works.
- Design questions Codex named at the next landing (af7e8a8), none answered here
  either; its fourth, on the least widths, is in the question on the match
  above:
  - What is drawn during a drag, as against after it (this file, the criterion
    on play above 2×, drags and jumps).
  - Line glow in the still form: the catalogue lists it, too, as an added
    feature (`src/features/catalogue.ts`; this file, "The still form").
  - When ordinary play resumes, if the still form's one-second hold is still
    running after a switch from fast play back to 1× (this file, "The still
    form", and the criterion on the match up to 2×).
- Design questions Codex named at the landing after that (b2e3a68), none
  answered here either:
  - The first frame: the first area is wholly visible at time zero where the
    lead starts at once (`src/features/highlighted-areas/model/timing.ts`, about
    lines 36 to 40). With a start delay of 500 ms and a fade of 100 ms it is not
    visible then (`src/core/timing/timeline.ts`, about lines 77 and 119). Where
    it is, does that count as a beginning, and did the recorded area counts
    count it?
  - Whether an area's fill and its edge are counted apart, as "What is counted"
    proposes, and whether the recorded area counts did so.
  - A drag's end: the editor sends seeks and no word that the thumb was let go,
    so during playback a thumb held still and one let go look the same
    (`src/editor/shell/timelineLogic.ts`, about lines 126 to 164).
  - The permitted paths: the editor's timeline and transport files are outside
    this item's list, should the answer on a drag's end need them.
  - A jump made while paused, on its own: a redraw is promised after scrubbing
    only, so the protected picture could stay until the next input (this file,
    the criterion on play above 2×, drags and jumps, and "Recovery").
  - Editing overlays in the match: the selection's rings stay during playback
    (`src/editor/shell/previewLogic.ts`, about lines 314 to 328), while today's
    comparison of frames leaves overlays out
    (`src/exported/previewFrames.test.ts`, about line 112).
- The abstraction plan's §16.1, all eleven questions. Areas, effects and reveals
  are the consumers to compare.

## Now

Updated: 2026-12-28

Next step: Codex reads the corrected tests again. Then, once the owner has
answered: the contract's text in this record, settling the sixteen questions
under "What stage 1 must settle"; Codex's stage check, which the owner accepted
in place of a further plan review; and stage 1's close.

Open question: Owner: when a fourth cue falls due in the same part of the picture
within one second, is it left out, shown later or shown early?

## Context and sources

- [The decisions](../decisions.md): PLAN-10 and CORE-24, 2026-12-28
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
  does not reach nothing, an edge the camera carries across a place), adjustments
  chosen by hand that bring each to three, the edges of the count, and one
  painted second at double speed by two clocks. Codex read the first of them
  (41f33f02): nothing that would stop a landing, six points to mend and three
  small. The counter changed (87ea2d17): an element lit in its first frame begins
  there; elements at one place are followed apart; times are compared in whole
  microseconds; a pulse on its own before four catches a count that tries only
  the first window; and an event can be charged for the whole span in which it
  could cross a place. The examples changed (c0a88e81): two adjustments, safe at
  the place first tested, gave five and six beside it; both stay as
  counterexamples, and the two that replace them give at most three of each at
  every place on the screen, in the frames tested. No test says what becomes of a
  fourth cue. Nothing is ticked: the rule is stage 2, and the contract's text and
  Codex's stage check are still to come.
