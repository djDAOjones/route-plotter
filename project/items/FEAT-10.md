# FEAT-10 — Arrival effects

## Intent

A viewer's eye should be drawn to a stop as the lead reaches it. This item
brings v3's five beacons to v4, chosen stop by stop: ripple, glow, pop, grow
and pulse.

## Acceptance criteria

- [ ] Each stop can have one of ripple, glow, pop, grow or pulse, or none, with
  the settings v3 gave each; the route holds the values a stop takes when it
  sets none of its own.
- [ ] Ripple and glow are drawn round the marker; pop, grow and pulse change
  the marker's size, through the one contact point FEAT-08 makes for it.
- [ ] An effect starts when the lead arrives at that stop, on whichever branch
  the stop stands (DEF-57), and its timing is there as soon as a project opens
  (DEF-56). The scene waits for the last effect to settle.
- [ ] Each way of changing an effect's timing is pinned: the ripple's wait, a
  pulse's cycle over several stops, a reset (DEF-42.2).
- [ ] The recorded frames sample inside each effect's window, so none is missed
  (wish CORE-04.16, INTAKE.21).
- [ ] No effect flashes more than three times in any second at any setting
  (WCAG 2.3.2). Held now: one ripple, played straight through with the view
  fixed, at any speed. Still open: going back over an effect, a moving view, and
  effects that overlap, which the shared limit on flashing will cover (CORE-24).
  A viewer who asks for less motion sees each effect settled, never moving, in
  the preview and the exported page, as v3 did; a video never changes with its
  author's computer. FEAT-08 hands the wish in.
- [ ] Where the effect is a stop's only sign, a viewer who asks for less motion
  sees a still sign of the arrival; every wait and end time stays. It is drawn
  only where it passes with everything already admitted; where it is itself the
  fourth, it is left out and the author is told (F5), in the editor, which
  counts the project with less motion and without (O5) while its preview goes on
  moving as the video does, since a viewer may ask for it where the author did
  not. F5 and O5 are clauses of CORE-24.
- [x] Stage 1b: every ripple has three rings, at every size, in the total time
  it has today. The two recorded fast cases (500% at 2×, the default 1000% at
  4×) fail before and pass after; every legal size at every speed the transport
  accepts, both ways, gives at most three flashes in a real second, one ripple
  played straight through with the view fixed; the ripple's wait and the scene's
  end do not change.
- [ ] The preview, a video and an exported page show the same effect at the
  same moment, in ordinary play up to double speed.
