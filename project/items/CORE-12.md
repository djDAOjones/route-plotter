# CORE-12 — The core panels and the points list

## Intent

A new route shows only the core (the plan's §9): the points list and the Line, Lead, Marker, Label and Pause sections, with the scene's Background, Timing and Export sections. This item builds those panels and lists in the shell's slots.

## Acceptance criteria

- [ ] The points list selects and reorders by drag and keyboard; the scene's route list reorders by drag and keyboard and sets the drawing order (INTAKE.2's reorder).
- [ ] The route panel's Line and Lead sections, the stop panel's Marker, Label and Pause sections and the scene panel's Background, Timing and Export sections are the core modules' `editor/` parts, listed in src/features/catalogue.editor.ts.
- [ ] The stop panel's Marker section (the owner's D301 answer, 2 Dec 2026, "Yes, all three (Recommended)"), and its Label section by the same rule (brief 219's application, the orchestrator's, for stage 5's per-stop labels, which share the form; listed for the owner's review): a field the stop has not set shows the route's value faintly ("as route"), so the stop's own settings stand out; each field has "reset to route"; a field can be set on several selected stops at once.
- [ ] The route panel's Lead section: the head's colour choice reads the line's colour (`headColourFrom`, D296), shown as such (Codex 206 Q4).
- [ ] The panels' half of "what the interface can author, a project can open", each control at its limits (the plan's §15, rule 6).
- [ ] A new route shows about fourteen controls (M5); the panel shows what is selected however it was selected (DEF-88).
- [ ] It changes only these paths: src/editor/panels/**, src/editor/lists/**, the editor parts of the core modules under src/features/, src/features/catalogue.editor.ts, and (D322) src/editor/App.tsx, src/editor/kit/, src/editor/shell/settings.ts, src/editor/store/command.ts, each with its tests, src/core/model/commands/order.ts with its test, and scripts/measures.mjs.
- [ ] Its held lines in the plan's §16 are passed or weighed, each named in the pull request; UI-06's open findings are read as inputs to the panels.
- [ ] Its pull request has a `## What to try` section for the owner; whatever screen or control it adds is covered in `tests/a11y/project.mjs` and `project/a11y/coverage.json`, shared files where it may add its own entries beyond its own paths; and its merge, which publishes, leaves the published page working (PLAN-7).
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-04

Next step: Stage 1 after CORE-18; stage 3 after stages 1 and 2 (sub-chat 244's plan of seven stages).

Open question: None.

## Context and sources

- [The decisions](../decisions.md): PLAN-6
- `reviews/v4-architecture-plan-2026-11-18.md`: §9, §12, §15, §16, §19
- `reviews/v4-stock-take-2026-11-18.md`: the held list
- `reviews/ui-06-gui-review-2026-10-08.md`: UI-06's findings

## Notes

- 2026-11-18 — Filed by PLAN-6 from the architecture plan (`reviews/v4-architecture-plan-2026-11-18.md`, §19). The owner's instructions in force, verbatim: "Core with storytelling basics" (Q9); "The lead is in the core" (Q24); "An Add feature list (Recommended)" (Q17). Under the owner's overnight grant G3, "Proceed on recommendations (Recommended)" (word for word in the plan's Appendix A), this item builds on the plan's recommended options, each provisional until he rules; those bearing on it: A8 (the plan's §18; the night's decisions list).
- 2026-11-19 — PLAN-7 opens Phase 7 and adds the criterion on the pull request's `## What to try` section, accessibility coverage and the published page, from what Phase 6 taught: every app merge now publishes (PUB-01), the publishing step copies the section to the live `version.json`, and v4's gate runs the accessibility run at AAA (STACK-03). Each new screen or control is declared in `tests/a11y/project.mjs` (its state, snapshot, interactions and kept functions; a journey that meets something it cannot check is extended in the same pull request) and each feature it adds or rules out is recorded in `project/a11y/coverage.json`, never the catalogue.
- 2026-11-21 — PLAN-8: for D124 the owner chose "Raise file limit (b)" (`reviews/v4-owner-answers-bulk-2026-11-20.md`): a saved file is to hold a full scene. Owed, not done (wish PLAN-8.1): until io's limits are raised, a project with each control at its limits may be refused by Save.
- 2026-11-27 — Moved here from CORE-06 by D277 (provisional, stands unless the owner objects), owed from CORE-05's close, because the first setting slider arrives with these panels: DEF-42.1's page half, a setting slider being dragged rebuilds the timing at most once a frame; and the proof that a new setting gets a new Carbon slider.
- 2026-12-03 — Three requirements from the owner's D301 answer (2 Dec 2026, by question cards: he asked "what is your opinion on best ux?" and chose "Yes, all three (Recommended)"), written into the criteria by CORE-13 stage 7 (D305): in the stop panel's Marker section (and, by the orchestrator's brief 219, not the owner's words, its Label section), an unset field shows the route's value faintly ("as route"), each field has "reset to route", and a field can be set on several selected stops at once. With Codex 206's note (Q4) that the Lead section shows the head's "line's colour" choice.
- 2026-12-04 — D322 (the orchestrator's choice, standing unless the owner objects; listed for his review): the seventh criterion's paths are widened to add src/editor/App.tsx, src/editor/kit/, src/editor/shell/settings.ts, src/editor/store/command.ts (each with its tests), src/core/model/commands/order.ts (with its test) and scripts/measures.mjs, since filling a slot edits App.tsx, the kit has no choice or colour control, the shell's fitter fits numbers only, no command sets or clears a field on several stops or reorders, and M5 is owed in scripts/measures.mjs (sub-chat 244's plan, "What the code says first").
- 2026-12-04 — Stage 2 of seven built (sub-chat 245), nothing mounted: the kit's `Setting` takes any kind of value; a choice (Carbon's large `Select`), a colour (swatches, the house's own on Carbon's tokens since Carbon has none, each a 44 px target with a 3:1 edge) and a switch for a setting, their logic in `src/editor/kit/choices.ts`; the shell's fitter fits any field kind; the stop fitter (`stopSetting`) shows the route's value while no selected stop holds one ("as route"), nothing while they differ, sets a field on every selected stop as one step and resets it to the route; the commands `setPointSetting` and `clearPointSetting`. Left to stages 3 to 5: the panels that mount them, "as route" shown faintly, the swatch lists and contrast measured on the page. No criterion is wholly met yet.
- 2026-12-04 — Stage 2 after Codex 245's changes (sub-chat 247): picking the colour held, in any case, keeps it as spelt and makes no undo step; a mix is still set. A swatch picked is a ring inside its chip and focus Carbon's ring outside it, so both show at once; in forced colours the chip keeps its colour (`forced-color-adjust: none`), its edge and picked ring take CanvasText and Canvas and focus takes Highlight. jsdom is not in the suite, so `choiceControls.test.ts` reads these rules from the stylesheet; the accessibility run in `tests/a11y/` is to check a picked-and-focused swatch on the page, normal and forced colours, once stage 3 or 4 mounts the swatches. The colour says the colour held in words under the swatches (swatch name and hex, the hex alone for no swatch, "Mixed"); the choice, colour and switch say "Mixed" for stops that differ and "Not available" (held) when there is nothing there, the switch never showing Off for either; the switch and colour show a refusal's words. The stop fitter's `read` may give none (null) where an empty field draws as nothing (a stop's picture with no route picture), while an edit sets only a stop's own value; `mixed()` tells a mix from a route or stop gone. "As route" is what an empty field draws, which is the route's value except for the marker's rotation (upright) and turn (0), which the route has no setting for; stage 3 words those as the default, not "as route". Not tested: that each component's press handler hands the refusal to its state (no page in the suite); `refusalOf` and the markup with a refusal are.
