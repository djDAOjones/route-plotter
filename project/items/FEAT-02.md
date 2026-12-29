# FEAT-02 — Highlighted areas

## Intent

The annotated diagram preset needs areas that appear in sequence at stops (Q24's
meaning). This item adds highlighted areas as a route feature with per-stop
settings.

## Acceptance criteria

- [ ] Per stop: a circle, a rectangle or a drawn shape, with its line style and
  appearance over time; the drawing and editing tools rewritten as the feature's
  editor part.
- [ ] One folder and one line in each catalogue (M1).
- [ ] Its controls' half of "what the interface can author, a project can open"
  (the plan's §15, rule 6).
- [ ] It changes only these paths: src/features/highlighted-areas/**; one line
  each in `src/features/catalogue.ts` and `src/features/catalogue.editor.ts`,
  the lists of what the app holds; and, in stage 4 only, src/editor/canvas/**,
  because drawing a shape on the picture needs one place where a feature's tool
  may take the pointer: made there once, for this item and FEAT-07.
- [ ] Its look covers v3's: the fill's colour and strength, or no fill; the
  edge's colour, width and style; when it shows, and its fades.
- [ ] Every shape can be made and changed by keyboard and by number fields as
  well as by drawing (WCAG 2.1.1, 2.5.7).
- [ ] An area is drawn beneath the lines, follows the picture under the camera,
  and, in ordinary play up to double speed, shows alike in the preview, a video
  and an exported page.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: circle and rectangle: timing and drawing
- [ ] Stage 2, on FEAT-08's stage 3: the stop's section and its fields; and
  what "showing at that moment" means for an area, for the faint view of those a
  paused picture does not show, which FEAT-08's stage 3 builds (wish FEAT-02.1)
- [ ] Stage 3: a drawn shape: kept, drawn, and edited by fields
- [ ] Stage 4: drawing and dragging shapes on the picture, after CORE-07's
  stage 5

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-28

Next step: stage 2, the stop's section, once FEAT-08's stage 3 hands a section
its settings; a first draft of it is on the branch feat-02/stage-2, held. No
project can hold an area before FEAT-08's stage 2. Before that or this item's
stage 2, whichever lands first, one limit on flashing, shared with arrival
effects, is built: the owner chose it on 26 Dec (CORE-24). Before this item
closes, one proof waits on FEAT-08's stage 2: an exported page drawing its areas
as the preview does. An area under the camera is recorded (`under-the-camera` in
the module's scenes).

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §7, §15, §19

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan
  (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions
  in force, verbatim: "do what makes intuitive sense from a user point of view
  for a given case" (Q10); the meaning of "annotated diagram" he ticked in Q24.
  Under the owner's overnight grant G3, "Proceed on recommendations
  (Recommended)" (word for word in the plan's Appendix A), this item builds on
  the plan's recommended options, each provisional until he rules; those bearing
  on it: A4 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 2, Q5 (where features live,
  A3 and A4; `reviews/v4-plan-question-round-answers-2026-11-19.md`), verbatim:
  "q5) as recommended". Read by PLAN-6 of 2026-11-19, a reading his to correct,
  as ruling A4 as recommended: highlighted areas belong to a route's stops.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." It may be built from
  FEAT-08's stage 1, before FEAT-01 has merged.
- 2026-12-25 — The owner, by card, word for word: to FEAT-02.A1, "Yes, until
  placed by hand (Recommended)"; to A2, "The picture (Recommended)"; to A3, "Run
  on through a pause (Recommended)"; to A4, on a card with three of other items,
  "Accept all four (Recommended)"; to thin edges in a small preview, "Yes,
  preview only (Recommended)"; to FEAT-02.A5, "As built (Recommended)"; to areas
  not showing while paused, "Yes, show faintly (Recommended)", "In the editor
  only; videos and shared pages don't change." Typed that night: "continue
  development through to 08:00, I am going to bed so cannot answer any
  questions".
- 2026-12-26 — The owner, by card, word for word: to FEAT-02.A6, a limit on
  flashing where several areas or effects overlap, "Limit areas and effects
  (Recommended)", its text "Protects viewers in every case, and changes your
  earlier answer on effects. Cost: a shared limit to build, and very quick
  sequences will look slower or softer than you set them."
