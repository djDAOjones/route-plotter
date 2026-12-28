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

## 2026-12-28 — PLAN-10 — The seventh slice's owed lines; LAND-01.3 paid
**Decision:** What Codex named when the seventh record slice landed (a0a5f9b) is
put right here or tracked by a line, and the landing tool's mend is taken as
proved on GitHub, because that landing's log shows it finish.
**Rationale:** From `LAND-plan-10-record-7.log` in the lane folder.
- LAND-01.3 — retired — paid: the log says pull request 318 "is closed already",
  then that PLAN-10 landed as a0a5f9b, the branch gone, the worktree detached at
  origin's main, and "land exit 0".
- PLAN-10.7 — retired — paid by this slice's entries under FEAT-10 and CORE-24.
  Two places had disagreed on which slice it waited for; it was this one.

The other limits, on entries of 28 Dec:
- "A writer reads its own context after each part" says the writer's commit was
  unchanged afterwards. That held when the writer stopped, no longer: 75f35540
  became 3d7827ce at 02:51 on 28 Dec, with `tests/a11y/project.mjs` changed.
- The same entry points to an incident under CORE-11 not yet written: CORE-11.7.
- It does not say which Codex rule the owner accepted with it. It is MODEL-01's
  "A changed ground sends a grade A decision to Codex": PLAN-10.10.
- "Whose the two usage limits are" gives no words for the 60% rule staying. The
  lane's file, section 16, a summary of the card: "The card said the other
  limits stay: nothing new starts and the owner is asked if Fable passes 60%".
- "A home-folder path reached the public record" makes the decision of 2 Oct a
  project-wide habit. It concerned the generated settings alone, and absolute
  paths were added after it.
- That entry's search lists file names, so it cannot show a new match in a file
  that already had one, nor read a commit message: PLAN-10.11.
- It names Codex's read of the seventh slice's brief without its outcome:
  `CODEX-DECISION-decisions-b16-r1.md`, gpt-6.3-astra at max, D1, "CHANGE",
  every correction taken; the path left unchanged, as Codex ruled.
- The lines past 80 characters: PLAN-10.4.
Undo: none needed; corrections of fact.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — FEAT-08 — Stage 2 waits for two named stages
**Decision:** FEAT-08's stage 2 starts once FEAT-10's stage 1b and CORE-24's
last stage, stage 5, are on main, because those now build the two things the
owner said it waits for.
**Rationale:** "Stage 2 waits for the fast ripple and the shared limit", of 27
Dec, left open which item or stage builds the limit. Nothing in it changes; this
names the builders. FEAT-08's Now says so, since `tools/brief.mjs` prints that
part into the stage's brief.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-10, CORE-24

