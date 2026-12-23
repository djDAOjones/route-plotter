// CORE-09 stage 3: the recovery offer's rule, as logic with no page (the plan's §11 and §16: DEF-28.1, TST-05.1). On
// open the page looks for sessions no live tab holds (recovery's `offers`, src/adapters/storage/) and offers each:
// Restore, Keep for later, Discard with a question first. Nothing here names a browser global: recovery, autosave, the
// page's way of taking a project, the queue's `announce` and a timer are handed in, so Node proves it with stage 1's
// stand-ins and the editor's real store. `Offer.tsx` draws what this holds; the page mounts both (App.tsx, through
// pageRecovery.ts).
//
// Its claim (one offer made once a page, `createOffer`):
// 1. `look()` lists once and never rejects, and the caller need not wait for it: the editor is usable meanwhile. A
//    listing also clears unreferenced pictures (CORE-09.A1), so it can take a while: after `LOOKING_SAID_AFTER` the
//    state says it is looking (`looking`), and not before, so a quick listing shows nothing. Sessions are held newest
//    first. One or more found is said once (`found`); none found as the page opens says nothing and holds nothing.
// 2. A listing that rejects (the sessions' keys could not be read) holds `failed`, words that say what to do, says
//    them, and changes nothing; `look()` again tries again, and is asked for, so none found is said too (`noneFound`).
// 3. One answer at a time: while a listing, a restore or a discard is in hand, or the question is up, every other
//    answer is ignored (two offers answered quickly make one answer). `busy` names the session and what is being done
//    to it.
// 4. Restore holds the editor first, as a held edit does (CORE-12): it opens the store's gesture, so every edit, Undo
//    and Redo meanwhile is refused with the store's `gesture-open` ("Another change is in progress": shell/settings.ts)
//    and nothing changes until Restore ends, restored or not (the owner's "Lock editing during Restore (Recommended)",
//    2026-12-10; Codex round 1). A gesture already open refuses the Restore, in words of the offer's own that end in
//    the store's (`held`), and nothing is done.
//    Then it runs inside `autosave.still`: the tab's changes are written first into the session it still has, and no
//    write is made while the session changes hands. If those changes could not be kept, nothing is restored and the
//    words say why, then name Save project first (CORE-07 stage 2: they would be lost). Then `recovery.restore`; the
//    hold is let go and `take(project)` called at once, in one turn, so nothing comes between (`takeInto` holds it as
//    changed: CORE-09.A7). A hold an Open ended meanwhile (an Open closes any gesture) restores nothing: the session
//    is given back, as in point 6, and the row stays with words.
//    Restored, the row goes, `restored()` counts one more and "Saved session restored" is said. The session the tab
//    had before is let go by recovery, still saved, so it is offered at the next listing.
// 5. A restore recovery refuses changes nothing: a session another tab has taken meanwhile, or one no longer there,
//    leaves the list with recovery's own words said; one that cannot be read or restored stays, kept, with recovery's
//    words (`RECOVERY_WORDS`) and no Restore; a lock the browser refuses leaves it as it was, with the words.
// 6. A restore that fails half-way (recovery gave the session to this tab, then the editor could not take its project,
//    or recovery rejected) gives the session back: the tab takes the session it had again, or, failing that, holds
//    none, so no later write lands the editor's other project over the record. The row stays, kept, with words.
// 7. Keep for later takes the row out of this page's list and changes nothing in storage: it is offered again at the
//    next listing.
// 8. Discard asks first (`askDiscard`, then `answerDiscard`). Cancelled, nothing changes and "Discard cancelled" is
//    said. Confirmed, `recovery.discard`: done, the row goes and it is said; refused in words (another tab took it), or
//    rejected (the record's delete failed), the words are held on the row, or the row goes if it is another tab's now.
// 9. Every answer names where focus goes next (`focus`, a new object for each answer): the row that took the answered
//    row's place, else the one before, else nowhere of the offer's (`session: null`, the page's own place); a row that
//    stays names itself. The first listing names none: the offer never takes focus when the page opens.
// 10. Each listener is called in its own `try`, as the opener's are; a throw from `announce` or `take` is caught.
// 11. Everything said is said through `announce`, must-hear (what recovery did or could not do: announce.ts), failures
//    assertive. The last heard of the saved sessions must never be at odds with what the last answer did (WCAG 4.1.3),
//    so each result is told by the rule of the kit's `createTeller` (announce.ts), keyed by its own words: the same
//    words still waiting, or still showing, are taken back first, so it is heard after all that came before it and
//    never merges into an older copy. Each is of a session of its own, so an older one stays true and is heard in its
//    place, but where it would be heard late: a failure, which goes ahead of the polite ones waiting, a Restore or
//    Discard under way, whose busy line is read at once (Offer.tsx, point 6), and "Look again" take back every older
//    one still waiting. No words here are another feature's too, or the queue would merge the one into the other's.
//    offerHeard.test.ts walks them.
import type { Project } from '../../adapters/io/format';
import { RECOVERY_WORDS, type Recovery } from '../../adapters/storage/recovery';
import type { Transport } from '../../player/transport/transport';
import { createTeller, type Announce, type Withdraw } from '../kit/announce';
import { WORDS } from '../shell/settings';
import type { Store } from '../store/store';
import type { Autosave, Timer } from './autosave';

