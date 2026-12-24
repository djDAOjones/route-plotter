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
  markers'); the picture's shape, width to height (the crowd's distances);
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
- [ ] The exported page plays a scene with an added feature the same as the
  preview, and refuses one its player does not know in words.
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
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: the shape: the declarations, the contract, the check, the fill
  and the composer; every feature's builder starts from this commit
- [ ] Stage 2: in and out: Save, Open, autosave, the exported page; the
  viewer's wish for less motion handed in by the preview and the exported page
- [ ] Stage 3: the editor's half: commands, scoped settings, the panels drawing
  an added section where its feature is

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-24

Next step: stage 1's second half, the composer, once CORE-08's stage 4 is on
main: merge main, then `src/player/compose.ts` binds, ends, evaluates
and draws added features, keeps the view inside the frame, and gains the test
that finds each feature's scenes; `CATALOGUE` gains its empty `added`. The
first half is built on the branch feat-08/stage-1: the schema's `added` kind,
`src/core/model/added.ts`, the contracts, the catalogue's `declarationsOf`, two
layers and the radial gradient (the decisions, 24 Dec).

Open question: Owner: should a ripple hold the lead at its stop until its last
ring has gone, as v3's "Wait during ripple" did? Recommended: yes, the ripple
alone, by its own switch, and never cutting a longer pause short. Owner: may
criterion 5's "width to height" read "height over width", as the app measures?
Recommended: yes.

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
