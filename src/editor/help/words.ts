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
 * is asked for once, as the page opens, and an answer that names another build is never accepted: the page is an
 * older copy beside a newer version.json, one published while the asking was out included, or the asking failed.
 * Only then is a reload advised: while the asking has not ended the build stands alone, no wait shown, since there is
 * nothing to mend (CORE-11.A5).
 *
 * The reload waits for the end of the work, and says what it takes: a saved project holds neither Export HTML's title
 * and language, put back at each Open (htmlExporterLogic.ts, point 10), nor the steps to undo or redo
 * (About.test.ts does it). They are examples: the video format and the single-key switch go back as well.
 *
 * Closing Help comes first: an open dialog takes Save's chord and runs nothing (shell/dispatch.ts), so a reader who
 * saved by keyboard from here and reloaded could lose work.
 */
export function versionWords({ version, commit, waiting }: PageVersion): string {
  if (commit === null) return 'The version of this page is not known.';
  const build = `build ${commit.slice(0, 7)}`;
  if (waiting) return `This is ${build}.`;
  return version === null
    ? `This is ${build}. Its version number is not known: your browser may be showing an older copy of the page, or ` +
      'the connection may have failed. When you have finished working, close Help. The Save project shortcut does ' +
      'nothing while Help is open. Save your project and export anything you need. Once you have confirmed that the ' +
      'files contain your latest changes, reload the page to check the version. A reload closes your project, and ' +
      'clears what a saved project does not keep, including the page title and language you set for ' +
      `${HTML_WORDS.button}, and the steps you could undo or redo.`
    : `Version ${version}, ${build}.`;
}

/**
 * About's words but the version's, and where its links lead: kept apart from the drawing so that the tests hold every
 * address to the project's home and every link to saying that it opens a new tab.
 */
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

/**
 * The privacy notice, a paragraph for each place an author's work can be: in one list, since each is a promise that a
 * change to the code can break, with what it stands on beside it for whoever makes that change.
 */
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
    'A saved project holds your routes, labels, timings and project settings, including anything you have hidden, ' +
      'and each of its pictures whole, with any details stored inside it, such as where a photo was taken and on ' +
      'which camera. Route Plotter does not add your pictures’ file names.',
    `Export HTML makes a page that you can share. ${HTML_WORDS.sharing}`,
    // src/editor/recovery/autosave.ts: written as the project changes, under the one id this tab keeps, so another
    // project opened here and changed takes the copy's place, but only by a write that the browser takes: one it
    // refuses leaves the older copy, which can still be restored (About.test.ts does both; and pictures.test.ts,
    // "a write the browser refuses part-way keeps the last record").
    // src/adapters/storage/recovery.ts: this app takes one away by `discard` alone (recovery.test.ts); the browser may
    // do so itself, since nothing here asks it to persist. Listed when the editor next opens
    // (recovery/pageRecovery.ts), where there is one: a first write refused leaves none, and one that another tab holds
    // is neither listed nor opened (About.test.ts does both; recovery.test.ts, DEF-28.1). A listing holds each session
    // while it checks it, so two tabs listing at once can hide one from each other for that moment (About.test.ts, "a
    // copy another tab is checking").
    // A Discard whose record the browser refuses to delete fails, and the whole session stays, still to be restored
    // (About.test.ts, "if Discard fails"; offerLogic.test.ts has the words the author is told).
    // Discard, and a write that takes an older one's place, answer done once the record is; pictures that the browser
    // refuses to delete stay behind, with no promise of when they go (recovery.ts, `tidy`; About.test.ts, "after
    // Discard or a newer copy"; pictures.test.ts). A write puts the pictures first and the record last, so a page
    // closed between the two, before any record is in, leaves pictures that no session lists (About.test.ts does it by
    // a simulated page closing). The next listing tries to clear them (the same test, refused and then allowed;
    // pictures.test.ts, "a listing deletes the pictures of a session with no record"): not promised here either.
    'As you work, this browser tries to keep a copy of your project and its pictures, in case the page closes. When ' +
      `you next open Route Plotter, any copy it finds is listed under “${OFFER_WORDS.title}”, unless another tab is ` +
      'using or checking it. A saved session stays in this browser until you discard it there, clear the browser’s ' +
      'data, or a newer copy replaces it: the browser tries to save one when you change the project, or open another ' +
      'project in the same tab and change it. If the browser cannot save the newer copy, the older one stays; the ' +
      'browser may also remove it to save space. When Discard succeeds, it removes the saved session. If it fails, ' +
      'the session may still be available. After you discard a session or a newer copy replaces it, data from its ' +
      'pictures may remain in this browser if the browser refuses to delete it. If the page closes while the browser ' +
      'is saving its first copy of a project, the project’s pictures may remain in this browser with no saved ' +
      'session listed. To keep your work, close Help and use Save project. On a shared computer, anyone who uses ' +
      'this browser after you may be able to open a copy it has kept.',
  ],
});
