# CORE-18 — The slider's planted faults in the automated suite

## Intent

The slider trial (CORE-16, sub-chats 181-187) planted four faults by hand to show the new checks on the settings slider catch them: a faint knob, a knob drawn away from its value, a fill that ignores its variable, and a bubble shown on hover. Each failed its check where it was logged in the trial's probe files. They were not built into the automated suite with CORE-16: building four plants was new test work of unmeasured size on a pull request that was otherwise ready, so they were deferred as a named follow-up (D288 in the lane's decisions list, the orchestrator's). This item holds that follow-up so it is not lost now CORE-16 has closed. Until it is built, nothing in the automated suite proves the slider's checks would catch those four faults; the trial's hand runs are the evidence. Filed by the orchestrator (D290), for the owner's review; the name is his to change.

## Acceptance criteria

- [ ] A faint knob, planted, fails its check in the automated suite (for example through the known-bad set's contrast rows).
- [ ] A knob drawn away from its value, planted, fails its check in the automated suite (for example through the exported `probeThumbAt` in Playwright).
- [ ] A fill that ignores its variable, planted, fails its check in the automated suite.
- [ ] A bubble shown on hover or focus, planted, fails the 1.4.13 journey's timeline case (`content-on-hover-or-focus`) in the automated suite.
- [ ] Each plant runs without a hand step, and the real slider still passes every check; the added run time is measured and stated.
- [ ] `node tools/check.mjs` and `--commit HEAD` give 0 failures; `npm run check:v4` exits 0.

## Now

Updated: 2026-12-01

Next step: None yet; it is placed for whenever it is worth doing, and nothing builds it now.

Open question: None.

## Context and sources

- [CORE-16](./CORE-16.md) (its Notes, 2026-12-01: the plants deferred and the routes into the suite)
- src/editor/kit/SettingSlider.tsx, src/editor/kit/settingSliderLook.css
- tests/a11y/project.mjs, tests/a11y/helpers.ts
- D288 and D290 in the lane's decisions list

## Notes

- 2026-12-01 — Filed after the owner merged CORE-16 (#200), on the orchestrator's D290, from D288's deferral.
