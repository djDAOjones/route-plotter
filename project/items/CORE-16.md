# CORE-16 — The settings slider on the browser's own range input, replacing Carbon's

## Intent

The editor's settings slider (the timeline's today) was Carbon's, which the kit remounted for its own keys and which redrew itself under the keyboard focus: the app-opinion digest's rule "focused controls never remount" carries a dated exception for it. The owner's decision 6 (27 Nov 2026) asked for "A short trial first: the browser's own range input in `src/editor/kit/SettingSlider.tsx`, styled on Carbon's tokens, measured against 44 px, 7:1 and the focus ring, keeping `controls.ts` and the read-out. If it passes, replace Carbon's slider." The trial passed on its measures, so this item replaces Carbon's slider with the native input: one element for the slider's life, never remounted, before CORE-13 or CORE-12 adds more sliders.

## Acceptance criteria

- The kit's `SettingSlider` draws one `<input type="range">` with no React key and no remount; Home, End, Page Up and Page Down are the kit's, the arrows the browser's. Proved by reading `src/editor/kit/SettingSlider.tsx` and by `settingControls.test.ts` and `Timeline.test.ts` passing.
- No bubble on the timeline's knob, as the owner chose: "(a) Drop it". The times are shown at both ends always and read out by `aria-valuetext`. Proved by the 1.4.13 journey's timeline case (`content-on-hover-or-focus` in `tests/a11y/project.mjs`), which expects nothing on hover or focus and still catches a planted bubble.
- The accessibility suite gives the same outcome as `main` on every row: 54 checked, 0 failed, 27 unverified of 81, Playwright 149. Proved by `npm run a11y` on the branch compared with `main`'s own report, all 115 rows, on status, applicability and each method's result (1 Dec 2026; `main`'s report from an export of the head of `main` with its own lockfile). This is not a full AAA verification: 27 rows stay unverified.
- A key pressed as the editor opens is not missed: the editor's key listener is attached in a layout effect (`src/editor/App.tsx`). Proved by the journey `the-late-echo` passing alone 3 runs of 3.
- `controls.ts` is unchanged in behaviour; its words describe a widget that never echoes, and `controls.test.ts` passes unchanged.
- No package added, removed or upgraded; `npm run check:v4` exits 0; `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-01

Next step: gpt-6-astra's review of the draft pull request, then the owner's merge; after it, the digest's dated slider exception is removed as its own record step.

Open question: None.

## Context and sources

- project/digests/app-opinion.md
- src/editor/kit/SettingSlider.tsx, src/editor/kit/settingSliderLook.css, src/editor/kit/controls.ts
- src/editor/shell/timelineLook.css, src/editor/App.tsx
- tests/a11y/helpers.ts, tests/a11y/project.mjs

## Notes

- 2026-12-01 — Built from the trial's reviewed files (sub-chats 181-187) less the preview mend, which is CORE-17's. The trial's copy of `settingControls.test.ts` was folded back into it; `Timeline.test.ts` now finds the slider as the native input (readings only).
- 2026-12-01 — The slider plants of 181-187 (planted bubble, displaced thumb, a fill that ignores its variable, faint knobs) are not in the suite: they are deferred as a named follow-up (D288, the orchestrator's; not yet reviewed by the owner). Routes into the suite exist (faint knobs through the known-bad set's contrast rows, a displaced thumb or a wrong fill through the exported `probeThumbAt` in Playwright, a bubble through a journey with injected content); the work and its run time are not measured. Until then the trial's hand runs, in its probe logs, are the evidence.
- 2026-12-01 — `main` brought into the branch by a merge commit after CORE-17 (the preview's late-resize fix, #199) merged first; records resolved keeping both items' words. With the fix in, the timeline press reached the middle 8 of 8 tries with the processor slowed six times (0 of 8 before it) and 10 of 10 at normal speed; `the-late-echo` passed alone 5 runs of 5; `npm run check:v4` exit 0 with `main`'s counts.
