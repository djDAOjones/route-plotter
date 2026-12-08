# TRIAL-01 — the first week of landing and driving, read against two measures

## Intent

pm-skills 5.1.0 lets a closed item land itself and one chat run the
backlog item after item. The owner wants to know whether that saves
his attention, so the first week of it is a trial: two measures are
written down before the first drive, counted for the week, and put
to him. Canon's item AUTO-FIELD holds the other projects until he
has this reading.

## Acceptance criteria

- Before the first drive the record holds the two measures, how each
  is counted, the window, the smallest count and the figures the
  record gives for the fortnight before.
- The week runs: seven days from the first drive's first run.
- At its end the two figures are counted as registered and put to
  the owner beside the baseline, with what could not be counted
  said as plainly as what could.
- A week with fewer than ten shipped items is reported as below the
  count, and whether to read it or run on is his.

## Now

Updated: 2026-12-06

Week's start: 2026-12-06, the first drive's first run (`node
tools/drive.mjs start` at main 428ebb4); the week runs seven days, to 2026-12-13.

Next step: The week runs; at its end the two measures are counted
and put to the owner beside the baseline.

Open question: Owner: where Route Plotter's chats of 2026-11-21 to
2026-12-04 are kept, since the Mac this was written on holds none,
so the baseline for chats could not be counted.

## Context and sources

- `project/decisions.md`, TRIAL-01's two entries of 2026-12-05
- `verbs/drive.md` and `tools/drive.mjs`, the drive and its parks
- `tools/land.mjs`, the landing
- `project/trajectory.md`, the shipped items counted

## Notes

- 2026-12-05 — Registered, on the owner's words of that day.
  Window: one week, seven days from the first drive's first run.
  Smallest count: ten shipped items, a shipped item being a
  trajectory line dated in the window.
- 2026-12-05 — Measure 1, owner stops per shipped item. A stop is
  any point where a session waited for him. Counted from what the
  record and GitHub keep: each parked item's landed notice, each
  pull request merged from his account, and each pull request the
  landing left open for him because it crossed the floor, each wait
  counted once. A question answered in a chat leaves no such trace
  and is not counted. Baseline,
  2026-11-21 to 2026-12-04: 37 pull requests merged from his
  account for 23 shipped items, 1.6 an item; questions put to him
  in a chat are not in that figure, so it is a floor.
- 2026-12-05 — Measure 2, chats per shipped item. A chat is one the
  owner starts on this project in the window; a helper a session
  starts is not counted. Counted from the session stores of the Mac
  the work runs on. Baseline: not counted, as the Open question
  says.
- 2026-12-05 — The session's own readings, his to change by this
  pull request: when the week starts, what a shipped item and a
  chat are, where chats are read from, what counts a stop from the
  record, and what a week below ten means. His words gave the
  window, the count and a stop's meaning; the two measures are
  canon's, from its item AUTO-FIELD.
- 2026-12-08 — From this day the trial runs on pm-skills 5.1.2 (REFRESH-512, #233), the second check on Codex gpt-6-astra at max effort; before it, 5.1.0 and gpt-6.2-sol at the default effort, so readings before and after are not one series.
