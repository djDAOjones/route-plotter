// A stand-in for the browser's animation frames, for tests only: the transport is handed its frame source (rule 6, and
// INTAKE.18: no test relies on a real animation frame), so every test that runs a transport needs one it can run by
// hand. It sits beside `FrameSource`, in the player, because the player's tests and the editor's may both reach it here.
import type { FrameSource } from './transport';

/** A frame source a test runs by hand: `run` calls the frames booked now, at the time it is given. */
export function handMade() {
  let next = 0;
  const booked = new Map<number, (timeMs: number) => void>();
  const source: FrameSource<number> = {
    request: (callback) => {
      next += 1;
      booked.set(next, callback);
      return next;
    },
    cancel: (handle) => {
      booked.delete(handle);
    },
  };
  return {
    source,
    booked: () => booked.size,
    run(timeMs: number) {
      const due = [...booked.values()];
      booked.clear();
      for (const callback of due) callback(timeMs);
    },
  };
}
