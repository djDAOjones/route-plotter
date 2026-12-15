// CORE-12, stage 5a: what a stop's control shares, whatever its kind, so a feature's section draws "As route" and Reset
// to route one way (DESIGN-289, section 1). A section is handed `Setting`s; over the selected stops each also says whose
// value it shows (`whose`: the stops' own, the route's, or a mix) and empties the stops' own (`reset`), as the shell's
// `stopSetting` gives them; with no stop chosen the section is handed the route's own settings, which say neither, so
// the same section draws no "As route" and no Reset (CORE-12.A63).
// - "As route" (CORE-12.A59, A60): while the stops show the route's value, the control's value is drawn in the kit's
//   faint style (`asRoute`) and its line says so in words, which carry the meaning (WCAG 1.4.1).
// - Reset to route (CORE-12.A61): drawn under the control only while the stops hold their own value or a mix, so a new
//   route's stops show none.
// - A number past a field's limits is refused in the section's words before the store is asked (`withinRange`), as the
//   pause's seconds are (settings.ts, `inSeconds`): never clamped.
import { useCallback, useSyncExternalStore } from 'react';
import type { Begun, Result, Setting } from './controls';
import { ResetToRoute } from './ResetToRoute';

/** Whose value a stop control shows over the selected stops: their own (all the same), the route's, or a mix. */
export type Whose = 'own' | 'as route' | 'mixed';

/** What a stop's setting says beyond a plain `Setting`: whose value it shows, and how to empty the stops' own. */
interface Owned {
  whose(): Whose | undefined;
  reset(): Result;
}

/** A setting a stop section is handed: over the selected stops it is `Owned`; with no stop chosen, the route's own. */
export type StopOrRoute<V> = Setting<V> & Partial<Owned>;

/** The words under a control whose stops show the route's value (DESIGN-289, section 1). */
export const AS_ROUTE = 'As route';

/** Whose value `setting` shows now, drawn again when it changes; undefined for a route's own setting, or none shown. */
export function useWhose(setting: StopOrRoute<unknown>): Whose | undefined {
  const subscribe = useCallback((listener: () => void) => setting.subscribe(listener), [setting]);
  const read = useCallback(() => setting.whose?.(), [setting]);
  return useSyncExternalStore(subscribe, read, read);
}

/**
 * What a control takes for `whose`: the faint style and the words "As route" (or `words`, such as a colour's "As
 * route: Vermillion #D55E00") while the stops show the route's value; neither otherwise.
 */
export function asRouteOf(whose: Whose | undefined, words: string = AS_ROUTE): { asRoute: boolean; help: string | undefined } {
  return whose === 'as route' ? { asRoute: true, help: words } : { asRoute: false, help: undefined };
}

/** Whether Reset to route is drawn for `whose`: only while the stops hold their own value or a mix (CORE-12.A61). */
export function resets(whose: Whose | undefined): boolean {
  return whose === 'own' || whose === 'mixed';
}

/** What a section hands `StopReset`: the control's id and label, and its setting. */
export interface StopResetProps {
  /** The id of the control it resets; the button's id is this one's with `-reset` after it. */
  readonly controlId: string;
  /** The control's visible label, as "Marker". */
  readonly labelText: string;
  readonly setting: StopOrRoute<unknown>;
}

/** Reset to route under a stop's control, drawn only while `resets` says so; nothing for a route's own setting. */
export function StopReset({ controlId, labelText, setting }: StopResetProps) {
  const whose = useWhose(setting);
  const { reset } = setting;
  if (!resets(whose) || reset === undefined) return null;
  return <ResetToRoute id={`${controlId}-reset`} labelText={labelText} setting={{ reset }} controlId={controlId} />;
}

/**
 * `setting` refusing a number outside `min` to `max` with `words` before the store is asked, so a field shows the
 * section's words and nothing changes (never a clamp); given `whole`, a number with a fraction is refused the same way
 * with those words (WALK-291, W-5: the model's own words for it ended "or null", a word for the file, not a person);
 * within them, the setting's own edit, with the model's words for anything else it refuses. Everything else `setting`
 * says (`whose`, `reset`, `mixed`, `opening`) is kept.
 */
export function withinRange<S extends Setting>(setting: S, min: number, max: number, words: string, whole?: string): S {
  return {
    ...setting,
    begin: (): Begun<number> => {
      const begun = setting.begin();
      if (!begun.ok) return begun;
      const { edit } = begun;
      return {
        ok: true,
        edit: {
          set: (value) =>
            value < min || value > max
              ? { ok: false, why: words }
              : whole !== undefined && !Number.isInteger(value)
                ? { ok: false, why: whole }
                : edit.set(value),
          commit: () => edit.commit(),
          cancel: () => edit.cancel(),
        },
      };
    },
  };
}
