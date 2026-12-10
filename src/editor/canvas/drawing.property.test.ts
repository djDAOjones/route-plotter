// CORE-06: what the drawing commands make, Save keeps and Open gives back (v3's authorable-is-loadable,
// `authorableLoadable.test.js`). Any sequence of the store's drawing commands, from a route whose stops carry labels
// and pauses, gives after every step a project that `saveProject` saves and `openProject` opens to the same project.
// Its targets are drawn from what the route holds and now and then missing. It runs unseeded, to keep exploring, and
// once more from a fixed seed, where it proves that every command made a step and, keyed by command, gave every
// refusal it can give, so it cannot pass by refusing them all or by never refusing, and that proof cannot fail by
// chance (Codex 204, Q13).
// v3's two boundary cases, ported by their meaning: a point authored outside the image loads again
// (`authorableLoadable.test.js` :232: here the coordinates' own edges), and, from `networkBudget.test.js` :132, that a
// large route takes one more point by the pen and the project reopens with it: a route of 5,000 points with 10,000
// lines, which proves that much and not v3's exact boundary (255 points taking a 256th). The
// limit (the stage plan's ruling 6; D293, D304): since CORE-13 stages 6 and 7 the file's limits (570,000 values, 12 MB of text,
// 15 MB of project.json; MB = 1,048,576 bytes) hold the full scene with every look set, measured by
// src/adapters/io/project.property.test.ts, so a scene at the model's own limits (10,000 points, 20,000 lines) is one
// the store accepts, Save keeps and Open gives back.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { decodeHeader } from '../../adapters/io/fixtures';
import type { Project } from '../../adapters/io/format';
import { openProject } from '../../adapters/io/open';
import { saveProject } from '../../adapters/io/save';
import { LIMITS } from '../../core/config/limits';
import { newLine, newPoint, newRoute, newScene, type IdSource, type Route } from '../../core/model/scene';
import type { Command } from '../store/command';
import { createStore, type Store } from '../store/store';
import * as commands from './commands';

const RUNS = 100;
const MISSING = 'missing';

/**
 * The refusals each command can give, as `command:refusal`: every target is drawn missing now and then (`at`). The
 * pen stands on the selection's last point, which the store keeps on the route, and its join swallows
 * `already-joined`; adding a point never refuses.
 */
const CAN_REFUSE = [
  'delete:no-such-point',
  'deleteLine:no-such-line',
  'direction:no-such-line',
  'duplicate:no-such-point',
  'join:already-joined',
  'join:no-such-point',
  'join:same-point',
  'kind:no-such-point',
  'leadStart:no-such-point',
  'mark:no-such-point',
  'move:no-such-point',
  'pen:no-such-point',
  'reverse:no-such-line',
  'split:no-such-line',
  'unmark:no-such-point',
];

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

/** A store holding one route: `points` stops, labelled, the first three pausing, joined by one-way lines; a start marked. */
function storeOf(points: number, lines = points - 1): Store {
  const nextId = counter('seed');
  const made = Array.from({ length: points }, (_, i) => ({
    ...newPoint(nextId, { x: (i % 100) / 100, y: 0.5, kind: 'stop' }),
    label: `Stop ${String(i)} 🙂`,
    pauseMs: i < 3 ? 250 : 0,
  }));
  const joined = Array.from({ length: Math.max(0, lines) }, (_, l) => {
    const from = made[l % points]?.id ?? '';
    const to = made[(l + 1 + Math.floor(l / points)) % points]?.id ?? '';
    return newLine(nextId, from, to);
  });
  const first = made[0]?.id ?? null;
  const marks = first === null ? [] : [{ point: first, end: 'start' as const }];
  const route: Route = { ...newRoute(nextId), points: made, lines: joined, marks, leadStart: first };
  const project: Project = { scene: { ...newScene(nextId), routes: [route] }, images: [] };
  return createStore({ project, nextId: counter('new') });
}

const routeIn = (store: Store): Route => {
  const route = store.getState().project.scene.routes[0];
  if (route === undefined) throw new Error('no route');
  return route;
};

/** The project saved and opened again, or why either refused. */
async function reopened(project: Project) {
  const saved = await saveProject(project, decodeHeader);
  if (!saved.ok) return saved;
  return openProject(saved.bytes, decodeHeader);
}

