// CORE-03: every word Save and Open show an author, in one home, so the item that first offers Save shows SAVE_NOTICE
// and the shell shows a refusal's `message` as it stands (Nielsen: errors say what happened and what next). Plain
// English, for an author; none of the retired words (STACK-04's M6; words.test.ts holds every message to it). Each
// refusal to open says what to choose instead before "Nothing was opened." (STACK-08, WCAG 3.3.3; D280).
// CORE-20: Choose image's refusals live here too, beside the gate whose findings they say (images.ts): each says what
// to choose instead before "Nothing was changed.", as a refusal to open does before its own ending.
import type { Checked } from '../../core/schema/check';

/** Shown wherever the editor offers Save, until v4.0 is declared (PLAN-7, D82). */
export const SAVE_NOTICE =
  'This is a preview of Route Plotter v4. A file saved in this preview may not open in a later preview.';

/** One thing a check found wrong: where, the rule, what was expected and what was found. */
export type Problem = Extract<Checked<unknown>, { ok: false }>['problems'][number];

/** Why a file was not saved or not opened, with the words to show. Nothing changed in either case. */
export type Refusal =
  | { readonly reason: 'not-a-project' | 'unsafe' | 'too-large' | 'v3'; readonly message: string }
  | { readonly reason: 'newer-preview'; readonly message: string; readonly version: string }
  | {
      readonly reason: 'unknown';
      readonly message: string;
      /** Features this preview does not know, by id. */
      readonly features: readonly string[];
      /** Fields no declaration holds, by their place in project.json. */
      readonly fields: readonly string[];
      /** Files in the ZIP that the project does not name. */
      readonly files: readonly string[];
    }
  | { readonly reason: 'invalid'; readonly message: string; readonly problems: readonly Problem[] };

const FIRST = 5;

/** The first few, then how many more: a message stays readable however much a file holds. */
const some = (items: readonly string[]) =>
  items.slice(0, FIRST).join(', ') + (items.length > FIRST ? ` and ${items.length - FIRST} more` : '');

const listed = (problems: readonly Problem[]) =>
  problems
    .slice(0, FIRST)
    .map(({ path, expected, received }) => `${path || 'the project'}: expected ${expected}, found ${received}`)
    .join('; ') + (problems.length > FIRST ? `; and ${problems.length - FIRST} more` : '');

export const WORDS = {
  savedInvalid: (problems: readonly Problem[]) =>
    `This project could not be saved, because some of it is outside what Route Plotter allows (${listed(problems)}). ` +
    'Nothing was saved.',
  savedTooLarge: (what: string) => `This project is too large to save: ${what}. Nothing was saved.`,
  savedUnsafe: (why: string) => `This project could not be saved, because ${why}. Nothing was saved.`,
  openedNotAProject:
    'This file is not a Route Plotter project, or it is damaged. Choose a project saved by Route Plotter v4 (a .zip ' +
    'file). Nothing was opened.',
  openedUnsafe: (why: string) =>
    `This file cannot be opened safely, because ${why}. Choose a project saved by Route Plotter v4 and not changed ` +
    'since. Nothing was opened.',
  openedUnreadable:
    'This file could not be read: it may have been moved, or the browser may no longer have access to it. Choose it ' +
    'again from where it is now. Nothing was opened.',
  openedTooLarge: (what: string) =>
    `This file is too large to open: ${what}. Choose a smaller project. Nothing was opened.`,
  openedV3:
    'This project was saved by Route Plotter v3, which Route Plotter v4 does not open. Open it in Route Plotter v3. ' +
    'Nothing was opened.',
  openedNewerPreview: (found: string, opens: number) =>
    `This file was saved by a newer preview of Route Plotter v4 (save format ${found}); this preview opens save ` +
    `formats 1 to ${opens}. Open it in a newer preview of Route Plotter v4. Nothing was opened.`,
  openedUnknown: (unknown: { features: readonly string[]; fields: readonly string[]; files: readonly string[] }) => {
    const parts = [
      unknown.features.length > 0 ? `features: ${some(unknown.features)}` : '',
      unknown.fields.length > 0 ? `settings: ${some(unknown.fields)}` : '',
      unknown.files.length > 0 ? `files: ${some(unknown.files)}` : '',
    ].filter((part) => part !== '');
    return (
      `This file holds what this preview of Route Plotter does not know (${parts.join('; ')}). ` +
      'Choose a project saved by this preview. Nothing was opened.'
    );
  },
  openedInvalid: (problems: readonly Problem[]) =>
    `This project could not be opened, because some of it is outside what Route Plotter allows (${listed(problems)}). ` +
    'Choose a project saved by Route Plotter v4 and not changed since. Nothing was opened.',
  chosenNotAnImage:
    'This file is not a PNG, JPEG or WebP image. Choose an image saved as one of those. Nothing was changed.',
  chosenUnreadable:
    'This file could not be read: it may have been moved, or the browser may no longer have access to it. Choose it ' +
    'again from where it is now. Nothing was changed.',
  chosenTooLarge: (what: string) =>
    `This image is too large to use: ${what}. Choose a smaller image. Nothing was changed.`,
  chosenProjectTooLarge: (what: string) =>
    `With this image the project would be too large: ${what}. Choose a smaller image. Nothing was changed.`,
  /** CORE-20, Codex round 1: a picture that would leave the project one Save refuses (written.ts), in Save's terms. */
  chosenUnsaveable: (what: string | readonly Problem[]) =>
    `With this image the project could not be saved: ${typeof what === 'string' ? what : listed(what)}. ` +
    'Choose an image once the project holds fewer images or routes. Nothing was changed.',
  chosenInvalid: (problems: readonly Problem[]) =>
    `This image cannot be used, because some of it is outside what Route Plotter allows (${listed(problems)}). ` +
    'Choose another image. Nothing was changed.',
};

/**
 * The refusals more than one stage of Open gives, each made in one place: a stage wraps the refusal in its own result,
 * and none can drift from the others in its reason or its words. Named as their words are in WORDS. Each call makes a
 * new object, as each stage did by hand: the editor's opener knows a new refusal by its being another object
 * (src/editor/shell/openLogic.ts), so these are makers, never one shared value.
 */
export const REFUSAL = {
  openedNotAProject: (): Refusal => ({ reason: 'not-a-project', message: WORDS.openedNotAProject }),
  openedUnsafe: (why: string): Refusal => ({ reason: 'unsafe', message: WORDS.openedUnsafe(why) }),
  openedTooLarge: (what: string): Refusal => ({ reason: 'too-large', message: WORDS.openedTooLarge(what) }),
};
