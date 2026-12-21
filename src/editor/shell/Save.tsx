// CORE-07 stage 2: Save's control, its notice of the preview, and its busy line and refusal, drawn from the saver
// (saveLogic.ts) and from nothing else. v3's "File" menu held "Save project" beside "Open project"; v4's header has the
// buttons alone, so Save stands after Open, before Help.
//
// Its claim (what the markup and the saver's tests show; what a press, a download and focus really do is the page's
// to prove, tests/a11y/project.mjs):
// 1. `SaveButton` draws one Carbon button `id="save-project"`, named by its word, "Save project" (v3's), the same kind
//    as Open's, never disabled (a press while a save is under way does nothing: the saver's point 1). A press asks
//    the saver for one save.
// 2. Beside it, `SAVE_NOTICE` (io's words.ts: "Shown wherever the editor offers Save", PLAN-7, D82), as text, and the
//    button is described by it (`aria-describedby`), so it is read with the button as well as seen beside it.
// 3. `SaveNotice` draws nothing at all at rest. While a save is under way, one line, Carbon's `InlineLoading`,
//    "Saving project…" (v3's), in a polite live region, as Open's busy line. With a refusal held, Carbon's
//    `InlineNotification`, kind "error", `role="alert"`, titled "Could not save the project", its words the refusal's
//    `message` exactly as held, one close button named "Close" handed `saver.dismiss`; it never closes or hides itself
//    (Carbon's own closing refused). Its icon is named "Error". It carries Open's refusal class (`open-notice`), so it is
//    drawn as that refusal is when colours are forced (DEF-102, frameLook.css).
// 4. How it is spoken: the save itself through the queue (saveLogic.ts's point 6); a refusal by its own alert, never
//    through the queue as well; the busy line by its polite region.
// 5. Each is drawn from the saver's state by `useSyncExternalStore`, the same `read` for the server's render, so Node
//    draws them; every word is in `SAVE_WORDS` or io's `SAVE_NOTICE`.
import { Button, InlineLoading, InlineNotification } from '@carbon/react';
import { useSyncExternalStore } from 'react';
import { SAVE_NOTICE } from '../../adapters/io/words';
import { SAVE_WORDS, type Saver } from './saveLogic';

/** The button's id: the page's key and focus find it by it. */
export const SAVE_ID = 'save-project';
/** The preview notice's id: the button's description. */
const NOTICE_ID = 'save-notice';
/** Open's refusal class: the same forced-colour pairs (DEF-102). */
const REFUSAL_CLASS = 'open-notice';

export interface SaveProps {
  /** The page's one saver, made by the session. */
  readonly saver: Pick<Saver, 'read' | 'subscribe' | 'save' | 'dismiss'>;
}

/** "Save project": a button that saves the project to a new file, with the preview's notice beside it. */
export function SaveButton({ saver }: SaveProps) {
  return (
    <>
      <Button
        id={SAVE_ID}
        aria-describedby={NOTICE_ID}
        onClick={() => {
          void saver.save();
        }}
      >
        {SAVE_WORDS.button}
      </Button>
      <p id={NOTICE_ID} className="save-notice">
        {SAVE_NOTICE}
      </p>
    </>
  );
}

/** What the saver holds, shown: nothing at rest, a busy line while saving, a refusal until it is closed. */
export function SaveNotice({ saver }: SaveProps) {
  const { saving, refusal } = useSyncExternalStore(saver.subscribe, saver.read, saver.read);
  if (saving) return <InlineLoading description={SAVE_WORDS.saving} aria-live="polite" />;
  if (refusal === null) return null;
  return (
    <InlineNotification
      className={REFUSAL_CLASS}
      kind="error"
      role="alert"
      title={SAVE_WORDS.refused}
      subtitle={refusal.message}
      aria-label={SAVE_WORDS.close}
      statusIconDescription={SAVE_WORDS.error}
      onClose={() => {
        saver.dismiss();
        return false;
      }}
    />
  );
}
