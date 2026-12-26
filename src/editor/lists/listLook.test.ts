// CORE-07 stage 4: the lists' look where a stop's label is long and has no space in it, and (wish CORE-07.26) what tells
// a chosen row, read from the stylesheet as written (no page): what the accessibility run's state `outline-stop-chosen`
// measures as drawn, held here beside the sheet.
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

describe('a chosen row, told by its edge (wish CORE-07.26)', () => {
  const [, forced = ''] = css.split('@media (forced-colors: active)');

  it('with colours forced a row not chosen has no edge to be seen, so colour alone never tells them (1.4.1)', () => {
    expect(forced).toMatch(/\.rp-list-row \{ border-left-color: Canvas; \}/);
    expect(forced).toMatch(/\.rp-list-row\[aria-selected='true'\] \{ border-left-color: Highlight; \}/);
  });

  it('with focus the edge is wider than the ring over it, by what the padding gives up (1.4.11)', () => {
    const row = declared('.rp-list-row'), on = declared(".rp-list-row[aria-selected='true']:focus-visible");
    expect(row).toContain('border-left: 4px solid transparent');
    expect(row).toContain('padding: 0 var(--cds-spacing-04, 0.75rem)');
    expect(on).toContain('border-left-width: 8px');
    expect(on).toContain('padding-inline-start: calc(var(--cds-spacing-04, 0.75rem) - 4px)');
  });
});

describe('a refused rename, the list’s and the outline’s', () => {
  it('has nothing drawn over its field: Carbon’s in-box warning icon is not drawn (2.4.12)', () => {
    for (const where of ['.rp-lists', '.rp-outline-rename']) {
      expect(declared(`${where} .cds--text-area__invalid-icon`)).toContain('display: none');
    }
  });
});
