// CORE-07.A38: an open rename held for Save and both exports (kit/draft.ts, point 4). What they enter turns on whether
// its text was typed since it last read as its stop's label does, and the label may come to read so by any way: Enter
// in the stop's other rename, a save, an Undo or a Redo. So the hold hears every change the store makes, and there is
// no other place to tell it from (the landing's Codex round 4: told at a save alone, a label undone came back).
// Rename.tsx holds its rename by this, and so do the tests of what a save enters (src/editor/shell/renameRule.test.ts).
import { holdRefused } from '../kit/draft';
import type { Store } from '../store/store';
import { renameDraft, renameInStep, type OpenRename } from './listLogic';

/** An open rename as its view keeps it. */
interface HeldRename {
  /** The rename now, or null once it stands no longer. */
  readonly read: () => OpenRename | null;
  /** Changes it, by what `to` gives for the one there is. */
  readonly change: (to: (now: OpenRename) => OpenRename) => void;
  /** Enters it, as `holdRefused` asks. */
  readonly enter: () => boolean | (() => void);
  /** Its field on the page. */
  readonly input: Parameters<typeof holdRefused>[0]['input'];
}

/** Holds an open rename until the call given back is made, and keeps it in step with its stop's label meanwhile. */
export function holdRename(store: Pick<Store, 'getState' | 'subscribe'>, held: HeldRename): () => void {
  const { read, change, enter, input } = held;
  const letGo = holdRefused({
    enter,
    input,
    draft: () => {
      const rename = read();
      return rename === null ? null : renameDraft(store.getState().project, rename);
    },
  });
  const unheard = store.subscribe(() => {
    const { project } = store.getState();
    change((now) => renameInStep(project, now));
  });
  return () => {
    letGo();
    unheard();
  };
}
