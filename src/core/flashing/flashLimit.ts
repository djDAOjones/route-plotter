// CORE-24 stage 2, part 4: the rule that limits flashing (CORE-24's contract, clauses C10, F1 to F3, F5 and F10). Given
// the cues a scene would show, it says which are shown, each in which of its forms, so that at no place do more than
// three brighten, or three darken, within one window; and it reports each cue it changed or left out, and why.
//
// 1. `cue.ts` settles the cues' details first, and the order they are taken in.
// 2. Each cue's feature makes its forms, one thing at a time, as authored first. The first that is proved, and passes
//    beside the cues already kept, is kept for good. Where none does the cue is left out whole, and weighs on no other.
// 3. What the makers give is counted against a ceiling as they give it, so a scene of any size ends. It is the work
//    that is bounded, not the time, so the same scene has the same answer on a slow machine and a fast one. What the
//    tally moves to keep its lists in order is outside those units: `keep` in `count.ts` says what it comes to.
// 4. Last, the charges of all that was kept are counted again from nothing. The tally remembers, and a fault in what it
//    remembers would be a fourth flash on the screen, so its word is not taken for the whole.
//
// It throws nothing, whatever it is given. All that is not its own is read under a guard: the scene, each maker as it
// is looked up, once a call, and each thing a maker gives, whose names must be plain text and whose proof a plain true
// or false. Two names that only look alike would be two places, each with a limit of its own, and the word "false"
// would be a proof. What the guard is for, and what it is not, is said in `cue.ts`.
//
// A charge before the scene's start is wrong: the scene has no such time, and a fourth put there could be in no window
// with the rest. Light there as the scene starts is charged from 0. The composer alone turns a feature's times into the
// scene's (C10), from stage 3, so neither a maker nor this rule does.
//
// What it cannot see: whether a maker lists its charges rightly (C9, for stages 3 and 4 to prove), and a maker that
// never gives anything, which it has no way to stop.
//
// Should this be a shared part at all (the abstraction plan, §16.1, question 7: has it two callers)? No: it has one,
// the composer, from stage 3. It stands apart for cohesion: separate limits would each pass a part of one combined
// fourth, so no feature and no output may spend the limit alone. If nothing calls it after stage 3, it goes.
import { countAfresh, createTally, type Charge, type Fourth, type Tally } from './count';
import { attempt, readCues, type Cue, type LeftOut } from './cue';

/**
 * The most things the makers may give in one call (F10). It is provisional, and measured again at stage 4. Once it is
 * spent, later cues are left out though they may have been safe: the scene goes on without them, each reported. How
 * many cues a call may be given is a limit of its own, in `cue.ts`.
 */
const CEILING = 1_000_000;

/** One thing a maker gives. Each spends one of the ceiling, those of a form that fails too. */
export type Made =
  /** A piece of a path or a picture looked at, whatever came of it. */
  | { readonly kind: 'piece' }
  /** One event at one place, for the form being made. Its cue's name is the rule's to add. */
  | ({ readonly kind: 'charge' } & Omit<Charge, 'cue'>)
  /**
   * The end of a form: what its drawing is to join, handed back untouched, and whether its charges are proved. Joins of
   * null say there is nothing to join; where there are none at all, the maker forgot them.
   */
  | { readonly kind: 'form'; readonly joins: unknown; readonly proved: boolean };

/**
 * Makes a cue's forms from its values, and from nothing else: as authored, then with the fewest gaps held, then the
 * earlier gap first (C10). That order is the maker's to keep, as the first to pass is taken. It gives each thing as it
 * is made, never a list made beforehand, or the ceiling would bound nothing.
 */
export type Maker = (values: Cue['values']) => Generator<Made, void, undefined>;

/** What a maker can show to be wrong, which leaves out its cue alone. */
type Fault = 'not-finite' | 'before-scene' | 'ends-before-start' | 'maker-failed';

/** Why a form was not kept, and where it was a fourth, that fourth. */
interface Why {
  readonly reason: LeftOut['reason'] | Fault | 'fourth' | 'unproved' | 'no-form' | 'ceiling' | 'last-count';
  readonly fourth: Fourth | null;
}

