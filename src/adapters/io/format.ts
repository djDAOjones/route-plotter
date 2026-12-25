// CORE-03: v4's save format (the plan's §13; A12; A13 as PLAN-7 changed it). A project file is a ZIP holding
// `project.json` and the project's images. project.json is declared here once, with the schema helper: its format mark
// (`app`, `format`, `version`, first, which is how a v3 file is told apart), the scene as CORE-01 declares it (SCENE,
// never a second list of its fields) and the images. So a field the core declares is saved and checked at open with no
// change here. A preview opens its own `version` and every earlier one, each field a file lacks at its default, and
// refuses a newer one (CORE-21, older.ts, amending PLAN-7 and D82, under which a preview opened its own alone): raise
// FORMAT_VERSION whenever what project.json may hold changes, the scene's declarations included. A range narrowed with
// its saved values lowered at open (lower.ts, CORE-19) is no such change: every file that opened before still opens.
// Nor is a line's own colour taking `none`, which hides it (CORE-13.8, D308): a file saved before opens unchanged, and
// an older preview refuses a file holding a hidden line by its colour check, so it raised no version.
import { LIMITS } from '../../core/config/limits';
import { NO_ADDED, type Added } from '../../core/model/added';
import { sceneOf } from '../../core/model/scene';
import type { Scene } from '../../core/model/scene';
import { choice, group, id, list, number } from '../../core/schema/field';
import type { Values } from '../../core/schema/field';
import { IMAGE_LIMITS } from './limits';

/** The ZIP entry holding project.json. */
export const PROJECT_FILE_NAME = 'project.json';

/**
 * The save format's version, which Save writes: a file of an earlier one opens as this one, a newer one is refused
 * whole (CORE-21; PLAN-7 and D82 as amended). 2 from CORE-13 (D292), whose stages add the line's, the head's, the
 * markers' and the labels' looks; raised once for the item. 3 from CORE-08 stage 4, which adds the
 * export's Text labels. 4 from FEAT-08 stage 2, which lets a file hold added features' settings
 * (`features`, by feature id): raised once for all of Phase 8, so a feature that lands later raises nothing, and a
 * preview without it refuses its files by its id.
 */
export const FORMAT_VERSION = 4;

/** The image types a project may hold (v3/src/models/ImageAsset.js:5–12, ALLOWED_MIME_TYPES). */
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export type ImageType = (typeof IMAGE_TYPES)[number];

const EXTENSIONS: Readonly<Record<ImageType, string>> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

const IMAGE_FIELDS = {
  id: id({ maxLength: LIMITS.idLength, description: 'The image’s id, used by nothing else in the project.' }),
  type: choice({ choices: IMAGE_TYPES, default: 'image/png', description: 'The image’s file type.' }),
};

const declared = (known: Added) => group({
  of: {
    app: choice({ choices: ['route-plotter'], default: 'route-plotter', description: 'The app that saved the file.' }),
    format: choice({ choices: ['v4'], default: 'v4', description: 'The Route Plotter whose format the file is in.' }),
    version: number({
      default: FORMAT_VERSION,
      min: FORMAT_VERSION,
      max: FORMAT_VERSION,
      integer: true,
      unit: 'count',
      description: 'The save format’s version; Open takes an earlier one as this one (CORE-21).',
    }),
    scene: sceneOf(known),
    images: list({ of: IMAGE_FIELDS, max: IMAGE_LIMITS.count, description: 'The project’s images, in saved order.' }),
  },
  description: 'A saved project’s project.json.',
});

/** project.json with no added feature known: what a caller that hands in no declarations saves and opens. */
export const PROJECT_FILE = declared(NO_ADDED);

const files = new WeakMap<Added, typeof PROJECT_FILE>([[NO_ADDED, PROJECT_FILE]]);

/**
 * project.json, declared once: what Save writes and what Open checks, field by field, with the added features the
 * caller knows (FEAT-08; `declarationsOf`, src/features/catalogue.ts, which this layer may not read). A file holding
 * any other is refused, never written or opened without it. Made once for each set of declarations.
 */
export function projectFileOf(known: Added): typeof PROJECT_FILE {
  const made = files.get(known) ?? declared(known);
  files.set(known, made);
  return made;
}

/** project.json as the declaration's check gives it back: declared fields only. */
export type ProjectFile = Values<typeof PROJECT_FILE.of>;

/** An image the project holds: its id, its type and its bytes, exactly as they were added. */
interface ProjectImage {
  readonly id: string;
  readonly type: ImageType;
  readonly bytes: Uint8Array;
}

/** What Save writes and Open gives back: the scene and its images. */
export interface Project {
  readonly scene: Scene;
  readonly images: readonly ProjectImage[];
}

/** The ZIP entry holding the image at `index` of project.json's `images`: its place and type name it, nothing else. */
export function imageEntryName(index: number, type: ImageType): string {
  return `images/${index + 1}.${EXTENSIONS[type]}`;
}
