// CORE-08 stage 1 (CORE-08.A2): mediabunny, loaded on demand. Plain JavaScript beside mediabunny.d.ts, as io imports
// jszip's browser build beside jszip.d.ts: the package's own types reference @types/dom-webcodecs, which clashes with
// TypeScript's DOM library, and need a newer library than v4's, so TypeScript reads only the parts typed beside this.
export const loadMediabunny = () => import('mediabunny');
