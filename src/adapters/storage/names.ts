// CORE-09: v4's own names in the browser's storage (the plan's §11). v2, v3 and v4 share one origin,
// djdaojones.github.io, so they share one storage space: every name v4 uses begins `route-plotter-v4.`, and none
// begins `routePlotter_`, the prefix of every name v3 keeps (v3/src/config/constants.js:141-157). v4 keeps nothing in
// `localStorage`: these are its only names.

/** The one IndexedDB database v4's recovery keeps. */
export const DATABASE = 'route-plotter-v4.recovery';

/** The database's version: 1 creates both stores. */
export const DATABASE_VERSION = 1;

/** The database's stores: each tab's last session, and the images recovery keeps apart from it (stage 2). */
export const STORES = { sessions: 'sessions', images: 'images' } as const;
export type StoreName = (typeof STORES)[keyof typeof STORES];

/** The Web Lock a tab holds on a session while it is the session's writer: no other tab offers, restores or writes it. */
export function lockName(sessionId: string): string {
  return `route-plotter-v4.recovery:${sessionId}`;
}
