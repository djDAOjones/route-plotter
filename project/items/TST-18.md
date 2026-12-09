# TST-18 — The drawing property's limits test gets a longer timeout

## Intent

`src/editor/canvas/drawing.property.test.ts`'s test "a route at the
model's own limits takes a command, which the store accepts, Save keeps
and Open gives back" takes about 2.6 s alone and fails Vitest's default
5,000 ms when several lanes load the machine at once (the refactor
review of 2026-12-08 saw 1 to 4 such timeouts in four of five
worktrees, the test passing alone 5 of 5). A red run then means a busy
machine, not a fault. The owner chose a longer timeout for that one
test, as an item of its own.

## Acceptance criteria

- [ ] That one test is given a longer timeout, in the form its sibling
  `src/adapters/io/project.property.test.ts` uses (`}, 60_000);`).
- [ ] No case, run count, seed or assertion of the file changes; no
  other test and no product code changes.
- [ ] The file passes alone, and `node scripts/gate.mjs` is green on
  the head.

## Now

Updated: 2026-12-09

Next step: give the test its timeout and close.

Open question: None.

## Context and sources

- `src/editor/canvas/drawing.property.test.ts`: the test
- `src/adapters/io/project.property.test.ts`: the house form of a
  per-test timeout

## Notes

- 2026-12-09: the owner's answer, word for word, by the outside chat's
  card (about 00:40 UTC): "Longer timeout, own item (Recommended)".
  Fewer generated cases was ruled out as weakening (rules.md).
