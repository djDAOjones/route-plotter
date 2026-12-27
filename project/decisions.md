# Decisions

<!-- Newest first. Never edit an old entry; supersede it. Rule 1 reads
     exactly the latest ten entries' heading, Decision line and Deferred
     line, newest first. The Decision line states the what and its
     one-line why; Rationale holds evidence and detail, read on demand.
     The slice fails at close over 1,000 words. Entries the migration
     inventory lists are inherited and read as heading and Deferred
     line only; this ledger inherits none — the canon decision log is
     frozen under pm_skills/ and indexed by project/history.md. Grammar:
     ## YYYY-MM-DD — ID — title
     **Decision:** what was decided and its one-line why.
     **Rationale:** evidence and detail, in the terms another session
     would need.
     **Supersedes:** YYYY-MM-DD — ID — title, or "none".
     Optional **Deferred:** comma-separated target IDs, or "none".
     A PLAN-N entry also has **Items:** with its phase IDs. A later
     PLAN-N Items list replaces the whole list and supersedes the
     earlier; a closed phase is checked against the list no other
     supersedes. Optional **Retired:** names items retired unshipped,
     comma-separated, the reason in the entry: neither open nor
     shipped, never reopened.
     Budget 45 live entries: when the validator warns, tools/archive.mjs
     moves the oldest entries verbatim to project/decisions-YYYY-MM.md,
     beside this file, listed in project/archive-index.md — on the
     owner's word, as the rules file says. -->

## 2026-12-27 — MODEL-01 — The second model's line follows the model policy
**Decision:** The rules file's "Second model" line names `gpt-6.3-astra` at max,
because the model policy does; MODEL-01's own check before the merge runs on
that model too, because the landing tool reads the line from the branch it
lands, and every other check keeps `gpt-6-astra` until the owner merges; by the
orchestrator, the owner's merge being his review of the line.
**Rationale:** One line of `project/rules.md` changes, and nothing else there.
- The ruling changed. PLAN-10's entry of 25 Dec, named below, has every check
  run `gpt-6-astra` at max until the owner merges this change. This item's own
  check cannot: `begin` in `tools/land.mjs`, which `check` and `land` both run,
  reads `project/rules.md` in the checkout it runs from, and an answer from any
  model but the one named there is not counted. Only that point is superseded;
  the rest of that entry stands.
- Whose word. That change of ruling is the orchestrator's, grade A in its log
  (27 Dec 2026, 13:24), asked for by Codex. The owner accepted it by card the
  same day: "Accept both, and future ones (Recommended)". The card said that he
  still merges MODEL-01 himself.
- What the line held was the owner's choice: by card on 8 Dec 2026, "codex
  gpt-6-astra max" (REFRESH-512's entry of that date), before the policy came
  with pm-skills 5.1.8 on 24 Dec. PLAN-10's entry of 27 Dec, "The second model's
  name joins Phase 8 as MODEL-01", says he has said nothing of this line, and
  the item's first note the same; both missed it. This change replaces that one
  value of REFRESH-512's; nothing else in that entry changes.
- The item's first criterion is reworded, its meaning unchanged: it no longer
  spells out the old model's name. A test of the progress page,
  `scripts/publish-progress.test.mjs`, takes that name in an open item's shown
  criteria for a process line that leaked, so it had failed on main since
  fa8f6114. With the new words, the item still open, 30 of its 30 tests pass,
  where 29 did. The test is not touched; its mark is now the old name:
  MODEL-01.1.
- Left as they are: the profile's Handoff line (PLAN-10.5) and the policy's
  By-task row (REFRESH-517.3).
- The record checker's 13 warnings were on main before this change. Each has its
  line: the rules file's Always section and the app opinion's digest, CORE-07.3;
  `DEV-INFRASTRUCTURE.md`, GATE-01.2; the order of the trajectory's phases,
  TST-18.2; nine paths missing from item files, GATE-07.2.
Undo: close the pull request unmerged; after a merge, put the old name back by
another that he merges.
Standards: record-only; house conventions, 80 characters for Markdown.
**Supersedes:** 2026-12-25 — PLAN-10 — How the orchestrator works on that word
**Deferred:** none

## 2026-12-27 — PLAN-10 — A fifth record slice on a hand-written brief
**Decision:** The exception that lets a brief for PLAN-10 be written by hand
covers this fifth record slice, and this one alone, because `tools/brief.mjs`
still refuses PLAN-10, a closed item; by the orchestrator, owner review pending.
**Rationale:** `verbs/orchestrate.md`, rule 3, makes a brief from that tool's
output. The cause is that of the first four slices, of 25 and 26 Dec: rule 1's
reading is kept, and no item is invented to satisfy the tool. The owner accepted
the fourth's exception by card (the entry below on three rulings); this one he
has not been asked about.
- What the slice holds: this date's entries under PLAN-10, FEAT-08 and FEAT-03,
  the item files and lines they name, and lines owed. No code and no test.
- Grade A in the orchestrator's log (27 Dec 2026, 12:59), checked by Codex
  before the start (`CODEX-DECISION-decisions-b11-r1.md` in the lane folder,
  D5). Undo: do not land the slice.

The record checker's warnings, each with the line that already tracks it, as
contract rule 10 and TRIAL-01.7 ask. It gives 13 where version 4 has been built
and 14 where it has not:
- the rules file's Always section past its guideline, and the app opinion's
  digest past its budget: CORE-07.3;
- `DEV-INFRASTRUCTURE.md` past its budget: GATE-01.2;
- the order of the trajectory's phases, Phase 7 below older ones: TST-18.2;
- item files that name missing paths, nine: CORE-06 two, CORE-09 two, GATE-04
  one, STACK-01 one, STACK-09 three; and a tenth, STACK-09's
  `dist/player/player.js`, where nothing is built: GATE-07.2.
None is left without a line, and none is mended here.
TRIAL-01.7 — retired — paid: it asked the next close to link each warning.
CORE-07.52 — retired — paid: it asked the same of PLAN-10's.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-26 — PLAN-10 — A fourth record slice on a hand-written
brief
**Deferred:** none

## 2026-12-27 — PLAN-10 — A record writer worked past its context line
**Decision:** The writer of the fourth record slice went on past 300k tokens of
context at the orchestrator's request, a departure from the orchestrating verb;
since then a writer at its context line hands over and stops, because having no
way to start its successor does not suspend the rule; by the orchestrator.
**Rationale:** `verbs/orchestrate.md`, rule 1: at its end or its Session line a
sub-chat "writes a hand-over there and stops. The orchestrator starts any
continuation." The profile's Session line is 300k.
- What happened, by the orchestrator's log (26 Dec 2026, 06:20, grade A): at
  06:03 the writer was past 300k. The orchestrator could not start another chat
  in that turn, so it asked this one for one mend, a commit and a push. The
  commit was sound and stays; it landed as 2a94c816, Codex approving.
- The rule since: the continuation waits for a start the app allows, even where
  that means waiting for the owner.
- Codex asked for it to be logged as a departure
  (`CODEX-DECISION-decisions-b9-r1.md` in the lane folder, D3).
- The owner was told of it on 27 Dec, for his information. He gave no review.
Undo: nothing to undo; the rule is kept. The verb's file is not changed.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-27 — PLAN-10 — The second model's name joins Phase 8 as MODEL-01
**Decision:** The change of one line in the rules file, so that it names
`gpt-6.3-astra` as the model policy does, becomes the item MODEL-01, next in the
queue; it is prepared and checked as a pull request that the owner alone merges,
because the rules file is his; by the orchestrator, owner review pending.
**Rationale:** The rules file says "Second model: codex gpt-6-astra max", while
`project/model-policy.md` names `gpt-6.3-astra` at max in every row that has a
second model.
- PLAN-10.2 — promoted to MODEL-01 — the pull request it asks for needs an item
  to carry it.
- Where the record allows it: PLAN-10's entry of 25 Dec, "The owner gives the
  orchestrator every decision". It keeps the landing of a change to a floor
  file, the rules file among them, from the orchestrator, and adds: "It may
  prepare one for him to merge". "How the orchestrator works on that word", of
  the same date, already says this line is prepared so. Both are now in
  `project/decisions-2026-12.md`.
- Its sign-off, which `verbs/plan.md` asks for in step 5, is LAND-01's: his
  instruction of 24 Dec to plan and execute this phase, quoted in "Phase 8,
  features as modules, opens beside Phase 7", and his words of 25 Dec, "I need
  continuous development with you taking all decision but keeping a log of
  decisions for review, graded by importance." He has said nothing of this line
  itself; his merge is where he does.
- The overlap with REFRESH-517.3 is partial. REFRESH-517's entry of 24 Dec put
  two questions to him under that number: which Codex model is meant, and
  whether the rules file gets the policy's By-task row. MODEL-01 takes the
  first alone. The second stays open as REFRESH-517.3, narrowed to it.
- CORE-07.50 — retired — it said PLAN-10.2 repeats REFRESH-517.3; the point
  above says how far that is so.
- Not in the item: the profile's Handoff line, which names `gpt-6-astra` too
  (PLAN-10.5).
Undo: take the item out and file the wish again. Of the entry superseded only
the list of items changes, by MODEL-01 added; LAND-01 has shipped since.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-26 — PLAN-10 — The landing tool's mend joins Phase 8 as
LAND-01
**Items:** FEAT-08, LAND-01, MODEL-01, CORE-11, FEAT-04, FEAT-09, FEAT-10,
FEAT-03, FEAT-06, FEAT-02, STACK-10, FEAT-01, CORE-22, CORE-23, FEAT-05, FEAT-07
**Deferred:** MODEL-01

## 2026-12-27 — PLAN-10 — How pull requests 312 and 313 reached main
**Decision:** Both pull requests stand on main as merged, 312 outside the
landing tool and with no second model's check before it, 313 by the owner
himself after both; what Codex found in 312 afterwards goes forward as lines and
nothing is reverted, because each was merged on his word.
**Rationale:** Read in git and in the lane's files, times GMT, 27 Dec 2026.
312, the closes of CORE-19, CORE-20 and CORE-21 and CORE-08's struck stage:
- His other chat, "Progress page stuck items", merged it at 12:38 (d6c37ba6, a
  merge commit) on his typed instruction there, "Merge and publish". He did not
  merge it himself. The session writing this did not see it typed.
- It did not go through `tools/land.mjs`, which `verbs/close.md` asks for in
  step 7, and no second model had read it. Its four commits say so: "Checked:
  none — skipped". Main's Verify run passed (52109716439).
