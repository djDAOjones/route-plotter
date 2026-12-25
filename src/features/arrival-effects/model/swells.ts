// FEAT-10 stage 2: how a pop, a grow and a pulse change a marker's size over their own time, in milliseconds since the
// lead arrived: pure functions of that time, ported from v3's beacons (v3/src/services/BeaconRenderer.js:539–587,
// :668–716, :840–915). Sizes are factors of the marker's own size.
//
// Each starts from the whole size, for a v4 marker is whole from the lead's arrival however it came to show
// (src/features/markers/model/timing.ts), so v3's starts from nothing, and its grow's two seconds before the arrival,
// have no place here. Where the marker hides after the lead, an effect that is still going when the lead leaves ends at
// nothing, as v3's did; one that is done by then ends whole, and the marker hides by itself.

/** What the lead's stay at a stop says to a marker's size: its pause, and whether the marker hides once it has left. */
export interface Stay {
  readonly pauseMs: number;
  readonly hides: boolean;
}

/** One effect on a marker's size: how large at a time from its start to its end, and what it is left at after. */
export interface Swell {
  readonly scaleAt: (ms: number) => number;
  readonly endMs: number;
  readonly restsAt: 0 | 1;
}

/** v3's pop and grow both go to twice the size. */
const PEAK = 2;

/** v3's pop: half a second up, half a second back, and half a second more to nothing. */
const POP_STEP_MS = 500;

/** v3's grow: two seconds up, one held, one down. */
const GROW_UP_MS = 2000;
const GROW_HOLD_MS = 1000;
const GROW_DOWN_MS = 1000;

/** v3's ease in and out, between two sizes. */
function eased(from: number, to: number, share: number): number {
  const along = share < 0.5 ? 2 * share ** 2 : 1 - (2 - 2 * share) ** 2 / 2;
  return from + (to - from) * along;
}

/** Whether an effect of a length is left at nothing: its marker hides, and the lead leaves before it is done. */
const restOf = ({ pauseMs, hides }: Stay, lastsMs: number): 0 | 1 => (hides && pauseMs < lastsMs ? 0 : 1);

/** A pop: to twice the size and back; then on to nothing, where it is left so. */
export function popOf(stay: Stay): Swell {
  const wholeMs = 2 * POP_STEP_MS;
  const restsAt = restOf(stay, wholeMs);
  return {
    scaleAt: (ms) => {
      if (ms <= POP_STEP_MS) return eased(1, PEAK, ms / POP_STEP_MS);
      if (ms <= wholeMs) return eased(PEAK, 1, (ms - POP_STEP_MS) / POP_STEP_MS);
      return eased(1, 0, (ms - wholeMs) / POP_STEP_MS);
    },
    endMs: restsAt === 0 ? wholeMs + POP_STEP_MS : wholeMs,
    restsAt,
  };
}

/** A grow: slowly to twice the size, held there, then down to what it is left at. */
export function growOf(stay: Stay): Swell {
  const downMs = GROW_UP_MS + GROW_HOLD_MS;
  const endMs = downMs + GROW_DOWN_MS;
  const restsAt = restOf(stay, endMs);
  return {
    scaleAt: (ms) => {
      if (ms <= GROW_UP_MS) return eased(1, PEAK, ms / GROW_UP_MS);
      return ms <= downMs ? PEAK : eased(PEAK, restsAt, (ms - downMs) / GROW_DOWN_MS);
    },
    endMs,
    restsAt,
  };
}

/**
 * A pulse: up in a quarter of its cycle to `1 + amplitude` times the size, then between that and its inverse until the
 * pause is over, and on to where it next rises through the marker's own size. v3 left at three quarters of a cycle,
 * where a default pulse is at 125%, and jumped; the true crossing is where the rise, which eases in as a square, has
 * covered `1 ÷ (amplitude + 2)` of its way. Where the marker hides it then fades over another quarter.
 */
export function pulseOf(
  { amplitude, cycleMs }: { readonly amplitude: number; readonly cycleMs: number },
  stay: Stay,
): Swell {
  const [largest, smallest, quarterMs] = [1 + amplitude, 1 / (1 + amplitude), cycleMs / 4];
  const crosses = 0.5 + 0.5 * Math.sqrt(1 / (2 * (amplitude + 2)));
  const firstMs = quarterMs + crosses * cycleMs;
  const leavesMs = firstMs + Math.max(0, Math.ceil((stay.pauseMs - firstMs) / cycleMs)) * cycleMs;
  const restsAt = stay.hides ? 0 : 1;
  return {
    scaleAt: (ms) => {
      if (ms <= quarterMs) return eased(1, largest, ms / quarterMs);
      if (ms >= leavesMs) return eased(1, restsAt, (ms - leavesMs) / quarterMs);
      const share = ((ms - quarterMs) % cycleMs) / cycleMs;
      return share < 0.5 ? eased(largest, smallest, share * 2) : eased(smallest, largest, share * 2 - 1);
    },
    endMs: stay.hides ? leavesMs + quarterMs : leavesMs,
    restsAt,
  };
}
