# FEAT-09 — Line glow

## Intent

A route's line on a busy map is lost without an edge. This item adds one: a
clean casing, as printed maps use, that a slider softens into a glow.

## Acceptance criteria

- [ ] It meets the owner's requirement of 2026-11-20 (D161), in his words,
  typed: "plain is fine, but the glow effect needs to provide a setting that
  has clean lines like in "casing" used it map graphics. perhaps rename glow to
  casing but allow a parameter to soften into a glow i.e roll-off or gradient
  or fade"
- [ ] The edge follows the line exactly as it is drawn at that moment:
  revealed, hidden, as a trail, wavy, with each line's own width, and nothing
  under a line that is hidden.
- [ ] It is drawn beneath its own route's line. The line's own drawing, every
  recorded frame included, does not change.
- [ ] Settings: colour, width beyond the line, softness from none (a clean
  edge) to a full glow. A casing and a glow at once, which v3 could draw, are
  one edge with one softness here, as his words ask. Its name in the app is the
  item's to weigh and put to the owner.
- [ ] In ordinary play up to double speed the preview, a video and an exported
  page show the same edge.
- [ ] It changes only these paths: src/features/line-glow/**; one line each in
  `src/features/catalogue.ts` and `src/features/catalogue.editor.ts`, the lists
  of what the app holds; and, in stage 1 only,
  `src/features/line/model/line.ts` and a new file in `src/core/timing/`,
  because one feature may not read another: the working-out of what part of a
  line shows moves, unchanged, to the core, where both read it.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the drawn line's shape moved to the core, and the casing and
  glow drawn from it
- [ ] Stage 2, on FEAT-08's stage 3: the panel's section, the goldens, the
  browser journey

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-28

Next step: stage 2, begun on the branch feat-09/stage-2 and held until FEAT-08's
stage 3 gives an added section a place in the route panel: the line in
`src/features/catalogue.editor.ts`, then the browser journey, then the proof
that the preview, a video and an exported page show the same edge in ordinary
play up to double speed, which also needs FEAT-08's stage 2. With it, the edge
is recorded under a camera and over a background drawn larger (FEAT-09.5), and
the word check allows "edge" in its labels (FEAT-09.4). That last change reaches
`scripts/measures.mjs` and the architecture plan, outside this item's paths: it
needs paths the owner grants, or another item.

Open question: the criterion on the same edge, even at ordinary speed, since the
preview alone keeps a least width for a line and its glow. It is recorded under
[CORE-24](./CORE-24.md), "What stage 1 must settle", in the question on the
match, and is not answered here. The owner's preview-only thin edge stands.

## Context and sources

- [The decisions](../decisions.md): PLAN-10
- `reviews/v4-architecture-plan-2026-11-18.md`: §6, §7, §8
- [FEAT-01](./FEAT-01.md): where D161 was first recorded

## Notes

- 2026-12-25 — Stage 1's parts complete. The owner's instructions in force,
  labels he selected, written by the asking chat: the name, "Line edge
  (Recommended)"; a thin edge in a small preview, "Yes, preview only
  (Recommended)". The edge's recorded scenes came in stage 1, not stage 2, since
  FEAT-08's scenes test refuses an added feature without them: three, in
  `src/features/line-glow/scenes.ts`.
- 2026-12-24 — The owner's instruction in force, word for word: "I open Phase
  8, features as modules, today." His requirement (D161) is quoted whole in the
  criteria. "perhaps rename glow to casing" is a suggestion, not a ruling
  (PLAN-8 of 2026-11-21).
- 2026-12-24 — Cut out of FEAT-01 by PLAN-10 so that one builder can own it.
  v3's casing is a white stroke 2 reference pixels wider than the line, and its
  glow four strokes at 0.16 opacity up to 28 pixels wider
  (v3/src/config/constants.js:66-78).
