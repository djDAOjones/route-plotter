// CORE-09 stage 3: the page's one recovery, autosave, offer and saying of autosave's problems, made together, once a
// page (the mount, sub-chat 275). Nothing here names a browser global: App.tsx hands in the browser's recovery, a new
// id, the clock and the timer, so Node proves the wiring with a stand-in recovery and the editor's real store.
//
// Its claim:
// 1. `startPageRecovery` hands one recovery (one promise) and one id to autosave and to the offer, and the one autosave
//    to the offer and to the saying of its problems (noticeLogic.ts): the offer's Restore runs inside that autosave's
//    `still`, refuses what that autosave could not keep, and never lists the tab's own session.
// 2. Autosave starts first, then the offer is made and the saying starts, then the offer looks, once, not awaited: the
//    tab's own session is asked for before the sessions are listed (both wait on the one recovery, autosave first), and
//    the editor is usable meanwhile.
// 3. `pageRecovery` makes it once a page and gives the same one after: React's strict mode draws App twice, and nothing
//    may start, look or be said twice. A React effect is not used to start or say anything: under strict mode an effect
//    runs twice. Nothing stops it when App unmounts (strict mode's pretend unmount would stop it for the page's life):
//    it lives as long as the page, as the page's session does (shell/session.ts), so nothing of it is stopped and the
//    page is handed only the autosave and the offer it draws. App never remounts in production; were it to (a dev hot
//    reload of App.tsx, a later error boundary), the offer drawn again would move focus to where its last answer said
//    (Offer.tsx point 8).
// 4. `pageOffer` counts the restores of the offer made, 0 before it is made: the timeline adds it to the opener's count
//    (FINDING-265 item 2 (a), in shell/session.ts), so an edit of the position begun before a Restore is dropped, as
//    one begun before an Open is.
// 5. `seekThrough` gives `takeInto` the player's seek through the editor's transport: its `scrub` is the player's
//    `seek`, saying nothing, held between 0 and the length, so a seek to no end stands at the end, where Open leaves
//    the transport (TST-05.1). The page's session hands out the editor's transport, not the player's.
import type { Recovery } from '../../adapters/storage/recovery';
import type { Project } from '../../adapters/io/format';
import type { Transport } from '../../player/transport/transport';
import type { Announce, Withdraw } from '../kit/announce';
import type { Store } from '../store/store';
import type { EditorTransport } from '../transport/transport';
import { startAutosave, type Autosave, type Timer } from './autosave';
import { sayAutosaveProblems } from './noticeLogic';
import { createOffer, type Offer } from './offerLogic';

/** What the page draws from its recovery: the one autosave and the one offer (point 1). */
interface PageRecovery {
  readonly autosave: Autosave;
  readonly offer: Offer;
}

interface PageRecoveryOptions<Handle> {
  /** The editor's store: autosave heeds it, and the offer's Restore holds it (offerLogic.ts point 4). */
  readonly store: Pick<Store, 'heed' | 'begin'>;
  /** This tab's recovery: one promise, for autosave and the offer alike. */
  readonly recovery: Promise<Recovery>;
  /** This tab's session's id: a new one for each page. */
  readonly id: string;
  /** How a restored project is put in the editor (`takeInto`). */
  readonly take: (project: Project) => { readonly ok: boolean };
  /** The page's one live region queue. */
  readonly announce: Announce;
  /** That queue's withdrawal of what still waits, for the offer's results (offerLogic.ts point 11). */
  readonly withdraw?: Withdraw;
  readonly now: () => number;
  /** The timer autosave and the offer both run on. */
  readonly timer: Timer<Handle>;
}

/** Starts autosave, makes the offer, starts saying autosave's problems, and looks for saved sessions (points 1, 2). */
export function startPageRecovery<Handle>({
  store, recovery, id, take, announce, withdraw, now, timer,
}: PageRecoveryOptions<Handle>): PageRecovery {
  const autosave = startAutosave({ store, recovery, id, now, timer });
  const offer = createOffer({ recovery, store, autosave, take, id, announce, withdraw, timer });
  // Its stop is not kept: the saying lives as long as the page (point 3).
  sayAutosaveProblems({ autosave, announce });
  void offer.look();
  return Object.freeze({ autosave, offer });
}

/** The page's one, once made. */
let held: PageRecovery | null = null;

/** The page's one recovery: made by `make` on the first call, the same one after (point 3). */
export function pageRecovery(make: () => PageRecovery): PageRecovery {
  held ??= make();
  return held;
}

/** How many sessions the page's offer has restored: 0 until it is made (point 4). */
export const pageOffer: Pick<Offer, 'restored'> = Object.freeze({ restored: () => held?.offer.restored() ?? 0 });

/** The player's seek and length as `takeInto` asks them, through the editor's transport's scrub (point 5). */
export function seekThrough(transport: Pick<EditorTransport, 'scrub'>): Pick<Transport, 'seek' | 'length'> {
  return Object.freeze({
    seek: (ms: number) => {
      transport.scrub(ms);
    },
    length: () => Number.POSITIVE_INFINITY,
  });
}
