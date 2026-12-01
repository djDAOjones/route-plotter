# CORE-13 — The settings the drawing already takes

## Intent

The project's settings (CORE-01) have nowhere to keep most of the looks the plan's §6 and §7 name, so each route draws in v3's default look (D137). CORE-04 built and tested part of the drawing: the dash, the head's kinds and the markers' looks, one look a route. Wavy and randomised lines have no geometry or drawing yet (`src/core/timing/shape.ts` always calls `calculatePath`), and heads, markers and labels take one shared look a route, not one a head or a stop: this item adds those as well as the settings, and switches them on. It changes what a saved file holds, so it gets its own look and review, before the panels that show these controls (CORE-12).

## Acceptance criteria

- The line: its dash, its shapes (wavy, randomised) and, per stretch, its colour, width and style (D135, D137).
- The lead's head: its kind (arrow, dot, picture), colour, image, and how it turns (its rotation mode and offset); per-line colour (D143, D135).
- The markers: per stop, size, style (dot, square, flag, custom, none), colour (then the stretch's colour, D135), custom image, its rotation and rotation offset; route-wide, the marker style (D144).
- The labels: per stop, mode, size, colour, background colour and opacity, width, and offsets X and Y; each label holding its own offset (D149).
- Each setting is declared once with CORE-01's field kit and judged by its declaration; the wavy and randomised shapes and a look per head or stop are built, and a test shows each look reached from a saved setting.
- Every per-stretch or per-stop value counts against a saved file's size limit (D124); the limit and its words are checked again.
- `LABEL_SETTINGS.width` says "a share of the image's" while v4 draws it of the whole frame, as v3 measured (D150): the words and the drawing agree.
- Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`; and its merge, which publishes, leaves the published page working (PLAN-7).
- The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-01

Next step: stage 1's fix (#203: project.json's limit to 8 MB, the size figures corrected, each size-refusal test refused for its own reason) through Codex; then stage 2, the wavy and randomised shapes.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): CORE-04
- [CORE-04](CORE-04.md): the drawing this item switches on
- `reviews/v4-architecture-plan-2026-11-18.md`: §6, §7

## Notes

- 2026-11-20 — Filed by CORE-04's close on the orchestrator's D137 (19 Nov, provisional under the owner's overnight grant G3, "Proceed on recommendations (Recommended)"): "a small new item then adds the settings and switches them on", built before CORE-12. Its list is CORE-04's: the settings the line, the head, the markers and the labels lack. No instruction of the owner's for it is recorded.
- 2026-12-01 — Stage 1 of six on one branch and one draft pull request (D291, the orchestrator's choice, listed for the owner's review; not reviewed by him): the line's dash and each line's own look. Saved: the route's `settings.line.dash` (solid, dashed or dotted, default solid; `src/core/config/settings.ts`), and on each line `colour`, `width` and `dash` (`src/core/model/scene.ts`), each a field that may be empty (saved as null) reusing the route's own declaration, empty meaning the route's. The line model (`styleOf` in `src/features/line/model/line.ts`) falls back field by field; lines that touch in one look join in one stroke, a change of look breaks it. A split line keeps its look on both halves. The saved format goes from version 1 to 2, so a project saved in an earlier preview is refused whole with the "another preview" message (D292, the orchestrator's, following the owner's D82; listed for his review). The saved file's value limit goes from v3's 100,000 to 250,000, the first step of the owner's D124 (b); project.json's limit goes from v3's 2 MB to 8 MB, as D293 allows, since the line looks take some projects the tests promise past 2 MB (up to 2.03 MB measured; CI's pull_request run 46743089549 failed on it). Measured on the saved file's shape: 5,000 points with 10,000 lines take 1,599,416 bytes and 126,079 values; the 250,000 values now bind first, between 9,956 points with 19,912 lines (saved) and 9,957 with 19,914 (refused); the full scene (10,000 points, 20,000 lines: 251,079 values, 3.06 MB, 1.73 MB of text) stays refused by values, and saving it whole is stage 6's (D293, the orchestrator's, listed for the owner's review). Built by sub-chats 197, 198 and 200.
