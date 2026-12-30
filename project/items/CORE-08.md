# CORE-08 — Video export: the core works end to end

## Intent

The owner chose "The core works end to end (Recommended)" as what makes v4 releasable (Q13): an author can draw a route, play it, save and reopen it, and export it. This item ports v3's video export and so completes that build.

## Acceptance criteria

- [x] MP4 and WebM through WebCodecs and mediabunny, the frame plan, aspect presets, what to include and path-only, rendered through `compose.ts` with no editor overlay.

  Evidence: `framePlan.test.ts`, `encode.test.ts`, `codecs.test.ts` and
  `mux.test.ts` (`src/adapters/video/`), `export.test.ts`
  (`src/features/export/model/`), `exportJob.test.ts`, and the journeys
  export-a-video and video-size-and-what-shows. Limit: no browser test makes an
  MP4, as the run's Chromium has no H.264 encoder; one made by hand played to
  its end in Chrome.
- [x] Nothing done in the editor during an export changes it (DEF-58); no selection box is drawn into it (DEF-99.1); the first export after open matches every later one (REL-725.2).

  Evidence: `exportJob.test.ts` "1. DEF-58", "2. DEF-99.1" and "3. REL-725.2",
  and the journeys export-a-video and export-twice-same-frames. Limits: DEF-99.1
  is held in Node only; two exports are compared, not every later one; in the
  browser, a live read of the middle frames alone would pass (CORE-08.22); the
  cure of a chance failure on Linux is not yet proved (CORE-08.25).
- [x] A scripted run draws a route, plays it, saves and reopens it and exports it, as the build PUB-01 may publish on the owner's call.

  Evidence: the journey draw-play-save-reopen-export, in Chromium, and in Node
  `exportJob.test.ts`, "a project saved and opened again". Limits: it makes a
  WebM, not an MP4; the size is typed and WebM picked by the keyboard; the
  browser's own Save window is not walked; the last stop's marker is not told
  from the line (CORE-08.40); what else it does not hold is CORE-08.41 to .43.
- [x] The export panel fills the shell's export slot.

  Evidence: `src/editor/App.tsx` fills `exportPanel`; `Frame.test.ts` holds its
  place in the order.
