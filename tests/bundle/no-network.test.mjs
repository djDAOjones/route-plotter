// STACK-09, stage 2: the owner's order that the exported player make no network request (27 Nov, item C; the app
// opinion's player line: a self-contained player that works offline), checked for the routes named below. Node's own runner, as `npm run test:bundle`, after
// `npm run build`. It reads the BUILT player, never source text (TST-11): global and property names such as `fetch`,
// `sendBeacon` or `src` survive minifying, so a pattern for each route named below (the kinds in NETWORK) is looked
// for in the built code. Two builds are read:
// - dist/player/player.js, the file `npm run build` wrote and Joe ships. Until CORE-10 wires it, it holds only the
//   core's scaffold.
// - the whole player closure built as one player now: every source file the closure rule in scripts/measures.mjs
//   admits (`closureFindings`, the closure test's own rule, not a list kept here), re-exported from one entry, so the
//   renderer's kit, the player's composer, the catalogue and the features' model and draw code are judged today, not
//   only once CORE-10 imports them.
// Planted entries in fixtures/network/ make one kind of request each; each must give exactly its own finding.
// Pictures: the closure loads none. It draws what it is handed, already decoded (`CanvasImageSource`,
// src/player/compose.ts:22, :28 and :51), so nothing is allowed: no data: or blob: URL, no element, no Image.
// The host objects are `document`, `window`, `self`, `globalThis`, `navigator` and `location` named bare, and, named as
// a property of a host object, those six and the windows `top`, `parent`, `opener` and `frames`, through any chain of
// such names (`window.document`, `document.location`, `window.top.document`); such a chain may also start at a bare
// `top`, `parent`, `opener` or `frames` (`top.location`, `frames?.document`), though alone these four are no host object. Each may be used only by naming a property
// on it in the same expression; kept under another name, destructured, passed on or indexed (`let t=window.document`,
// `const {write} = document`, `globalThis[name]`), it is refused, since what is done with it after can no longer be read.
// `defaultView`, `ownerDocument`, `contentWindow` and `contentDocument`, which hand back a window or document, are refused
// wherever they appear; the closure needs none. After any other receiver the name is a field, not a host object, so a
// model's `location` may be set (`e.location.hash=t`).
// What this cannot see, said plainly: it reads only the code the build keeps (code no export reaches is dropped, as
// from the real player); these are text patterns, so an alias is not seen where its kept text holds none of the listed names (`const f=fetch`
// is refused, as `fetch` is kept; `const f=e.open` passes); a host object
// reached through a property no pattern names (`document.documentElement.parentNode` is the document) or by code made
// from text (`Function('return this')()`, `e.constructor.constructor`); a handed-in object's methods and fields
// (`const f = e.open`, `e.location.assign(url)` on a handed-in window, the same text as a model's field); a name built
// at run time on a handed-in object (`el[key] = url`); a relative URL handed to a host object; a route through a
// browser global the list does not name, used directly (`navigation.navigate(url)`); a bare `top`, `parent`,
// `opener` or `frames` alone, which is no host object (the closure's own text holds the word: "frames per second"), so
// `let t=top` passes, though `top.open(url)` and `top.location.assign(url)` do not; anything the page that
// holds the player does. Known false refusals: a harmless string naming an API or a host object (a description saying
// "window"); a field named `src`, `srcset`, `href` or `poster` set on anything (`e.location.href=t`); a field named
// `document` with `write` after it (`e.document.write(t)`); a field's own method or property bearing a name the list
// matches as a bare word, or merely holding it next to a `$`, which the patterns' word edges treat as an edge
// (`e.fetch(1)`, `e.addModule(t)`, `e.$fetch(1)`, `e.fetch$(1)`); `document.open()` with any number of arguments (only three
// open a window, but the rule counts every one); a harmless string holding URL text (`"https://example.test"`); a local
// name that shares a host object's name (`const window=1`), as text patterns cannot tell a local name from the browser's; `defaultView`, `ownerDocument`, `contentWindow` or
// `contentDocument` in any text. Both lists give the kinds found so far, as examples; they are not complete, as no list
// for text patterns can be. It shows the kept code holds none of the named routes, not that no request is ever
// made.
import { strict as assert } from 'node:assert';
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildPlayer, closureFindings, ROOT } from '../../scripts/measures.mjs';