- 4.0.0-preview.74 was then published from it by hand, at 12:40 (bd40369d).
- Codex read the change after the merge, at 1225943c, as his words of 25 Dec ask
  of work done without it (`CODEX-closes-1225943c.md` in the lane folder). Its
  verdict: "nothing that would stop a landing", with four things to mend and two
  small. No code or test had changed. It did not check GitHub's runs or the app
  in a browser.
- What it found is one line each, mended in a later slice: CORE-21.1; CORE-19.10
  and CORE-19.11, on the four commits' `Verify:` lines; CORE-19.12, CORE-20.9
  and CORE-21.2, on acceptances left out; CORE-08.30; and, for three long
  lines, PLAN-10.4.
313, LAND-01, the landing tool's mend:
- Asked by card "Will you merge pull request 313, the landing tool's fix?", he
  typed under Other: "I will but step me through" (not chosen: "Close it
  unmerged"; "Leave it open for now"). The session writing this did not see the
  card.
- He merged it himself at 12:42 (43148686, a merge commit, so its three commits
  stand on main). The landing tool had opened it and had Codex read the whole
  close, which approved. Main's Verify run passed (52110169542).
- Not verified: the mend against GitHub's real refusal. It has run only on a
  stand-in for `gh`, and no landing has met the refusal since. LAND-01.2 covers
  another case, so this has its own line, LAND-01.3.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-27 — PLAN-10 — The owner accepts three rulings on how work is run
**Decision:** The landing tool's mend as LAND-01, FEAT-03's record joined by
hand once, and the fourth record slice on a hand-written brief are accepted,
because the owner answered so by card.
**Rationale:** His card of 27 Dec 2026, by 00:28 (GMT), the label chosen, word
for word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 13; the session
writing this did not see the cards): to how the work is run, "Accept all three
(Recommended)" (not chosen: "Skip the tool's mend for now"; "Change something
else"). It takes the place of "owner review pending" in the three entries, all
of 26 Dec, whose other words stand:
- PLAN-10, "The landing tool's mend joins Phase 8 as LAND-01". The card gave it
  as next, and as a pull request only he can merge.
- FEAT-03, "Its record joined by hand, for a second cause". The card gave it as
  done once and checked by script.
- PLAN-10, "A fourth record slice on a hand-written brief".
These are his own reviews. They have no Reviewed line because that field takes
an assumption's id, and these rulings have none. LAND-01's entry of this date
says that a record slice after it puts the answer in the record: this is it.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-27 — PLAN-10 — Full tests may run on battery, on three conditions
**Decision:** On battery a full run of the tests starts only at 40% charge or
more and with the lid open, and is thrown away and run again from scratch if the
Mac slept during it or its power record cannot be read, because a run slept
through proves nothing; the orchestrator's rule, which the owner has kept.
**Rationale:** The repository held no entry on this. The rule before, in the
orchestrator's notes alone, was no gate on battery.
- The rule is the orchestrator's, from its log (26 Dec 2026, 03:55, grade A),
  checked by Codex, which asked that an unreadable record count as a sleep and
  that the second run start from scratch. The orchestrator's runner checks it.
- By the same log nothing run that night was run again: the Mac slept once,
  from 01:39:58 to 01:43:19 on 26 Dec, between two runs and inside none, and
  every landing passed GitHub's tests on GitHub's machines too.
- His review, by card, by 00:28 (GMT) on 27 Dec 2026, word for word as it was
  written down (the same file and section as the entry above; the session
  writing this did not see the cards): "Keep it (Recommended)", the card giving
  the rule as 40% charge or more, lid open, a run thrown away if the Mac slept
  during it (not chosen: "Mains power only").
- What it risks: landings wait where the charge is under 40%. Undo: no gate on
  battery, and landings wait for mains.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-27 — FEAT-08 — Stage 2 waits for the fast ripple and the shared limit
**Decision:** FEAT-08's stage 2, opening and sharing projects with added
features, waits for both the fast ripple's fix and the shared limit on flashing
over areas, effects and reveals, because the owner answered so by card; the
second wait was until now the orchestrator's reading.
**Rationale:** His card of 27 Dec 2026, by 00:28 (GMT), the label chosen, word
for word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 13; the session
writing this did not see the cards): to what FEAT-08's stage 2 waits for, "Yes,
wait for both (Recommended)", the card saying "The shared limit still has to be
planned." (not chosen: "Only the ripple's fix").
- Of the entry superseded only this changes: that the stage waits for the shared
  limit as well, and does not start before both, is his answer and no longer
  waits for his review. The ripple fixed first, and his review of FEAT-10.A11,
  stand.
- Not settled here: which item or stage builds the shared limit.
- FEAT-08's Now carries the wait, since `tools/brief.mjs` prints that part into
  the stage's brief. The lines: FEAT-10.4 for the ripple; FEAT-02.2, FEAT-10.2
  and FEAT-03.6 for the limit.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-26 — FEAT-10 — The fast ripple is fixed first; FEAT-08
stage 2 waits
**Deferred:** FEAT-08, FEAT-10, FEAT-02, FEAT-03

## 2026-12-27 — FEAT-03 — The owner brings a reveal under the shared limit
**Decision:** A reveal comes under the same limit of three flashes a second as
areas and effects, built before any viewer can see one, because the owner
answered so by card.
**Rationale:** His card of 27 Dec 2026, by 00:28 (GMT), the label chosen, word
for word as it was written down (the same file and section as the entry above;
the session writing this did not see the cards): to FEAT-03.A11 and wish
FEAT-03.6, "Yes, the same limit (Recommended)", the card saying "Built before
any viewer can see a reveal. Cost: a little more to build, and a very quick
back-and-forth route may look slower or softer than you set it." (not chosen:
"Yes, but later"; "No limit on reveals").
- It is his own review of FEAT-03.A11, and takes the place of "owner review
  pending" in the entry "A reveal comes under the limit of three flashes", of 26
  Dec. Nothing else in that entry changes, its measurements included.
- Follow-up: FEAT-03.6, which now says so.
Standards: WCAG 2.2 (2.3.2, three flashes: not met, and not claimed);
record-only; house conventions, 80 characters.
**Reviewed:** FEAT-03.A11
**Supersedes:** none
**Deferred:** FEAT-03, FEAT-08

## 2026-12-27 — LAND-01 — A refused closing is read before the tool stops
**Decision:** Where GitHub refuses to close a landed pull request,
`tools/land.mjs` now reads its state and finishes its cleanup only where that
reads closed, because a sound landing otherwise ends in an error; the file then
differs from the one pm-skills 5.1.8 installed, and the owner's merge of the
pull request is his sign-off.
**Rationale:** Only `shut`, the closing of the pull request after a squash
landing, is changed. Nothing the tool checks before its push is.
- The cases, run on a stand-in for `gh` outside the repository, against the
  closing step and the cleanup cut word for word from the file. `land` itself
  was not run, nor GitHub asked. What each gave, before and after:
  - closed already: exit 5 and no cleanup; now it says so, cleans up, exit 0;
  - refused and still open: exit 5, the refusal named, both times;
  - refused and its state not readable (the read fails, is not JSON, is JSON
    null, or holds no state): exit 5, the refusal named, both times;
  - closed when asked, as in most landings: exit 0, both times.
- Before the mend the first case gave FEAT-10's landing's own words of 25 Dec:
  "GitHub would not close the pull request: gh: Validation Failed (HTTP 422)".
- Codex's first read, of adf8169f: nothing that would stop a landing, two to
  mend, both true and mended in 97ae8d27. A JSON null had thrown and lost the
  refusal, seen to fail before it was mended; three lines passed 120 characters.
- Whose word: on 27 Dec the owner chose, by card, "Accept all three
  (Recommended)", the first of the three being this mend as a pull request only
  he can merge. A record slice after this one puts that answer in the record.
- The next refresh of pm-skills would replace the file: LAND-01.1. The state is
  read once, with no wait: LAND-01.2.
- Undo: revert the two code commits' change to `tools/land.mjs`; a landing that
  meets the refusal is then finished by running `land` again.
Standards: house conventions, 120 characters for code and 80 for Markdown.
**Supersedes:** none
**Deferred:** none

## 2026-12-26 — FEAT-10 — The owner wants one shared limit on flashing
**Decision:** One shared limit is to keep highlighted areas and arrival effects
that overlap within three flashes a second, though very quick sequences will
then look slower or softer than set; because the owner chose it by card, which
changes his earlier answer on effects.
**Rationale:** His card of 26 Dec 2026, by 02:40 (GMT), the label chosen, word
for word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 12; the session
writing this did not see the cards).
- To a limit on flashing where several overlap (FEAT-02.A6, wishes FEAT-02.2 and
  FEAT-10.2): "Limit areas and effects (Recommended)", the card saying "Protects
  viewers in every case, and changes your earlier answer on effects. Cost: a
  shared limit to build, and very quick sequences will look slower or softer
  than you set them." (not chosen: "Limit areas only"; "No limit on either").
  The card gave the rule as at most three flashes a second (WCAG 2.3.2) and the
  case of five in a second at normal speed.
- What it changes. On 25 Dec he had accepted, with FEAT-10.A5 and note 2 of the
  same file's section 8, that nothing limits several effects' flashes together.
  That part of the entry superseded goes. The rest of A5, a ripple where markers
  are set never to show, and the rest of that entry stand.
- FEAT-02.A6 asked for a bound, or for his word that none is wanted. He wants
  one, so A6 is reviewed, and its deadline stands: before an area can reach a
  viewer by any route.
- He was not asked about reveals. FEAT-03.A11, which brings a reveal under this
  limit, is the orchestrator's and still waits for his review.
- Not settled here: which stage builds the limit, and how it slows or softens a
  sequence. Follow-ups: FEAT-02.2 and FEAT-10.2, which now say so.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Reviewed:** FEAT-02.A6
**Supersedes:** 2026-12-25 — FEAT-10 — The owner reviews A1 to A7; the file list
grows
**Deferred:** FEAT-02, FEAT-10, FEAT-08

## 2026-12-26 — FEAT-10 — The fast ripple is fixed first; FEAT-08 stage 2 waits
**Decision:** A ripple played faster than normal is brought within three flashes
a second first, and FEAT-08's stage 2, opening and sharing projects with added
features, waits for that fix, because the owner answered so by card. That the
stage does not start before then, nor before the shared limit is built, is the
orchestrator's reading, owner review pending.
**Rationale:** His card of 26 Dec 2026, by 02:40 (GMT), the label chosen, word
for word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 12; the session
writing this did not see the cards).
- To one ripple played faster than normal (FEAT-10.A11, wish FEAT-10.4): "Yes,
  fix it first (Recommended)", the card saying "Cost: opening and sharing
  projects with added features (FEAT-08 stage 2) waits for it." (not chosen:
  "No, normal speed is enough").