/** How long a listing runs before the offer says it is looking, in milliseconds. */
export const LOOKING_SAID_AFTER = 1000;

const savedSession = (when: string | null) =>
  (when === null ? 'Saved session, time not known' : `Saved session, ${when}`);

/** Every word of the offer; a session that cannot be restored is worded by recovery (`RECOVERY_WORDS`). */
export const OFFER_WORDS = Object.freeze({
  title: 'Saved sessions',
  intro: 'The browser kept these from earlier visits. Restore one to carry on with it.',
  looking: 'Looking for saved sessions…',
  found: (count: number) =>
    (count === 1 ? '1 saved session was found.' : `${String(count)} saved sessions were found.`),
  /** "Look again" found none: the offer goes from the page, so nothing else says what came of it. */
  noneFound: 'No saved sessions were found.',
  listFailed:
    'The browser’s storage could not be read, so saved sessions could not be looked for. Nothing was changed. Look ' +
    'again, or reload the page.',
  lookAgain: 'Look again',
  /** A row's name: when it was saved, as the page words a time. */
  session: savedSession,
  restore: 'Restore',
  keep: 'Keep for later',
  discard: 'Discard',
  restoring: 'Restoring the saved session…',
  discarding: 'Discarding the saved session…',
  restored: 'Saved session restored',
  kept: 'Saved session kept for later',
  discarded: 'Saved session discarded',
  discardTitle: 'Discard this saved session?',
  discardText: (when: string | null) =>
    `${savedSession(when)}: it will be deleted from this browser and cannot be brought back.`,
  cancel: 'Cancel',
  discardCancelled: 'Discard cancelled',
  /** CORE-07 stage 2: names Save project as the next step, after why. */
  unkept: (why: string) =>
    'Not restored: that would replace changes here that the browser has not kept. ' +
    `${why} Save project first, then Restore.`,
  /**
   * A Restore while another change is held (point 4): that it did not happen, then the store's own words for a held
   * edit. The store's alone are a field's refusal too, so said while a field's copy showed they merged into it unheard.
   */
  held: `This saved session was not restored. ${WORDS.gestureOpen}`,
  openedMeanwhile: 'This saved session was not restored: a project was opened while it was being restored. It is kept.',
  restoreFailed:
    'This saved session could not be restored: the browser’s storage could not be read. It is kept. Try again, or ' +
    'reload the page.',
  notTaken: 'This saved session could not be restored: the editor could not open it. It is kept until you discard it.',
  discardFailed:
    'This saved session could not be discarded: the browser’s storage refused. It is kept. Try again, or reload ' +
    'the page.',
});

