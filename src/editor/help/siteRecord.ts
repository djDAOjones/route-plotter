// CORE-11 stage 2: the browser's reading of the site's version.json, and the page's one holder of its version. A page
// file, as the player's loader is (src/editor/export/playerFile.ts): it names the browser's globals, so no Node test
// imports it.
import { builtFrom, keepVersion, type KeptVersion } from './version';

/** How long the reading may take before it counts as failed. */
const LIMIT_MS = 30_000;

/** version.json from beside the page, asked for anew: a kept copy could be of another version. */
async function siteRecord(): Promise<unknown> {
  const response = await fetch(new URL('version.json', document.baseURI), {
    cache: 'no-cache',
    signal: AbortSignal.timeout(LIMIT_MS),
  });
  return response.ok ? response.json() : null;
}

let kept: KeptVersion | null = null;

/** The page's version, asked for once, the first time App draws. */
export function pageVersion(): KeptVersion {
  kept ??= keepVersion(builtFrom(), siteRecord);
  return kept;
}
