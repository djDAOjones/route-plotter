// CORE-10 stage 1: the parts of the exported page, by the id each has in the page's markup. The page builder (stage 3)
// writes every part; the player only finds them, since it may make no element that loads and write no markup (the
// network check, tests/bundle/no-network.test.mjs). The builder and the player may not import each other (the boundary
// rules), so the builder is to keep ids of its own, and stage 3 is to add the test in this folder, the one place that
// may read both, that holds the two lists equal: there is none yet.
//
// What the page promises the player:
// - `data` is a script element of type application/json holding the page's data (frame.ts's `checkPage`).
// - `background` is the background picture as an img element, left out when the page has none to show.
// - `box` holds the canvas and is sized by the page alone, never by what is in it: the player fits the canvas to it.
// - `canvas` is an image to a screen reader (role="img"), named, and described by `summary`.
// - `failure` has role="alert" and is hidden until the page cannot play. It holds the markup's failure line (words.ts)
//   and `failureReason`, empty: the reason is written first, then the part is shown, so it is read out whole.
// - `controls` is a group named by words.ts and is hidden until every control in it answers. Each is the browser's own:
//   `play` and `skipToStart` buttons (type="button"), `play` reading "Play" and with no aria-pressed, since its text
//   changes instead; `timeline` a range input, 0 to 1000 by 1, at 0; `speed` a select of words.ts's speeds, on Normal.
//   Each has its words as a visible label, and the last two have autocomplete="off", so a page come back to does not
//   show an old place or speed.
// - `timeNow` and `timeInAll` stand at the timeline's ends, in no live region: the timeline says both.
// - `summary` stands under its heading, outside `controls`; the player fills it.
// - `spoken` has role="status" and aria-atomic="true", is empty, and is kept from sight without `hidden`, outside
//   `controls`; nothing else on the page writes in it.
// - The look, stage 3's own: targets of 44 px (24 the floor); text at 7:1 and controls' edges at 3:1; a 3 px focus ring
//   at 3:1; all of it still seen in forced colours; nothing lost at 320 px wide or with wider text spacing; no
//   transitions; a hidden part is not displayed, whatever its style; and `play` is as wide with either word, or the
//   timeline moves under a pointer about to press it.
// - The page's last script calls `RoutePlotterPlayer.start()`, once the parts above are in the page.

/** Every part's id: the picture's, then the controls' and the words'. */
export const PARTS = {
  data: 'player-data',
  background: 'player-background',
  box: 'player-box',
  canvas: 'player-canvas',
  failure: 'player-failure',
  failureReason: 'player-failure-reason',
  controls: 'player-controls',
  play: 'player-play',
  skipToStart: 'player-skip-to-start',
  timeline: 'player-timeline',
  timeNow: 'player-time-now',
  timeInAll: 'player-time-in-all',
  speed: 'player-speed',
  summary: 'player-summary',
  spoken: 'player-spoken',
} as const;
