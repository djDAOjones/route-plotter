# CORE-09 — Autosave and recovery in v4's own storage

## Intent

v3's browser autosaves stay untouched (Q8). This item gives v4 autosave and recovery of its own, under names that cannot collide with v2's or v3's on the shared github.io origin (the plan's §11).

## Acceptance criteria

- [ ] v4 autosaves to IndexedDB under names that do not begin `routePlotter_`, with its own image store and lock names; it never reads, changes or deletes v3's keys and never calls `localStorage.clear()`.
- [ ] A Web Lock keeps two tabs from writing over each other (DEF-28.1); a session that cannot be restored is kept and offered.
- [x] Every saved setting autosaves and marks the project changed (DEF-66); recovery holds only fields the schema names (INTAKE.13).
- [ ] It changes only these paths: src/adapters/storage/**, src/editor/recovery/**, and, by D327, vite.config.mjs (its one test line for src/adapters/storage/), src/editor/store/store.ts, src/editor/App.tsx and tests/a11y/.
- [ ] A test seeds v3's storage names (its routePlotter_ keys, its image database and lock names) before v4 runs, and finds every one byte for byte unchanged afterwards.
- [ ] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-05

Next step: Stage 3, recovery offered on open, once stage 2b (pictures in their own store, D331) is merged.

Open question: None; his answer on v4's browser storage (round 1, Q3), "open to reccomendation but no backwards compatibility needed", keeps v4's own storage (A15), as PLAN-6 of 2026-11-19 reads it.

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
