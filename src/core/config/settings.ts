// CORE-01: the core modules' settings, each field declared once with the schema helper (the plan's §13). A route has
// its line, lead, markers, labels and pauses; the scene its background, graphics, clock and export. Ranges and
// defaults are v3's, carried: each comment names the line in v3/ it comes from. Where v4 narrows v3's open check to
// what v3's control could show, so that a value that opens is one its control can show (DEF-20.2, INTAKE.29), it says
// so. Every time is an exact time in milliseconds of scene time, never a share of a duration (A2a).
import { LIMITS } from './limits';
import { boolean, choice, colour, number, optional, reference } from '../schema/field';

const VERMILLION = '#d55e00'; // Okabe-Ito, v3's route colour (v3/src/config/constants.js:42)

export const LINE_SETTINGS = {
  colour: colour({ default: VERMILLION, description: 'The colour the route is drawn in.' }),
  // v3/src/utils/pathWidthScale.js:12–13; default v3/src/config/constants.js:43.
  thickness: number({ default: 3, min: 1, max: 40, unit: 'pixels', description: 'How thick the route is drawn.' }),
  // v3's five path visibility modes (v3/src/config/constants.js:330–335), in v4's words; v3's default was the second.
  appearance: choice({
    choices: ['whole', 'grows', 'shrinks', 'trail', 'hidden'],
    default: 'grows',
    description: 'How the route appears over time: whole, growing behind the lead, shrinking, as a trail, or hidden.',
  }),
  // v3/src/config/constants.js:270–271; default v3's model default, 0.20 (v3/src/config/constants.js:269), which
  // v3/src/main.js:171 gives every new project. v3's most, 4, narrowed to 0.8 (CORE-19, CORE-12.25): the trail is never
  // drawn past four fifths of the way walked (line.ts, TRAIL_CAP), so a longer one only slowed its closing. A saved
  // value past it is lowered at open (src/adapters/io/lower.ts).
  trailLength: number({
    default: 0.2,
    min: 0.04,
    max: 0.8,
    unit: 'times',
    description: 'A trail’s length, as a share of the route.',
  }),
  // CORE-13: v3's three line styles (v3/src/services/RenderingService.js:2657–2671, applyLineStyle; v3's fourth,
  // `squiggle`, is a shape, CORE-13's stage 2); default v3's, solid (v3/src/models/Waypoint.js:39, and the route's
  // `pathStyle` a new stop took, v3/src/utils/waypointCardActions.js:95).
  dash: choice({
    choices: ['solid', 'dashed', 'dotted'],
    default: 'solid',
    description: 'How the route’s line is drawn: solid, dashed or dotted.',
  }),
  // CORE-13 stage 2 (D294): v3's three path shapes, its names and its default, `line` (v3/src/models/Waypoint.js:44–45,
  // pathShape; drawn by v3/src/services/PathCalculator.js:171–300, applyPathShapes). Laid across the drawn curve by
  // src/core/geometry/lineShape.ts. v4's `randomised` is not v3's look: a smooth seeded curve through points, where v3
  // shook every point (PathCalculator.js:278–290); the owner chose to keep it on 3 Dec 2026 (D307).
  shape: choice({
    choices: ['line', 'squiggle', 'randomised'],
    default: 'line',
    description: 'The route’s line: plain, wavy (squiggle) or wobbling at random (randomised).',
  }),
  // v3's shapeAmplitude, 1 to 50 in steps of 1, default 10 (v3/index.html:519, v3/src/models/Waypoint.js:47–50), in
  // units its renderer divided by 500, "so 5 = 1%" (PathCalculator.js:234), and its readout showed 10 as "2%". v4 saves
  // that percent: v3's value over 5, so v3's 10 is 2 and its range 0.2 to 10. v3 took the share of each axis; v4 takes
  // it of the image's width, across the curve, so a wave is as tall whichever way the line runs (on a square image the
  // two agree).
  amplitude: number({
    default: 2,
    min: 0.2,
    max: 10,
    unit: 'percent',
    description: 'How far a wavy or randomised line swings to each side of its curve, as a share of the image’s width.',
  }),
  // v3's shapeFrequency, 1 to 20 whole waves, default 5 (v3/index.html:526, Waypoint.js:51–52). v3's comment says "per
  // 100 path points", but its code draws that many waves on each stretch, by the share of the stretch walked
  // (PathCalculator.js:236, :268); v4 does as the code does, measured along the stretch's length, never by sample.
  frequency: number({
    default: 5,
    min: 1,
    max: 20,
    integer: true,
    unit: 'count',
    description: 'How many waves a wavy or randomised line makes on each stretch.',
  }),
};

