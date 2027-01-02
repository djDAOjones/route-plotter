# FEAT-08 — The place added features are kept, checked and drawn

## Intent

An author's added features need somewhere to live before any can be built:
today the save file, the check at Open, the composer and the panels name the
core's modules field by field and hold nothing else. This item makes that one
place, so that each feature after it is a folder and one line in each
catalogue. A person sees nothing new; a project with a feature in it saves,
opens, plays, exports and undoes.

## Acceptance criteria

- [ ] The scene, a route, a point and a line can each hold settings for added
  features, keyed by the feature's id. A feature that is not added has no key:
  the file holds nothing for it.
- [ ] A feature declares its own settings in its own `model/`, never in
  `src/core/config/settings.ts`. The core and the adapters never import a
  feature: whoever may read the catalogue (the editor, the player, the exported
  page) hands its declarations in. A caller that hands in none refuses a file
  holding a feature; it never drops one.
- [ ] Open checks every added setting as it checks the core's: a missing field
  takes its default, a value out of range or a field not known is refused by
  name, and a feature this build does not know is refused by name. The save
  format's version goes up once, here, for the whole phase; every file an
  earlier preview saved still opens.
- [ ] The composer evaluates, draws and times an added module only on a route
  (or scene) that has it, in catalogue order. A project with no added feature
  draws every recorded frame exactly as before.
