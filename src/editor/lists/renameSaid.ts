// CORE-08 (wishes CORE-08.5 and CORE-12.28): what the points list says of renaming a stop, by the rule of the kit's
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

/** The points list's voice for renaming: each call says what one answer did, or takes back what no longer holds. */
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

/** Makes the points list's rename teller over the page's one queue. */
export function createRenameTeller(announce: Announce, withdraw?: Withdraw): RenameTeller {
  const { takeBack, tell } = createTeller(announce, withdraw);
  /** The refusals told of the open rename, each the key it was told under. */
  const refusals = new Set<string>();
  const say = (words: string) => {
    takeBack(words, true);
    tell(words);
  };
  const closed = () => {
    for (const words of refusals) takeBack(words);
    refusals.clear();
  };
  const refuse = (words: string) => {
    refusals.add(words);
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
