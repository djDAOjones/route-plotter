// FEAT-10 stage 2: a pop's, a grow's and a pulse's marker size over their own time, ported from v3's beacons
// (v3/src/services/BeaconRenderer.js:539–587, :668–716, :840–915) with their rows of v3/tests/sceneEnd.test.js:221–254.
// Two things are not v3's: all three start as the lead arrives and from the marker's whole size (the item's third
// criterion), so a grow ends 4 s after the arrival, not 2; and a pulse leaves where it really crosses that size.
import { describe, expect, test } from 'vitest';
import { SETTINGS } from './settings';
import { growOf, popOf, pulseOf, type Swell } from './swells';

const stays = (pauseMs: number) => ({ pauseMs, hides: false });
const hides = (pauseMs: number) => ({ pauseMs, hides: true });
const PULSE = { amplitude: 1, cycleMs: 4000 };
/** Where a pulse of amplitude 1 rises through the marker's own size, as a share of its cycle. */
const CROSSES = 0.5 + 0.5 * Math.sqrt(1 / 6);

describe('a pop: to twice the size and back, half a second each way', () => {
  test('it eases in and out both ways', () => {
    const { scaleAt, endMs, restsAt } = popOf(stays(1500));
    expect([0, 125, 250, 375, 500, 625, 750, 1000].map(scaleAt)).toEqual([1, 1.125, 1.5, 1.875, 2, 1.875, 1.5, 1]);
    expect([endMs, restsAt]).toEqual([1000, 1]); // v3's row: always shown, 1 s.
  });

  test('where the marker hides and the lead leaves before it is done, it goes on to nothing (v3’s row)', () => {
    const { scaleAt, endMs, restsAt } = popOf(hides(0));
    expect([500, 1000, 1250, 1500].map(scaleAt)).toEqual([2, 1, 0.5, 0]);
    expect([endMs, restsAt]).toEqual([1500, 0]);
  });

  test('where the pause is long enough it ends whole, and the marker hides by itself when the lead leaves', () => {
    expect(popOf(hides(1000))).toMatchObject({ endMs: 1000, restsAt: 1 });
    expect(popOf(hides(999))).toMatchObject({ endMs: 1500, restsAt: 0 });
  });
});

describe('a grow: two seconds up to twice the size, one held there, one down', () => {
  test('from the arrival, easing both ways', () => {
    const { scaleAt, endMs, restsAt } = growOf(stays(1500));
    expect([0, 500, 1000, 1500, 2000, 2999, 3000, 3500, 4000].map(scaleAt))
      .toEqual([1, 1.125, 1.5, 1.875, 2, 2, 2, 1.5, 1]);
    expect([endMs, restsAt]).toEqual([4000, 1]);
  });

  test('where the marker hides and the lead leaves before it is done, it goes to nothing in the same time', () => {
    const { scaleAt, endMs, restsAt } = growOf(hides(1500));
    expect([2000, 3000, 3500, 4000].map(scaleAt)).toEqual([2, 2, 1, 0]);
    expect([endMs, restsAt]).toEqual([4000, 0]);
    expect(growOf(hides(4000))).toMatchObject({ endMs: 4000, restsAt: 1 });
  });
});

