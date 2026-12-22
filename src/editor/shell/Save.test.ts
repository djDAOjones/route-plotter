// CORE-07 stage 2: Save's control and notice (Save.tsx's claim), drawn in Node from a saver whose state the test sets.
// What a press, a download and focus do on the page is tests/a11y/project.mjs's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SAVE_NOTICE, WORDS as IO_WORDS } from '../../adapters/io/words';
import { SaveButton, SaveNotice } from './Save';
import { SAVE_WORDS, type Saver } from './saveLogic';

/** A saver held in the state given: nothing here presses it. */
const holding = (state: ReturnType<Saver['read']>) => ({
  read: () => state,
  subscribe: () => () => undefined,
  save: () => Promise.resolve({ kind: 'busy' as const }),
  dismiss: () => undefined,
});

const notice = (state: ReturnType<Saver['read']>) =>
  renderToStaticMarkup(createElement(SaveNotice, { saver: holding(state) }));

describe('CORE-07 stage 2: Save on the page', () => {
  it('point 1 and 2: one button, "Save project", described by the preview’s notice shown beside it', () => {
    const html = renderToStaticMarkup(createElement(SaveButton, { saver: holding({ saving: false, refusal: null }) }));
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('id="save-project"');
    expect(html).toContain(`>${SAVE_WORDS.button}</button>`);
    expect(html).toContain('aria-describedby="save-notice"');
    expect(html).toContain(`<p id="save-notice" class="save-notice">${SAVE_NOTICE}</p>`);
    expect(html).not.toContain('disabled');
  });

  it('point 3: nothing at all at rest', () => {
    expect(notice({ saving: false, refusal: null })).toBe('');
  });

  it('point 3: while saving, v3’s busy line in a polite region', () => {
    const html = notice({ saving: true, refusal: null });
    expect(html).toContain(SAVE_WORDS.saving);
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain('role="alert"');
  });

  it('point 3: a refusal held is an alert with its title, io’s words as they stand, and Close', () => {
    const message = IO_WORDS.savedTooLarge('too much');
    const html = notice({ saving: false, refusal: { reason: 'too-large', message } });
    expect(html).toContain('role="alert"');
    expect(html).toContain(SAVE_WORDS.refused);
    expect(html).toContain(message);
    expect(html).toContain('aria-label="Close"');
    expect(html).toContain('open-notice');
    expect(html).not.toContain(SAVE_WORDS.saving);
  });
});
