# FEAT-02 — Highlighted areas

## Intent

The annotated diagram preset needs areas that appear in sequence at stops (Q24's meaning). This item adds highlighted areas as a route feature with per-stop settings.

## Acceptance criteria

- [ ] Per stop: a circle, a rectangle or a drawn shape, with its line style and appearance over time; the drawing and editing tools rewritten as the feature's editor part.
- [ ] One folder and one line in each catalogue (M1).
- [ ] Its controls' half of "what the interface can author, a project can open" (the plan's §15, rule 6).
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
  and shows alike in the preview, a video and an exported page.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: circle and rectangle: timing and drawing
- [ ] Stage 2, on FEAT-08's stage 3: the stop's section and its fields; and, as
  an editor overlay, the areas a paused picture does not show (wish FEAT-02.1)
- [ ] Stage 3: a drawn shape: kept, drawn, and edited by fields
- [ ] Stage 4: drawing and dragging shapes on the picture, after CORE-07's
  stage 5

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-25

Next step: close stage 1, whose module is built, not on main: once
FEAT-08's composer is in, its catalogue line and its recorded scenes in one
commit; then, with FEAT-08's stage 1 on main, the gate. That an area follows the
picture under the camera is proved by one of FEAT-06's recorded scenes holding
an area too, before this item closes. Stage 4 waits for CORE-07's stage 5, which rewrites
`src/editor/canvas/dom.ts`.

Stage 2 is begun: the section's controls are built and tested on stand-in
settings, but for where the area stands, and nothing draws them until FEAT-08's
stage 3 hands a section its settings.

Open question: Owner: while the picture is paused, should an area that does not
show at that moment appear faintly in the editor? Recommended: yes, in the
editor alone, or some areas are edited unseen; stage 2 needs the answer. Owner:
with a fade out of 0, may the first stop's area show while the lead stands there
and the last stop's stay to the end (FEAT-02.A5)? Recommended: yes.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §7, §15, §19

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "do what makes intuitive sense from a user point of view for a given case" (Q10); the meaning of "annotated diagram" he ticked in Q24. Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A4 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 2, Q5 (where features live, A3 and A4; `reviews/v4-plan-question-round-answers-2026-11-19.md`), verbatim: "q5) as recommended". Read by PLAN-6 of 2026-11-19, a reading his to correct, as ruling A4 as recommended: highlighted areas belong to a route's stops.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." It may be built from
  FEAT-08's stage 1, before FEAT-01 has merged.
