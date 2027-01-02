// CORE-10 stage 4: the exported player's text is loaded once and kept, a failed load is tried again, and nothing but
// the player is taken for it (playerText.ts). v3's cases: v3/tests/htmlExportCache.test.js.
import { describe, expect, it } from 'vitest';
import { PAGE_SHAPE } from '../../adapters/html/page';
import { keepPlayer, OtherPlayer, playerIn } from './playerText';

/** A loader the test answers: each call waits until it is given a text or an error. */
function loader() {
  const loads: { readonly give: (text: string) => void; readonly fail: () => void }[] = [];
  const load = () => new Promise<string>((resolve, reject) => {
    loads.push({ give: resolve, fail: () => { reject(new Error('offline')); } });
  });
  return { loads, load };
}

describe('the player’s text, kept', () => {
  it('is asked for at once; however many ask while it comes, and after, there is one load', async () => {
    const { loads, load } = loader();
    const player = keepPlayer(load);
    expect(loads).toHaveLength(1);
    expect(player.read()).toBeNull();
    const asked = [player.take(), player.take(), player.take()];
    expect(loads).toHaveLength(1);
    loads[0]?.give('the player');
    expect(await Promise.all(asked)).toEqual(['the player', 'the player', 'the player']);
    expect(player.read()).toBe('the player');
    expect(await player.take()).toBe('the player');
    expect(loads).toHaveLength(1);
  });

  it('a first load that fails with nobody waiting says nothing, and the next ask loads again', async () => {
    const { loads, load } = loader();
    const player = keepPlayer(load);
    loads[0]?.fail();
    // A rejection nobody handles fails the run by itself, once the turn it came in is over.
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(player.read()).toBeNull();
    const asked = player.take();
    expect(loads).toHaveLength(2);
    loads[1]?.give('the player');
    expect(await asked).toBe('the player');
  });

  it('whoever waits for a load that fails is told, and the ask after it loads again', async () => {
    const { loads, load } = loader();
    const player = keepPlayer(load);
    const asked = player.take();
    loads[0]?.fail();
    await expect(asked).rejects.toThrow('offline');
    const again = player.take();
    loads[1]?.fail();
    await expect(again).rejects.toThrow('offline');
    const third = player.take();
    loads[2]?.give('the player');
    expect(await third).toBe('the player');
    expect(loads).toHaveLength(3);
  });

  it('a loader that throws at once is a load that failed', async () => {
    let calls = 0;
    const player = keepPlayer(() => {
      calls += 1;
      if (calls === 1) throw new Error('no fetch');
      return Promise.resolve('the player');
    });
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(await player.take()).toBe('the player');
  });
});

describe('the player in a response', () => {
  const answer = (text: string, status = 200) =>
    playerIn({ ok: status >= 200 && status < 300, status, text: () => Promise.resolve(text) });

  it.each([
    `var RoutePlotterPlayer=(function(e){return e})({s:"${PAGE_SHAPE}"});`,
    `"use strict";\nvar RoutePlotterPlayer = "${PAGE_SHAPE}";\n`,
  ])(
    'the built script is taken as it is: %j', async (text) => {
      expect(await answer(text)).toBe(text);
    });

  const SCRIPT = `var RoutePlotterPlayer="${PAGE_SHAPE}";`;
  const MAP = '//# sourceMappingURL=player.js.map';

  it.each([
    ['on its own line', `${SCRIPT}\n${MAP}`],
    ['on its own line, a newline after it', `${SCRIPT}\n${MAP}\n`],
    ['after the code', `${SCRIPT}${MAP}`],
    ['the map itself in its address', `${SCRIPT}\n//# sourceMappingURL=data:application/json;base64,e30//+A==\n`],
  ])('a source-map comment that ends the script is left out, its newline kept: %s', async (_where, text) => {
    expect(await answer(text)).toBe(`${SCRIPT}\n`);
  });

  it.each([
    ['in a string', `${SCRIPT}var a="${MAP}";start();`],
    ['in a string that ends the script', `${SCRIPT}var a="${MAP}";`],
    ['in a string in single quotes that ends it', `${SCRIPT}var a='${MAP}'\n`],
    ['on the last line of a template that ends it', `${SCRIPT}var a=\`\n${MAP}\`;\n`],
    ['in a block comment that ends it', `${SCRIPT}/*\n${MAP}*/`],
    ['in a regular expression that ends it', `${SCRIPT}var a=/[${MAP}]/;`],
    ['in a comment with code after it', `${SCRIPT}\n${MAP}\nstart();\n`],
    ['nowhere', `${SCRIPT}\n\n`],
  ])('the script stays as it is, byte for byte, with a source map named %s', async (_where, text) => {
    expect(await answer(text)).toBe(text);
  });

  it('a source-map comment saves no script that is not this editor’s player', async () => {
    await expect(answer(`var SomethingElse = {};\n${MAP}`)).rejects.toThrow('not the player');
    await expect(answer(`var RoutePlotterPlayer={};\n${MAP}`)).rejects.toThrow(OtherPlayer);
    await expect(answer(`${SCRIPT}\n${MAP}`, 404)).rejects.toThrow('404');
  });

  it.each([
    ['the editor’s own page, as `npm run dev` answers',
      '<!doctype html><html><body><div id="root"></div></body></html>'],
    ['a page with a player in it', '<html><script>var RoutePlotterPlayer={};</script></html>'],
    ['another script', 'var SomethingElse = {};'],
    ['a script that only uses the player', 'RoutePlotterPlayer.start();'],
    ['nothing', ''],
  ])('%s is refused, whatever its status says', async (_what, text) => {
    await expect(answer(text)).rejects.toThrow('not the player');
  });

  it.each([
    ['another version’s mark', 'var RoutePlotterPlayer="route-plotter-page:0;";'],
    ['a mark this one’s only begins', `var RoutePlotterPlayer="${PAGE_SHAPE.slice(0, -1)}1;";`],
    ['no mark, as before there was one', 'var RoutePlotterPlayer={};'],
  ])('a player of another version is refused, and told from one not loaded: %s', async (_what, text) => {
    await expect(answer(text)).rejects.toThrow(OtherPlayer);
  });

  it('a bad status is refused, whatever its text', async () => {
    await expect(answer('var RoutePlotterPlayer={};', 404)).rejects.toThrow('404');
  });
});
