# MODEL-01 — The rules file names the second model as the model policy does

## Intent

The rules file says "Second model: codex gpt-6-astra max", and the landing tool
runs its check on the model named there. `project/model-policy.md` names
`gpt-6.3-astra`. This item brings the one line into step with the policy, so
that every later check runs on the model the policy asks for. Authors see
nothing.

## Acceptance criteria

- [x] One line of `project/rules.md` changes and nothing else in that file: the
  "Second model" line reads `codex gpt-6.3-astra max`, the model the policy
  names in place of the one it named before, client and effort as before.
- [x] The writer commits it with its record and does not push.
- [x] The orchestrator runs `node tools/land.mjs check MODEL-01` and then
  `node tools/land.mjs land MODEL-01`, which pushes the branch, opens the pull
  request, has Codex read the close and stops for the owner. The rules file is
  his, so the tool does not land it.
- [x] The owner alone merges the pull request.
- [x] `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-28

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10, "The second model's name joins
  Phase 8 as MODEL-01"
- [The archived decisions](../decisions-2026-12.md): PLAN-10, "The owner gives
  the orchestrator every decision" and "How the orchestrator works on that word"
- `project/rules.md`: Environment, the "Second model" line
- `project/model-policy.md`: the Steps table
- `verbs/close.md`: step 7, how a close lands

## Notes

- 2026-12-27 — Promoted from wish PLAN-10.2 by the orchestrator, owner review
  pending. No instruction of the owner's on this line is recorded. His words it
  rests on: "I need continuous development with you taking all decision but
  keeping a log of decisions for review, graded by importance." (25 Dec 2026,
  quoted in PLAN-10's entry of that date). Not in it: the policy's By-task row
  in the rules file (REFRESH-517.3) and the profile's Handoff line (PLAN-10.5).
- 2026-12-27 — Changed and closed in one session. The first criterion's words
  changed and its meaning did not; why is in the decisions, MODEL-01 of this
  date. Of the owner's instructions, two bear on it. By card on 27 Dec 2026 he
  accepted the ruling on this item's own check: "Accept both, and future ones
  (Recommended)". And the note above is wrong that none on this line is
  recorded: by card on 8 Dec 2026 he chose the value it held until now, "codex
  gpt-6-astra max" (REFRESH-512's entry of that date). The change replaces that
  choice, on the orchestrator's decision; his merge is his review of it.
- 2026-12-28 — The first criterion is reworded, its meaning unchanged: it now
  says the client and the effort, which the words of 27 Dec left out. It does
  not spell out the earlier model's name, which the progress page's test reads
  as a leak.
- 2026-12-28 — The four criteria left are ticked. The commit: 13b475f8, of 27
  Dec, 18:49, holds the change with its record, and was unpushed when the
  orchestrator ran the tool (the lane's log, 18:56). The landing tool: `check`
  ended with exit 0; `land` with 3, 3, then 4 at 18:55:37, having opened pull
  request 316 and stopped for the owner. Codex gpt-6.3-astra at max, round 1 of
  7, on 13b475f8: "Verdict: approve", "Floor: yes"; the merge commit says "not
  yet read" because the tool stops before it writes that line. The merge: the
  owner's own, 02:21 GMT on 28 Dec 2026, 12f52d61, its tree 77556bea the one
  approved. The checker: at 12f52d61, in a clean copy, 0 failures and 14
  warnings, with and without `--commit HEAD`. Read by the orchestrator, not by
  the session writing this: that copy, and GitHub's tests, passed on 13b475f8
  (runs 52155164486 and 52155170178) and on 12f52d61.
- 2026-12-28 — The owner's word on it, by card on 27 Dec 2026: "Yes, I'll merge
  it (Recommended)", told that it replaces his choice of 8 Dec.
