// CORE-07 stage 4: the lists' look where a stop's label is long and has no space in it, read from the stylesheet as
// written (no page): what the accessibility run's state `outline-stop-chosen` found, held here beside the sheet.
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

const css = readText(new URL('listLook.css', import.meta.url)).replace(/\/\*[\s\S]*?\*\//g, '');
/** The declarations of every rule whose selectors include `selector`. */
const declared = (selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors = '']) => selectors.split(',').some((each) => each.trim() === selector))
    .map(([, , body = '']) => body)
    .join(' ');

describe('the lists with a long label', () => {
  it('a line of help that quotes the label wraps anywhere, so the page never scrolls sideways at 320 px (1.4.10)', () => {
    expect(declared('.rp-list-help')).toContain('overflow-wrap: anywhere');
  });

  it('a name of several lines keeps its letters inside its own row, off the focused row above it (2.4.12)', () => {
    expect(declared('.rp-list-name')).toMatch(/padding-block: var\(--cds-spacing-02, 0\.25rem\)/);
  });
});
