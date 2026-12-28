# CORE-24 — One shared limit on flashing

## Intent

Nothing a viewer sees should flash more than three times in any one second,
whatever the author combines: highlighted areas, arrival effects and reveals, in
the editor's preview, an exported page and a video alike. Today nothing bounds
them together, and no viewer can meet them until this is built. That is the aim.
The proof is narrower: what is counted stands in for flashing, since no
validated flash analyser is used here.

## Acceptance criteria

- [ ] The contract under "What stage 1 must settle" is written and backed by
  counterexample tests, and Codex has read it (a third round, `plan-flash`)
  before any builder starts on the rule.
- [ ] The rule is pure, in src/core/flashing/: at most three beginnings and
  three endings in any closed window of a second at any place. Tests hold the
  edge of exactly three and windows that cross a whole second; order and
  repetition do not change the answer; a planted fourth fails.
- [ ] Three counterexamples are tests that fail without the rule's counting: a
  shape moving within one place; a dip that does not reach nothing; an edge
  crossing a pixel again by the camera's motion.
- [ ] Areas and effects, with the whole frame as one place: the recorded area
  cases (stops 0.05 widths apart, no pauses, "at arrival", fades of 100 ms: five
  in a second, nine at 2×) and effects at close stops give at most three. A
  scene with nothing added, one area alone and one effect alone draw as before.
  A fade of 0 ms in a hand-written project obeys. A changed setting changes the
  answer at the next frame.
- [ ] Reveals, with places on the screen: the recorded case (a lead going by
  turns between two places 0.15 widths apart, 14 stops, 1 width a second: four
  in a second, seven at 2×) gives at most three; one pass of the lead draws as
  before; the camera's transform is in the count.
- [ ] Scenes that mix areas, effects and reveals, with and without the camera,
  keep the limit. They are built in memory, so none waits for FEAT-08.
- [ ] At the limit a sequence softens: the lead's timing, the stops and the
  scene's length do not change (the owner, 27 Dec).
- [ ] Above 2×, and after a drag, a jump or a reversal, the picture is held or
  shown without added features, and a reveal keeps the cover it had, never the
  whole picture (the owner, 27 Dec). The transport's whole accepted range, 0.1
  to 16 in both directions, is tested, with seeks, drags, reversals, repeated
  pause and resume, and changes of mode.
- [ ] The preview, a video and an exported page show the same thing at the same
  moment in ordinary play up to 2×. The page cannot be set faster; a video's
  timestamps never run faster than the scene's time times the top speed.
- [ ] A test fails when a feature is left out of the pass, when the camera's
  transform is, and when the rule above 2× is removed.
- [ ] A browser test on real canvases shows that the features were drawn; the
  cost is measured on a long scene; `project/a11y/coverage.json` says what is
  and is not measured. WCAG 2.3.2 is claimed no further than that evidence.
- [ ] The pull request that brings the shared rule answers the abstraction
  plan's §16, and a decision holds the answers.
- [ ] It changes only these paths: src/core/flashing/**;
  `src/core/feature/contract.ts`; `src/player/compose.ts`;
  src/player/transport/**; src/features/{highlighted-areas,arrival-effects,
  reveal-background}/**; `src/editor/shell/previewLogic.ts`; the video's
  `src/editor/export/exportJob.ts` and `src/adapters/video/framePlan.ts`;
  src/exported/**; tests/a11y/** and `project/a11y/coverage.json`; and their
  tests. Each stage's brief completes its own list first.
- [ ] Its pull request has a `## What to try` section for the owner, and its
  merge, which publishes, leaves the published page working (PLAN-7's line, wish
  PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [ ] Stage 1: Scoping: the contract for what is counted and what is presented,
  on paper and by counterexample tests, read by Codex
- [ ] Stage 2: the rule, pure, in src/core/flashing/
- [ ] Stage 3: the contract's member, the composer's pass, areas and effects,
  the whole frame as one place; after FEAT-10's stage 1b
- [ ] Stage 4: reveals, and places on the screen
- [ ] Stage 5: above the top speed, every output path, and the proof

Tick a stage in the commit that lands it on main.

## What stage 1 must settle

The mechanism is chosen: a schedule prepared when the scene is built, not a
guard on the frames shown. It takes every added feature's lit stretches and
holds the strength across the gap before a fourth flash. It is built for 2×, the
exported page's fastest. The contract settles the rest:

- What is counted: events, not lit places. An event is one renewed rise of one
  element's drawn strength: an area's opacity rising again after a fall, even
  one that did not reach nothing; one ring's passage; a reveal's edge passing in
  one stretch of the lead's travel. Backwards, a renewed fall. Fill, timed
  opacity and a separately drawn edge each count if they rise.
- An event passes any point once at most. Where the lead turns back or crosses
  its own path within a reveal's reach, or the camera's travel reverses, the
  stretch is split into a new event.
- Places: a place on the screen counts every event whose whole swept footprint,
  through the camera, touches it. That errs only toward softening. The whole
  frame as one place is safe and harsh; a finer grid relaxes it.
- When an event is charged: for the whole span in which its footprint could
  cross the place, not at its beginning. Bridging is checked on the adjusted
  drawing through the camera, since holding a moving shape's strength does not
  by itself keep a place covered.
- The still form: areas, effects and reveals are not drawn as usual, while the
  route, the picture and the camera are. It is not `lessMotion`, which also
  moves the camera. Once entered it is held for at least one real second.
- One allowance at presentation: entering and leaving the still form, seeks
  while paused, changes of direction (not every backward step) and the scheduled
  exposures are charged to one rolling allowance, kept from the frames actually
  painted. The preview schedules those apart from the transport's ticks. Where a
  change cannot yet be admitted, the last safe picture is held, the camera too.
- Changes without the playhead moving: a setting changed, undone or redone, a
  rebuilt schedule, and a resume draw on the same allowance.
- A suppressed reveal keeps the cover it had when the still form began.
- Recovery: when scrubbing stops, one explicit redraw that the allowance admits
  brings the true frame back, and the preview then idles.
- The brief's mandate: a flag chosen from what was shown before is a fourth
  input beside the time, the project and the seed. Ordinary play in one
  direction up to 2× keeps the three. No renderer keeps state.
- Still open: where in the composer the pass belongs; whether the reveal's model
  can see where the lead was; how pop, grow, pulse and the reveal's forms give
  their stretches; the cost on a long scene.
- The abstraction plan's §16.1, all eleven questions. Areas, effects and reveals
  are the consumers to compare.

## Now

Updated: 2026-12-28

Next step: stage 1, the contract, on paper and by counterexample tests; then
Codex's third round. FEAT-10's stage 1b is built first of the code.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10 and CORE-24, 2026-12-28
- [FEAT-02](./FEAT-02.md), [FEAT-03](./FEAT-03.md), [FEAT-10](./FEAT-10.md) and
  [FEAT-08](./FEAT-08.md): what is limited, and what waits for it
- `reviews/codebase-abstraction-and-auditability-plan-2026-09-22.md`: §16
- `project/digests/wcag-2.2-aaa.md`: 2.3.2, three flashes

## Notes

- 2026-12-28 — Opened by PLAN-10 from wishes FEAT-02.2, FEAT-03.6 and FEAT-10.2.