- [ ] It changes only these paths: src/features/arrival-effects/**; one line
  each in `src/features/catalogue.ts` and `src/features/catalogue.editor.ts`,
  the lists of what the app holds; and
  src/features/markers/{model/markers,draw/markers}.ts and their tests, for one
  thing, reading the size FEAT-08's contact point gives, since only the markers
  draw a marker.
- [ ] Its pull request has a `## What to try` section for the owner; whatever
  screen or control it adds is covered by its own entries in `tests/a11y/` and
  `project/a11y/coverage.json`, shared files where it may add beyond its own
  paths; and its merge, which publishes, leaves the published page working
  (PLAN-7's line, wish PLAN-7.2).
- [ ] The item's gate is green in CI, Codex (gpt-6.3-astra) has reviewed it
  read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Stages

- [x] Stage 1: ripple and glow: timing, end, drawing
- [x] Stage 1b, Keep a fast ripple within the flash limit: three rings in the
  same total time
- [ ] Stage 2: pop, grow and pulse through the marker's size; the still sign of
  an arrival, for less motion
- [ ] Stage 3, on FEAT-08's stage 3: the stop's section, the route's values,
  the journeys; only once the flash bound holds at every playback speed

Tick a stage in the commit that lands it on main.

## Now

Updated: 2027-01-02

Next step: stage 2, pop, grow and pulse, and the still sign of an arrival for a
viewer who asks for less motion, which FEAT-08's stage 2 waits for. FEAT-10's
stage 2 waits for CORE-24's stage 3. Its draft is 6fb1ec54, on the branch
feat-10/stage-2-afresh, not closed. It brought the older branch's work
(bdc34213) over by hand to a main with stages 1 and 1b, the three rings among
them, so that merge is not made again. The owner keeps the draft on a condition,
by his card of 30 Dec 2026: "Keep it, after full checks", every line by a writer
who has read everything, then Codex.
No screen adds an effect before stage 3, which waits for FEAT-08's stage 3. One
ripple, played straight through with the view fixed, in either direction, now
keeps within three flashes a second at any speed. The owner, 26 Dec: effects
that overlap come under one limit shared with areas; reveals joined it by his
answer of 27 Dec (CORE-24), and FEAT-08's stage 2 waits for it.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10
- `reviews/v4-architecture-plan-2026-11-18.md`: §7, §8, §15, §16
- `v3/src/services/BeaconRenderer.js`: the five effects

## Notes

- 2026-12-24 — The owner's instruction in force, word for word: "I open Phase
  8, features as modules, today." Cut out of FEAT-01 by PLAN-10 so that one
  builder can own it.
- 2026-12-24 — v3's effects are closed-form in timeline time
  (v3/src/services/RenderingService.js:2162-2205), so they port as functions of
  the moment; the scale of a marker under pop, grow and pulse is read by the
  marker's own drawing there (`getBeaconScaleOverride`).
- 2026-12-25 — The owner's answer in force on the ripple's wait, by card on 24
  Dec: "Yes, with a switch (Recommended)". For the night of 24 to 25 Dec, as
  the orchestrator relayed what he typed: "continue development through to
  08:00, I am going to bed so cannot answer any questions".
- 2026-12-25 — The list of files widened on the owner's word, by card: "Yes, add
  them (Recommended)", the tests of the two markers files.
- 2026-12-25 — `src/core/timing/sceneLength.ts` and its test join the paths, for
  stage 1 alone, by the orchestrator, owner review pending (FEAT-10.A10): an
  effect that ran past 24 hours was cut short there.
- 2026-12-25 — Stage 1 closed: the ripple, with its wait, and the glow, recorded
  in four scenes. The owner's answers on it, by card, word for word: to
  FEAT-10.A3, "On (Recommended)"; to R13, a ripple where the lead starts, "No,
  not the first (Recommended)", and the switch's wording must say so, in stage
  3; to R14, a glow's end, "Yes, fade right out (Recommended)"; to FEAT-10.A9,
  what holds the lead, "No, only ripples (Recommended)"; to FEAT-10.A8, how a
  pulse ends, "Smoothly, as built (Recommended)". The last two bind stage 2.
- 2026-12-25 — The landing's Codex round 1 sent stage 1 back: the record said
  that the flash bound was checked, and the test checks it at normal speed only.
  The timing is unchanged in this stage, the claims are corrected, and the rest
  is FEAT-10.A11, by the orchestrator, owner review pending.
- 2026-12-26 — The owner, by card, word for word: to FEAT-10.A11, one ripple
  played faster than normal, "Yes, fix it first (Recommended)"; to FEAT-10.2,
  effects and areas that overlap, "Limit areas and effects (Recommended)", which
  changes what he took with FEAT-10.A5; to FEAT-10.A10, "Accept both
  (Recommended)"; to effects in the author's own preview under reduced motion,
  "Record it as an exception (Recommended)" (WCAG 2.3.3; FEAT-08's entry of this
  date).
- 2026-12-28 — Stage 1b closed: three rings in the same total time; the evidence
  is in the decision of this date. The owner's answer in force, by card on 27
  Dec, word for word: "Three rings (Recommended)", its text "Every ripple gets
  three slower rings. Cost: ripples no longer look exactly as they did in
  version 3, even at normal speed." On who builds, typed on 25 Dec: "build with
  opus (any effort is ok)", read as covering Opus 5.6 by the orchestrator, owner
  review pending (FEAT-10.A12).
- 2026-12-28 — Moved out of the criteria, which the progress page shows: stage
  1b's limit, "It changes only src/features/arrival-effects/**", which it kept;
  and where v3 settles an effect for less motion, `BeaconRenderer.js:965`.
- 2026-12-28 — The note above on `BeaconRenderer.js:965` is put right: that line
  only reads the preference. For a viewer who asks for less motion, v3 left out
  the ripple, glow and pulse, the marker held still, and kept pop and grow
  moving (lines 1117 to 1129). It did not settle each effect, so criterion 6
  overstates it; its rewording is wish FEAT-10.6.
- 2026-12-29 — The note above that puts `BeaconRenderer.js:965` right says too
  much of the marker. For less motion v3 left out the beacon, and with it the
  beacon's own scaling; but under Hide before and Hide after the marker still
  grew and shrank by itself (`v3/src/services/RenderingService.js`, lines 2352
  to 2375; `v3/src/services/MotionVisibilityService.js`, 525 to 526 and 542 to
  543). And v3 excepted video: an exported video kept every effect moving,
  whatever the viewer had asked for (`RenderingService.js`, line 1397).