/** Something the route holds, by its place in the list (wrapped), or, now and then, an id it does not hold. */
const at = fc.oneof(
  { arbitrary: fc.nat(30), weight: 8 },
  { arbitrary: fc.constant(MISSING), weight: 2 },
);
const ats = fc.array(at, { maxLength: 3 });
const coordinateOf = fc.oneof(
  fc.constantFrom(LIMITS.coordinateMin, LIMITS.coordinateMax),
  fc.double({ min: LIMITS.coordinateMin, max: LIMITS.coordinateMax, noNaN: true }).map((value) => value + 0),
);
const placeOf = fc.record({ x: coordinateOf, y: coordinateOf, kind: fc.constantFrom('stop' as const, 'bend' as const) });
const shiftOf = fc.oneof(fc.constant(0), fc.double({ min: -1, max: 1, noNaN: true }).map((value) => value + 0));
const endOf = fc.constantFrom('start' as const, 'end' as const);

const intentOf = fc.oneof(
  fc.record({ c: fc.constant('add' as const), place: placeOf }),
  fc.record({ c: fc.constant('pen' as const), target: fc.oneof(fc.record({ place: placeOf }), fc.record({ point: at })) }),
  fc.record({ c: fc.constant('join' as const), from: at, to: at }),
  fc.record({ c: fc.constant('direction' as const), line: at, to: fc.constantFrom('one way' as const, 'both ways' as const) }),
  fc.record({ c: fc.constant('reverse' as const), line: at }),
  fc.record({ c: fc.constant('leadStart' as const), point: at }),
  fc.record({ c: fc.constant('mark' as const), point: at, end: endOf }),
  fc.record({ c: fc.constant('unmark' as const), point: at, end: endOf }),
  fc.record({ c: fc.constant('kind' as const), point: at, kind: fc.constantFrom('stop' as const, 'bend' as const) }),
  fc.record({ c: fc.constant('delete' as const), points: ats }),
  fc.record({ c: fc.constant('deleteLine' as const), line: at }),
  fc.record({ c: fc.constant('split' as const), line: at, place: placeOf }),
  fc.record({ c: fc.constant('move' as const), points: ats, dx: shiftOf, dy: shiftOf }),
  fc.record({ c: fc.constant('duplicate' as const), points: ats }),
);
type Intent = typeof intentOf extends fc.Arbitrary<infer T> ? T : never;

const idAt = (items: readonly { readonly id: string }[], i: number | typeof MISSING) =>
  i === MISSING ? MISSING : (items[i % Math.max(1, items.length)]?.id ?? MISSING);

/** The store's command for `intent`, its targets taken from what the route holds now. */
function commandFor(store: Store, intent: Intent): Command {
  const route = routeIn(store);
  const point = (i: number | typeof MISSING) => idAt(route.points, i);
  const line = (i: number | typeof MISSING) => idAt(route.lines, i);
  const r = route.id;
  switch (intent.c) {
    case 'add':
      return commands.addPoint(r, intent.place);
    case 'pen': {
      const pen = store.getState().selection.points.at(-1) ?? null;
      const { target } = intent;
      return commands.penStep(r, pen, 'place' in target ? target : { point: point(target.point) });
    }
    case 'join':
      return commands.joinPoints(r, point(intent.from), point(intent.to));
    case 'direction':
      return commands.setDirection(r, line(intent.line), intent.to);
    case 'reverse':
      return commands.reverseLine(r, line(intent.line));
    case 'leadStart':
      return commands.setLeadStart(r, point(intent.point));
    case 'mark':
      return commands.markPoint(r, point(intent.point), intent.end);
    case 'unmark':
      return commands.unmarkPoint(r, point(intent.point), intent.end);
    case 'kind':
      return commands.setKind(r, point(intent.point), intent.kind);
    case 'delete':
      return commands.deletePoints(r, intent.points.map(point));
    case 'deleteLine':
      return commands.deleteLine(r, line(intent.line));
    case 'split':
      return commands.splitLine(r, line(intent.line), intent.place);
    case 'move':
      return commands.movePoints(r, intent.points.map(point), intent.dx, intent.dy);
    case 'duplicate':
      return commands.duplicatePoints(r, intent.points.map(point));
  }
}

/** Every drawing command the property draws, sorted: each must step at least once in the seeded run. */
const COMMANDS: Intent['c'][] = [
  'add',
  'delete',
  'deleteLine',
  'direction',
  'duplicate',
  'join',
  'kind',
  'leadStart',
  'mark',
  'move',
  'pen',
  'reverse',
  'split',
  'unmark',
];

/**
 * A seed whose 100 runs step all of `COMMANDS` and meet all of `CAN_REFUSE`. Measured on fast-check 4.10.2 (pure-rand 8.4.2), seeds 1 to
 * 1,000: 996 cover both, 4 do not (684, 909 and 972 never meet `pen:no-such-point`; 814 steps 13 commands), so an
 * unseeded run would fail these claims about once in 250.
 */
const COVERAGE_SEED = 1;

/**
 * The property: any sequence of drawing commands gives, after every step, a project that saves and opens the same.
 * Returns which commands made a step and which `command:refusal` pairs occurred, over all its runs.
 */
