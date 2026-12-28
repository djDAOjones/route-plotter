# CORE-22 — The core's missing controls

## Intent

v4 saves and draws several things v3 let an author set, but shows no control
for them: a wavy or randomised line, the head's size and turn, the size of
everything drawn, how fast the lead takes one line; and v3's Auto-position for
labels has not come across. This item gives each its control, each in its own
module's folder.

## Acceptance criteria

- [ ] Line: shape (plain, wavy, randomised), and the wave's height and
  frequency only where the shape uses them; where the stop panel shows one
  line, that line's own shape, colour, width and dash, each "as the route"
  until set: all four are saved and drawn on main with no control (wish
  CORE-12.13).
- [ ] Lead: the head's size, whether it turns along the route, and its further
  turn (wish CORE-12.14, all but the picture, which is CORE-23's).
- [ ] Scene: the size of everything drawn (`graphics.scale`), and with one stop
  chosen, how fast the lead takes each line out of it (`speedFactor`).
- [ ] Labels: Auto-position places the chosen stops' labels clear of the line
  and of each other, as one undo step, by v3's rule or a better one, named
  (wish CORE-04.14).
- [ ] A new route still shows at most fifteen controls (M5): what an author
  rarely needs stands under a More, closed at first, as the stop panel's does.
- [ ] Every new control at its limits saves and opens again (the architecture
  plan's §15, rule 6).
- [ ] It changes only these paths:
  src/features/{line,lead,labels,clock}/editor/**, src/features/labels/model/**
  (the placing rule), `src/features/catalogue.editor.ts`, src/editor/panels/**
  and `src/editor/shell/settings.ts`. The last three are shared with FEAT-08
  and FEAT-01, because the core's sections are fitted there field by field: it
  merges after FEAT-08's stage 3.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: the line's shape and the head's size and turn
- [ ] Stage 2: the size of everything and a line's own speed
- [ ] Stage 3: Auto-position for labels

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-25

Next step: stage 1, after STACK-10; its first half may land before FEAT-08's
stage 3. Head colour goes under More; only the arrow turns yet (the owner,
2026-12-25).

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10
- `reviews/v4-architecture-plan-2026-11-18.md`: §7, §9
- v3/src/app/wiringDom.js:1013-1076: Auto-position

## Notes

- 2026-12-24 — The owner's instruction in force, word for word: "I open Phase
  8, features as modules, today." This item is the session's proposal
  (PLAN-10.A2), not his word: the fields are on main and drawn, and v3 had each
  control.
- 2026-12-25 — The open question, whether this belongs in Phase 8, is cleared:
  the owner had answered by card on 24 Dec, "Yes, include it (Recommended)". His
  three answers on stage 1's plan are in the decisions, under this item's ID.
