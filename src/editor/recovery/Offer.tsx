// CORE-09 stage 3: the recovery offer, drawn from the offer's state (offerLogic.ts) and from nothing else; App.tsx
// mounts it in the frame's notice place, after autosave's notice (sub-chat 275).
//
// Its claim (what the markup and the logic's tests show; what focus, Escape, a press, forced colours, 320 px, targets
// and contrast really do is the page's to prove once it is mounted, and is not claimed here):
// 1. At rest, with nothing found, it draws nothing at all: no element, no live region left behind.
// 2. Otherwise one region, a `section` named by its heading, "Saved sessions". It is not a dialog: the editor stays
//    usable beside it, it takes no Escape, and it never takes focus when the page opens.
// 3. While a listing has run long enough to say so, one line, Carbon's `InlineLoading`, "Looking for saved
//    sessions…", in Carbon's own live region made polite (as Open's busy line is).
// 4. A listing that failed draws its words and one button, "Look again". The words are not a live region here: the
//    offer says them through the queue (offerLogic.ts point 11), once.
// 5. Each session is a list item: its name, "Saved session, <when>" (the time in en-GB words, with seconds, so two
//    sessions of one minute read apart; "time not known" when it could not be read), then what was last said of it, if
//    anything (recovery's words, drawn as text, never as markup), then its buttons, in this order: "Restore" (only
//    when it can be restored), "Keep for later", "Discard". Each button keeps its visible word as its name and is
//    described by its session's name (`aria-describedby`), so "Restore" is told from the next row's "Restore".
// 6. The buttons are Carbon's at its large size (48 px). While an answer is in hand its row shows a busy line
//    ("Restoring…" or "Discarding…") and every button of the offer carries `aria-disabled`, not `disabled`: focus
//    stays where it is, and the logic ignores a press (offerLogic.ts point 3).
// 7. Discard's question is the kit's `Dialog`, headed "Discard this saved session?", its text naming the session, then
//    "Cancel" (focused when it opens: the safe answer under a stray Enter) and "Discard". Escape, its close button and
//    a press outside it cancel. However it closes, focus goes back to that row's "Discard" (the kit's return).
// 8. After each answer focus goes where the logic says (`focus`, a new object for each answer): to the first button of
//    the row named, unless focus is already inside that row; to `fallback`, the page's own place, when it names none
//    (the last offer has gone). Node cannot run this effect: the page's journey reads focus.
import { Button, InlineLoading } from '@carbon/react';
import { useEffect, useId, useMemo, useRef, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Dialog } from '../kit/Dialog';
import { OFFER_WORDS, type Offer } from './offerLogic';
// CORE-09 stage 3: the offer's own look (contrast, text blocks, buttons held off while an answer is in hand).
import './offerLook.css';

/** What the page hands the offer it draws: the page's one offer, where focus goes after it, and the time zone. */
export interface RecoveryOfferProps {
  /** The page's one offer (pageRecovery.ts): drawn from its state, answered through its calls. */
  readonly offer: Pick<Offer, 'read' | 'subscribe' | 'look' | 'restore' | 'keep' | 'askDiscard' | 'answerDiscard'>;
  /** Where focus goes once the last offer has gone: the page's own place ("Open project", say). */
  readonly fallback: RefObject<HTMLElement | null>;
  /** The time zone a session's time is worded in: the browser's own when not given (a test gives one). */
  readonly timeZone?: string;
}

/** A row's buttons side by side, wrapping when the page is narrow. */
const BUTTONS: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' };
/** The list, without the browser's bullets or indent. */
const LIST: CSSProperties = { listStyle: 'none', margin: 0, padding: 0 };
const ROW: CSSProperties = { marginTop: '1rem' };

/**
 * When a session was saved, in words; null when it is not known: none, none after 1970, or one no date can hold (a
 * damaged record's `1e20`, past the 8.64e15 ms a date reaches), which `format` would throw on (Codex round 1).
 */
function whenOf(savedAt: number | null, timeZone: string | undefined): string | null {
  if (savedAt === null || savedAt <= 0 || Number.isNaN(new Date(savedAt).getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'medium', timeZone }).format(savedAt);
}