/** One session offered: when it was saved, whether Restore is offered, and what was last said of it. */
interface OfferedSession {
  readonly id: string;
  /** When it was saved, in milliseconds; null when it could not be read. */
  readonly savedAt: number | null;
  readonly restorable: boolean;
  /** Why it cannot be restored, or what went wrong with the last answer, in words; null when nothing did. */
  readonly message: string | null;
}

interface OfferState {
  /** A listing has run long enough to say so (point 1). */
  readonly looking: boolean;
  /** Why the listing failed, in words; null when it did not (point 2). */
  readonly failed: string | null;
  readonly sessions: readonly OfferedSession[];
  /** The answer in hand (point 3). */
  readonly busy: { readonly id: string; readonly doing: 'restoring' | 'discarding' } | null;
  /** The session Discard is being asked about; null when no question is up. */
  readonly asking: string | null;
  /** Where focus goes after the last answer (point 9); null until one is given. */
  readonly focus: { readonly session: string | null } | null;
}

/**
 * The page's one offer of saved sessions (`createOffer`): what `Offer.tsx` draws and answers through, so the drawing
 * holds no rule of its own and Node proves every answer without a page.
 */
export interface Offer {
  read(): OfferState;
  /** Calls `listener` when the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
  /** Lists the sessions no live tab holds; never rejects (points 1 and 2). */
  look(): Promise<void>;
  /** Restores a session into the editor; never rejects (points 4 to 6). */
  restore(id: string): Promise<void>;
  /** Keep for later: out of this page's list, unchanged in storage (point 7). */
  keep(id: string): void;
  /** Shows Discard's question for a session (point 8). */
  askDiscard(id: string): void;
  /** Answers the question shown: `true` discards; never rejects. Nothing shown, nothing done. */
  answerDiscard(discard: boolean): Promise<void>;
  /** How many sessions this offer has put in the editor: an Open the opener did not count. */
  restored(): number;
}

interface OfferOptions<Handle> {
  /** The tab's recovery, the one autosave writes through, or a promise of it. */
  readonly recovery: Recovery | Promise<Recovery>;
  /** The editor's store, held by its gesture while a Restore runs, so nothing edits it meanwhile (point 4). */
  readonly store: Pick<Store, 'begin'>;
  readonly autosave: Pick<Autosave, 'read' | 'still'>;
  /** The page's way of putting a restored project in the editor (`takeInto`); not ok, or a throw, restores nothing. */
  readonly take: (project: Project) => { readonly ok: boolean };
  /** The tab's own session's id: the one autosave started with. */
  readonly id: string;
  readonly announce: Announce;
  /** The queue's withdrawal of what still waits under a key (point 11); without it, nothing is withdrawn. */
  readonly withdraw?: Withdraw;
  readonly timer: Timer<Handle>;
}

const REST: OfferState = Object.freeze({
  looking: false,
  failed: null,
  sessions: [],
  busy: null,
  asking: null,
  focus: null,
});

type Failed = { readonly ok: false; readonly message: string; readonly restorable: boolean };

/**
 * The editor held by a Restore (point 4): the store's gesture, only ever let go, never applied or committed, so it is
 * never a step. `letGo` says whether it was still held; `again` holds it once more after a take that failed, until the
 * Restore ends (a hold still in place, or a change begun meanwhile, leaves it as it is).
 */
type Held = { readonly letGo: () => boolean; readonly again: () => void };

/**
 * The page's default way of taking a restored project, as Open takes a file's: the store opens it, as changed (no file
 * holds it, so Open asks before replacing it, and autosave's mark is set: CORE-09.A7), then the player is sought to its
 * play length, so the transport stands where the route is drawn (TST-05.1; openLogic.ts point 5).
 */
export function takeInto({ store, player }: {
  store: Pick<Store, 'open'>;
  player: Pick<Transport, 'seek' | 'length'>;
}): (project: Project) => { readonly ok: boolean } {
  return (project) => {
    if (!store.open(project, { changed: true }).ok) return { ok: false };
    try {
      player.seek(player.length());
    } catch {
      // dropped, as the opener's: the project is opened and stays opened
    }
    return { ok: true };
  };
}

/**
 * The recovery offer over the tab's recovery and autosave: it lists, restores, keeps and discards, and never rejects.
 */
