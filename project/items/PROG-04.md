# PROG-04 — The progress page's test knows a leak whatever the model

## Intent

The client's progress page hides the lines every item repeats about how it is
checked, and a test reads the real record to be sure that none leaks onto the
page. That test, in `scripts/publish-progress.test.mjs`, used to know a leaked
check line by the old second model's name, `gpt-6-astra`. Since 2026-12-28 most
open items' check lines name `gpt-6.3-astra`, and STACK-10's names no model, so
it would have missed such a leak. It now knows one by what the line says was
done (af3d515). The page was right all along; the guard on it was not. The
page's look and rules did not change; since 4.0.0-preview.76 clients see this
item on it, with its first two criteria, as they see every v4 item.

## Acceptance criteria

- [x] The test knows a leaked check line by a mark that no model's name decides.
- [x] A planted leak, a check line naming the present model that reaches the
  page, passes unnoticed before the mend and fails the test after it. The true
  output passes both times, and the checks on near misses are kept.
- [x] It changes only `scripts/publish-progress.test.mjs` and the record.
- [x] Its pull request has a `## What to try` section for the owner, and its
  merge, which may publish, leaves the published page working (PLAN-7's line,
  wish PLAN-7.2).
- [x] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-28

Next step: None.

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
- 2026-12-28 — The last two criteria ticked, by PLAN-10's eleventh record slice
  (PROG-04.1). The page and GitHub's run numbers are as the orchestrator gave
  them.
  - What to try, and the page: pull request 322 had the section, with two
    faults. It said "Phase 8" where the page says "4. Features", and it held a
    paragraph on the checker's warnings that is no instruction (PUB-01.9). The
    page, looked at in a headless Chromium at 08:19 on 28 Dec, after
    4.0.0-preview.76 was published from af3d5151 at 06:43:44Z: it answered 200,
    with no console error and no failed request. This item stood under "4.
    Features", Done, 28 Dec, with two criteria shown, each "Met". No line on
    the page began "The item's gate is green in CI".
  - CI: `test-and-build` passed on the pull request's head, dfcba169 (run
    52231843009), and on `main` at af3d5151 (run 52236765462). The two have the
    same tree, 52bc3643.
  - Codex: gpt-6.3-astra at max, read-only, approved in round 1 of 7, with
    sixteen named limits (the decision "Codex's sixteen points on PROG-04").
  - The checker: 0 failures from both commands at the close, as its landing
    message records. `node tools/check.mjs --commit af3d5151`, run again for
    this note, gives 0 failures and 13 warnings; it checks that commit's
    message and trace against the record as it stands in this checkout.
- 2026-12-28 — Three things put right in the notes of this date, by PLAN-10's
  twelfth record slice (Codex, named limits at the landing of its eleventh).
  - What a reader sees: a sighted reader sees a tick beside each of the two
    criteria shown. "Met" is text for assistive technology, hidden from sight
    (`progress/progress.js`, about lines 113 to 114); no real screen reader was
    tried.
  - What the page can show: it counts every criterion of a Done item as met
    (`scripts/publish-progress.mjs`, about line 220), and the two criteria
    ticked last, the pull request's and the gate's, are not among the two shown.
    So neither the row nor its ticks could show that change; its evidence is the
    record and the checks named in the note on them.
  - The note on the build stands again as first written. The eleventh slice had
    taken out its account of the two criteria then waiting.
