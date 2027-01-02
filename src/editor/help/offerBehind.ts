// CORE-11 stage 3: the recovery offer never takes focus out of an open window. A restore or a discard may end while
// Help, the report or "Replace your route?" is open, and the offer then put focus on a row, or on "Open project",
// behind it. So App hands the offer on through this: a request for focus made while a window is open, or while Open has
// a question to ask, shown or still waiting, is dropped, not kept, so closing the window leaves focus where the close
// put it. Everything else the offer tells comes through at once. And while the offer's own window, "Discard this saved
// session?", asks, a question from Open waits, as it does behind Help (`holdWhileAsking`).
import type { RecoveryOfferProps } from '../recovery/Offer';
import type { ReplaceAsker } from '../shell/ReplaceQuestion';

type Drawn = RecoveryOfferProps['offer'];
type State = ReturnType<Drawn['read']>;

/**
 * The page's offer, with its requests for focus dropped while a window is open or `asked`, the page's own question
 * before `holdQuestion` has it, is not null: so also in the task between Help's close and the question's coming up.
 * `behind` is called as a window opens and gives back the call for its close; `asked` is listened to for as long as the
 * page lives. The offer moves focus whenever `focus` is a new object, so a dropped one is read as the last let through,
 * then and after; and `read` gives the same object until something changes, as React asks of a store.
 * `asked` is typed as the whole asker, though only two of its calls are used: the question `holdQuestion` gives has no
 * `ask`, and reads null while it waits, so handing over that one by mistake does not compile.
 */
export function offerBehind(
  offer: Drawn, asked: ReplaceAsker,
): { readonly offer: Drawn; readonly behind: () => () => void } {
  let windows = 0;
  let unanswered = asked.read() !== null;
  let seen = offer.read().focus;
  let passed = seen;
  let made: { readonly from: State; readonly state: State } | null = null;
  /** Takes note of a new request: let through only with no window open and no question to ask. */
  const note = (state: State) => {
    if (state.focus === seen) return;
    seen = state.focus;
    if (windows === 0 && !unanswered) passed = seen;
  };
  // Noted before the question counts, or stops counting, as `behind` does for a window.
  asked.subscribe(() => {
    note(offer.read());
    unanswered = asked.read() !== null;
  });
  const read = () => {
    const from = offer.read();
    note(from);
    if (from.focus === passed) return from;
    if (made?.from !== from) made = { from, state: { ...from, focus: passed } };
    return made.state;
  };
  return {
    offer: { ...offer, read },
    behind: () => {
      // Noted on both sides of the window, so that a request counts by when it was made, whoever has read it since.
      note(offer.read());
      windows += 1;
      let over = false;
      return () => {
        if (over) return;
        over = true;
        note(offer.read());
        windows -= 1;
      };
    },
  };
}

/**
 * Makes a question from Open wait while the offer's own window, "Discard this saved session?", asks: `hold`, as
 * `holdQuestion` gives it, is called in the call that opens that window, before React draws it, and let go as it
 * closes, whatever the answer. The offer is listened to for as long as the page lives.
 */
export function holdWhileAsking(offer: Pick<Drawn, 'read' | 'subscribe'>, hold: () => () => void): void {
  let release: (() => void) | null = null;
  const look = () => {
    const asks = offer.read().asking !== null;
    if (asks && release === null) release = hold();
    if (asks || release === null) return;
    release();
    release = null;
  };
  offer.subscribe(look);
  look();
}
