// CORE-11 stage 3: a request for focus the offer makes behind an open window, or while Open has a question to ask, is
// dropped; and while the offer's own window asks, that question waits. Proved here on what the offer and the question
// read, with no page: where focus then is, is the browser's to show.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RecoveryOfferProps } from '../recovery/Offer';
import { createReplaceAsker } from '../shell/ReplaceQuestion';
import { holdQuestion } from './heldQuestion';
import { holdWhileAsking, offerBehind } from './offerBehind';

type Drawn = RecoveryOfferProps['offer'];
type State = ReturnType<Drawn['read']>;

const stand = () => {
  let state: State = { looking: false, failed: null, sessions: [], busy: null, asking: null, focus: null };
  const nothing = vi.fn();
  const listeners = new Set<() => void>();
  const asker = createReplaceAsker();
  const own: Drawn = {
    read: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    look: nothing,
    restore: nothing,
    keep: nothing,
    askDiscard: nothing,
    answerDiscard: nothing,
  };
  const { offer, behind } = offerBehind(own, asker);
  const tell = (part: Partial<State>) => {
    state = { ...state, ...part };
    for (const listener of [...listeners]) listener();
    return state;
  };
  return { own, offer, behind, tell, asker };
};

describe('the recovery offer, behind an open window', () => {
  it('is given the page’s own question: the held one, which reads null while it waits, does not compile', () => {
    const { own, asker } = stand();
    const held = holdQuestion(asker);
    held.hold();
    void asker.ask('map.zip');
    expect(asker.read()).not.toBeNull();
    expect(held.question.read()).toBeNull();
    // @ts-expect-error -- the held question has no `ask`; were it taken, `npm run typecheck` would fail on this line.
    offerBehind(own, held.question);
  });

  it('is the offer’s own state while no window is open, its requests for focus with it', () => {
    const { offer, tell } = stand();
    const told = tell({ focus: { session: 'a' } });
    expect(offer.read()).toBe(told);
  });

  it('drops a request made while a window is open, then and once it is closed', () => {
    const { offer, behind, tell } = stand();
    const before = tell({ focus: { session: 'a' } }).focus;
    const close = behind();
    tell({ focus: { session: null } });
    expect(offer.read().focus).toBe(before);
    close();
    expect(offer.read().focus).toBe(before);
    tell({ looking: true });
    expect(offer.read().focus).toBe(before);
  });

  it('drops it though nobody read the offer until the window had closed', () => {
    const { offer, behind, tell } = stand();
    const close = behind();
    tell({ focus: { session: null } });
    close();
    expect(offer.read().focus).toBeNull();
  });

  it('lets a later request through, and one made just before a window opened', () => {
    const { offer, behind, tell } = stand();
    const early = tell({ focus: { session: 'a' } }).focus;
    const close = behind();
    expect(offer.read().focus).toBe(early);
    tell({ focus: { session: 'b' } });
    close();
    const later = tell({ focus: { session: 'c' } });
    expect(offer.read()).toBe(later);
  });

  it('tells all else at once, and reads the same object while nothing changes', () => {
    const { offer, behind, tell } = stand();
    const close = behind();
    tell({ focus: { session: 'a' }, looking: true });
    const read = offer.read();
    expect(read.looking).toBe(true);
    expect(offer.read()).toBe(read);
    close();
    expect(offer.read()).toBe(read);
    tell({ looking: false });
    expect(offer.read().looking).toBe(false);
  });

  it('counts windows, and one close once', () => {
    const { offer, behind, tell } = stand();
    const first = behind();
    behind();
    first();
    first();
    tell({ focus: { session: 'a' } });
    expect(offer.read().focus).toBeNull();
  });
});

