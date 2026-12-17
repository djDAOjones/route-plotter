# GATE-07 — The full check takes six browser tests at once on the Mac

## Intent

The full check took 73 minutes on the owner's Mac on 17 Dec 2026, most of them
the accessibility run taking its 452 browser tests one at a time. Each landing
waits for that check, and anything that moves main first starts it again. Six at
once brings the whole check under 18 minutes with no test, limit or result
changed. The owner's answer by card at 17:03 UTC on 17 Dec 2026, word for word:
"Yes, change and land it (Recommended)".

## Acceptance criteria

- [x] On a person's machine the accessibility run and its planted faults take
  six browser tests at once; the 60 s limit, no retry and every test are
  unchanged.
- [x] GitHub keeps one at a time until six is tried there, and so do the
  extended and sample runs; a test holds each case and fails when the rule is
  taken out.
- [x] Whole runs at six give the one-at-a-time run's results: the same tests
  passed, no row of the report different, none over 60 s, the planted faults
  caught.
- [x] It changes only `tests/a11y/playwright.config.ts`, its test in
  `tests/architecture/` and the record.
- [x] The gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only,
  and `node tools/check.mjs` gives 0 failures.

## Now

Updated: 2026-12-17

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): GATE-07
- `tests/a11y/playwright.config.ts`: how many tests the run takes at once
- `tests/architecture/a11y-workers.test.mjs`: the test that holds it
- The lane's GATE-SPEED-2026-12-17.md and PROBE-LEAD folder: the timings

## Notes

- 2026-12-17 — The trials, on a scratch clone at CORE-12 stage 6's code
  (`bb4a30a`), each the whole accessibility run at six, the limit raised to 120
  s so that a slow test would show its time: 899 s, 918 s and 884 s, exit 0, 452
  of 452 each time, no result and no row different from the run at one, none
  over 60 s; the third shared the Mac with another chat's browser tests. Then
  the whole of v4's gate at six, planted faults included, at the 60 s limit,
  over `d074b3f` with two later stages merged in: exit 0 in 1,044 s. Two earlier
  runs of the gate at six, on a draft of stage 7 (`cd119f6`), failed on faults
  of that draft, each mended before it landed: an export nothing used, and a
  check that did not scroll to the list it photographed. The same morning's
  check at one, 05:17 to 06:30 UTC, took 73 minutes.
- 2026-12-17 — The new test: 3 of 3; with the CI case taken out of the
  configuration, that case alone fails.
- 2026-12-17 — Not tried: six at once on GitHub's machine, whose times and cores
  were not read (wish GATE-07.1), and Firefox, WebKit and the touch project.
- 2026-12-17 — After Codex's review (#270): the timing logs are the lane's,
  outside the repository, so the three comparisons cannot be checked from it
  alone; the landing's own check at six, the first on the real branch, passed in
  18 minutes 44 seconds (17:16:10 to 17:34:54 UTC), still over the profile's 10
  minutes (wish CORE-12.1). The checker gives 15 warnings in a fresh checkout
  and 14 once a build has written the player's file that STACK-09 names; so nine
  paths or ten.
