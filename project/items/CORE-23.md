# CORE-23 — Your own pictures on heads and markers

## Intent

An author can keep a picture for the lead's head or a stop's marker in the
project's file, but v4 has no way to add one and the preview draws a dot in its
place. This item lets an author choose one, and draws it everywhere.

## Acceptance criteria

- [ ] Head and Marker offer your own picture, chosen from a file, admitted as
  the background is; one undo step.
- [ ] The preview, a video and an exported page draw the picture, and the
  built-in drone, where today they draw a dot (wish CORE-13.4).
- [ ] Marker turns and Marker angle show again over a stop with a picture; Head
  colour and Marker colour show only where they colour something.
- [ ] A project with a head's or marker's picture and no background opens as
  that. Today the first picture is the background (`backgroundOf`,
  `src/editor/shell/previewLogic.ts`), so stage 1 settles how the two are told
  apart.
- [ ] A picture nothing uses any more is not saved; Undo still brings it back.
- [ ] It changes only these paths: src/features/{lead,markers}/editor/**,
  src/editor/shell/{pictureLogic,previewLogic,session}.ts,
  `src/editor/store/command.ts`,
  src/editor/panels/{stopSections,routeSections}.ts, src/editor/export/**,
  `src/adapters/html/page.ts`, src/exported/**,
  `src/features/catalogue.editor.ts` (handing the chooser on) and, for the
  background's own mark, `src/core/model/scene.ts`,
  `src/core/config/settings.ts` and src/adapters/io/**. All are shared:
  pictures are handed in by whoever draws. It starts after CORE-22 has landed,
  which edits the same Lead section.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: which picture is the background; the preview, the video and the
  page draw the project's pictures
- [ ] Stage 2: choosing one for the head and for a stop

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-25

Next step: stage 1, once CORE-22 has landed, which edits the same files.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10
- [CORE-13](./CORE-13.md) and [CORE-19](./CORE-19.md): what is drawn and what
  was hidden

## Notes

- 2026-12-24 — The owner's instruction in force, word for word: "I open Phase
  8, features as modules, today." This item is the session's proposal
  (PLAN-10.A2), not his word.
- 2026-12-25 — The open question, whether this belongs in Phase 8, is cleared:
  the owner had answered by card on 24 Dec, "Yes, after CORE-22 (Recommended)".
  His two answers on stage 1's plan are in the decisions, under this item's ID.
