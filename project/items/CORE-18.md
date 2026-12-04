# CORE-18 — The slider's planted faults in the automated suite

## Intent

The slider trial (CORE-16, sub-chats 181-187) planted four faults by hand to show the new checks on the settings slider catch them: a faint knob, a knob drawn away from its value, a fill that ignores its variable, and a bubble shown on hover. Each failed its check where it was logged in the trial's probe files. They were not built into the automated suite with CORE-16: building four plants was new test work of unmeasured size on a pull request that was otherwise ready, so they were deferred as a named follow-up (D288 in the lane's decisions list, the orchestrator's). This item holds that follow-up so it is not lost now CORE-16 has closed. Until it is built, nothing in the automated suite proves the slider's checks would catch those four faults; the trial's hand runs are the evidence. Filed by the orchestrator (D290), for the owner's review; the name is his to change.

## Acceptance criteria

- [x] A faint knob, planted, fails its check in the automated suite (for example through the known-bad set's contrast rows).
- [x] A knob drawn away from its value, planted, fails its check in the automated suite (for example through the exported `probeThumbAt` in Playwright).
- [x] A fill that ignores its variable, planted, fails its check in the automated suite.
- [x] A bubble shown on hover or focus, planted, fails the 1.4.13 journey's timeline case (`content-on-hover-or-focus`) in the automated suite.
- [x] Each plant runs without a hand step, and the real slider still passes every check; the added run time is measured and stated.
- [ ] `node tools/check.mjs` and `--commit HEAD` give 0 failures; `npm run check:v4` exits 0.

## Now

Updated: 2026-12-04

Next step: Built in a draft pull request (sub-chat 243, branch `core-18/build`); the last criterion is ticked once `npm run check:v4` and CI pass on it. After the owner merges it, a records chat closes the item (backlog and trajectory).

Open question: None.

## Context and sources

- [CORE-16](./CORE-16.md) (its Notes, 2026-12-01: the plants deferred and the routes into the suite)
- src/editor/kit/SettingSlider.tsx, src/editor/kit/settingSliderLook.css
- tests/a11y/project.mjs, tests/a11y/helpers.ts
- D288 and D290 in the lane's decisions list

## Notes

- 2026-12-01 — Filed after the owner merged CORE-16 (#200), on the orchestrator's D290, from D288's deferral.
- 2026-12-04 — Built (sub-chat 243). `tests/a11y/plants.spec.ts` plants each fault as a style on the real editor's `#timeline`, added on every page the test opens (nothing in `src/` changes), and runs the suite's own check on it: a faint knob (`--knob: #eeeeee`) through the shell state's contrast rows (1.4.11: knob 1.16:1); a knob drawn 12 px right of its thumb's centre and a fill fixed at half the track through the late-echo journey (2.1.1, its `thumbAt`: "knob drawn at 33.7 px, 22.0 px wanted"; "fill drawn on the wrong side of the knob at 278 columns"); a bubble (`::after` on focus or hover) through the 1.4.13 journey (`content-on-hover-or-focus`: "the timeline: shown on focus … shown on hover"). The design: each is a known-bad test, `a11y-expect: fail` (the report's existing mark: it proves the harness and never credits or fails a criterion) with Playwright's `test.fail()`, so the gate passes only while every plant fails. A test fails only through `settle`, and only when its own row fails with its own words; an error, a timeout or a failure for another reason passes it, and the report then fails the run ("known-bad test passed"). The real slider passes the same checks unplanted in the same run (states and journeys). Run in Chromium's standard project only (the plants style `::-webkit-slider-*`; the engines' re-runs and touch leave them out, `playwright.config.ts`). Added time: the four tests took 1.3, 8.6, 8.1 and 15.6 s, 33.6 s in all, against a whole accessibility run of 1,676 s before (about 2%).
