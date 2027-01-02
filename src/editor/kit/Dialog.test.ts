// CORE-05, stage 5: what the kit's dialog and switch draw, through react-dom/server (no page: focus and events are the
// accessibility run's). The dialog: named by its heading, modal, a close button, no hidden focus sentinel, no disabled
// fieldset (UI-06.6). The switch: a switch named by its label, its state, its help tied to it.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Dialog, holdFocus, isInside, keepOpen, notePress, takeEscape } from './Dialog';
import { Switch } from './Switch';

const opener = { current: null };
const nothing = (): void => undefined;
const dialog = (open: boolean) =>
  renderToStaticMarkup(createElement(Dialog, { opener, heading: 'Help', open, onClose: nothing, children: createElement('p', null, 'Inside') }));

describe('the kit’s dialog', () => {
  it('draws a modal dialog named by its heading, with its content and a close button', () => {
    const html = dialog(true);
    expect(html).toMatch(/role="dialog"[^>]*aria-label="Help"[^>]*aria-modal="true"/);
    expect(html).toMatch(/<h2[^>]*>Help<\/h2>/);
    expect(html).toContain('<p>Inside</p>');
    // Focus lands on the content's start, not on Close (Dialog.tsx's header): the reader hears the content from the top.
    expect(html).toMatch(/<div tabindex="-1" data-modal-primary-focus="true"><p>Inside<\/p>/);
    expect(html).toMatch(/<button[^>]*aria-label="Close"/);
    expect(html).toMatch(/class="[^"]*cds--modal is-visible/);
    expect(html).toMatch(/class="[^"]*cds--modal is-visible[^"]*"[^>]*style="transition:none"|style="transition:none"[^>]*class="[^"]*cds--modal is-visible/);
  });

  // Changed with Help on the page: closed, Carbon's modal stayed drawn and hidden, which the accessibility run's
  // state-cue check cannot find again; now nothing is drawn.
  it('closed, draws nothing', () => {
    expect(dialog(false)).toBe('');
  });

  it('draws no hidden focus sentinel and no disabled fieldset (UI-06.6)', () => {
    for (const open of [true, false]) {
      const html = dialog(open);
      expect(html).not.toContain('Focus sentinel');
      expect(html).not.toMatch(/<fieldset[^>]*disabled/);
    }
  });
});

// D206: one Escape closes the dialog wherever focus is; Carbon's Modal closes it everywhere but on Close, whose open
// tooltip stops the key, so the dialog takes Escape there first. Proved here on stand-in events; on the page by the
// accessibility run (reading-and-focus-order, content-on-hover-or-focus).
describe('the kit’s dialog takes Escape on Close (D206)', () => {
  const press = (key: string, inClose: boolean | null, defaultPrevented = false) => {
    const seen = { prevented: false, stopped: false, closed: 0 };
    const target = inClose === null ? null : { closest: (selector: string) => (selector === '.cds--modal-close' && inClose ? {} : null) };
    takeEscape(
      {
        key,
        target,
        defaultPrevented,
        preventDefault: () => { seen.prevented = true; },
        stopPropagation: () => { seen.stopped = true; },
      },
      () => { seen.closed++; },
    );
    return seen;
  };

  it('Escape on Close: closes once, the key cancelled and stopped before the tooltip hears it', () => {
    expect(press('Escape', true)).toEqual({ prevented: true, stopped: true, closed: 1 });
  });

  it('Escape anywhere else in the dialog is left to its control and to Carbon (a drag, typed text keep theirs)', () => {
    expect(press('Escape', false)).toEqual({ prevented: false, stopped: false, closed: 0 });
    expect(press('Escape', null)).toEqual({ prevented: false, stopped: false, closed: 0 });
  });

  it('another key on Close, or an Escape already taken, does nothing', () => {
    for (const key of ['Enter', ' ', 'Tab', 'Esc']) expect(press(key, true)).toEqual({ prevented: false, stopped: false, closed: 0 });
    expect(press('Escape', true, true)).toEqual({ prevented: false, stopped: false, closed: 0 });
  });
});

