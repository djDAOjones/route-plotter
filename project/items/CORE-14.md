# CORE-14 — A label fades over half a second of the lead's moving, whatever the pauses

## Intent

A label's fade is half a second on a route with no pauses and shorter on one with pauses, because v3's sum was copied: the review of 24 Nov put it at 312 ms on a 10-second walk with 6 seconds of pauses. The owner chose a fade of 500 ms of the lead's moving whatever the pauses. It changes code CORE-04 merged, so it is an item of its own, built after CORE-05 merges.

## Acceptance criteria

- [x] Under `fade in` and `fade in and out`, a label's fade lasts 500 ms of the lead's moving time, whatever the route's pauses.
- [x] The tests hold the review's case (500, not 312) and a route with no pauses unchanged.
- [x] Wherever a comparison with v3 pins the old figure, it is changed with the reason written beside it.
- [x] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [x] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-04

Next step: None.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-9, which files this item; CORE-04, whose labels it changes
- [The owner's answers of 24 Nov](../../reviews/v4-owner-answers-review-2026-11-24.md): D203's question, his label and the option's words
- `src/features/labels/model/timing.ts`: `fadesOf`
- `src/features/labels/model/labels.ts`: where the fade is applied

## Notes

- 2026-11-24 — Filed by PLAN-9, from D203. The owner's label, "Half a second (b) (Recommended)", whose option read "500 ms of the lead's moving, whatever the pauses. One line and its test figures." Both the label and the option's words are the asking chat's; what he chose is the option. The figures 312 and 500 are the review chat's arithmetic from reading the code: nothing was run, and this filing verified nothing; the building chat does. The orchestrator placed it as an item of its own after CORE-05 merges (D217 in the night's decisions list, in force unless he objects); the acceptance criteria are the orchestrator's, his to change.
- 2026-12-04 — Built by sub-chat 241 in one draft pull request off main (`a2c42c7`). The fade's base is the walk's moving time (D318, the reading of D203 on a fork): a straight route fades over 500 moving ms whatever its pauses, a route with no pause as before. Criteria 1 to 3 ticked as checked (D314): the new `src/features/labels/model/timing.test.ts` holds the review's case (500, not 312) and routes with no pause unchanged; the four tests in `src/player/labelsTiming.test.ts` that pinned v3's pause figures carry the new figure with v3's and the reason beside it, and two drawn goldens change on purpose (`grows.txt`'s fade moment moves from 2,813 to 2,711 ms; `trail.txt` draws two labels beginning to fade in), said in `src/player/goldens.test.ts`. The paths were widened to those four player files by orchestrator 102 after FINDING-241. Criteria 4 and 5 wait for the pull request's CI, Codex and the merge's publish. No screen or control is added, so nothing in `tests/a11y/` or `project/a11y/`.
- 2026-12-04 — Codex 241's words, fixed by sub-chat 241 (no code changed): under D318 a pause can still change a fork's window, as it moves one way's lines against the other's and so changes how far they overlap (on the test fork, 4 s at B gives B 166⅔ ms for 200); a straight route's window is 500 ms whatever its pauses, so criterion 1 holds as the owner's words were put, for a route without forks, and the consequence is in D318. The fork test's words now say what it proves (that fork stays at 200 ms) and that its helper counts whole elapsed ms (v3's 312.5 reads as 313). In `grows.txt` Middle's label alpha moves from .874 to .875 with the new moment's timestamp rounding, not "still .875". The pull request's `## What to try` cannot be done by hand until CORE-12's panels let the owner set pauses and label looks; the tests and goldens show it.
- 2026-12-04 — Closed (sub-chat 242, records only, off main `6467cee`). Criteria 4 and 5 ticked (D314) against evidence. Criterion 4: #216's body has `## What to try` (it says the change cannot be tried by hand until CORE-12's panels, and points to the tests and goldens); no screen or control was added, so `tests/a11y/project.mjs` and `project/a11y/coverage.json` gain nothing; on main after the merge (`9904e19`, 05:12 UTC 4 Dec, by orchestrator 102 under the owner's "Yes, merge overnight") Verify 47272198759 passed, and the next publish, from `61147c3` (#218, which holds `9904e19`), Publish 47274682369, wrote 4.0.0-preview.21 as `6467cee`, its pages build 47274865072 passed; the published page read over HTTP at 08:27:50 UTC 4 Dec answers 200, its script and style answer 200, and its `version.json` names preview 21 from `61147c3` (lane PROBE-242/live-page.txt); loaded headless in the repository's Playwright at 10:21 UTC 4 Dec (lane PROBE-242/load-published.cjs, output published-load.txt, picture published-page.png), it answers 200 and draws the editor's Open project, Help, the preview's canvas and the transport (Skip to start, Play, Skip to end), with no console error, page error or failed request, so the merge left the published page working (PLAN-7). Criterion 5: #216's head `47fd9a7` green in CI, Verify push 47269410706 and pull request 47269412863; Codex (gpt-6-astra, read-only) reviewed it, Codex 241 CHANGES on words only, fixed, then Codex 241b "VERDICT: APPROVE"; `node tools/check.mjs` and `--commit` gave 0 failures on each of the branch's commits (lane CORE-14-MERGE-STATE.md). Every criterion is now met; the backlog line is out and the trajectory line in.
