# REFACTOR-02 — The five staged refactors of the review of 8 December

## Intent

Sub-chat 261's refactor review of v4 (8 Dec 2026, on `4177492`) staged
five local branches, each a change with no new behaviour and no test
assertion moved. The owner chose to file one small item for the five and
to land each branch singly, in the review's order, under this ID. Each
removes code carried twice or splits a file too large to read, so the
features to come (FEAT-01 first) build on one copy.

## Acceptance criteria

- [x] feature-timing-core: the markers and the labels take their walk
  order from one core module, `src/core/timing/order.ts`, and the labels
  the core's easing (wish CORE-04.11).
- [x] frame-source-stand-in: four tests import one hand-made frame
  source beside `FrameSource` instead of each carrying a copy.
- [x] io-refusals: the open path's shared refusals come from makers in
  `src/adapters/io/words.ts`.
- [x] overlay-own: the line's overlays call the kit's own-styles helper,
  and the guide and the redraw are one stroke.
- [x] canvas-dom-split: `src/editor/canvas/dom.ts` is split into its
  geometry, pen, live bindings and editing keys, `bindCanvas` unchanged.
- [x] Each lands alone, main merged in first by an ordinary merge and a
  quiet `npm test` run; the gate is green in CI, Codex (gpt-6-astra) has
  reviewed it read-only, and `node tools/check.mjs` gives 0 failures.

## Now

Updated: 2026-12-14

Next step: None.

Open question: None.

## Context and sources

- `src/core/timing/order.ts`: the walk order the two features share.
- `src/core/geometry/easing.ts`: the core's easing.
- `src/editor/canvas/dom.ts`: the canvas module the last branch splits.
- `project/decisions.md`: the filing entry of 2026-12-13.

## Notes

- 2026-12-09 — the owner's answer, word for word, by question card in
  the outside chat local_a7d04aec (about 00:40 UTC), on filing the five
  branches: "One small item (Recommended)".
- 2026-12-13 — filed by drive 9 with the first branch's landing, after
  CORE-12 stage 4 and DEF-102, as the owner set: "After stage 4
  (Recommended)".
- 2026-12-13 — feature-timing-core landed as `1de11f2` (#255; Codex
  gpt-6-astra round 1 of 7: approve; CI passed). As Codex named,
  DEF-102's Now and Notes mending rode in that commit, another item's
  lines, on the drive's brief (#254's owed limits); its other limits are
  REFACTOR-02.1 to .3.
- 2026-12-13 — frame-source-stand-in: `src/player/transport/standins.ts`
  holds the hand-made frame source four tests import; the three copies
  that differ stay where they are.
- 2026-12-13 — frame-source-stand-in landed as `953672c` (#256; Codex
  gpt-6-astra round 1 of 7: approve). CI's push run failed once on an
  accessibility journey this change does not reach (3.3.1, "no file
  chooser opened") while the pull request's run on the same head passed;
  the failed job, run again, passed. As Codex named, a fifth identical
  hand-made frame source stays in
  `src/editor/panels/sceneRebuild.test.ts` (REFACTOR-02.5).
- 2026-12-13 — io-refusals: `REFUSAL` in `src/adapters/io/words.ts`
  makes the open path's three shared refusals; makers, not constants,
  because `src/editor/shell/openLogic.ts` compares a held refusal by
  identity.
- 2026-12-13 — io-refusals landed as `bca343a` (#257; Codex gpt-6-astra
  round 1 of 7: approve; CI passed); its limits are REFACTOR-02.6 to .8.
- 2026-12-13 — overlay-own: main's merge met CORE-12 stage 3's line floor
  (FINDING-272) in `stretchOf`; kept both, main's floored width and the
  branch's `guideLook`. The branch's second commit, guide and redraw as
  one stroke, the review called optional; it lands as the branch holds it.
- 2026-12-14 — overlay-own landed as `2ddc7c9` (#258; Codex gpt-6-astra
  round 1 of 7: approve; CI passed); its limits are REFACTOR-02.9 to .11.
- 2026-12-14 — canvas-dom-split, the last: `dom.ts` 815 lines to about
  505, with `geometry.ts`, `pen.ts`, `live.ts` and `editKeys.ts`; three
  small departures from a move, as the review named (`silent`, `live`
  and `tellMove` exported, two doc comments, two unused re-exports gone).
  The item closes with it.
- 2026-12-14 — canvas-dom-split landed as `7b3a92d` (#259; Codex
  gpt-6-astra round 1 of 7: approve; CI passed), after one call lost its
  connection to GitHub and the owner said "Try again"; its limits are
  REFACTOR-02.12. All five have landed.
