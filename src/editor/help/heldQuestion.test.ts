// CORE-11 stage 3: "Replace your route?" waits while Help or the report is open. Proved here on the page's own asker,
// with no page: that the question then comes up with focus on "Keep my route" is the browser's to show.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReplaceAsker } from '../shell/ReplaceQuestion';
import { holdQuestion } from './heldQuestion';

const stand = () => {
  const asker = createReplaceAsker();
  const { question, hold, lettingGo } = holdQuestion(asker);
  const told = vi.fn();
  const stop = question.subscribe(told);
  return { asker, question, hold, lettingGo, told, stop };
};

describe('the question about replacing the route, while another window is open', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('is the asker’s own while nothing is open: shown at once, the same at each read, and answered', async () => {
    const { asker, question, told } = stand();
    const answer = asker.ask('a.zip');
    expect(told).toHaveBeenCalledTimes(1);
    expect(question.read()).toBe(asker.read());
    expect(question.read()?.name).toBe('a.zip');
    question.answer(true);
    expect(await answer).toBe(true);
    expect(question.read()).toBeNull();
  });

  it('waits while a window is open, and nothing can answer it unseen', () => {
    const { asker, question, hold } = stand();
    hold();
    void asker.ask('a.zip');
    vi.runAllTimers();
    expect(question.read()).toBeNull();
    question.answer(true);
    question.answer(false);
    expect(asker.read()?.name).toBe('a.zip');
  });

  it('comes up once the window has closed, in a task after the close and never inside it', async () => {
    const { asker, question, hold, told } = stand();
    const release = hold();
    const answer = asker.ask('a.zip');
    told.mockClear();
    release();
    await Promise.resolve();
    expect(question.read()).toBeNull();
    expect(told).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(told).toHaveBeenCalledTimes(1);
    expect(question.read()).toBe(asker.read());
    question.answer(false);
    expect(await answer).toBe(false);
  });

  it('goes on waiting when another window opens before that task, and one close counts once', () => {
    const { asker, question, hold } = stand();
    const first = hold();
    void asker.ask('a.zip');
    first();
    const second = hold();
    first();
    vi.runAllTimers();
    expect(question.read()).toBeNull();
    second();
    vi.runAllTimers();
    expect(question.read()?.name).toBe('a.zip');
  });

  it('steps back, and says so, should a window open over it', () => {
    const { asker, question, hold, told } = stand();
    void asker.ask('a.zip');
    told.mockClear();
    hold();
    expect(told).toHaveBeenCalledTimes(1);
    expect(question.read()).toBeNull();
  });

  it('tells a listener that has stopped nothing more, from the asker or from a close', () => {
    const { asker, hold, told, stop } = stand();
    const release = hold();
    told.mockClear();
    stop();
    void asker.ask('a.zip');
    release();
    vi.runAllTimers();
    expect(told).not.toHaveBeenCalled();
  });
});

describe('a question nobody asks any more', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  /** An opener that sets an older ask aside as openLogic.ts does, `asked` counted as each Open begins. */
  const standOpener = () => {
    const { asker, ...held } = stand();
    let asked = 0;
    const said: string[] = [];
    const leave = vi.fn((answer: () => void) => { answer(); });
    const openFile = held.lettingGo(async (name: string, good: boolean): Promise<string> => {
      asked += 1;
      const mine = asked;
      await Promise.resolve();
      if (!good) return 'refused';
      const replace = await asker.ask(name);
      if (mine !== asked) return 'superseded';
      said.push(replace ? 'Project opened' : 'Open cancelled');
      return replace ? 'opened' : 'cancelled';
    }, leave);
    return { ...held, asker, openFile, said, leave };
  };

  it('goes from behind a window as a newer Open begins, and stays gone where that file is refused', async () => {
    const { asker, question, hold, openFile, said } = standOpener();
    const release = hold();
    const first = openFile('a.zip', true);
    await Promise.resolve();
    expect(asker.read()?.name).toBe('a.zip');
    const second = openFile('b.zip', false);
    expect(asker.read()).toBeNull();
    expect(await second).toBe('refused');
    release();
    vi.runAllTimers();
    expect(question.read()).toBeNull();
    expect(await first).toBe('superseded');
    expect(said).toEqual([]);
  });

  it('goes from the page where it is shown, which is told, and the newer file’s own question then comes', async () => {
    const { question, openFile, said, told } = standOpener();
    const first = openFile('a.zip', true);
    await Promise.resolve();
    expect(question.read()?.name).toBe('a.zip');
    told.mockClear();
    const second = openFile('b.zip', true);
    expect(told).toHaveBeenCalledTimes(1);
    expect(question.read()).toBeNull();
    await Promise.resolve();
    expect(question.read()?.name).toBe('b.zip');
    question.answer(true);
    expect([await first, await second]).toEqual(['superseded', 'opened']);
    expect(said).toEqual(['Project opened']);
  });

  it('asks for focus to be moved where it was showing, its going in hand, as the newer Open begins', async () => {
    const { asker, question, openFile, leave } = standOpener();
    const first = openFile('a.zip', true);
    await Promise.resolve();
    expect(leave, 'no question was showing').not.toHaveBeenCalled();
    const seen: (string | undefined)[] = [];
    leave.mockImplementationOnce((answer) => {
      seen.push(question.read()?.name);
      answer();
      seen.push(question.read()?.name);
    });
    const second = openFile('b.zip', false);
    expect(leave).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(['a.zip', undefined]);
    expect(await second).toBe('refused');
    expect(await first).toBe('superseded');
    expect(asker.read()).toBeNull();
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('asks for no focus where it only waited behind a window', async () => {
    const { asker, hold, openFile, leave } = standOpener();
    hold();
    const first = openFile('a.zip', true);
    await Promise.resolve();
    const second = openFile('b.zip', false);
    expect(asker.read()).toBeNull();
    expect([await first, await second]).toEqual(['superseded', 'refused']);
    expect(leave).not.toHaveBeenCalled();
  });
});
