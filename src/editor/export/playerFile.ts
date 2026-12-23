// CORE-10 stage 4: the browser's loader of the exported player's script (playerText.ts keeps what it gives). A page
// file, as pageParts.ts is: it names the browser's globals, so no Node test imports it.
import { playerIn } from './playerText';

/** How long one load may take, its body read, before it counts as failed. */
const LIMIT_MS = 30_000;

/**
 * Loads the player from beside the editor's own page. Its name never changes between publishes, so the browser is told
 * to ask whether its own copy is still the newest (`no-cache`).
 */
export async function loadPlayer(): Promise<string> {
  return playerIn(await fetch(new URL('player/player.js', document.baseURI), {
    cache: 'no-cache',
    signal: AbortSignal.timeout(LIMIT_MS),
  }));
}