- [ ] The contract gives an added module what the phase's features need and
  nothing more: its own settings on each point and line; the route's core
  settings, to read (the edge reads the line's, an arrival effect the
  markers'); the picture's shape, height over width (the crowd's distances);
  whether the viewer asked for less motion, passed in and never read from the
  browser; for a scene module, the route it follows with its whole timeline, so
  it knows the main head's order of stops, when each is reached and when left;
  and a way for one route module to say how large a stop's marker is drawn
  (FEAT-10's pop, grow and pulse).
- [ ] The drawing surface gains a radial gradient, which v3's glow, reveal and
  soft edges are drawn with and v4's `DrawContext` lacks; the recorder writes
  it down.
- [ ] Editing a route keeps the added settings right: a duplicated point takes
  a copy, a split line gives both halves its own, a deleted one takes its
  settings with it; Undo and Redo restore them. Proved as a property over the
  real commands.
- [ ] A setting made by the editor for an added feature is scoped to that
  feature, one gesture one undo step, and is the same object at every draw, as
  the core's are.
- [ ] In ordinary play up to double speed the exported page plays a scene with
  an added feature the same as the preview; it refuses one its player does not
  know in words.
- [ ] Before stage 2 opens sharing, three things stand: a reveal has a still or
  stepped form for a viewer who asks for less motion, counted by the shared
  limit with everything drawn beside it (CORE-24); an arrival has its still sign
  (FEAT-10's criterion, for its stage 2); an author is warned of an area without
  its edge. Nothing is shared unprotected without the owner's word.
- [ ] Before stage 2 opens any project, the editor tells its author of each cue
  the shared limit softened or left out (O5, a clause of CORE-24), with no panel
  needed; proved first with a project softened and nothing left out.
- [ ] It is proved with a feature made for the tests alone, never listed in the
  catalogues; `npm run measures` counts no file beyond the two catalogues that
  names an added feature (M1) and no feature importing another (M2).
- [ ] The abstraction plan's §16 is answered for each new shared part, the
  optional members counted.
- [ ] It changes only these paths: src/core/schema/**, src/core/model/**,
  `src/core/feature/contract.ts`, src/player/**, `src/features/catalogue.ts`,
  `src/features/catalogue.editor.ts`, src/adapters/io/**,
  src/adapters/render/**, `src/adapters/storage/recovery.ts`,
  `src/adapters/html/page.ts`, src/exported/{frame,player,words}.ts,
  src/editor/store/**,
  src/editor/shell/{settings,session,previewLogic,openLogic,saveLogic,pictureLogic}.ts,
  src/editor/export/{playerText,htmlExporterLogic}.ts,
  src/editor/panels/{sections,routeSections,stopSections}.ts,
  src/editor/panels/{RoutePanel,ScenePanel,StopPanel}.tsx (drawing the added
  sections), src/editor/recovery/** (the declarations handed in only) and their
  tests. All
  are shared files: it edits them once, so that the features after it need not.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: the shape: the declarations, the contract, the check, the fill
  and the composer; every feature's builder starts from this commit
- [ ] Stage 2: in and out: Save, Open, autosave, the exported page; the
  viewer's wish for less motion handed in by the preview and the exported page
- [ ] Stage 3: the editor's half: commands, scoped settings, the panels drawing
  an added section where its feature is

Tick a stage in the commit that lands it on main.

## Now

Updated: 2027-01-02

Next step: wait. Stage 2, in and out, does not start before CORE-24's last
stage, stage 5, the shared limit on flashing over areas, effects and reveals,
is on main. It waits for FEAT-10's stage 2 too, which draws the still sign of an
arrival. The owner, 27 Dec: "Yes, wait for both (Recommended)"; the other of the
two, FEAT-10's stage 1b, the fast ripple's fix, landed on 28 Dec (c00d4ac). Then
Save, Open, autosave and the exported page take the catalogue's declarations,
the save format's version goes up once, and the check gains the 20,000 crowd
dots in all (wish FEAT-08.4).

Open question: Owner: which stage builds a reveal's form for less motion, which
must stand before stage 2 opens sharing? Recommended: a short stage of FEAT-03,
before this item's stage 2.

## Context and sources

- [The decisions](../decisions.md): PLAN-10
- `reviews/v4-architecture-plan-2026-11-18.md`: §8, §9, §13, §16
- [FEAT-01](./FEAT-01.md): the list this was cut from

## Notes

- 2026-12-24 — The owner's instruction in force, word for word: "I open Phase
  8, features as modules, today." This item is cut out of FEAT-01 by PLAN-10,
  whose criteria held it in the words of the plan's §8 ("one folder and one
  line in each catalogue"); on main at dec3530 that is not yet true, since
  `ROUTE_SETTINGS` and `SCENE_SETTINGS` (`src/core/model/scene.ts`) and
  `Fitted` (`src/editor/panels/sections.ts`) name each core module.
- 2026-12-24 — Unlanded work meets it in `src/adapters/io/format.ts`,
  `src/exported/frame.ts`, `src/editor/shell/settings.ts`,
  `src/editor/panels/sections.ts` and `src/features/catalogue.editor.ts`
  (CORE-08 stage 4), `src/adapters/html/page.ts` (CORE-08 stage 4, CORE-10
  stage 5), `src/exported/player.ts` (CORE-10 stage 5),
  `src/adapters/storage/recovery.ts` (DEF-103) and `src/adapters/io/save.ts`
  (DEF-104). So it is built on CORE-08 stage 4's branch and lands after it; the
  others are merges, not needs.
- 2026-12-24 — The owner's words for this item, as the orchestrator's start
  message gives them, not seen by this session at first hand: "Start FEAT-08",
  typed in answer to "Shall I start the FEAT-08 scoping session now, on Fable
  at xhigh as your model policy says for scoping?", and later "Carry on".
- 2026-12-24 — Stage 1's shape is settled on paper (the decisions) and not
  built. For stage 2, still to ask the owner: whether
  `src/editor/shell/goldens/` joins the paths, since its golden is the file
  Save writes, version included; and what "a full scene always saves" covers
  once features add values, since the limits in `src/adapters/io/limits.ts`
  were set for the core alone. For stage 3: FEAT-08.2, and a part of the stop
  panel for each line out (a crowd's weight) and one shown only on the route
  a scene feature follows (a camera's zoom).
- 2026-12-25 — Stage 1 built (the decision of that day). The owner, by card,
  word for word: to FEAT-08.A1, "Beneath everything (Recommended)"; to A2,
  "Stop at the frame edge (Recommended)"; to A3, "Accept (Recommended)"; to A4
  to A7, "Accept all four (Recommended)"; to the ripple's wait, "Yes, with a
  switch (Recommended)"; to the lead's heading, "Yes, move it (Recommended)"; to
  criterion 5's wording, "Yes, change the wording (Recommended)"; to R9, the
  tint under a reveal, "Yes, hide it too (Recommended)"; to R16, the crowd's
  dots, "Yes, 20,000 in all (Recommended)". For stage 2, of the wish for less
  motion in the owner's own editor (R7, asked of FEAT-06's camera): "No, viewers
  only (Recommended)", its text "Your preview always shows the camera, so it
  matches your video."
- 2026-12-26 — The owner, by card, word for word: to the author's own preview
  under reduced motion, "Record it as an exception (Recommended)", its text
  "Reason: the preview has to show what the video will show, and it moves only
  when you press Play or move along the timeline. Cost: authors who are
  sensitive to motion have no still preview."; to a ripple played faster than
  normal, "Yes, fix it first (Recommended)", its text "Cost: opening and sharing
  projects with added features (FEAT-08 stage 2) waits for it."
- 2026-12-27 — The owner, by card, word for word: to what stage 2 waits for,
  "Yes, wait for both (Recommended)", its text "The shared limit still has to be
  planned." Both are the fast ripple's fix and the shared limit on overlapping
  areas, effects and reveals. Not chosen: "Only the ripple's fix".
