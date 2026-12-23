# CORE-09 — Autosave and recovery in v4's own storage

## Intent

v3's browser autosaves stay untouched (Q8). This item gives v4 autosave and recovery of its own, under names that cannot collide with v2's or v3's on the shared github.io origin (the plan's §11).

## Acceptance criteria

- [x] v4 autosaves to IndexedDB under names that do not begin `routePlotter_`, with its own image store and lock names; it never reads, changes or deletes v3's keys and never calls `localStorage.clear()`.
- [x] A Web Lock keeps two tabs from writing over each other (DEF-28.1); a session that cannot be restored is kept and offered.
- [x] Every saved setting autosaves and marks the project changed (DEF-66); recovery holds only fields the schema names (INTAKE.13).
- [x] It changes only these paths: src/adapters/storage/**, src/editor/recovery/**, and, by D327, vite.config.mjs (its one test line for src/adapters/storage/), src/editor/store/store.ts, src/editor/App.tsx and tests/a11y/; and, by the owner's answer of 2026-12-10, src/editor/shell/session.ts for its one line `opened: () => opener.opened() + pageOffer.restored()` and its import; and, by the owner's answer of 2026-12-17, "Add it and close (Recommended)", src/editor/store/store.test.ts for stage 3's tests of an Open as changed.
- [x] A test seeds v3's storage names (its routePlotter_ keys, its image database and lock names) before v4 runs, and finds every one byte for byte unchanged afterwards.
- [x] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
- [x] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [x] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: storage for saved sessions, kept apart from version 3's
- [x] Stage 2: every change saved automatically, pictures included
- [x] Stage 3: an unsaved session offered back when the editor opens

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-17

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §11, §15, §16, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "Leave them alone" (Q8). He left the reading "v4 has its own storage" unticked (P6), so it is round 1's third question. Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A15 (the plan's §18; the night's decisions list).
- 2026-11-19 — The owner answered the plan's round 1, Q3 (v4's browser storage, A15; `reviews/v4-plan-question-round-answers-2026-11-19.md`), verbatim: "open to reccomendation but no backwards compatibility needed". Read by PLAN-6 of 2026-11-19, a reading his to correct: the recommended option stands, and v4 need not read, import or migrate v3's browser autosaves; this item's check that no v3 key is read, written or deleted stands. It is not read as changing A13 (older v4 files keep opening), which he was not asked about.
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-12-04 — Started now by D326. Stage 1, the storage adapter, nothing on screen: `src/adapters/storage/` keeps v4's sessions in one IndexedDB database, `route-plotter-v4.recovery`, with its own `sessions` and `images` stores and Web Locks named `route-plotter-v4.recovery:<session>`; each tab writes only its own session and holds its lock while open, so no other tab offers, restores, writes or discards it (DEF-28.1); a record is the project file Save writes, read back through Open, so a field the schema does not name never enters and a record holding one is refused (INTAKE.13); a record that cannot be restored or read is kept and offered with its reason, deleted only by Discard; it never opens another database, asks for another lock or touches `localStorage`, tested with v3's names seeded in stand-ins. No criterion is wholly met yet: the real-browser v3 guard, autosave (DEF-66), the offer on screen and TST-05.1 are stages 2 and 3.
- 2026-12-04 — D327 widens the paths criterion (fourth) to add `vite.config.mjs` for the one Vitest include line that runs `src/adapters/storage/`'s tests in CI, `src/editor/store/store.ts` and `src/editor/App.tsx` for stage 2, and `tests/a11y/` for stage 3's real-browser v3 guard; the line is in with stage 1.
- 2026-12-04 — Codex 251's changes on stage 1 (sub-chat 255): start, write, restore and stop take turns, so a write finishes in the session it began in, under its lock, and in the order asked; a record whose read is rejected, or whose lock the browser refuses, is offered as kept with words a user can read and the listing goes on; a refused lock answers in words and changes nothing; the v3 guard seeds v3's held image locks and finds them still held and never asked for.
- 2026-12-05 — Stage 2 (sub-chat 257): every step the store makes, undoes or redoes (each saved setting is a command) marks the project changed and schedules one write of the tab's session, 1 s after the last step (`src/editor/recovery/autosave.ts`, through the store's one new subscription, `heed`, D327); a save to file or an Open clears the mark; a write that fails is said in words and the mark stays; stopping ends the timer and lets the session go; it starts with the editor in `App.tsx`, nothing on screen. Measured: a 16 MB picture makes each write take about 0.9 s (Node, Intel Xeon W-3223: Save's compression 0.89 to 0.97 s, the copy into the store 5 ms), so slow; images stay in the session record in this stage, and moving them to the `images` store is weighed in FINDING-257. Criterion 3 is ticked: every setting is changed by a store command, and autosave hears every step whatever the command, so each autosaves and marks the project changed; stage 1 keeps the record to what the schema names. Save to file, which clears the mark through `saved()`, is not built yet; stage 3 shows the mark.
- 2026-12-05 — Stage 2b (sub-chat 260, D331): a session's record holds project.json alone, with each picture's SHA-256 and file name; pictures go to the `images` store, per session, only when the session does not hold them; restore and offers rebuild the file and read it back through Open; a missing or changed picture keeps the session, with words; Discard deletes its pictures. One 16 MB picture, 257's probe on this Mac: Save 871–1,056 ms (as before, ~0.9 s a write); now 55–115 ms for the first write, 46–68 ms for an unchanged one.
- 2026-12-08 — Stage 2b reviewed before its second check (sub-chat 262, CORE-09.A1 under D331): main merged in; four faults in the pictures' clearing mended, each with a test red alone under a plant: a listing was lost when the browser refused the clearing of unclaimed pictures; a write answered as failed, and Discard rejected, after the record was already in or gone, because clearing the pictures failed; and pictures a tab closed mid-write left under a session that has a record were never deleted until Discard. Weighed and left: a project whose pictures and routes together pass 50 MB even compressed would autosave yet not restore (Save refuses it); the format's limits (40 MB of pictures, 15 MB of project.json) do not reach it in practice.
- 2026-12-08 — Codex's uncounted pre-check of stage 2b (gpt-6.2-sol, read-only; lane `CODEX-262-s2b-precheck.txt`), three changes made as CORE-09.A2, each with a test red alone under a plant: a picture found under its key is read once before it is trusted, and written again if its bytes are not its hash's; a write refused part-way (no room, say) leaves none of its own pictures behind; a record whose stored file names repeat or name project.json is kept, never opened. Left, with reasons in the lane's HANDOVER-262-core-09-s2b.md: the 50 MB compressed-size parity with Save, the loose match of keys in v4's own `images` store, and stage 1's rejections from the session listing and the record's delete.
- 2026-12-08 — Stage 3's offer built unmounted (sub-chat 265, CORE-09.A3 to A6 under D331): `src/editor/recovery/offerLogic.ts` lists the sessions no live tab holds without holding up the editor, says it is looking after 1 s, and offers each with Restore, Keep for later and Discard, which asks first; a rejected listing or discard is said in words that say what next; Restore writes the tab's changes into its own session first (`autosave.still`), puts the project in the editor as Open does and seeks to the end (TST-05.1, in Node on the real store and transport), and one that fails half-way gives the session back; a session another tab takes meanwhile leaves the list; `Offer.tsx` draws it with Carbon's buttons and the kit's dialog. In `autosave.ts` a listener that throws no longer rejects the chain of writes. Thirteen plants, each red alone (lane `PROBE-265/plants/RESULTS.txt`). Not done: the mount in `App.tsx`, the accessibility entries and journey, criterion 5's real-browser guard, and every check that needs a page (focus, Escape, forced colours, 320 px, targets, contrast).
- 2026-12-08 — A restored project counts as changed (sub-chat 267, CORE-09.A7; the owner's "Restored counts as changed (Recommended)" of FINDING-265 item 1): `takeInto` opens it with the store's new `{ changed: true }`, so Open asks "Replace your route?" before replacing a route no file holds, and autosave's mark is set with no write timed; a restore is no step to undo; Open answered yes clears both; a refused restore changes nothing. Five tests on the real store, autosave and opener, three on the store; ten plants, each red (the lane's PROBE-267 plants, their RESULTS.txt). The mark is still drawn nowhere (FINDING-265 item 3).
- 2026-12-09 — Autosave's problem drawn and said, unmounted (sub-chat 274, CORE-09.A8; FINDING-265 item 3): `AutosaveNotice` (`Notice.tsx`) draws `autosave.read().problem` as an inline error notification with no live role and no close, gone when it clears; `sayAutosaveProblems` (`noticeLogic.ts`) says it once through the queue, again only for different words or after a clear. Seven tests on the real autosave; twenty plants, each red alone (the lane's PROBE-274 plants, their RESULTS.txt). Left for the mount: the offer's refusal `OFFER_WORDS.unkept(problem)` repeats the same words after the notice when a write fails during Restore; `AUTOSAVE_WORDS.notKept(...)` names no next step and stands for the page's life, until Save to file exists to name; contrast, forced colours and what a screen reader hears need a page.
- 2026-12-09 — A named limit of stage 2b, from Codex gpt-6-astra at #228's round 1 (`src/adapters/storage/recovery.ts`, its line 339): a picture's trust is kept per session ID, so it survives `stop()` then `start()` of the same session ID; with the picture altered out of band between them, a write succeeds and a restore fails. The browser entry does not use that sequence (each page takes a new ID).
- 2026-12-10 — Stage 3 mounted (sub-chat 275, CORE-09.A9 to A29 in the entry of 2026-12-10; `bc3fb72`, `816c75b`, `32dec00`): `src/editor/recovery/pageRecovery.ts` makes the recovery, session id, autosave, offer and saying once for the page's life, and `App.tsx` draws autosave's notice then the offer after Open's notice; a restore counts as an Open on the timeline by one line and its import in `src/editor/shell/session.ts`; the offer's three states and three journeys, its look at 7.79:1, autosave's notice in paired forced colours, and criterion 5's journey (every v3 name byte for byte unchanged while open, after a reload and after leaving), each with plants red alone (the lane's PROBE-275). Left: the drive records criterion 4's widening for that line (FINDING-265 item 2's recommendation); FINDING-275, Open's notice in dark forced colours, the owner's; not for landing before CORE-12 stage 3 is on main.
- 2026-12-10 — The offer's paragraphs are held to 45ch, not 60ch (sub-chat 276, `55f1829`): 60ch of IBM Plex Sans held about 85 characters a line of the long paragraph, over the text-blocks check's 80; 45ch holds 64, and 45 to 67 in six other fonts (the lane's PROBE-276); CORE-09.A16's 60ch reads 45ch from here.
- 2026-12-10 — Criterion 4 widened by `src/editor/shell/session.ts`'s one line and its import (FINDING-265 item 2, option a), on the owner's answer of 2026-12-10: "Widen it, recorded (Recommended)"; main at `ad2abaa` merged into `core-09/stage-3` by drive 5, CORE-12 stage 3's code taken as its final head `f924cdf` has it.
- 2026-12-10 — Codex round 1 (revise) mended (sub-chat 277): Restore holds the editor by the store's gesture, CORE-12's held edit, from before it begins until it ends, on the owner's answer of 2026-12-10: "Lock editing during Restore (Recommended)" (`offerLogic.ts` point 4); an edit, Undo or Redo meanwhile is refused with the store's `gesture-open`, worded "Another change is in progress. Finish it, then try again."; a change already held refuses the Restore in those words; an Open meanwhile ends the hold and the Restore restores nothing. Proved in `offerLogic.test.ts` by Codex's case, Hold at end 7 s to 8 s while Restore runs, each red without the mend. The scene panel's slider still drops the refusal's words (CORE-12.9). Also mended: a saved time no date can hold (`1e20`) is "time not known"; the three doc comments; the stale "unmounted" headers; stage 3's own files wrapped to 120. Recorded as CORE-09.1 to CORE-09.5.
- 2026-12-10 — Stage 3 landed as `6365d64` (#244) by `tools/land.mjs`, Codex gpt-6-astra (max) round 2 of 7: "Verdict: approve", Floor: no, no blocking finding. Its named limits not already in the record are wishes CORE-09.6 to CORE-09.9; the rest were already wishes (CORE-09.1 to .5, CORE-12.9) or assumptions (A9, A12 to A14, A24, A27, A30) or the Restore hold's entry. Before it, the gate's held state could not flip the Background switch under the hold, so its state-cue check looks in the offer alone, on the owner's "(a) Check only the offer (Recommended)" (CORE-09.A30).
- 2026-12-17 — Closed in the record, record only, on a branch cut from CORE-12
  stage 6's `bb4a30a` (#266). Criterion 4 widened by
  `src/editor/store/store.test.ts`, the one file outside its list in the four
  landings (`898663e` #224, `449bc5c` #225, `f4c5381` #228, `6365d64` #244; 43
  lines in `6365d64`, the describe now at its line 644), on the owner's answer
  by card to the lead chat, by 01:40 UTC 17 Dec 2026, verbatim: "Add it and
  close (Recommended)"; the option he picked said the close is record only and
  lands after #266 with Codex's review. That answer and the earlier ones quoted
  above are his instructions in force. The evidence, read at `bb4a30a`: criteria
  1 and 5, `src/adapters/storage/names.ts` and the v3 tests in
  `indexeddb.test.ts` and the journey `v3-storage-kept-through-recovery`
  (`tests/a11y/project.mjs`, near its line 10468), whose nine keys, image
  database and locks are every `routePlotter_` name in `v3/src`; criterion 2,
  the lock taken `ifAvailable` in `recovery.ts` (`hold`) and
  `recovery.test.ts`'s DEF-28.1 test and its kept-and-offered tests, with
  `pictures.test.ts` and `offerLogic.test.ts`, the two tabs proved in Node on
  the stand-in lock manager (`standins.ts`), no browser check opening v4 twice
  (wish CORE-09.10); criterion 6, DEF-66 (`autosave.test.ts`), INTAKE.13 and
  DEF-28.1 (`recovery.test.ts`) and TST-05.1 (`offerLogic.test.ts` and the
  journey above) passed, #225 and #228 naming the first three, none naming
  TST-05.1, and this close's pull request names all four; criterion 7, each of
  #224, #225, #228 and #244 has `## What to try`, the offer and notice are in
  `project/a11y/coverage.json`, and preview 32 (`5d90aa9`) published from
  `6365d64` after Verify passed, the live page not opened by this close;
  criterion 8, CI passed on #224 and #225, Codex gpt-6-astra approved each stage
  (the lane's merge states for stages 1 and 2; round 1 at `f4c5381`, round 2 at
  `6365d64`), the checker reads 0 failures, and Codex reads this close at its
  landing. Wish CORE-09.4 is retired, met by the widening.
- 2026-12-17 — Wish CORE-09.10's line is shortened to the wish-list's 80
  characters and moved to the list's end (Codex's named limits at #267),
  reworded, not narrowed; its detail stands here. No check opens v4 in two
  real browser tabs: the proof that two tabs never write one session
  (DEF-28.1) runs in Node on a stand-in lock manager
  (`src/adapters/storage/standins.ts`), and the accessibility run's one
  second page is a stand-in tab of v3; add a journey that opens v4 twice on
  one origin and finds the second tab neither offers, restores, discards nor
  writes the session the first holds, and offers it once the first closes
  (the close of CORE-09, criterion 2's limit).
- 2026-12-23 — How the offer's results are told changed under CORE-08
  (`offerLogic.ts`, point 11; that item's note of this date): "Discard
  cancelled" is must-hear now, and none is left the last heard once untrue,
  "could not be read" among them: "Look again" that finds none, which said
  nothing, now says "No saved sessions were found." A Restore refused while
  another change is held has words of its own, on its row and aloud
  (CORE-08.A28).
