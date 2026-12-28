# FEAT-01 — The Add feature list

## Intent

The owner chose "An Add feature list (Recommended)" (Q17) and, for removing, "hide it during the session for undo, but dont save it" (Q18). This item builds adding and removing features, for whatever the catalogue holds.

## Acceptance criteria

- [ ] One Add feature button per route and on the scene opens a searchable list grouped by purpose; an added section takes its catalogue's fixed place, is announced and receives focus; adding is one undo step.
- [ ] Removing hides the feature for the session (Undo or adding it back restores it) and a saved project holds nothing for it; a dependant found through `refersTo` is named and the app asks first.
- [ ] The outline gains an entry per added feature.
- [ ] It changes only these paths: src/editor/features/**; and, each because
  the list must stand there,
  src/editor/panels/{RoutePanel,ScenePanel,StopPanel}.tsx, `src/editor/App.tsx`
  (wiring; CORE-11 edits it too, and lands first),
  `src/editor/store/command.ts` (the add and remove commands) and, in stage 3
  only, src/editor/outline/**.
- [ ] Deleting a route that another feature follows names that feature and asks
  first, as removing one does.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: adding: the button, the searchable list, the section in its
  fixed place, focus and what is said
- [ ] Stage 2: removing: hidden for the session, Undo, adding back, dependants
  named
- [ ] Stage 3: the outline's entry for each added feature, after CORE-07's
  stages 5 and 6

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-24

Next step: stage 1, on top of FEAT-08's stage 3.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §7, §8, §9, §16, §19

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "An Add feature list (Recommended)" (Q17); "hide it during the session for undo, but dont save it" (Q18); "Removing asks first" (P6). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A4, A8 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 2, Q5 (where features live, A3 and A4; `reviews/v4-plan-question-round-answers-2026-11-19.md`), verbatim: "q5) as recommended". Read by PLAN-6 of 2026-11-19, a reading his to correct, as ruling A4 as recommended. A8 stays provisional under G3.
- 2026-11-21 — PLAN-8 records the owner's answer to D161 (`reviews/v4-owner-answers-bulk-2026-11-20.md`): the plain line stands, and the criterion above quotes his requirement whole; how it is met is this item's to settle. His "perhaps rename glow to casing" is a suggestion, not a ruling: the name is this item's to weigh and put to him.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." It cuts this item in
  four, so that one builder can own each: the place features are kept is
  FEAT-08, Line glow FEAT-09, Arrival effects FEAT-10, and the list stays here.
  D161, his requirement for the glow, moves whole to FEAT-09; the held lines
  DEF-56, DEF-57 and DEF-42.2 to FEAT-10.
