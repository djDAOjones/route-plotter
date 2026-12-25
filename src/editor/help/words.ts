// CORE-11 stage 2: every word of Help's About and Privacy, each a fact of this version. A change that makes one false
// changes it here: what each stands on is named beside it. The words for a shared HTML page are Export HTML's own
// (src/editor/export/htmlExporterLogic.ts), so one promise is written once.
import { HTML_WORDS } from '../export/htmlExporterLogic';
import { OFFER_WORDS } from '../recovery/offerLogic';
import type { PageVersion } from './version';

/** The project's home, the one site Help's links lead to. */
export const REPOSITORY = 'https://github.com/djDAOjones/route-plotter';

/**
 * Which version is open, in words: its number when the site says it is this page's, else its build alone. The number
 * is asked for once, as the page opens, so a version published later is never the reason that it is not known: the
 * page is an older copy beside a newer version.json, or the asking failed, or it has not ended yet.
 */
export function versionWords({ version, commit }: PageVersion): string {
  if (commit === null) return 'The version of this page is not known.';
  const build = `build ${commit.slice(0, 7)}`;
  return version === null
    ? `This is ${build}. Its version number is not known: your browser may be showing an older copy of the page, or ` +
      'the connection may have failed or not finished. Save your project, then reload the page to check.'
    : `Version ${version}, ${build}.`;
}

export const ABOUT_WORDS = Object.freeze({
  heading: 'About',
  licence:
    'Route Plotter is open source under the MIT licence. It includes parts made by others, under their own licences.',
  links: [
    { words: 'Route Plotter on GitHub (opens in a new tab)', address: REPOSITORY },
    {
      words: 'Licences of the parts made by others (opens in a new tab)',
      address: `${REPOSITORY}/blob/main/THIRD_PARTY_NOTICES.md`,
    },
  ],
});

export const PRIVACY_WORDS = Object.freeze({
  heading: 'Privacy',
  paragraphs: [
    // The editor asks for two files, each from beside its own page and each only read: the player
    // (src/editor/export/playerFile.ts) and version.json (siteRecord.ts). The journey help-about-and-privacy hears
    // every request the page makes.
    'Route Plotter runs in your browser. Nothing you draw, open, save or export is uploaded.',
    // src/adapters/io/format.ts, PROJECT_FILE: the scene, and each picture's id and type; save.ts writes its bytes as
    // they were added (save.test.ts: "saves a ZIP holding project.json and each image, named by its place and type",
    // "writes the scene's declared fields and nothing else", "writes the images as they were"). v3's file held the
    // pictures' names. A picture can hold a name of its own, among its details.
    'A saved project holds your routes, labels, timings and settings, including anything you have hidden, and each ' +
      'of its pictures whole, with any details stored inside it, such as where a photo was taken and on which ' +
      'camera. Route Plotter does not add your pictures’ file names.',
    `Export HTML makes a page that you can share. ${HTML_WORDS.sharing}`,
    // src/editor/recovery/autosave.ts: written as the project changes, under the one id this tab keeps, so another
    // project opened here and changed takes the copy's place (by that one id: no test opens two).
    // src/adapters/storage/recovery.ts: this app takes one away by `discard` alone (recovery.test.ts); the browser may
    // do so itself, since nothing here asks it to persist. Offered when the editor next opens
    // (recovery/pageRecovery.ts).
    'As you work, this browser keeps a copy of your project and its pictures, in case the page closes. When you next ' +
      `open Route Plotter it is offered under “${OFFER_WORDS.title}”. It stays in this browser until you discard it ` +
      'there, clear the browser’s data, or open another project in the same tab and change it; the browser may also ' +
      'remove it to save space. To keep your work, use Save project. On a shared computer, anyone who uses this ' +
      'browser after you can open it.',
  ],
});
