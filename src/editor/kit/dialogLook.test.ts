// CORE-11, stage 3b (2.4.7, AA; CORE-11.100): the ring of a dialog's own content, a Tab stop where it scrolls, belongs
// to the kit's dialog, whatever it holds. While only Help and the report had it, "Replace your route?" and "Discard
// this saved session?" lost theirs wherever Carbon draws its fade; this pins the rule for every dialog, so that asking
// again for what one of them holds, or leaving the sheet out, fails here. Read as text: the tests run in Node, where
// Vitest hands a stylesheet in empty. Whether the ring is seen, only a browser shows.
import { describe, expect, it } from 'vitest';

const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readText(path: string): string {
  if (
    typeof fsModule !== 'object' ||
    fsModule === null ||
    !('readFileSync' in fsModule) ||
    typeof fsModule.readFileSync !== 'function' ||
    !('existsSync' in fsModule) ||
    typeof fsModule.existsSync !== 'function'
  ) {
    return '';
  }
  const url = new URL(path, import.meta.url);
  if (Reflect.apply(fsModule.existsSync, fsModule, [url]) !== true) return '';
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}

/** A style sheet without its comments. */
const sheet = (path: string) => readText(path).replace(/\/\*[\s\S]*?\*\//g, '');

const LOOK = sheet('dialogLook.css');
const FORCED_AT = '@media (forced-colors: active)';
const [USUAL = '', FORCED = ''] = LOOK.split(FORCED_AT);

/** The declarations of the rule whose whole selector is `selector`, in order, or none where there is no such rule. */
function declarationsOf(css: string, selector: string): string[] {
  for (const [, found = '', body = ''] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (found.trim() === selector) return body.split(';').map((line) => line.trim()).filter((line) => line !== '');
  }
  return [];
}

const BOX = '.cds--modal-container:has(> .cds--modal-content:focus-visible)';
const CONTENT = '.cds--modal-container > .cds--modal-content:focus-visible';

describe('the ring of a dialog’s own content (dialogLook.css)', () => {
  it('the dialog’s box wears it, inside its edge, 4 px wide (2.4.7, 2.4.13)', () => {
    expect(declarationsOf(USUAL, BOX)).toEqual([
      'outline: 4px solid var(--cds-focus, #0f62fe)',
      'outline-offset: -4px',
      'isolation: isolate',
    ]);
  });

  it('the content lies under that ring and draws none of its own, which the fade would take', () => {
    expect(declarationsOf(USUAL, CONTENT)).toEqual(['outline: none !important', 'z-index: -1']);
  });

  it('in forced colours it is 6 px of a system colour, past the 3 px line every dialog has there', () => {
    expect(declarationsOf(FORCED.slice(FORCED.indexOf('{') + 1), BOX)).toEqual([
      'outline: 6px solid Highlight',
      'outline-offset: -6px',
    ]);
  });

  it('asks nothing of what the dialog holds, and Help’s sheet has no second ring', () => {
    expect(LOOK).toContain(BOX);
    expect(LOOK).not.toContain('.help-');
    const help = sheet('../help/helpLook.css');
    expect(help).toContain('.help-section');
    expect(help).not.toContain('.cds--modal-content:focus');
  });

  it('comes with the dialog itself', () => {
    expect(readText('Dialog.tsx')).toMatch(/^import '\.\/dialogLook\.css';$/m);
  });
});
