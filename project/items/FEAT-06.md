# FEAT-06 — The camera

## Intent

The owner said "crowd paths should be able to act as the camera" (2026-10-13).
This item adds the camera as a scene feature that follows a route's lead or
crowd, as a pure function of time.

## Acceptance criteria

- [ ] The camera follows a lead's main head, with zoom stops on that route's
  stops, or a crowd's centre at one zoom (the plan's §5).
- [ ] Its smoothing is the average of the target over a window of scene time, so
  play, scrub and export agree and a still view queues no frame (DEF-07,
  DEF-44.1, TST-09.1).
- [ ] A camera edit is one undo step and settles while paused; an unreachable
  zoom is said on screen (DEF-19, DEF-68, DEF-69).
- [ ] A lead it follows stays in view at every zoom and speed the settings allow
  (the owner, 2026-12-25).
- [ ] A "Camera movement" setting gives a flat preview and video and keeps every
  zoom (the owner, 2026-12-25).
- [ ] Removing what it follows names the camera first (`refersTo`).
- [ ] One folder and one line in each catalogue (M1).
- [ ] It changes only these paths: src/features/camera/** and one line each in
  `src/features/catalogue.ts` and `src/features/catalogue.editor.ts`, the lists
  of what the app holds.
- [ ] Its held lines in the plan's §16 are passed or weighed, each named in the
  pull request.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the view at a moment, following the lead: pure, smoothed over
  scene time
- [ ] Stage 2: zoom at stops, with v3's choices, and the zoom it cannot reach
  in time
- [ ] Stage 3, on FEAT-08's stage 3: the scene's section and the zoom in the
  stop panel
- [ ] Stage 4: following a crowd's centre, after FEAT-04's stage 3; the reveal
  and the camera together

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-25

Next step: stage 2, zoom at stops, built on the branch feat-06/stage-2 and held.
It takes main's tree as stage 1 landed it, plus its own changes, and first the
owner's answers to FEAT-06.A7 and FEAT-06.A8, not yet in the record. No screen
adds a camera before stage 3, which waits for FEAT-08's stage 3.

Open question: None; his answer to round 2, Q5, "q5) as recommended", keeps the
feature homes (A3, A4), as PLAN-6 of 2026-11-19 reads it.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §5, §8, §15, §16, §19

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan
  (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions
  in force, verbatim: "crowd paths should be able to act as the camera"
  (PLAN-4); "do what makes intuitive sense from a user point of view for a given
  case" (Q10). Under the owner's overnight grant G3, "Proceed on recommendations
  (Recommended)" (word for word in the plan's Appendix A), this item builds on
  the plan's recommended options, each provisional until he rules; those bearing
  on it: A3, A4 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 2, Q5 (where features live,
  A3 and A4; `reviews/v4-plan-question-round-answers-2026-11-19.md`), verbatim:
  "q5) as recommended". Read by PLAN-6 of 2026-11-19, a reading his to correct,
  as ruling A3 and A4 as recommended: the camera is the scene's, following a
  route's lead or its crowd.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." FEAT-04 is needed for
  stage 4 only: the lead already gives its place at a time
  (`src/features/lead/model/lead.ts`), so stages 1 to 3 stand without a crowd.
- 2026-12-24 — The held lines after stage 1's module, for the pull request.
  Passed in its own tests: DEF-07, TST-09.1, UI-06.11 (one instant, one view,
  whatever came before, at another size or shape included). Weighed: UI-06.13
  (no wall clock is read, so no fixture can be stuck on one) and DEF-44.2 (its
  tail test is not ported, as there is no tail). Half done: DEF-44.1 (a view at
  rest is exactly one view; that no frame is queued waits for the app to open a
  project with a camera, wish FEAT-06.7). To come: DEF-05's camera half, in
  stage 2 (the main head is followed; zooms at stops are not built), DEF-69 in
  stages 2 and 3, DEF-19 and DEF-68 in stage 3.
- 2026-12-25 — Stage 1 built. The owner's instructions in force for it, word for
  word, by card on 25 Dec: "Smooth the view less (Recommended)"; "Whole
  picture, still (Recommended)", for a viewer of a shared page; "No, viewers
  only (Recommended)", of his own editor; "Yes, bring it back
  (Recommended)", of "Camera movement"; and "Accept all three (Recommended)",
  twice: of FEAT-06.A1, A3 and A4, then of FEAT-06.A5, A6 and FEAT-09.A5. New
  wishes: FEAT-06.2 to FEAT-06.7; FEAT-06.6 is paid.
- 2026-12-25 — Stage 1 stands on main at 1535304, Codex's first read mended.
  The criterion "stays in view" is held where the frame shows the lead's place,
  at the ends of both zooms, of the speeds and at the shortest total time
  (`src/player/cameraModule.test.ts`). It stays open: a background drawn past
  the frame has parts no view goes to (FEAT-08.A2), and zooms at stops are
  stage 2's.
- 2026-12-25 — Four paths join this item's for stage 1 alone, by the
  orchestrator, owner review pending (FEAT-06.A9): the contract, the composer
  and two of the player's tests, so that the camera is told how large the
  picture is placed.
- 2026-12-25 — Stage 1 closed: the view follows the lead's main head, smoothed
  over scene time and held near enough to it, in five recorded scenes. The
  owner's instructions in force are the cards quoted above, and two for stage 2,
  by card on 25 Dec: to a zoom too big for its leg, "Keep the pace, and say so
  (Recommended)"; to a last stop back at 1 time, "On the way there
  (Recommended)".
- 2026-12-26 — The owner, by card, word for word: to FEAT-06.A9, "Accept both
  (Recommended)", with FEAT-10.A10; to the camera moving in the author's own
  preview under reduced motion, "Record it as an exception (Recommended)" (WCAG
  2.3.3; FEAT-08's entry of this date).
