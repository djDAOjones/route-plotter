# PROG-04 — The progress page's test knows a leak whatever the model

## Intent

The client's progress page hides the lines every item repeats about how it is
checked, and a test reads the real record to be sure that none leaks onto the
page. That test, in `scripts/publish-progress.test.mjs`, about line 395, knows a
leaked check line by the old second model's name, `gpt-6-astra`. Since
2026-12-28 most open items' check lines name `gpt-6.3-astra`, and STACK-10's
names no model, so the test would miss such a leak. The page is right today; the
guard on it is not. The page's look and rules do not change; at the next
publication clients see this item on it, with its first two criteria, as they
see every v4 item.

## Acceptance criteria

- [x] The test knows a leaked check line by a mark that no model's name decides.
- [x] A planted leak, a check line naming the present model that reaches the
  page, passes unnoticed before the mend and fails the test after it. The true
  output passes both times, and the checks on near misses are kept.
- [x] It changes only `scripts/publish-progress.test.mjs` and the record.
- [ ] Its pull request has a `## What to try` section for the owner, and its
  merge, which may publish, leaves the published page working (PLAN-7's line,
  wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-28

Next step: once its pull request has merged, tick the last two criteria with
their evidence (PROG-04.1).

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10, "The progress page's leak test
  joins Phase 8 as PROG-04"; PROG-04, "A leaked check line is known by what it
  says was done"
- `project/model-policy.md`: the second model's present name
- `progress/process-lines.json`: the patterns that hide the repeated lines
- [PROG-02](./PROG-02.md) and [PROG-03](./PROG-03.md): the page and its counts

## Notes

- 2026-12-28 — Opened by PLAN-10 from wish MODEL-01.1. No instruction of the
  owner's for this item is recorded beyond his word of 24 Dec on the phase.
- 2026-12-28 — Built and closed in one session. The evidence for the three
  ticked criteria is in the decisions, PROG-04 of this date: the marks, the
  plant before and after, and the paths. The other two wait for the gate, CI,
  Codex's review and the merge. The Intent said "Clients see nothing new", which
  the next publication would make untrue; it is put right (Codex, a named limit
  at the landing of PLAN-10's tenth record slice). No instruction of the owner's
  for this item is recorded.
