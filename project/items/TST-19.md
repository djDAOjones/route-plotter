# TST-19 — One journey file for each screen

## Intent

Every screen's browser journey lives in one file, `tests/a11y/project.mjs`:
20,374 lines on main on 2026-12-31, and 24,806 on CORE-11's stage 3 branch.
Every stage with a screen edits it, so lanes meet there, a builder can read it
only in pieces, and a check lost from it is hard to see. This item cuts it into
one file for each screen, with nothing a journey proves changed.

## Acceptance criteria

- Its design, settled before any code, names the files, what each holds and the
  largest size a file may reach.
- Every journey that ran before runs after, under the same name, its checks
  unchanged: proved by the list of journeys before and after, and by every
  planted fault still being caught.
- No test is deleted, skipped or weakened.
- `project/a11y/coverage.json` and the gate still find every journey, and the
  gate is green in CI.
- It starts only when no lane holds an unlanded change to the file.
- Codex (gpt-6.3-astra, max) has reviewed it read-only, and
  `node tools/check.mjs` gives 0 failures.

## Now

Updated: 2026-12-31

Next step: wait for CORE-11's stage 3 to land, then the design.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-11
- `tests/a11y/project.mjs`
- `project/a11y/coverage.json`
- [The rules](../rules.md): never delete, skip or weaken a test

## Notes

- 2026-12-31 — Filed by PLAN-11 from the review of that day: CORE-11's stage 3
  added 4,432 lines to the file, and each of Codex's six readings of that stage
  so far sent it back.