describe('a pulse: up in a quarter of its cycle, then between largest and smallest while the lead stays', () => {
  test('an amplitude of 1 goes to twice the size and half of it; 3, to four times and a quarter', () => {
    const { scaleAt } = pulseOf(PULSE, stays(60_000));
    expect([0, 500, 1000, 2000, 3000, 4000, 5000].map(scaleAt)).toEqual([1, 1.5, 2, 1.25, 0.5, 1.25, 2]);
    const widest = pulseOf({ amplitude: 3, cycleMs: 1000 }, stays(60_000)).scaleAt;
    expect([250, 750, 1250].map(widest)).toEqual([4, 0.25, 4]);
  });

  test('its cycle repeats for as long as the pause (DEF-42.2)', () => {
    const { scaleAt } = pulseOf(PULSE, stays(60_000));
    for (const ms of [1000, 1700, 3000, 4400]) {
      for (const cycle of [1, 5, 13]) expect(scaleAt(ms + cycle * 4000)).toBeCloseTo(scaleAt(ms), 12);
    }
  });

  test.each([[0, 0], [1500, 0], [3816, 0], [3817, 1], [4500, 1], [7000, 1], [7817, 2]])(
    'after a pause of %i ms it ends as it next rises through the marker’s own size, %i cycles on',
    (pauseMs, cycles) => {
      const { scaleAt, endMs, restsAt } = pulseOf(PULSE, stays(pauseMs));
      expect(endMs).toBeCloseTo(1000 + (cycles + CROSSES) * 4000, 6);
      expect(endMs).toBeGreaterThanOrEqual(pauseMs);
      expect(restsAt).toBe(1);
      expect(scaleAt(endMs - 1)).toBeLessThan(1);
      expect(scaleAt(endMs - 1e-6)).toBeCloseTo(1, 6);
    },
  );

  test('where the marker hides it then fades to nothing over a quarter of a cycle', () => {
    const { scaleAt, endMs, restsAt } = pulseOf(PULSE, hides(1500));
    const crossesMs = 1000 + CROSSES * 4000;
    expect(endMs).toBeCloseTo(crossesMs + 1000, 6);
    expect(restsAt).toBe(0);
    expect(scaleAt(crossesMs)).toBeCloseTo(1, 6);
    expect(scaleAt(crossesMs + 500)).toBeCloseTo(0.5, 6);
    expect(scaleAt(endMs)).toBeCloseTo(0, 6);
  });
});

/** Every kind of swell at the ends of its settings, over pauses that end inside it, at its end and past it. */
function everySwell(): (readonly [string, Swell])[] {
  const { pulseAmplitude: wide, pulseCycleMs: long } = SETTINGS;
  const stops = [0, 300, 1000, 1500, 3500, 4000, 9000].flatMap((ms) => [stays(ms), hides(ms)]);
  return stops.flatMap((stop) => [
    [`pop ${JSON.stringify(stop)}`, popOf(stop)] as const,
    [`grow ${JSON.stringify(stop)}`, growOf(stop)] as const,
    ...[0.1, 1, wide.max].flatMap((amplitude) => [long.min, 4000, long.max].map((cycleMs) =>
      [`pulse ${JSON.stringify({ amplitude, cycleMs, ...stop })}`, pulseOf({ amplitude, cycleMs }, stop)] as const)),
  ]);
}

test('none ever jumps: it starts at the marker’s own size, ends at its rest, and moves by little in between', () => {
  for (const [name, { scaleAt, endMs, restsAt }] of everySwell()) {
    expect(scaleAt(0), name).toBe(1);
    expect(scaleAt(endMs - 1e-6), name).toBeCloseTo(restsAt, 5);
    let largest = 0;
    for (let ms = 1; ms < endMs; ms += 1) largest = Math.max(largest, Math.abs(scaleAt(ms) - scaleAt(ms - 1)));
    // The fastest: a pulse's first rise, from 1 to 4 in 250 ms, at its steepest twice its mean speed.
    expect(largest, name).toBeLessThanOrEqual((2 * 3) / 250 + 1e-9);
  }
});

test('none swells more than three times in any second, at any setting (WCAG 2.3.2)', () => {
  const most = (tops: readonly number[]) =>
    Math.max(0, ...tops.map((from) => tops.filter((ms) => ms >= from && ms <= from + 1000).length));
  const topsOf = ({ scaleAt, endMs }: Swell) => {
    const tops: number[] = [];
    let rising = false;
    for (let ms = 5; ms < endMs; ms += 5) {
      const step = scaleAt(ms) - scaleAt(ms - 5);
      if (step < 0 && rising) tops.push(ms);
      if (step !== 0) rising = step > 0;
    }
    return tops;
  };
  for (const [name, swell] of everySwell()) expect(most(topsOf(swell)), name).toBeLessThanOrEqual(3);
  // Not vacuous: it counts the swells, and a cycle below the least one allowed would break the bound.
  expect(most(topsOf(pulseOf({ amplitude: 1, cycleMs: SETTINGS.pulseCycleMs.min }, stays(9000))))).toBe(2);
  expect(most(topsOf(pulseOf({ amplitude: 1, cycleMs: 250 }, stays(9000))))).toBeGreaterThan(3);
});
