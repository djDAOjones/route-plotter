// CORE-21: a file from an earlier preview, brought to this one before the check judges it. The owner's card, 17 Dec
// 2026, to "Once Save exists, later previews open older files and fill anything missing with its default": "Yes, once
// Save exists (Recommended)". It amends PLAN-7 and D82, under which each preview opened its own `version` only. So a
// `version` from 1 to this preview's is taken as this preview's, and every field the scene lacks, at any depth, takes
// its declared default (the schema's `filled`, so no field is listed here). Version 2 was raised once for CORE-13,
// whose later stages added fields without a raise, so files of one version may differ in the fields they lack; a file
// of this very version is filled alike. The format's mark (`app`, `format`, `version`) and the images are never
// filled: a file lacking one is refused as before. A value it holds is never changed here, so one outside its range is
// refused as before; a version past this preview's is refused by classify.ts, in its own words. A file that, filled,
// Save would refuse is refused by Open (open.ts), so a file opened can always be saved.
import { NO_ADDED, type Added } from '../../core/model/added';
import { filled } from '../../core/schema/fill';
import { isRecord } from '../../core/schema/field';
import { FORMAT_VERSION, projectFileOf } from './format';

/** A version some preview before this one saved: a whole number from 1 up to this preview's own. */
const earlier = (version: unknown): version is number =>
  typeof version === 'number' && Number.isInteger(version) && version >= 1 && version <= FORMAT_VERSION;

/** A version only a later preview saves: a whole number past this preview's own. */
export const newerVersion = (version: unknown): boolean =>
  typeof version === 'number' && Number.isInteger(version) && version > FORMAT_VERSION;

/**
 * Parsed project.json as this preview saves it: an earlier `version` taken as this one, and each field its scene lacks
 * at its default, an added feature's fields included where it is held (`known`), and none added. Anything else is given
 * back as it is, for the check to judge; what it is given is not changed.
 */
export function current(value: unknown, known: Added = NO_ADDED): unknown {
  if (!isRecord(value)) return value;
  const brought: Record<string, unknown> = { ...value };
  if (earlier(value.version)) brought.version = FORMAT_VERSION;
  if (Object.hasOwn(value, 'scene')) brought.scene = filled(projectFileOf(known).of.scene, value.scene);
  return brought;
}
