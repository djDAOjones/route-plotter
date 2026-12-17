// CORE-08 stage 1 (CORE-08.A2, A4): mediabunny, loaded on demand. Plain JavaScript, imported as '#mediabunny'
// (package.json's `imports`) and typed by mediabunnyLoader.d.ts, as io imports jszip's untyped browser build typed by
// jszip.d.ts: the package's own types reference @types/dom-webcodecs, which clashes with TypeScript's DOM library, and
// need a newer library than v4's, so TypeScript reads only the parts typed there.
/**
 * Imports mediabunny; the editor's bundle carries it in a chunk of its own, fetched on the first export.
 * @returns {Promise<import('#mediabunny').Mediabunny>}
 */
export const loadMediabunny = () => import('mediabunny');
