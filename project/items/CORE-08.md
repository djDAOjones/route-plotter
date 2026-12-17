# CORE-08 — Video export: the core works end to end

## Intent

The owner chose "The core works end to end (Recommended)" as what makes v4 releasable (Q13): an author can draw a route, play it, save and reopen it, and export it. This item ports v3's video export and so completes that build.

## Acceptance criteria

- [ ] MP4 and WebM through WebCodecs and mediabunny, the frame plan, aspect presets, what to include and path-only, rendered through `compose.ts` with no editor overlay.
- [ ] Nothing done in the editor during an export changes it (DEF-58); no selection box is drawn into it (DEF-99.1); the first export after open matches every later one (REL-725.2).
- [ ] A scripted run draws a route, plays it, saves and reopens it and exports it, as the build PUB-01 may publish on the owner's call.
- [ ] The export panel fills the shell's export slot.
- [ ] It changes only these paths: src/adapters/video/** and
  src/editor/export/**, and (the lead's choice of 17 Dec 2026, standing unless
  the owner objects) .dependency-cruiser.cjs, vite.config.mjs, package.json,
  src/editor/App.tsx, src/editor/shell/ (session.ts and goldens/),
  src/editor/panels/, src/features/export/editor/,
  src/features/background/draw/, src/player/, src/core/config/settings.ts,
  src/adapters/io/format.ts and project/wish-list.md, each with its tests, and,
  for stage 5 if the owner places Save project here, src/editor/store/store.ts
  with its test and src/editor/recovery/.
- [ ] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the frame plan and the encoder, nothing on the page
- [ ] Stage 2: a frozen scene into frames, nothing on the page
- [ ] Stage 3: Export video on the page
- [ ] Stage 4: aspect presets and what to include
- [ ] Stage 5: Save project, if the owner places it here
- [ ] Stage 6: the close: one scripted run to export, held lines, records

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-17

Next step: stage 2, a frozen scene into frames, nothing on the page (the lane's
`PLAN-LEAD-core-08-stages.md`), in a worktree cut from main.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §15, §16, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "The core works end to end (Recommended)" (Q13); "once it's releasable" (Q7). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A21 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-12-17 — The lead's choice, standing unless the owner objects; listed for
  his review: the fifth criterion's paths are widened by name, as D322 did for
  CORE-12, since mediabunny must be admitted in `.dependency-cruiser.cjs` and
  loaded through `package.json`'s `imports`, adapter tests run only from folders
  `vite.config.mjs` lists, the panel mounts in `App.tsx`, and presets, Text
  labels and Save reach the files named (the lane's
  `PLAN-LEAD-core-08-stages.md`, "What the code says first").
- 2026-12-17 — Stage 1 landed ahead of the panel that will use it:
  `src/adapters/video/` plans an export's frames, asks the browser which codecs
  it has, encodes through WebCodecs and writes the file through mediabunny,
  loaded only when asked for. Nothing on the page calls it yet, and its tests
  hand it a stand-in encoder: no real browser has encoded a video with it. Stage
  3 puts it on the page and must see one encoded.
- 2026-12-17 — Revised after Codex's first review of stage 1 (#271). Blocking:
  Cancel did not end the muxer's load or the finalizing. Now Cancel, or the
  first error, ends every wait of the loop at once; nothing is encoded or handed
  to the muxer after it; the answer then waits only for the muxer to cancel, and
  one still loading is cancelled when it arrives. Also mended: a file that fails
  to start is cancelled; the words for a missing encoder say what to do; the MP4
  test reads its H.264 packets back from the file, through mediabunny and not a
  browser, so a playable MP4 is still stage 3's to show.
- 2026-12-17 — Where v3's assertions went (the architecture plan's §15, rule 1).
  `v3/tests/videoExporter.test.js`: the endpoint count and the sub-frame scene
  to `framePlan.test.ts`, without the start buffer's counts (CORE-08.A3); the
  plan passed whole, the format mismatch, the frame, encoder and muxer closed
  when encode throws, the muxer's cancel awaited with the first error kept, and
  success finalized and not cancelled to `encode.test.ts`; MP4 locked to H.264
  and never answered otherwise to `codecs.test.ts`. Not ported, v4 being
  Chromium-only (A21): the six that drive MediaRecorder (its shared plan, its
  two capability checks, and the three on a hidden tab, Cancel while hidden and
  a failed capture); Cancel ending at once and the first error kept are
  `encode.test.ts`'s for WebCodecs, and a hidden tab needs no pause, as frames
  are stamped by the plan. The app's own export tests (`videoExportConcurrency`,
  `exportSizeDuringExport`, `exportMinimisation`, `noRouteExport`) wait for
  stages 2 to 4, which hold what they test.
