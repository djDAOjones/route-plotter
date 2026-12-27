# MODEL-01 — The rules file names the second model as the model policy does

## Intent

The rules file says "Second model: codex gpt-6-astra max", and the landing tool
runs its check on the model named there. `project/model-policy.md` names
`gpt-6.3-astra`. This item brings the one line into step with the policy, so
that every later check runs on the model the policy asks for. Authors see
nothing.

## Acceptance criteria

- [ ] One line of `project/rules.md` changes and nothing else in that file:
  "Second model: codex gpt-6-astra max" names `gpt-6.3-astra` in place of
  `gpt-6-astra`.
- [ ] The writer commits it with its record and does not push.
- [ ] The orchestrator runs `node tools/land.mjs check MODEL-01` and then
  `node tools/land.mjs land MODEL-01`, which pushes the branch, opens the pull
  request, has Codex read the close and stops for the owner. The rules file is
  his, so the tool does not land it.
- [ ] The owner alone merges the pull request.
- [ ] `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-27

Next step: change the one line on a branch from main, close the item in the
record and commit without pushing. Until the owner merges it, every check runs
`gpt-6-astra` at max, as the rules file says.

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
