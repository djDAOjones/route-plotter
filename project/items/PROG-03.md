# PROG-03 — The progress page counts stages built

## Intent

The owner asked, on 2026-12-16, for the client progress page to "count the work
more usefully (acceptance is too high bar)": CORE-12 read "0 of 10 met" with
five of its seven stages on main, because a criterion is ticked only once all of
its work has landed, and most of CORE-12's criteria span several stages. An item
built in stages now lists them in its file, ticked as each lands, and the page
counts the stages built; its acceptance criteria are kept as they are, under
"Done when".

## Acceptance criteria

- [x] An item file may hold a `## Stages` section, one tick box a stage in plain
  English, closed by the line "Tick a stage in the commit that lands it on
  main."; a file without one reads as before; PM-Skills' schema and tools are
  unchanged.
- [x] scripts/publish-progress.mjs reads each v4 item's stages; a Done item
  counts every stage built; an item marked to do with a stage built is in
  progress.
- [x] An item in progress or needing sign-off that has stages shows its bar as
  "5 of 7 stages built"; one without stages shows its criteria met, as before.
- [x] The drop-down lists the stages, each with its tick, then the criteria
  under "Done when"; its button names both counts.
- [x] The page's note and "How these numbers are counted" say what a stage is,
  that stages differ in size, and that the bar is no measure of the time left.
- [x] CORE-12 lists its seven stages, 1 to 5 built, by its stage plan, and
  CORE-09 its three, all built, by its own; in each file only the Stages section
  is added.
- [x] scripts/publish-progress.test.mjs covers each of the above, and a planted
  fault for each fails it.
- [x] The gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only,
  and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-16

Next step: None; shipped as 8b0258c (#264). Each stage of CORE-12 and CORE-09
is ticked in its Stages section in the commit that lands it.

Open question: None.

## Context and sources

- project/decisions.md, 2026-12-16 — PROG-03
- scripts/publish-progress.mjs, progress/progress.js, progress/index.html
- project/items/PROG-02.md, the criteria the page counted alone until now

## Notes

- 2026-12-16 — Built by the chat "Core-12 landing timeline" on the owner's word,
  in its own worktree, while drive 11 and sub-chat 294 work on CORE-12:
  CORE-12.md gains its Stages section between its criteria and its Now, and
  nothing else, so stage 6's edits to its Now and Notes do not meet it. The page
  built from this branch reads CORE-12 "5 of 7 stages built" and CORE-09 "3 of 3
  stages built", the latter in progress until its close; checked in a browser at
  desktop width and at 375 px, where the table scrolls sideways as before.
  Twelve planted faults, one a behaviour, each turned the progress tests red
  (the lane's PROBE-PROG-03/plants.log).
- 2026-12-16 — Codex (gpt-6-astra, max effort, read-only) round 1: revise, four
  should-fix and one nit. Mended: the decision's Supersedes line names PROG-02's
  entry, the change scoped in its Rationale; the bar's fill is tested for staged
  and criteria-only items, part and whole; the record tests fix CORE-12's seven
  stages and CORE-09's three, with the stages on main at this writing, so a lost
  section or cleared tick fails them while later ticks pass; the page says all
  stages built does not always mean done. Not taken: its first finding, that the
  decision's quotation adds words the owner did not write; the review's prompt
  quoted only his first clause, and the entry quotes his whole message. Sixteen
  planted faults, Codex's three cases among them, each turned the tests red
  (PROBE-PROG-03/plants-2.log).
- 2026-12-16 — Codex round 2: revise, two should-fix and one nit, all taken.
  Round 1's fill tests had covered criteria-only bars at half alone, so round
  1's note above overstated them: an open item with no stages is now tested at
  one of three and at three of three. The publishing step's own reading is
  tested for CORE-12's and CORE-09's stage totals, their ticks and their words,
  so reading criteria as stages fails it. Added lines keep the house limits, 120
  characters for code and 80 for Markdown; CORE-12's stage titles were shortened
  to fit one line each, and the decision's heading shortened. Eighteen planted
  faults, round 2's two among them, each turned the tests red
  (PROBE-PROG-03/plants-3.log).
- 2026-12-16 — Merged as 8b0258c (#264) on the owner's word, "Yes, merge on
  green", after the pull request's Verify (1 h 8 min) and the push's Verify and
  Publish dry run passed on its head, 65624c8; squashed against that head, the
  branch deleted. Closed in the record by this commit.
