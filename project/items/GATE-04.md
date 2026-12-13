# GATE-04 — The accessibility run's port is settable

## Intent

The accessibility run always takes port 4173 and refuses to start if it is taken, so two chats on one machine cannot run it at once; on 24 Nov one waited on the other. This item makes the port settable, with 4173 as the default, so that two runs can pass side by side and nothing changes for anyone who sets nothing. It is built after CORE-05 merges, because CORE-05's branch has changed `tests/a11y/project.mjs`.

## Acceptance criteria

- [x] With nothing set, the port is 4173 and the server's command reads exactly as now.
- [x] With the setting given (an environment variable is the lean; no design is fixed), the preview server and the run both use that port.
- [x] Two runs on two ports pass side by side on one machine.
- [x] The gate's own test that pins the command's words changes in the same pull request.
- [x] It changes only these paths: vite.config.mjs, tests/a11y/project.mjs, scripts/gate.test.mjs and the record's files for this item.
- [x] Its pull request has a `## What to try` section saying in one line that nothing visible changes.
- [x] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-04

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-9, which files this item
- [The owner's answers of 24 Nov](../../reviews/v4-owner-answers-review-2026-11-24.md): the record PLAN-9 cites
- `vite.config.mjs`: the preview server's port, line 88 on `main` at 1a819a5
- `tests/a11y/project.mjs`: `ORIGIN`, line 11, and the server's command, line 72, on `main` at 1a819a5
- `scripts/gate.test.mjs`: the test that pins the server's command, line 645 on `main` at 1a819a5
- [CORE-05](./CORE-05.md): the item whose branch changes `tests/a11y/project.mjs`
- [The decisions](../decisions-2026-12.md): D317, the setting's name `ACCESSIBILITY_PORT` and its range

## Notes

- 2026-11-24 — Filed by PLAN-9. The owner's typed word of 24 Nov, whole, to a chat's list of suggestions: "execute all suggestions in the appropriate chat". The suggestion, sixth on that list, as he read it, in the asking chat's words, not his: "make the accessibility run's port settable, which only matters once two lanes run". The orchestrator placed it as an item of its own, built after CORE-05 merges (D216 in the night's decisions list, in force unless he objects); the acceptance criteria are the orchestrator's, his to change.
- 2026-12-04 — Built by sub-chat 240 on branch `gate-04/build` off `main` at `a2c42c7`, after CORE-05 merged. The setting is the environment variable `ACCESSIBILITY_PORT` (D317), read once in `tests/a11y/project.mjs`: unset or empty gives 4173 and the server's command `npm run preview -- --port 4173 --strictPort --configLoader native`, as before; a whole number from 1024 to 65535 is the preview server's port and the run's address; anything else stops the run naming the setting. Not an `A11Y_` name, which the run's launcher drops before Playwright's workers load the same file. `vite.config.mjs` is unchanged: the command's `--port` overrides its preview port. Criteria ticked (D314) on this evidence: the first two and the fourth by four new tests in `scripts/gate.test.mjs`, each red on its own planted fault, with the old test's pin now on the command's template; the third by two `npm run a11y` runs at once on 4174 and 4175, 01:30 to 02:02 UTC, each passing (54 checked, 0 failed of 81 applicable), while another chat's run held 4173 for the first twenty minutes; the fifth by the branch's diff (`tests/a11y/project.mjs`, `scripts/gate.test.mjs`, `project/items/GATE-04.md`, `project/decisions.md`).
- 2026-12-04 — Closed (sub-chat 236, records after #215). Orchestrator 102 merged #215 at 03:05:21 UTC on 4 Dec 2026 as `e2ce6dc`, a merge commit of head `6e663b2`, under the owner's typed word for the night, "Yes, merge overnight". The last two criteria ticked (D314) on this evidence: #215's body has a `## What to try` section whose one line is "Nothing visible changes: the app and the live site are exactly as before."; CI's Verify on the head green (push 47253041392, pull request 47253062376) and on main after the merge (47256521505); Codex (gpt-6-astra) reviewed the range read-only for sub-chat 240: APPROVE, all nine criteria; `node tools/check.mjs` 0 failures on the head, and `--commit` 0 failures on both of #215's commits (`1b9694c`, `6e663b2`).