describe('the recovery offer, while Open has a question to ask', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('drops a request made while the question is shown, and lets the next through once it is answered', () => {
    const { offer, tell, asker } = stand();
    const before = tell({ focus: { session: 'a' } }).focus;
    void asker.ask('a.zip');
    tell({ focus: { session: null } });
    expect(offer.read().focus).toBe(before);
    asker.answer(false);
    expect(offer.read().focus).toBe(before);
    const later = tell({ focus: { session: 'b' } });
    expect(offer.read()).toBe(later);
  });

  it('drops one made between a window’s close and the question it kept waiting', () => {
    const { offer, behind, tell, asker } = stand();
    const { question, hold } = holdQuestion(asker);
    const release = hold();
    const close = behind();
    void asker.ask('a.zip');
    release();
    close();
    tell({ focus: { session: null } });
    expect(question.read()).toBeNull();
    expect(offer.read().focus).toBeNull();
    vi.runAllTimers();
    expect(question.read()?.name).toBe('a.zip');
    expect(offer.read().focus).toBeNull();
  });

  it('counts a request by when it was made, though nobody read the offer until later', () => {
    const { offer, tell, asker } = stand();
    const early = tell({ focus: { session: 'a' } }).focus;
    void asker.ask('a.zip');
    expect(offer.read().focus).toBe(early);
    tell({ focus: { session: 'b' } });
    asker.answer(true);
    expect(offer.read().focus).toBe(early);
  });
});

describe('a question from Open, while the offer asks about a discard', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  const asking = () => {
    const { own, offer, tell, asker } = stand();
    const held = holdQuestion(asker);
    const hold = vi.fn(held.hold);
    return { own, offer, tell, asker, question: held.question, hold };
  };

  it('waits while the offer asks, and comes up in a task after the answer, never inside it', () => {
    const { own, tell, asker, question, hold } = asking();
    holdWhileAsking(own, hold);
    tell({ asking: 'a' });
    void asker.ask('a.zip');
    vi.runAllTimers();
    expect(question.read()).toBeNull();
    tell({ asking: null });
    expect(question.read()).toBeNull();
    vi.runAllTimers();
    expect(question.read()?.name).toBe('a.zip');
  });

  it('waits where the offer was asking already, and each time it asks again', () => {
    const { own, tell, asker, question, hold } = asking();
    tell({ asking: 'a' });
    holdWhileAsking(own, hold);
    void asker.ask('a.zip');
    expect(question.read()).toBeNull();
    tell({ asking: null });
    tell({ asking: 'b' });
    vi.runAllTimers();
    expect(question.read()).toBeNull();
    tell({ asking: null });
    vi.runAllTimers();
    expect(question.read()?.name).toBe('a.zip');
  });

  it('is held once, whatever else the offer tells meanwhile', () => {
    const { own, tell, asker, question, hold } = asking();
    holdWhileAsking(own, hold);
    tell({ looking: true });
    expect(hold).not.toHaveBeenCalled();
    tell({ asking: 'a' });
    tell({ looking: false });
    tell({ failed: 'No list.' });
    expect(hold).toHaveBeenCalledTimes(1);
    void asker.ask('a.zip');
    tell({ asking: null });
    tell({ looking: true });
    vi.runAllTimers();
    expect(hold).toHaveBeenCalledTimes(1);
    expect(question.read()?.name).toBe('a.zip');
  });

  it.each(['the offer', 'Help'])('waits until both are closed where Help is open as well, %s first', (first) => {
    const { own, tell, asker, question, hold } = asking();
    holdWhileAsking(own, hold);
    tell({ asking: 'a' });
    const closeHelp = hold();
    void asker.ask('a.zip');
    const closes = [() => { tell({ asking: null }); }, closeHelp];
    if (first === 'Help') closes.reverse();
    closes[0]?.();
    vi.runAllTimers();
    expect(question.read()).toBeNull();
    closes[1]?.();
    vi.runAllTimers();
    expect(question.read()?.name).toBe('a.zip');
  });

  it('leaves the offer its own requests for focus, with no question from Open', () => {
    const { own, offer, tell, hold } = asking();
    holdWhileAsking(own, hold);
    tell({ asking: 'a' });
    const told = tell({ focus: { session: 'b' } });
    expect(offer.read()).toBe(told);
    const answered = tell({ asking: null, focus: { session: null } });
    expect(offer.read()).toBe(answered);
  });
});