- It is his own review of FEAT-10.A11 as the entry "The flash bound is owed
  before any route to a viewer" widened it, and takes the place of "owner review
  pending" there. Nothing in that entry changes.
- The order. His card says that stage 2 waits for the ripple's fix. That the
  stage does not start before then, and that it waits for the shared limit of
  the entry above as well, is how the orchestrator reads his answers (its log,
  26 Dec, 03:55).
- FEAT-08's Now carries the order, since `tools/brief.mjs` prints that part into
  the stage's brief.
FEAT-10's criterion 6 stays open.
Standards: WCAG 2.2 (2.3.2, three flashes: one effect meets it at normal speed
only, as before); record-only; house conventions, 80 characters.
**Reviewed:** FEAT-10.A11
**Supersedes:** none
**Deferred:** FEAT-10, FEAT-08

## 2026-12-26 — FEAT-08 — The author's preview moves: an exception to 2.3.3
**Decision:** In the author's own preview, effects and the camera move even
where the computer asks for less motion: an exception to WCAG 2.3.3, because the
preview has to show what the video will show; the owner chose by card to record
it as one.
**Rationale:** His card of 26 Dec 2026, by 02:40 (GMT), the label chosen, word
for word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 12; the session
writing this did not see the cards).
- To the author's own preview under reduced motion (WCAG 2.3.3), effects and
  camera: "Record it as an exception (Recommended)", the card saying "Reason:
  the preview has to show what the video will show, and it moves only when you
  press Play or move along the timeline. Cost: authors who are sensitive to
  motion have no still preview." (not chosen: "Add a "Still preview" switch";
  "Follow the Mac's setting").
- The rule (`project/digests/wcag-2.2-aaa.md`, level AAA): "motion animation
  from interaction can be disabled unless essential". The preview does not meet
  it, and no claim is made that it does.
- The two answers it covers, both of 25 Dec, in the same file. For FEAT-08's
  stage 2, question 3, every added effect: "Yes, they move too (Recommended)".
  For FEAT-06, R7, the camera in his own editor: "No, viewers only
  (Recommended)".
- How far it goes: the author's preview alone. A viewer of a shared page who
  asks for less motion is still spared, which FEAT-08's stage 2 builds.
FEAT-08.9 — retired — paid: it asked that the rule and the reason be written up
and put to him, and both are done. FEAT-10.6, the rewording of FEAT-10's
criterion 6, stays open. Undo: build the switch he did not choose, or follow the
computer's setting.
Standards: WCAG 2.2 (2.3.3, animation from interactions: the exception);
record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-08, FEAT-06, FEAT-10

## 2026-12-26 — PLAN-10 — The owner accepts FEAT-06.A9 and FEAT-10.A10
**Decision:** The shared files that FEAT-06's and FEAT-10's first stages changed
beyond their items' own paths are accepted as built, because the owner answered
so by card.
**Rationale:** His card of 26 Dec 2026, by 02:40 (GMT), the label chosen, word
for word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 12; the session
writing this did not see the cards): to FEAT-06.A9 and FEAT-10.A10, "Accept both
(Recommended)" (not chosen: "Undo one or both"). They take the place of "owner
review pending" where the two were made.
- FEAT-06.A9: the feature contract, the composer and two of the player's tests,
  so that the camera is told how large the picture is placed.
- FEAT-10.A10: `src/core/timing/sceneLength.ts` and its test, so that an effect
  past 24 hours plays whole.
Of the five assumptions that waited for him, FEAT-03.A11 alone is left: he was
not asked about reveals.
Standards: record-only; house conventions, 80 characters.
**Reviewed:** FEAT-06.A9, FEAT-10.A10
**Supersedes:** none
**Deferred:** none

## 2026-12-26 — PLAN-10 — The landing tool's mend joins Phase 8 as LAND-01
**Decision:** The fault that stops `tools/land.mjs` before its cleanup becomes
the item LAND-01, next in the queue beside the second-model line's pull request;
it is prepared and checked as a pull request that the owner alone merges,
because `tools/` is his; by the orchestrator, owner review pending.
**Rationale:** After a landing the tool asks GitHub to close the pull request.
Where GitHub has closed it already, GitHub refuses, and the tool reports a
failure and stops before its cleanup. Of the landing logs the lane folder keeps,
one shows it: FEAT-10's, at 21:30 on 25 Dec, "GitHub would not close the pull
request: gh: Validation Failed (HTTP 422)". The landing was sound, and the same
tool, run again at 02:14 on 26 Dec, finished the cleanup.
- PLAN-10.3 — promoted to LAND-01 — Codex disagreed with leaving it: the record
  already lets a protected file's change be prepared for his merge
  (`CODEX-DECISION-decisions-b7-r1.md` in the lane folder, D5b).
- Where the record says so: this record's entry of 25 Dec, "The owner gives the
  orchestrator every decision". It keeps the landing of a change to the
  installed tools from the orchestrator, and adds: "It may prepare one for him
  to merge".
- Its sign-off, which `verbs/plan.md` asks for in step 5: his instruction of 24
  Dec to plan and execute this phase, quoted in "Phase 8, features as modules,
  opens beside Phase 7", and his words of 25 Dec that the orchestrator take
  every decision. He has said nothing of this mend itself; his merge is where he
  does.
- Making it an item, and its place before CORE-11's stages 2 and 3, are the
  orchestrator's (its log, 26 Dec, 03:55 and 05:20). Undo: move its line in the
  backlog, or take the item out and file the wish again.
Of the entry superseded only the list of items changes, by LAND-01 added; the
rest of it stands.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-25 — PLAN-10 — The Vite upgrade joins Phase 8 as
STACK-10
**Items:** FEAT-08, LAND-01, CORE-11, FEAT-04, FEAT-09, FEAT-10, FEAT-03,
FEAT-06, FEAT-02, STACK-10, FEAT-01, CORE-22, CORE-23, FEAT-05, FEAT-07
**Deferred:** LAND-01

## 2026-12-26 — PLAN-10 — Two writers were started without the overlap check
**Decision:** Two writers were started without the check that their paths do not
overlap, a departure from the orchestrating verb; since then a next writer
starts on a brief for preparation alone, which passes the check, and its paths
are widened only when the landing before it is done; by the orchestrator, owner
review pending.
**Rationale:** `verbs/orchestrate.md`, rule 4: `node tools/lanes.mjs overlap
<brief> <brief>` "must pass before a second writer starts". By the
orchestrator's log (26 Dec, 01:55, grade A), it was not run for:
- FEAT-02's closing writer, started at 23:58 on 25 Dec, when the third record
  slice was written and not yet landed (it landed at 23:59);
- FEAT-09's closing writer, started at about 01:40 on 26 Dec, while FEAT-02 was
  landing (it landed at 02:13).
Each was told to stay in its own folder until the landing before it was done,
and the log says that no two wrote one file at once. Run for this entry on their
briefs, the check refuses both pairs: over `project`, and for the second over
`src/features/catalogue.ts` too.
The rule since: the preparation brief's `Expected paths:` line leaves out the
shared record and the catalogue, and the check is run on it. FEAT-03's was the
first, at 02:22 on 26 Dec; it passes against FEAT-09's, run again for this
entry. Codex asked for both the account and the rule
(`CODEX-DECISION-decisions-b6-r1.md` in the lane folder, D1). The verb's file is
not changed. Undo: start each writer only after the last has landed, about 30
minutes slower an item.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-26 — PLAN-10 — A fourth record slice on a hand-written brief
**Decision:** The exception that lets a brief for PLAN-10 be written by hand
covers this fourth record slice, and this one alone, because `tools/brief.mjs`
still refuses PLAN-10, a closed item; by the orchestrator, owner review pending.
**Rationale:** `verbs/orchestrate.md`, rule 3, makes a brief from that tool's
output. The exception was made for the first record slice of 25 Dec and carried
by the entry superseded to the two after it. The cause is the same here: rule
1's reading is kept, and no item is invented to satisfy the tool.
- Why now: the owner's answers of 26 Dec change what later stages must build,
  and the brief for FEAT-08's stage 2 has to show them.
- What the slice holds: this date's entries under FEAT-08, FEAT-10 and PLAN-10,
  the one on FEAT-03's arrow, and the lines they name. No code and no test.
Taken at 05:20 on 26 Dec 2026, grade A in the orchestrator's log, once Codex had
asked for it to be logged before the start (`CODEX-DECISION-decisions-b8-r1.md`
in the lane folder, D1). Undo: do not land the slice. Of the entry superseded
only the reach of its exception changes; the 85% and the rest stand.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-25 — PLAN-10 — The owner says carry on; building stops
at 85%
**Deferred:** none

## 2026-12-26 — FEAT-03 — The lead's arrow: what was verified, and what was not
**Decision:** Stage 1 changes what a person sees in one case, the lead's arrow
where a route doubles straight back; tests hold it, but the running app's
readiness and the arrow's look in it are reported as not verified, because the
stage's close said neither.
**Rationale:** `DEV-INFRASTRUCTURE.md`, the close-out boot check: when a task
changed what the app does at runtime, "check readiness as above or report it as
not verified". Codex found that the close did neither
(`CODEX-DECISION-decisions-b8-r1.md` in the lane folder, "Left out").
- Verified: the gate's unit and browser runs were green on tree 2dc4f56a, which
  is the tree of 455297c2 on main (26 Dec 2026, 04:09 to 04:31 GMT), and CI
  passed on the branch's head. That the arrow swings one way at the turn is held
  by tests, as the close says.
- Not verified: readiness as that file defines it, the app opened and its
  console read; and the arrow, which no person has looked at in the running app.
  It is the second item of "What to try" in 4.0.0-preview.73, built from
  455297c2.
What Codex named when it approved two landings, each now a line:
- Of FEAT-03's five, FEAT-03.4, FEAT-03.5 and FEAT-03.6 stand in the wish-list
  and the later stages in the item's file. The fifth is new, FEAT-03.8.
- Of FEAT-09's ten, seven are FEAT-09.1 to FEAT-09.7, and the checker's warnings
  are TRIAL-01.7's. Two are new, FEAT-09.8 and FEAT-09.9.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-03, FEAT-09

