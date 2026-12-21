// CORE-12, stage 5a: what a stop's control shares (stopControls.tsx) and the slider's rest over stops that differ
// (SettingSlider's `mixedAt`, CORE-12.A69), drawn to markup (no page, no jsdom) over stand-in settings: "As route" and
// the faint style only for the route's value; Reset to route only for own and mixed, never for a route's own setting;
// a number outside its range refused in the section's words before the setting is asked, everything else the setting
// says kept; and a mixed slider resting at the first stop's value with "Mixed" its value text and line, a slider
// without `mixedAt` drawn as before.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MIXED } from './choices';
import { editOfOne, type Result, type Setting } from './controls';
import { restingAt, SettingSlider } from './SettingSlider';
import { AS_ROUTE, asRouteOf, resets, StopReset, withinRange, type StopOrRoute, type Whose } from './stopControls';

function fixed(value: number | undefined, mixed = false): Setting {
  return {
    read: () => value,
    mixed: () => mixed,
    subscribe: () => () => undefined,
    begin: () => ({ ok: false, why: 'unused' }),
  };
}

/** A stand-in stop setting: whose value it shows, and the values its edits set. */
function owned(whose: Whose | undefined): StopOrRoute<number> & { readonly sets: number[] } {
  const sets: number[] = [];
  return {
    ...fixed(8),
    sets,
    whose: () => whose,
    reset: (): Result => ({ ok: true, changed: true }),
    begin: () => ({
      ok: true,
      edit: {
        set: (value: number) => {
          sets.push(value);
          return { ok: true, changed: true };
        },
        commit: () => ({ ok: true, changed: true }),
        cancel: () => ({ ok: true, changed: false }),
      },
    }),
  };
}

describe('"As route" and Reset to route', () => {
  it('the faint style and "As route" only while the stops show the route’s value', () => {
    expect(asRouteOf('as route')).toEqual({ asRoute: true, help: AS_ROUTE });
    const lines = 'As route: Line’s colour';
    expect(asRouteOf('as route', lines)).toEqual({ asRoute: true, help: lines });
    for (const whose of ['own', 'mixed', undefined] as const) {
      expect(asRouteOf(whose)).toEqual({ asRoute: false, help: undefined });
    }
  });

  it('Reset only for own and mixed; none for a route’s own setting', () => {
    expect((['own', 'mixed', 'as route', undefined] as const).map(resets)).toEqual([true, true, false, false]);
    const reset = (setting: StopOrRoute<number>) =>
      renderToStaticMarkup(
        createElement(StopReset, { controlId: 'stop-marker-size', labelText: 'Marker size', setting }),
      );
    expect(reset(owned('own'))).toContain('<button id="stop-marker-size-reset"');
    expect(reset(owned('mixed'))).toContain('aria-label="Reset to route (Marker size)"');
    expect(reset(owned('as route'))).toBe('');
    expect(reset(fixed(8))).toBe('');
  });
});

describe('a number held to its range', () => {
  it('refused outside it in the words given, before the setting is asked; within it, the setting’s own edit', () => {
    const setting = owned('own');
    const held = withinRange(setting, 4, 16, 'A marker is 4 to 16 pixels.');
    expect(editOfOne(held, 17)).toEqual({ ok: false, why: 'A marker is 4 to 16 pixels.' });
    expect(editOfOne(held, 3)).toEqual({ ok: false, why: 'A marker is 4 to 16 pixels.' });
    expect(setting.sets).toEqual([]);
    expect(editOfOne(held, 16)).toEqual({ ok: true, changed: true });
    expect(setting.sets).toEqual([16]);
    expect([held.whose?.(), held.read()]).toEqual(['own', 8]);
  });
  const fraction = 'given words for it, refuses a number with a fraction in them';
  it(`${fraction}; without, leaves it to the setting (WALK-291, W-5)`, () => {
    const setting = owned('own');
    const whole = 'A marker is a whole number of pixels, such as 8.';
    const range = 'A marker is 4 to 16 pixels.';
    expect(editOfOne(withinRange(setting, 4, 16, range, whole), 8.5)).toEqual({ ok: false, why: whole });
    expect(setting.sets).toEqual([]);
    expect(editOfOne(withinRange(setting, 4, 16, range), 8.5)).toEqual({ ok: true, changed: true });
    expect(setting.sets).toEqual([8.5]);
  });
});

describe('a slider over stops that differ (CORE-12.A69)', () => {
  const slider = (setting: Setting, mixedAt?: () => number | undefined) =>
    renderToStaticMarkup(
      createElement(SettingSlider, {
        id: 'turn',
        labelText: 'Marker angle',
        setting,
        min: -180,
        max: 180,
        step: 1,
        ...(mixedAt === undefined ? {} : { mixedAt }),
      }),
    );
  const input = (html: string) => /<input [^>]*>/.exec(html)?.[0] ?? '';

  it('rests at the first stop’s value, "Mixed" its value text and its line', () => {
    const html = slider(fixed(undefined, true), () => 30);
    expect(input(html)).toContain(' value="30"');
    expect(input(html)).toContain(` aria-valuetext="${MIXED}"`);
    expect(input(html)).toContain(' aria-describedby="turn-value turn-help"');
    expect(html).toContain(`<span id="turn-value" class="setting-slider__value">${MIXED}</span>`);
    expect(html).toContain(`<p id="turn-help" class="cds--form__helper-text">${MIXED}</p>`);
    expect(restingAt(fixed(undefined, true), () => 30).read()).toBe(30);
    expect(restingAt(fixed(12), () => 30).read()).toBe(12);
    expect(restingAt(fixed(undefined, false), () => 30).read()).toBeUndefined();
  });

  it('without mixedAt, drawn as before: nothing while it holds none, no "Mixed" while it holds one', () => {
    expect(slider(fixed(undefined, true))).toBe('');
    const html = slider(fixed(12));
    expect(input(html)).toContain(' aria-valuetext="12"');
    expect(html).not.toContain(MIXED);
    expect(input(html)).toContain(' aria-describedby="turn-value"');
  });
});
