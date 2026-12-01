// STACK-09, stage 2: the exported player makes no network request (the owner's order of 27 Nov, item C; the app
// opinion's player line: a self-contained player that works offline). Node's own runner, as `npm run test:bundle`, after
// `npm run build`. It reads the BUILT player, never source text (TST-11): global and property names such as `fetch`,
// `sendBeacon` or `src` survive minifying, so a pattern for each way a script can reach the network is looked for in
// the built code. Two builds are read:
// - dist/player/player.js, the file `npm run build` wrote and Joe ships. Until CORE-10 wires it, it holds only the
//   core's scaffold.
// - the whole player closure built as one player now: every source file the closure rule in scripts/measures.mjs
//   admits (`closureFindings`, the closure test's own rule, not a list kept here), re-exported from one entry, so the
//   renderer's kit, the player's composer, the catalogue and the features' model and draw code are judged today, not
//   only once CORE-10 imports them.
// Planted entries in fixtures/network/ make one kind of request each; each must give exactly its own finding.
// Pictures: the closure loads none. It draws what it is handed, already decoded (`CanvasImageSource`,
// src/player/compose.ts:22, :28 and :51), so nothing is allowed: no data: or blob: URL, no element, no Image.
// The host objects (`document`, `window`, `self`, `globalThis`, `navigator`, `location`) may be used only by naming a
// property on them; aliased, destructured, passed on or indexed (`const {write} = document`, `globalThis[name]`), they
// are refused, since what is done with them after can no longer be read.
// What this cannot see, said plainly: it reads only the code the build keeps (code no export reaches is dropped, as
// from the real player); these are text patterns, so a harmless string naming an API or a host object (a description
// saying "window") is refused, and an alias of anything but the named host objects is not seen (`const f = e.open`
// on a handed-in object); a name built at run time on a handed-in object (`el[key] = url`); a URL a handed-in object
// loads through a method no pattern names; a relative URL handed to a host object; anything the page that holds the
// player does. It shows the kept code holds none of the named routes, not that no request is ever made.
import { strict as assert } from 'node:assert';
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildPlayer, closureFindings, ROOT } from '../../scripts/measures.mjs';

const PLANTS = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'network');
const BUILT = join(ROOT, 'dist', 'player', 'player.js');

// A host object named other than as `name.property` or `name?.property`; an object key of that name (`{location:e}`,
// a property of the project's own) is not one.
const HOST = /(?<![\w$.])(?:document|window|self|globalThis|navigator|location)\b(?!\s*\??\.\s*[\w$])/g;
function aliasesAHost(code) {
  return [...code.matchAll(HOST)].some(({ index }) => !(/[{,]\s*$/.test(code.slice(Math.max(0, index - 8), index))
    && /^\w+\s*:/.test(code.slice(index))));
}

// Each way a script reaches the network, as its built code shows it. A name a minifier would shorten is not used.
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
  ['location changed', /\blocation\s*(?:(?:[|&?]{2}|\+)?=(?!=)|\??\.\s*(?:(?:href|host|hostname|pathname|port|protocol|search|hash)\s*(?:[|&?]{2}|\+)?=(?!=)|assign\b|replace\b|reload\b))/],
  ['window.open', /\b(?:window|self|globalThis|top|parent|opener)\s*\??\.\s*open\b|(?<![\w$.])open\s*\(/],
  ['a host object aliased, destructured, passed on or indexed', { test: aliasesAHost }],
  ['a URL written out', /\b(?:https?|wss?|ftp):\/\/|["'`]\/\/[\w-]/],
];

/** The kinds of network request a built script's code shows; empty when it shows none. */
export const networkFindings = (code) => NETWORK.filter(([, pattern]) => pattern.test(code)).map(([kind]) => kind);

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

describe('the exported player makes no network request, on its build', () => {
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
    // A name built at run time on a host object is refused, as the object is indexed.
    assert.deepEqual(networkFindings('globalThis[`fe`+`tch`](e)'), ['a host object aliased, destructured, passed on or indexed']);
    // Not seen: names built at run time on a handed-in object, an alias of a handed-in object's method, a URL a
    // handed-in object loads by a method no pattern names, a relative URL.
    for (const code of ['e[`fe`+`tch`](t)', 'e[t]=n', 'let n=e.open;n(t)', 'e.load(t)', 'var n=`tiles/1.png`']) {
      assert.deepEqual(networkFindings(code), [], code);
    }
  });
});