## 2026-12-26 — FEAT-03 — Stage 1 closes: what is held, what stays open
**Decision:** Stage 1, a spotlight or an angle of view that uncovers the picture
at the lead, closes on main's composer as FEAT-08, FEAT-10, FEAT-06, FEAT-02 and
FEAT-09 landed it, its four recordings unchanged and a fifth added under the
real camera. Every criterion of the item stays open, since each also needs
something a later stage builds or an open app shows.
**Rationale:** The close of 25 December was made over an older main and never
landed; this one stands in its place, and what it says of the scenes and of the
one catalogue line still holds. Built by several writers in turn. Codex read it
at 0d00861, 3fd2ae1 and 459483a, and found nothing that would stop a landing,
and at the last nothing at all. Its points are mended: long lines wrapped, an
export's doc comment, a stale comment, two Supersedes lines, one undo that could
not have been followed, and the item's Now. It drew all 28 recorded frames of
the five scenes itself, each the same.

What the tests hold:
- The mask is empty until the lead sets off, and on a route with nowhere to walk
  (A2, A6). In the soft spotlight's recording that hides the picture while the
  line, the markers and the labels show.
- A shape stands at every head where the route branches, and at a hidden lead
  or along a stretch with no colour (A1, A3, A4).
- Two routes' shapes are both drawn into the one mask, and neither clears or
  cuts the other.
- The view faces as the lead's head does, by one working-out in the core. Where
  the lead doubles straight back it turns one way through every frame (R10), at
  60 frames a second on five such routes.
- Sizes, angles and fades over the ranges version 3 had, and no throw at any
  moment or setting the tests drew, 500 of each.
- With the camera 3 times close, the shapes carry the same transform as the
  picture in each of the recording's five frames, one at each lead's own place.
  This is the proof the item's Notes ask of whichever of FEAT-03 and FEAT-06
  landed second. The camera's settings are written out in the scene, as no
  feature reads another's folder.
- A darkened picture is hidden with its tint (R9).

What they do not:
- What stays uncovered behind the lead, the trail and the intro: stage 2.
- The exported page's frame test, and an exported page showing a reveal as the
  preview does: FEAT-08's stage 2, then this item's stage 2.
- Three flashes a second: FEAT-03.6, FEAT-03.A11.
- The paused preview: FEAT-03.5. The jump in soft edges at a fork: FEAT-03.4,
  the owner's to judge on screen.
- How it looks in the app: nobody has seen it there, since no screen adds a
  reveal before stage 3.

The owner reviewed stage 2's four choices by card on 25 Dec, written down word
for word in the orchestrator's file of his answers and read there. FEAT-03.A7,
the lead is not held while the shape grows: "Set off straight away
(Recommended)"; not chosen: "Hold it, as version 3 did". FEAT-03.A9, soft shapes
build up where they overlap: "Keep it, as version 3 (Recommended)"; not chosen:
"Fade evenly". FEAT-03.A8, a view that stays faces as the lead did, and
FEAT-03.A10, its slightly toothed long edges: "Accept both (Recommended)"; not
chosen: "Smooth the edges"; "Ignore small turns, as version 3". All four are as
built on the branch of stage 2, whose entry makes them and whose close names
them on its Reviewed line; nothing of them is in stage 1.

Two lines join the wish-list for FEAT-09, from the limits Codex named when it
approved that item's landing, each checked at its source: FEAT-09.6 and
FEAT-09.7. They decide nothing.

The record checker gives 14 warnings. Thirteen stand on main already
(TRIAL-01.7); the other counts the assumptions the owner has not reviewed, now
five with FEAT-03.A11.

Standards: house conventions (a focused test for each new part; 80 characters
for Markdown); JSDoc rules 1 and 2; WCAG 2.2 (2.3.2 not claimed).
**Supersedes:** 2026-12-25 — FEAT-03 — Stage 1 closed: the reveal drawn and
recorded
**Deferred:** FEAT-03, FEAT-08, FEAT-09

## 2026-12-26 — FEAT-03 — A reveal comes under the limit of three flashes
**Decision:** Stage 1 lands with nothing that keeps a reveal from flashing, and
the bound is owed before a reveal can reach a viewer by any route, because an
opened project could carry one before any screen adds it; by the orchestrator,
owner review pending.
**Rationale:** The bound: no place uncovered more than three times in any one
second, in real time, at every playback speed (WCAG 2.3.2). Any route means
FEAT-08's stage 2 or this item's own screen, its stage 3, whichever lands first.
Ruled on 26 Dec 2026, grade A in the orchestrator's log.

- Measured on 26 Dec with a throwaway test, not committed: a lead going between
  two places by turns, 14 stops, no pauses, at 60 frames a second on 1920 by
  1080, counting how often a hard spotlight uncovers one of the two and leaves
  it. With the places 0.15 picture widths apart, 1 width a second and the usual
  size, that is four times in a second at normal speed and seven at 2×. At the
  usual speed, 0.2, the most found was two, and three at 2×.
- Not measured: 4×, which the preview has; an angle of view; soft edges; and how
  large or how bright the change is, which WCAG's own test also asks.
- The owner answered a card on 26 Dec about areas and effects that overlap:
  "Limit areas and effects (Recommended)", at most three flashes a second. The
  card did not ask about reveals. That a reveal comes under the same shared
  limit is the orchestrator's reading, and is the assumption below.
- No code of stage 1 changes. Follow-up: FEAT-03.6.

Standards: WCAG 2.2 (2.3.2, three flashes: not met, and not claimed).
**Assumption:** FEAT-03.A11 — a reveal comes under the shared limit of three
flashes a second that the owner chose for areas and effects, owed before a
reveal can reach a viewer by any route — undo: owe it before this item's stage 3
alone, or the owner says no limit is wanted on a reveal.
**Supersedes:** none
**Deferred:** FEAT-03, FEAT-08

## 2026-12-26 — FEAT-03 — Its record joined by hand, for a second cause
**Decision:** For this item's merge of main alone, the record was joined by hand
though `node tools/lanes.mjs union` refused for a cause the rule of 25 December
does not name, because the refusal was over an archive file this branch never
changed; by the orchestrator, owner review pending.
**Rationale:** That rule allows the join for one cause and stops the writer for
any other, so the writer stopped and asked. Both causes hold here:

- The branch holds FEAT-08's entries as they were before that item landed, the
  cause the rule names.
- The tool stopped before it reached them, over `project/decisions-2026-10.md`:
  no blank line above one heading. The branch has the file as it was at the
  merge base (blob f418d412 at both); main put the line back in 7f1c4b94 (blob
  d4a56b22). The branch never edited it.

What was done: main's decisions file and every archive file taken whole, this
item's own entries added, then `node tools/archive.mjs`. Two proofs, which the
orchestrator checks before it lands this:
- its script `check-union.py` prints UNION OK on the closing commit: every entry
  of main is there word for word, none doubled, at most 45 live;
- every archive file this item adds no entry to is main's, byte for byte.

Decided on 26 Dec 2026, grade A in its log, on the owner's words of 25 Dec as
this record quotes them: "I need continuous development with you taking all
decision but keeping a log of decisions for review, graded by importance."
Codex checked the ruling and asked for this entry
(`CODEX-DECISION-decisions-b7-r1.md` in the lane folder, D1). Not chosen: a
commit that mends the blank line first, since the tool would then refuse for the
cause the rule names. Any later refusal stops the writer, as before. Follow-up:
FEAT-03.7. Undo: rebuild the branch on main.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-25 — PLAN-10 — One join of the record may be made by
hand, and proved
**Deferred:** none

