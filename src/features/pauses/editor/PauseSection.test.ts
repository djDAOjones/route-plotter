// CORE-12, stage 5a: the Pause section drawn to markup (no page, no jsdom), handed settings as the stop panel hands
// them: nothing with no stop chosen (a pause has no route value); over stops, the field "Pause (seconds)" in seconds,
// with no "As route" and no Reset; "Mixed" as its line while the stops differ; the shell's words for a pause past its
// range, shown under the field.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MIXED } from '../../../editor/kit/choices';
import { createNumberField, type Setting } from '../../../editor/kit/controls';
import { NumberFieldView } from '../../../editor/kit/SettingField';
import { PAUSE_ID, PAUSE_LABEL, PauseSection } from './PauseSection';

function fixed(value: number | undefined, mixed = false): Setting {
  return {
    read: () => value,
    mixed: () => mixed,
    subscribe: () => () => undefined,
    begin: () => ({ ok: false, why: 'unused' }),
  };
}
const drawn = (pause: Setting | null) => renderToStaticMarkup(createElement(PauseSection, { pause }));

describe('the Pause section', () => {
  it('draws nothing with no stop chosen', () => {
    expect(drawn(null)).toBe('');
  });

  it('over stops: "Pause (seconds)" in seconds, no "As route", no Reset', () => {
    const html = drawn(fixed(1.5));
    expect([PAUSE_ID, PAUSE_LABEL]).toEqual(['stop-pause', 'Pause (seconds)']);
    expect(html).toContain('<label for="stop-pause" class="cds--label" dir="auto">Pause (seconds)</label>');
    expect(html).toMatch(/<input id="stop-pause"[^>]* value="1.5"\/>/);
    expect(html).not.toContain('As route');
    expect(html).not.toContain('rp-as-route');
    expect(html).not.toContain('Reset to route');
  });

  it('stops that differ: an empty field with "Mixed" as its line', () => {
    const html = drawn(fixed(undefined, true));
    expect(html).toMatch(/<input id="stop-pause"[^>]* value=""/);
    expect(html).toContain(`<div id="stop-pause-helper-text" class="cds--form__helper-text" dir="auto">${MIXED}</div>`);
  });

  it('a refusal is shown under the field, the input described by it', () => {
    const refusing: Setting = {
      ...fixed(1.5),
      begin: () => ({
        ok: true,
        edit: {
          set: () => ({ ok: false, why: 'A pause is 0 to 600 seconds (10 minutes).' }),
          commit: () => ({ ok: true, changed: false }),
          cancel: () => ({ ok: true, changed: false }),
        },
      }),
    };
    const field = createNumberField(refusing);
    field.type('601');
    field.commit();
    const html = renderToStaticMarkup(createElement(NumberFieldView, { id: PAUSE_ID, labelText: PAUSE_LABEL, field }));
    expect(html).toContain('A pause is 0 to 600 seconds (10 minutes).');
    expect(html).toContain('aria-describedby="stop-pause-error-msg"');
  });
});