const PLANTS = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'network');
const BUILT = join(ROOT, 'dist', 'player', 'player.js');

// The host objects. Named bare, each is one; named as a property of a host object (`window.document`,
// `document.location`, `self?.navigator`, `window.parent`, `window.top.document`), each of these is one too, along
// with the windows a window names (`top`, `parent`, `opener`, `frames`). A chain may start at one of those four too
// (`top.location`, `frames?.location`); alone they are no host object, as the closure's own text holds the word
// ("frames per second"). After any other receiver (`e.location`, a
// field of the project's own model) the name is no host object.
const BARE = 'document|window|self|globalThis|navigator|location';
const REACHED = `${BARE}|top|parent|opener|frames`;
const asHost = (names) => `(?:(?<=(?:^|[^\\w$.]))(?:${names.replace(/\|(?:top|parent|opener|frames)\b/g, '')})`
  + `|(?<=(?:^|[^\\w$.])(?:${REACHED})\\s*\\??\\.\\s*(?:(?:${REACHED})\\s*\\??\\.\\s*)*)(?:${names}))\\b`;
// A host object named other than as `name.property` or `name?.property`; an object key of that name (`{location:e}`,
// a property of the project's own) is not one.
const HOST = new RegExp(`${asHost(REACHED)}(?!\\s*\\??\\.\\s*[\\w$])`, 'g');
function aliasesAHost(code) {
  return [...code.matchAll(HOST)].some(({ index }) => !(/[{,]\s*$/.test(code.slice(Math.max(0, index - 8), index))
    && /^\w+\s*:/.test(code.slice(index))));
}

// The routes to the network this check names, as built code shows them: not every route there is (the head comment
// says what is not seen). A name a minifier would shorten is not used.
export const NETWORK = [
  ['fetch()', /\bfetch\b/],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/],
  ['WebSocket', /\bWebSocket\b/],
  ['EventSource', /\bEventSource\b/],
  ['navigator.sendBeacon', /\bsendBeacon\b/],
  ['a Worker', /\bWorker\b/],
  ['a SharedWorker', /\bSharedWorker\b/],
  ['importScripts', /\bimportScripts\b/],
  ['a service worker', /\bserviceWorker\b/],
  ['a worklet module (addModule)', /\baddModule\b/],
  ['RTCPeerConnection', /\bRTCPeerConnection\b/],
  ['WebTransport', /\bWebTransport\b/],
  ['import()', /\bimport\s*\(/],
  ['an Image of its own', /\bImage\b/], // any use: `new Image()` is built as `new Image`
  ['an Audio of its own', /\bAudio\b/],
  ['a FontFace', /\bFontFace\b/],
  ['createImageBitmap', /\bcreateImageBitmap\b/],
  ['an element that loads', /\bcreateElement(?:NS)?\s*(?:\?\.\s*)?\([^)]*?["'`](?:a|audio|embed|form|frame|iframe|image|img|input|link|object|picture|script|source|track|use|video)["'`]/],
  ['a URL set on an element', /\??\.(?:src|srcset|href|poster)\s*(?:[|&?]{2}|\+)?=(?!=)/], // `=`, `||=`, `&&=`, `??=`, `+=`
  ['a URL set by setAttribute', /\bsetAttribute(?:NS)?\s*(?:\?\.\s*)?\([^)]*?["'`](?:src|srcset|href|xlink:href|poster)["'`]/],
  ['markup written (innerHTML, outerHTML, insertAdjacentHTML)', /\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/],
  ['document.write', /\bdocument\s*\??\.\s*write(?:ln)?\b/],
  ['CSS url()', /\burl\s*\(/],
  ['CSS @import', /@import\b/],
  ['location changed', new RegExp(`${asHost('location')}`
    + /\s*(?:(?:[|&?]{2}|\+)?=(?!=)|\??\.\s*(?:(?:href|host|hostname|pathname|port|protocol|search|hash)\s*(?:[|&?]{2}|\+)?=(?!=)|assign\b|replace\b|reload\b))/.source)],
  // A host object's `open`, however the host is reached (`window.frames.open`, `self?.top.open`; `document.open` with
  // three arguments opens a window too), or a bare `top`, `parent`, `opener` or `frames` with `open` after it, or `open(`
  // or `open?.(` called bare. After any other receiver (`e.self.open(t)`) it is a field's method, not a host's.
  ['window.open', new RegExp(`(?:${asHost(REACHED)}|(?<![\\w$.])(?:top|parent|opener|frames)\\b)`
    + /\s*\??\.\s*open\b|(?<![\w$.])open\s*(?:\?\.\s*)?\(/.source)],
  ['a host object aliased, destructured, passed on or indexed', { test: aliasesAHost }],
  // A window or document handed back by an element or document; the closure has no need of any.
  ['a window or document reached from a page part (defaultView, ownerDocument, contentWindow, contentDocument)',
    /\b(?:defaultView|ownerDocument|contentWindow|contentDocument)\b/],
  ['a URL written out', /\b(?:https?|wss?|ftp):\/\/|["'`]\/\/[\w-]/],
];

/** The kinds of network request a built script's code shows; empty when it shows none. */
export const networkFindings = (code) => NETWORK.filter(([, pattern]) => pattern.test(code)).map(([kind]) => kind);

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

describe('the exported player holds none of the named network routes, on its build', () => {
  test('the real player: the file npm run build wrote', () => {
    assert.ok(existsSync(BUILT), 'dist/player/player.js is missing: run `npm run build` first');
    assert.deepEqual(networkFindings(readFileSync(BUILT, 'utf8')), []);
  });

  const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'route-plotter-network-')));
  after(() => rmSync(scratch, { recursive: true, force: true }));

  test('the whole player closure, built as one player now', async (t) => {
    const files = walk(join(ROOT, 'src')).filter((path) => /\.tsx?$/.test(path) && !/\.(test|d)\.tsx?$/.test(path))
      .filter((path) => closureFindings([path], ROOT).length === 0);
    assert.ok(files.some((path) => path.endsWith(join('src', 'player', 'compose.ts'))), 'the composer is in the closure');
    assert.ok(files.some((path) => path.includes(join('src', 'adapters', 'render'))), "the renderer's kit is in the closure");
    const entry = join(scratch, 'closure.mjs');
    writeFileSync(entry, files.map((path, i) => `export * as m${i} from ${JSON.stringify(path)};`).join('\n'));
    // The build's own check is left out: it refuses this build for a reason that is not the network (its export-statement
    // pattern, vite.config.mjs:29, matches the words "a video export" in a description string).
    const { code, moduleIds } = await buildPlayer({ entry, check: false });
    t.diagnostic(`${files.length} closure files, ${code.length} bytes built`);
    assert.deepEqual(files.filter((path) => !moduleIds.includes(path)).map((path) => relative(ROOT, path)), [], 'every closure file is held');
    assert.deepEqual(closureFindings(moduleIds.filter((id) => id !== entry), ROOT), []);
    assert.deepEqual(networkFindings(code), []);
  });

  test("a clean planted entry passes, so each finding below comes from its plant, not the plants' folder", async () => {
    const { code } = await buildPlayer({ entry: join(PLANTS, 'clean.mjs'), check: false });
    assert.deepEqual(networkFindings(code), []);
  });

  const plants = {
    fetch: 'fetch()', xhr: 'XMLHttpRequest', websocket: 'WebSocket', 'event-source': 'EventSource',
    'send-beacon': 'navigator.sendBeacon', worker: 'a Worker', 'shared-worker': 'a SharedWorker',
    'import-scripts': 'importScripts', 'service-worker': 'a service worker', worklet: 'a worklet module (addModule)',
    rtc: 'RTCPeerConnection', 'web-transport': 'WebTransport', 'dynamic-import': 'import()', image: 'an Image of its own',
    audio: 'an Audio of its own', 'font-face': 'a FontFace', 'create-image-bitmap': 'createImageBitmap',
    'create-element': 'an element that loads', 'src-property': 'a URL set on an element',
    'set-attribute': 'a URL set by setAttribute', 'inner-html': 'markup written (innerHTML, outerHTML, insertAdjacentHTML)',
    'document-write': 'document.write', 'css-url': 'CSS url()', 'css-import': 'CSS @import', location: 'location changed',
    'window-open': 'window.open', 'url-literal': 'a URL written out',
    // Codex 196's five routes the first patterns missed, and their kin: each its own plant.
    'location-hostname': 'location changed', 'location-optional-assign': 'location changed',
    'src-or-assign': 'a URL set on an element', 'document-optional-write': 'document.write',
    'window-optional-open': 'window.open', 'destructured-write': 'a host object aliased, destructured, passed on or indexed',
    'destructured-open': 'a host object aliased, destructured, passed on or indexed',
    'document-passed-on': 'a host object aliased, destructured, passed on or indexed',
    // Codex 196's round 2: a host object reached as a property of a host object, and the windows a page part hands back.
    'window-document-alias': 'a host object aliased, destructured, passed on or indexed',
    'window-location-alias': 'a host object aliased, destructured, passed on or indexed',
    'window-parent-alias': 'a host object aliased, destructured, passed on or indexed',
    'default-view-open': 'a window or document reached from a page part (defaultView, ownerDocument, contentWindow, contentDocument)',
    'owner-document-write': 'a window or document reached from a page part (defaultView, ownerDocument, contentWindow, contentDocument)',
    'content-window-open': 'a window or document reached from a page part (defaultView, ownerDocument, contentWindow, contentDocument)',
    // Codex 199's round 3: a host's `open` reached through a host's property.
    'window-frames-open': 'window.open',
    // Codex 201's round 4: a chain that starts at a bare window, and `open` called bare with optional chaining.
    'top-location-assign': 'location changed', 'frames-location-assign': 'location changed',
    'open-optional-call': 'window.open',
  };

  test('every kind of request has a plant, and every plant a kind', () => {
    assert.deepEqual([...new Set(Object.values(plants))].sort(), NETWORK.map(([kind]) => kind).sort());
    assert.deepEqual(readdirSync(PLANTS).filter((name) => name !== 'clean.mjs').sort(),
      Object.keys(plants).map((name) => `${name}.mjs`).sort());
  });

  for (const [plant, kind] of Object.entries(plants)) {
    test(`a planted ${kind} (${plant}) fails it, with that finding alone`, async (t) => {
      const { code } = await buildPlayer({ entry: join(PLANTS, `${plant}.mjs`), check: false });
      const findings = networkFindings(code);
      for (const finding of findings) t.diagnostic(finding);
      assert.deepEqual(findings, [kind]);
    });
  }

  test('the patterns on built code: what they pass, and what they cannot see', () => {
    // The closure's own picture use and its look-alikes pass.
    for (const code of ['e.drawImage(t,0,0,n,r)', 'isOnImage(e,t)', 'e instanceof HTMLImageElement', 'canvasToImage(e,t)', 'var n={source:e,picture:t}',
      'e.src==t', 'e.src!=t', 'e.hrefs=1', 'let t=location.hash', 'e.location.hash==t', 'var n={location:e,parent:t}', 'e.reopen(t)', 'var n=`a video export`', 'e.fetched=!0', 'var n=`/a/b`']) {
      assert.deepEqual(networkFindings(code), [], code);
    }
    // A field of the project's own named like a host object is no host object: a model's `location` may be written,
    // and a host object reached through its properties may be used by naming a property on it.
    for (const code of ['e.location.hash=t', 'e.location=t', 'let n=e.document;n.title=t', 'var n=e.parent',
      'window.document.body.append(e)', 'let t=window.location.hash', 'self?.navigator.language']) {
      assert.deepEqual(networkFindings(code), [], code);
    }
    // But a field named `src`, `srcset`, `href` or `poster` is refused when set on anything, as an element's would be.
    assert.deepEqual(networkFindings('e.location.href=t'), ['a URL set on an element']);
    // A host object's location set or sent, however the location is reached, is refused.
    for (const code of ['location.hash=t', 'window.location.hash=t', 'document.location.search=t', 'self?.location.assign(e)', 'window.top.location.hash=e',
      'top.location.assign(e)', 'frames?.location.assign(e)', 'parent.location.hash=e', 'opener.location.reload()']) {
      assert.deepEqual(networkFindings(code), ['location changed'], code);
    }
    // A name built at run time on a host object is refused, as the object is indexed; so is a host object reached
    // through host objects' properties and kept under another name.
    for (const code of ['globalThis[`fe`+`tch`](e)', 'let t=window.top.document;t.write(e)', 'let t=globalThis.navigator;t.vibrate(1)', 'let t=window.frames[0]', 'let t=top.document;t.title=e']) {
      assert.deepEqual(networkFindings(code), ['a host object aliased, destructured, passed on or indexed'], code);
    }
    // A host object's `open` is refused however the host is reached, and a bare `top`, `parent`, `opener` or `frames`
    // with `open` after it; after any other receiver `open` is a field's method and passes.
    for (const code of ['window.frames.open(e)', 'self?.top.open(e)', 'document.open(e,t,n)', 'frames.open(e)', 'top?.open(e)', 'window.open(e)', 'open?.(e)', 'open?. (e)']) {
      assert.deepEqual(networkFindings(code), ['window.open'], code);
    }
    for (const code of ['e.self.open(t)', 'e.globalThis.open(t)', 'e.window.open(t)', 'e.top.open(t)', 'e.frames.open(t)']) {
      assert.deepEqual(networkFindings(code), [], code);
    }
    // Still refused, known false refusals: a field named `document` with `write` after it; a field's own method bearing
    // a name the list matches as a bare word; `document.open()` with fewer than three arguments.
    assert.deepEqual(networkFindings('e.document.write(t)'), ['document.write']);
    assert.deepEqual(networkFindings('e.fetch(1)'), ['fetch()']);
    assert.deepEqual(networkFindings('e.addModule(t)'), ['a worklet module (addModule)']);
    // A name holding a listed word next to a `$` is refused too: `$` is a word edge to the patterns.
    for (const code of ['e.$fetch(1)', 'e.fetch$(1)']) assert.deepEqual(networkFindings(code), ['fetch()'], code);
    // An alias whose kept text holds a listed name is refused; a harmless string holding URL text is refused; a local
    // name that shares a host object's name is refused, as text cannot tell it from the browser's.
    assert.deepEqual(networkFindings('const f=fetch;f(e)'), ['fetch()']);
    assert.deepEqual(networkFindings('let n=`https://example.test`'), ['a URL written out']);
    assert.deepEqual(networkFindings('(()=>{const window=1;return window})()'), ['a host object aliased, destructured, passed on or indexed']);
    assert.deepEqual(networkFindings('document.open()'), ['window.open']);
    // A bare `top`, `parent`, `opener` or `frames` alone is no host object, so the closure's own words pass.
    for (const code of ['var n={unit:`frames per second`}', 'var n=`The video’s frame size and frames a second.`', 'var n=`first and last frames hold`']) {
      assert.deepEqual(networkFindings(code), [], code);
    }
    // Not seen: names built at run time on a handed-in object, an alias of a handed-in object's method, a URL a
    // handed-in object loads by a method no pattern names, a relative URL, a handed-in window's location (the same
    // text as a model's field), a host object reached through a property no pattern names, code made from text.
    for (const code of ['e[`fe`+`tch`](t)', 'e[t]=n', 'let n=e.open;n(t)', 'e.load(t)', 'var n=`tiles/1.png`', 'e.location.assign(t)',
      'let t=document.documentElement.parentNode;t.write(e)', 'Function(`return this`)()', 'e.constructor.constructor(t)()',
      // A browser global the list does not name, used directly.
      'navigation.navigate(e)',
      // A bare `top` alone is no host object (the closure's own text says "frames per second"), so an alias of it passes.
      'let t=top;t.focus()']) {
      assert.deepEqual(networkFindings(code), [], code);
    }
  });
});