## 2026-12-26 — FEAT-09 — Stage 1 closes: what is held, what stays open
**Decision:** Stage 1, the edge under a route's line, closes on main's composer
as FEAT-08, FEAT-10, FEAT-06 and FEAT-02 landed it, its recordings unchanged,
and with a test that reads them. Every criterion of the item stays open, since
each also needs something a later stage builds or an open app shows.
**Rationale:** Built by two writers in turn. Codex read it at 29e65a6 and
adfefcc, and found nothing that would stop a landing. Its points on the code and
the record are mended: long lines wrapped, a soft edge's strokes counted right,
the item's Now brought up to date. It drew all 15 recorded frames itself, each
the same, and compared the edge with the line in 450 cases of its own. Three
pushed messages on the branch keep their fault, a missing `Verify:` line or a
`Checked:` line in the wrong form (5346326, 24a7ce5, and CORE-08's b4d92d5):
only a force push could mend them, and the landing's own message has both lines.

What the tests hold:
- In each way a line can appear (whole, growing, shrinking, as a trail, hidden),
  plain and wavy, the edge's points are the line's own, at seven moments of one
  forked route; and nothing lies under a hidden line.
- In the three recorded scenes, at five moments each, every run of the edge is a
  run of its own route's line, at that line's own width, and is drawn before
  every line of the scene, another route's included
  (`src/features/line-glow/scenes.test.ts`).
- Softness 0 is one clean stroke; more softness fades the edge inside its width
  and never widens it.
- In the preview alone the edge reaches at least 1 CSS pixel past its line.
- No recorded frame of the core or of another feature changed.

What they do not:
- A video and an exported page showing the edge as the preview does: FEAT-08's
  stage 2, then this item's stage 2.
- That the edge's copy of the preview's least line width agrees with the line's
  own: FEAT-09.1.
- The edge under a camera, or over a background drawn larger, in a recorded
  scene: only its count of strokes and its least width under a camera are
  tested. FEAT-09.5.
- How it looks on a page: nobody has seen it in the app, since no screen adds an
  edge before stage 2.

The owner's answers were checked again: the name, the preview's least edge,
FEAT-09.A1 to A5 and the word "edge" are as built, and recorded in the entry of
25 December. The word is FEAT-09.A6 on the branch of stage 2, which names it on
its own Reviewed line.

How main was taken in: `node tools/lanes.mjs union` refused
`project/decisions.md`, as this branch held FEAT-08's entry as it was before it
landed. So main's files were taken whole and this item's own entries and wishes
added by hand, as PLAN-10's entry of 25 December allows.

Four lines join the wish-list for other items, from the limits Codex named when
it approved PLAN-10's third record slice, each checked at its source: CORE-22.1,
CORE-23.1, FEAT-08.9 and FEAT-10.6. They decide nothing.

Standards: house conventions (a focused test for each new part; 80 characters
for Markdown); JSDoc rules 1 and 2.
**Supersedes:** none
**Deferred:** FEAT-09, FEAT-08, FEAT-10, CORE-22, CORE-23

## 2026-12-26 — FEAT-02 — Stage 1 closes: what is held, what stays open
**Decision:** Stage 1, circles and rectangles at stops, closes on main's
composer as FEAT-08, FEAT-10 and FEAT-06 landed it, its recordings unchanged,
and with one more scene, an area under the camera, because the camera is now
there to record it with. Every criterion of the item stays open, since each also
needs something a later stage builds, a drawn shape's look included, or an open
app shows.
**Rationale:** Built by two writers in turn. Codex read it at 397f5be,
4fec2213 and after, and found nothing that would stop a landing. Its small
points are mended: long lines wrapped, two comments put right, and this entry
now the close that the one of 25 December says it is. It replayed all six
recordings itself, 34 frames, each the same. The gate was red once: a comment
named a file of the record, which no code may; it is reworded.

What the tests hold:
- An area stands on its stop, and goes with it when the stop is moved, until it
  is placed; each way by itself (A1).
- Its size is a share of the picture, under the background's zoom too (A2).
- A fade takes its own time through another stop's pause and at line speeds of
  half and twice; a late fade out lengthens the scene, and a fixed length cuts
  it (A3). These are times at normal speed: played faster, a fade is as much
  shorter as all else in the scene.
- A bend shows none (A4); fades out of 0 at the first and last stops (A5).
- An edge is at least 1.5 CSS pixels wide in the preview alone.
- In the new scene, with the camera 3 times close, the area carries the same
  transform as the picture in each of its five frames, and lies beneath the
  line. The camera's settings are written out there, as no feature reads
  another's folder.

What they do not:
- An exported page drawing its areas as the preview does: FEAT-08's stage 2.
- The faint view while paused: FEAT-02.1, with FEAT-08's stage 3.
- Three flashes a second (WCAG 2.3.2): FEAT-02.2. Areas over one another at
  stops close together can pass it, at normal speed already. The owner took no
  limit on overlapping effects (FEAT-10.A5); areas were not on that card.

How main was taken in: `node tools/lanes.mjs union` refused
`project/decisions.md`, as this branch held FEAT-08's entries as they were
before it landed. So main's files were taken whole and this item's own entries
and wishes added by hand, as PLAN-10's entry of 25 December allows.

Standards: house conventions (a focused test for each new part; 80 characters
for Markdown); JSDoc rules 1 and 2; WCAG 2.2 (2.3.2 not claimed).
**Assumption:** FEAT-02.A6 — stage 1 lands with no bound on several areas
lighting over one another; one is built, or the owner says none is wanted,
before an area can reach a viewer by any route: before FEAT-08's stage 2 or this
item's stage 2, whichever lands first, as for FEAT-10's effects — undo: owe it
before this item's stage 2 alone.
**Supersedes:** none
**Deferred:** FEAT-02, FEAT-08

## 2026-12-25 — FEAT-09 — Stage 1 mended: a fade that stays smooth enlarged
**Decision:** A soft edge is made of up to 32 fade strokes and one solid stroke,
the fade's counted at the size a camera shows it, because 12 broke into rings
when enlarged; it is called "Line edge"; and in the editor's preview alone it is
never too thin to see.
**Rationale:** A read-only review of f3052ff (the lane's `REVIEW-feat-09.md`)
found no blocker. This entry amends the one below, which otherwise stands.

- The rings. Tests hold every band to 2 pixels or a jump under 5 points, at
  Graphics scale 1, 4 and 16 and at zoom 1, 2, 4 and 16. On a real canvas,
  against a dark ground, the old rings were plain at Graphics scale 4 and zoom
  4 and are gone. Known limit: faint bands at zoom 16 with an edge of 14.
- The cost, drawn on a canvas on the owner's Mac, clean, then 12 strokes, then
  32: 0.7, 1.8 and 1.9 ms at 1080p for 1,000 points; 1.6, 8.4 and 12.3 ms at
  Graphics scale 4 for 10,000.
- Where lines of 3 and 12 meet, at a plain join and a tight fork, reach 14 and
  full softness on a dark ground: no brighter spot showed.

The owner's answers of 25 December, labels he selected, written by the asking
chat (the lane's `JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md`):
- The name (R4): "Line edge (Recommended)". The word shown only; its card said
  "Only the word you see changes; saved files are unaffected", which covers A4.
- The word "edge", one of v3's that the architecture plan retires (its measure
  M6, reported and no gate), once he was told so: "Keep it (Recommended)". The
  word check must then allow it here: wish FEAT-09.4.
- A thin edge in a small preview (R12): "Yes, preview only (Recommended)".
- A1: "Accept all four (Recommended)". A2 and A3, as notes under "Not counted
  by the tools": "Accept all seven (Recommended)". A5: "Accept all three
  (Recommended)", on a card that described each.

Proved since through FEAT-08's composer, in three recorded scenes at five
moments each: every run of the edge is a run of its own route's line, at that
line's own width, and is drawn before every route's line. A test reads this out
of the recordings (`src/features/line-glow/scenes.test.ts`).

Put right in the entry below: stage 1 adds one catalogue line, in
`src/features/catalogue.ts`, in the commit that holds its recorded scenes; the
line in `catalogue.editor.ts` is stage 2's, as is the proof in an exported
page, which needs FEAT-08's stage 2.

Standards: house conventions (a focused test for each regression; 120
characters a line); JSDoc rules 1 and 2.
**Assumption:** FEAT-09.A2 — the whole edge is one colour, where v3's glow took
each stretch's — undo: group the strokes by colour too in
`src/features/line-glow/model/lineGlow.ts`, and add the choice to its settings.
**Assumption:** FEAT-09.A3 — a full glow is solid beside the line, which v3's
never was, and is laid in the ordinary way, not with `lighter` — undo: change
`fade` and the last stroke in `src/features/line-glow/draw/lineGlow.ts`.
**Assumption:** FEAT-09.A4 — files keep the edge under `line-glow`, whatever it
is called in the app — undo: change `id` in the model, free until a file is
saved with one.
**Assumption:** FEAT-09.A5 — "thick enough to see" is 1 CSS pixel each side, in
the preview alone — undo: change `LEAST_BEYOND_CSS` in the drawing; no file and
no video holds it.
**Reviewed:** FEAT-09.A1, FEAT-09.A2, FEAT-09.A3, FEAT-09.A4, FEAT-09.A5
**Supersedes:** 2026-12-24 — FEAT-09 — Stage 1: one edge, faded inside its own
width
**Deferred:** FEAT-09

## 2026-12-25 — CORE-23 — The owner answers its plan's two questions
**Decision:** The sentence beside Export HTML is to name every picture drawn on
a head or a marker, once pages draw them, in place of the words the owner
approved before; and stage 1 may change the extra files its plan names; because
the owner answered so by card.
**Rationale:** His cards of 25 Dec 2026, times local (GMT), each the label
chosen, word for word as the orchestrator wrote them down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 11; the session
writing this did not see the cards). The questions are those of
`PLAN-core-23-stage-1.md` in the lane folder, section 5.
- By 19:16, to question 1, the sentence: "Yes, use that wording (Recommended)",
  the words being "your whole background picture and every picture drawn on a
  head or a marker, with any details stored inside them" (not chosen: "No, pages
  keep drawing dots"). They replace "your whole background picture, with any
  details stored inside it" in the sentence he approved on 23 Dec (CORE-10.A28),
  from the stage that draws such pictures and not before. The rest of the
  sentence stands.
- By 19:18, to question 2, second of the six on the card "Six choices in the
  plans", the extra files it needs: "Accept all six (Recommended)" (not chosen:
  "Accept all but the limits"; "Change something"). The plan's question names
  them: the panel file that says whether a project has a background, the
  journeys' sample project, one test's comment, and the tests beside listed
  files; its section 4 gives their paths. The stage's builder adds them to
  criterion 6, quoting this.
The item's file still asked whether CORE-23 belongs in Phase 8. He had answered
that on 24 Dec, "Yes, after CORE-22 (Recommended)" (this date's entry "The owner
answers PLAN-10.A1 to A5 and Q1 to Q3"); the question is cleared there. Of the
entry superseded only that part of A28's sentence changes.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-23 — CORE-10 — Stage 4, Codex round 1: the title box's
language
**Deferred:** CORE-23

## 2026-12-25 — CORE-22 — The owner answers its plan's three questions
**Decision:** For stage 1, Head colour goes under the More button; the arrow
alone gets "Head turns" and "Head angle" now, and pictures get them once CORE-23
draws them; and the first half may land before FEAT-08's stage 3; because the
owner answered so by card.
**Rationale:** His card of 25 Dec 2026, put up at about 03:05 and answered at
about 09:15 (GMT), each the label chosen, word for word as the orchestrator
wrote them down (the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md,
section 11; the session writing this did not see the cards). The questions are
those of `PLAN-core-22-stage-1.md` in the lane folder, section 5.
- Question 1, what gives way for the More button: "Head colour goes under More
  (Recommended)" (not chosen: "Dash goes under More"; "Raise the limit to 16").
  So this item keeps to criterion 5's fifteen controls; FEAT-01 raises the limit
  (its entry of this date).
- Question 2, which heads turn: "Arrow now, pictures later (Recommended)" (not
  chosen: "Every head but the dot"; "None until CORE-23").
- Question 3, whether part A may land before FEAT-08's stage 3: "Yes, first half
  early (Recommended)" (not chosen: "No, keep the order"). It changes the words
  "it merges after FEAT-08's stage 3" in criterion 7, which then hold for the
  second half alone. The stage's builder rewords them, quoting this.
The item's file still asked whether CORE-22 belongs in Phase 8. He had answered
that on 24 Dec, "Yes, include it (Recommended)" (this date's entry "The owner
answers PLAN-10.A1 to A5 and Q1 to Q3"); the question is cleared there.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** CORE-22, CORE-23

## 2026-12-25 — FEAT-01 — The owner answers its plan's three questions
**Decision:** "Add feature" counts among a new route's controls, and the limit
becomes 16; from stage 2, deleting a route that a camera follows asks first, and
no other delete does; and the item's paths name the tests beside its files;
because the owner answered so by card.
**Rationale:** His cards of 25 Dec 2026, times local (GMT), each the label
chosen, word for word as the orchestrator wrote them down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 11; the session
writing this did not see the cards). The questions are those of
`PLAN-feat-01-stages-1-2.md` in the lane folder, section 5.
- At about 09:15, to question 1, whether "Add feature" counts: "Count it, limit
  becomes 16 (Recommended)" (not chosen: "Don't count it"; "Move another control
  first"). It changes measure M5 of the architecture plan, "at most 15"
  (`reviews/v4-architecture-plan-2026-11-18.md`, §10).
- By 19:15, to question 2, deleting a route a camera follows: "Ask, from stage 2
  (Recommended)", the card saying "Only when a camera follows the route." (not
  chosen: "Ask, from stage 3"; "Never ask"). A change to CORE-07.A25, by which a
  delete asks nothing first and which he had accepted on 24 Dec: in this one
  case it asks; every other delete still asks nothing. Criterion 5 asks for it
  already.
