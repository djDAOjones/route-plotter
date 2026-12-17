# GATE-08 — GitHub takes four browser tests at once

## Intent

Each landing waits for GitHub's run of the gate, about 70 minutes, most of them
its browser tests taken one at a time. Four at once brings the run to about 20
minutes with no test or limit changed. The owner's answers by card on 17 Dec
2026, word for word: at 20:41 UTC "Yes, trial then land (Recommended)", and
after a first trial that was not clean, at 22:36 UTC "Yes, trial again, land if
clean (Recommended)".

## Acceptance criteria

- [x] On GitHub the accessibility run and its planted faults take four browser
  tests at once; the 60 s limit, no retry and every test are unchanged.
- [x] The extended and sample runs keep one at a time, on GitHub too; a test
  holds each case.
- [x] A whole run of the gate on GitHub at four and 60 s passes: every browser
  test, none over 60 s, the planted faults caught.
- [x] The one test that failed in the first trial no longer looks while a
  section is still opening, shown failing before and passing after.
- [x] The gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only,
  and `node tools/check.mjs` gives 0 failures.

## Now

Updated: 2026-12-17

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): GATE-08, GATE-07
- `tests/a11y/playwright.config.ts`: how many tests the run takes at once
- `tests/architecture/a11y-workers.test.mjs`: the test that holds it
- `tests/a11y/project.mjs`: `panelSeen`, the check that looked too early
- The lane's PROBE-LEAD-gate-08 folder: the failure, before and after

## Notes

- 2026-12-17 — The first trial, on a branch never merged, the limit raised to
  120 s so that a slow test would show its time (Actions run 50153165680): 453
  of 454 passed in 17.4 minutes, the slowest 54.5 s. One at a time, on #270, the
  same tests add up to 64 minutes, the slowest 54.1 s.
- 2026-12-17 — Its one failure, "orientation: stop-panel-more", found the
  controls of More covered. Carbon closes and opens the section over 110 ms, and
  one reopened in the later part of its closing starts clipped, for about half
  that time. The check presses Space, then Enter, and looked in that time. With
  Enter held to 40, 60, 80 and 100 ms of the closing and the animations at a
  fifth of their speed it failed 8 times of 8; with `panelSeen` waiting for the
  animations, it passed 8 of 8. Nobody using the page would see it: the fault
  was in the check.
- 2026-12-17 — The second trial, with that mend and the 60 s limit (Actions run
  50174710225): 454 of 454 in 16.2 minutes, the slowest 54.0 s, the whole run 20
  minutes.
- 2026-12-17 — A limit: the two slowest tests, "orientation: pen-drawn" and
  "journey: route-order-by-pointer", stand within about 6 s of the 60 s limit,
  at one as at four. New controls could push either over; they are to be split
  first (wish GATE-08.1).