// CORE-11 stage 3: text dragged out of a dialog closed it. Proved here on stand-in events only; the drag itself, with a
// real mouse on the page, is for the accessibility run, in the report's own journey. Stage 3b: a press on the backdrop
// that did not close it put focus on the page behind. That the open dialog calls `holdFocus`, and where focus and a
// selection then are, needs a page and a real mouse too.
describe('the kit’s dialog and a press outside it', () => {
  const inside = { closest: (selector: string) => (selector === '.cds--modal-container' ? {} : null) };
  const backdrop = { closest: () => null };
  const cancelled = (beganInside: boolean, target: typeof inside | typeof backdrop | null) => {
    let prevented = false;
    keepOpen(beganInside, { target, preventDefault: () => { prevented = true; } });
    return prevented;
  };

  it('tells its own box from the backdrop', () => {
    expect([inside, backdrop, null].map(isInside)).toEqual([true, false, false]);
  });

  it('takes no close from a press that began inside and ended on the backdrop', () => {
    expect(cancelled(true, backdrop)).toBe(true);
  });

  it('leaves a press that began outside to Carbon, which closes the dialog', () => {
    expect(cancelled(false, backdrop)).toBe(false);
  });

  it('notes where the primary button was pressed, and lets no other button’s press change it', () => {
    const noted = [inside, backdrop, null].map((target) => notePress(false, { button: 0, target }));
    expect(noted).toEqual([true, false, false]);
    expect(notePress(true, { button: 0, target: backdrop })).toBe(false);
    for (const button of [1, 2, 3, 4]) {
      expect(notePress(true, { button, target: backdrop }), `button ${String(button)}, mid-drag`).toBe(true);
      expect(notePress(false, { button, target: inside }), `button ${String(button)}`).toBe(false);
    }
  });

  it('never cancels a click that ends inside: a link still opens, a switch still turns', () => {
    for (const began of [true, false]) expect(cancelled(began, inside)).toBe(false);
  });

  const held = (button: number, target: typeof inside | typeof backdrop | null) => {
    let prevented = false;
    const press = { button, target, preventDefault: () => { prevented = true; } };
    holdFocus(press);
    return prevented;
  };

  it('refuses a press on the backdrop its default, whichever button, so focus and a selection stay', () => {
    for (const button of [0, 1, 2, 3, 4]) expect(held(button, backdrop), `button ${String(button)}`).toBe(true);
  });

  it('leaves a press inside its default, whichever button: a field takes focus, text is selected', () => {
    for (const button of [0, 1, 2, 3, 4]) expect(held(button, inside), `button ${String(button)}`).toBe(false);
  });
});

describe('the kit’s switch', () => {
  const draw = (on: boolean) =>
    renderToStaticMarkup(createElement(Switch, { id: 's', labelText: 'A setting', help: 'What it does.', on, onChange: nothing }));

  it('is a switch named by its visible label, its help tied to it, its state as given', () => {
    for (const on of [true, false]) {
      const html = draw(on);
      expect(html).toMatch(new RegExp(`<button[^>]*role="switch"[^>]*aria-checked="${String(on)}"`));
      expect(html).toMatch(/aria-labelledby="s_label"/);
      expect(html).toMatch(/id="s_label"[^>]*>.*A setting/);
      expect(html).toMatch(/aria-describedby="s-help"/);
      expect(html).toMatch(/<p id="s-help"[^>]*>What it does\.<\/p>/);
      expect(html).toMatch(/<p id="s-help"[^>]*style="max-inline-size:60ch"/);
    }
  });

  it('lays its button over the whole switch, at least the house’s 44 px', () => {
    const html = draw(true);
    expect(html).toMatch(/min-block-size:44px/);
    expect(html).toMatch(/<button[^>]*style="[^"]*clip:auto[^"]*inline-size:100%;block-size:100%;opacity:0/);
  });
});
