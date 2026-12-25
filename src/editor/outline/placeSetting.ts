// CORE-07 stage 5: one point's place as the outline's two number fields show and edit it: a percentage of the picture
// from its left or its top edge, as v3's outline had it. The value held is the saved fraction, exact; the field shows
// it to two places (W-02) and only a number the user enters replaces it. A number outside the model's range is refused
// here, in percentages, before the store is asked, so the field never speaks of the model's fractions.
import { LIMITS } from '../../core/config/limits';
import type { Begun, Result, Setting } from '../kit/controls';
import { WORDS } from '../shell/settings';
import { movePoint } from '../store/command';
import type { Store } from '../store/store';

const inWords = (n: number) => n.toLocaleString('en-GB').replace('-', '−');

/** What a field says of a place outside the range a point may stand in, off the picture included. */
export const PLACE_RANGE =
  `Enter a number from ${inWords(LIMITS.coordinateMin * 100)} to ${inWords(LIMITS.coordinateMax * 100)}. ` +
  '0 to 100 is on the picture.';

/** A place as its field writes it: to two decimal places, no more than it needs. */
export const placeWords = (percent: number): string => String(Math.round(percent * 100) / 100 + 0);

/** The words for why the store took no edit: another change open, that change ended elsewhere, or the point gone. */
function wordsFor(why: string): string {
  if (why === 'gesture-open') return WORDS.gestureOpen;
  return why === 'gesture-closed' ? WORDS.gestureClosed : WORDS.missing;
}

/** Point `pointId`'s place across (`x`) or down (`y`) the picture, in percent; an edit is one "Move point" step. */
export function placeSetting(store: Store, routeId: string, pointId: string, axis: 'x' | 'y'): Setting {
  const point = () =>
    store
      .getState()
      .project.scene.routes.find((each) => each.id === routeId)
      ?.points.find((each) => each.id === pointId);
  const resultOf = (outcome: ReturnType<Store['dispatch']>): Result =>
    outcome.ok ? outcome : { ok: false, why: wordsFor(outcome.refusal.why) };
  return {
    read: () => {
      const now = point();
      return now === undefined ? undefined : now[axis] * 100;
    },
    subscribe: (listener) => store.subscribe(listener),
    begin: (): Begun => {
      if (point() === undefined) return { ok: false, why: WORDS.missing };
      const begun = store.begin('Move point');
      if (!begun.ok) return { ok: false, why: wordsFor(begun.refusal.why) };
      const { gesture } = begun;
      return {
        ok: true,
        edit: {
          set: (percent) => {
            const now = point();
            if (now === undefined) return { ok: false, why: WORDS.missing };
            // `+ 0` writes a minus zero as 0.
            const to = percent / 100 + 0;
            if (to < LIMITS.coordinateMin || to > LIMITS.coordinateMax) return { ok: false, why: PLACE_RANGE };
            return resultOf(gesture.apply(movePoint(routeId, pointId, { x: now.x, y: now.y, [axis]: to })));
          },
          commit: () => resultOf(gesture.commit()),
          cancel: () => resultOf(gesture.cancel()),
        },
      };
    },
  };
}
