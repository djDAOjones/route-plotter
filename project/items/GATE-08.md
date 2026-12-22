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

Updated: 2026-12-22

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
- 2026-12-17 — Codex gpt-6-astra, round 1 of #272: approve, and the floor
  crossed, as it changes how GitHub's CI runs; so the owner's word lands it, by
  card at 00:51 UTC on 18 Dec 2026: "Lead merges it after CORE-07 lands
  (Recommended)". Its six limits: a test of CI with the extended run (added
  here); the Supersedes line (now GATE-07's entry); GATE-07.A1's undo by `CI=1`,
  which now gives four (said in GATE-08.A1); the reproduction of the animation
  fault, kept in the lane outside the repository, so not checkable from it; the
  gate still over the profile's ten minutes (wish CORE-12.1); and the checker's
  warnings left without a follow-up named in the Verify line (wish TRIAL-01.7).
- 2026-12-18 — After CORE-07 landed, #272's push run at four (Actions run
  50200617962) failed once: "journey: route-panel-open-underneath" found no file
  chooser after Open project's chord; the pull request's run on the same head
  passed. Its helper `openByChord`, like `choose` and two waiters inside
  journeys, started its wait for the chooser and pressed at once. Playwright
  turns the chooser's interception on without waiting for it, so a press can
  come first: the race this file's notes already describe. The first mend made
  each call `catchChoosers`, whose control (a chooser of the test's own, the
  page checked unchanged across it) then failed the land check on a page still
  settling ("stop-rename-new-line", the element count changed). So these four
  now call `holdInterception`: interception turned on, awaited and held by a
  listener for the page's life, with no control, since a waiter that sees no
  chooser fails by itself; the negative checks keep `catchChoosers`. The race
  did not show on the Mac (two journeys, 15 times each, eight at once: 30 of 30
  passed before the mend; five journeys that open projects, six times each, 30
  of 30 after), so the mend rests on that reading, and on GitHub's runs that
  follow.
- 2026-12-18 — Landed as `cf087a2` (#272), merged by the lead on the owner's
  word once both test-and-build runs on the checked head passed. Codex
  gpt-6-astra approved rounds 2 and 3, the floor crossed each time. Round 2's
  limits: the animation fault's reproduction kept in the lane, outside the
  repository; the gate's 20 minutes over the profile's ten (wish CORE-12.1); two
  browser tests within about 6 s of their 60 s limit (wish GATE-08.1); the
  Verify line naming a follow-up for the archiving warning only (wish
  TRIAL-01.7). Round 3 repeated those four and added four. `holdInterception`
  added its listener before its awaited enabling, so Playwright could count
  interception as on and return early while the listener's own enabling was
  still due; mended with CORE-08's stage 2, which turns it off then on, both
  awaited, then adds the listener, as `catchChoosers` does (the five journeys
  that open projects, six times each at eight at once, 30 of 30). Neither helper
  has a committed regression test, and the chooser's race never showed on the
  Mac. The landing message's round-2 paragraph said the limits were in this item
  before they were; they are now. `trajectory.md`'s line runs past 80
  characters, as that file's lines do, one entry to a line.
- 2026-12-18 — The abstraction plan's §16.1 for `holdInterception` (Codex, round
  3): one kind of caller, a waiter that must see a chooser open, four of them;
  `catchChoosers` was tried there first and its control fails on a page still
  settling, and a waiter alone races the enabling. It sits beside
  `catchChoosers` in `tests/a11y/project.mjs`, shares its pin to playwright-core
  1.56.1, and goes when Playwright awaits interception itself.
- 2026-12-22 — The two slowest tests are split, wish GATE-08.1 paid, on the
  owner's answer "When one passes 57 s (Recommended)": "orientation: pen-drawn"
  into portrait and landscape, "journey: route-order-by-pointer" into two
  journeys; no part runs over 32 s. The proof that no check was dropped is in
  the decision.
- 2026-12-22 — For the landing: the landing tool's own record of rounds for
  GATE-08 still stands on origin from #272, three of its seven used, since the
  lead merged that one outside the tool; a landing under this ID goes on from
  round 4. Removing it is the owner's.
