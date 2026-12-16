// CORE-12, stage 5b (REVIEW-293, its first should-fix): the kit slider's 2 px line is the track's own box, the thumb
// centred on it by a negative margin, in every slider of the app (settingSliderLook.css). A 2 px band drawn across a
// 44 px track was painted off whole pixels where a row fell a fraction of a pixel off, and its unfilled part fell under
// 1.4.11's 3:1; this pins the shape, so a return to the band fails here and not only on a slider that happens to sit
// off a pixel. Read as text: the tests run in Node, where Vitest hands a stylesheet in empty.
import { describe, expect, it } from 'vitest';

const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readText(url: URL): string {
  if (
    typeof fsModule !== 'object' ||
    fsModule === null ||
    !('readFileSync' in fsModule) ||
    typeof fsModule.readFileSync !== 'function'
  ) {
    return '';
  }
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}

const LOOK = readText(new URL('settingSliderLook.css', import.meta.url)).replace(/\/\*[\s\S]*?\*\//g, '');

/** Every rule body for `selector`, in the file's order (the forced-colours block's included). */
function bodiesOf(selector: string): string[] {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [...LOOK.matchAll(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'g'))].map((found) => found[1] ?? '');
}

/** A length in rem from a declaration `property: <n>rem` in `body`, or undefined. */
function remOf(body: string, property: string): number | undefined {
  const found = new RegExp(`(?:^|[;\\s])${property}:\\s*(-?[\\d.]+)rem`).exec(body);
  return found?.[1] === undefined ? undefined : Number(found[1]);
}

const TRACK = 0.125; // Carbon's 2 px line
const TARGET = 2.75; // 2.5.5 at AAA: 44 px

describe('the kit slider’s line (settingSliderLook.css)', () => {
  it('the WebKit track is the 2 px line itself, with no band sized inside it', () => {
    const [track, ...forced] = bodiesOf('.setting-slider__input::-webkit-slider-runnable-track');
    expect(track).toBeDefined();
    expect(remOf(track ?? '', 'block-size')).toBe(TRACK);
    for (const body of [track ?? '', ...forced]) {
      expect(body).not.toMatch(/no-repeat|\/\s*100%\s+0\.125rem/);
    }
  });

  it('the WebKit thumb is the 44 px target, centred on the line by a negative margin', () => {
    const [thumb] = bodiesOf('.setting-slider__input::-webkit-slider-thumb');
    expect(remOf(thumb ?? '', 'block-size')).toBe(TARGET);
    expect(remOf(thumb ?? '', 'margin-block-start')).toBe((TRACK - TARGET) / 2);
  });

  it('the Firefox track and its filled part are the same 2 px line', () => {
    const [track] = bodiesOf('.setting-slider__input::-moz-range-track');
    const [progress] = bodiesOf('.setting-slider__input::-moz-range-progress');
    expect(remOf(track ?? '', 'block-size')).toBe(TRACK);
    expect(remOf(progress ?? '', 'block-size')).toBe(TRACK);
  });
});