async function roundTrips(parameters: fc.Parameters<[Intent[]]>) {
  const stepped = new Set<Intent['c']>();
  const refused = new Set<string>();
  await fc.assert(
    fc.asyncProperty(fc.array(intentOf, { minLength: 1, maxLength: 20, size: 'max' }), async (intents) => {
      const store = storeOf(4);
      for (const intent of intents) {
        const outcome = store.dispatch(commandFor(store, intent));
        if (outcome.ok && outcome.changed) stepped.add(intent.c);
        if (!outcome.ok && outcome.refusal.why === 'refused-edit') refused.add(`${intent.c}:${outcome.refusal.refusal.refused}`);
        const { project } = store.getState();
        expect(await reopened(project)).toEqual({ ok: true, project });
      }
    }),
    parameters,
  );
  return { stepped, refused };
}

describe('what the drawing commands make, Save keeps and Open gives back', () => {
  it('any sequence of drawing commands gives, after every step, a project that saves and opens the same', async () => {
    // Unseeded: new sequences every run, so the round trip keeps exploring. What it covered is not asserted here,
    // since nothing guarantees a given random run steps every command or meets every refusal (Codex 204, Q13).
    await roundTrips({ numRuns: RUNS });
  });

  it(`from fast-check's seed ${String(COVERAGE_SEED)}, the same property steps every command and meets every refusal it can give`, async () => {
    // Fixed seed, so these two claims cannot fail by chance. The seed's sequences change only when the generators above
    // are edited or when fast-check or its pure-rand moves (both held by package-lock.json). If either claim fails
    // here, first find whether the command or refusal can still happen at all; only if it can, pick a seed that covers.
    const { stepped, refused } = await roundTrips({ numRuns: RUNS, seed: COVERAGE_SEED });
    // Every command made a step at least once, so the property cannot pass by refusing them all.
    expect([...stepped].sort()).toEqual(COMMANDS);
    // Keyed by command: one command's `no-such-line` cannot stand in for another that never refused (Codex, CORE-06 list 5).
    expect([...refused].sort()).toEqual(CAN_REFUSE);
  });

  it('a point at the coordinates’ edges, outside the image, saves and opens again (v3 authorableLoadable :232)', async () => {
    const store = storeOf(2);
    for (const place of [
      { x: LIMITS.coordinateMin, y: LIMITS.coordinateMax, kind: 'stop' as const },
      { x: LIMITS.coordinateMax, y: LIMITS.coordinateMin, kind: 'bend' as const },
    ])
      expect(store.dispatch(commands.penStep(routeIn(store).id, null, { place })).ok).toBe(true);
    const { project } = store.getState();
    expect(routeIn(store).points.slice(-2).map((p) => [p.x, p.y])).toEqual([
      [LIMITS.coordinateMin, LIMITS.coordinateMax],
      [LIMITS.coordinateMax, LIMITS.coordinateMin],
    ]);
    expect(await reopened(project)).toEqual({ ok: true, project });
  });

  // Ported from v3's networkBudget :132 by its meaning only: a large route takes one more point and reopens. It does not
  // test v3's exact boundary (255 points taking a 256th): v4's limits differ (the header above).
  it('a large route, 5,000 points with 10,000 lines, takes one more by the pen, and reopens with it (not v3’s 255 to 256 boundary)', async () => {
    const store = storeOf(5_000, 10_000);
    const last = routeIn(store).points.at(-1)?.id ?? null;
    expect(store.dispatch(commands.penStep(routeIn(store).id, last, { place: { x: 0.5, y: 0.9, kind: 'stop' } }))).toEqual({
      ok: true,
      changed: true,
    });
    expect(routeIn(store).points).toHaveLength(5_001);
    expect(routeIn(store).lines).toHaveLength(10_001);
    const { project } = store.getState();
    expect(await reopened(project)).toEqual({ ok: true, project });
  });

  it('a route at the model’s own limits takes a command, which the store accepts, Save keeps and Open gives back', async () => {
    const store = storeOf(LIMITS.points, LIMITS.lines);
    const route = routeIn(store);
    expect(store.dispatch(commands.setKind(route.id, route.points[1]?.id ?? '', 'bend'))).toEqual({ ok: true, changed: true });
    // Since CORE-13 stage 6 (D304) the full scene saves: 411,399 values, inside Open's 570,000.
    const saved = await saveProject(store.getState().project, decodeHeader);
    expect(saved.ok).toBe(true);
    if (saved.ok) expect(await openProject(saved.bytes, decodeHeader)).toEqual({ ok: true, project: store.getState().project });
    // About 2.6 s alone; under several lanes at once it passed Vitest's 5 s default by chance only (TST-18).
  }, 60_000);
});
