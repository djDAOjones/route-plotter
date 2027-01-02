// CORE-24 stage 2, part 1: the window the flash limit counts in (CORE-24's contract, clauses W1 and W2). It is
// one length of the scene's own time, both ends counted, the same for every output: what is safe in one is safe in all.
// It is a length and its reasons: what is counted in it is the rule's, and nothing calls the rule before stage 3.
//
// It is all of the scene whose changes can be painted within one closed real second. The preview needs the most:
// 1. At the top speed, a second of real time is two of the scene.
// 2. One of the transport's longest steps comes before that second. A change is charged whole (W3), so what that
//    second's first picture shows may have begun as far back as the picture before it.
// 3. One more, because the preview paints the position of the tick before (`src/editor/shell/previewLogic.ts`, (g)), so
//    the second's pictures can be a step further apart in the scene than the ticks that paint them.
// The other outputs need less, and take the same length: an exported page paints each advance at once and needs no
// second step (2,200 ms); a video plays at 1×, and a second of it covers 1,200 ms at most, at 10 frames a second.
//
// It holds in uninterrupted play: each advance painted once, in order, at most one tick late, on the same clock. Play
// begun again is P4's to guard, and advances not painted are P5's, both at stage 5. Play faster than the top speed,
// which the transport allows, is not what this length is for: its picture takes the still form, in which no area, no
// effect and no added edge shows and the camera rests, and the route moves on in that (P2, P3).
//
// It holds for a scene of up to a day, 86,400,000 ms (W1). In a longer one the moments themselves are rounded, and a
// step can come out longer than it is here: what holds there is P5's, which counts what is painted. Within a day there
// is one exception: a clock's many small steps can each be rounded up, and together carry the scene further in one
// second than is reckoned here, though none is too long. P5 catches that before it is painted.

/** The fastest play the limit counts at, as a multiple of normal speed (the owner's word). Anything faster is P3's. */
const TOP_SPEED = 2;

/** The length WCAG 2.3.2 counts flashes in, in real milliseconds. */
const SECOND_MS = 1000;

/**
 * The furthest one frame of play can move the clock, in real milliseconds, before the speed. It is the transport's
 * `MAX_GAP_MS`, stated again because the core cannot reach the player; the transport's test holds the two equal.
 */
export const LONGEST_STEP_MS = 100;

/**
 * The window, in milliseconds of the scene, both ends counted. Worked out, not typed, so that a change to the speed or
 * the step it rests on changes it too.
 */
export const WINDOW_MS = TOP_SPEED * (SECOND_MS + LONGEST_STEP_MS + LONGEST_STEP_MS);
