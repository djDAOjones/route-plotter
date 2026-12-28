# FEAT-03 — Reveal background

## Intent

The document reveal preset uncovers "an image of a document ... step by step as a route passes over it" (Q24's meaning). This item adds the background reveal as a route feature drawing into the background mask layer.

## Acceptance criteria

- [ ] Spotlight and angle of view and their reveal forms, following the route's lead and the camera's view; two routes' reveals uncover the union of their shapes.
- [ ] The spotlight's intro shows (TST-03.3); no throw at any progress (TST-03.4).
- [ ] One folder and one line in each catalogue (M1).
- [ ] It changes only these paths: src/features/reveal-background/**; one line
  each in `src/features/catalogue.ts` and `src/features/catalogue.editor.ts`,
  the lists of what the app holds; and `src/exported/previewFrames.test.ts`,
  for the frame test above. CORE-10's stage 5 edits that test too: the second
  to land merges main.
  Widened on the owner's word of 2026-12-24 (Notes) for the lead's heading:
  `src/features/lead/model/lead.ts`, `src/features/lead/draw/lead.ts`,
  `src/core/timing/heading.ts` and `src/core/timing/heading.test.ts`.
- [ ] Its controls cover v3's six: the spotlight's size, its soft edge and how
  long its trail stays; the view's angle, distance and drop-off, each over v3's
  range.
- [ ] The exported page's frame test keeps the background mask's own calls,
  which no module drew into before (CORE-10's note of 2026-12-23).
- [ ] Until something is uncovered the background is hidden; the lines, markers
  and labels still show.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: spotlight and angle of view at the lead
- [ ] Stage 2: their reveal forms, what was uncovered staying so, and the intro;
  the exported page's frame test, on FEAT-08's stage 2
- [ ] Stage 3, on FEAT-08's stage 3: the route's section, the journeys

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-27

Next step: stage 2, what the lead uncovered staying so. It is built on the
branch feat-03/stage-2, over an older main, all but the exported page's frame
test, which waits for FEAT-08's stage 2. No project can hold a reveal before
that stage. Before it or this item's stage 3, whichever lands first, a reveal is
kept within three flashes a second, under the limit shared with areas and
effects: the owner's answer of 27 Dec (FEAT-03.6). A reveal under the camera is
recorded (`under-the-camera` in the module's scenes).

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §7, §8, §15, §16, §19

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "do what makes intuitive sense from a user point of view for a given case" (Q10); the meaning of "document reveal" he ticked in Q24. Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A4 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 2, Q5 (where features live, A3 and A4; `reviews/v4-plan-question-round-answers-2026-11-19.md`), verbatim: "q5) as recommended". Read by PLAN-6 of 2026-11-19, a reading his to correct, as ruling A4 as recommended: a background reveal belongs to a route.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." It may be built from
  FEAT-08's stage 1. That following "the camera's view" is proved with a
  made-up view until FEAT-06 lands; whichever lands second proves the two
  together.
- 2026-12-24 — The owner answered whether the lead's heading may move into the
  shared core for this item, by card in another chat, relayed by the
  orchestrator's file of his answers: "Yes, move it (Recommended)". Not chosen:
  "No, keep it apart".
- 2026-12-24 — The lead's drawing, `src/features/lead/draw/lead.ts`, joins the
  paths under that same answer, "Yes, move it (Recommended)", as the
  orchestrator read it: its lines that turn a heading into an angle are part of
  the move. The drawing now reads `headingAngle` from the core, which retires
  the wish FEAT-03.1: there is one working-out of the way the lead faces, and
  one of its angle.
- 2026-12-25 — The owner answered the review's questions by card in the chat
  "Questions walkthrough", written down word for word in the orchestrator's
  file of his answers and read there, not in this chat. R5, what he sees while
  paused where the picture is hidden: "Video's view, with help (Recommended)",
  hidden parts shown faintly and a switch that shows the whole picture (wish
  FEAT-03.5; shared editor files). R9, the tint: "Yes, hide it too
  (Recommended)" (wish FEAT-03.3; a shared file). R10, the lead doubling
  straight back: "Yes, always one way (Recommended)", built in
  `src/core/timing/heading.ts`. R11 and FEAT-03.A4, soft edges at a fork:
  "Leave it, judge on screen (Recommended)" (wish FEAT-03.4). FEAT-03.A2: "No,
  all hidden (Recommended)", as built. FEAT-03.A1, A3, A5 and A6: "Accept all
  four (Recommended)".
- 2026-12-25 — Stage 1 closed; R9's change came from FEAT-08, so the wish
  FEAT-03.3 is retired. The owner's instruction in force, word for word
  from the orchestrator's brief: "continue development through to 08:00, I am
  going to bed so cannot answer any questions. aim to use all the usage, so use
  fable."
- 2026-12-26 — The owner, by card on 25 Dec, word for word from the
  orchestrator's file of his answers: to FEAT-03.A7, "Set off straight away
  (Recommended)"; to FEAT-03.A9, "Keep it, as version 3 (Recommended)"; to
  FEAT-03.A8 and FEAT-03.A10, "Accept both (Recommended)". All are as built on
  the branch of stage 2, whose close names them on its Reviewed line.
- 2026-12-26 — That close of 25 December was over an older main and never
  landed. Stage 1 is closed again on main at d8de58c, with the reveal and the
  camera proved together by a recorded scene, as the note of 2026-12-24 asks.
- 2026-12-27 — The owner, by card, word for word: to FEAT-03.A11, a reveal under
  the shared limit of three flashes a second, "Yes, the same limit
  (Recommended)", its text "Built before any viewer can see a reveal. Cost: a
  little more to build, and a very quick back-and-forth route may look slower or
  softer than you set it."
