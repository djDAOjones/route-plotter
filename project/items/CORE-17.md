# CORE-17 — The preview takes its new size in the same moment the page changes, so nothing jumps after a project opens

## Intent

Just after a project opens, the loading notice above the columns and the play bar's reason line leave in the same render as "Project opened", and the editor's preview box took its new size a task later: on 1280 × 800 with the CPU slowed 6 times the box grew after the words and pushed the timeline down (input top 661 → 708, 47 CSS px), so a press aimed in that moment could land above the timeline. The slider trial (CORE-16, under the owner's decision 6 of 27 Nov 2026) found it and mended it in `Preview.tsx` alone; this item brings that mend, alone, onto `main` first, so every open benefits, not only the slider's. The preview measures its room at once when nodes, text, `class` or `hidden` change under the frame, instead of a task later. The page still moves when the notice comes or goes, but in the same state change; the late second resize is gone. Its size at rest is unchanged.

## Acceptance criteria

- `watchRoom` (`src/editor/shell/Preview.tsx`) keeps the ResizeObserver as before and adds a MutationObserver on the frame holding the column (nodes, text, `class`, `hidden`; not the box's own `style`) whose call measures at once and cancels any waiting task; its comment says what it removes, what it does not (a pure size change is still measured a task later; the notice still moves the page, in the same state change) and its cost. Proved by reading the diff against the reviewed mend.
- The new test in `Preview.test.ts` fails on `main`'s `Preview.tsx` and passes with the mend; its title claims only what its fakes show. Proved by a red run and a green run (`Preview.test.ts` + `Frame.test.ts`).
- On `main`'s own timeline slider, the press probe records one box/room geometry from "Project opened" to the click in every try (8 slowed 6 times, 10 at normal speed), with no page errors; the same probe on `main`'s build records two. Proved by the probe logs in the lane's `PROBE-188/`.
- Rest sizes at 1280 × 720 and 320 × 640 in the shell, project-open and playing states are identical recorded measurements, `main` against the mend. Proved by `rest.mjs` on both builds.
- The cost is measured, not only disclosed: layout count and duration over 10 s of playback, `main` against the mend, 3 runs each. Proved by `cost.mjs` on both builds.
- The journey `the-late-echo` passes alone 3 runs of 3; no test outside `Preview.test.ts` changed.
- `node tools/check.mjs` and `--commit HEAD` give 0 failures; `npm run check:v4` exits 0.

## Now

Updated: 2026-12-01

Next step: gpt-6-astra's review, then the owner's merge, before the slider replacement (CORE-16).

Open question: None.

## Context and sources

- project/digests/app-opinion.md
- src/editor/shell/Preview.tsx, src/editor/shell/Preview.test.ts, src/editor/shell/Frame.tsx
- project/backlog.md (CORE-16, the slider replacement, follows on its own branch)

## Notes

- 2026-12-01 — Sub-chat 188 (brief 188). The slider trial's mend (sub-chat 187, reviewed by gpt-6-astra) applied unchanged to a branch from `main`, then its wording narrowed as the review asked: the test title and two comments in the test, and `watchRoom`'s comment. Cost on two-stops.zip (0:06, then stopped) and long.zip (playing), 3 runs each: layout count identical (369 and 18 per 10 s), layout time within 1 ms. Probe and log files are in the lane's `PROBE-188/`.