/** "Saved sessions": each session no live tab holds, with Restore, Keep for later and Discard, which asks first. */
export function RecoveryOffer({ offer, fallback, timeZone }: RecoveryOfferProps) {
  const state = useSyncExternalStore(offer.subscribe, offer.read, offer.read);
  const base = useId();
  const rows = useRef(new Map<string, HTMLLIElement>());
  const discards = useRef(new Map<string, HTMLButtonElement>());
  /** The session Discard was last asked about: its button takes focus back however the question closes. */
  const asked = useRef<string | null>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const opener = useMemo<RefObject<HTMLElement | null>>(
    () => ({
      get current() {
        return asked.current === null ? null : (discards.current.get(asked.current) ?? null);
      },
      set current(_element) {
        // read only: it follows the row asked about
      },
    }),
    [],
  );
  const { focus, asking, busy } = state;
  useEffect(() => {
    if (focus === null) return;
    if (focus.session === null) {
      fallback.current?.focus();
      return;
    }
    const row = rows.current.get(focus.session);
    if (row === undefined || row.contains(document.activeElement)) return;
    row.querySelector('button')?.focus();
  }, [focus, fallback]);
  useEffect(() => {
    if (asking !== null) cancel.current?.focus();
  }, [asking]);

  if (!state.looking && state.failed === null && state.sessions.length === 0) return null;
  const settle = (discard: boolean) => {
    flushSync(() => {
      void offer.answerDiscard(discard);
    });
    opener.current?.focus();
  };
  const off = busy === null ? undefined : true;
  const askedAbout = state.sessions.find((session) => session.id === asking) ?? null;
  return (
    <section className="recovery-offer" aria-labelledby={`${base}-title`}>
      <h2 id={`${base}-title`}>{OFFER_WORDS.title}</h2>
      {state.looking ? <InlineLoading description={OFFER_WORDS.looking} aria-live="polite" /> : null}
      {state.failed === null ? null : (
        <>
          <p>{state.failed}</p>
          <Button
            kind="tertiary"
            size="lg"
            onClick={() => {
              void offer.look();
            }}
          >
            {OFFER_WORDS.lookAgain}
          </Button>
        </>
      )}
      {state.sessions.length === 0 ? null : (
        <>
          <p>{OFFER_WORDS.intro}</p>
          <ul style={LIST}>
            {state.sessions.map((session, index) => {
              const name = `${base}-session-${String(index)}`;
              return (
                <li
                  key={session.id}
                  style={ROW}
                  ref={(element) => {
                    if (element === null) rows.current.delete(session.id);
                    else rows.current.set(session.id, element);
                  }}
                >
                  <p id={name}>{OFFER_WORDS.session(whenOf(session.savedAt, timeZone))}</p>
                  {session.message === null ? null : <p>{session.message}</p>}
                  {busy?.id === session.id ? (
                    <InlineLoading
                      description={busy.doing === 'restoring' ? OFFER_WORDS.restoring : OFFER_WORDS.discarding}
                      aria-live="polite"
                    />
                  ) : null}
                  <div style={BUTTONS}>
                    {session.restorable ? (
                      <Button
                        kind="tertiary"
                        size="lg"
                        aria-describedby={name}
                        aria-disabled={off}
                        onClick={() => {
                          void offer.restore(session.id);
                        }}
                      >
                        {OFFER_WORDS.restore}
                      </Button>
                    ) : null}
                    <Button
                      kind="ghost"
                      size="lg"
                      aria-describedby={name}
                      aria-disabled={off}
                      onClick={() => {
                        offer.keep(session.id);
                      }}
                    >
                      {OFFER_WORDS.keep}
                    </Button>
                    <Button
                      kind="danger--ghost"
                      size="lg"
                      aria-describedby={name}
                      aria-disabled={off}
                      ref={(element: HTMLButtonElement | null) => {
                        if (element === null) discards.current.delete(session.id);
                        else discards.current.set(session.id, element);
                      }}
                      onClick={() => {
                        asked.current = session.id;
                        offer.askDiscard(session.id);
                      }}
                    >
                      {OFFER_WORDS.discard}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Dialog
        opener={opener}
        heading={OFFER_WORDS.discardTitle}
        open={askedAbout !== null}
        onClose={() => {
          void offer.answerDiscard(false);
        }}
      >
        <p>{OFFER_WORDS.discardText(whenOf(askedAbout?.savedAt ?? null, timeZone))}</p>
        <div style={BUTTONS}>
          <Button
            kind="secondary"
            size="lg"
            ref={cancel}
            onClick={() => {
              settle(false);
            }}
          >
            {OFFER_WORDS.cancel}
          </Button>
          <Button
            kind="danger"
            size="lg"
            onClick={() => {
              settle(true);
            }}
          >
            {OFFER_WORDS.discard}
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
