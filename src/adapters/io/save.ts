// CORE-03: Save (the plan's §13). project.json is the declaration's own checked copy, so only declared fields are
// written and a project the schema does not allow is refused, never written. It goes into the ZIP as UTF-8 bytes
// encoded once, never a string JSZip cuts in 16,384-unit chunks, which could split an emoji across a chunk (DEF-101).
// Its images pass the same admission Open applies, decoding included (images.ts), so Save never writes a file Open
// would refuse; and what project.json holds passes Open's own limits on it (json.ts).
import JSZip from 'jszip/dist/jszip.min.js';
import { NO_ADDED, type Added } from '../../core/model/added';
import { PROJECT_FILE_NAME, imageEntryName } from './format';
import type { Project } from './format';
import { admitImages } from './images';
import type { Decode } from './images';
import { ARCHIVE_LIMITS } from './limits';
import { WORDS } from './words';
import type { Refusal } from './words';
import { writtenFile, type FileProblem } from './written';

export type Saved = { readonly ok: true; readonly bytes: Uint8Array } | { readonly ok: false; readonly refusal: Refusal };

/** Every entry's date, so that one project always saves to the same bytes (CROWD-08.7: open then save is stable). */
const SAVED_AT = new Date(Date.UTC(2026, 0, 1));

const megabytes = (bytes: number) => `${Math.ceil(bytes / (1024 * 1024))} MB`;

/** Why Save refuses project.json (written.ts), in Save's words. */
function refusalOf(problem: FileProblem): Refusal {
  if (problem.reason === 'invalid') {
    return { reason: 'invalid', message: WORDS.savedInvalid(problem.problems), problems: problem.problems };
  }
  const { reason, why } = problem;
  return { reason, message: reason === 'too-large' ? WORDS.savedTooLarge(why) : WORDS.savedUnsafe(why) };
}

/**
 * The project as a ZIP's bytes, or why it cannot be saved. Nothing it is given changes. `decode` decodes each image as
 * the page will (images.ts): the shell passes one built on the browser's decoder. `known` declares the added features
 * the caller has; a project holding any other is refused.
 */
export async function saveProject(project: Project, decode: Decode, known: Added = NO_ADDED): Promise<Saved> {
  // Save's own copy of the images, taken before anything waits: the bytes checked, decoded and written are one set,
  // whatever the caller's arrays do while the decoder runs. The scene is safe already: `check` copies it at once.
  const images = project.images.map(({ id, type, bytes }) => ({ id, type, bytes: new Uint8Array(bytes) }));
  // project.json and Save's limits on it (written.ts): a project its declaration refuses is refused before any picture
  // is decoded; one past the file's limits only once its pictures are admitted, so a picture's problem is said first.
  const written = writtenFile({ scene: project.scene, images }, known);
  if (!written.ok && written.problem.reason === 'invalid') return { ok: false, refusal: refusalOf(written.problem) };
  const admitted = await admitImages(images, decode);
  if (!admitted.ok) {
    return {
      ok: false,
      refusal: 'tooLarge' in admitted
        ? { reason: 'too-large', message: WORDS.savedTooLarge(admitted.tooLarge) }
        : { reason: 'invalid', message: WORDS.savedInvalid(admitted.problems), problems: admitted.problems },
    };
  }
  if (!written.ok) return { ok: false, refusal: refusalOf(written.problem) };
  const { json } = written;
  const zip = new JSZip();
  zip.file(PROJECT_FILE_NAME, json, { binary: true, createFolders: false, date: SAVED_AT });
  images.forEach((image, index) => {
    zip.file(imageEntryName(index, image.type), image.bytes, { binary: true, createFolders: false, date: SAVED_AT });
  });
  const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  if (bytes.byteLength > ARCHIVE_LIMITS.zipBytes) {
    const what = `it needs ${megabytes(bytes.byteLength)}, and a file holds at most ${megabytes(ARCHIVE_LIMITS.zipBytes)}`;
    return { ok: false, refusal: { reason: 'too-large', message: WORDS.savedTooLarge(what) } };
  }
  return { ok: true, bytes };
}
