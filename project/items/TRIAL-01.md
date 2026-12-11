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

Updated: 2026-12-11

Next step: None. The owner ended the trial on 2026-12-11 and its
reading is in the Notes below and in the decision of that day.

Open question: None. Measure 2's baseline is still uncounted; wish
TRIAL-01.3 holds it.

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
- 2026-12-11 — The owner's words, typed in chat that day: "I ended
  the trial today, 2026-12-11, two days early. Close TRIAL-01 now:
  count the two measures as registered for 2026-12-06 to 2026-12-11,
  say what could not be counted, and put the figures to me. Canon has
  taken its own reading from GitHub (4 shipped items, 15 pull
  requests merged from my account)." Then, when the figures had been
  put to him and he was asked whether to record the close and land it
  by the landing tool: "Yes, record it". No other instruction of his
  for this item is still in force.
- 2026-12-11 — Counted at `main` f6c735e. Shipped items: 4, the
  trajectory lines dated in the window (REFRESH-512, REFRESH-513,
  REFRESH-514, TST-18), as canon read them. REFRESH-510 is dated
  2026-12-05, before the window.
- 2026-12-11 — Measure 1, owner stops: 14, which is 3.5 for each
  shipped item, against the baseline's 1.6. These are the pull
  requests merged from his account after the first drive's first run
  (01:13 UTC 2026-12-06): #229, #230, #231, #232, #233, #234, #235,
  #236, #237, #238, #241, #242, #243 and #245. #227 was merged at
  01:12 UTC, a minute before the run, and its merge commit 428ebb4 is
  where the run started. Counting it gives 15 (3.75), canon's figure,
  read by calendar date. The one parked item, CORE-12, had a notice
  and an answer (#231, #232), both already in the 14. No pull request
  the landing left open for him was still open at close. The five
  that crossed the floor (#233, #235, #237, #238, #242) were merged
  and are in the 14, each counted once.
- 2026-12-11 — Measure 2, chats he started on this project: 16, which
  is 4.0 for each shipped item (15, or 3.75, without the chat that
  closed the trial). Read from the app's session list and the Mac's
  session stores. A chat was counted where it was created on 6 to 11
  December, no session started it and its first message was typed by
  him. Not counted: the drive chat, created 23:39 UTC on 2026-12-05;
  the helpers sessions started (25 opened in the window); five runs
  of the scheduled questions task; and five chats tidying the Mac on
  2026-12-06, in its scratch folders. Baseline: not counted.
- 2026-12-11 — What could not be counted. The week ran 5 days and 23
  hours and shipped 4 items, below the count of ten; the owner ended
  it, which the session reads as his choice to read it rather than
  run on. Sessions merge from his GitHub account too (his word of
  2026-12-08 for their own record-only pull requests; drive 5's
  merge of #241). GitHub cannot tell a merge he made from one a
  session made, so Measure 1 counts both. Questions he answered in a
  chat are not counted, as registered; the lane outside the
  repository holds 17 answer files and one message from him dated 6
  to 10 December. Stages that landed (CORE-12's 1 and 3, CORE-09's
  2b) ship no item, so they add nothing to the count of shipped items.
  Three of the four shipped items are pm-skills refreshes. Readings
  before and after 2026-12-08 are not one series. Chats outside this
  Mac are not in its stores; canon's chat, which did REFRESH-513 and
  REFRESH-514, is one of them.
- 2026-12-11 — The session's own readings, for the owner to confirm:
  14 rather than 15, because the registered week starts at the run;
  this chat counted, because he started it in the window; the Mac's
  tidy-up chats left out as machine work, not this project. Nothing
  in his words withdraws the advance grant of 2026-12-05, widened on
  2026-12-06, so it stands. Wish TRIAL-01.1 stays open until he says
  whether it outlives the trial.
- 2026-12-11 — Two corrections, from Codex's named limits at the
  close (#249, round 2). The week ran about 5 days and 9 hours, from
  01:13 UTC on 2026-12-06 to the close at about 10:38 UTC on
  2026-12-11, not "5 days and 23 hours" as the note above says.
  CORE-09's stage 3 also landed in the window (6365d64), so the
  landed stages were CORE-12's 1 and 3 and CORE-09's 2b and 3; the
  count of shipped items is unchanged at 4. Measure 2 was read by
  calendar date. The first chat counted was opened at 11:06 UTC on
  2026-12-06, after the run at 01:13, so read from the run the count
  is the same 16.
