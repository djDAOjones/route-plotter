// CORE-09 stage 3: the recovery offer as it draws (Offer.tsx), from a state handed in. Node holds the markup; focus,
// Escape, a press and how it looks are the page's to prove once the offer is mounted. Its logic is offerLogic.test.ts.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RECOVERY_WORDS } from '../../adapters/storage/recovery';
import { RecoveryOffer, type RecoveryOfferProps } from './Offer';
import { OFFER_WORDS } from './offerLogic';

type State = ReturnType<RecoveryOfferProps['offer']['read']>;
const REST: State = { looking: false, failed: null, sessions: [], busy: null, asking: null, focus: null };
/** 8 December 2026, 13:05:09 UTC, and the same minute 40 s on. */
const AT = Date.UTC(2026, 11, 8, 13, 5, 9);
const SESSIONS: State['sessions'] = [
  { id: 'new', savedAt: AT + 40_000, restorable: true, message: null },
  { id: 'kept', savedAt: null, restorable: false, message: `${RECOVERY_WORDS.unreadable} <b>bold</b>` },
  { id: 'old', savedAt: AT, restorable: true, message: null },
];

const draw = (state: Partial<State>) => {
  const held = { ...REST, ...state };
  const offer: RecoveryOfferProps['offer'] = {
    read: () => held,
    subscribe: () => () => undefined,
    look: () => Promise.resolve(),
    restore: () => Promise.resolve(),
    keep: () => undefined,
    askDiscard: () => undefined,
    answerDiscard: () => Promise.resolve(),
  };
  return renderToStaticMarkup(createElement(RecoveryOffer, { offer, fallback: { current: null }, timeZone: 'UTC' }));
};

/** Each list item's markup. */
const rowsOf = (html: string) => [...html.matchAll(/<li[^>]*>(.*?)<\/li>/gs)].map((match) => match[1] ?? '');
/** Each button of `html`: its word, what describes it, and whether it is marked off. */
const buttonsOf = (html: string) =>
  [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map((match) => ({
    word: (match[2] ?? '').replace(/<[^>]*>/g, ''),
    by: /aria-describedby="([^"]*)"/.exec(match[1] ?? '')?.[1] ?? null,
    off: /aria-disabled="true"/.test(match[1] ?? ''),
    disabled: /\sdisabled/.test(match[1] ?? ''),
  }));

describe('RecoveryOffer, as it draws', () => {
  it('draws nothing at rest (point 1)', () => {
    expect(draw({})).toBe('');
  });

  it(
    'a time no date can hold (a damaged record’s 1e20) is drawn “time not known”, ' +
      'and nothing throws (Codex round 1)',
    () => {
      const html = draw({ sessions: [{ id: 'far', savedAt: 1e20, restorable: true, message: null }] });
      expect(html).toContain(OFFER_WORDS.session(null));
    },
  );

  it('is one region named by its heading, and no dialog (point 2)', () => {
    const html = draw({ sessions: SESSIONS });
    // CORE-09 stage 3 (round 2): the section carries its look's class (offerLook.css) before its name.
    const title = /<section class="recovery-offer" aria-labelledby="([^"]+)">/.exec(html)?.[1];
    expect(title).toBeDefined();
    expect(html).toContain(`<h2 id="${String(title)}">Saved sessions</h2>`);
    expect(html).not.toMatch(/role="dialog"|cds--modal/);
  });

  it('says it is looking in a polite live region, with no session and no button (point 3)', () => {
    const html = draw({ looking: true });
    expect(html).toMatch(/aria-live="polite"/);
    expect(html).toContain(OFFER_WORDS.looking);
    expect(buttonsOf(html)).toEqual([]);
  });

  it('a listing that failed draws its words and "Look again", in no live region of its own (point 4)', () => {
    const html = draw({ failed: OFFER_WORDS.listFailed });
    expect(html).toContain(`<p>${OFFER_WORDS.listFailed}</p>`);
    expect(buttonsOf(html).map((button) => button.word)).toEqual([OFFER_WORDS.lookAgain]);
    expect(html).not.toMatch(/aria-live|role="alert"|role="status"/);
  });

  it(
    'each session is named by its time, shows what was said of it as text, and has its buttons in order, ' +
      'each described by its name (point 5)',
    () => {
      const rows = rowsOf(draw({ sessions: SESSIONS }));
      expect(rows).toHaveLength(3);
      const names = rows.map((row) => /<p id="([^"]+)">([^<]*)<\/p>/.exec(row));
      expect(names.map((name) => name?.[2])).toEqual([
        'Saved session, 8 December 2026 at 13:05:49',
        'Saved session, time not known',
        'Saved session, 8 December 2026 at 13:05:09',
      ]);
      expect(new Set(names.map((name) => name?.[1])).size).toBe(3);
      expect(
        rows.map((row, index) => buttonsOf(row).map((button) => [button.word, button.by === names[index]?.[1]])),
      ).toEqual([
        [['Restore', true], ['Keep for later', true], ['Discard', true]],
        [['Keep for later', true], ['Discard', true]],
        [['Restore', true], ['Keep for later', true], ['Discard', true]],
      ]);
      expect(rows[1]).toContain(`<p>${RECOVERY_WORDS.unreadable} &lt;b&gt;bold&lt;/b&gt;</p>`);
      expect(rows.join('')).not.toContain('<b>');
      expect(rows.flatMap(buttonsOf).some((button) => button.off || button.disabled)).toBe(false);
      expect(rows.join('')).toMatch(/cds--btn--lg/);
    },
  );

  it('while an answer is in hand its row says so and every button is marked off, none disabled (point 6)', () => {
    const rows = rowsOf(draw({ sessions: SESSIONS, busy: { id: 'old', doing: 'restoring' } }));
    expect(rows.map((row) => row.includes(OFFER_WORDS.restoring))).toEqual([false, false, true]);
    expect(rows.flatMap(buttonsOf).map((button) => [button.off, button.disabled])).toEqual(
      Array.from({ length: 8 }, () => [true, false]),
    );
    expect(rowsOf(draw({ sessions: SESSIONS, busy: { id: 'new', doing: 'discarding' } }))[0]).toContain(
      OFFER_WORDS.discarding,
    );
  });

  it('Discard’s question is the kit dialog, naming the session, "Cancel" before "Discard" (point 7)', () => {
    const html = draw({ sessions: SESSIONS, asking: 'old' });
    const dialog = html.slice(html.indexOf('</ul>'));
    expect(dialog).toMatch(/<h2[^>]*>Discard this saved session\?<\/h2>/);
    expect(dialog).toContain(
      'Saved session, 8 December 2026 at 13:05:09: it will be deleted from this browser and cannot be brought back.',
    );
    expect(
      buttonsOf(dialog).map((button) => button.word).filter((word) => word === 'Cancel' || word === 'Discard'),
    ).toEqual(['Cancel', 'Discard']);
    expect(dialog).toMatch(/cds--btn--danger[^-]/);
  });
});
