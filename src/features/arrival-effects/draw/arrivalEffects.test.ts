// FEAT-10 stage 1: what a ring and a glow draw, call by call, against v3's (BeaconRenderer.js:338–368, 435–461), and
// the glow's colour stops, ported from v3/tests/shortHexGlow.test.js:84–106 for the one form v4 saves a colour in.
import { describe, expect, test } from 'vitest';
import type { Frame } from '../../../adapters/render/layers';
import { Recorder } from '../../../adapters/render/recorder';
import type { ArrivalEffect } from '../model/arrivalEffects';
import { ARRIVAL_EFFECT_DRAWINGS } from './arrivalEffects';

const FRAME: Frame = {
  size: { width: 400, height: 200 },
  bounds: { x: 0, y: 0, width: 400, height: 200, scale: 1 },
  picture: null,
  scale: 2,
  view: null,
  images: new Map(),
};

function drawn(...effects: ArrivalEffect[]): string {
  const recorder = new Recorder();
  ARRIVAL_EFFECT_DRAWINGS.arrivalEffects?.(recorder, { effects, scales: new Map() }, FRAME);
  return recorder.take().join('\n');
}

const at = { x: 0.25, y: 0.5 };
const ring = { kind: 'ring', at, colour: '#ff8800', radius: 20, thickness: 3, opacity: 0.5 } as const;
const glow = { kind: 'glow', at, colour: '#ff8800', size: 8, radius: 72, opacity: 0.5 } as const;

describe('the arrival effects’ layer', () => {
  test('it is the one under the markers, and the only one', () => {
    expect(Object.keys(ARRIVAL_EFFECT_DRAWINGS)).toEqual(['arrivalEffects']);
  });

  test('a ring: a circle round its stop, its radius and thickness at the frame’s scale, at its opacity', () => {
    const calls = drawn(ring);
    expect(calls).toMatch(/arc 100 100 40 0 6\.283 clockwise/);
    expect(calls).toMatch(/stroke\b.*#ff8800/);
    expect(calls).toMatch(/lineWidth=6\b/);
    expect(calls).toMatch(/globalAlpha=0\.5\b/);
    expect(calls).not.toMatch(/fill/);
  });

  test('a glow: from half the marker out, its opacity, 0.8 of it, half that and none, so all of it fades', () => {
    const calls = drawn(glow);
    expect(calls).toMatch(/arc 100 100 144 0 6\.283 clockwise/);
    const stops = [[0, 0.5], [0.3, 0.4], [0.6, 0.2], [1, 0]]
      .map(([at, opacity]) => `${String(at)} rgba(255, 136, 0, ${String(opacity)})`).join(', ');
    expect(calls).toContain(`radial(100 100 8 100 100 144; ${stops})`);
    expect(calls).not.toMatch(/stroke/);
  });

  test('a glow’s opacities are written in thousandths, so a recording never hangs on the last bit of a sum', () => {
    const calls = drawn({ ...glow, opacity: 0.0850827729680027 });
    expect(calls.match(/0\.\d+(?=\))/g)).toEqual(['0.085', '0.068', '0.034']);
  });

  test('one effect’s opacity never reaches the next', () => {
    expect(drawn(ring, glow).split('\n').find((call) => call.includes('radial('))).not.toMatch(/globalAlpha=0\.5/);
  });

  test('a stop whose place is not a number is passed over, and the rest are drawn', () => {
    const calls = drawn({ ...ring, at: { x: Number.NaN, y: 0 } }, { ...glow, at: { x: 0, y: Infinity } }, ring);
    expect(calls).toBe(drawn(ring));
  });
});
