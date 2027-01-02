// CORE-10 stage 4: the exported player's built script, as text, for the page that Export HTML makes. `npm run build`
// writes it beside the editor (dist/player/player.js); it is asked for once the editor starts, so an export can be made
// later with no connection. No page here: the loader is handed in (playerFile.ts is the browser's), so Node proves it.
// `keepPlayer` has one consumer, the session, and `playerIn` one, that loader: they stand on a trust boundary, a text
// from outside going into a page others open.
//
// Its claim:
// 1. `keepPlayer(load)` asks for the player at once, and however many ask while it is on its way there is one load.
// 2. What a load gives is kept for the visit, and nothing is loaded again.
// 3. A load that fails is not kept: whoever waited for it is told, and the next `take` loads again. The first load, if
//    nobody waited for it, fails in silence: nothing the author asked for has failed.
// 4. `playerIn(response)` takes a response's text only when its status is a good one and the text is a script that
//    begins by making `RoutePlotterPlayer`. The second half is needed: `npm run dev` builds no player, and Vite's
//    server answers a path it does not know with the editor's own page and status 200. So Export HTML works on a built
//    editor alone (`npm run build`, then `npm run preview`), and in development it refuses in words.
// 5. The player's address is the same from one publish to the next, and the browser may show an editor it kept while it
//    asks for the newest player (or the server may still give an older one), so the two can be of different versions.
//    `playerIn` therefore refuses a player that does not hold this editor's own mark for the shape of a page's data
//    (`PAGE_SHAPE`), as an `OtherPlayer`: no page is made whose data its player reads in another shape. Two versions
//    with one mark are taken together.
// 6. A comment that ends the script by naming its source map is left out, its newline kept, as v3 did
//    (v3/src/services/HTMLExportService.js:131): no page carries that map, and a viewer's browser would look for it.
//    Nothing else is changed, and where it cannot be told for certain from the script's own text, it stays.
import { PAGE_SHAPE } from '../../adapters/html/page';

/** The player's text, kept once it has come. */
export interface PlayerText {
  /** The text when it has come, or null. */
  read(): string | null;
  /** The text, waited for if it must be; rejects when it could not be loaded, and the next call then tries again. */
  take(): Promise<string>;
}

/** How the player's script begins, as the build writes it (vite.config.mjs, `playerConfig`). */
const PLAYER_BEGINS = /^\s*(?:(["'])use strict\1;\s*)?(?:var|let|const)\s+RoutePlotterPlayer\s*=/;

/**
 * The source-map comment at the very end of a script, with the newline before it. The same words in a string, a
 * template, a block comment or a regular expression must be closed after them, by a quote, a backtick, `*` and `/`, or
 * `]`; so an address holding one of those may be no comment, and is not matched. v3's own pattern took any.
 */
const MAP_COMMENT = /\n?\/\/# sourceMappingURL=[^\s'"`*\]]+\s*$/;

/** Keeps the player's text, asking `load` for it at once (points 1 to 3). */
export function keepPlayer(load: () => Promise<string>): PlayerText {
  let kept: string | null = null;
  let coming: Promise<string> | null = null;
  const ask = async (): Promise<string> => {
    kept = await load();
    return kept;
  };
  const over = (): void => {
    coming = null;
  };
  const take = (): Promise<string> => {
    if (kept !== null) return Promise.resolve(kept);
    if (coming === null) {
      coming = ask();
      // Heard before anyone who waits for it, so whoever is told it failed can ask again there and then; and heard at
      // all, so that a load which fails with nobody waiting is no unhandled error.
      coming.then(over, over);
    }
    return coming;
  };
  void take();
  return Object.freeze({ read: () => kept, take });
}

/** The player that came is another version's (point 5): the author must reload the editor, not try again. */
export class OtherPlayer extends Error {
  constructor() {
    super('the player is another version’s');
    this.name = 'OtherPlayer';
  }
}

/** The player's script in a response, its source-map comment left out, or a throw that says why it is none (4 to 6). */
export async function playerIn(response: Pick<Response, 'ok' | 'status' | 'text'>): Promise<string> {
  if (!response.ok) throw new Error(`the player was answered with status ${String(response.status)}`);
  const text = await response.text();
  if (!PLAYER_BEGINS.test(text)) throw new Error('what was answered is not the player');
  if (!text.includes(PAGE_SHAPE)) throw new OtherPlayer();
  return text.replace(MAP_COMMENT, '\n');
}
