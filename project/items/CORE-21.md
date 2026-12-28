# CORE-21 — Older files open, anything missing at its default

## Intent

A project saved by an earlier preview of Route Plotter v4 opens in a later one,
each field the file lacks taking its declared default, so an author's work
outlives the preview that saved it. Until now each preview opened its own save
format only (PLAN-7, D82). The owner's card of 20:41 UTC on 17 Dec 2026, to
"Once Save exists, later previews open older files and fill anything missing
with its default": "Yes, once Save exists (Recommended)". So it lands after
CORE-07 stage 2 (Save), never before.

## Acceptance criteria

- [x] A v4 file of any version from 1 to this preview's opens; each scene field
  it lacks, at any depth (a route's, a stop's, a line's, a group of settings),
  takes the default its declaration holds, with no second list of fields.
  older.test.ts "opens, and equals the same project saved by this preview" and
  "a field a route lacks, or a stop, takes its default"; fill.test.ts "gives
  each absent field its default at every depth".
- [x] A value the file holds outside its range is refused as before; an id or a
  reference it lacks, which has no default, is refused as before; so is a file
  lacking its format's mark (`app`, `format`, `version`). older.test.ts "is
  still refused for a field it holds outside its range, or an id it lacks" and
  "keeps the format’s mark its own".
- [x] A file of a newer version than this preview's is refused whole, in words
  that say a newer preview of Route Plotter v4 made it. older.test.ts "is
  refused whole, in words that say a newer Route Plotter made it"; open.test.ts
  "an older v4 save format opens; a newer one is refused".
- [x] A session an earlier preview kept in the browser restores the same way.
  recovery.test.ts "restores a session an earlier preview kept, each field it
  lacks at its default".
- [x] A file opened, saved and opened again is the same project, saved in this
  preview's version; a file that, filled, Save would refuse is refused by Open,
  so any file opened can be saved. older.test.ts "opens, saves as this preview’s
  format, and opens again the same" and "is refused in its own words when filled
  it would pass the limit".
- [x] v3 files go to v3's message as before (Q14). open.test.ts "a v3 file is
  refused, naming v3 and where to open it (Q14)".

## Now

Updated: 2026-12-27

Next step: None.

Open question: None.

## Context and sources

- The owner's card of 20:41 UTC 17 Dec 2026, in the lane's answers file of
  that time; the lead's brief 306
- src/adapters/io/format.ts
- src/adapters/io/classify.ts
- src/adapters/io/older.ts
- src/core/schema/fill.ts
- src/adapters/storage/recovery.ts

## Notes

- 2026-12-21 — Built by sub-chat 306. The fixtures in src/adapters/io/older/
  are the journeys' golden project file as Save wrote it at seven commits:
  version 1 (f4b7bad) and six of version 2 (7cdb0f0 to 2a99e28). Version 2 was
  raised once for CORE-13 and its later stages added fields without a raise,
  so a file of this very version may lack fields; each fixture opens equal to
  today's golden.
- 2026-12-21 — project.property.test.ts held CORE-13 stages 4 and 5's rule
  that a file lacking a field added within format 2 is refused; the owner's
  card reverses it, so that test now proves such a file opens at the
  defaults. The planted faults are in the lane's PROBE-306.
- 2026-12-22 — Codex round 1 (mend 316): an earlier file just under 15 MB
  opened and, filled, could not be saved. Open now measures the project as
  Save writes it (written.ts) and refuses past Save's limits (CORE-21.A6);
  older.test.ts builds such a file both sides of the limit. Filling skips a
  list past its count and copies a frozen value (fill.test.ts).
- 2026-12-27 — Closed in the record, record only; nothing in the app changes. It
  landed as `087fd19` (#279) on 22 Dec 2026, after Save (`bc6c6dd`), as the
  Intent asks. Its gate: that commit's `Verify: tools/land.mjs` and `Checked:`
  lines, Codex's round 2 approving f23a396; CI on `main`, Verify run
  51094258449, passed. Round 2's report was not found, so any limit it named is
  not known here. The criteria had no boxes, so the progress page counted none
  met; their words are unchanged. The owner asked by chat on 27 Dec 2026, of
  that page: "appears stuck for some items, can you fix".
- 2026-12-27 — The owner's words still in force: "Yes, once Save exists
  (Recommended)", 17 Dec 2026; "Refuse at Open (Recommended)" (A6), 22 Dec 2026;
  and to SAVE_NOTICE ("A file saved in this preview may not open in a later
  preview."), "Keep it until v4.0 (Recommended)", 21 Dec 2026, moved here from
  Now.
- 2026-12-28 — On this item's commit of pull request 312, 81215cc4, whose
  message cannot be changed. Its `Verify:` line says "0 failures" and leaves out
  the checker's warnings; the lines that track them are GATE-01.2, CORE-07.3,
  TST-18.2 and GATE-07.2. It names claude-opus-5-6 without its effort: the app's
  record of that chat showed xhigh at 12:58 on 27 Dec 2026; whether it was so at
  the commit is not shown.
- 2026-12-28 — Left out of the closing notes, and still in force: to CORE-21.A1
  to A5, on a card of 21 assumptions, the owner answered by 00:25 UTC on 22 Dec
  2026 "Accept all 21". He accepted them by number, unread (CORE-21's entry of
  that date).
- 2026-12-28 — The report of Codex's round 2 is not to be had, nor any limit it
  named. Its approval survives in the message of the landing commit, 087fd190.
  The orchestrator looked in the landing tool's reports in the clone
  (.git/pm-skills/land), which has no CORE-21 folder, in the lane folder, and in
  pull request 279's one comment, which holds no report; a search of the
  repository's files finds none.
