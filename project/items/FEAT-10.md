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
  (WCAG 2.3.2): open, held at normal speed only (FEAT-10.4). A viewer who asks
  for less motion sees each effect settled, never moving, in the preview and the
  exported page, as v3 did (BeaconRenderer.js:965); a video never changes with
  its author's computer. FEAT-08 hands the wish in.
- [ ] Stage 1b: every ripple has three rings, at every size, in the total time
  it has today. The two recorded fast cases (500% at 2×, the default 1000% at
  4×) fail before and pass after; every legal size at every speed the transport
  accepts, both ways, gives at most three flashes in a real second, one ripple
  played straight through with the view fixed; the ripple's wait and the scene's
  end do not change. It changes only src/features/arrival-effects/**.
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
- [ ] Stage 1b, Keep a fast ripple within the flash limit: three rings in the
  same total time
- [ ] Stage 2: pop, grow and pulse through the marker's size
- [ ] Stage 3, on FEAT-08's stage 3: the stop's section, the route's values,
  the journeys; only once the flash bound holds at every playback speed

Tick a stage in the commit that lands it on main.

## Now

Updated: 2026-12-28

Next step: stage 1b, three rings in the same total time, for every ripple: the
owner's answer of 27 Dec. `rippleMs` works the time out from the count of rings
today, so the two are parted first.
Then stage 2, built on the branch feat-10/stage-2 and held. Its tip, bdc34213,
took in stage 1 at 19da4401, before it landed, so it lacks what stage 1 landed
with (2a9a6bb2), the change to `src/core/timing/sceneLength.ts` for one; and it
is older than stage 1b. No screen adds an effect before
stage 3, which waits for FEAT-08's stage 3 and for unfinished work: the flash
bound fails when played faster. Four flashes in a real second: a 500% ripple at
2× on an exported page, the default 1000% at 4× in the preview (wish FEAT-10.4,
FEAT-10.A11). The owner, 26 Dec: that is fixed first, before FEAT-08's stage 2,
and effects that overlap come under one limit shared with areas. Reveals joined
that limit by his answer of 27 Dec (CORE-24).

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