/** A cue not shown as authored: its names, what became of it, and why it could not be as authored. */
interface Report extends Omit<LeftOut, 'reason'>, Why {
  readonly change: 'softened' | 'left-out';
}

/** A cue to be shown, and how. */
interface Scheduled {
  readonly id: string;
  /** Which of its forms, counted from 1, the one as authored. */
  readonly form: number;
  /** The very thing its maker gave. */
  readonly joins: unknown;
}

/** The form a cue is kept in, its charges, and why it is not the first, if it is not. */
interface Chosen extends Omit<Scheduled, 'id'> {
  readonly charges: readonly Charge[];
  readonly softened: Why | null;
}

/** What is left of the ceiling. */
interface Allowance {
  left: number;
}

/** A copy, so that what a maker does to its own later changes nothing. Undefined is no null: it throws. */
function copySpan(span: Charge['rise']): Charge['rise'] {
  return span === null ? null : { fromMs: span.fromMs, toMs: span.toMs };
}

/** What is wrong with a span, if anything is. The count takes it that nothing is. */
function faultIn(span: Charge['rise']): Fault | null {
  if (span === null) return null;
  if (!Number.isFinite(span.fromMs) || !Number.isFinite(span.toMs)) return 'not-finite';
  if (span.fromMs < 0 || span.toMs < 0) return 'before-scene';
  return span.toMs < span.fromMs ? 'ends-before-start' : null;
}

/** Reads what a maker gave once, and keeps a copy. What its type says of it is not taken on trust. */
function readMade(made: Made): Made | Fault {
  switch (made.kind) {
    case 'piece':
      return { kind: 'piece' };
    case 'charge': {
      const event: unknown = made.event;
      const place: unknown = made.place;
      if (typeof event !== 'string' || typeof place !== 'string') return 'maker-failed';
      const rise = copySpan(made.rise);
      const fall = copySpan(made.fall);
      return faultIn(rise) ?? faultIn(fall) ?? { kind: 'charge', event, place, rise, fall };
    }
    case 'form': {
      const proved: unknown = made.proved;
      const joins: unknown = made.joins;
      return typeof proved === 'boolean' && joins !== undefined ? { kind: 'form', joins, proved } : 'maker-failed';
    }
    default:
      return 'maker-failed';
  }
}

/** Asks for one thing and spends one for it, or gives null where there is no more. A throw is a fault of that cue's. */
function ask(making: Iterator<Made, void, undefined>, allowance: Allowance): Made | Fault | null {
  try {
    const next = making.next();
    if (next.done) return null;
    allowance.left -= 1;
    return readMade(next.value);
  } catch {
    return 'maker-failed';
  }
}

/** What a cue's maker gives. The maker is called at the first asking, so that one that throws at once does so there. */
function* making(cue: Cue, maker: Maker | null): Generator<Made, void, undefined> {
  if (maker) yield* maker(cue.values);
}

/**
 * Looks up the maker of a feature, or null where it has none that can be read and called. Each is asked for once, and
 * that answer serves the whole call: what a maker does to the others then changes nothing, and two cues of one feature
 * fare alike. Each is asked for alone, so one that cannot be looked up is the fault of its own cues.
 */
function lookUp(makers: ReadonlyMap<string, Maker>): (feature: string) => Maker | null {
  const known = new Map<string, Maker | null>();
  return (feature) => {
    const before = known.get(feature);
    if (before !== undefined) return before;
    const found = attempt(() => makers.get(feature), undefined);
    const maker = typeof found === 'function' ? found : null;
    known.set(feature, maker);
    return maker;
  };
}

/**
 * Tries a cue's forms in turn beside all that is kept. Gives the first that passes, which the tally then holds, or why
 * there is none. That is why the first form failed, as it is the one the author made, unless a fault or the ceiling
 * ended the trying: then nobody knows what a later form would have come to.
 *
 * What is left is looked at before each asking, never after, so no more is made than the ceiling. A form that ends with
 * the last of it is judged like any other, and kept only if it passes.
 */
