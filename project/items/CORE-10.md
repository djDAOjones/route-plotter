# CORE-10 — HTML export and the exported player

## Intent

v4's HTML export carries its own player, free of React and Carbon (Q21). This item builds that player from the shared runtime and the composer, and proves editor, video and player agree.

## Acceptance criteria

- [ ] src/exported/player.ts builds as one script with no React or Carbon inside; the page shell keeps v3's content security policy and embedding rules.
- [ ] The player's accessibility is ported, its words matched to the glossary (UI-06.7); the export panel gains the HTML option.
- [ ] A parity test shows the same frame in editor, video and player at the same instants (DEF-79, DEF-80); the player's on-screen sizing is tested (INTAKE.15).
- [ ] It changes only these paths: src/exported/**, src/editor/App.tsx and
  src/editor/shell/session.ts (for wiring Export HTML in; both widened by name
  on 2026-12-23, stage 4's decision, CORE-10.A27), the runtime under src/player/
  (not compose.ts's contract), src/adapters/html/**, src/editor/export/**,
  vite.config.mjs (the second entry's settings, its check, and Vitest's list of
  tests), tests/bundle/** and the project records. (Widened by name on
  2026-12-22, CORE-10's stage 1 decision, the lead's choice, standing unless the
  owner objects; it named only the second entry's settings before.)
- [ ] Its held lines in the plan's §16 are passed or weighed, each named in the pull request.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the real player draws and plays a scene, nothing on the page yet
- [x] Stage 1b: the player's frames are the playing preview's, held by a test; and playing on works out no route again, held by a test
- [x] Stage 2: the page's controls, keys and words
- [x] Stage 3: the page builder
- [x] Stage 4: Export HTML in the editor
- [x] Stage 5: the exported page in a real browser, its access and its sizing
- [ ] Stage 6: the close: editor, video and page agree, held lines, records

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-29

Next step: Stage 6, the close: a test that editor, video and page show the same
frame, words for a page that stops (wish CORE-10.5), and the held lines.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §14, §15, §16, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "Adopt the editor stack whole (Recommended)" (Q21). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A20 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-12-22 — Stage 1 built, started ahead of CORE-08's close on the owner's word (its decision). The parity test the stage plan listed is stage 1b's: the builder's context passed the line its brief set for moving it. Until then the player's frames are held equal to the composer's own at the same moment and size, not to the editor's preview. No test reaches `src/exported/player.ts`, the half that touches a page: its picture, its box's changes of size and its failure part are unproved until stage 5 opens an exported page.
- 2026-12-22 — The owner's answers for the later stages, 01:16 UTC, option A each time: a sentence about sharing always in view beside the button (stage 4); a "Page title" box beside the button, starting as "Route animation" and not saved, for the smaller build (stage 4); and, for someone who cannot see the map, the counts and the labels of the stops that show one, in order (stage 2, which records that this overrides v3's rule in `v3/src/player/playerAccessibility.js` that no label is given).
- 2026-12-22 — Stage 1b also takes the review's one mend to stage 1 (wish CORE-10.2's first part): freeze the scene `checkPage` returns (`src/exported/frame.ts`) all the way down, since `routeTimeline` (`src/core/timing/timeline.ts`) keeps only frozen routes; and test it in `src/exported/frame.test.ts` by counting `routeShape`, as `src/player/composeOnce.test.ts` does: after the first frame, playing on builds none.
- 2026-12-23 — Stage 1b built (its decision). `src/exported/previewFrames.test.ts` compares draw calls, not pixels: Node has no canvas to draw on, so the page's own pixels wait for stage 5, and the video's frames for stage 6. `checkPage` freezes the copy its check makes and gives that back; the scene it is handed is neither frozen nor shared, so a caller may still change its own. A page with no area draws nothing, even while it plays; it was not needed, since the moment is drawn at once when the page has an area again.
- 2026-12-23 — What the frames test (`src/exported/previewFrames.test.ts`) cannot see, named by stage 1b's review: a fault in the drawing code both sides share, which would be the same on each; the background mask's own calls, which neither side keeps (no module draws in the mask today, so the first reveal effect should keep them); which picture is drawn, beyond its size; real pixels in a browser, which are stage 5's; and the video's frames, which are stage 6's.
- 2026-12-23 — Stage 2 built (its decision): the page's words, controls and
  keys, and `player.ts`'s binding of them. For stage 3: the markup's words are
  in `src/exported/words.ts` (`MARKUP`, `PLAY_BUTTON`, `SPEEDS`), and what each
  part must be is in the head of `src/exported/parts.ts`; a test in
  `src/exported/` is to hold the builder's own copies equal to both. For stage
  5: `player.ts`, real focus and keys, and what a screen reader says of a
  focused timeline while the scene plays. Left by its reviews: wishes CORE-10.4
  to CORE-10.8.
- 2026-12-23 — Stage 3 built (its decision). For stage 4: `buildPage` takes the
  title from the Page title box, the scene, the background's type and bytes
  (given even when Show image is off), the ids of all the project's pictures and
  the player's script as text, which the editor must load; it never edits that
  script, so a source map comment or an error page in its place is for the
  editor to catch. The author's words for its three refusals, `scene`,
  `background` and `player`, are stage 4's, as are the file's name and saving.
  For stage 5: the look, the page with scripting off and the page whose script
  cannot be read were tried by hand in Chromium and are in no gate yet;
  Playwright's own reading of a page passes over what a `noscript` shows, so ask
  the browser's accessibility tree for it. Its pages, not a hand-written one,
  should be what the gate opens.
- 2026-12-23 — Stage 3 reviewed. For stage 4, the sentence on sharing: a shared
  page still holds labels that no moment reaches; the points and settings of
  hidden lines, leads and markers; the ids of pictures chosen but not drawn; a
  hidden background's size; and a shown photo's own bytes, with whatever the
  photo records of itself, such as its place and its camera. The sentence is to
  tell the author, or stage 4 is to settle it otherwise; which is the owner's to
  review (CORE-10.A12). Also for stage 4, WCAG 3.1.2 (language of parts, AA): a
  title or label in another language is marked as English, proper names being
  exempt; stage 4 could ask the author the page's language, and is to settle it
  (CORE-10.A18).
- 2026-12-23 — For stage 5, tests its reviewers found unproved: the list of
  speeds shown first, against the Tab order; text made faint under a pointer
  only; contrast in forced colours, measured by pixels, since axe gives false
  findings there when dark is preferred; the box's own size, never set by its
  canvas; the title's heading kept from sight; and that the look is there at
  all. A test must wait two frames before it reads the picture, which is not
  drawn at the instant the controls show.
- 2026-12-23 — Codex round 1 on stage 3 mended (its decision). For stage 4: the
  page's side of the language is built, so stage 4 adds only the list, English
  first, beside the Page title box, as the owner chose (CORE-10.A18), and passes
  its tag to `buildPage` as `language`: `en`, another tag such as `cy`, or an
  empty one for a language not known. A tag that is not well formed gives a
  fourth refusal, `language`, which a fixed list never meets. The page then
  marks the title and every label, and leaves both out of the canvas's name and
  description (CORE-10.A23 to A25); nothing in `src/exported/` or
  `src/adapters/html/` is left to do for it, but for a language written from
  right to left (wish CORE-10.10). The next free assumption is CORE-10.A27.
  CORE-10.A12's sentence on sharing is still stage 4's.
- 2026-12-23 — The mend reviewed. For stage 4: the page's English is exactly the
  tag `en`. `en-GB` or `EN` counts as another language, which takes the title
  and the labels out of the canvas's name and description for no gain, so the
  editor's list must pass exactly `en` for English. For stage 5, two faults that
  the gate does not catch, nor the try-out by hand: the two time readouts
  swapped on screen, and a press on the speed list's arrow not reaching the
  list; and the keys inside the open speed menu are unproved, since headless
  Chromium passes none to it.
- 2026-12-23 — Stage 4 built (its decision): "HTML page" in the Export region,
  with the title, the list of languages, the sentence on sharing and "Export
  HTML". For stage 5: `pageMade`
  (`tests/a11y/project.mjs`) reads a page from the bytes the editor downloads,
  and the journey `export-html` shows how to get one, so the gate can open a
  real one; a page plays only with a player whose mark is its own (`PAGE_SHAPE`,
  written in `src/exported/frame.ts` and `src/adapters/html/page.ts`), and
  whoever changes a key, a kind or a meaning in the page's data gives both the
  next number. Not yet measured: how long a page with a 16 MB picture holds the
  editor still. An aria snapshot that names no `[disabled]` matches a control
  that is off, so ask for that apart.
- 2026-12-23 — Codex round 1 on stage 4 mended (its decision): the title box
  marks its text with the language chosen (WCAG 3.1.2). The owner has reviewed
  CORE-10.A23 to A35, the sentence on sharing whole. Should CORE-08's "Text
  labels" switch land, that sentence's "Left out" part is also to name labels
  when the switch is off, as his card said (CORE-10.A28). For stage 5: the ids
  of pictures chosen but not drawn stay in the page, and an opened project's are
  kept as they are, so one can hold a name.
- 2026-12-25 — Stage 5 built (its decision). The owner's instructions in force
  for it, verbatim, of 25 December: "continue development through to 08:00, I
  am going to bed so cannot answer any questions. aim to use all the usage, so
  use fable." So its three open choices were settled for the night, as
  CORE-10.A40, A41 and the limits its decision names. For stage 6: `madePage`
  and `openPage` (`tests/a11y/project.mjs`) give a real exported page, one of
  each kind for each worker; `pageDrawn` reads its pixels, two frames after it
  opens; and a page is best paused by the focused timeline's own keys, which
  say nothing in the live region. Whoever adds a kind of page pays for one more
  export in each worker that opens it. A journey that plays holds the page's
  clock (`holdClock`); `page.clock.resume` comes before the page is opened
  again.
- 2026-12-29 — Stage 5 mended and closed (its decision). The owner's words in
  force for it, verbatim, by card. Of 25 December, on A36 to A41: "Accept them
  all (Recommended)", the card's own question saying "pictures in shared pages
  get neutral names, so file details don't leak" (read by the orchestrator on
  29 December in the chat where it was put, 25 December, 19:18 UTC; the answers
  file gives only the option chosen). Of 29 December, on Firefox, Safari and a
  real screen reader: "Land it, named untested (Recommended)", the card saying
  "Do not promise those three work until they are tried." For stage 6: words
  when a page stops, for A37's three cases, and for A42, when it plays on with a
  part missing, or wish CORE-10.5 says why not. The first picture is now drawn
  before the controls show (`src/exported/player.ts`), so the two frames' wait
  of the note of 23 December serves only the last layout.
  A state's interaction or function that plays holds the clock by
  `holdOpenPage`, which `openFile` lets go before the page is opened again.
