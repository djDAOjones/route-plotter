// CORE-13.8 (D308): the line's stop section drawn to markup (no page, no jsdom), handed stand-in settings as the stop
// panel hands them: nothing unless exactly one stop is chosen; else one switch for each way out of the stop, named
// for where it goes, on while it shows and "Mixed" while its lines differ.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MIXED } from '../../../editor/kit/choices';
import type { LineWay, Setting } from '../../../editor/kit/controls';
import { LINE_SHOWN_HELP, LineStopSection } from './LineStopSection';

function fixed(value: boolean | undefined, mixed = false): Setting<boolean> {
  return {
    read: () => value,
    mixed: () => mixed,
    subscribe: () => () => undefined,
    begin: () => ({ ok: false, why: 'unused' }),
  };
}
const watched = (ways: readonly LineWay[]) => ({ read: () => ways, subscribe: () => () => undefined });
const drawn = (ways: readonly LineWay[] | null) =>
  renderToStaticMarkup(
    createElement(LineStopSection, { lines: ways === null ? null : watched(ways), orElse: 'stop-pause' }),
  );

describe('the line’s stop section', () => {
  it('draws nothing unless exactly one stop is chosen, nor for a stop with no way out', () => {
    expect(drawn(null)).toBe('');
    expect(drawn([])).toBe('');
  });

  it('one switch for each way out, named for where it goes, its help under it', () => {
    const html = drawn([
      { key: 'a', id: 'stop-line-1', name: 'Line to Stop 2', setting: fixed(true) },
      { key: 'b', id: 'stop-line-2', name: 'Line to Bend 4', setting: fixed(false) },
    ]);
    expect(html).toMatch(/<button[^>]*id="stop-line-1"[^>]*role="switch"[^>]*aria-checked="true"/);
    expect(html).toMatch(/<button[^>]*id="stop-line-2"[^>]*role="switch"[^>]*aria-checked="false"/);
    expect(html).toContain('<label id="stop-line-1_label" for="stop-line-1"');
    expect(html).toContain('Line to Stop 2');
    expect(html).toContain('Line to Bend 4');
    expect(html.split(LINE_SHOWN_HELP)).toHaveLength(3);
    // Each in the kit's hand-back (HandsBack.tsx), so an Undo that takes a focused switch away hands focus on.
    expect(html.split('<div class="stop-panel__control">')).toHaveLength(3);
  });

  it('a way whose lines differ says "Mixed"', () => {
    const html = drawn([{ key: 'a', id: 'stop-line-1', name: 'Line to Stop 2', setting: fixed(undefined, true) }]);
    expect(html).toContain(`<span id="stop-line-1-state" class="cds--visually-hidden">${MIXED}</span>`);
  });
});