## 2026-12-28 — CORE-24 — Protected above double speed and after jumps
**Decision:** The limit also covers play above double speed, dragging and
jumping: the picture may then be held or shown without added features, a narrow
exception to the brief's rule on what a frame depends on, because the owner
chose it by card.
**Rationale:** His card of 27 Dec 2026, by 20:39, as it was written down
(section 17 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Yes, protect those too
(Recommended)", its text "Cost: the exception to your brief, and authors
skimming at 4x won't see areas and effects." (not chosen: "Don't limit
dragging"; "Full limit up to 4x").
- The file's summary of the card, not its text: it named the exception to
  `project/brief.md` (a frame may also depend on what was just shown); it said
  that a reveal keeps its cover and never shows the whole picture, and that
  ordinary play up to double speed still matches in preview, video and page. The
  file adds that he has therefore accepted that narrow exception.
- The exception. The brief has the scene a pure function of (timelineMs,
  projectState, seed). Ordinary play in one direction at up to 2× keeps those
  three inputs. Fast play, drags, jumps, reversals and edits may hold the
  picture or show it without added features.
- Whose. The protection above double speed and of dragging and jumping, its cost
  and the reveal's cover are the owner's. How reversals and edits are treated,
  the second for which the still form is held, and the one allowance are the
  settled plan's, by the orchestrator; CORE-24's stage 1 settles them.
- The claim, no wider: the preview, a video and an exported page show the same
  thing at the same moment in ordinary play up to 2×. So above 2× the preview no
  longer shows what a video shows, which qualifies his reason of 26 Dec for the
  preview's exception to WCAG 2.3.3; that exception stands.
- `project/brief.md` is unchanged here: CORE-24.2.
Undo: record dragging and jumping as an exception, the person's own hand; or
build the schedule for 4×.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — CORE-24 — At the limit a sequence softens, never slows
**Decision:** Where added features would flash more than three times in a
second, they soften and run together; the lead is not slowed and no scene gets
longer, because the owner chose it by card.
**Rationale:** His card of 27 Dec 2026, by 20:39, as it was written down
(section 17 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Soften it (Recommended)", its text
"Timing stays exactly as the author set it, and no scene gets longer. Cost: in
very quick sequences, separate flashes run together." (not chosen: "Slow the
lead instead").
- It settles what "The owner wants one shared limit on flashing" (26 Dec) left
  open, how a sequence is slowed or softened. His earlier cards had said "slower
  or softer"; this narrows them to softer.
- An author whose sequence is softened should be told. That note has no home
  until FEAT-08's stage 3 brings the panels: CORE-24.1.
Undo: his word.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Assumption:** CORE-24.A1 — until FEAT-08's stage 3 brings the panels, nothing
tells an author that the limit has softened a sequence; a temporary omission, by
the orchestrator, owner review pending — undo: hold CORE-24's last stage until
the note can be shown.
**Supersedes:** none
**Deferred:** CORE-24

## 2026-12-28 — FEAT-10 — Every ripple has three rings, in the same total time
**Decision:** FEAT-10 gains stage 1b, "Keep a fast ripple within the flash
limit", before its stage 2: every ripple, at every size, has three slower rings
in the time its four take today, because the owner chose it by card.
**Rationale:** His card of 27 Dec 2026, by 20:39, as it was written down
(section 17 of the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the
session writing this did not see the card): "Three rings (Recommended)", its
text "Every ripple gets three slower rings. Cost: ripples no longer look exactly
as they did in version 3, even at normal speed." (not chosen: "Keep four
rings"). The file's summary adds that the card said stops and scene lengths do
not change, and that a moving camera and going back over a ripple are the shared
limit's.
- The claim, no wider: three rings bound one ripple played straight through with
  the view fixed. The rest is CORE-24's.
- The time is kept, not the code as it is: `rippleMs`
  (`src/features/arrival-effects/model/shapes.ts`) multiplies one ring's time by
  the count of rings, so changing the count alone would shorten every ripple.
  The stage makes the total time a value of its own.
- Version 3's look: the item's intent brings v3's ripple, and no criterion names
  its rings. His answer accepts the difference; no criterion is reworded.
- FEAT-10.4 stays open until the stage proves it, and FEAT-10.5 now asks for
  three rings.
Undo: four rings again, the shortest ripples lasting longer.
Standards: WCAG 2.2 (2.3.2, three flashes: one effect meets it at normal speed
only, as before); record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** FEAT-10

## 2026-12-28 — PLAN-10 — One shared limit on flashing joins Phase 8 as CORE-24
**Decision:** The shared limit on flashing over areas, effects and reveals
becomes the item CORE-24, first in Phase 8's queue and opening at Scoping,
because FEAT-08's stage 2 waits for it by the owner's answer and no item held
it; by the orchestrator, owner review pending.
**Rationale:** Phase 8, since what it limits are that phase's features and what
waits for it is that phase's stage. The findings it answers, each on record:
- FEAT-02.2 — promoted to CORE-24 — nothing holds several areas to three flashes
  a second (WCAG 2.3.2): five in the first second at normal speed, nine at 2×.
- FEAT-03.6 — promoted to CORE-24 — nothing holds a reveal to it: four in a
  second, seven at 2×.
- FEAT-10.2 — promoted to CORE-24 — nothing bounds effects over one another.
Their deadline moves with them: built before an area, an effect or a reveal can
reach a viewer by any route.
- The direction: a schedule prepared when the scene is built, not a guard that
  compares the frames shown. The guard would keep state against the brief's
  mandate, count a moving camera as flashing, and could only hold or skip.
- How it was made, as the model policy's Scoping row asks. Two drafts written
  unread of each other: the orchestrator's (Claude Fable 5.2) and Codex's, whose
  foot says "GPT-6-based Codex", its effort "not exposed to me". The differences
  were settled in writing. Codex reviewed that in two rounds, each foot saying
  gpt-6-astra at max: 3 agree, 4 change, 1 disagree; then 5, 3 and 0. Every
  change was taken. The files are in the lane folder, `*flash-limit*` and
  `CODEX-DECISION-plan-flash-r1.md` and `-r2.md`; the item carries what a
  builder needs of them.
- The limit of the proof: counting events stands in for flashing. No validated
  flash analyser is used, and WCAG 2.3.2 stays unverified beyond the evidence.
- What stands: the author's preview moving under reduced motion (2.3.3), and a
  shared page's viewer who asks for less motion being spared (FEAT-08, 26 Dec).
- Deferred: the ripple's own repair, which needs nothing shared, to FEAT-10's
  stage 1b, built first; the note to the author, CORE-24.1; the brief's
  sentence, CORE-24.2.
- The authority to plan and execute is the owner's instruction of 24 Dec, quoted
  in "Phase 8, features as modules, opens beside Phase 7"
  (`project/decisions-2026-12.md`).
- This slice's brief was hand-written, and Codex read it first
  (`CODEX-DECISION-decisions-b17-r1.md` in the lane folder, gpt-6.3-astra at
  max): D1, "CHANGE", its corrections put into the brief.
Undo: take the item out and file the three wishes again. Of the entry superseded
only the list of items changes, by CORE-24 added; MODEL-01 has shipped since.
Standards: WCAG 2.2 (2.3.2, three flashes: not met where several overlap, and
not claimed); record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-27 — PLAN-10 — The second model's name joins Phase 8 as
MODEL-01
**Items:** CORE-24, FEAT-08, LAND-01, MODEL-01, CORE-11, FEAT-04, FEAT-09,
FEAT-10, FEAT-03, FEAT-06, FEAT-02, STACK-10, FEAT-01, CORE-22, CORE-23,
FEAT-05, FEAT-07
**Deferred:** CORE-24, FEAT-10

## 2026-12-28 — PLAN-10 — Whose the two usage limits are
**Decision:** Of the two limits the waiting entry calls the owner's, stopping at
85% of the week is his; that nothing new starts once Fable alone passes 60%
began as the orchestrator's own addition, because the record of 25 Dec says so.
**Rationale:** Codex named it at the sixth record slice's landing.
- PLAN-10's entry of 25 Dec that holds "Carry on now", in
  `project/decisions-2026-12.md`, quotes his card: "Restarts at once and stops
  at 85% of the week." It lists the 60% rule among "The orchestrator's own
  additions to his word, owner review pending".
- His card of 27 Dec, by 17:44 (section 16 of the lane's
  JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session writing this
  did not see it), then named the 60% rule among the limits that stay.
- Of the entry superseded only that one attribution is replaced; the rest of it
  stands. This entry says where each limit came from, not what either is today.
Undo: none needed; a correction of fact.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-28 — PLAN-10 — The orchestrator waits inside the owner's
turn
**Deferred:** none

## 2026-12-28 — PLAN-10 — A writer reads its own context after each part
**Decision:** Every writer's brief tells it to read its own context with the
app's usage tool after each part and to hand over at 170,000 tokens, because one
went far past its line without seeing it; the orchestrator's rule, accepted by
the owner by card.
**Rationale:** On 27 Dec 2026 a writer of CORE-11's stage 2 was seen at 306,168
tokens, past the 200,000 its brief gave it and the profile's Session line of
300k. It had not noticed.
- Its commit was unchanged afterwards. Whether the commit came before the line
  was crossed is not shown.
- The incident itself is recorded under CORE-11, at that stage's close.
- The two writers since then read 173,996 (the sixth record slice) and 173,346
  (CORE-11's mends).
- His card of 28 Dec 2026, by 03:00, on two of the orchestrator's working rules,
  this one among them, as it was written down (section 18 of the lane's
  JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md; the session writing this
  did not see it): "Accept both (Recommended)", its text "Fewer slips like these
  two. Cost: an extra Codex read now and then, and more handovers between writer
  chats." (not chosen: "Only the Codex re-read"; "Only the writer limit").
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — A home-folder path reached the public record
**Decision:** The path stays as it is until the owner allows a landed entry to
be edited; from now `~/` stands for the home folder in every tracked file,
commit message and pull request, and the whole staged tree is searched before
every landing, because this repository is public; by the orchestrator, owner
review pending.
**Rationale:** Codex named it at the sixth record slice's landing.
- What is exposed: the absolute path of a folder in the owner's home folder,
  account name included, in his typed line of 28 Dec, 02:24, as the entry "The
  orchestrator waits inside the owner's turn" quotes it. The orchestrator had
  told that slice to quote the line word for word.
- It reached main in 747e3430. It is the first path of that account in the
  tracked files, and git's history keeps it, since history is not rewritten.
- The project has written the home directory as `~/` since its decision of
  2 Oct 2026, for the same reason.
- Shortening it to `~/` at the head of main waits for his one-off exception to
  the rule against editing old entries: PLAN-10.8.
- The search is `git grep --cached -l -F '/Users/' --`, with no exclusions, new
  matches told from old ones. The older matches: PLAN-10.9.
- The owner's typed words are kept whole in the lane folder, and a shortened
  copy says that it is shortened.

Also from that landing's report, and on this slice:
- "Record slices may run on a hand-written brief" says that Codex read the sixth
  slice's brief first, and names no report. It is
  `CODEX-DECISION-decisions-b15-r1.md` in the lane folder, 28 Dec 2026,
  gpt-6.3-astra at max: D1, "CHANGE", every correction taken into
  `BRIEF-plan-10-record-6.md` before the writer started.
- This slice's brief was hand-written too, and Codex read it first:
  `CODEX-DECISION-decisions-b16-r1.md`, the same day, model and effort.
- The sixth slice's commit message gives the gate's end as 02:46:44 GMT; the
  tool recorded it at 02:46:03, the later time being when the orchestrator's
  runner finished, so writers are now given the tool's recorded time.
Undo: for the rule, the owner's word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — How pull request 315 reached main; lines paid
**Decision:** Pull request 315 stands on main as merged, outside the landing
tool and with no second model's check before it, because its three dates are
right and Codex, reading it afterwards, found nothing that would stop a landing;
by the orchestrator, owner review pending.
**Rationale:** Read in git and in the lane's files, times GMT.
- Its three commits (25ab6261, 927f468d, 46019211) put right the done dates of
  CORE-19, CORE-20 and CORE-21 to the day each landed. The owner's chat
  "Progress page stuck items" merged it at 18:41 on 27 Dec 2026 (a4b8c0d3, a
  merge commit), not through `tools/land.mjs`, which `verbs/close.md` asks for.
- Whose word, as each commit quotes him: he asked "are the dates accurate?",
  and to the three dates put to him, "Correct and publish". Neither the
  orchestrator nor the session writing this saw that chat.
- Codex read it after the merge (`CODEX-done-dates-a4b8c0d3.md` in the lane
  folder): "Verdict: nothing that would stop a landing", three things to mend:
  - the published page still showed the old dates: it was generated again as
    4.0.0-preview.75 (fec87061) and shows the three;
  - the check was skipped: this entry accounts for it. Each commit says
    "Checked: none — skipped — record only, one date corrected; the owner
    ordered the merge", with no `<step>:` as `project/model-policy.md` asks. The
    right form is "Checked: none — skipped — Record-only: one date corrected;
    the owner ordered the merge". A commit's message cannot be changed;
  - the commits name claude-opus-5-6 without its effort. The app's record of
    that chat showed xhigh when the orchestrator read it on 27 Dec; whether it
    was so at each commit is not shown.

Lines this slice pays, each in the item it names:
LAND-01.4 — retired — paid: both criteria ticked, their evidence in a note.
CORE-21.1 — retired — paid: the item says the report is not to be had.
CORE-19.10 — retired — paid: a dated account under each of the four items.
CORE-19.11 — retired — paid: the effort, as far as shown, in the same notes.
CORE-19.12 — retired — paid: his acceptance of A18 to A20 is in the item.
CORE-20.9 — retired — paid: his acceptance of A25 to A27 is in the item.
CORE-21.2 — retired — paid: his acceptance of A1 to A5 is in the item.
CORE-08.30 — retired — paid: the right form is in a note in the item.
Undo: none needed; the dates are right.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — MODEL-01 — A changed ground sends a grade A decision to Codex
**Decision:** When a fact changes what a grade A decision rests on, the
orchestrator stops and has Codex read that one decision before going on, because
with MODEL-01 it did not; the orchestrator's own rule, owner review pending.
**Rationale:** The lane's `DECISIONS-LOG.md`, grade A, 27 Dec 2026, 19:06.
- Its grade A decisions are to be read by Codex before it acts. MODEL-01's
  writer found the owner's card of 8 Dec, so keeping the change became a new
  grade A decision. The orchestrator let the writer commit at 18:49 and took the
  change to pull request 316 before Codex had read that decision. Codex read it
  afterwards and agreed that the pull request should stand for his informed
  merge. Nothing had merged.
- The rule, in the log's words: "From now, when a fact changes what a grade A
  decision rests on, I stop and have Codex read that one decision before going
  on."
Undo: for the departure, none needed; for the rule, the owner's word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — MODEL-01 — Open items' check lines name the new second model
**Decision:** From 12f52d61 the check is by the model the rules file names, so
the unticked check line of nineteen open items now names `gpt-6.3-astra`; stages
landed before it were checked by the model the rules named then, and stand; by
the orchestrator, at Codex's asking, owner review pending.
**Rationale:** Codex named it at MODEL-01's landing: a check on the new model
cannot meet a criterion that asks for the old one.
- Changed, that one criterion alone, wrapped within 80 characters: A11Y-03,
  CORE-07, CORE-08, CORE-10, CORE-11, CORE-22, CORE-23, EX-01, FEAT-01 to
  FEAT-10 and PRESET-01. PROG-02 has shipped and keeps its line.
- `node --test scripts/publish-progress.test.mjs`: 30 of 30 pass. That test
  knows a leaked check line by the old model's name (MODEL-01.1, still open), so
  the progress data was read as well, built from this slice's files by
  `scripts/publish-progress.mjs` into a folder outside the repository: no item
  shows the check line, and all nineteen have it among their hidden ones.
Undo: put the old name back in the nineteen lines.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — MODEL-01 — The owner's merge replaces his choice of 8 December
**Decision:** The second model is `gpt-6.3-astra` in place of the `gpt-6-astra`
the owner chose on 8 Dec, because he merged pull request 316 himself, told by
card that it replaces that choice; the client, codex, and the effort, max, stand
as he chose them.
**Rationale:** His card of 27 Dec 2026, by 20:39, word for word as it was
written down (the lane's JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md,
section 17; the session writing this did not see it): "Yes, I'll merge it
(Recommended)", its text "The rules then match the policy, and landings start
again." (not chosen: "Keep my 8 December choice").
- He merged it at 02:21 GMT on 28 Dec 2026 as 12f52d61, one squashed commit. Its
  tree, 77556bea, is that of 13b475f8, which Codex had approved.
- The merge commit's `Checked:` line says "not yet read", because the tool stops
  for the owner before it writes the approval. The verdict: Codex gpt-6.3-astra
  at max, round 1 of 7, on 13b475f8: "Verdict: approve", "Floor: yes".
- "The second model's line follows the model policy", of 27 Dec, says that this
  replaces the choice but names only PLAN-10 on its Supersedes line; this entry
  gives the missing link. Of REFRESH-512's entry only the choice of model is
  replaced.
Undo: put the old name back by a pull request that he merges.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-08 — REFRESH-512 — Configured as canon asks: the second
check pinned to Codex gpt-6-astra at max effort, the Next review held, the
settings kept until canon's next patch
**Deferred:** none

## 2026-12-28 — PLAN-10 — Record slices may run on a hand-written brief
**Decision:** This record slice and later ones may use a brief written by hand
without asking the owner, as long as only records change and Codex checks the
brief first, because he answered so by card.
**Rationale:** His card of 27 Dec 2026, by 17:44, the label chosen, word for
word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 16; the session
writing this did not see the cards):
"Accept both, and future ones (Recommended)", its text "Later record updates may
also use a hand-written brief without coming back to you, as long as only
records change and Codex checks the brief first. Cost: you see those in the log
rather than being asked." (not chosen: "Accept both, this time only"; "Undo one
or both"). The card said that he still merges MODEL-01 himself.
- The two he accepts, both of 27 Dec: "A fifth record slice on a hand-written
  brief", whose review was pending; and, in "The second model's line follows the
  model policy", that MODEL-01's own check ran on `gpt-6.3-astra`. These are his
  own reviews; no Reviewed line, since that field takes an assumption's id.
- Of the entry superseded only one restriction is replaced, that the exception
  covered that slice alone. Codex read this slice's brief before it started.
- By card in the same round, "Yes, remove it (Recommended)": the folder
  `route-plotter-wt-closes` on this Mac was removed at 17:45 that day.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** 2026-12-27 — PLAN-10 — A fifth record slice on a hand-written
brief
**Deferred:** none

## 2026-12-28 — PLAN-10 — The orchestrator's chat is carried on when it fills
**Decision:** When the orchestrator's chat fills up it goes on in the same chat,
its notes brought up to date and read again, and asks for a new chat only if it
finds it has lost track, because the owner answered so by card.
**Rationale:** His card of 27 Dec 2026, by 17:44, the label chosen, word for
word (the same file and section as the entry above; the session writing this did
not see the cards): "Carry on in the same chat (Recommended)", its text "It
brings its notes up to date, lets the app shorten the chat, re-reads the notes
and goes on. It asks for a new chat only if it finds it has lost track. Cost:
each step in a fuller chat uses more, and some detail that isn't in the notes
can be lost." (not chosen: "Keep asking for a new chat").
- It departs, for this orchestrator, from `verbs/orchestrate.md`, rule 7, in one
  thing: asking him to open a successor, at a phase's close, past 175k tokens
  before a long wait and at the Session line.
- Everything else stands: the notes and the verb read on every wake, before each
  start and after a compaction; reports checked at source; and the whole of "A
  record writer worked past its context line", of 27 Dec, which is about
  writers.
- The verb and the profile are not changed: PLAN-10.6.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

## 2026-12-28 — PLAN-10 — The orchestrator waits inside the owner's turn
**Decision:** The orchestrator waits inside the owner's turn for a piece it
expects to take under an hour, then starts the next itself, and ends its turn
for longer ones, because the owner answered so by card; his limits on usage
stand.
**Rationale:** His card of 27 Dec 2026, by 17:44, the label chosen, word for
word as it was written down (the lane's
JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md, section 16; the session
writing this did not see the cards):
"Yes, for up to an hour (Recommended)", its text "It waits for pieces it expects
to take under an hour, then starts the next one itself. For longer ones it ends
its turn as now. Cost: about 1 point an hour while waiting, so Fable's 60% point
comes sooner." (not chosen: "Yes, however long it takes"; "No, keep ending the
turn").
- Until then it ended its turn rather than wait. That rule lived in the lane's
  log (grade A, 25 Dec 2026, 14:07) and in his standing prompt, not in a
  decision here, so nothing is superseded.
- His typed lines in the orchestrator's chat, from the lane's OWNER-WORDS files.
  27 Dec 2026, 18:41: "Carry on in this chat; I am not opening a successor. My
  latest answers are in section 16 of
  JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md: wait inside this turn for
  pieces you expect to take under an hour, then start the next one yourself;
  when this chat fills up, update your notes, let the app shorten it, re-read
  them and go on. Start with MODEL-01." 28 Dec, 02:24: "Pull request 316 is
  merged and checked. My latest answers are in section 17 of
  /Users/jen/Developer/route-plotter-lane/JOE-ANSWERS-2026-12-25-questions-walkthrough-2.md.
  Re-read your notes, then carry on: start the record slice, then CORE-11's
  writer. Your last slices took under 20 minutes, so wait inside this turn for
  each one and start the next yourself."
- 28 Dec, about 02:26: "will you be able to develop through the night? you have
  my permission and I am going to bed. act on your reccomendation when questions
  arise, raise them, and I'll check / verify answers in the morning. crack on as
  best you can". It changes no limit he set by card: building stops at 85% of
  the week, and nothing new starts once Fable alone passes 60%.
- Section 17 also holds three answers of his on flashing. They are in force from
  his answer; the next record slice writes them with the plan they answer:
  PLAN-10.7.
Undo: his word.
Standards: record-only; house conventions, 80 characters.
**Supersedes:** none
**Deferred:** none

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
