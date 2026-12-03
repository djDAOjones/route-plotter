# PROG-02 — The progress page shows item codes, ticked criteria, a bar and a drop-down

## Intent

The owner asked, on 2026-12-03, for more on the client progress page: a column for the item code, a progress bar for items in progress, and a drop-down on each item showing a smaller unit than the item. The acceptance criteria are that unit. He chose "Tick the criteria" and "Hide process lines", then "Build as read (Recommended)" for the reading put to him (D314).

## Acceptance criteria

- [x] The "Every v4 item" table has a Code column showing each item's ID.
- [x] In the 26 open item files with a file (CORE-15 and GATE-06 left to their own chats), each acceptance criterion's bullet is a tick box, `- [ ] `, none ticked; no other byte changes; PM-Skills' schema and tools are unchanged.
- [x] scripts/publish-progress.mjs counts ticked against all criteria for each v4 item, process lines included; a plain bullet reads as unticked; a Done item counts all met.
- [x] An item in progress or needing sign-off shows a bar with its words ("4 of 9 met"); the words are the bar's text alternative.
- [x] Each row with criteria has a button that opens a row listing its criteria as written, each with its tick; the process lines are hidden and summed in one last line ("and 3 build checks, 1 met"), matched by the patterns in progress/process-lines.json.
- [x] scripts/publish-progress.test.mjs covers the column, the count (ticked, unticked, plain, Done), the process lines hidden and summed, a row with no criteria, and each pattern against a real criterion and a near miss; a planted fault for each fails it.
- [ ] The gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Context and sources

- project/decisions.md, 2026-12-03 — PROG-02 (D314)
- scripts/publish-progress.mjs, progress/progress.js, progress/process-lines.json
- the owner's words: the lane's JOE-MESSAGE-2026-12-03-progress-page-criteria.md and JOE-ANSWERS-2026-12-03-1600-prog-02.md

## Notes

- 2026-12-03: the page changes at the owner's next publish; until then it is as published.
