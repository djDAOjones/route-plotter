// CORE-20 (Codex round 1, finding 1): project.json as Save writes it, and Save's own limits on it, in one place: the
// file's declaration (PROJECT_FILE: the scene, and at most IMAGE_LIMITS.count pictures by id and type), its bytes
// (ARCHIVE_LIMITS.projectJsonBytes) and Open's limits on what it holds (json.ts). Save (save.ts) writes what this
// gives; Choose image (the store's `choosePicture`) measures with it the project a picture would make, so choosing a
// picture never leaves a project Save and autosave refuse. Only the pictures' bytes are left out: io's gate
// (images.ts) judges those, for Save and for Choose image alike.
import { NO_ADDED, type Added } from '../../core/model/added';
import { check } from '../../core/schema/check';
import { FORMAT_VERSION, projectFileOf, type Project } from './format';
import { treeProblem } from './json';
import { ARCHIVE_LIMITS } from './limits';
import type { Problem } from './words';

/** Why Save would refuse the file: what its declaration finds, or a limit passed, said as Save says it. */
export type FileProblem =
  | { readonly reason: 'invalid'; readonly problems: readonly Problem[] }
  | { readonly reason: 'too-large' | 'unsafe'; readonly why: string };

type Written = { readonly ok: true; readonly json: Uint8Array } | { readonly ok: false; readonly problem: FileProblem };

const megabytes = (bytes: number) => `${String(Math.ceil(bytes / (1024 * 1024)))} MB`;

/** A project's pictures as project.json names them: by id and type, never their bytes. */
type Named = Pick<Project['images'][number], 'id' | 'type'>;

/**
 * project.json for `project`, as UTF-8 bytes encoded once, or why Save would refuse it: the declaration's own checked
 * copy (so only declared fields are written), within the file's bytes and Open's limits on its values. Nothing it is
 * given changes, and nothing it gives waits: the scene is copied by `check` at once. A scene holding an added feature
 * `known` does not declare is refused.
 */
export function writtenFile(
  project: { readonly scene: Project['scene']; readonly images: readonly Named[] },
  known: Added = NO_ADDED,
): Written {
  const file = {
    app: 'route-plotter',
    format: 'v4',
    version: FORMAT_VERSION,
    scene: project.scene,
    images: project.images.map(({ id, type }) => ({ id, type })),
  };
  const checked = check(projectFileOf(known), file);
  if (!checked.ok) return { ok: false, problem: { reason: 'invalid', problems: checked.problems } };
  const text = JSON.stringify(checked.value);
  const json = new TextEncoder().encode(text);
  if (json.byteLength > ARCHIVE_LIMITS.projectJsonBytes) {
    const [need, most] = [megabytes(json.byteLength), megabytes(ARCHIVE_LIMITS.projectJsonBytes)];
    const why = `its routes and settings need ${need}, and a file holds at most ${most}`;
    return { ok: false, problem: { reason: 'too-large', why } };
  }
  // Open's own limits on what project.json holds (json.ts), applied to what is written: how many values, how deep, how
  // long each text and the texts in all. A scene the schema allows can fit project.json's bytes and still hold more
  // than Open takes.
  const problem = treeProblem(JSON.parse(text));
  return problem === null ? { ok: true, json } : { ok: false, problem };
}