- By 19:18, to question 3, first of the six on the card "Six choices in the
  plans", that its paths name the tests beside its files: "Accept all six
  (Recommended)" (not chosen: "Accept all but the limits"; "Change something").
The builder of each stage makes the edits these need, quoting this: the limit in
the plan and its measure (stage 1), and the item's list of paths.
Of the entry superseded only A25 changes, and in that one case.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-24 — CORE-08 — The owner strikes stage 5 and reviews
CORE-08.A29 to A35 and CORE-07.A23 to A29
**Deferred:** FEAT-01

## 2026-12-25 — FEAT-05 — The owner answers its plan's two questions
**Decision:** Places in a finish area are worked out once, for the standard wide
video, 1920 by 1080, with the picture not zoomed; and an area's outline shows on
the map while editing, with the small edits to two shared editor files that
needs; because the owner answered so by card.
**Rationale:** His cards of 25 Dec 2026, times local (GMT), each the label
chosen, word for word as the orchestrator wrote them down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 11; the session
writing this did not see the cards). The questions are those of
`PLAN-feat-05-stage-1.md` in the lane folder, section 5.
- By 19:15, to question 1, the shape finish places are worked out for: "Standard
  wide video (Recommended)", the card saying "1920 by 1080, picture not zoomed.
  Places never move." (not chosen: "The project's own size and zoom"). The hint
  says that dots may touch otherwise.
- By 19:17, to question 2, on a card shared with FEAT-07, an area's outline on
  the map while editing: "Yes, as version 3 did (Recommended)" (not chosen:
  "No"). It comes with small edits to two shared editor files outside the item's
  list, which the plan names: `src/features/catalogue.editor.ts` and
  `src/editor/shell/previewLogic.ts`. The stage's builder adds them to criterion
  4, quoting this.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-05

## 2026-12-25 — FEAT-07 — The owner answers its plan's two questions
**Decision:** A crowd area always moves with its stop, saved as a distance from
it; and its outline shows on the map while editing, with the small edits to two
shared editor files that needs; because the owner answered so by card.
**Rationale:** His cards of 25 Dec 2026, times local (GMT), each the label
chosen, word for word as the orchestrator wrote them down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 11; the session
writing this did not see the cards). The questions are those of
`PLAN-feat-07-stage-1.md` in the lane folder, section 5.
- By 19:15, to question 1, whether a crowd area moves with its stop: "Yes,
  always (Recommended)", the card saying "Saved as a distance from the stop."
  (not chosen: "Same as highlighted areas"). So the two kinds of area differ: a
  highlighted area follows its stop only until it is placed by hand (his answer
  on FEAT-02.A1, the same file, section 3).
- By 19:17, to question 2, on a card shared with FEAT-05, an area's outline on
  the map while editing: "Yes, as version 3 did (Recommended)" (not chosen:
  "No"). The two files are `src/features/catalogue.editor.ts` and
  `src/editor/shell/previewLogic.ts`. The plan asks for it here only if FEAT-05
  has made none; then this stage's builder adds them to criterion 3, quoting
  this.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-07

## 2026-12-25 — FEAT-08 — The owner answers its plans for stages 2 and 3
**Decision:** Stage 2: under reduced motion every effect still moves in the
author's preview; a page with an older player explains itself; the browser
tests' sample project may change; today's size limits stay until measured. Stage
3: a feature's stop settings stand under their own heading, and FEAT-01 builds
adding and removing. Because the owner answered so by card.
**Rationale:** His cards of 25 Dec 2026, times local (GMT), each the label
chosen, word for word as the orchestrator wrote them down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 11; the session
writing this did not see the cards). The questions are those of
`PLAN-feat-08-stage-2.md` and `PLAN-feat-08-stage-3.md` in the lane folder,
section 5 of each.
- Stage 2, question 3, by 19:15, effects in the author's preview under reduced
  motion: "Yes, they move too (Recommended)", the card saying "Your preview
  matches the video." (not chosen: "No, only the camera moves"). Viewers of a
  shared page are spared. It carries his answer on the camera (R7) to every
  effect, and changes stage 2's line in the item's file, by which the preview
  hands in the viewer's wish for less motion: the exported page alone does. The
  stage's builder rewords it, quoting this.
- Stage 2, question 4, by 19:17, an editor holding an older player: "No, the
  page explains itself (Recommended)" (not chosen: "Yes, refuse at export").
  The plan keeps the refusal as a wish: FEAT-08.8.
- By 19:18, three of the six on the card "Six choices in the plans", "Accept all
  six (Recommended)" (not chosen: "Accept all but the limits"; "Change
  something"): stage 2's question 1, the browser tests' sample project, so
  `src/editor/shell/goldens/two-stops.project.json` joins the item's paths;
  stage 2's question 2, size limits kept until measured, the measuring being
  wish FEAT-08.7; and stage 3's question 1, the Add list (FEAT-01) builds adding
  and removing.
- Stage 3, question 2, by 19:17, a feature's stop settings: "Under its own
  heading (Recommended)", the card saying "After Pause and the "Line to"
  switches, above "More stop settings"." (not chosen: "Inside "More stop
  settings"").
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-08, FEAT-01

## 2026-12-25 — FEAT-04 — The owner answers its plan for stages 3 and 4
**Decision:** A camera following a crowd stays where the last dot ended, not at
the first start as the plan said; a crowd scene joins the recorded test scenes;
and stage 4's hint says that collected dots look like one; because the owner
answered so by card.
**Rationale:** His cards of 25 Dec 2026, times local (GMT), each the label
chosen, word for word as the orchestrator wrote them down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 11; the session
writing this did not see the cards). The questions are those of
`PLAN-feat-04-stages-3-on.md` in the lane folder, section 5.
- Stage 3, question 1, by 19:16, a camera following a crowd after the last dot:
  "Stay where the last dot ended (Recommended)" (not chosen: "Go back to the
  first start"). A change to the architecture plan, which says "With no dot on
  the route it holds the route's first start"
  (`reviews/v4-architecture-plan-2026-11-18.md`, "Detail of C1"). The answer is
  on the time after the last dot; before the first, the plan's words stand.
- Stage 3, question 3, by 19:18, fourth of the six on the card "Six choices in
  the plans", a crowd scene in the recorded test scenes: "Accept all six
  (Recommended)" (not chosen: "Accept all but the limits"; "Change something").
  The plan asks it for `src/player/goldens.test.ts`, if FEAT-08 makes no such
  test; the stage's builder then adds that path to the item's list, quoting
  this.
- Stage 4, the plan's question 4, by 19:17, 50 collected dots look like one:
  "Say so in the hint (Recommended)" (not chosen: "Spread them out").
The plan's question 2, 20,000 dots in all, he had answered before (wish
FEAT-08.4). Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-04

## 2026-12-25 — PLAN-10 — The Vite upgrade joins Phase 8 as STACK-10
**Decision:** Vite's move from 8.2.2 to 8.3.8 becomes the item STACK-10, in one
small pull request of its own, placed after the five features' first stages and
CORE-11's stages 2 and 3 and before CORE-22's stage 1; because the owner typed
"Schedule the upgrade".
**Rationale:** He was asked on 25 Dec 2026, in the text of the chat "Questions
walkthrough" and not by card: "Shall I ask the orchestrator to schedule the Vite
upgrade after tonight's landings?" He typed: "Schedule the upgrade" (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 9; the session
writing this did not see it typed). It carries out his answer to D55, "Move to
8.3.8 (b) (Recommended)" (PLAN-8's entry of 2026-11-21, in
`project/decisions-2026-11.md`), which is the decision a change of dependency
needs.
- PLAN-8.8 — promoted to STACK-10 — he has asked for it to be scheduled. Its
  line leaves the wish-list; the item's file holds its criteria.
- Why it is wanted: `project/app/set1.json` says that `npm audit` lists six
  advisories for version 8.2.2's development server (high), fixed in 8.3.8, and
  that the built files are not affected.
- Its sign-off, which `verbs/plan.md` asks for in step 5: these words, and his
  instruction of 24 Dec to plan and execute this phase, quoted in the entry
  superseded.
- Its place in the queue is the orchestrator's, owner review pending. Undo: move
  its line in the backlog.
Of the entry superseded only the list of items changes, by STACK-10 added; the
rest of it stands. This is also the next record slice that "The owner says carry
on; building stops at 85%" named without a line of its own (Codex, at that
landing): it is paid here, so no line is owed.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-24 — PLAN-10 — Phase 8, features as modules, opens
beside Phase 7
**Items:** FEAT-08, CORE-11, FEAT-04, FEAT-09, FEAT-10, FEAT-03, FEAT-06,
FEAT-02, STACK-10, FEAT-01, CORE-22, CORE-23, FEAT-05, FEAT-07
**Deferred:** STACK-10