export function createOffer<Handle>({
  recovery, store, autosave, take, id, announce, withdraw, timer,
}: OfferOptions<Handle>): Offer {
  let state = REST;
  /** The session the tab writes: its own until a restore, then the one restored. */
  let current = id;
  let listing = false;
  let count = 0;
  const listeners = new Set<() => void>();

  const hold = (next: Partial<OfferState>): void => {
    const made = { ...state, ...next };
    if (made.looking === state.looking && made.failed === state.failed && made.sessions === state.sessions
      && made.busy === state.busy && made.asking === state.asking && made.focus === state.focus) return;
    state = Object.freeze(made);
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // dropped (point 10)
      }
    }
  };

  // Point 11. The kit's teller drops a throw from the queue (point 10).
  const { say: speak, takeBack, tell } = createTeller(announce, withdraw);
  /** The words told since older ones were last taken back: each is the key it was told under. */
  const told = new Set<string>();
  /** Takes back every older result still waiting. */
  const outdate = (): void => {
    for (const words of told) takeBack(words);
    told.clear();
  };
  const say = (message: string, failure = false): void => {
    if (failure) outdate();
    takeBack(message, true);
    told.add(message);
    if (failure) speak(message, 'assertive', { essential: true, key: message });
    else tell(message);
  };

  const idle = () => !listing && state.busy === null && state.asking === null;
  const row = (session: string) => state.sessions.find((offered) => offered.id === session) ?? null;

  /** The list without `session`, and where focus goes: the row in its place, else the one before, else the page's. */
  const without = (session: string): Pick<OfferState, 'sessions' | 'focus'> => {
    const at = state.sessions.findIndex((offered) => offered.id === session);
    const sessions = state.sessions.filter((offered) => offered.id !== session);
    return { sessions, focus: Object.freeze({ session: (sessions[at] ?? sessions[at - 1])?.id ?? null }) };
  };

  /** An answer that failed: the row goes if the session is another tab's now or gone, else it stays with the words. */
  const failed = (session: string, { message, restorable }: Failed): Pick<OfferState, 'sessions' | 'focus'> => {
    if (message === RECOVERY_WORDS.sessionTaken || message === RECOVERY_WORDS.missing) return without(session);
    return {
      sessions: state.sessions.map((offered) =>
        offered.id === session
          ? Object.freeze({ ...offered, message, restorable: offered.restorable && restorable })
          : offered,
      ),
      focus: Object.freeze({ session }),
    };
  };

  /** Point 6: the session the tab had is taken again, or none is held, so no write lands over the one not restored. */
  const giveBack = async (kept: Recovery): Promise<void> => {
    const back = await kept.start(current).catch(() => ({ ok: false }));
    if (!back.ok) await kept.stop().catch(() => undefined);
  };

  const restoreStill = async (session: string, held: Held): Promise<{ readonly ok: true } | Failed> => {
    const { changed, problem } = autosave.read();
    if (changed && problem !== null) return { ok: false, message: OFFER_WORDS.unkept(problem), restorable: true };
    const kept = await recovery;
    let restored: Awaited<ReturnType<Recovery['restore']>> | null = null;
    let taken = false;
    let lost = false;
    try {
      restored = await kept.restore(session);
      if (restored.ok) {
        // Point 4: the hold is let go and the project taken in one turn; a hold already closed was an Open's.
        lost = !held.letGo();
        if (!lost) taken = take(restored.project).ok;
      }
    } catch {
      // a rejected restore or a throwing `take`: handled below, as a restore that failed half-way
    }
    if (taken) return { ok: true };
    // Point 4: held again while the session is given back, so nothing changes until the Restore ends.
    held.again();
    if (lost) {
      await giveBack(kept);
      return { ok: false, message: OFFER_WORDS.openedMeanwhile, restorable: true };
    }
    if (restored !== null && !restored.ok)
      return { ok: false, message: restored.message, restorable: restored.message === RECOVERY_WORDS.locksRefused };
    await giveBack(kept);
    return restored === null
      ? { ok: false, message: OFFER_WORDS.restoreFailed, restorable: true }
      : { ok: false, message: OFFER_WORDS.notTaken, restorable: false };
  };

  return {
    read: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    look: async () => {
      if (!idle()) return;
      listing = true;
      outdate();
      const again = state.failed !== null;
      const said = timer.set(() => {
        hold({ looking: true });
      }, LOOKING_SAID_AFTER);
      let found: Awaited<ReturnType<Recovery['offers']>> | null = null;
      try {
        found = await (await recovery).offers();
      } catch {
        // point 2
      }
      timer.clear(said);
      listing = false;
      if (found === null) {
        hold({ looking: false, failed: OFFER_WORDS.listFailed });
        say(OFFER_WORDS.listFailed, true);
        return;
      }
      const listed = found
        .filter((offer) => offer.id !== current)
        .map((offer): OfferedSession => Object.freeze({
          id: offer.id,
          savedAt: offer.savedAt,
          restorable: offer.kind === 'restorable',
          message: offer.kind === 'kept' ? offer.message : null,
        }))
        .reverse();
      // None found, none held: the sessions stay the object they were, so the first listing draws and tells nothing.
      const sessions = listed.length === 0 && state.sessions.length === 0 ? state.sessions : listed;
      // Only "Look again" had focus in the offer; once it has gone, focus goes to the first row, or the page's place.
      hold({
        looking: false,
        failed: null,
        sessions,
        focus: again ? Object.freeze({ session: sessions[0]?.id ?? null }) : state.focus,
      });
      if (sessions.length > 0) say(OFFER_WORDS.found(sessions.length));
      else if (again) say(OFFER_WORDS.noneFound);
    },
    restore: async (session) => {
      if (!idle() || row(session)?.restorable !== true) return;
      // Point 4: the editor is held before anything else, or, a change being held already, nothing is done.
      const begun = store.begin(OFFER_WORDS.restore);
      if (!begun.ok) {
        hold(failed(session, { ok: false, message: OFFER_WORDS.held, restorable: true }));
        say(OFFER_WORDS.held, true);
        return;
      }
      outdate();
      hold({ busy: Object.freeze({ id: session, doing: 'restoring' }) });
      let gesture = begun.gesture;
      const held: Held = {
        letGo: () => gesture.cancel().ok,
        again: () => {
          const back = store.begin(OFFER_WORDS.restore);
          if (back.ok) gesture = back.gesture;
        },
      };
      const answer = await autosave
        .still(() => restoreStill(session, held))
        .catch((): Failed => ({ ok: false, message: OFFER_WORDS.restoreFailed, restorable: true }));
      // Restored, the hold was let go just before the take; else it is let go here, the project as it was found.
      held.letGo();
      if (answer.ok) {
        current = session;
        count += 1;
        hold({ busy: null, ...without(session) });
        say(OFFER_WORDS.restored);
        return;
      }
      hold({ busy: null, ...failed(session, answer) });
      say(answer.message, true);
    },
    keep: (session) => {
      if (!idle() || row(session) === null) return;
      hold(without(session));
      say(OFFER_WORDS.kept);
    },
    askDiscard: (session) => {
      if (!idle() || row(session) === null) return;
      hold({ asking: session });
    },
    answerDiscard: async (discard) => {
      const session = state.asking;
      if (session === null) return;
      if (!discard) {
        hold({ asking: null });
        say(OFFER_WORDS.discardCancelled);
        return;
      }
      outdate();
      hold({ asking: null, busy: Object.freeze({ id: session, doing: 'discarding' }) });
      let answer: Awaited<ReturnType<Recovery['discard']>>;
      try {
        answer = await (await recovery).discard(session);
      } catch {
        answer = { ok: false, message: OFFER_WORDS.discardFailed };
      }
      if (answer.ok) {
        hold({ busy: null, ...without(session) });
        say(OFFER_WORDS.discarded);
        return;
      }
      hold({ busy: null, ...failed(session, { ok: false, message: answer.message, restorable: true }) });
      say(answer.message, true);
    },
    restored: () => count,
  };
}
