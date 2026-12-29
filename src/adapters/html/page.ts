// CORE-10 stage 3: Export HTML's page. A title, a scene, its picture and the player's script go in; one whole HTML
// file, which plays the scene with nothing else beside it, comes out, or the one thing that stops it. Pure: it fetches
// nothing, reads no page and asks no time, so the editor (stage 4) loads the player, names the file and saves it.
// Its claim:
// 1. What the page says of itself is safe from what the author wrote. The title is escaped as text; the scene is JSON
//    with no `<` in it (v3's rule, v3/src/services/HTMLExportService.js:140), so no label ends its element; the
//    player's script goes in unchanged or, if any of it could end or confuse its own element, not at all. Nothing is
//    ever put in with String.replace, which would expand a `$&` the author typed. The language's tag is letters, digits
//    and hyphens, or no page is made.
// 2. The page is made to be shared, so this is left out of it: the picture when it does not show, the ids of pictures
//    the scene does not name, and the words of the labels the map never draws: a bend's, those of a stop whose labels
//    are `off`, and every label while the scene's Text labels is off (CORE-08 stage 4). The rest of the
//    scene goes in, drawn or not: a label it ends before reaching stays. The pictures the scene does name are called
//    `picture-1` and so on, since an id can hold a file's or a person's name; the ids of routes, lines and points go in
//    as the project has them.
// 3. v3's security policy, whole: the page asks for nothing over the network, whatever is in it.
// 4. A page whose script never runs says so: with scripting off, in the summary's place; with a script the browser
//    cannot read, in the failure part, by the last script, which is written in the oldest syntax for that reason.
// 5. The page is in English, as its own words are. When the author's title and labels are said to be in another
//    language, each place they stand in as text is marked with it (WCAG 3.1.2): the title's two here, the labels' by
//    the player, from the page's data. The canvas's name then leaves the title out, since part of an attribute cannot
//    be marked; the heading before it has the title. "Route animation" is the page's own words, whoever typed it, so
//    it is never marked.
// The parts' ids and words are this file's own copies, since an adapter may not reach the player
// (.dependency-cruiser.cjs); src/exported/page.test.ts holds them equal to the player's, and what each part must be is
// in the head of src/exported/parts.ts.
import { checkScene, type Scene } from '../../core/model/scene';
import type { ImageType } from '../io/format';
import { sizeOf, typeOf, type Size } from '../io/images';
import { STYLES } from './styles';

/** What a page is made from. */
export interface PageContent {
  /** The author's title; one with nothing to see in it becomes "Route animation". */
  readonly title: string;
  readonly scene: Scene;
  /** The background picture's own bytes, given even when it does not show, since the scene is measured by its size. */
  readonly background: { readonly type: ImageType; readonly bytes: Uint8Array } | null;
  /** The ids of all the project's pictures, which the scene may name. */
  readonly pictures: readonly string[];
  /** The language of the author's title and labels, one for them all, as a tag ("en", "cy"); empty when not known. */
  readonly language: string;
  /** The exported player's built script, as text. */
  readonly player: string;
}

/**
 * The page, or which of its four parts stops it: a scene its own check refuses; a background whose first bytes are not
 * those of the type it says it is, or whose size cannot be read there; a script that cannot stand inside a page as it
 * is; or a language that is no tag.
 */
export type BuiltPage =
  | { readonly ok: true; readonly html: string }
  | { readonly ok: false; readonly reason: 'scene' | 'background' | 'player' | 'language' };

/** v3's, whole (v3/src/services/HTMLExportService.js:178). */
const POLICY = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; "
  + "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

/** The language of the page's own words. */
const LANGUAGE = 'en';
/** As the player's own check reads it (src/exported/frame.ts), whose comment says what it takes. */
const LANGUAGE_TAG = /^(?:[a-z]{2,3}(?:-[a-z]{4})?(?:-(?:[a-z]{2}|\d{3}))?(?:-(?:[a-z\d]{5,8}|\d[a-z\d]{3}))*)?$/i;

const UNTITLED = 'Route animation';
/**
 * One character that can be seen. Not one: a space of any kind, a control, a character Unicode says to draw as nothing
 * (a zero-width space, a right-to-left mark), an annotation's anchors, or the braille pattern with no dots.
 */