- [x] It changes only these paths, each with its tests: src/adapters/video/**,
  src/editor/export/**, src/editor/panels/, src/player/,
  src/features/export/ (editor/ and model/), src/features/background/draw/,
  src/features/catalogue.editor.ts, src/features/labels/editor/LabelSection.tsx,
  src/core/config/settings.ts, src/adapters/html/page.ts,
  src/adapters/io/ (format.ts, older.ts and older/),
  src/exported/ (frame.ts, words.ts, standins.ts and page.test.ts),
  src/editor/App.tsx, src/editor/kit/ (announce.ts and controls.ts),
  src/editor/lists/ (Lists.tsx, listLook.css and renameSaid.ts),
  src/editor/recovery/ (offerLogic.ts and pageRecovery.ts),
  src/editor/shell/ (session.ts, goldens/, keydown.ts, saveLogic.ts,
  heardStandins.ts, settings.ts, previewLogic.ts, Preview.tsx, frameLook.css),
  .dependency-cruiser.cjs, vite.config.mjs, package.json and
  project/wish-list.md (widened on the owner's "Allow both now (Recommended)",
  29 Dec 2026).
- [x] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
  Passed: DEF-58, DEF-99.1, REL-725.2 (criterion 2) and the port hazard, §15's
  rule 2 (the closing entry says where version 3's assertions went). Weighed:
  INTAKE.17, no golden draws a path-only export; `exportJob.test.ts` "5.
  INTAKE.17" keeps every place at three sizes with Show image off. Limit: rule
  2's search read version 3's tests by their names and checks, not every helper.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the frame plan and the encoder, nothing on the page
- [x] Stage 2: a frozen scene into frames, nothing on the page
- [x] Stage 3: Export video on the page
- [x] Stage 4: aspect presets and what to include; the preview turns white behind the route, as in the video, with Show image off and for a project with no picture
- [x] Stage 6: the close: one scripted run to export, held lines, records

Stage 5 was struck by the owner on 24 December 2026; CORE-07 built Save project.

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-30

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §15, §16, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "The core works end to end (Recommended)" (Q13); "once it's releasable" (Q7). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A21 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-12-17 — The lead's choice, standing unless the owner objects; listed for
  his review: the fifth criterion's paths are widened by name, as D322 did for
  CORE-12, since mediabunny must be admitted in `.dependency-cruiser.cjs` and
  loaded through `package.json`'s `imports`, adapter tests run only from folders
  `vite.config.mjs` lists, the panel mounts in `App.tsx`, and presets, Text
  labels and Save reach the files named (the lane's
  `PLAN-LEAD-core-08-stages.md`, "What the code says first").
- 2026-12-17 — Stage 1 landed ahead of the panel that will use it:
  `src/adapters/video/` plans an export's frames, asks the browser which codecs
  it has, encodes through WebCodecs and writes the file through mediabunny,
  loaded only when asked for. Nothing on the page calls it yet, and its tests
  hand it a stand-in encoder: no real browser has encoded a video with it. Stage
  3 puts it on the page and must see one encoded.
- 2026-12-17 — Revised after Codex's first two reviews of stage 1 (#271), both
  on how an export ends early. At first Cancel did not end the muxer's load or
  the finalizing; then a wait gave its value a turn after it had asked about
  Cancel, so a frame could be encoded, or a video answered, after it, and an
  error thrown by a drawing left the packets behind it to be written. Now Cancel
  or the first error, whichever comes first, sets one state. Every wait of the
  loop ends at once and asks that state again in the same turn as the next step,
  and each queued packet asks it too; so once it is set no frame is encoded, no
  packet more is handed to the muxer and no video is answered. A packet already
  being written may finish. The answer waits only for the muxer to cancel; one
  still loading is cancelled when it arrives. The tests stop a three-frame
  export at every turn of the microtask queue, by Cancel and by an error.
- 2026-12-17 — Mended with it, from the limits Codex named: a file that fails to
  start is cancelled; the words for a missing encoder say what to do; the MP4
  test reads its H.264 packets back, and the loop runs through the real muxer to
  a WebM read back, both by mediabunny and not a browser, so a video that plays
  is still stage 3's to show; frame times are rounded from each frame's place,
  where v3 added up a rounded duration (after an hour, 36 ms early at 30 frames
  a second and 72 ms late at 60).
- 2026-12-17 — Where v3's assertions went (the architecture plan's §15, rule 1).
  `v3/tests/videoExporter.test.js`: the endpoint count and the sub-frame scene
  to `framePlan.test.ts`, without the start buffer's counts (CORE-08.A3); the
  plan passed whole, the format mismatch, the frame, encoder and muxer closed
  when encode throws, the muxer's cancel awaited with the first error kept, and
  success finalized and not cancelled to `encode.test.ts`; MP4 locked to H.264
  and never answered otherwise to `codecs.test.ts`. Not ported, v4 being
  Chromium-only (A21): the six that drive MediaRecorder (its shared plan, its
  two capability checks, and the three on a hidden tab, Cancel while hidden and
  a failed capture); Cancel ending at once and the first error kept are
  `encode.test.ts`'s for WebCodecs, and a hidden tab needs no pause, as frames
  are stamped by the plan. The app's own export tests (`videoExportConcurrency`,
  `exportSizeDuringExport`, `exportMinimisation`, `noRouteExport`) wait for
  stages 2 to 4, which hold what they test.
- 2026-12-17 — Stage 1 landed as `401d45d` (#271; Codex gpt-6-astra, round 3 of
  7, approve, after two revisions). The two limits it named, both for stage 2 to
  mend: `mux.ts`'s comment on `cancel` says "nothing is written", yet a file
  cancelled while it is being finalized is still finished by mediabunny, and it
  is `encodeVideo` that withholds it; and `mux.test.ts` checks that nothing was
  warned before the last `cancel()`, which does warn ("Output has already been
  finalized") into a silenced console.
- 2026-12-18 — Stage 2 landed unmounted: `src/editor/export/exportJob.ts` turns
the project the store holds at the start into frames through `compose.ts` and
hands them to `encodeVideo` (the decision entry of this date). Proven with
stand-ins only: the draw recorder for the canvas, a test's picture loader,
encoder and muxer. No real browser has decoded a picture into it, drawn a frame
on a canvas or encoded a video from it; stage 3 must.
- 2026-12-18 — Where v3's assertions went (the architecture plan's §15, rule 1),
as far as stage 2 holds them. `v3/tests/noRouteExport.test.js`: the frame plan
running from 0 to the play length, every frame drawn, to `exportJob.test.ts`
(every frame composed through the plan `contentEnd` and `playLength` give); an
export pressed straight after an edit exporting the scene as it stands to the
DEF-58 test, the store read once at the start; its export items and refusals are
stage 3's, and a crowd with no route waits for crowds.
`videoExportConcurrency.test.js` (a second export refused while one runs, double
clicks, late probes) is the panel's, stage 3. `exportMinimisation.test.js` is
DEF-23's, what a project file or an HTML export carries, not a video: not this
item's. `exportSizeDuringExport.test.js` is not in v4's copy of `v3/tests/`; by
DEF-53 and DEF-100 it holds the size choices and path-only frames, stage 4's.
v3's even sides (`exporting.js:130`) went to the rounding test, 1921 by 1081
drawn and encoded at 1920 by 1080.
- 2026-12-18 — The lead's reading of stage 2 before landing, against Codex's
  round 2 of stage 1 (#271): a Cancel in the turn a wait's answer is read still
  let the job report the rounding and start the picture's load, and a job
  started after Cancel still probed. The job now starts nothing after Cancel and
  asks again once each await has taken its turn. A new test stops the job at
  every turn before its frames, and once before it starts; each of the three
  checks, taken out alone, turns it red (the lane's PROBE-LEAD-core-08-s2).
- 2026-12-18 — Codex gpt-6-astra, round 1 of 7 on stage 2 (#274), revise: a
  Cancel in the turn `encodeVideo`'s answer is read still gave a finished video.
  The job now asks once more there. A new test cancels in every turn until the
  job has let its canvas go, and answers cancelled in each; without the new
  check it gave a video at turn 92. The note above, that the job asks again
  after every await, was not true of that last one until this mend. Its named
  limits: `probeCodec` goes on trying candidates after a Cancel (stage 1's
  adapter takes no signal; stage 3, which hands the page's probe in, gives it
  one); the account of v3's assertions overstates `exportJob.test.ts`, which
  does not check the scene times frames are drawn at or an edit made just before
  the export, so a job drawing every frame at time 0 would pass it; the
  picture's failure words give no way out (Nielsen 9), stage 3's to mend when
  they reach the page; `tests/a11y/project.mjs` lies outside this item's paths,
  its change GATE-08's, carried here on the lead's word to save a landing;
  GATE-08's chooser mend has no committed regression test; the planted faults
  are in the lane, outside the repository; and the digest rules applied were not
  named, now in the decision entry.
- 2026-12-18 — Stage 2 landed as `5d8e7e3` (#274; Codex gpt-6-astra, round 2 of
  7, approve, Floor: no). Its named limits, written here by CORE-19: a Cancel
  while the muxer is being cleaned up replaces an earlier encoder failure with
  `cancelled`, against the comment that a failure passes through (reproduced by
  Codex; stage 3's to mend before the panel shows the answer); `probeCodec` goes
  on trying candidates after a Cancel (above); the frames' scene times and an
  edit just before the export are not asserted (above); the picture's failure
  words give no way out (stage 3); the chooser mend lies outside this item's
  paths, disclosed; no committed test forces the chooser's race; the planted
  faults are in the lane; and the decision entry's heading is 116 characters, as
  headings there run to one line.
- 2026-12-21 — Stage 3 puts Export video on the page, after the Video export
  section: Format (a Select, MP4 or WebM), Export video, a progress bar and
  Cancel while it runs, the download (v3's `route-animation-<time>` name), and
  refusals in words (`src/editor/export/exporterLogic.ts`, `ExportVideo.tsx`,
  `pageParts.ts`; one exporter in `session.ts`). Criteria evidence: 1, a real
  WebM encoded in Chromium through stage 1's loop and stage 2's job and played
  back in a `<video>` at the export's size and length (journey
  export-a-video); MP4 is not proved there, as Playwright's Chromium has no
  H.264 encoder or decoder (`isConfigSupported` false for every H.264 setting),
  so MP4 is Chrome's by hand. 2, in a browser: Width changed during an export
  leaves the video at the size it started with (DEF-58, export-a-video); two
  exports straight after opening a project with a picture give the same
  first, middle and last frame, 0 values differing, the first frame's centre
  the picture's colour (REL-725.2, export-twice-same-frames); DEF-99.1 stays
  stage 2's Node proof. 4, the panel fills the shell's export slot (`App.tsx`).
  7, three states (export-running, export-refused, export-cancelled) with axe
  and reviewed snapshots, journeys export-cancel and
  export-refused-nothing-to-play, the snapshots that now hold Export video
  re-reviewed, and `exports` present in `coverage.json`. Progress is said at
  25, 50 and 75% once each, in v3's words ("Exporting WebM 25%"). Held to stage
  4 by the stage's size line: v3's "MP4 resolution too large" dialog (wish
  CORE-08.1); an MP4 refused for its size gives the probe's words, which name a
  smaller size or the other format. Mended from stage 2's limits: a Cancel
  while the muxer is cleaned up no longer hides an encoder's failure;
  `probeCodec` stops trying candidates after Cancel; the picture's failure
  words give a way out.
- 2026-12-22 — Mended after the review of stage 3, which found two blockers. A
  scene with no picture exported on black, where the editor shows pale grey: the
  job now asks the composer for white behind every frame (CORE-08.A19, A20; a
  new optional `behind` in `compose.ts`, which the preview does not pass), so Show
  image off is white in the video too; the preview's white stays stage 4's.
  Laid under each finished frame, as the review drafted it, the white cost a
  software canvas a quarter of its speed (about 175 to 133 frames a second at
  1920 by 1080) and took two of export-running's browser tests past their 60 s;
  laid first it costs about 5%, and it is laid under only where a mask would
  cut it. An
  export's end could go unsaid when edits said straight after it pushed it out
  of the announcement queue (4.1.3): it is now marked essential. Each has a Node
  test, red without its mend, and export-a-video reads the first frame's corner.
  The review's smaller gaps are wish CORE-08.2.
- 2026-12-22 — The owner reviewed CORE-08.A19 and A20 by card: "White, as with
  Show image off (Recommended)" and "Accept as built (Recommended)". The preview
  stays a very pale grey (#f4f4f4) where no picture is drawn until stage 4 turns
  it white, with Show image off and for a project with no picture alike.
- 2026-12-22 — Main merged in, with Choose image (CORE-20), Save project and the
  chosen route (CORE-07), older files (CORE-21) and the exported page's player
  (CORE-10). Save and Export video each keep their own download: `session.ts`
  imports the video's as `downloadVideo`, since Save's always makes a zip and
  would typecheck in its place; export-a-video, which reads the downloaded
  file's name and plays it, fails if they are swapped.
- 2026-12-22 — Codex gpt-6-astra, round 1 on stage 3 (#282), revise, Floor: no:
  "Cancellation and size-rounding notices can disappear unheard." Both are now
  essential in the announcement queue, as the end is (the decision entry of this
  date, CORE-08.A21); the unit tests use the real queue, and the journey
  export-notices-past-edits edits straight after each. Of its 19 named limits,
  nine are in wish CORE-08.2 already. The other ten, in wish CORE-08.3: Escape
  "bypasses the composing-key and already-prevented-event guards used by the
  shell"; "cancellation coinciding with rejection of the final candidate returns
  “no encoder”"; "seeking resolves successfully on timeout, so frame comparisons
  can use stale frames"; "comparing two exports establishes repeatability, but
  does not establish correct animation"; "no completed Chrome MP4 playback result
  is recorded"; the `announce.ts` change, comments only, "falls outside criterion
  5’s permitted source paths" (this mend changes that comment again); "the
  abstraction justification does not answer all eleven questions required by
  §16.1"; `ExportVideoProps` "lacks its own purpose doc comment despite the
  recorded “every export” claim"; "new lines exceed the adopted code and Markdown
  length limits"; "the new “page’s one download” statement overlooks Save
  project’s download fallback".
- 2026-12-22 — The review of that mend found the export's start could still go
  unheard after a cancel. Mended with its whole class (the decision entry
  "every start, end and refusal of an export is heard, in order", CORE-08.A22
  and A23). The exporter's states are at rest (nothing yet, done, cancelled,
  refused) and running; at rest it starts or is refused with nothing to play;
  running, it is cancelled, finishes, fails, cannot download, or is asked for
  again and goes on. Every message, and how it is told:

  | Message | How it is told |
  |---|---|
  | "Starting <format> video export. ..." | essential, in its place |
  | "A video export is already running." | essential, in its place |
  | "Video not exported. Correct the value ..." | essential, its own key (a) |
  | The size was rounded | essential; taken back if its export is refused (A21) |
  | "Exporting <format> 25%", 50, 75 | routine; withdrawn at the end |
  | "Video export cancelled" | essential, in its place |
  | "Video export complete: <name> downloaded." | essential, in its place |
  | "Video not exported. <what and what next>" | essential, in its place; no alert |

  (a) Added on 23 December, with the stop: the next press that is not stopped
  takes it back.

  "In its place": its own words still waiting are taken back first, so it is
  heard after everything that came before it. Of the limits above, a repeated
  refusal is now said again (it left CORE-08.2), and the test line past 120
  characters is gone (it left CORE-08.3).
- 2026-12-22 — Main merged in again, with Save stopped by a refused text
  (CORE-07). Where the two meet, the last heard of Save could be false: mended
  by one rule for both, now in the kit (`createTeller`, `announce.ts`; the
  decision entry "the last result heard of each is the last that happened",
  CORE-08.A24 to A26). Save's messages, and how each is told:

  | Message | How it is told |
  |---|---|
  | "Saving project..." | the busy line's own polite region, as before; a new press of Save clears both an older stop's words and an older result, waiting or still showing (b) |
  | "Project saved" | essential; takes back Save's older results |
  | "Project file saved; newer changes remain unsaved." | the same |
  | "Save cancelled" | the same |
  | "Project not saved. Correct the value ..." | the same |
  | "Could not save the project" and why | its alert, as before; takes them back, the one showing too, but for the words of a stop pressed after that save |

  (b) Since 23 December, pressed after a stop while that save is still being
  made, it is said through the queue too, essential.

  `saveAndExportHeard.test.ts` walks the two together, and the journey
  save-heard-past-an-export holds the page's. What other features tell through
  the region is wish CORE-08.5.
- 2026-12-22 — The reviews of that mend: its logic holds; one blocker, a save
  that works within 2 s of an older one and a failed one between them was never
  said. Mended (the decision "a save that works straight after one that failed
  is heard"), and the walk has no exception left. The two defects on main the
  reviews named are in wish CORE-08.5, for the owner to order.
- 2026-12-23 — The review of that mend: one blocker, the same fault by a rarer
  way, a stop and then the older save's failure between the two good saves.
  Mended by giving the stop its own key. The walk now takes Save's every step
  from every state it can reach; it found two more, a stop merging into one from
  before the alert, mended by a new save clearing the stop's words (the decision
  "a stop has its own key, and a new save clears it").
- 2026-12-23 — The review of that mend: it holds. Its one wish was ruled in
  scope: the same result twice within 2 s was said once, so "Saving project..."
  could be the last heard of a save that had ended. Mended by a new save
  clearing the older result too (the decision "a new save clears the older
  result too, so its own is heard"). The walk now counts the busy line among
  what is heard of Save, and found no other fault.
- 2026-12-23 — The owner reviewed CORE-08.A21 to A26 by card (the decision "The
  owner reviews CORE-08.A21 to A26 and GATE-08.A2 to A4"): A25, "Match Save,
  just after (Recommended)", so wish CORE-08.4 is the follow-up straight after
  this landing; the other five, "Accept all five (Recommended)". The two defects
  on main in wish CORE-08.5, "After the work in hand (Recommended)".
- 2026-12-23 — The owner's follow-up is built, "Match Save, just after
  (Recommended)" (CORE-08.A25, which ends here; wish CORE-08.4, paid): "Export
  video" beside a text the page refused exports nothing, takes the author to the
  box and says "Video not exported. Correct the value in the field, then export
  again." It asks the kit's `enterDraft`, as Save does (the decision "Export
  video stops at a refused text, as Save does", CORE-08.A27). To try: open a
  project, type 9999999 in the Width under Video export, press "Export video":
  the box has the focus and its message, and no video is made. Type 800 and
  press it again: the video is 800 wide. The same with a stop's rename too long
  to accept.
- 2026-12-23 — Codex gpt-6-astra, round 2 of 7 on stage 3, approved the landing
  (`3ddde9d`, Floor: no) with 30 named limits, none a blocker. Each is here with
  its file and line as it stood there, and where it is recorded:

  1. `exporterLogic.ts:300`: each finished video has a name of its own, so ends
     said late add up with no fixed bound: 30 a second apart, the last 33 s late
     (CORE-08.6, and the correction below).
  2. `announce.ts:207`: a refusal or a stop of Save pressed again and again goes
     back to the end each time, so it can wait as long as that goes on
     (CORE-08.2 and CORE-08.5; Export video's own stop, CORE-08.6).
  3. `announce.ts:143`: the same refusal again while its words still show is not
     said again (CORE-08.6, and the correction below).
  4. `saveLogic.ts:219`: Save stopped, the field corrected and Save pressed
     again while the first save is still being made: "Correct the value" still
     waits to be said (mended, the note below).
  5. `exporterLogic.ts:235`: an ended export's unheard "Starting..." and
     "already running" are still said before its result (CORE-08.2).
  6. `announce.ts:147`: a size notice shared by a cancelled export and a failed
     one is still said though neither made a video (CORE-08.2).
  7. `pageParts.ts:79`: "downloaded" is said once the link is pressed, whatever
     the browser then does (CORE-08.2).
  8. `ExportVideo.tsx:64`: a held Enter on "Export video" can press Cancel
     (CORE-08.2).
  9. `ExportVideo.tsx:85`: Escape cancels while composing text, or once another
     handler has taken the key (CORE-08.3).
  10. `ExportVideo.tsx:112`: an export silently uses the accepted values behind
     refused fields "or an unentered rename". The refused fields are paid, by
     this day's follow-up. The rename is not: a stop's rename typed but never
     entered, then "Export video", still exports the old label and says "Video
     export complete", the rename still open with the new one (as Save does;
     CORE-07.2).
  11. `exporterLogic.ts:250`: nothing says that edits made during an export are
     left out of it (CORE-08.2).
  12. `exportJob.ts:58`: the advice for a picture that fails does not say to
     save first (CORE-08.2).
  13. `exporterLogic.ts:97`: the advice when the encoder's code cannot be
     fetched offline does not help (CORE-08.2).
  14. `mux.ts:47`: the file is made in memory, at most 4 GiB, and one too large
     fails late (CORE-08.2).
  15. `exporterLogic.ts:162`: the file's name is in UTC and does not say so;
     Save's is local (CORE-08.2).
  16. `codecs.ts:131`: a Cancel as the last codec is refused answers "no
     encoder"; the job's own check hides it on the page (CORE-08.3).
  17. `project.mjs:4966`: no browser check of the finished and
     rounded lines as states, a refusal after starting, a second press or a
     refusal under Help (CORE-08.2).
  18. `project.mjs:3767`: a seek that times out counts as done (CORE-08.3).
  19. `project.mjs:3781`: two exports compared show that they match, not that
     they are right, and nothing plays one with `play()` (CORE-08.3; `play()`,
     CORE-08.7).
  20. `project.mjs:3693`: the progress journey needs an encoding slow enough for
     three lines to be said, so a faster machine can fail it (mended on main,
     fbbdb29; what that mend left, CORE-08.9 and CORE-08.10, is since paid).
  21. `CORE-08.md:174`: no MP4 played back and no real screen reader is recorded
     (CORE-08.3 for the MP4; the screen reader, CORE-08.7).
  22. `exporterHeard.test.ts:84`: the walk moves an unchanged message's time
     forward, and lets a repeat go unsaid without showing that the first was
     still unheard (CORE-08.2 in part; CORE-08.7).
  23. `saveAndExportHeard.test.ts:61`: "every state" leaves out a press of Save
     that joins the one being made, then a pause; the busy line and the alert
     are modelled, not read from the page (the press, below; the rest,
     CORE-08.7).
  24. `coverage.json:19`: "the page's one download" overlooked Save's (put right
     here; it leaves CORE-08.3).
  25. `coverage.json:87`: an export's refusal was still called an alert (put
     right here).
  26. `CORE-08.md:14`: criterion 5's list of paths is narrower than the change:
     the kit's `announce.ts` and more of the shell (CORE-08.3 for `announce.ts`;
     CORE-08.8).
  27. `decisions.md:228`: the accounts of `createTeller` and `createExporter` do
     not answer all eleven questions of the plan's §16 (CORE-08.3 for the
     exporter; CORE-08.8).
  28. `ExportVideo.tsx:44`: `ExportVideoProps` has no doc comment of its own
     (CORE-08.3).
  29. `project.mjs:3767`: added lines past 120 characters in code, among them
     browser helpers and several tests, and past 80 in Markdown (CORE-08.8).
  30. `project.mjs:3690`: the comment calls 640 by 360 a quarter of 1920 by 1080
     each way; it is a third (CORE-08.8).

  Three things the records say of this stage are not so, and are put right here
  (the decision "How late and how often an export is heard, put right"). A
  message can wait longer than the "22 s at worst" of the landing's message:
  there is no fixed bound, and with videos finished faster than one every 2 s
  the wait grows by 2 s less the time between them for each: 33 s after 30 a
  second apart, 63 s after 60; at 2 s apart or slower it does not grow (6 s in
  the same test), but only for videos with no size notice. Every end is still
  said, in order (`exporterHeard.test.ts`). Notices of different odd sizes add
  up as well: 30 finished videos with one each are 93 s late a second apart and
  64 s at 2 s apart, and stop adding up only at 4 s apart; 30 cancelled ones are
  35 s late a second apart. The owner accepted CORE-08.A21 to A24 and A26 on a
  card that said "up to about 16 seconds late, or 22 in the worst case"; he
  looked at them again on 23 December 2026, by 09:45 UTC, with the true figures
  and no fixed worst case, and kept them: "Keep as accepted (Recommended)" (the
  decision "The owner reviews CORE-07.A22, CORE-08.A27 and A28"). A repeated
  refusal, which the note of 22 December says "is now said again", is said again
  once the first has shown for its 2 s; pressed sooner, while the words still
  show, it is said once. And an export's refusal is no alert, as coverage.json
  still had it.
- 2026-12-23 — Six of the 30 weighed, each reproduced first (the decision "A
  press of Save after a stop is heard"). Mended: 4, an untrue message by a
  strict reading of 4.1.3. Not failures, and left as wishes: 1, 2, 3 and 6. For
  20, see the mend named there.
- 2026-12-23 — Main's Verify went red by chance on export-a-video at 3df1899: a
  fast machine ended the export before "Exporting WebM 75%" had its turn, and
  the line was taken back, by design. The journey now holds the export's end
  until that line is said (the decision "The export journey no longer passes or
  fails by the machine's speed"); no app code changed.
- 2026-12-23 — The two defects of wish CORE-08.5 mended, as the owner ordered
  (the decision "The last heard of the saved sessions and of a stop's rename is
  what the last answer did"), under CORE-08.A24's rule. The review found a
  Restore's refusal unheard beside a field's in the same words, and "Look again"
  finding none unsaid: both mended, their two new sentences CORE-08.A28 for the
  owner. How each message is told now:

  | Message | How it is told |
  |---|---|
  | "Saved session restored", "kept for later", "discarded", "Discard cancelled", "... sessions were found.", "No saved sessions were found." (after "Look again" alone) | essential, in its place |
  | Why a session was not restored or discarded, or the listing failed | assertive, as before; takes back every older one waiting |
  | "Restoring the saved session...", "Discarding ..." | the busy line's own polite region, as before; as it starts, every older one waiting is taken back; "Look again" does the same |
  | "Stop renamed", "A bend has no label. ..." | essential, in its place |
  | A rename's refusal, "Finish renaming ... first: ..." | essential, in its place; taken back once that rename is entered, refused again or closed |

  "In its place": its own words still waiting, or still showing, are taken back
  first. Wish CORE-12.28 is paid for the rename; what it named besides is in
  wish CORE-08.5.
- 2026-12-23 — Codex's round 1 on the export journey's mend (landed as fbbdb29)
  approved it and named four limits, in its words: `tests/a11y/project.mjs`,
  line 3932, "releases when 75% is heard without waiting for the Width edit; a
  delayed edit can still race completion, contrary to the commit’s claim", so a
  chance failure is still possible; the same file, line 14708, "the added hold
  occurs after every frame is encoded, so an edit during that hold can pass
  without exercising scene isolation during rendering"; in that landing message,
  "“This change was not reviewed by Codex before landing” contradicts this
  required review and the landing tool’s appended `Checked:` declaration"; and
  `project/decisions.md`, line 40, "new lines 28, 40, 48 and 52 exceed the
  adopted 80-character Markdown limit". None is mended here: they are wishes
  CORE-08.9 to .12, lines as at fbbdb29.
- 2026-12-23 — The second review of the two spoken faults found the code and the
  tests sound, and two sentences of the decision false: what an undo of each new
  sentence takes, and how many ways an answer ends (eighteen, not the walk's
  fourteen). Both are put right there.
- 2026-12-23 — Codex's round 1 on the two spoken faults (landed as 8e7536a)
  approved it, Floor: no, and named eight limits, here in its words, with file
  and line as at that landing and the wish that holds each:

  1. `src/editor/shell/heardStandins.ts`, line 42 and
     `src/editor/lists/renameSaid.ts`, line 44: "the new abstractions have no
     recorded assessment answering abstraction-plan §16.1 and §16.4"
     (CORE-08.14).
  2. `src/editor/lists/listLook.test.ts`, line 39: "the added tests assert
     stylesheet source strings, contrary to the adopted TST-11 convention"
     (CORE-08.15).
  3. `src/editor/recovery/offerHeard.test.ts`, line 48: "comments still describe
     fourteen outcomes as exhaustive; four production outcomes lack committed
     coverage, as CORE-08.13 already records" (CORE-08.13).
  4. `tests/a11y/project.mjs`, lines 14971 and 15011, the journeys
     rename-refusal-heard and sessions-last-answer-heard: "the new journeys
     depend on completing actions before real announcement timers advance; slow
     execution can fail their “had to wait” assertions despite correct delivery"
     (CORE-08.16, since paid).
  5. `src/editor/shell/heardStandins.ts`, line 178: "exported `PAUSES` lacks its
     own doc comment, contrary to the profile’s “every export” requirement"
     (CORE-08.17).
  6. `project/decisions.md`, line 129: "the applied-standard account omits
     Carbon and JSDoc and names house conventions without identifying a rule,
     leaving contract rule 8 incompletely met" (CORE-08.18).
  7. `src/editor/App.tsx`, line 198, the new tests, and added record headings
     and tables: "exceed the adopted 120-character code and 80-character
     Markdown limits" (CORE-08.19).
  8. the landing message, `Verify`: "both read-only checker runs confirm 13
     warnings, but the current close does not connect them to their existing
     follow-ups as contract rule 10 requires; CORE-07.35 describes the preceding
     landing" (CORE-08.20).
- 2026-12-23 — The review of "Export video stops beside a refused text" found
  the code sound and three lines of the records false; each is put right where
  it stood: what is left of Codex's limit 10, when a result is heard late, and a
  count of walks (144,864). It also found a first pointer press that is lost
  (wish CORE-08.21), and that the owner had accepted five assumptions on "22 in
  the worst case", which he has since looked at again (above).
- 2026-12-23 — The owner reviewed CORE-08.A27 and A28 by card, by 09:45 UTC:
  "Accept both (Recommended)".
- 2026-12-23 — Three browser journeys that could go red by the machine's speed
  hold what they wait for (the decision "Three browser journeys hold what they
  wait for"): export-a-video, rename-refusal-heard and
  sessions-last-answer-heard. What is left to speed is time limits, first the
  60 s of every browser test. The first now also proves that a running export
  keeps the scene it started with, which its Width edit alone did not. Wishes
  CORE-08.9, .10 and .16 are paid; no app code changed.
- 2026-12-23 — Codex's five limits on Export video's stop (round 1 on what
  became 4cd5d15), tests and records only (the decision "Two more browser
  journeys hold what they wait for"): save-heard-past-an-export holds its export
  and the region's turns, export-a-video fails unless frames are left to draw,
  the drawn walks pick from 720,720 numbers, and two assertions have their
  indentation back. The fifth, criterion 5's paths, is the owner's (wish
  CORE-08.8). What is left is wish CORE-08.23.
- 2026-12-24 — Stage 4 built from main at 852ab8d (the decision "Stage 4: the
  video's size and what is in it"). Wishes CORE-08.1 (the size offer),
  CORE-04.15 (Text labels) and CORE-20.2 (the image's size, as a choice, never
  set unasked) are paid; CORE-08.24 is new. v3's
  `exportSizeDuringExport.test.js` is in the tree, against the note of 18
  December: its case is `exportJob.test.ts`'s, "1. DEF-53". The owner's
  instructions still in force, verbatim: "The core works end to end
  (Recommended)" (Q13); "once it's releasable" (Q7); of the sharing words, "Yes,
  use these words (Recommended)", whose card said that "If the Text labels
  switch goes in, the "Left out" part will also mention labels when that switch
  is off", as it now does; of CORE-20.A6, "Accept, keep the wish (Recommended)".
- 2026-12-24 — Where v3's assertions went (the architecture plan's §15, rule 1),
  stage 4. `videoExportConcurrency.test.js`, its codec dialog: the offers made,
  the smaller MP4 and the WebM at the full size, and nothing offered twice, to
  `exportJob.test.ts` and `exporterLogic.test.ts` ("12."); a late probe, and one
  export for two presses, to the exporter's points 1 to 3, held since stage 3;
  its WebM alone, to the refusal that advises no smaller size. Not ported: the
  dialog's own opening, closing, focus and Escape, since the offers sit in the
  refusal's notice; and exports asked for through the bus, which v4 has not got.
  `playerApp.test.js`, `includeText` false: to `labelsModule.test.ts`,
  `words.test.ts` and `src/exported/page.test.ts`, whose drawn pages have Text
  labels off one time in five; v4's own promise, that a page's data then holds
  none of the words, to `src/adapters/html/page.test.ts`.
  `exportSizeDuringExport.test.js`: to `exportJob.test.ts`, "1. DEF-53"; putting
  the display back after an export is not ported, as v4's never leaves it.
- 2026-12-24 — The owner, by card, word for word: to stage 5, Save project,
  "Strike it (Recommended)"; to CORE-08.A30, "Hide everywhere (Recommended)"; to
  A31, "Accept as built (Recommended)"; to A29 and A32 to A35, "Accept all five
  (Recommended)". The decision of that day holds the whole.
- 2026-12-27 — The struck stage 5 is a sentence under the Stages list, no longer
  a bullet in it: the progress page counts every bullet there as a stage, so it
  read "4 of 6 stages built" with one that will never be. It now counts five.
  The owner asked by chat on 27 Dec 2026, of that page: "appears stuck for some
  items, can you fix". No stage, criterion or scope changes.
- 2026-12-28 — On this item's commit of pull request 312, 1225943c, whose
  message cannot be changed. Its `Verify:` line says "0 failures" and leaves out
  the checker's warnings; the lines that track them are GATE-01.2, CORE-07.3,
  TST-18.2 and GATE-07.2. It names claude-opus-5-6 without its effort: the app's
  record of that chat showed xhigh at 12:58 on 27 Dec 2026; whether it was so at
  the commit is not shown.
- 2026-12-28 — The same commit's `Checked:` line names no step, where
  `project/model-policy.md` asks for `<step>: <reason>`. The right form:
  "Checked: none — skipped — Record-only: one line of the item's file reworded;
  the owner merges this one".
- 2026-12-28 — The form just given is wrong in its last words, "the owner merges
  this one": another chat merged pull request 312, on his typed instruction (the
  decision "How pull requests 312 and 313 reached main"). The right form:
  "Checked: none — skipped — Record-only: one line of the item's file reworded;
  the owner ordered the merge".
- 2026-12-30 — Stage 6, the close (the decision "Stage 6: the video export
  closes"). Criteria 7 and 8 are ticked after the landing (wish CORE-08.35). The
  owner's instructions still in force, verbatim: "The core works end to end
  (Recommended)" (Q13); "once it's releasable" (Q7); of criterion 5's paths and
  Label's line, by card, 29 December 2026, "Allow both now (Recommended)"; of
  stage 5, Save project, 24 December 2026, "Strike it (Recommended)"; of
  CORE-08.A30, the same day, "Hide everywhere (Recommended)"; of the sharing
  words, 23 December 2026, "Yes, use these words (Recommended)"; of CORE-20.A6,
  21 December 2026, "Accept, keep the wish (Recommended)".
