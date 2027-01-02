// CORE-11 stage 3: one window at a time. A project chosen before Help, the report or the recovery offer's "Discard this
// saved session?" was opened may finish reading while it is open, and "Replace your route?" then came up over it: two
// dialogs, each keeping focus to itself. So App hands "Open project" the opener's question through this: while a window
// holds it, it reads as not asked, and it comes up once the last hold is over. The asker itself is untouched: the
// question, its answers and what follows are its own.
import type { ReplaceAsker } from '../shell/ReplaceQuestion';

type Question = Pick<ReplaceAsker, 'read' | 'answer' | 'subscribe'>;

/** What App is given: the question as "Open project" sees it, a window's hold on it, and a newer Open's end of it. */
export interface HeldQuestion {
  readonly question: Question;
  /** Called as a window opens; gives back the call for its close. */
  readonly hold: () => () => void;
  /** `open`, made to let an older question go, shown or waiting, as it begins; `leave` as `holdQuestion` says. */
  readonly lettingGo: <Args extends unknown[], Result>(
    open: (...args: Args) => Result, leave: (answer: () => void) => void,
  ) => (...args: Args) => Result;
}

/**
 * The page's question, made to wait for as long as anything holds it. `hold` is called as a window opens and gives back
 * the call for its close. The hold ends in a task after that call, not in it: the kit's dialog closes inside a flush
 * and only then gives focus back to its opener, which would take focus from a question that came up in the flush.
 * Holds are counted, so a window opened before that task keeps the question waiting.
 *
 * `lettingGo` is for a newer Open: the opener has then set the older ask aside, so its question would be answered to no
 * effect. It is answered "keep" in the same call as `open` begins: the older ask goes on only in a later microtask,
 * finds itself superseded, and says nothing. Where the question was showing, focus was in its window, and a newer file
 * that is refused asks nothing that would take it: so `leave` is given that answer to make, and moves focus once the
 * window has gone. A question that only waited had no focus, and `leave` is not called.
 */
export function holdQuestion(asked: Question): HeldQuestion {
  let holds = 0;
  const listeners = new Set<() => void>();
  const tell = () => {
    for (const listener of [...listeners]) listener();
  };
  const read = () => (holds > 0 ? null : asked.read());
  return {
    question: {
      read,
      answer: (replace) => {
        if (holds === 0) asked.answer(replace);
      },
      subscribe: (listener) => {
        listeners.add(listener);
        const stop = asked.subscribe(listener);
        return () => {
          listeners.delete(listener);
          stop();
        };
      },
    },
    hold: () => {
      holds += 1;
      if (holds === 1) tell();
      let over = false;
      return () => {
        if (over) return;
        over = true;
        setTimeout(() => {
          holds -= 1;
          if (holds === 0) tell();
        });
      };
    },
    lettingGo: (open, leave) => (...args) => {
      const keep = () => { asked.answer(false); };
      if (read() === null) keep();
      else leave(keep);
      return open(...args);
    },
  };
}
