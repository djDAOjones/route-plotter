// CORE-09 stage 3: autosave's problem drawn (Notice.tsx) and said once (noticeLogic.ts), on the real autosave over the
// editor's real store, with a stand-in recovery whose writes answer as each test says and a timer moved by hand. What
// contrast, forced colours and a screen reader really do is the page's to prove once the notice is mounted.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RECOVERY_WORDS, type Recovery } from '../../adapters/storage/recovery';
import { newRoute, newScene, type IdSource } from '../../core/model/scene';
import { setSceneSetting } from '../store/command';
import { createStore } from '../store/store';
import { AUTOSAVE_DELAY, AUTOSAVE_WORDS, startAutosave } from './autosave';
import { AutosaveNotice } from './Notice';
import { NOTICE_WORDS, sayAutosaveProblems } from './noticeLogic';

type Answer = Awaited<ReturnType<Recovery['write']>>;

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A write the browser's storage rejects, as recovery's write rejects when a put is refused. */
const REJECTS = 'rejects';

/**
 * A tab's editor and its autosave over a stand-in recovery: `start` answers `started`; each write answers the next of
 * `answers` (a rejection for `REJECTS`), ok once none is left. `announce` notes what it is asked to say.
 */
function editor({ started = { ok: true } }: { readonly started?: Answer } = {}) {
  const answers: (Answer | typeof REJECTS)[] = [];
  const recovery: Recovery = {
    start: () => Promise.resolve(started),
    write: () => {
      const answer = answers.shift() ?? { ok: true };
      return answer === REJECTS ? Promise.reject(new Error('QuotaExceededError')) : Promise.resolve(answer);
    },
    offers: () => Promise.resolve([]),
    restore: () => Promise.resolve({ ok: false, message: RECOVERY_WORDS.missing }),
    discard: () => Promise.resolve({ ok: true }),
    stop: () => Promise.resolve(),
  };
  const seed = counter('seed');
  const store = createStore({
    project: { scene: { ...newScene(seed), routes: [newRoute(seed)] }, images: [] },
    nextId: counter('new'),
  });
  const due = new Map<number, () => void>();
  let next = 0;
  const timer = {
    set: (call: () => void) => {
      due.set((next += 1), call);
      return next;
    },
    clear: (handle: number) => {
      due.delete(handle);
    },
  };
  const autosave = startAutosave({ store, recovery, id: 'tab-a', now: () => 1, timer, delay: AUTOSAVE_DELAY });
  const announce = vi.fn();
  let hold = 1_000;
  /** One step, its write made (the delay run by hand) and landed, answering `answer`. */
  const step = async (answer?: Answer | typeof REJECTS) => {
    if (answer !== undefined) answers.push(answer);
    store.dispatch(setSceneSetting('clock', 'holdAtEndMs', (hold += 100)));
    for (const [handle, call] of [...due]) {
      due.delete(handle);
      call();
    }
    // `still` settles once every write before it has landed and its answer has been heard.
    await autosave.still(() => Promise.resolve());
  };
  const draw = () => renderToStaticMarkup(createElement(AutosaveNotice, { autosave }));
  /** Each problem said, in turn, with how it was said. */
  const said = () => announce.mock.calls;
  return { autosave, announce, step, draw, said };
}

const REFUSED = AUTOSAVE_WORDS.failed(AUTOSAVE_WORDS.writeRefused);
const NO_SESSION = AUTOSAVE_WORDS.failed(RECOVERY_WORDS.noSession);
const MUST_HEAR = ['assertive', { essential: true }];

