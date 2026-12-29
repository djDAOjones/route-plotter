# CORE-20 — Choose image: start from your own map

## Intent

Until now a picture arrived only inside a project opened from a file, so an
author could not start from their own map. This item adds one control, "Choose
image", in the Background section above Show image: the chosen picture becomes
the project's background as one undo step, is autosaved and recovered like any
other step, and is refused in words, changing nothing, when it cannot be used.
It comes straight after CORE-19 on the owner's answer by card of 17 Dec 2026,
20:41 UTC, in "Questions walkthrough", word for word: "Yes, right after CORE-19
(Recommended)", to a card that said "A small job adding a "Choose picture"
control."

## Acceptance criteria

- [x] A command puts the chosen picture first in the project's pictures,
  replacing the old background, as one undo step; a picture another field still
  names (a head's or a marker's own) is kept; routes keep their places as
  fractions of the picture; chosen while Show image is off, it is shown in the
  same step. `d530f46`, command.test.ts "choosing the background picture
  (CORE-20)", 5 tests.
- [x] The control sits in the Background section above Show image, by keyboard
  and pointer alike; it says "Loading <name>…" while it works, "Image chosen"
  when done, and refuses in one alert in io's words whose Close puts focus back
  on the button; a later choice or an opened project supersedes one under way.
  `985fe30`, pictureLogic.test.ts (12); `ee2fcf3`, BackgroundSection.test.ts
  (11); `d39bb83`, journeys choose-image-said-once,
  choose-image-refusal-said and choose-image-close-returns-focus, states
  choose-image-chosen and choose-image-refused.
- [x] An empty project says, under the button, "No image yet: choose one to
  draw your route on it."; the canvas is unchanged. `ee2fcf3`,
  BackgroundSection.test.ts; `d39bb83`, journey choose-image-at-rest.
- [x] Autosave and recovery keep a chosen picture, and Undo goes back to none:
  a restored session opens with the chosen picture as its background, and
  after Undo with none, no picture left in storage. `0db9e7d`,
  pictureRecovery.test.ts (3); `d39bb83`, journey choose-image-undo-to-none.
  A picture that would leave a project Save and autosave refuse (a 129th
  picture, or project.json past 15 MB) is refused in words, nothing changed
  (Codex round 1, finding 1): pictureLogic.test.ts, 2 tests.
