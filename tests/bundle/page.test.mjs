// CORE-10 stage 3: the exported page with the real, built player in it. `npm run build` first; then Node's own runner,
// as `npm run test:bundle` in v4's gate. The builder is TypeScript, so it is built here as one script, in memory, the
// way the player is (scripts/measures.mjs), and run; the page it makes is then read, and its last script run against
// stand-in parts, with a player and with none. No browser opens the page here.
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { before, describe, test } from 'node:test';
import { runInNewContext, runInThisContext } from 'node:vm';
import { buildPlayer, ROOT } from '../../scripts/measures.mjs';

const BUILT = join(ROOT, 'dist', 'player', 'player.js');

/** What a script built as the player is gives its page: its one global, by the player's name whatever the script. */
const globalOf = (code) => runInThisContext(`(function () { ${code}\nreturn RoutePlotterPlayer; })()`);
const built = async (path) => globalOf((await buildPlayer({ entry: join(ROOT, path), check: false })).code);

/** The page's scripts, each as a browser reads it, to the first `</script`: the data, the player and the last. */
const scriptsOf = (html) => html.split('<script').slice(1)
  .map((rest) => rest.slice(rest.indexOf('>') + 1).split(/<\/script/i)[0]);

describe('the page with the built player in it', () => {
  let player;
  let html;

  before(async () => {
    assert.ok(existsSync(BUILT), 'dist/player/player.js is missing: run `npm run build` first');
    player = readFileSync(BUILT, 'utf8');
    const { buildPage } = await built('src/adapters/html/page.ts');
    const { newScene } = await built('src/core/model/scene.ts');
    let n = 0;
    const scene = newScene(() => `id${++n}`);
    const page = buildPage({ title: 'A walk', scene, background: null, pictures: [], player, language: 'en' });
    assert.equal(page.ok, true, `the page was refused: ${page.reason}`);
    html = page.html;
  });

  test('holds the player byte for byte, whole, in a script of its own', (t) => {
    const scripts = scriptsOf(html);
    assert.equal(scripts.length, 3);
    assert.ok(scripts[1] === player, "the page's second script is not the built player");
    const [page, script] = [html, player].map((text) => Buffer.byteLength(text).toLocaleString('en-GB'));
    t.diagnostic(`the page without a picture, of a new scene: ${page} bytes, of which the player ${script}`);
  });

  /** Runs the page's last script with these globals, and gives the changes it made to the page, in order. */
  const started = (globals) => {
    const changes = [];
    const part = (id) => ({
      set textContent(words) { changes.push([id, words]); },
      removeAttribute(name) { changes.push([id, `no ${name}`]); },
    });
    runInNewContext(scriptsOf(html)[2], { document: { getElementById: part }, ...globals });
    return changes;
  };

  test('starts the player, once, and changes nothing itself', () => {
    let starts = 0;
    assert.deepEqual(started({ RoutePlotterPlayer: { start() { starts += 1; } } }), []);
    assert.equal(starts, 1);
    assert.equal(typeof globalOf(player).start, 'function');
  });

  test('is a script that Export HTML takes for the player, as it is', async () => {
    const { playerIn } = await built('src/editor/export/playerText.ts');
    assert.equal(await playerIn(new Response(player)), player);
  });

  test('and is refused with the mark of another version, so no page is made that it could not play', async () => {
    const { playerIn } = await built('src/editor/export/playerText.ts');
    const marks = player.match(/route-plotter-page:\d+;/g) ?? [];
    assert.equal(marks.length, 1, 'the built player does not hold the mark once');
    const other = player.replace(marks[0], 'route-plotter-page:0;');
    await assert.rejects(playerIn(new Response(other)), /another version/);
  });

  test('with no player the browser could read, says so: the reason first, and the part that holds it last', () => {
    const said = [
      ['player-failure-reason', 'This browser could not draw the route. Try a newer browser.'],
      ['player-summary', 'Scene summary unavailable.'],
      ['player-failure', 'no hidden'],
    ];
    assert.deepEqual(started({}), said);
    // A player's script that stopped part way leaves its name with nothing in it.
    assert.deepEqual(started({ RoutePlotterPlayer: undefined }), said);
  });
});
