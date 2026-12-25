// CORE-03: image headers built by hand, for io's tests only: admission reads a header and no more, so a test image
// needs no encoder. Each builds the smallest bytes its type's header reader accepts, at the size asked for. And, for
// FEAT-08, two added features declared for the tests, with a scene that holds them.
import type { Added } from '../../core/model/added';
import { newLine, newPoint, newScene, type Scene } from '../../core/model/scene';
import { boolean, group, number, text } from '../../core/schema/field';
import { sizeOf } from './images';
import type { Decode } from './images';

/** The glossary's retired words (the plan's §10), as STACK-04's M6 holds the interface to them (scripts/measures.mjs:151). */
export const RETIRED_WORDS = /\b(nodes?|edges?|paths?|guides?|emitters?|flow layers?|waypoints?)\b/i;

/** The decoder io's tests pass to Save and Open: a sound image decodes to the size its header declares. */
export const decodeHeader: Decode = (bytes, type) => Promise.resolve(sizeOf(bytes, type));

const ascii = (text: string) => [...text].map((character) => character.charCodeAt(0));
const be32 = (value: number) => [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
const be16 = (value: number) => [(value >>> 8) & 255, value & 255];
const le16 = (value: number) => [value & 255, (value >>> 8) & 255];
const le24 = (value: number) => [value & 255, (value >>> 8) & 255, (value >>> 16) & 255];
const le32 = (value: number) => [...le16(value & 0xffff), ...le16(value >>> 16)];

/** A PNG's signature and IHDR header alone, at the size asked for: all admission reads, so no encoder is needed. */
export const png = (width: number, height: number) =>
  Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, ...ascii('IHDR'), ...be32(width), ...be32(height), 8, 6, 0, 0, 0, 0, 0, 0, 0]);

/** A JPEG header alone, its progressive frame header (after one table segment) naming the size asked for. */
export const jpeg = (width: number, height: number) =>
  Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, ...ascii('JFIF'), 0, 1, 1, 0, 0, 1, 0, 1, 0, 0,
    0xff, 0xc4, 0, 3, 0, 0xff, 0xc2, 0, 11, 8, ...be16(height), ...be16(width), 1, 1, 0x11, 0, 0xff, 0xd9]);

const riff = (chunk: number[]) => [...ascii('RIFF'), ...le32(chunk.length + 4), ...ascii('WEBP'), ...chunk];
/** A lossy WebP (VP8) header alone, at the size asked for: the first of the three ways a WebP states its size. */
export const webpLossy = (width: number, height: number) =>
  Uint8Array.from(riff([...ascii('VP8 '), ...le32(10), 0, 0, 0, 0x9d, 0x01, 0x2a, ...le16(width), ...le16(height)]));
/** A lossless WebP (VP8L) header alone, at the size asked for. */
export const webpLossless = (width: number, height: number) =>
  Uint8Array.from(riff([...ascii('VP8L'), ...le32(5), 0x2f, ...le32((width - 1) | ((height - 1) << 14))]));
/** An extended WebP (VP8X) header alone, at the size asked for. */
export const webpExtended = (width: number, height: number) =>
  Uint8Array.from(riff([...ascii('VP8X'), ...le32(10), 0, 0, 0, 0, ...le24(width - 1), ...le24(height - 1)]));

/**
 * Two added features declared for tests alone, in no catalogue: a crowd on a route, with settings on its points and
 * lines and a limit over every route together, and a camera on the scene, with settings on the points it passes.
 */
export const KNOWN: Added = {
  route: {
    crowd: {
      settings: group({
        of: {
          dots: number({ default: 30, min: 1, max: 900, integer: true, unit: 'count', description: 'dots' }),
          name: text({ default: '', maxLength: 40, description: 'name' }),
        },
        description: 'crowd',
      }),
      pointSettings: group({
        of: { share: number({ default: 100, min: 0, max: 100, unit: 'percent', description: 'share' }) },
        description: 'crowd at a point',
      }),
      lineSettings: group({ of: { open: boolean({ default: true, description: 'open' }) }, description: 'crowd on a line' }),
      acrossRoutes: {
        breaches: (each) => {
          const dots = each.reduce((sum, held) => sum + Number(held.dots), 0);
          return dots > 1000 ? [{ at: '', rule: 'total', expected: 'at most 1000 dots in all', received: `${dots}` }] : [];
        },
      },
    },
  },
  scene: {
    camera: {
      settings: group({ of: { ease: boolean({ default: true, description: 'ease' }) }, description: 'camera' }),
      pointSettings: group({
        of: { zoom: number({ default: 1, min: 1, max: 16, unit: 'times', description: 'zoom' }) },
        description: 'camera at a point',
      }),
    },
  },
};

/** A scene of one route of two stops that holds both features, on every holder that may keep them. */
export function sceneHolding(): Scene {
  let next = 0;
  const nextId = () => `h${(next += 1)}`;
  const scene = newScene(nextId);
  const [route] = scene.routes;
  if (route === undefined) throw new Error('newScene gave no route');
  const a = newPoint(nextId, { x: 0.25, y: 0.5, kind: 'stop' });
  const b = newPoint(nextId, { x: 0.75, y: 0.5, kind: 'stop' });
  a.features = { crowd: { share: 40 }, camera: { zoom: 3 } };
  const line = { ...newLine(nextId, a.id, b.id), features: { crowd: { open: false } } };
  const holding = { ...route, points: [a, b], lines: [line], leadStart: a.id, features: { crowd: { dots: 600, name: 'fans' } } };
  return { ...scene, routes: [holding], features: { camera: { ease: false } } };
}