function choose(
  cue: Cue,
  made: Iterator<Made, void, undefined>,
  tally: Tally,
  allowance: Allowance,
): Chosen | Why {
  let first: Why | null = null;
  let form = 1;
  let charges: Charge[] = [];
  while (allowance.left > 0) {
    const thing = ask(made, allowance);
    if (thing === null) return first ?? { reason: 'no-form', fourth: null };
    if (typeof thing === 'string') return { reason: thing, fourth: null };
    if (thing.kind === 'charge') {
      charges.push({ cue: cue.id, event: thing.event, place: thing.place, rise: thing.rise, fall: thing.fall });
    }
    if (thing.kind !== 'form') continue;
    const fourth = thing.proved ? tally.admit(charges) : null;
    if (thing.proved && !fourth) return { form, joins: thing.joins, charges, softened: first };
    first ??= { reason: fourth ? 'fourth' : 'unproved', fourth };
    form += 1;
    charges = [];
  }
  return { reason: 'ceiling', fourth: null };
}

/** The report of one cue. */
function report(cue: Omit<LeftOut, 'reason'>, change: Report['change'], { reason, fourth }: Why): Report {
  const { id, feature, element, route, stop } = cue;
  return { id, feature, element, route, stop, change, reason, fourth };
}

/**
 * Limits what a scene shows to three flashes in any window. The same cues have the same answer in any order and however
 * often each is given, up to 1,000,000 given in all, repeated ones counted: past that none is shown, and one report
 * says so, `too-many-given`. It reads no clock, changes no cue, keeps nothing for the next call, and throws nothing:
 * what is wrong is reported.
 *
 * @param scene - The scene's cues, its makers and its window.
 * @param scene.cues - Every cue the scene would show, in any order, its times the scene's own.
 * @param scene.makers - For each feature, by its name, what makes the forms of its cues.
 * @param scene.windowMs - The window's length: `WINDOW_MS`, except in a test.
 * @returns The cues to show, in the order they were taken; and a report of every other, and of each not shown as
 *   authored: those wrong in themselves first, then the rest in that same order.
 */
export function flashLimit(scene: {
  readonly cues: readonly Cue[];
  readonly makers: ReadonlyMap<string, Maker>;
  readonly windowMs: number;
}): { readonly schedule: readonly Scheduled[]; readonly reports: readonly Report[] } {
  const makerOf = lookUp(attempt<ReadonlyMap<string, Maker>>(() => scene.makers, new Map()));
  const windowMs = attempt(() => scene.windowMs, NaN);
  const features = { has: (feature: string) => makerOf(feature) !== null };
  const read = readCues(attempt(() => scene.cues, null), features, windowMs);
  const reports = read.leftOut.map((cue) => report(cue, 'left-out', { reason: cue.reason, fourth: null }));
  // None is kept where the window is wrong, and neither count can be made in such a window.
  if (read.kept.length === 0) return { schedule: [], reports };
  const schedule: Scheduled[] = [];
  const charges: (readonly Charge[])[] = [];
  const tally = createTally(windowMs);
  const allowance: Allowance = { left: CEILING };
  for (const cue of read.kept) {
    const outcome = choose(cue, making(cue, makerOf(cue.feature)), tally, allowance);
    if ('reason' in outcome) {
      reports.push(report(cue, 'left-out', outcome));
      continue;
    }
    schedule.push({ id: cue.id, form: outcome.form, joins: outcome.joins });
    charges.push(outcome.charges);
    if (outcome.softened) reports.push(report(cue, 'softened', outcome.softened));
  }

  const fourth = countAfresh(charges.flat(), windowMs);
  if (!fourth) return { schedule, reports };
  // The tally was wrong, and so may be every reason it gave: one reason stands for all, as with a wrong window.
  const missed: Why = { reason: 'last-count', fourth };
  return { schedule: [], reports: [...read.leftOut, ...read.kept].map((cue) => report(cue, 'left-out', missed)) };
}
