# STACK-09 — Item C, third part: the determinism guard widened and the player's no-network check, before CORE-08 and CORE-10

## Intent

The owner's decisions of 27 Nov 2026 put, before CORE-08 and CORE-10: "the determinism guard widened to `features/*/model`, `features/*/draw` and `player/compose.ts`; a no-network check on the player; `src/exported/player.ts` wired to the real player by CORE-10, so the bundle and closure tests stop proving a scaffold". This item takes the first two parts; the wiring stays CORE-10's, as his words say. It serves the app opinion's line 2, "a deterministic core with no wall clock wherever there's a timeline", in part: it checks that the drawing code and the player's composer use no global that reads the clock, a random number or the browser. That is necessary for the same project drawing the same frames, but it does not prove it: module-level mutable state, what a handed-in object leads to by property, text built at run time and code imported from outside the places judged are not checked. Stage 1 widens the existing purity guard (`src/core/model/purity.test.ts`) to the three places; stage 2 adds the player's no-network check. Tests and records only: no app code changes. Chosen as the next part by the orchestrator (the lane's D289) while the slider waits for the owner's merge; the ID is his to rename.

## Acceptance criteria

- Every source file under the features' model and draw folders, src/features/*/model and src/features/*/draw (their tests left out), and `src/player/compose.ts` is compiled and judged by the core's own checker and allowlists, each named by its real path; proved by the guard's listing test (named files in each place present, every name in its place, no test file read) and by a probe that added `Date.now()` to each real file and saw all 20 reported by path, an adapters file and a test file not.
- On `main`'s code every file in the three places passes; proved by the guard's run (12 model files, 7 draw files, the composer).
- A planted clock, random number, frame or timer request, host object, `performance.now()` or `document` in each place fails, naming its file and line, and so does a copy of the real `lead.ts` and `compose.ts` with a line added; proved by the planted cases and a red run with their expectations emptied.
- The core's own files, allowlists and planted cases are unchanged in strength; proved by the core's 22 cases passing unchanged in the widened file.
- A host type named only in a type position is not judged (erased before the code runs); proved by a planted case. Two things TypeScript calls a type run and are judged as values: a class's `extends` expression (declaration, class expression, mixin call) and an instantiation expression (`WeakRef<object>`), their type arguments not; `implements` and an interface's `extends` stay erased; proved by nine planted cases, the four that run failing before the mend. What the guard does not catch (text built at run time, what a handed-in object leads to by property, module-level mutable state, code imported from outside the places judged), and that a check of globals does not by itself prove the same frames, is said in the guard's head comment.
- Stage 2: the exported player makes no network request, judged on its build, never on source text: `tests/bundle/no-network.test.mjs` looks in built code for 27 kinds of request (fetch, XMLHttpRequest, WebSocket, EventSource, sendBeacon, a worker, shared or service worker, importScripts, a worklet module, RTCPeerConnection, WebTransport, `import()`, an Image or Audio of its own, a FontFace, createImageBitmap, an element that loads made by createElement, a `src`, `srcset`, `href` or `poster` set by property or setAttribute, markup written, `document.write`, CSS `url(` and `@import`, the page sent elsewhere, `window.open`, an absolute or protocol-relative URL written out) in two builds: `dist/player/player.js` as `npm run build` wrote it (the file shipped; until CORE-10 only the scaffold), and the whole player closure built as one player now (every source file the closure rule in `scripts/measures.mjs` admits, 48 today), so the renderer's kit, the composer, the catalogue and the features' model and draw code are judged before CORE-10 imports them. Nothing is allowed: the closure loads no picture, it draws what it is handed already decoded (`src/player/compose.ts`:22, :28, :51). Proved by both builds passing; by 27 planted entries in `tests/bundle/fixtures/network/`, each giving its own finding alone, a clean one giving none; by a red run with the check emptied (27 failed) and one with `fetch` added to `src/adapters/render/context.ts` (the closure build failed, naming it; reverted). What it cannot see, said in its head comment and a test: a name built at run time, a URL a handed-in object loads by a method no pattern names, a relative URL handed to a host object, and what the page holding the player does; it proves the code holds none of the named routes, not that no request is ever made.
- `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-01

Next step: the owner's merge (the item closes when #201 is merged).

Open question: None.

## Context and sources

- project/digests/app-opinion.md (line 2, enforced in part)
- src/core/model/purity.test.ts, src/player/compose.ts
- tests/bundle/no-network.test.mjs, tests/bundle/fixtures/network/
- [STACK-08](./STACK-08.md)

## Notes

- 2026-12-01 — Stage 1: the guard widened in one file, one program, one checker, so one rule judges the core and the three places alike; all 20 files pass on `main`'s code; the 34 cases (22 the core's, unchanged) pass.
- 2026-12-01 — Stage 1, Codex's mend (sub-chat 193; Codex's list for STACK-09, lines 1-3): the checker skipped everything TypeScript calls a type, and a class's `extends` is one, so `class Clock extends Date` passed while the emitted class reads the clock; an instantiation expression (`WeakRef<object>`) passed the same way. The hole was in the core's guard before this item; it is now closed for the core and the three places alike: those two are judged as values, their type arguments not. The head comment and Intent now say the guard's limits (line 2) and claim no more than it checks. The three "local path missing" warnings from the owner's quoted words stay (line 3). The core's 20 files and the 20 in the three places still pass; 43 cases.
- 2026-12-01 — `main` merged in (#200's slider, at `3f5dbe9`): the one conflict, two decision entries of the same day, settled by keeping both whole, newest first. Stage 2 (sub-chat 196): the player's no-network check on its build, as the criterion says; it serves the app opinion's player rule, "no React, no Carbon, no network". Found on the way, not mended (outside this item's paths): the build's own check in `vite.config.mjs`:29 refuses any bundle whose text says "export" before a word, so the closure built whole is refused for the words "a video export" in a description; CORE-10 meets it when it wires the real player.
