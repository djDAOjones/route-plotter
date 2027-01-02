# CORE-11 — Help, diagnostics and the privacy notice

## Intent

The brief's decided foundations keep "previewable redacted diagnostics" for best-effort support. This item ports v3's allowlisted diagnostics and its privacy wording into v4, and writes v4's help in the glossary's words.

## Acceptance criteria

- [x] Diagnostics are allowlisted and redacted, previewable before sharing, and
  carry no project content.

  Evidence: `src/adapters/diagnostics/report.ts` reads only the fields it lists,
  and none is a project's. The journey `report-a-bug` holds the whole text
  shown, the clipboard and the file to the report expected, with a labelled
  project open; on the page loaded again it holds the text shown alone, with the
  version known. Nothing is copied, downloaded or sent before a press. Limits:
  the browser may keep the first visit's project at the second, so no report
  with no project at all is proved; and the browser's own two free texts are
  redacted by a net that lets some forms through (`report.ts`, 7 to 14), so the
  author is shown the text first.
- [x] The privacy notice says what v3's did in words true of v4, each sentence
  proved (v3's says a project holds its pictures' file names; v4's says "Route
  Plotter does not add your pictures’ file names."); help uses the glossary's
  words only (M6).

  Evidence: the Note of 2026-12-28 on the criteria's evidence. Reworded on the
  owner's card of 2026-12-29, "Reword the criterion (Recommended)"; the app is
  unchanged. Limits: a picture's ID in an opened project that is shaped like a
  file name is saved again, and a name inside a picture's own bytes is kept.
- [ ] It changes only these paths: src/editor/help/**,
  src/adapters/diagnostics/**; and `src/editor/shell/Help.tsx`, for the wiring,
  because Help is mounted there, and for the wording of its switch;
  `src/editor/shell/Help.test.ts`; `src/editor/App.tsx` for the wiring;
  `vite.config.mjs`, for the line that lets the diagnostics' tests run and for
  the build's mark (CORE-11.A1); `src/editor/kit/Dialog.tsx`, for one fix in
  stage 3 and two in stage 3b, each of one fault alone (CORE-11.69 and
  CORE-11.100); a new file beside it, `dialogLook.css`, with its test, for the
  second of them and for the label of "Close" over a heading (CORE-11.106) and
  the last line of a heading under the content in a low window (CORE-11.108)
  alone; `src/editor/help/helpLook.css`, in stage 3b, for what goes from it to
  that file (CORE-11.106 and CORE-11.108);
  `src/editor/shell/ReplaceQuestion.tsx` and its test, in stage 3b, for its
  buttons past the edge (CORE-11.104) and a long file name past its edge
  (CORE-11.107) alone; `src/editor/kit/Dialog.test.ts`; and `UI-STANDARDS.md`,
  for its two changes on how the report is reached and heard. Each addition is
  the owner's, in the Notes of 2026-12-30 and 2027-01-02. Open: stages 3b and 4
  are to come.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).

  Met so far, by stage 3: the section, in its commit's message, and the report's
  journeys and coverage. Open: the pull request's own section, and the published
  page, which can be seen only after the merge.
- [x] Help shows the version of the page that is open (wish PUB-01.2), not of a
  newer one published since; and the privacy notice can be read without opening
  a project.
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the report and the version, with nothing on the page
- [x] Stage 2: About and the privacy notice, in Help
- [x] Stage 3: Report a bug: preview, copy, download
- [ ] Stage 3b: a press outside an open window leaves the keyboard inside it
- [ ] Stage 4: how to draw, in Help, after CORE-07's stage 5, which changes
  what it describes

Tick a stage in the commit that lands it on main.

## Now

Updated: 2027-01-02

Next step: stage 3b, straight after stage 3: mend `src/editor/kit/Dialog.tsx` so
that a press outside an open window leaves the keyboard inside it (CORE-11.69);
show the focus that the page's other two dialogs hide (CORE-11.100); keep the
buttons of "Replace your route?" inside it (CORE-11.104); keep the label of
"Close" off the headings of both questions (CORE-11.106); break a long file name
inside the first (CORE-11.107); let the whole heading of both be reached in a
low window (CORE-11.108); and bring the records of P09 and P10 in
`tests/a11y/project.mjs` into step; then stage 4. Of the keyboard journeys of
Save, CORE-11.43 to CORE-11.48, CORE-11.50 to CORE-11.52, CORE-11.55, CORE-11.64
and CORE-11.65 stay open. CORE-11.4, the four missing scans, is due before Phase
8 closes. CORE-11.42, saving while a window is open, and CORE-11.66, once both
its cases are proved by planting, wait for the owner's choice. CORE-11.100, a
Tab stop that shows no focus in the page's other two dialogs in a tall, narrow
window with large text (2.4.7, AA), is the owner's exception of 2 January 2027,
until stage 3b mends it; "Replace" past the edge of the first at 320 px wide
(1.4.10, AA; CORE-11.104) is his exception of 2 January 2027. The label of
"Close" over a heading in "Replace your route?" and "Discard this saved
session?" (1.4.13, AA; CORE-11.106) is his exception of 2 January 2027 too. A
long file name past its edge in "Replace your route?" (1.4.10, AA; CORE-11.107)
is his exception of 2 January 2027 too. The last line of a heading under the
content in a low window in "Replace your route?" and "Discard this saved
session?" (1.4.4, AA, open to doubt; CORE-11.108) is his exception of 2 January
2027 too. CORE-11.A19, an exception to 2.5.5 (AAA) for "Close", awaits the
owner's review. The next free one is CORE-11.A20.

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
- 2026-12-28 — Evidence, moved here from the criteria so that each reads as a
  plain sentence. Criterion 2, stage 2: `src/editor/help/About.test.ts`, the
  journey `help-about-and-privacy`, and the words read by hand against the
  glossary; stages 3 and 4 hold their own words to it. Criterion 5, stage 2:
  `version.test.ts`, `About.test.ts` and the same journey, which answers with
  this build's record and another's and opens Help with no project; the
  published page's own number is checked after the merge. The late answer from
  another build is now checked by `help-late-version`.
- 2026-12-28 — The stage was closed at 300c3f17; 8e6a22e4 merged `main` into it
  and is the head pushed as pull request 323. The landing's review asked for one
  mend: a late answer about the version is announced (8a9d36c1, 75b7ec11).
  3c44b471 added the owner's sentence to the notice. He allowed seven more reads
  by Codex, in his words "take another 7"; the first, its eighth, read 3c44b471,
  that sentence in it, and found nothing that would stop a landing. After it,
  50458a5c made two of the notice's phrases exact, afe8e782 made the journey
  hold the announcement's whole history, 1ade2a1f merged `main` and 59a088e1
  brought the record up to date. The ninth read, at 59a088e1, found nothing that
  would stop a landing; the corrections it listed are made in the record, and
  its further limits are CORE-11.24 and CORE-11.38 to CORE-11.41. Still to come:
  the gate on the close's tree, CI, the landing's own review and the published
  page. The stage's decision gives each commit's evidence and what it does not
  show.
- 2026-12-28 — The owner's answers, by card: to CORE-11.A10, "Accept, and add
  the case (Recommended)"; to CORE-11.A11 and A12, "Accept both (Recommended)".
  This replaces the note above that none is recorded. To CORE-11.A14, later the
  same day: "Accept both (Recommended)". To CORE-11.A15, A16 and A17, by 13:39:
  "Accept all three (Recommended)"; to CORE-11.A13: "Accept (Recommended)"; and
  to A15's ending, "to check the version", by 13:53: "Accept it (Recommended)".
  No assumption of this item awaits him. The next free one is CORE-11.A18, not
  the A3 that stage 1's note of 24 Dec gives.
- 2026-12-28 — The landing's third review stopped 4f0f1eb1 on one point: Help
  said to save and then reload, while the Save shortcut does nothing with Help
  open, so work could be lost. Mended in 345ca474, eb63e31b and ba1c10a5: Help's
  words now have it closed first (CORE-11.A15 to A17). The tenth read found that
  the mend clears the blocker. The eleventh, at ba1c10a5, found nothing that
  would stop a landing; aa76b921 mends five of its points, and the rest are in
  CORE-11.5, CORE-11.43, CORE-11.44 and CORE-11.46 to CORE-11.51. The twelfth's
  are in CORE-11.47 and CORE-11.52 to CORE-11.55. The landing review's own named
  limits that had no wish are in CORE-11.19, CORE-11.24, CORE-11.39 and
  CORE-11.56 to CORE-11.63. Still to come: the gate, a new close, CI, the
  landing's review again and the published page.
- 2026-12-28 — The two landing reviews' named limits, one by one. R1 is the
  review of round 1 (28 limits), R2 of round 2 (26), each numbered in its own
  order. TRACKED: a wish line that stood already. MENDED: gone since 8e6a22e.
  STATED: a limit of the evidence or the record, said in the stage's decision.
  NEW: a wish line added with this note. "This commit" is the one that adds it.
  R1: 11 tracked, 5 mended, 4 stated, 8 new. R2: 10, 3, 4 and 9.
  - R1.1 NEW CORE-11.27: a late failure moves the text under the reader.
  - R1.2 NEW CORE-11.28: no cause or next step when the build is unknown.
  - R1.3 TRACKED CORE-11.1: the linked notices list is out of date.
  - R1.4 NEW CORE-11.29: a bend's lost label is not in the sharing sentence.
  - R1.5 MENDED 3c44b471: pictures left by a first save cut short;
    `About.test.ts`, the simulated closing. Clearing them is CORE-11.24.
  - R1.6 TRACKED CORE-11.8: versions of over 64 characters.
  - R1.7 NEW CORE-11.30: a loader that throws at once.
  - R1.8 NEW CORE-11.26: the time-out itself is not exercised.
  - R1.9 TRACKED CORE-11.12: the version answer held over both visits.
  - R1.10 TRACKED CORE-11.13: the saved picture's bytes.
  - R1.11 TRACKED CORE-11.14: file names and details stored in pictures.
  - R1.12 TRACKED CORE-11.15: the links' drawn order.
  - R1.13 TRACKED CORE-11.16: pointer-down and abandoned presses.
  - R1.14 NEW CORE-11.31: an extra tab from the last link.
  - R1.15 TRACKED CORE-11.17: the depth of the fade.
  - R1.16 TRACKED CORE-11.18: the journey's time at 25 frames a second.
  - R1.17 TRACKED CORE-11.19: contrast, focus and speech not checked.
  - R1.18 STATED: "The journey hears the editor page's own HTTP(S) requests
    alone".
  - R1.19 STATED: "Nor are drawing, choosing a picture or the browser's own
    Save window".
  - R1.20 NEW CORE-11.32: line 39 of `coverage.json`; this commit mends 47
    and 51. Since mended, and CORE-11.32 retired, after the ninth read.
  - R1.21 MENDED by this commit: what v3 said and kept, in the decision's
    Rationale and CORE-11.A3.
  - R1.22 MENDED by this commit: "though other journeys do open one project
    after another".
  - R1.23 MENDED by this commit: 2.4.12 stands under AAA in Standards.
  - R1.24 STATED: the close-out check of the console and the version shown,
    "both are NOT verified".
  - R1.25 MENDED by this commit: the evidence is out of the criteria, in the
    Note above that says so.
  - R1.26 TRACKED CORE-11.2, which itself says the file is outside FEAT-04's
    paths; the two lines' place was mended by the merge, 1ade2a1f.
  - R1.27 NEW CORE-11.33: PLAN-10.4 still names CORE-11.7.
  - R1.28 STATED: the exception for this item's wish lines; the archive
    index's line is PLAN-10.4's.
  - R2.1 NEW CORE-11.27: as R1.1.
  - R2.2 NEW CORE-11.29: as R1.4.
  - R2.3 NEW CORE-11.29: a hidden picture's dimensions, the same sentence.
  - R2.4 TRACKED CORE-11.1: as R1.3.
  - R2.5 NEW CORE-11.34: the script fetched at the first video export.
  - R2.6 TRACKED CORE-11.8: as R1.6.
  - R2.7 TRACKED CORE-11.14: as R1.11.
  - R2.8 NEW CORE-11.35: retired words in all the messages and headings.
  - R2.9 STATED: as R1.18.
  - R2.10 STATED: as R1.19.
  - R2.11 TRACKED CORE-11.12: as R1.9.
  - R2.12 TRACKED CORE-11.13: as R1.10.
  - R2.13 NEW CORE-11.36: an exported page's timings and hidden settings.
  - R2.14 TRACKED CORE-11.15: as R1.12.
  - R2.15 NEW CORE-11.31: as R1.14.
  - R2.16 TRACKED CORE-11.16: as R1.13.
  - R2.17 TRACKED CORE-11.17: as R1.15.
  - R2.18 TRACKED CORE-11.18: as R1.16.
  - R2.19 TRACKED CORE-11.19: as R1.17.
  - R2.20 NEW CORE-11.37: the expected commit and Git's environment.
  - R2.21 NEW CORE-11.32: as R1.20; this commit also mends line 11.
  - R2.22 MENDED by this commit: as R1.21.
  - R2.23 MENDED by this commit: as R1.22.
  - R2.24 MENDED by this commit: as R1.23.
  - R2.25 STATED: "Departures from the writers' briefs", and the incident of
    27 Dec after it.
  - R2.26 STATED: as R1.28.
- 2026-12-29 — The owner's answer on the three pieces of stage 2 written without
  all the routed reading (the stage's decision names them): by card on 29 Dec
  2026 he chose "Accept all three (Recommended)", which the card put in these
  words: "The orchestrator's recommendation and Codex's. A note goes in the
  record, the full tests run again (22 minutes) and the stage lands: about an
  hour. Cost: an exception to your read-first rule, resting on Codex's reading
  after the fact. What reading cannot show (real screen-reader speech, a real
  tab closing) is still untried." It is his exception, for these three pieces
  alone, to the rule that a chat edits nothing before it has read what its task
  is routed to and to the rule that the UI standards are read before
  accessibility work; both rules stand. Not chosen: "Have them written again".
- 2026-12-30 — Stage 3 built and closed in the record (its decision). The
  owner's instructions in force, verbatim: PLAN-10's of 2026-12-24, "I open
  Phase 8, features as modules, today."; and his answers by card. On 24 Dec, by
  21:52: to CORE-11.A6, "Help only (Recommended)"; to A7 and A8, "Accept them
  all (Recommended)"; to A1, the build's mark, "Accept (Recommended)"; on
  `src/editor/kit/Dialog.tsx`, "Yes, that fix only (Recommended)". On 25 Dec, by
  19:18: to A9, "Accept them all (Recommended)", the card saying "The missing
  accessibility scan is owed before this phase closes." On 28 Dec: on the two
  changes to `UI-STANDARDS.md` and `src/editor/kit/Dialog.test.ts` in criterion
  3, by 12:30, "Accept all seven (Recommended)"; on Help's switch and
  `src/editor/shell/Help.test.ts`, by 14:10, "Add both to the list
  (Recommended)". On 29 Dec: on criterion 2, "Reword the criterion
  (Recommended)". On 30 Dec, by 12:16, on the keyboard behind an open window:
  "Fix it straight after (Recommended)", which the card put so: "Report a bug
  lands first, then this gets its own small fix, with tests and Codex's checks.
  Cost: one more landing, about an hour, and the fault stays live until then."
  That card named a right-click alone; the fault covers a middle click, and a
  left press let go beyond the browser window's edge, too.
- 2027-01-01 — At 18:27 the owner wrote "Fix the four". The rest is the
  orchestrator's own, as it had put it to him after Codex's seventh reading, the
  last of the seven he allows an issue: mend the four older orders of steps that
  the page tests had lost, then one more reading, the eighth, of those four
  alone; another old order found missing goes to the wish list and stops
  nothing; a fault of the app still would.
- 2027-01-01 — By 20:08, on CORE-11.A18 (one test with 180 seconds, where his
  card of 17 December kept 60), the owner wrote "go. change justifired".
- 2027-01-02 — The stage was first closed at 04a15c3d. The landing's review,
  round 1 of 7, asked for one mend: the label of "Close" covered a word of the
  heading with a large browser font in a narrow window (1.4.13, AA). Asked on 1
  January, after 22:30, for one more reading of that repair, the owner wrote
  "can do up to another 4 readings". All four were used, the ninth to the
  twelfth. The eleventh found two faults more, met when the text or the window
  changes while Help or the report is open (1.4.4 and 2.4.7, AA). The mends are
  3189581c, 8a7e00f1, f215459f, 68a2b230, bc68504a, f5884090 and 8096bcc6; the
  stage's decision tells how. What stays is in CORE-11.97 to CORE-11.108. Half
  of CORE-11.78 is paid. The ticks above stand.
- 2027-01-02 — The owner's exceptions, and criterion 3. The page's other two
  dialogs show no focus on their own content in a tall, narrow window with large
  text (2.4.7, AA; CORE-11.100). Asked on 2 January 2027 whether that may stand
  until stage 3b, the owner wrote "Yes to both". At 320 px wide "Replace" runs
  past the edge of the first of them (1.4.10, AA; CORE-11.104). Asked on 2
  January 2027 whether that too may stand until then, he wrote "Yes to both".
  Asked on 2 January 2027 whether criterion 3 may let stage 3b mend both, he
  wrote "Yes to both". So that stage may change `src/editor/kit/Dialog.tsx` for
  the first as well, add `dialogLook.css` beside it, and change
  `src/editor/shell/ReplaceQuestion.tsx` for the second, each with its test.
- 2027-01-02 — The stage was closed a second time at 39cfc827, and the landing's
  review, round 2 of 7, asked for one mend: in "Replace your route?" and
  "Discard this saved session?" the label of "Close" covers the heading (1.4.13,
  AA). A sweep of both windows found two more, one of them open to doubt: in
  "Replace your route?" a long file name with no space or hyphen runs past the
  edge, and the question scrolls sideways (1.4.10, AA); in "Replace your route?"
  and "Discard this saved session?" the last line of the heading lies under the
  content and cannot be reached (1.4.4, AA, open to doubt). Each is so on `main`
  too. Asked on 2 January 2027 whether they may stand until stage 3b
  (CORE-11.106, CORE-11.107, CORE-11.108), the owner chose "Yes, all three
  (Recommended)". Asked on 2 January 2027 whether criterion 3 may let that stage
  mend them too, he chose "Yes, all three (Recommended)". These three are a
  second answer: his first, of 2 January 2027, named only CORE-11.100 and
  CORE-11.104, and he was asked again once the landing's review had stopped the
  close at 39cfc827. One more is no exception: with a long file name the focus
  on "Replace" can be lost in the fade at the foot of the content (2.4.7).
  `main` does not lose it, nor is it in this stage: the wrap of that button,
  which stage 3b brings, causes it, so stage 3b mends it before it lands.
  Nothing else of the stage has changed. CORE-05.13 stays open: no journey
  measures the two windows yet, and stage 3b is to write it.
