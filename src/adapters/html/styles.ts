// CORE-10 stage 3: the exported page's look, by the promises in the head of src/exported/parts.ts. v3's page is the
// model and gives the white, the text's colour and two greys (v3/src/services/HTMLExportService.js:181-300); the two
// blues are v4's theme's (src/ui/theme.scss); the focus ring is Carbon's, which that theme keeps; and the grey under a
// pointer, #e8e8e8, is the one v4's menus have (src/editor/kit/menuLook.css). All are written again here, since an
// adapter may not reach them.
// What each choice is for:
// 1. The picture has the room the rest leaves, and never less than the box's least height: when the words or the
//    controls take more, the page scrolls. The canvas is placed on its box, not in it, so it never decides its size.
//    That least height is in px, so that at 200% the words alone grow and the picture keeps to its place.
// 2. Text is sized in rem, wraps anywhere it must and stands in nothing of a fixed height or width, so none is lost at
//    twice the size (WCAG 1.4.4), at 320 px wide (1.4.10) or with wider spacing (1.4.12). The list of speeds in Firefox
//    is the one exception known (below). The space round the parts and between the controls is in px, so larger text
//    does not take the timeline's room twice over; the space inside a button or the list of speeds, the indent of the
//    summary's list and the gaps between its paragraphs are in rem, and grow. The timeline's times stand at its two
//    ends only where there is room for the longest a scene may have; with less, or in a browser that cannot measure
//    that room, the timeline has a row to itself and they stand under it. The list of speeds is drawn here, not by the
//    browser, whose own cuts its words short in a narrow window; so drawn, they wrap in Chromium. Firefox's own style
//    sheet forces no wrap, so there, at 320 px wide with text at 200%, the longest words are still cut, as they are in
//    the browser's own list. Safari is untried.
// 3. Text is at 7:1 or more, and a control's edge, thumb or track at 3:1 or more, on the surface behind it. Contrasts,
//    by WCAG's sum: #161616 on white 18.1, on #f4f4f4 16.5; white on #003a65 11.7; #767676 on white 4.5, on #f4f4f4
//    4.1; the focus ring #0f62fe on white 5.0, on #f4f4f4 4.5.
// 4. In forced colours the browser's own replace these, so what was drawn as a plain fill is drawn again by name. The
//    canvas alone keeps its white: the map's colours are the author's, and are chosen against it.
// 5. The summary is set for reading (WCAG 1.4.8, AAA): lines of 80 characters at most, a line and a half apart, and its
//    paragraphs a line and a half of those apart.
// 6. A page that cannot start shows why, with no empty picture beside it: at its top with scripting on, and with
//    scripting off in the summary's place.
// 7. What is kept from sight, the title's heading and the live region, is clipped alone: at the page's full width, at
//    its top and in the text's own size, so its words wrap and add nothing to what the page scrolls.
// 8. One light look whatever the device prefers, and nothing that moves.

/** The page's one style sheet. */
export const STYLES = `
:root { color-scheme: light; }
*, ::before, ::after { box-sizing: border-box; }
[hidden] { display: none !important; }
body {
  margin: 0;
  min-height: 100vh;
  display: flex;
  background: #fff;
  color: #161616;
  font: 1rem/1.5 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  overflow-wrap: anywhere;
}
main { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; }
.unseen {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  margin: 0;
  clip-path: inset(50%);
  font: inherit;
}

#player-box { position: relative; flex: 1 0 auto; min-height: max(192px, 60vh); overflow: hidden; }
#player-canvas { position: absolute; inset: 0; margin: auto; background: #fff; forced-color-adjust: none; }

#player-failure { margin: 16px; padding: 16px; border: 1px solid #767676; border-left: 4px solid #161616; }
#player-failure:not([hidden]) ~ #player-box { display: none; }
@media (scripting: none) { #player-box { display: none; } }

#player-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 8px 16px;
  background: #f4f4f4;
  border-top: 1px solid #767676;
}
button, select {
  min-width: 2.75rem;
  min-height: 2.75rem;
  max-width: 100%;
  margin: 0;
  padding: 0.5rem 1rem;
  border: 1px solid #767676;
  border-radius: 0;
  background: #fff;
  color: #161616;
  font: inherit;
  letter-spacing: inherit;
  word-spacing: inherit;
  cursor: pointer;
}
select { appearance: none; padding-right: 1.75rem; white-space: normal; }
/* The list's arrow, in the room kept at its end: two edges of a square on its corner, which forced colours draw too.
   Its margins and the gap before it come to no width, so the list stands as if it were not there. */
.speed::after {
  content: '';
  flex: none;
  width: 0.5rem;
  height: 0.5rem;
  margin: 0 0.75rem 0 calc(-1.25rem - 8px);
  border: solid;
  border-width: 0 2px 2px 0;
  transform: translateY(-25%) rotate(45deg);
  pointer-events: none;
}
button:hover, select:hover { background: #e8e8e8; }
#player-play { border-color: #003a65; background: #003a65; color: #fff; }
#player-play:hover { border-color: #10263b; background: #10263b; }
/* The wider of its two words, taking room and no height, so the button never changes width under a pointer. */
#player-play::after { content: attr(data-widest); display: block; height: 0; overflow: hidden; visibility: hidden; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #0f62fe; outline-offset: 2px; }

.timeline { flex: 1 1 24rem; container-type: inline-size; }
.timeline, .track, .speed { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; min-width: 0; }
.track { flex: 1 1 14rem; row-gap: 0; }
#player-time-now, #player-time-in-all { font-variant-numeric: tabular-nums; white-space: nowrap; }
#player-time-in-all { margin-left: auto; }
#player-timeline {
  flex: 1 0 100%;
  order: -1;
  min-width: 0;
  min-height: 2.75rem;
  margin: 0;
  appearance: none;
  background: transparent;
  cursor: pointer;
}
@container (min-width: 32rem) {
  .track { flex-wrap: nowrap; }
  #player-timeline { flex: 1 1 0; order: 0; }
}
#player-timeline::-webkit-slider-runnable-track { height: 0.25rem; background: #767676; }
#player-timeline::-moz-range-track { height: 0.25rem; background: #767676; }
#player-timeline::-webkit-slider-thumb {
  appearance: none;
  width: 1.5rem;
  height: 1.5rem;
  margin-top: -0.625rem;
  border: 0;
  border-radius: 50%;
  background: #003a65;
}
#player-timeline::-moz-range-thumb {
  width: 1.5rem;
  height: 1.5rem;
  border: 0;
  border-radius: 50%;
  background: #003a65;
}

.summary { padding: 16px; border-top: 1px solid #767676; }
.summary h2, .summary p, .summary ol { max-width: 52ch; margin: 0; }
.summary h2 { font-size: 1rem; font-weight: 600; }
.summary ol { padding-inline-start: 3rem; }
.summary p:has(+ p) { margin-bottom: 2.25rem; }
.summary ol + p { margin-top: 2.25rem; }

@media (forced-colors: active) {
  button:focus-visible, select:focus-visible, input:focus-visible { outline-color: Highlight; }
  #player-timeline::-webkit-slider-runnable-track { background: CanvasText; }
  #player-timeline::-moz-range-track { background: CanvasText; }
  #player-timeline::-webkit-slider-thumb { background: Highlight; }
  #player-timeline::-moz-range-thumb { background: Highlight; }
}
`;
