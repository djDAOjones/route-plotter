# CORE-11 — Help, diagnostics and the privacy notice

## Intent

The brief's decided foundations keep "previewable redacted diagnostics" for best-effort support. This item ports v3's allowlisted diagnostics and its privacy wording into v4, and writes v4's help in the glossary's words.

## Acceptance criteria

- [ ] Diagnostics are allowlisted and redacted, previewable before sharing, and carry no project content.
- [x] The privacy notice says what v3's did in words true of v4, each sentence
  proved (v3's says a project holds its pictures' file names; v4's holds none);
  help uses the glossary's words only (M6).
  Evidence, stage 2: `src/editor/help/About.test.ts`, the journey
  `help-about-and-privacy`, and the words read by hand against the glossary;
  stages 3 and 4 hold their own words to it.
- [ ] It changes only these paths: src/editor/help/**,
  src/adapters/diagnostics/**; and `src/editor/shell/Help.tsx` and
  `src/editor/App.tsx` for the wiring, because Help is mounted there; and
  `vite.config.mjs`, for the line that lets the diagnostics' tests run.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [x] Help shows the version of the page that is open (wish PUB-01.2), not of a
  newer one published since; and the privacy notice can be read without opening
  a project.
  Evidence, stage 2: `version.test.ts`, `About.test.ts` and the same journey,
  which answers with this build's record and another's and opens Help with no
  project; the published page's own number is checked after the merge.
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the report and the version, with nothing on the page
- [x] Stage 2: About and the privacy notice, in Help
- [ ] Stage 3: Report a bug: preview, copy, download
- [ ] Stage 4: how to draw, in Help, after CORE-07's stage 5, which changes
  what it describes

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-28

Next step: stage 3, Report a bug: preview, copy, download, from the branch
core-11/drafts, with CORE-11.5's correction to criterion 3 and the points on the
shared journey, CORE-11.12 to CORE-11.19. Its assumptions are A6 to A9; the next
free one is A13.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §15, §19
- [The brief](../brief.md): Decided foundations

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: none is recorded beyond the brief's decided foundation quoted in the Intent. Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A33 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-12-24 — PLAN-10 opens Phase 8. The owner's instruction in force, word
  for word: "I open Phase 8, features as modules, today." CORE-11 joins it
  where the architecture plan's §19 places it.
- 2026-12-24 — Stage 1 built (its decision): the report and the version's rule,
  nothing on the page. The owner's instruction in force is PLAN-10's, quoted
  above; none is added for this stage. The next free assumption is CORE-11.A3.
- 2026-12-24 — Before stage 1 landed, an Opus review of its first commit,
  3943a30, gave nine findings, none a blocker, and a second look at 81e93b9
  gave five more, of words and line lengths; each was checked at source and
  mended, and its decision says what changed.
- 2026-12-25 — Codex read stage 1 at a6673c6: nothing that would stop a landing,
  three findings to mend and one small. The three are mended; the small one, long
  lines, is the exception the close names. No new instruction of the owner's.
- 2026-12-28 — Stage 2 built and closed in the record (its decision). Codex read
  it seven times, the last at cf5fd861: nothing that would stop a landing. The
  owner's instructions in force, word for word: PLAN-10's, "I open Phase 8,
  features as modules, today." (24 Dec 2026); and to CORE-11.A3, A4 and A5,
  "Accept them all (Recommended)" (by card, 24 Dec 2026, by 21:52 GMT). None is
  recorded for A10 to A12.
