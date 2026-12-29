# FEAT-04 — The crowd

## Intent

The owner asked for routes and crowds to become "one thing with options" because "having routes and crowds separately does confuse things a little from a user point of view" (2026-10-13). This item ports v3's crowd engine onto the route graph as a traveller feature.

## Acceptance criteria

- [ ] The ported engine (the plan's §15) on the route's own lines: release, pace, journey end, shares at starts and weights on lines, seeded; a two-way line's way back is not counted as a choice (DEF-77.3).
- [ ] The crowd's traveller gives its centre at a time, for the camera.
- [ ] Its section, per-line and per-start controls follow v3's range table and hints and CROWD-07's open findings.
- [ ] A repeating dot's laps follow round 2's answer on DEF-95 (provisionally identical).
- [ ] A large crowd's first walk does not block editing (CROWD-05.2).
- [ ] One folder and one line in each catalogue (M1).
- [ ] The DEF-12 and DEF-79 pins of v3's tests are inverted; a 5,000-dot crowd's first walk does not block editing.
- [ ] It changes only these paths: src/features/crowd/** and one line each in
  `src/features/catalogue.ts` and `src/features/catalogue.editor.ts`, the lists
  of what the app holds.
- [ ] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
- [ ] A crowd can be hidden and kept in the project, as v3's switch did;
  removing it is the other thing.
- [ ] A crowd that repeats is bounded by the core's allowance; whether it gets
  its own "how long to repeat" is weighed and said (wish CORE-02.1).
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the engine's still parts: shares, routes through forks, release,
  the seed
- [x] Stage 2: the walk: each dot's place at a moment, journey ends, laps; a
  5,000-dot crowd's first walk
- [ ] Stage 3: the module: end, centre, dots drawn, its catalogue line
- [ ] Stage 4, on FEAT-08's stage 3: the route's section, with the busyness
  curve
- [ ] Stage 5: a line's weight and a start's share, the hints, the journeys

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-25

Next step: stage 3, the module: first A1 as the owner changed it (with any start
marked, dots set off from marked starts alone), then its settings, end, centre,
dots drawn and catalogue line. It stands on FEAT-08's stage 1. The owner's
answers on its plan: this item's decision of 2026-12-25.

Open question: None; his answer to round 2, Q8, "q8) as recommended for now, but future feature may include expressions that make it varied", keeps every lap the same at v4.0 (A24), as PLAN-6 of 2026-11-19 reads it; laps that vary are a wish-list line for later.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §3, §4, §15, §16, §19
- `reviews/crowd-07-crowd-review-2026-10-08.md`: CROWD-07's findings

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "I want the next major version to be a merge" (PLAN-4); "One route, travellers as features (Recommended)" (Q11). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A1, A24, A30, A31 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 1, Q2 (route shape, A1), verbatim: "recommendation good"; and its round 2, Q8 (a repeating crowd, A24), verbatim: "q8) as recommended for now, but future feature may include expressions that make it varied" (`reviews/v4-plan-question-round-answers-2026-11-19.md`). Read by PLAN-6 of 2026-11-19, a reading his to correct, as ruling A1 and A24 as recommended: a crowd uses a whole network, and each dot's laps are identical at v4.0, so this item's criterion "provisionally identical" now reads as ruled. His addition is a wish for a later feature, one wish-list line; what "expressions" means is his to say when it is planned. A30 and A31 stay provisional under G3.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." It may start before
  FEAT-01 and FEAT-08: its first two stages are pure and name no contract
  member main lacks.
- 2026-12-24 — Stage 1 built (its decision). The owner's instructions in force,
  word for word: "I open Phase 8, features as modules, today." (24 Dec); "q8) as
  recommended for now, but future feature may include expressions that make it
  varied" (19 Nov); "recommendation good" (19 Nov, Q2). For stage 2: `legsOf`
  gives the legs a dot walks, `releaseTimes` when each sets off, and
  `Leg.reachesEnd` whether its journey can end; `hash.ts` keeps channel -1 for
  the release, and `legs.ts` 65,536 from 0 for each journey. For stage 3: the
  settings that `Weights` and `Release` are read from are not declared yet, nor
  is a saved busyness curve checked, as v3's `busynessEnvelope.js` did.
- 2026-12-24 — Stage 2 built (its decision). The owner's instructions in force
  are those of the stage 1 note above. For stage 3: make a crowd once for each
  edit (`crowdOf`), not for each frame nor each step of a drag (A8), and one
  `roomFor` each; `lastEndMs` is the part's end where finite, though dots that
  never end may walk on past it, else use `cycleAllowanceMs`; a "how long to
  repeat" of its own (CORE-02.1) is recommended against, since the allowance and
  the scene's fixed length bound it already, and is weighed there.
- 2026-12-24 — The owner reviewed A1 to A10 (its decision). For stage 3: change
  `startsOf` in `network.ts` for A1, not `endsOf`; a drag must not pay the first
  walk's time at each step (A8). The crowd's `aspect` is the core's, height over
  width, where FEAT-08's contract says "width to height": match them where they
  meet. A11 and A12 (25 Dec) still await his review.
