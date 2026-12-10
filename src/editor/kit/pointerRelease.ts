// CORE-12, stage 3 (Codex's round 1): the end of one pointer's press on a kit control, heard on the window. Only the
// pointer that pressed ends it: another pointer's release or cancellation (a touch elsewhere during a pen's drag)
// neither enters the press's change early nor gives it up. As stage 1's route drag holds, one pointer owns a press.

/**
 * Listens on `view`, in the capture phase, for the release or the cancellation of pointer `pointerId`, and calls
 * `up` or `cancel` once, for the first of them; other pointers' events are let by. Returns the call that stops
 * listening, which the first of them makes itself before calling back.
 */
export function watchRelease(view: EventTarget, pointerId: number, up: () => void, cancel: () => void): () => void {
  // The options as an object, not `true`: Node's EventTarget, which the tests use, ignores a bare `true` on removal.
  const CAPTURE = { capture: true } as const;
  const off = () => {
    view.removeEventListener('pointerup', onUp, CAPTURE);
    view.removeEventListener('pointercancel', onCancel, CAPTURE);
  };
  const ours = (event: Event) => 'pointerId' in event && event.pointerId === pointerId;
  function onUp(event: Event) {
    if (!ours(event)) return;
    off();
    up();
  }
  function onCancel(event: Event) {
    if (!ours(event)) return;
    off();
    cancel();
  }
  view.addEventListener('pointerup', onUp, CAPTURE);
  view.addEventListener('pointercancel', onCancel, CAPTURE);
  return off;
}
