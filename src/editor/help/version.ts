// CORE-11 stage 1: which version of Route Plotter is open (wish PUB-01.2). The publishing step numbers a build only
// once it is made (scripts/publish.mjs), so a page cannot hold its own number; it holds the commit it was built from,
// which vite.config.mjs builds in, and the site's version.json names the commit of the version published now. The two
// are compared, since the browser or the server can hand out an older page beside a newer version.json: a number is
// given only when both name one commit, and otherwise the commit is, which is always the open page's own.
import { holdForVisit, type Held } from '../shell/held';

/** What is known of the open page: its published version, or only its commit, or, where git was not there, neither. */
export interface PageVersion {
  /** Such as `4.0.0-preview.67`, or null when the site does not say that this commit is that version. */
  readonly version: string | null;
  /** The whole commit, or null. */
  readonly commit: string | null;
  /** While the site is still being asked: the number is not known yet, which is no failure. */
  readonly waiting?: true;
}

/** The mark vite.config.mjs puts in place of this name as it builds; elsewhere there is no such name. */
declare const BUILT_FROM: string | undefined;

const COMMIT = /^[0-9a-f]{40}$/;
/** The forms the publishing step gives a version (scripts/publish.mjs), as the report takes them. */
const VERSION = /^\d+\.\d+\.\d+(?:-preview\.\d+)?$/;

/** The commit this page was built from: empty when git could not say as it was built. */
export const builtFrom = (): string => (typeof BUILT_FROM === 'string' ? BUILT_FROM : '');

/** The open page's version, from the commit built into it and whatever the site's version.json gave. */
export function versionOf(built: string, record: unknown): PageVersion {
  if (!COMMIT.test(built)) return { version: null, commit: null };
  const same = typeof record === 'object' && record !== null && 'source' in record && record.source === built;
  const version = same && 'version' in record ? record.version : null;
  return { version: typeof version === 'string' && VERSION.test(version) ? version : null, commit: built };
}

/**
 * How long the reading of version.json may take before it counts as failed. Never the 30 s that the player's request is
 * given (src/editor/export/playerFile.ts): the browser run tells that request's limit by its length, and counts them
 * (`playerHeld`, tests/a11y/project.mjs).
 */
export const VERSION_LIMIT_MS = 20_000;

/** The open page's version as Help shows it: read at any moment, and told once, when the asking has ended. */
export type KeptVersion = Pick<Held<PageVersion>, 'read' | 'subscribe'>;

/**
 * Holds the version of a page built from `built`, asking `load` once, at once, for the site's version.json, and waiting
 * until that ends. A load that fails, or that names another commit, ends the wait with no number and is not an error:
 * the page still knows its build.
 */
export function keepVersion(built: string, load: () => Promise<unknown>): KeptVersion {
  const alone = versionOf(built, null);
  const held = holdForVisit<PageVersion>(alone.commit === null ? alone : { ...alone, waiting: true });
  if (alone.commit !== null) {
    load().then((record) => { held.set(versionOf(built, record)); }, () => { held.set(alone); });
  }
  return { read: held.read, subscribe: held.subscribe };
}
