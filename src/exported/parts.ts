// CORE-10 stage 1: the parts of the exported page, by the id each has in the page's markup. The page builder (stage 3)
// writes every part; the player only finds them, since it may make no element that loads and write no markup (the
// network check, tests/bundle/no-network.test.mjs). The builder and the player may not import each other (the boundary
// rules), so the builder keeps ids of its own and a test in this folder, the one place that may read both, holds the
// two lists equal.
//
// What the page promises the player:
// - `data` is a script element of type application/json holding the page's data (frame.ts's `checkPage`).
// - `background` is the background picture as an img element, left out when the page has none to show.
// - `box` holds the canvas and is sized by the page alone, never by what is in it: the player fits the canvas to it.
// - `failure` is hidden until the page cannot play, and is then shown.
// - The page's last script calls `RoutePlotterPlayer.start()`, once the parts above are in the page.

/** Every part's id: the picture's, stage 1's own; then the controls' and the words', which stage 2 binds. */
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
