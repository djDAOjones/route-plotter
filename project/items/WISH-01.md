# WISH-01 — The wish list's triage

## Intent

The wish list holds 371 open lines and 18,922 words on 2026-12-31. It is the
inbox for ideas not yet judged, and it has become a second backlog that no
session reads whole. This item judges the 257 lines whose origin is finished,
so that what is left is short enough to read, and leaves the 114 lines of items
still open to those items' own closes.

## Acceptance criteria

- Every wish line whose origin item has shipped (245 on 2026-12-31) and every
  line from a plan or the intake (12) carries one disposition: promoted,
  retired or kept. The commit body or the decisions entry traces each as
  "ORIGIN.N — disposition — reason", as the wish list's own heading asks.
- A line is retired as satisfied only where the commit or the test that
  satisfies it is named, and as a duplicate only where the line or item that
  holds it is named. Codex (gpt-6.3-astra, max) has read every such claim
  against its evidence, read-only.
- No line is promoted, and none is retired as no longer wanted, without the
  owner's word: these are put to him as one card for each origin, the largest
  first (CORE-12, CORE-07, CORE-08).
- The lines whose origin item is still open (114 on 2026-12-31) are left as
  they are.
- It changes only `project/wish-list.md`, `project/backlog.md`,
  `project/decisions.md`, `project/trajectory.md` and the item files it
  promotes into.
- `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-31

Next step: list the 257 lines by origin, largest first, and judge CORE-12's 42.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-11
- [The wish list](../wish-list.md): its heading, on triage and its trace
- [The rules](../rules.md): the record is pruned only on the owner's word

## Notes

- 2026-12-31 — Filed by PLAN-11. By origin on this day: 245 lines from shipped
  items (CORE-12 42, CORE-07 40, CORE-08 36, CORE-05 15, REFACTOR-02 12, the
  rest under ten each), 12 from plans and the intake, 114 from items still open
  (CORE-11 59, FEAT-10 12, CORE-10 10). The owner's answer of that day, which
  binds the second criterion: a line is retired as satisfied only where the
  commit or test that satisfies it is named and Codex agrees.
