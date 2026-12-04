# CORE-18 — The slider's planted faults in the automated suite

## Intent

The slider trial (CORE-16, sub-chats 181-187) planted four faults by hand to show the new checks on the settings slider catch them: a faint knob, a knob drawn away from its value, a fill that ignores its variable, and a bubble shown on hover. Each failed its check where it was logged in the trial's probe files. They were not built into the automated suite with CORE-16: building four plants was new test work of unmeasured size on a pull request that was otherwise ready, so they were deferred as a named follow-up (D288 in the lane's decisions list, the orchestrator's). This item holds that follow-up so it is not lost now CORE-16 has closed. Until it is built, nothing in the automated suite proves the slider's checks would catch those four faults; the trial's hand runs are the evidence. Filed by the orchestrator (D290), for the owner's review; the name is his to change.

## Acceptance criteria

- [x] A faint knob, planted, fails its check in the automated suite (for example through the known-bad set's contrast rows).
- [x] A knob drawn away from its value, planted, fails its check in the automated suite (for example through the exported `probeThumbAt` in Playwright).
- [x] A fill that ignores its variable, planted, fails its check in the automated suite.
- [x] A bubble shown on hover or focus, planted, fails the 1.4.13 journey's timeline case (`content-on-hover-or-focus`) in the automated suite.
- [x] Each plant runs without a hand step, and the real slider still passes every check; the added run time is measured and stated.
- [x] `node tools/check.mjs` and `--commit HEAD` give 0 failures; `npm run check:v4` exits 0.

## Now

Updated: 2026-12-04

Next step: None.

Open question: None.

## Context and sources

- [CORE-16](./CORE-16.md) (its Notes, 2026-12-01: the plants deferred and the routes into the suite)
- src/editor/kit/SettingSlider.tsx, src/editor/kit/settingSliderLook.css
- tests/a11y/project.mjs, tests/a11y/helpers.ts
- D288 and D290 in the lane's decisions list

## Notes

- 2026-12-01 — Filed after the owner merged CORE-16 (#200), on the orchestrator's D290, from D288's deferral.
- 2026-12-04 — Built (sub-chat 243). `tests/a11y/plants.spec.ts` plants each fault as a style on the real editor's `#timeline`, added on every page the test opens (nothing in `src/` changes), and runs the suite's own check on it: a faint knob (`--knob: #eeeeee`) through the shell state's contrast rows (1.4.11: knob 1.16:1); a knob drawn 12 px right of its thumb's centre and a fill fixed at half the track through the late-echo journey (2.1.1, its `thumbAt`: "knob drawn at 33.7 px, 22.0 px wanted"; "fill drawn on the wrong side of the knob at 278 columns"); a bubble (`::after` on focus or hover) through the 1.4.13 journey (`content-on-hover-or-focus`: "the timeline: shown on focus … shown on hover"). The design: each is a known-bad test, `a11y-expect: fail` (the report's existing mark: it proves the harness and never credits or fails a criterion). Playwright's `test.fail()` is set only once the plant's own row has failed with the plant's own words and the rows are attached to the test (the attachment `settle` makes, made here first), just before the test's last assertion, the one `settle` makes, fails it; so the gate passes only while every plant fails for its own fault. Until then the test is expected to pass: an error in planting, checking or attaching the rows, the plant's style missing from the page, or a row that passes or fails for another reason ends the test as a pass, and the report fails the run ("known-bad test passed"). A test that runs out of time is the one case the test cannot catch: Playwright records it as timed out, which the report counts as a failure ("failed as it must"), but Playwright counts it as unexpected and exits nonzero, and `tools/a11y-run.mjs` then fails the run ("Playwright reported a failure the report did not record"). The real slider passes the same checks unplanted in the same run (states and journeys). Run in Chromium's standard project only (the plants style `::-webkit-slider-*`; the engines' re-runs and touch leave them out, `playwright.config.ts`). Added time: in Playwright's own report the four tests took 1.3, 8.6, 8.1 and 15.6 s, 33.6 s in all, about 2% of the 1,676 s the whole accessibility run took before the plants. That is the tests' own time, not a wall-clock run measured before and after.
- 2026-12-04 — Changed after Codex's review (sub-chat 246). `test.fail()` was set at the start of each plant's test, before planting, which sat outside the `try`, so an error in planting became an expected failure and passed the run without checking any row. It is now set only once the plant's own row has failed (the design in the note above is the code after this change). A probe proved it (in the lane's PROBE-246 folder, under plants): with one plant made to throw while planting, one whose style never reaches the page and one that never finishes planting, the first two passed and the report failed each as "known-bad test passed"; the third timed out, which Playwright counted as an unexpected result; the fourth, untouched, failed as it must. The same probe on the code before the change shows the fault: the plant that threw while planting was counted as failing as it must, and the report did not fail it.
- 2026-12-04 — Changed after Codex's second review (sub-chat 248). The rows were attached inside `settle`, after `test.fail()` was set, so an error in attaching them would have passed as the plant's failure. The test now attaches the rows itself, as `settle` does, before it is marked, and then makes `settle`'s assertion (helpers.ts and its other callers are unchanged). An error in attaching ends the test as a pass ("reporting errored"), which the report fails. A probe proved it (in the lane's PROBE-248 folder, under plants): with the bubble plant's attachment made to fail, the fixed code's test passed and the report failed it as "known-bad test passed"; on the code before the change the same test counted as failing as it must (its reason the attachment's error), and the report did not fail it. A plant emptied by hand (its style replaced with `""`) takes the same path: Playwright shows a tick and never prints "Expected to fail, but passed.", the report's known-bad line names it "pass", and its JSON lists "known-bad test passed" under `harness` and `failures`; a narrowed run's suite result is always "empty".
- 2026-12-04 — Closed (sub-chat 253, records only, off main `9b1090a`). #220 merged as `6830247` at 14:47:41 UTC 4 Dec, by orchestrator 103 on the owner's typed "Yes, merge both"; its head `e52d198` was green in CI (Verify push 47349140656 and pull request 47349145984); Codex (gpt-6-astra, read-only) asked for changes after sub-chats 243 and 246 and approved after 248 (lane CORE-18-MERGE-STATE.md). The six criteria were ticked on the branch (D314) and stand as merged. On main, Verify 47357729313 on `6830247` and 47357784896 on `9b1090a` passed, so the merge left main green. Nothing in the app changed, so nothing is owed to the published page. The backlog line is out and the trajectory line in.