## 2026-12-25 — PLAN-10 — One join of the record may be made by hand, and proved
**Decision:** Where `node tools/lanes.mjs union` refuses `project/decisions.md`
because a branch holds another item's entries as they were before that item
landed, the writer takes main's files whole and adds its own item's entries, and
the orchestrator proves the result by script before landing; by the
orchestrator, owner review pending.
**Rationale:** An exception to `verbs/orchestrate.md`, rule 4, which sends such
a conflict to the tool, "not a hand union". Taken at 23:00 GMT on 25 Dec 2026, a
grade A ruling in the orchestrator's log, on the owner's word that it take every
decision (this date's entry "The owner gives the orchestrator every decision").
- The first case was FEAT-06's merge of main. Its branch was built on FEAT-08's
  as that stood before it landed, so the two sides held FEAT-08's entries in
  different words, and the tool refused. FEAT-02, FEAT-09 and FEAT-03 stand on
  the same old branch.
- What the writer does: main's decisions file and its archive files whole, then
  its own item's entries, and it says so in its status file.
- What the orchestrator proves, by a script in its lane folder
  (`check-union.py`): every entry of main is there word for word, live or
  archived, none is doubled, and at most 45 are live. Of FEAT-06's merge the log
  says: all 302 entries of main kept, none doubled, 6 new, 45 live.
- Any other refusal by the tool stops the writer, as before.
Codex had asked for this account before FEAT-06 landed
(`CODEX-DECISION-decisions-b5-r1.md` in the lane folder). Undo: have those three
branches rebuilt on main instead, which is slower. The verb's file is not
changed. Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-25 — PUB-01 — A publication waits for the gap between two stages
**Decision:** While publishing is by hand, a publication goes out only after a
landing and before the next writer merges main, because its commit moves main
and so voids a gate already run; the next is due by 06:36 on 26 December; by the
orchestrator, owner review pending.
**Rationale:** `tools/land.mjs` keeps a green gate under the tree, main's commit
and the gate's command together, and has no exemption for a publication's
commit. Codex read the tool and agreed (`CODEX-DECISION-decisions-b5-r1.md` in
the lane folder, D3). So a publication made while a writer holds a green gate
costs that writer a merge and a second gate.
- The deadline is the entry superseded's own "at least every eight hours",
  counted from the last: 4.0.0-preview.71, at 22:36 on 25 Dec. It holds if
  something landed is waiting to be published.
- Of that entry only the moment of a publication is narrowed. The pause, the
  eight hours and the rule on taking a build back stand.
- Wish PUB-01.8 says the same now, with the new time.
Undo: publish whenever one is due, and let the writer in hand merge main and run
its gate again. Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-25 — PUB-01 — Publishing by itself is paused while
stages queue
**Deferred:** none

## 2026-12-25 — FEAT-10 — The flash bound is owed before any route to a viewer
**Decision:** The flash bound in real time at every playback speed is owed
before an effect can reach a viewer by any route, so before FEAT-08's stage 2 or
FEAT-10's screen, whichever lands first; by the orchestrator, owner review
pending, because an opened project could carry a fast ripple before any screen
adds one.
**Rationale:** The entry superseded held the bound (WCAG 2.3.2) back until the
stage that lets a person add an effect. FEAT-08's stage 2 comes sooner and lets
a project that holds added features be opened and exported, so one edited by
hand or made elsewhere could play too fast with no screen for it. Codex found
this (`CODEX-DECISION-decisions-b5-r1.md` in the lane folder, D1); ruled at
23:00 GMT on 25 Dec 2026, grade A in the orchestrator's log.
- FEAT-10.A11 now reads with this earlier deadline. It keeps its number, since
  an assumption is written once, and it still waits for the owner's review.
- Wish FEAT-10.4 is widened to say the same.
- FEAT-10's stage 2, built and held, may land before the bound: it opens no
  route to a viewer.
- Everything else in the entry superseded stands, its measurements included.
Undo: go back to A11 as written, the bound owed before the screen's stage alone.
Standards: WCAG 2.2 (2.3.2, three flashes: met at normal speed only, as before);
house conventions, 80 characters.
**Supersedes:** 2026-12-25 — FEAT-10 — The flash bound is held at normal speed
only
**Deferred:** FEAT-10, FEAT-08

## 2026-12-25 — FEAT-06 — Stage 1 closes: what is held, and what stays open
**Decision:** Stage 1, the view that follows a lead, closes on main's composer
as FEAT-08 and FEAT-10 landed it, with every criterion of the item left open,
because each also asks for something a later stage builds or an open app shows.
**Rationale:** Codex read it twice, 008aa64 and 54d7275a; the second reading
found nothing to mend, and drew 160 scenes of its own in which every place seen
without the camera was seen with it. The five recordings came out the same on
the composer as it landed.

What the tests hold: one moment gives one view, whatever was drawn before it and
at 25, 30 or 50 frames a second; the lead's place is on the frame wherever the
frame can show it, at the settings and moments the entry below lists; and
"Camera movement" off, 1 time or a viewer's wish for less motion each show the
whole picture.

What they do not, and where it is kept:
- That a still view queues no frame, and that 10,000 stops play with a camera:
  FEAT-06.7, once the app opens a project that holds one (FEAT-08's stage 2).
- The paused preview's switch and the preview's motion, both the owner's
  choices: FEAT-06.4 and FEAT-06.5.
- How the view looks as it starts or stops at the frame's edge: nobody has seen
  it on screen, since no screen adds a camera before stage 3.

Standards: house conventions (80 characters for Markdown); JSDoc rules 1 and 2;
app opinion (no React in the core or the player).
**Supersedes:** none
**Deferred:** FEAT-06

## 2026-12-25 — FEAT-06 — The camera is told how large the picture is placed
**Decision:** Every added scene feature is told how large the background's zoom
places the picture, and the camera divides its reach by it, because without it a
fast lead left the frame once the background was drawn larger.
**Rationale:** Codex's first reading, of 008aa64: on a 1920 by 1080 picture and
frame, with the background at 200 per cent, the camera at 16 times and the lead
at speed 4 from (0.1, 0.5) to (0.9, 0.5), the lead was at x 2112 at 100 ms, off
the frame. The camera could not know: only the core's background is told its own
zoom.

- `placement` joins `AddedSceneInput` (`src/core/feature/contract.ts`): 1 is the
  picture fitted to the frame. `sceneStage` in `src/player/compose.ts` hands on
  what the core's modules, which run first, have given. No core module is told
  it, and no recording changes.
- **For the other features' builders:** a test that makes an `AddedSceneInput`
  by hand now supplies `placement`, 1 where the background's zoom is not what it
  tests.
- Proved through the composer (`src/player/cameraModule.test.ts`), written first
  and seen to fail: Codex's case; then the lead's place on the frame with the
  background at 50, 100 and 400 per cent, the camera at 1, 2 and 16 times, and
  the lead at speeds 0.001, 0.2 and 4 and at the shortest total time, together,
  across, up and aslant, on pictures of three shapes in a 16:9 frame, at eight
  moments of each.
- Not held, and not a fault: a picture drawn past the frame has parts no view
  goes to, since the view stops at the frame's edge (the owner's answer to
  FEAT-08.A2). A lead on such a part is not seen, with a camera or without. So
  the item's criterion "stays in view at every zoom and speed" stays open.

FEAT-06.6 — retired — paid: the camera is told, and its reach allows for it.
FEAT-08.5 — retired — paid: the camera reads the main head's path once for a
kept timeline (`model/headPath.ts`), 0.01 ms a frame in Node at 10,000 stops;
FEAT-06.1 keeps the part still open, for stage 4.

Standards: house conventions (a focused test for the fault mended; 80 characters
for Markdown); JSDoc rules 1 and 2; app opinion (no React in the core or the
player).
**Assumption:** FEAT-06.A9 — two shared files and two of the player's tests join
the paths this stage may change (`src/core/feature/contract.ts`,
`src/player/compose.ts`, `src/player/addedFeatures.test.ts` and
`src/player/cameraModule.test.ts`), by the orchestrator, owner review pending —
undo: take out the member and the composer's line, leave the criterion open and
file wish FEAT-06.6 again.
**Supersedes:** 2026-12-25 — FEAT-06 — The lead stays in view; the owner reviews
A1 to A4
**Deferred:** none

## 2026-12-25 — FEAT-06 — The owner reviews FEAT-06.A5 and A6
**Decision:** The lead kept within 0.6 of the way to the view's edge, but for
where the view is held inside the frame, and "Camera movement" kept with the
camera and flattening preview and video alike, stand as built, because the owner
accepted both by card.
**Rationale:** His answer by card in the chat "Questions walkthrough" on 25 Dec
2026, between about 02:00 and 02:10, word for word as that chat wrote it down:
"Accept all three (Recommended)", on one card that described FEAT-06.A5,
FEAT-06.A6 and FEAT-09.A5. Nothing changes in the module.
**Supersedes:** none
**Reviewed:** FEAT-06.A5, FEAT-06.A6
**Deferred:** none

## 2026-12-25 — FEAT-06 — Stage 1 joins the catalogue, its scenes recorded
**Decision:** The camera is in the catalogue and five scenes of it are recorded
through the composer, so stage 1 is whole; the app still refuses a project that
holds one, because opening added features is FEAT-08's stage 2.
**Rationale:** One line in `src/features/catalogue.ts`, in the commit that holds
the recordings, as FEAT-08's scenes test asks. The editor's catalogue has no
place for an added feature yet: that line is stage 3's.

The scenes (`src/features/camera/scenes.ts`): across, a rest, then up; out of a
corner of the picture; the closest zoom at the fastest speed; a fork whose ways
rejoin; and movement off. The line is hidden in them, since what the camera
does is all in each frame's transform. Read before the commit: in all 39 frames
the lead is on screen, at 16 times and 4 widths a second too; two moments of one
rest draw one view; the picture's corner is not left behind; and with movement
off nothing is transformed. No frame gives a report, and no recording of the
core's changed.

Not proved here: that a still view queues no frame (DEF-44.1), and play at
10,000 stops by CORE-15's method. Both need a project with a camera open in the
app (FEAT-06.7).

Standards: house conventions (a recording is read before it is committed);
JSDoc rules 1 and 2; app opinion (no React in the model).
**Supersedes:** none
**Deferred:** FEAT-06

## 2026-12-25 — FEAT-06 — The lead stays in view; the owner reviews A1 to A4
**Decision:** The camera smooths its view less where it would otherwise lose the
lead, and gains a "Camera movement" setting that shows the whole picture and
keeps every zoom, because the owner chose both by card; FEAT-06.A1, A3 and A4
stand, and A2 is for viewers of a shared page alone.
**Rationale:** A read-only review found that the average trails a steady lead
by 300 ms of its travel at every zoom, while half the view shrinks as 0.5/zoom.
Measured on 25 Dec on a 16:9 picture: at 16 times and the usual speed the lead
was 1.9 half-views away going across and 3.4 going up; at 2 times it was lost
from about 0.9 widths a second across. No test asked that it stay in view; one
does now, over zooms 1.01 to 16 and speeds 0.001 to 4, across, up and aslant.

The owner's answers by card in the chat "Questions walkthrough" on 25 Dec 2026,
by 01:47, word for word as that chat wrote them down. To R6, how to keep a fast
lead in view: "Smooth the view less (Recommended)"; "Only when it would
otherwise lose the lead. Cost: sharper camera movement when zoomed in close or
moving fast." (not chosen: "Let the view run ahead"; "Limit the zoom by
speed"). To R3 and A2, a viewer of a shared page who asks for less motion:
"Whole picture, still (Recommended)". To R7, his own editor: "No, viewers only
(Recommended)"; "Your preview always shows the camera, so it matches your
video. Cost: strong movement in your preview even if your computer asks for
less, and the plan must change, since it says the preview obeys." To R8,
version 3's "Camera movement" switch: "Yes, bring it back (Recommended)"; "You
can make a flat video without losing your zooms. Cost: one more setting." To
R5, the paused preview: "Video's view, with help (Recommended)"; "Hidden parts
show faintly, and a switch shows the whole picture so you can reach every stop."
To A1, A3 and A4: "Accept all three (Recommended)". On the notes the tools do
not count, "Accept all seven (Recommended)": one is that the view may start or
stop a little sharply at the frame's edge, to be judged on screen.

R7 changes nothing in the module, which goes by the wish it is handed; R5 and R7
are in the editor's files (FEAT-06.4, FEAT-06.5).

The rest of the review, mended with it. The main head is read from its own path
(`model/headPath.ts`), set up once for a kept timeline: it is the walk's first
unbroken run of lines, and tests hold it equal to `leadAt` every 10 ms over a
pause, a bend, a fork, a rejoin, a loop and a line that takes no time. One
evaluation in Node at 10,000 stops goes from 23 ms to 0.01, which let the window
be sampled each 10 ms, not 50, so a very fast leg no longer jerks. Where the
route ends at a join, settling counts from the main head's own arrival. An
earlier draw at another size or shape changes nothing (UI-06.11).

A camera just added shows the whole picture until it has a route (FEAT-06.2).

Not held: a background zoom above about 167 per cent makes the view smaller than
the module is told, so a fast lead can still leave it (FEAT-06.6).

Tried in a scratch copy on FEAT-08's composer draft (e36cea6), not committed:
the lead stayed between the middle and 0.6 of the way to the edge at 16 times
and speed 4, with no reports. Planted faults: nine failed a test each; of three
that did not, none could change an answer, and two showed guards not needed,
now gone. Not run: the gate, a browser, Codex.

Standards: house conventions (a focused test for each new part); JSDoc rules 1
and 2; app opinion (no React in the model).
**Assumption:** FEAT-06.A5 — on each axis the lead is kept within 0.6 of the way
from the view's centre to its edge, which leaves room for its head; nearer the
frame's edge the composer holds the view inside the frame (FEAT-08.A2) and the
lead may come closer to the view's edge: 0.76 of the way at the start of the
scene `out-of-a-corner`. On a wide picture at the usual speed the 0.6 is felt
from about 5 times across and 3 up — undo: another share, `LEAD_WITHIN` in
`src/features/camera/model/camera.ts`.
**Assumption:** FEAT-06.A6 — "Camera movement" is kept with the camera and
flattens the preview and the video alike, where v3 kept it with the export —
undo: drop `movement` from the camera and give the export its own switch.
**Supersedes:** 2026-12-24 — FEAT-06 — Stage 1's module: the view follows the
lead
**Reviewed:** FEAT-06.A1, FEAT-06.A2, FEAT-06.A3, FEAT-06.A4
**Deferred:** FEAT-06

## 2026-12-25 — FEAT-10 — The flash bound is held at normal speed only
**Decision:** Stage 1 lands with its effects' timing as built and the flash
bound (WCAG 2.3.2) claimed at normal speed only; the bound at every playback
speed is unfinished, and no screen may add an effect until it is built and
tested; by the orchestrator, owner review pending, because he told it to take
every decision.
**Rationale:** Codex, in the landing's round 1 on 57490e54: the record and the
commit message said that no effect flashes more than three times in any second
at any setting, and the test plays each effect at normal speed. A scene can be
played faster, and its effects then flash faster in real time.

- Reproduced by counting each effect's flashes in a real second at every speed
  offered, 0.25× to 2× on an exported page (`src/exported/words.ts`) and up to
  4× in the preview (`src/editor/transport/transport.ts`). At 2× a 500% ripple
  flashes four times, as does each up to about 660%. At 4× the default, 1000%,
  does, as does each up to about 1,330%. At 1.5× a 500% ripple is at the
  limit, three. A glow flashes once.
- The owner's answer on several effects' flashes together (FEAT-10.A5, wish
  FEAT-10.2) does not cover one effect played faster.
- Nobody can meet it yet: no screen adds an effect. Criterion 6 stays open.
- The claims are corrected where they stood: two entries below, wish FEAT-10.2,
  the item file, the note in `model/settings.ts` and the titles of the flash
  tests in `model/shapes.test.ts`. No assertion is changed.

Standards: WCAG 2.2 (2.3.2, three flashes: met at normal speed only); house
conventions (80 characters for Markdown).
**Assumption:** FEAT-10.A11 — the flash bound in real time at every playback
speed, 2× on an exported page and 4× in the preview, is built and tested before
the stage that lets a person add an effect lands; until then no screen adds one
— undo: let that stage land with the bound at normal speed only, and say so to
the owner as an exception to WCAG 2.3.2.
**Supersedes:** none
**Deferred:** FEAT-10

## 2026-12-25 — FEAT-10 — An effect past 24 hours plays whole
**Decision:** A part that finishes may run up to ten minutes past the last
lead's end, even past 24 hours, so an effect at a late last stop is no longer
cut short; one shared file is added to this stage for it, by the orchestrator,
owner review pending, because the owner told it to take every decision.
**Rationale:** Codex's second reading, of ff76c28f: a lead that starts at
86,398,500 ms and walks for a second reaches a stop whose glow lasts three, and
the scene ended at 86,400,000 ms with the glow still full. `contentEndMs` held
every part to 24 hours (`LIMITS.timeMs`), but not the leads, which may end
later.

- The most is now the later of 24 hours and the last lead's end plus the longest
  pause a stop may have (`LIMITS.pauseMs`). An effect starts as a lead arrives
  and lasts 16 s at most, so none is cut; and a part that would never end is
  still held, so no scene is endless. Animation that cycles is bounded as it
  was.
- This changes one rule of the CORE-02 entry named below, and that for a part
  that finishes only: it said that every time a part reports is held to
  `LIMITS.timeMs`. All else in that entry stands, its bound on animation that
  cycles included (Codex's third reading, of b0c02d0a).
- Written first and seen to fail: Codex's case. Then a glow, a ripple and the
  largest ripple, each on a lead that starts at 24 hours. No earlier test is
  changed.

Standards: house conventions (a focused test for each fault mended; 80
characters for Markdown, for which three headings of this item are shortened);
JSDoc rules 1 and 2.
**Assumption:** FEAT-10.A10 — `src/core/timing/sceneLength.ts` and its test join
the paths this stage may change, as no other writer is at work there — undo: put
the bound back to `LIMITS.timeMs` alone, drop the two tests for it, and keep
Codex's case as a wish.
**Supersedes:** 2026-11-19 — CORE-02 — Geometry, the lead's timing and the
clock: one clock, image widths, a bounded scene length
**Deferred:** none

## 2026-12-25 — FEAT-10 — Stage 1 on FEAT-08 as it landed; waits in bulk
**Decision:** Stage 1 stands on the contract as it landed on main, unchanged by
it; and FEAT-08.A8 stands too, looked at again as its wish asked, because even
the most waits a route can hold leave it a finite length, timed at once.
**Rationale:** FEAT-08.6 asked for a second look when the first feature that
waits lands. The orchestrator accepted A8 saying that no feature on main asks
for waits in bulk. This one can: the route's own effect may be a ripple, and
then every stop but the lead's start waits.

- The most is 10,000 stops at the largest ripple (4000%), 16 s each: measured on
  the composer, the lead takes 44.7 hours and is timed in about 0.1 s. At the
  first size, 4 s each, it takes 11.4 hours; with no ripple, 4.4.
- A length past 24 hours is no new thing: the limit holds the pauses an author
  types and not the time spent moving, so a route could pass it already.
- No wait comes near the 10 minutes FEAT-08 now caps each at, so the cap changes
  nothing here. The four recordings are unchanged on the landed composer.
- Codex's first reading, of 19da440, found nothing that would stop a landing and
  one small point, two fields over 80 characters, now wrapped.

Standards: house conventions (80 characters for Markdown).
**Supersedes:** none
**Deferred:** none

## 2026-12-25 — FEAT-10 — The owner reviews A1 to A7; the file list grows
**Decision:** The owner accepts all seven of stage 1's assumptions as built, and
the item's list of files gains the tests of the two markers files, because he
was asked and chose so.
**Rationale:** His answers by card in the chat "Questions walkthrough" on
2026-12-25, word for word in the lane's
`JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md`, sections 3, 6, 8 and 10.

- A1 and A2, no effect at first and three joining later: "Accept all four
  (Recommended)", on a card shared with FEAT-02.A4 and FEAT-09.A1.
- A3, the wait's switch: "On (Recommended)". Not chosen: "Off".
- A4 (R13), whether a first stop's ripple holds the lead: "No, not the first
  (Recommended)"; the card said "the switch's wording must say so", and it does.
  Not chosen: "Yes, hold it there too".
- A6 (R14), the glow: "Yes, fade right out (Recommended)". Not chosen: "No,
  leave it". The card called it a change; it was built the same night.
- A7 (R15), the two tests: "Yes, add them (Recommended)". Not chosen: "No".
- A5, markers set to never, with v3's extra half second dropped and no limit on
  several effects' flashes together: "Accept all seven (Recommended)". The
  option also said: "overlapping flashes could go above three a second for
  viewers sensitive to flashing". Not chosen: "Accept, but limit flashes". Wish
  FEAT-10.2 stays, for the accessibility work before v4.0.

No code changes: each is as built.
**Reviewed:** FEAT-10.A1, FEAT-10.A2, FEAT-10.A3, FEAT-10.A4, FEAT-10.A5,
FEAT-10.A6, FEAT-10.A7
**Supersedes:** none
**Deferred:** none

## 2026-12-25 — FEAT-10 — A ripple now holds the lead
**Decision:** `rippleWaits` is handed to the contract's member for a wait
(`pauses`), so the lead stays at a rippling stop until its last ring has gone,
in the preview, a video and the exported page alike; stage 1 has all its parts.
**Rationale:** FEAT-08's member, taken in at b7edf5f, fits the feature's side as
it was: a stop takes the longest of its own pause and the waits asked for it,
and the player and the exported page's words time a route by one function. The
type the feature kept for it gives way to the contract's `AddedRouteUntimed`.

- A fourth scene records it, at a stop with no pause of its own: the lead is
  there from the ring's start to 3,990 ms, and on its way by 4,500 ms. The
  other three recordings are unchanged.
- Still to come before the landing: the gate, Codex's review, and FEAT-08's
  stage 1 on main.

Standards: house conventions (a focused test for each new part); JSDoc rules 1
and 2 (every export says why).
**Supersedes:** none
**Deferred:** none
