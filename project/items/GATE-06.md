# GATE-06 — Tests that can fail by chance are made certain

## Intent

A sweep on 2026-12-03 found tests that can fail with no bug in the code, because an unseeded random draw or the wall clock decides them. The Save and Open timeouts went into pull request #203. This item makes the other three certain, so a red Verify run always means a real fault and never a reroll: the gesture property's reach checks (an unlucky 300 runs can reach no commit), the graph property's exact reach checks (two keys need a two-step set-up that 300 runs can miss), and the-echo accessibility journey's position-against-clock check (one stalled frame of about 150 ms fails it, since the player gains at most 100 ms a frame). Each test keeps catching the fault it was written for.

## Acceptance criteria

- The gesture property's reach checks (commit, cancel, tap) hold whatever the random runs draw, and a binding that never commits, or never cancels, still fails the test.
- The graph property's exact reach checks hold whatever the random runs draw: a fixed sequence reaches every key by itself (shown by a run of that sequence alone, logged), the random runs still follow it, and a refusal the commands no longer give still fails the test.
- The-echo journey is run with Playwright on Chromium before the change (20 runs, logged), fails under an injected stall of about 200 ms from the test side, and passes under the same stall after it; a playhead that runs slow, stops or goes back still fails it.
- No product code changes: only the two property test files and `tests/a11y/project.mjs` change outside the record, and no package changes.
- Typecheck, lint, vitest (the two property files also 20 times each), `npm run check:v4` and `node scripts/gate.mjs --lane gate` pass on the head, and `node tools/check.mjs` and `--commit` give 0 failures on every commit.
- Codex (gpt-6-astra) reviews the pushed range read-only and approves it.

## Now

Updated: 2026-12-03

Next step: Build the three fixes, one commit each, each with its plant.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): GATE-06, which files and builds this item (D312)
- `src/editor/canvas/gesture.property.test.ts`: the gesture property
- `src/core/model/commands/graph.property.test.ts`: the graph property
- `tests/a11y/project.mjs`: the-echo journey's checks
- `src/player/transport/transport.ts`: the player's 100 ms cap on a frame's advance (`MAX_GAP_MS`)
- The sweep, outside the repository: `/Users/uazjob/Code/route-plotter-prep/2026-12-03/CHANCE-SWEEP.md`, candidates 2 to 4

## Notes

- 2026-12-03 — Filed from the chance sweep of 2026-12-03 (Claude's reading, two refuters each, no diff applied). The owner chose, by card at 15:47 UTC, the label "One small PR off main (Recommended)" for the three candidates. The ID GATE-06 is the orchestrator's choice; sub-chat 227 builds it.