export const LEAD_SETTINGS = {
  visible: boolean({ default: true, description: 'Whether the lead is drawn; a hidden lead still times its route.' }),
  timing: choice({
    choices: ['speed', 'total time'],
    default: 'speed',
    description: 'Whether the lead moves at a set speed or walks its route in a set total time.',
  }),
  // v3's 1 to 4,000 canvas pixels a second, default 200 (v3/src/controllers/UIController.js:49–50,
  // v3/src/config/constants.js:11), re-based on a 1,000-pixel-wide image, as v4 measures in image widths (DEF-79).
  speed: number({
    default: 0.2,
    min: 0.001,
    max: 4,
    unit: 'image widths per second',
    description: 'How fast the lead moves.',
  }),
  // v3's duration, default 10 s (v3/src/config/constants.js:10), at most a day (v3/src/app/persistence.js:74).
  totalTimeMs: number({
    default: 10_000,
    min: 1,
    max: LIMITS.timeMs,
    unit: 'milliseconds',
    integer: true,
    description: 'How long the lead takes to walk its route, when timed by total time.',
  }),
  startsAtMs: number({
    default: 0,
    min: 0,
    max: LIMITS.timeMs,
    unit: 'milliseconds',
    integer: true,
    description: 'When the lead sets off.',
  }),
  // v3/index.html:775; default v3/src/config/constants.js:50.
  headSize: number({
    default: 8,
    min: 4,
    max: 24,
    unit: 'pixels',
    integer: true,
    description: 'How large the lead’s head is drawn.',
  }),
  // CORE-13 stage 3 (D296): the head's look, once for the route, as v3 kept it (`styles.pathHead`, a route-wide setting
  // since 18 Aug 2026, v3/src/models/Waypoint.js:122–123), with v3's defaults (v3/src/app/persistence.js:99–107). v3's
  // own picture (`imageAssetId`) is `headPicture` below (stage 3b, D297).
  // v3's head styles, its names and default (v3/index.html:733–739, v3/src/utils/pathHeadPresets.js; drawn by
  // src/features/lead/draw/lead.ts). v3's fifth, `none`, is v4's `visible` above: a hidden lead draws no head.
  headStyle: choice({
    choices: ['dot', 'arrow', 'drone', 'custom'],
    default: 'arrow',
    description: 'What the lead’s head is: a dot, an arrow, the drone picture or your own picture.',
  }),
  // v3's pathHead.color, default #111111.
  headColour: colour({ default: '#111111', description: 'The colour the lead’s head is drawn in.' }),
  // New in v4 (D296, CORE-13's "per-line colour"): the head may take the colour of the stretch it is on instead. Saved
  // as its own choice, not as an empty headColour, because a field that may be empty is new as empty, and a new head
  // is v3's near-black: so `own` is the default and headColour keeps its value while `line` is chosen.
  headColourFrom: choice({
    choices: ['own', 'line'],
    default: 'own',
    description: 'Whether the head is drawn in its own colour or in the colour of the stretch of line it is on.',
  }),
  // v3's pathHead.rotationMode: `auto` turns with the route, `fixed` stays upright; default auto.
  headRotation: choice({
    choices: ['auto', 'fixed'],
    default: 'auto',
    description: 'Whether the head turns to follow the route or stays upright.',
  }),
  // v3's pathHead.rotationOffset, default 0. v3's open checked only that it was a number (v3/src/app/persistence.js:388);
  // v4 narrows it to what v3's control could show, −180 to 180 degrees (v3/index.html:765). The control stepped by 5;
  // v4 takes any whole degree in that range.
  headTurn: number({
    default: 0,
    min: -180,
    max: 180,
    unit: 'degrees',
    integer: true,
    description: 'A further turn of the head, in degrees, whether it follows the route or stays upright.',
  }),
  // CORE-13 stage 3b (D297): v3's pathHead.imageAssetId, the author's own picture for a custom head, by the id of one
  // of the project's pictures (`images`, src/adapters/io/format.ts). v3 refused a file naming a picture it did not hold
  // (v3/src/app/persistence.js:513–516), as the check at open does here by this declaration alone; the editor's check
  // sees the same ids (`checkScene`). Only a custom head draws it; on another kind it is kept, not drawn, so going back
  // to custom finds the picture still chosen, as v3 kept imageAssetId whatever the style. New as empty.
  headPicture: optional({
    of: reference({ list: 'images', description: 'One of the project’s pictures, by its id.' }),
    description: 'Your own picture for the head, drawn when the head is your own picture; empty for none.',
  }),
};

