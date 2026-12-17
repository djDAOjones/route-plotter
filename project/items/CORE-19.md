# CORE-19 — The six untrue controls and the sliders' number

## Intent

Six of CORE-12's controls say or offer something the drawing does not do,
and the settings sliders show their value only at their ends and to a
screen reader. An author who moves Trail length past 80%, Tint past 60%, or
Marker turns on a plain marker sees words change and nothing drawn change.
This item makes each of the six true and gives every slider its number, as
one short piece of work right after CORE-12, on the owner's answers by card
of 17 Dec 2026, word for word: on the six, "Right after stage 7
(Recommended)"; on the sliders' number (B-06), "With the six controls
(Recommended)".

## Acceptance criteria

- [ ] Marker turns and Marker angle are offered only where the drawing uses them (wish CORE-12.43).
- [ ] Marker turns and Marker angle on a stop say "As route" and offer Reset to route only if the route has such a setting (wish CORE-12.44).
- [ ] Trail length's range or words say what is drawn past 80% of the way walked (wish CORE-12.25).
- [ ] Tint's range or words say what is drawn past 60% (wish CORE-12.10).
- [ ] Head colour and Marker colour are true of what is drawn for picture heads and markers (wishes CORE-12.26, CORE-12.42).
- [ ] Every setting slider shows the value it holds, tied to it by `aria-describedby` (UI-06 B-06, wish CORE-12.8).
- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.

## Now

Updated: 2026-12-17

Next step: once CORE-12 lands, put the four choices of how to mend the six
to the owner, recommendation first, then build in its own worktree cut
from main.

Open question: How each of the six is made true, four choices, is the
owner's; none is asked yet.

## Context and sources

- [CORE-12](./CORE-12.md) (stage 7's Notes, 2026-12-17)
- [The decisions](../decisions.md): CORE-12, "Stage 7, the close"
- [The wish-list](../wish-list.md): CORE-12.8, .10, .25, .26, .42, .43, .44
- reviews/ui-06-gui-review-2026-10-08.md (B-06)
- src/features/markers/editor/MarkerSection.tsx, src/editor/panels/stopLooks.ts
- src/features/line/editor/LineSection.tsx, src/features/background/editor/BackgroundSection.tsx
- src/features/lead/editor/LeadSection.tsx, src/editor/kit/SettingSlider.tsx

## Notes

- 2026-12-17 — Filed by CORE-12 stage 7 (sub-chat 300) on the owner's two
  answers quoted in the Intent; the number is the next free after CORE-18.
  CORE-12 closes with B-06 set aside for now.
