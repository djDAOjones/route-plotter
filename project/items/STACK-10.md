# STACK-10 — Vite 8.3.8, clearing its development server's advisories

## Intent

Vite builds v4 and serves it while it is being worked on. `npm audit` lists six
advisories, rated high, for the development server of the version pinned today,
8.2.2; they are fixed in 8.3.8, and the built files are not affected
(`project/app/set1.json`). The owner chose the move in November and has now
asked for it to be scheduled. Authors see nothing new.

## Acceptance criteria

- [ ] `package.json` and `package-lock.json` pin Vite at 8.3.8 exactly, from
  8.2.2; no other package named in `package.json` changes its version. What the
  lock file moves with it is listed in the pull request.
- [ ] Vite's row in `THIRD_PARTY_NOTICES.md` and its pin in
  `project/app/set1.json` say 8.3.8, and that file's line on 8.2.2's advisories
  goes.
- [ ] `npm audit` no longer lists the six advisories; any it still lists for
  Vite is named in the pull request.
- [ ] `npm run dev` serves the editor, and `npm run build` makes the app and the
  exported player, each seen to work.
- [ ] It changes only the four files above and the record, in one small pull
  request of its own. If the new version needs a change anywhere else, the
  builder stops and says so.
- [ ] Its pull request has a `## What to try` section for the owner, and its
  merge, which publishes, leaves the published page working (PLAN-7's line, wish
  PLAN-7.2).
- [ ] The item's gate is green in CI, Codex has reviewed it read-only as
  `project/model-policy.md` says, and `node tools/check.mjs` and `--commit HEAD`
  give 0 failures.

## Now

Updated: 2026-12-25

Next step: wait for its place in the queue, after the first stages of FEAT-02,
FEAT-03, FEAT-06, FEAT-09 and FEAT-10 and CORE-11's stages 2 and 3, and before
CORE-22's stage 1; then make the change.

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-10, "The Vite upgrade joins Phase 8 as
  STACK-10"
- [November's decisions](../decisions-2026-11.md): PLAN-8, D55
- `project/app/set1.json`: the pinned set and the advisories

## Notes

- 2026-12-25 — The owner's instructions in force, word for word: "Schedule the
  upgrade" (25 Dec 2026); "Move to 8.3.8 (b) (Recommended)" (D55, PLAN-8's entry
  of 2026-11-21). Promoted from wish PLAN-8.8.