describe('autosave’s problem, drawn and said once', () => {
  it(
    'shown: a problem is drawn with its words, as text, in no live region and with no close; no problem, nothing',
    async () => {
      const { autosave, step, draw } = editor();
      expect(draw()).toBe('');
      await step({ ok: false, message: 'Refused <b>here</b>.' });
      const html = draw();
      expect(html).toContain('cds--inline-notification--error');
      // Not Carbon's low-contrast variant: the house's 7:1 is worked on the inverse box (Notice.tsx point 5).
      expect(html).not.toContain('low-contrast');
      expect(html).toContain(NOTICE_WORDS.title);
      expect(html).toContain(AUTOSAVE_WORDS.failed('Refused &lt;b&gt;here&lt;/b&gt;.'));
      expect(html).not.toContain('<b>');
      expect(html).toMatch(new RegExp(`<title>${NOTICE_WORDS.error}</title>`));
      // The box is a plain div: no role of its own; the only role inside is the icon's "img".
      expect(html).toMatch(/^<div class="[^"]*">/);
      expect(html).not.toMatch(/role="(status|alert|log)"|aria-live|<button/);
      await step();
      expect(draw()).toBe('');
      const taken = editor({ started: { ok: false, message: RECOVERY_WORDS.sessionTaken } });
      await vi.waitFor(() => { expect(taken.autosave.read().problem).not.toBeNull(); });
      expect(taken.draw()).toContain(AUTOSAVE_WORDS.notKept(RECOVERY_WORDS.sessionTaken));
      await autosave.stop();
      await taken.autosave.stop();
    },
  );

  it(
    'said once: when it appears, must-hear, ' +
      'and not again on a further failed write with the same words nor on a change of `changed` alone',
    async () => {
      const { autosave, announce, step, said } = editor();
      const stop = sayAutosaveProblems({ autosave, announce });
      expect(said()).toEqual([]);
      await step(REJECTS);
      expect(autosave.read().problem).toBe(REFUSED);
      expect(said()).toEqual([[REFUSED, ...MUST_HEAR]]);
      await step(REJECTS);
      await step(REJECTS);
      expect(autosave.read().problem).toBe(REFUSED);
      // A listener is called for the mark alone: cleared by a save to file, set again by a step.
      autosave.saved();
      expect(autosave.read()).toEqual({ changed: false, problem: REFUSED });
      await step(REJECTS);
      expect(autosave.read()).toEqual({ changed: true, problem: REFUSED });
      expect(said()).toEqual([[REFUSED, ...MUST_HEAR]]);
      stop();
      await autosave.stop();
    },
  );

  it('a problem already standing when the saying starts is said at once, once', async () => {
    const { autosave, announce, step, said } = editor({ started: { ok: false, message: RECOVERY_WORDS.sessionTaken } });
    await vi.waitFor(() => {
      expect(autosave.read().problem).toBe(AUTOSAVE_WORDS.notKept(RECOVERY_WORDS.sessionTaken));
    });
    const stop = sayAutosaveProblems({ autosave, announce });
    expect(said()).toEqual([[AUTOSAVE_WORDS.notKept(RECOVERY_WORDS.sessionTaken), ...MUST_HEAR]]);
    await step();
    expect(said()).toHaveLength(1);
    stop();
    await autosave.stop();
  });

  it('cleared: a later write that lands clears it, the drawing goes, and nothing more is said', async () => {
    const { autosave, announce, step, draw, said } = editor();
    const stop = sayAutosaveProblems({ autosave, announce });
    await step(REJECTS);
    expect(draw()).toContain(REFUSED);
    await step();
    expect(autosave.read().problem).toBeNull();
    expect(draw()).toBe('');
    await step();
    expect(said()).toEqual([[REFUSED, ...MUST_HEAR]]);
    stop();
    await autosave.stop();
  });

  it(
    'a different problem replacing it is said; the same words cleared and back again are said again; ' +
      'nothing is said once stopped',
    async () => {
      const { autosave, announce, step, draw, said } = editor();
      const stop = sayAutosaveProblems({ autosave, announce });
      await step(REJECTS);
      await step({ ok: false, message: RECOVERY_WORDS.noSession });
      expect(draw()).toContain(NO_SESSION);
      expect(draw()).not.toContain(REFUSED);
      await step();
      await step({ ok: false, message: RECOVERY_WORDS.noSession });
      expect(said()).toEqual([[REFUSED, ...MUST_HEAR], [NO_SESSION, ...MUST_HEAR], [NO_SESSION, ...MUST_HEAR]]);
      stop();
      await step();
      await step(REJECTS);
      expect(autosave.read().problem).toBe(REFUSED);
      expect(said()).toHaveLength(3);
      await autosave.stop();
    },
  );

  it(
    'a queue that throws stops nothing: no throw out, said once, not asked again for the same words, ' +
      'and stop still stops',
    async () => {
      const { autosave, step } = editor();
      await step(REJECTS);
      const announce = vi.fn(() => {
        throw new Error('the queue broke');
      });
      let stop: () => void = () => undefined;
      expect(() => {
        stop = sayAutosaveProblems({ autosave, announce });
      }).not.toThrow();
      expect(announce).toHaveBeenCalledTimes(1);
      autosave.saved();
      await step(REJECTS);
      expect(announce).toHaveBeenCalledTimes(1);
      stop();
      await step();
      await step(REJECTS);
      expect(autosave.read().problem).toBe(REFUSED);
      expect(announce).toHaveBeenCalledTimes(1);
      await autosave.stop();
    },
  );

  it('stopped by a listener autosave tells first, nothing is said for the problem that call tells of', async () => {
    const { autosave, announce, step, said } = editor();
    let stop: () => void = () => undefined;
    autosave.subscribe(() => {
      if (autosave.read().problem !== null) stop();
    });
    stop = sayAutosaveProblems({ autosave, announce });
    await step(REJECTS);
    expect(autosave.read().problem).toBe(REFUSED);
    expect(said()).toEqual([]);
    await autosave.stop();
  });
});
