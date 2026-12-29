# LAND-01 — The landing tool finishes where GitHub closed the pull request first

## Intent

`tools/land.mjs` lands a branch, deletes it on GitHub and then closes its pull
request. Where GitHub has closed the pull request already, the tool takes the
refusal for a failure and stops before its cleanup, so a sound landing ends in
an error and someone has to run the tool again. This item lets it see that the
pull request is closed and finish. Authors see nothing.

## Acceptance criteria

- [x] Where GitHub has already closed the pull request when the tool asks, the
  tool says so, finishes its cleanup and ends as any landing does, exit 0.
- [x] Where GitHub refuses and the pull request is still open, or its state
  cannot be read, the tool still stops and names the refusal, as today.
- [x] Nothing the tool checks before its push is changed or weakened: the diff
  touches only the closing of the pull request.
- [x] Each of those cases is run against a stand-in for `gh`, the first seen to
  fail before the mend. The pull request says how, since the repository holds no
  test of that file and its gate runs the record checker alone for a change to
  `tools/`.
- [x] It changes only `tools/land.mjs` and the record. The pull request says
  that the file then differs from the one pm-skills 5.1.8 installed, so that the
  next refresh keeps the mend or drops it by decision.
- [x] It is prepared as a pull request, checked by Codex read-only as
  `project/model-policy.md` says and green in CI, and the owner alone merges it.
  It is never landed by the tool, whose floor leaves `tools/` to him.
- [x] `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-28

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10, "The landing tool's mend joins
  Phase 8 as LAND-01" and "The owner gives the orchestrator every decision"
- `tools/land.mjs`: `cleanup`, and `shut`, which closes the pull request
- `verbs/close.md`: step 7, how a close lands

## Notes

- 2026-12-26 — Promoted from wish PLAN-10.3 by the orchestrator, owner review
  pending. No instruction of the owner's on this mend is recorded. His words it
  rests on: "I need continuous development with you taking all decision but
  keeping a log of decisions for review, graded by importance." (25 Dec 2026,
  quoted in PLAN-10's entry of that date).
- 2026-12-27 — Built and closed in one session, in two code commits (adf8169f,
  97ae8d27). What was run and what was not is in the decisions, LAND-01 of this
  date. The owner's instruction for this item still in force is his choice by
  card of 27 Dec 2026, "Accept all three (Recommended)", whose first part was
  this mend, next, as a pull request only he can merge.
- 2026-12-27 — The owner merged pull request 313 himself at 12:42 (43148686, a
  merge commit). Asked by card whether he would, he typed under Other: "I will
  but step me through". Not verified: the mend against GitHub's real refusal,
  which no landing has met since (LAND-01.3).
- 2026-12-28 — The two criteria left are ticked. The pull request: 313, its head
  f87d6994. Codex gpt-6-astra at max read it, "Verdict: approve", "Floor: yes"
  (`LAND-land-01-2.log` in the lane folder); GitHub's `test-and-build` passed on
  it twice, as the orchestrator read there; the owner alone merged it, 12:42 on
  27 Dec. The checker: `node tools/check.mjs --commit f87d6994` gives 0
  failures, run again this day. LAND-01.3 stays open.
