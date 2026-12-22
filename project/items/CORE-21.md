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

- A v4 file of any version from 1 to this preview's opens; each scene field it
  lacks, at any depth (a route's, a stop's, a line's, a group of settings),
  takes the default its declaration holds, with no second list of fields.
- A value the file holds outside its range is refused as before; an id or a
  reference it lacks, which has no default, is refused as before; so is a file
  lacking its format's mark (`app`, `format`, `version`).
- A file of a newer version than this preview's is refused whole, in words
  that say a newer preview of Route Plotter v4 made it.
- A session an earlier preview kept in the browser restores the same way.
- A file opened, saved and opened again is the same project, saved in this
  preview's version; a file that, filled, Save would refuse is refused by
  Open, so any file opened can be saved.
- v3 files go to v3's message as before (Q14).

## Now

Updated: 2026-12-22

Next step: take origin's main in once CORE-07 stage 2 (Save) lands, then the
drive lands it.

What to try: once it lands, open a project saved in an earlier preview; it now
opens, each setting it never had at its usual starting value.

Decided: SAVE_NOTICE ("A file saved in this preview may not open in a later
preview.") stays until v4.0, the owner's card "Keep it until v4.0
(Recommended)", recorded in decisions.md's CORE-20 entry of 2026-12-21.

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