export const MARKER_SETTINGS = {
  // v3's five waypoint visibility modes (v3/src/config/constants.js:342–347), in v4's words; default v3's model
  // default, hide before (v3/src/main.js:172).
  appearance: choice({
    choices: ['always', 'from arrival', 'until arrival', 'at arrival', 'never'],
    default: 'from arrival',
    description: 'When a stop’s marker shows: always, from the lead’s arrival, until it, only at it, or never.',
  }),
  // v3/index.html:194; default v3/src/config/constants.js:44.
  size: number({
    default: 8,
    min: 4,
    max: 16,
    unit: 'pixels',
    integer: true,
    description: 'How large a stop’s marker is drawn.',
  }),
  colour: colour({ default: VERMILLION, description: 'The colour of a stop’s marker.' }),
  // CORE-13 stage 7 (the owner's D302 answer, 2 Dec 2026): the route's markers may take the route's own line colour
  // (LINE_SETTINGS.colour), never a stretch's, as the head's "line's colour" (headColourFrom, D296). Its own choice, as
  // headColourFrom is: `own` is the default, so a project draws as before, and `colour` keeps its value while `line`
  // is chosen. A stop's own marker colour (POINT_FIELDS.markerColour) still wins.
  colourFrom: choice({
    choices: ['own', 'line'],
    default: 'own',
    description: 'Whether stops’ markers are drawn in the markers’ own colour or in the route’s line colour.',
  }),
  // CORE-13 stage 4 (D301): v3's route-wide markerStyle (v3/src/main.js:234), its four. Stage 7 (the owner's D301
  // answer, 2 Dec 2026) adds your own picture, under the name a stop's own style gives it (POINT_FIELDS.markerStyle,
  // `custom`), so one picture can be set once for every stop of the route. Default v3's dot.
  style: choice({
    choices: ['dot', 'square', 'flag', 'custom', 'none'],
    default: 'dot',
    description: 'How a stop’s marker is drawn: a dot, a square, a flag, your own picture or none.',
  }),
  // CORE-13 stage 7 (the owner's D301 answer): the route's own marker picture, by the id of one of the project's
  // pictures, checked at open by this declaration alone and by `checkScene` in the editor, as the head's own picture
  // is (headPicture, D297). A stop's own picture (POINT_FIELDS.markerPicture) wins; only a stop drawn as your own
  // picture draws it, and with none it is drawn as a dot. Kept, not drawn, under another style. New as empty.
  picture: optional({
    of: reference({ list: 'images', description: 'One of the project’s pictures, by its id.' }),
    description: 'Your own picture for every stop’s marker, drawn when the marker is your own picture; empty for none.',
  }),
};

export const LABEL_SETTINGS = {
  // v3's four text visibility modes (v3/src/config/constants.js:367–371); default v3/src/models/Waypoint.js:84.
  appearance: choice({
    choices: ['off', 'on', 'fade in', 'fade in and out'],
    default: 'fade in',
    description: 'How a stop’s label shows: never, always, fading in on arrival, or fading in and out.',
  }),
  // v3/src/config/constants.js:381–383, 388–390, 393–396, 399–407.
  size: number({ default: 16, min: 16, max: 48, unit: 'pixels', integer: true, description: 'The label’s text size.' }),
  width: number({
    default: 15,
    min: 5,
    max: 50,
    unit: 'percent',
    integer: true,
    description: 'The label’s width, as a share of the video frame’s width.',
  }),
  offsetX: number({
    default: 0,
    min: -50,
    max: 50,
    unit: 'percent',
    integer: true,
    description: 'How far the label sits right of its stop, as a share of the video frame’s width.',
  }),
  offsetY: number({
    default: 0,
    min: -50,
    max: 50,
    unit: 'percent',
    integer: true,
    description: 'How far the label sits below its stop, as a share of the video frame’s height.',
  }),
  textColour: colour({ default: '#1a1a1a', description: 'The label’s text colour.' }),
  backgroundColour: colour({ default: '#ffffff', description: 'The colour behind the label’s text.' }),
  backgroundOpacity: number({
    default: 0.85,
    min: 0,
    max: 1,
    unit: 'times',
    description: 'How solid the colour behind the label is.',
  }),
};

