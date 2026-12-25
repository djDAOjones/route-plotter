// CORE-03: what a parsed project.json is, and whether the declaration accepts it (the plan's §13). First the kind of
// file, before the ZIP's other files are weighed, since a v3 project holds files a v4 one never does: not an object is
// not a project; no format mark and v3's own keys is a v3 project (v3/src/app/persistence.js:1495–1553), refused by
// name (Q14: v3 files stay with v3); a v4 mark whose `version` is a whole number past this preview's is a newer
// preview's, refused whole. An older one opens (CORE-21, amending PLAN-7 and D82 by the owner's card of 17 Dec 2026:
// "Yes, once Save exists (Recommended)"): older.ts brings it to this version and gives every scene field it lacks its
// declared default. Then `check(PROJECT_FILE, …)`, the only judge of every field: a key no declaration holds is listed
// as unknown, a feature (the plan's §9: saved under `features`, keyed by its id) by its id; any other problem refuses
// the file as it is. Nothing here reads a field to judge it.
import { NO_ADDED, type Added } from '../../core/model/added';
import { check } from '../../core/schema/check';
import { ruleBrokenBy } from '../../core/schema/field';
import { FORMAT_VERSION, PROJECT_FILE, projectFileOf } from './format';
import type { ProjectFile } from './format';
import { lowered } from './lower';
import { current, newerVersion } from './older';
import { REFUSAL, WORDS } from './words';
import type { Problem, Refusal } from './words';

/** Keys only a v3 project.json holds at its top (v3/src/app/persistence.js:1498–1502). */
const V3_KEYS: readonly string[] = ['coordVersion', 'waypoints', 'styles', 'animationState'];

const FEATURES = 'features';

const has = (value: object, key: string) => Object.prototype.hasOwnProperty.call(value, key);

/** An object or a list: what a key or an index can be read from. */
const holder = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === 'object' && value !== null;

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> => holder(value) && !Array.isArray(value);

/** The file's kind, when it is not a v4 project this preview opens; null when the check should judge it. */
export function classify(value: unknown): Refusal | null {
  if (!isObject(value)) return REFUSAL.openedNotAProject();
  if (!has(value, 'app') && !has(value, 'format')) {
    return V3_KEYS.some((key) => has(value, key))
      ? { reason: 'v3', message: WORDS.openedV3 }
      : REFUSAL.openedNotAProject();
  }
  const { app, format } = PROJECT_FILE.of;
  const marked = ruleBrokenBy(app, value.app) === null && ruleBrokenBy(format, value.format) === null;
  if (marked && newerVersion(value.version)) {
    const found = String(value.version);
    return { reason: 'newer-preview', message: WORDS.openedNewerPreview(found, FORMAT_VERSION), version: found };
  }
  return null;
}

/** A problem's path, `scene.routes[0].features`, as its keys and indexes. */
function segments(path: string): string[] {
  return [...path.matchAll(/([^.[\]]+)|\[(\d+)\]/g)].map((match) => match[1] ?? match[2] ?? '');
}

/** The parsed value at a problem's path, read from plain data that JSON.parse made, or undefined. */
function at(root: unknown, keys: readonly string[]): unknown {
  let value = root;
  for (const key of keys) {
    if (!holder(value) || !has(value, key)) return undefined;
    value = value[key];
  }
  return value;
}

/** The unknown problems, sorted into features (by id) and fields (by place). */
function unknowns(root: unknown, problems: readonly Problem[]): { features: string[]; fields: string[] } {
  const features = new Set<string>();
  const fields: string[] = [];
  for (const { path } of problems) {
    const keys = segments(path);
    const last = keys.at(-1);
    const held = last === FEATURES ? at(root, keys) : undefined;
    if (isObject(held) && Object.keys(held).length > 0) Object.keys(held).forEach((id) => features.add(id));
    else if (keys.at(-2) === FEATURES && last !== undefined) features.add(last);
    else fields.push(path);
  }
  return { features: [...features], fields };
}

export type Judged = { readonly ok: true; readonly file: ProjectFile } | { readonly ok: false; readonly refusal: Refusal };

/**
 * project.json judged by its declaration alone: its checked copy (declared fields only), or why it is refused. Two
 * values saved past a range since narrowed are lowered first (lower.ts, CORE-19), and a file of an earlier version is
 * brought to this one with each scene field it lacks at its default (older.ts, CORE-21); nothing else is changed. An added
 * feature `known` does not declare is refused by its id.
 */
export function judge(value: unknown, known: Added = NO_ADDED): Judged {
  const checked = check(projectFileOf(known), current(lowered(value), known));
  if (checked.ok) return { ok: true, file: checked.value };
  const unknown = checked.problems.filter((problem) => problem.rule === 'unknown');
  if (unknown.length > 0) {
    const found = { ...unknowns(value, unknown), files: [] };
    return { ok: false, refusal: { reason: 'unknown', message: WORDS.openedUnknown(found), ...found } };
  }
  return { ok: false, refusal: { reason: 'invalid', message: WORDS.openedInvalid(checked.problems), problems: checked.problems } };
}