const SEEN = /[^\s\p{Cc}\p{Default_Ignorable_Code_Point}\u2800\ufff9-\ufffb]/u;
const CANVAS_NAME = 'Animated route map';
const NO_SCRIPT = 'This page needs JavaScript to play the route. Open it in a browser with JavaScript turned on.';

const SPEEDS = [
  ['0.25', '0.25 times normal'], ['0.5', '0.5 times normal'], ['1', 'Normal'], ['1.5', '1.5 times normal'],
  ['2', '2 times normal'],
] as const;

const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

/** Text as it must stand in a page to be read back the same, between tags or inside a quoted attribute. */
const escaped = (text: string) => text.replace(/[&<>"']/g, (character) => ENTITIES[character] ?? character);

/** A value as JSON that cannot end the script element it stands in; the line separators for older readers' sake. */
const embedded = (value: unknown) => JSON.stringify(value)
  .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/** What would end a script element early, or have a browser read past its end. */
const BREAKS_SCRIPT = /<\/script|<script|<!--/i;

/** A multiple of three, so each piece's base64 joins the next; small enough to be a call's arguments. */
const PIECE = 3 * 8192;

/** Bytes as a data: URL, a piece at a time: a picture may hold 16 MB, far more than one call can be given. */
function dataUrl(type: ImageType, bytes: Uint8Array): string {
  const pieces: string[] = [];
  for (let at = 0; at < bytes.length; at += PIECE) {
    pieces.push(btoa(String.fromCharCode(...bytes.subarray(at, at + PIECE))));
  }
  return `data:${type};base64,${pieces.join('')}`;
}

type Route = Scene['routes'][number];

/**
 * The route less the labels the map never draws: a bend's, a stop's under an appearance of `off`, and every one when
 * the scene's Text labels (`textLabels`) is off.
 */
function withoutHiddenLabels(route: Route, textLabels: boolean): Route {
  const shows = ({ kind, labelAppearance }: Route['points'][number]) =>
    textLabels && kind === 'stop' && (labelAppearance ?? route.settings.labels.appearance) !== 'off';
  return { ...route, points: route.points.map((point) => (shows(point) ? point : { ...point, label: '' })) };
}

/**
 * The mark for the shape of a page's data: its keys and the kinds of what they hold. It is written into the
 * page, and is what the editor looks for in a player's text; the player's own copy is in src/exported/frame.ts.
 * It is given the next number whenever that shape changes (src/exported/page.test.ts holds the two together).
 */
export const PAGE_SHAPE = 'route-plotter-page:2;';

/**
 * Those of the project's pictures that the scene names. One in a field missed here fails the page's check, unless its
 * own id is one of the page's names (`numbered`, below).
 */
function namedBy(scene: Scene, pictures: readonly string[]): string[] {
  const named = new Set(scene.routes.flatMap(({ points, settings }) =>
    [settings.lead.headPicture, settings.markers.picture, ...points.map((point) => point.markerPicture)]));
  return pictures.filter((id) => named.has(id));
}

/**
 * The scene with its pictures called by their numbers, in the order of `used`, and the list of those names. A number
 * is passed over when a route, a line or a point has its name, since ids are one set across scene and pictures. A
 * place missed here keeps its own id, which the check of the page's scene refuses, unless a project's id is itself one
 * of these names (`picture-1`): it would then name another picture and pass, so the tests of this mapping guard it.
 */
function numbered(scene: Scene, used: readonly string[]): { scene: Scene; pictures: string[] } {
  const taken = new Set(scene.routes.flatMap((route) => [route, ...route.points, ...route.lines].map(({ id }) => id)));
  const names = new Map<string, string>();
  let number = 0;
  for (const id of used) {
    do number += 1; while (taken.has(`picture-${number}`));
    names.set(id, `picture-${number}`);
  }
  const renamed = (id: string | null) => (id === null ? null : names.get(id) ?? id);
  const routes = scene.routes.map((route) => ({
    ...route,
    settings: {
      ...route.settings,
      lead: { ...route.settings.lead, headPicture: renamed(route.settings.lead.headPicture) },
      markers: { ...route.settings.markers, picture: renamed(route.settings.markers.picture) },
    },
    points: route.points.map((point) => ({ ...point, markerPicture: renamed(point.markerPicture) })),
  }));
  return { scene: { ...scene, routes }, pictures: [...names.values()] };
}

/**
 * The size a picture's header declares, or null when the bytes do not start as its type does or declare none. The rest
 * is not read, nor the size held to a limit: the editor's pictures were both decoded and limited when they came in.
 */
function sizeRead({ type, bytes }: NonNullable<PageContent['background']>): Size | null {
  const size = typeOf(bytes) === type ? sizeOf(bytes, type) : null;
  return size !== null && size.width > 0 && size.height > 0 ? size : null;
}

/** Starts the player, or says that the browser could not read it: the reason first, so the alert is read out whole. */
const START = `
(function () {
  if (typeof RoutePlotterPlayer !== 'undefined') {
    RoutePlotterPlayer.start();
    return;
  }
  document.getElementById('player-failure-reason').textContent =
    'This browser could not draw the route. Try a newer browser.';
  document.getElementById('player-summary').textContent = 'Scene summary unavailable.';
  document.getElementById('player-failure').removeAttribute('hidden');
})();
`;

/** The exported page's whole HTML, or why it cannot be made. Nothing it is given is changed. */
export function buildPage(content: PageContent): BuiltPage {
  const { title: typed, scene: given, background, pictures, player, language } = content;
  if (!LANGUAGE_TAG.test(language)) return { ok: false, reason: 'language' };
  if (BREAKS_SCRIPT.test(player)) return { ok: false, reason: 'player' };
  const size = background === null ? null : sizeRead(background);
  if (background !== null && size === null) return { ok: false, reason: 'background' };
  // Checked as given, before any label is left out, so that no fault in one is left out with it, and before anything in
  // it is read, so that one of the wrong shape is refused, not thrown at; then again as the page
  // holds it, its pictures renamed.
  const checked = checkScene(given, pictures);
  if (!checked.ok) return { ok: false, reason: 'scene' };
  const { textLabels } = checked.value.settings.export;
  const routes = checked.value.routes.map((route) => withoutHiddenLabels(route, textLabels));
  const { scene, pictures: names } = numbered({ ...checked.value, routes }, namedBy(checked.value, pictures));
  if (!checkScene(scene, names).ok) return { ok: false, reason: 'scene' };

  const words = SEEN.test(typed) ? typed.trim() : UNTITLED;
  const title = escaped(words);
  const own = language === LANGUAGE || words === UNTITLED;
  const marked = own ? '' : ` lang="${language}"`;
  const data = embedded({ shape: PAGE_SHAPE, scene, background: size, pictures: names, language });
  const canvasName = own ? `${CANVAS_NAME}: ${title}` : CANVAS_NAME;
  const picture = background === null || !scene.settings.background.showImage ? ''
    : `<img id="player-background" alt="" hidden src="${dataUrl(background.type, background.bytes)}">`;
  const speeds = SPEEDS.map(([value, text]) =>
    `<option value="${value}"${value === '1' ? ' selected' : ''}>${text}</option>`).join('');

  return {
    ok: true,
    html: `<!DOCTYPE html>
<html lang="${LANGUAGE}">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${POLICY}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title${marked}>${title}</title>
<style>${STYLES}</style>
</head>
<body>
<main>
<h1 class="unseen"${marked}>${title}</h1>
<div id="player-failure" role="alert" hidden>This page could not start. <span id="player-failure-reason"></span></div>
<div id="player-box"><canvas id="player-canvas" role="img" aria-label="${canvasName}" \
aria-describedby="player-summary"></canvas></div>
${picture}
<div id="player-controls" role="group" aria-label="Playback" hidden>
<button type="button" id="player-play" data-widest="Pause">Play</button>
<button type="button" id="player-skip-to-start">Skip to start</button>
<div class="timeline">
<label for="player-timeline">Timeline</label>
<div class="track">
<span id="player-time-now"></span>
<input type="range" id="player-timeline" min="0" max="1000" step="1" value="0" autocomplete="off">
<span id="player-time-in-all"></span>
</div>
</div>
<div class="speed">
<label for="player-speed">Playback speed</label>
<select id="player-speed" autocomplete="off">${speeds}</select>
</div>
</div>
<div class="summary">
<h2>Scene summary</h2>
<div id="player-summary"><noscript><p>${NO_SCRIPT}</p></noscript></div>
</div>
<div id="player-spoken" class="unseen" role="status" aria-atomic="true"></div>
</main>
<script type="application/json" id="player-data">${data}</script>
<script>${player}</script>
<script>${START}</script>
</body>
</html>
`,
  };
}
