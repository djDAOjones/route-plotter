// CORE-08 (wishes CORE-08.5 and CORE-12.28): what is said of renaming a stop, by the rule of the kit's
// `createTeller` (kit/announce.ts), so the last heard of it is never at odds with what the last answer did (4.1.3).
// Said as routine messages, a refusal was pushed out unheard by three more, its text only shown under the field.
//
// 1. Each is said must-hear and last in the queue, the same words still waiting, or still showing, taken back first.
// 2. A refusal is of the rename open. What still waits of one is taken back once that rename is entered, refused again
//    or closed (Escape, Cancel rename, another route chosen, another project opened, its stop gone): it says to
//    shorten a text, or to finish a rename, that is no longer there.
// 3. "Stop renamed", and that a bend has no label, stay true of their own point, so nothing but the same words takes
//    them back.
// 4. A refused text put right and not yet entered leaves its refusal waiting: the label is still the old one, and the
//    refusal says to press Enter again.
// 5. The list and the outline may each hold a rename (CORE-07 stage 6), each with its own teller over the one queue,
//    and be refused in the same words. The queue holds one copy, known by its words, so each refusal is kept with the
//    tellers whose open rename it is still of, and is taken back only once the last of those has gone.
// renameHeard.test.ts walks them; Rename.tsx calls them, `closed` as the open rename goes.
import { createTeller, type Announce, type Withdraw } from '../kit/announce';
import type { enterRename, OpenRename } from './listLogic';

/** The words of a rename's answers, but for a refused label's own problem (listLogic.ts). */
export const RENAME_WORDS = Object.freeze({
  renamed: 'Stop renamed',
  /** The store refused it, and the label is not why. */
  refused: 'Could not rename the stop: try again, or press Undo if something changed.',
  noLabel: 'A bend has no label. Make it a stop to give it one.',
  /** Another stop's rename is asked for while `name`'s is open with a text not entered. */
  unfinished: (name: string) =>
    `Finish renaming ${name} first: Enter saves it; Escape or Cancel rename leaves it as it was.`,
});

/** One rename's voice, the points list's or the outline's: each call says what one answer did, or takes back what no
 *  longer holds. */
interface RenameTeller {
  /**
   * What entering `rename` did. A refusal is said each time at Enter; at a save (`atSave`) only when it is not the one
   * already shown, as a number field says its own. A label left as it was says nothing.
   */
  entered(answer: ReturnType<typeof enterRename>, rename: OpenRename, atSave: boolean): void;
  /** Another stop's rename asked for while the one of the stop called `name` is unfinished. */
  unfinished(name: string): void;
  /** A rename asked for on a bend. */
  noLabel(): void;
  /** The open rename has gone, however it went. */
  closed(): void;
}

/** For each page's queue, by its `announce`: each refusal told, and the open renames it is still of (point 5). */
const refusedOn = new WeakMap<Announce, Map<string, Set<object>>>();

/** Makes a rename's teller, the points list's or the outline's, over the page's one queue. */
export function createRenameTeller(announce: Announce, withdraw?: Withdraw): RenameTeller {
  const { takeBack, tell } = createTeller(announce, withdraw);
  const refusals = refusedOn.get(announce) ?? new Map<string, Set<object>>();
  refusedOn.set(announce, refusals);
  /** This teller's own open rename, among those a refusal is of. */
  const mine = {};
  const say = (words: string) => {
    takeBack(words, true);
    tell(words);
  };
  const closed = () => {
    for (const [words, of] of refusals) {
      if (!of.delete(mine) || of.size > 0) continue;
      refusals.delete(words);
      takeBack(words);
    }
  };
  const refuse = (words: string) => {
    refusals.set(words, (refusals.get(words) ?? new Set()).add(mine));
    say(words);
  };
  return {
    entered: (answer, rename, atSave) => {
      if (answer.ok) {
        closed();
        if (answer.changed) say(RENAME_WORDS.renamed);
        return;
      }
      const { problem } = answer.rename;
      if (atSave && problem !== null && problem === rename.problem) return;
      closed();
      refuse(problem ?? RENAME_WORDS.refused);
    },
    unfinished: (name) => {
      refuse(RENAME_WORDS.unfinished(name));
    },
    noLabel: () => {
      say(RENAME_WORDS.noLabel);
    },
    closed,
  };
}