/** The pauses module's one setting, carried by each stop; a new stop takes its default. */
export const PAUSE_SETTINGS = {
  // Default v3/src/config/constants.js:16; at most v3/src/app/persistence.js:76.
  pauseMs: number({
    default: 1_500,
    min: 0,
    max: LIMITS.pauseMs,
    unit: 'milliseconds',
    integer: true,
    description: 'How long the lead pauses at a stop.',
  }),
};

export const BACKGROUND_SETTINGS = {
  showImage: boolean({
    default: true,
    description: 'Whether the background image shows, while editing, playing and in exports.',
  }),
  // v3's tint, −100 darker to +100 lighter (v3/src/config/constants.js:294–295; v3/index.html:978), narrowed to 60%
  // each way (CORE-19, CORE-12.10): v3 drew no more than 60% of a cover (TINT_OPACITY_MAX, constants.js:296), so past
  // it the slider moved and the picture did not. A saved value past it is lowered at open (src/adapters/io/lower.ts).
  tint: number({
    default: 0,
    min: -60,
    max: 60,
    unit: 'percent',
    description: 'How much the background is darkened (below 0) or lightened (above 0).',
  }),
  // v3/index.html:987.
  zoom: number({
    default: 100,
    min: 50,
    max: 400,
    unit: 'percent',
    description: 'How large the background image is drawn.',
  }),
};

export const GRAPHICS_SETTINGS = {
  // What v3's renderer draws (v3/src/services/RenderingService.js:143); v3's open check took up to 16
  // (v3/src/app/persistence.js:394), which drew at 4: INTAKE.29.
  scale: number({
    default: 1,
    min: 0.25,
    max: 4,
    unit: 'times',
    description: 'How large lines, markers and labels are drawn.',
  }),
};

export const CLOCK_SETTINGS = {
  length: choice({
    choices: ['from content', 'fixed'],
    default: 'from content',
    description: 'Whether the scene runs until everything in it has finished, or for a fixed length.',
  }),
  fixedLengthMs: number({
    default: 10_000,
    min: 1,
    max: LIMITS.timeMs,
    unit: 'milliseconds',
    integer: true,
    description: 'The scene’s length, when fixed.',
  }),
  // Hold at end's range, v3/src/config/constants.js:23–24, also bounds Hold at start (CROWD-05.1's candidate).
  holdAtStartMs: number({
    default: 0,
    min: 0,
    max: 10_000,
    unit: 'milliseconds',
    integer: true,
    description: 'How long the first frame holds before anything moves.',
  }),
  holdAtEndMs: number({
    default: 2_000,
    min: 0,
    max: 10_000,
    unit: 'milliseconds',
    integer: true,
    description: 'How long the last frame holds.',
  }),
};

export const EXPORT_SETTINGS = {
  // v3/index.html:1023, 1028.
  width: number({
    default: 1920,
    min: 100,
    max: 7680,
    unit: 'pixels',
    integer: true,
    description: 'The video’s width.',
  }),
  height: number({
    default: 1080,
    min: 100,
    max: 4320,
    unit: 'pixels',
    integer: true,
    description: 'The video’s height.',
  }),
  // v3/src/config/constants.js:29–31; v3's open check took 1 to 120 (v3/src/app/persistence.js:362–363), more
  // than its control could show: DEF-20.2's rule, one range.
  frameRate: number({
    default: 25,
    min: 10,
    max: 60,
    unit: 'frames per second',
    integer: true,
    description: 'Frames a second in a video export.',
  }),
  // CORE-08 stage 4 (wish CORE-04.15): v3's `includeText` (v3/src/app/persistence.js:116), its export switch "Text
  // labels", on by default. v3 kept the labels in its Edit mode; v4 has no such mode, so off hides them wherever the
  // scene is drawn, as Show image off does the picture. Read by the composer (src/player/compose.ts).
  textLabels: boolean({
    default: true,
    description: 'Whether stops’ labels show, while editing, playing and in exports.',
  }),
  // No "include the background" field: since UI-08 that is Show image, one setting (BACKGROUND_SETTINGS).
};
