// CORE-09 stage 3: autosave's problem said, as logic with no page (the plan's §11 and §16: DEF-66). Autosave holds, in
// `read().problem`, why the browser is not keeping the tab's changes, in words a user can read (autosave.ts); nothing
// said it. `sayAutosaveProblems` says it, once, through the editor's one live region queue (`announce`, handed in, as
// `createOffer` takes it), so Node proves it with the real autosave and a stand-in recovery. `Notice.tsx` draws the
// same problem; neither is on the page yet (the mount is a later chat's, in App.tsx, which calls this once a page).
//
// Its claim:
// 1. A problem is said when it first appears, and one already standing when this starts is said at once: it has not
//    been said.
// 2. It is not said again while the same words stand. Autosave tells its listeners only when its state changes, and a
//    failed write that repeats the same words changes nothing; but a listener is also called for a change of `changed`
//    alone, so what was said last is held here, and the same words are never said twice in a row whatever calls this.
// 3. Different words replacing it are said (a write refused for another reason, say). Once the problem clears, nothing
//    is said (the notice goes: Notice.tsx), and a later problem is said again, even in the same words: it is news again.
// 4. Said through `announce` assertive and essential, as the offer says a failure (offerLogic.ts point 11): what
//    recovery could not do is must-hear (announce.ts). The problem's own words are said. `failed(...)` says what next
//    (it is tried again at the next change); `notKept(...)` (another tab holds the session, or the browser would not
//    open its storage) names no next step, and that problem never clears for the page's life (autosave's `ready` is
//    null). v4 has no Save to file yet: that is the next step those words should name once it exists.
// 5. A throw from `announce` is dropped, as the offer's are (offerLogic.ts point 10): the words are still held as said,
//    so a broken queue is not asked again and again, and the first saying, made after subscribing, throws nothing out
//    of `sayAutosaveProblems` to leave the subscription on.
// 6. The call it gives back stops it: nothing is said after it, even by a call autosave has already begun to make
//    (autosave tells a copy of its listeners, so one stopped by an earlier listener is still called once).
//
// For the chat that mounts this and the offer: the problem is not said by this alone. A Restore refused because the
// changes are not kept says `OFFER_WORDS.unkept(problem)` (offerLogic.ts), and a write that fails inside
// `autosave.still` during a Restore makes this say the problem and the offer say it again, one after the other. The
// offer's words are to be weighed then; not mended here.
import type { Announce } from '../kit/announce';
import type { Autosave } from './autosave';

/** Every word of the notice of autosave's problem; the problem's own words are autosave's (`AUTOSAVE_WORDS`). */
export const NOTICE_WORDS = Object.freeze({
  /** What happened, the notice's title: both of autosave's problems mean the changes are not kept. */
  title: 'Changes not kept in the browser',
  /** The notice's icon, ours, as Open's is (OPEN_WORDS.error), not Carbon's "error icon". */
  error: 'Error',
});

interface SayOptions {
  readonly autosave: Pick<Autosave, 'read' | 'subscribe'>;
  /** The page's one live region queue. */
  readonly announce: Announce;
}

/**
 * Says autosave's problem through `announce` once each time it appears or changes, never twice for the same standing
 * words, so a screen reader hears that changes are not kept without the notice being a second live region.
 * Gives back the call that stops it; the page calls this once.
 */
export function sayAutosaveProblems({ autosave, announce }: SayOptions): () => void {
  /** The problem said last, while it stands; null once it clears (point 3). */
  let said: string | null = null;
  /** Set by the call given back (point 6). */
  let stopped = false;
  const heed = () => {
    if (stopped) return;
    const { problem } = autosave.read();
    if (problem === said) return;
    said = problem;
    if (problem === null) return;
    try {
      announce(problem, 'assertive', { essential: true });
    } catch {
      // dropped (point 5)
    }
  };
  const unsubscribe = autosave.subscribe(heed);
  heed();
  return () => {
    stopped = true;
    unsubscribe();
  };
}
