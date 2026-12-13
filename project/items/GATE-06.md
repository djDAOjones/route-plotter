# GATE-06 — Tests that can fail by chance are made certain

## Intent

A sweep on 2026-12-03 found tests that can fail with no bug in the code, because an unseeded random draw or the wall clock decides them. The Save and Open timeouts went into pull request #203. This item makes the other three certain, so a red Verify run always means a real fault and never a reroll: the gesture property's reach checks (an unlucky 300 runs can reach no commit), the graph property's exact reach checks (two keys need a two-step set-up that 300 runs can miss), and the-echo accessibility journey's position-against-clock check (one stalled frame of about 150 ms fails it, since the player gains at most 100 ms a frame). Each test keeps catching the fault it was written for.

## Acceptance criteria

- [x] The gesture property's reach checks (commit, cancel, tap) hold whatever the random runs draw, and a binding that never commits, or never cancels, still fails the test.
- [x] The graph property's exact reach checks hold whatever the random runs draw: a fixed sequence reaches every key by itself (shown by a run of that sequence alone, logged), the random runs still follow it, and a refusal the commands no longer give still fails the test.
- [x] The-echo journey is run with Playwright on Chromium before the change (20 runs, logged), fails under an injected stall of about 200 ms from the test side, and passes under the same stall after it; a playhead that runs slow, stops or goes back still fails it.
- [x] No product code changes: only the two property test files and `tests/a11y/project.mjs` change outside the record, and no package changes.
- [x] Typecheck, lint, vitest (the two property files also 20 times each), `npm run check:v4` and `node scripts/gate.mjs --lane gate` pass on the head, and `node tools/check.mjs` and `--commit` give 0 failures on every commit.
- [x] Codex (gpt-6-astra) reviews the pushed range read-only and approves it.

## Now

Updated: 2026-12-03

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions-2026-12.md): GATE-06, which files and builds this item (D312)
- `src/editor/canvas/gesture.property.test.ts`: the gesture property
- `src/core/model/commands/graph.property.test.ts`: the graph property
- `tests/a11y/project.mjs`: the-echo journey's checks
- `src/player/transport/transport.ts`: the player's 100 ms cap on a frame's advance (`MAX_GAP_MS`)
- The sweep, outside the repository: `/Users/uazjob/Code/route-plotter-prep/2026-12-03/CHANCE-SWEEP.md`, candidates 2 to 4

## Notes

- 2026-12-03 — Filed from the chance sweep of 2026-12-03 (Claude's reading, two refuters each, no diff applied). The owner chose, by card at 15:47 UTC, the label "One small PR off main (Recommended)" for the three candidates. The ID GATE-06 is the orchestrator's choice; sub-chat 227 builds it.
- 2026-12-03 — The-echo, run on Chromium as the gate runs Playwright (its configuration and server, the journey alone by `--grep`, `--repeat-each`): 20 of 20 passed before any change. A 200 ms busy wait in one animation frame of the sampled second, from the test side only, failed it 10 of 10 ("gained 1062 ms over 1167 ms of frames": the playhead's 100 ms cap against the raw clock). The fix, as the sweep proposed: the clock sums each frame's interval up to 100 ms. After it the same stall passed 5 of 5 at each of frames 1, 2, 3, 30, 58 and 59, and with a 1,000 ms stall, and 20 of 20 passed with none. Plants in the player, each alone: advance × 0.9, failed with and without the stall; stopping at 0.5 s, and at 1.2 s, failed; going back 40 ms every 20 frames failed.
- 2026-12-03 — The gesture property: a fixed sequence, run first as fast-check's example, chosen over the sweep's fresh rounds, which make a miss rarer, not impossible. Run alone it reaches a commit, a cancel and a tap once each; with `numRuns` 301, 301 runs ran and the example once, so 300 random runs follow it. Plants in the binding: a drag threshold no move crosses, and a drag's up giving a cancel, fail the commit reach check; a cancel input giving a finish fails the per-run cancel check.
- 2026-12-03 — The graph property: the sweep's sequence, kept as proposed, run first as an example. Run alone it passes every reach check (all 15 refusals, both edges, an unchanged edit, a change by all 14 edits); with `numRuns` RUNS + 1, 301 runs ran and the example once. Plants in `graph.ts`: join's already-joined, or its no-such-point, given back as the route, each fails the refusals check. The runs and plants are in the lane's PROBE-227 folder.
- 2026-12-03 — Closed (sub-chat 236, records after #211). The owner merged #211 at 17:23 UTC on 3 Dec 2026 as `97e365c`, a merge commit of head `cb91a33`, on his question-card answer "Merge it (Recommended)". Each criterion ticked against its evidence (D314): the gesture, graph and the-echo runs and plants in the Notes above and the lane's PROBE-227 folder; #211's diff changes only the two property test files and `tests/a11y/project.mjs` outside the record, no package; on the head typecheck, lint and vitest (1,426 of 1,426; each property file 20 of 20) passed locally; the local `npm run check:v4` passed every step up to the accessibility pack, which port 4173, held by another chat, stopped, and CI's Verify ran v4's gate, the whole of `npm run check:v4` with the pack, green on the head (push 47153042467, pull request 47153092819) and on main after the merge (47161777229); `node scripts/gate.mjs --lane gate` fail 0; `node tools/check.mjs` 0 failures and `--commit` 0 failures on all seven commits; Codex (gpt-6-astra) reviewed the range read-only for sub-chat 227: APPROVE.