- [x] Undo's memory is bounded: unbounded, 150 steps each holding a distinct
  16 MB picture could keep 2.4 GB; the pictures only the undo history holds are
  now kept within 80 MB (twice a project's 40 MB total), the oldest steps
  dropped past it. `c5dd344`, pictureHistory.test.ts (3). The bound holds
  through Undo and Redo too, the steps farthest from the project held dropped
  first (Codex round 1, finding 2): pictureHistory.test.ts, 2 more.
- [x] Accessibility states and journeys for all of it, in
  `tests/a11y/project.mjs` and `project/a11y/coverage.json`. `d39bb83`: two
  states, six journeys, the shell's sequences and the scene panel's snapshot
  brought up to date; narrowed runs 46 and 55 passed, 0 failed. A long file
  name with no spaces wraps at 320 px in the busy line and the refusal (Codex
  round 1, finding 3): state choose-image-refused with a 60-character name,
  and a third state, choose-image-loading-long-name.
- [x] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.
  `9c4484f` (#276): its `Verify: tools/land.mjs` and `Checked:` lines, Codex's
  round 2 approving 52032ba; CI on `main`, Verify run 50949493514, passed.

## What to try

1. Start with no project open. In the right column, under Settings, the
   Background section now starts with a button, "Choose image", and under it
   "No image yet: choose one to draw your route on it." This is the first time
   you can start from your own map.
2. Press "Choose image" (or Tab to it and press Enter) and pick a PNG, JPEG or
   WebP of your map. "Loading <its name>…" shows while it is read; then the
   map fills the preview, the line of help goes, and a screen reader hears
   "Image chosen". Click on the map to draw a route over it.
3. Press Undo (Cmd+Z): the map goes and the help line comes back. Redo brings
   it back. Choose a second map: your route stays where it was, as a share of
   the picture's width and height.
4. Turn Show image off, then choose a picture: Show image turns on with it, and
   one Undo takes back both.
5. Choose a file that is not a picture (rename a .txt to .png): one red notice
   says it could not use it and why, and nothing changes; Close puts you back
   on "Choose image".
6. Reload the page and Restore the session it offers: your map comes back as
   the background, with your route on it.

The word "Choose image" is CORE-20.A7, which you accepted on 21 Dec: "Choose
image (Recommended)".

## Now

Updated: 2026-12-27

Next step: None.

Open question: None.

## Context and sources

- the lane's BRIEF-304-core-20-choose-image.md and its revision of 21 Dec
- v3/src/app/backgroundLoading.js (`loadBackgroundFile`, lines 129 to 180)
- src/editor/store/command.ts (`choosePicture`, `picturesKept`)
- src/editor/store/store.ts (`HISTORY_PICTURE_BYTES`, `withinPictures`)
- src/editor/shell/pictureLogic.ts (`createPictureChooser`)
- src/features/background/editor/BackgroundSection.tsx (the control)
- src/adapters/io/images.ts (`admitImages`, the one gate)
- project/items/CORE-19.md

## Notes

- 2026-12-21 — Built by sub-chat 304 in two parts (the lane's
  STATUS-304-core-20.md): part A the code and Node tests, part B the recovery
  test, the accessibility declarations and this record. Every test was seen red
  first; plants in the lane's PROBE-304/plants/.
- 2026-12-21 — Where v3's assertions went (the architecture plan's §15, rule
  1): showImage.test.js "an image chosen while hidden is shown, and Undo hides
  it again, keeping the new image" to command.test.ts "turns Show image on in
  the same step" and the journey choose-image-turns-show-image-on;
  recoveryImages.test.js "an uploaded background comes back on reload" to
  pictureRecovery.test.ts; the per-image and total limits stay with
  `admitImages` (io's tests) and pictureLogic.test.ts; the bundled and example
  backgrounds, and custom markers and heads (CORE-12.14), are not this item's.
- 2026-12-21 — v3 also set the export's size to the picture's natural size. In
  v4 the export's width and height are scene settings (D202, `frameShape`), so
  Choose image leaves them alone; wish CORE-20.2 asks CORE-08 whether to follow
  the picture. Dragging a picture onto the canvas, which v3 had, is wish
  CORE-20.1.
- 2026-12-21 — The page's journeys found Choose image's refusal drawing its
  Close ring at 2.31:1 on the dark notice: frameLook.css drew the inverse ring
  for `.frame__notice` only; it now names `.open-notice` too (`d39bb83`).
- 2026-12-21 — Codex round 1 sent it back with three blocking findings, each
  mended by sub-chat 310 with a test seen red first: (1) choosing a picture
  could leave a project Save refuses; `choosePicture` now measures the project
  it makes with Save's own measure (io's new written.ts, which save.ts uses)
  and refuses it, `unsaveable`, in io's words; (2) Undo kept all six 16 MB
  pictures for Redo, 96 MB; the bound is now recounted whenever steps move,
  the farthest dropped first; (3) a long file name overflowed Choose image's
  busy line and refusal at 320 px; frameLook.css's wrap rule now names their
  class, `file-notice`. Its cheap named limits are mended (an Open ending a
  refusal while its Close held focus now leaves focus on the button; long lines
  wrapped); the rest are wishes CORE-20.3 and CORE-20.4.
- 2026-12-22 — Drive 14's check r3 found 1.4.11 unresolved in the new state
  choose-image-loading-long-name: Carbon's spinner drew its track at 1.3:1;
  mend 312 draws no track (`52032ba`), as the offer's busy line since
  CORE-09. Check r4 green; Codex round 2 approved, floor no, with six named
  limits, each a wish: the busy row, inserted and removed, shifts the
  controls under it (CORE-20.5); when Redo's step breaks the bound, Undo's
  step at that distance stays, so store.ts:230's comment and decisions.md's
  "dropping every step from the distance that passes the bound" overstate
  the drop, the code unchanged (CORE-20.6); io's shared `writtenFile` has
  no §16.1 assessment of its own (CORE-20.7); tests/a11y/project.mjs lines
  past 120 characters and decision, backlog and wish lines past 80
  (CORE-20.8); the baseline's displaced picture outside the bound
  (CORE-20.3); `Watched` repeated (CORE-20.4).
- 2026-12-22 — The squash `9c4484f` carries mend 312's message alone, since
  land.mjs takes the head commit's. CORE-20's own message, the one that
  describes Choose image, is `bd70872`'s, the parent of 52032ba (#276's
  head, kept as refs/pull/276/head); #276's body gives the same account.
- 2026-12-27 — Closed in the record, record only; nothing in the app changes. It
  landed as `9c4484f` (#276) on 22 Dec 2026, Codex's round 2 approving; "The
  close waits for the lead", which stood in Now, named no reason or blocker, and
  none was found. The owner asked by chat on 27 Dec 2026, of the progress page:
  "appears stuck for some items, can you fix". His words still in force, 21 Dec
  2026: "Choose image (Recommended)" (A7); "Accept, I'll look in preview 51
  (Recommended)" (A4 and A18), and no such look is recorded; "Accept, keep the
  wish (Recommended)" (A6); "Accept 80 MB (Recommended)" (A2 and A14). Wishes
  CORE-20.1 and CORE-20.3 to CORE-20.8 stay open.
- 2026-12-27 — The owner has looked at Choose image, and accepts it. By card on
  27 Dec 2026, by 12:40: "I've looked, it's fine", its text "The record will say
  you looked and accepted it." He chose it against the recommended option, "Not
  yet, leave it closed (Recommended)" (also not chosen: "I want something
  changed"). It puts right the note above of this date, which says that no look
  by him is recorded, and completes "Accept, I'll look in preview 51
  (Recommended)" (A4 and A18).
- 2026-12-28 — On this item's commit of pull request 312, 113af4bd, whose
  message cannot be changed. Its `Verify:` line says "0 failures" and leaves out
  the checker's warnings; the lines that track them are GATE-01.2, CORE-07.3,
  TST-18.2 and GATE-07.2. It names claude-opus-5-6 without its effort: the app's
  record of that chat showed xhigh at 12:58 on 27 Dec 2026; whether it was so at
  the commit is not shown.
- 2026-12-28 — Left out of the closing note, and still in force: to CORE-20.A25,
  A26 and A27 the owner answered by card, by 00:25 UTC on 22 Dec 2026, "Accept
  all three (Recommended)" (CORE-20's entry of 21 Dec).
