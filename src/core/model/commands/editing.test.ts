// CORE-06: the route's editing half. Deleting a point is tested shape by shape (D229, the owner's "Depends on shape"):
// a point between one line in and one line out closes up, keeping the line that reached it; every other shape takes
// the point's lines with it. v3's `networkEdit.test.js` :600 (a deleted node cascades its edges) is ported; its pen
// and selection are the store's (commands.test.ts). Inserting on a line ports v3's DEF-22 pin
// (`branchAuthoring.test.js` :455 to :490) as the walk; moving and duplicating port v3's nudge and Duplicate in
// behaviour, the page keeping their sizes and clamps. Every result is checked inside a scene by `checkScene`.
import { describe, expect, it } from 'vitest';
import { checkScene, newRoute, newScene, type IdSource, type Route } from '../scene';
import { leadWalk } from '../../timing/walk';
import { DUPLICATE_OFFSET, deleteLine, deletePoints, duplicatePoints, movePoints, placePoints, splitLine } from './editing';
import { isRefusal, type EditRefusal } from './graph';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}${String((n += 1))}`;
}

function frozen<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const inner of Object.values(value)) frozen(inner);
    Object.freeze(value);
  }
  return value;
}

function done<T extends object>(result: T | EditRefusal): T {
  if (isRefusal(result)) throw new Error(`refused: ${JSON.stringify(result)}`);
  return result;
}

const checked = (route: Route) => checkScene({ ...newScene(counter('s')), routes: [route] }).ok;

/**
 * A route of the named points (ids as given, x by place) and lines given as `'A>B'` (one way) or `'A=B'` (both ways),
 * ids `l1`, `l2`, … in the order given; the first point is the lead's start unless `leadStart` says otherwise.
 */
/** A point's own marker fields, each empty (CORE-13 stage 4, D301). */
const NO_OWN_MARKER = { markerStyle: null, markerSize: null, markerColour: null, markerPicture: null, markerRotation: null, markerTurn: null, labelAppearance: null, labelSize: null, labelWidth: null, labelOffsetX: null, labelOffsetY: null, labelTextColour: null, labelBackgroundColour: null, labelBackgroundOpacity: null } as const;

function drawn(points: string, lines: string[], leadStart?: string): Route {
  const ids = points.split(' ');
  const route = newRoute(counter('r'));
  return frozen({
    ...route,
    points: ids.map((id, i) => ({ id, x: i / 10, y: 0.5, kind: 'stop' as const, label: id, pauseMs: 0, ...NO_OWN_MARKER })),
    lines: lines.map((line, i) => {
      const [from = '', to = ''] = line.split(/[>=]/);
      return { id: `l${String(i + 1)}`, from, to, direction: line.includes('=') ? 'both ways' : 'one way', speedFactor: 1,
        colour: null, width: null, dash: null, shape: null };
    }),
    leadStart: leadStart ?? ids[0] ?? null,
  });
}

/** The route's lines as `id:from>to`, `=` for both ways. */
const shape = (route: Route) =>
  route.lines.map((line) => `${line.id}:${line.from}${line.direction === 'both ways' ? '=' : '>'}${line.to}`);
const pointIds = (route: Route) => route.points.map((point) => point.id);

describe('deleting a point, shape by shape (D229: “Depends on shape”)', () => {
  it('A → P → B closes up to A → B: the line that reached P keeps its id, place, direction and speed', () => {
    const before = drawn('X A P B', ['X>A', 'A=P', 'P>B']);
    const slow = frozen({ ...before, lines: before.lines.map((l) => (l.id === 'l2' ? { ...l, speedFactor: 0.5 } : l)) });
    const after = done(deletePoints(slow, ['P']));
    expect(shape(after)).toEqual(['l1:X>A', 'l2:A=B']);
    expect(after.lines[1]).toEqual({ ...slow.lines[1], to: 'B' });
    expect(after.lines[0]).toBe(slow.lines[0]);
    expect(pointIds(after)).toEqual(['X', 'A', 'B']);
    for (const key of ['marks', 'leadStart', 'settings', 'id'] as const) expect(after[key]).toBe(slow[key]);
    expect(checked(after)).toBe(true);
  });

  const cascades: [string, string, string[], string[]][] = [
    ['a fork: P has one line in and two out', 'A P B C', ['A>P', 'P>B', 'P>C', 'B>C'], ['l4:B>C']],
    ['a join: two lines into P and one out', 'A C P B', ['A>P', 'C>P', 'P>B', 'A>C'], ['l4:A>C']],
    ['the last point: one line into P', 'A B P', ['A>B', 'B>P'], ['l1:A>B']],
    ['two lines both into P', 'A P B', ['A>P', 'B>P'], []],
    ['two lines both out of P', 'A P B', ['P>A', 'P>B'], []],
    ['neighbours already joined, A → B', 'A P B', ['A>P', 'P>B', 'A>B'], ['l3:A>B']],
    ['neighbours already joined the other way, B → A', 'A P B', ['A>P', 'P>B', 'B>A'], ['l3:B>A']],
    ['A → P → A: its far ends are one point', 'A P', ['A>P', 'P>A'], []],
    ['a point joined to nothing', 'A P B', ['A>B'], ['l1:A>B']],
  ];
  for (const [name, points, lines, left] of cascades) {
    it(`${name}: P’s lines go with it, the rest as they were`, () => {
      const after = done(deletePoints(drawn(points, lines), ['P']));
      expect(shape(after)).toEqual(left);
      expect(pointIds(after)).toEqual(points.split(' ').filter((id) => id !== 'P'));
      expect(checked(after)).toBe(true);
    });
  }

  it('the first point, the lead’s start, with one line out: the line goes, and the lead starts at its far end', () => {
    const after = done(deletePoints(drawn('P A B', ['P>A', 'A>B']), ['P']));
    expect(shape(after)).toEqual(['l2:A>B']);
    expect(after.leadStart).toBe('A');
    expect(checked(after)).toBe(true);
  });

  it('two consecutive points of a chain close up to one line, in either order', () => {
    const chain = drawn('A P Q B', ['A>P', 'P>Q', 'Q>B']);
    for (const order of [
      ['P', 'Q'],
      ['Q', 'P'],
    ]) {
      const after = done(deletePoints(chain, order));
      expect(shape(after)).toEqual(['l1:A>B']);
      expect(pointIds(after)).toEqual(['A', 'B']);
    }
  });

  it('a deleted node cascades its lines (v3 :600): of A → B, deleting B leaves A alone', () => {
    const after = done(deletePoints(drawn('A B', ['A>B']), ['B']));
    expect(pointIds(after)).toEqual(['A']);
    expect(after.lines).toEqual([]);
    expect(after.leadStart).toBe('A');
  });

  it('a deleted point’s marks go, and the other marks stay the same objects', () => {
    const route = frozen({
      ...drawn('A P B', ['A>P', 'P>B']),
      marks: [
        { point: 'P', end: 'start' as const },
        { point: 'B', end: 'end' as const },
        { point: 'P', end: 'end' as const },
      ],
    });
    const after = done(deletePoints(route, ['P']));
    expect(after.marks).toEqual([{ point: 'B', end: 'end' }]);
    expect(after.marks[0]).toBe(route.marks[1]);
    expect(checked(after)).toBe(true);
  });
});

describe('the lead’s start left on a deleted point moves on (the stage plan’s ruling 4)', () => {
  it('when P closed up, to the far end of the line that left it', () => {
    expect(done(deletePoints(drawn('A P B', ['A>P', 'P>B'], 'P'), ['P'])).leadStart).toBe('B');
  });

  it('else to the far end of the first line in `lines` leaving P', () => {
    expect(done(deletePoints(drawn('A B P C', ['A>B', 'P>C', 'P>A'], 'P'), ['P'])).leadStart).toBe('C');
  });

  it('else to the first point left, and with none left, to nothing', () => {
    expect(done(deletePoints(drawn('A B P', ['A>P', 'B>P'], 'P'), ['P'])).leadStart).toBe('A');
    const none = done(deletePoints(drawn('P', []), ['P']));
    expect(none.leadStart).toBeNull();
    expect(none.points).toEqual([]);
    expect(checked(none)).toBe(true);
  });

  it('a start elsewhere is kept', () => {
    expect(done(deletePoints(drawn('A P B', ['A>P', 'P>B'], 'B'), ['P', 'A'])).leadStart).toBe('B');
  });
});

describe('deleting refused or changing nothing', () => {
  it('an id the route does not hold refuses the whole delete, before anything changes', () => {
    const route = drawn('A P B', ['A>P', 'P>B']);
    expect(deletePoints(route, ['P', 'nope'])).toEqual({ refused: 'no-such-point', id: 'nope' });
    expect(deletePoints(route, ['l1'])).toEqual({ refused: 'no-such-point', id: 'l1' });
  });

  it('no ids gives back the same route; an id named twice is deleted once', () => {
    const route = drawn('A P B', ['A>P', 'P>B']);
    expect(deletePoints(route, [])).toBe(route);
    expect(done(deletePoints(route, ['P', 'P']))).toEqual(done(deletePoints(route, ['P'])));
  });
});

describe('deleting a line', () => {
  it('the line goes; its points, the marks, the lead’s start and the other lines stay as they were', () => {
    const route = frozen({ ...drawn('A B C', ['A>B', 'B>C']), marks: [{ point: 'B', end: 'end' as const }] });
    const after = done(deleteLine(route, 'l1'));
    expect(shape(after)).toEqual(['l2:B>C']);
    expect(after.lines[0]).toBe(route.lines[1]);
    for (const key of ['points', 'marks', 'leadStart', 'settings', 'id'] as const) expect(after[key]).toBe(route[key]);
    expect(checked(after)).toBe(true);
  });

  it('a line the route does not hold is refused', () => {
    const route = drawn('A B', ['A>B']);
    expect(deleteLine(route, 'nope')).toEqual({ refused: 'no-such-line', id: 'nope' });
    expect(deleteLine(route, 'A')).toEqual({ refused: 'no-such-line', id: 'A' });
  });
});

const walked = (route: Route) => leadWalk(route).walked.map((line) => `${line.from}>${line.to}`);

describe('inserting a point on a line (v3’s + handle; DEF-22’s pin as the walk)', () => {
  const bend = { x: 0.45, y: 0.3, kind: 'bend' as const };

  it('the line ends at the new point; its second half, same direction and speed, goes straight after it', () => {
    const before = drawn('A B C', ['A=B', 'B>C']);
    const fast = frozen({ ...before, lines: before.lines.map((l) => (l.id === 'l1' ? { ...l, speedFactor: 3 } : l)) });
    const fresh = ['N', 'l9'];
    const { route, point } = done(splitLine(fast, () => fresh.shift() ?? '', 'l1', bend));
    expect(point).toBe('N');
    expect(shape(route)).toEqual(['l1:A=N', 'l9:N=B', 'l2:B>C']);
    expect(route.lines[0]).toEqual({ ...fast.lines[0], to: 'N' });
    expect(route.lines[1]).toMatchObject({ direction: 'both ways', speedFactor: 3 });
    expect(route.lines[2]).toBe(fast.lines[1]);
    expect(route.points.at(-1)).toMatchObject({ id: 'N', x: 0.45, y: 0.3, kind: 'bend' });
    expect(route.points.slice(0, 3)).toEqual(fast.points);
    for (const key of ['marks', 'leadStart', 'settings', 'id'] as const) expect(route[key]).toBe(fast[key]);
    expect(checked(route)).toBe(true);
  });

  it('both halves keep the line’s own look: its colour, width, dash and shape (CORE-13), as they keep its direction and speed', () => {
    const before = drawn('A B', ['A>B']);
    const look = { colour: '#0072b2', width: 7, dash: 'dotted' as const, shape: 'randomised' as const };
    const styled = frozen({ ...before, lines: before.lines.map((l) => ({ ...l, ...look })) });
    const { route } = done(splitLine(styled, counter('n'), 'l1', bend));
    expect(route.lines).toHaveLength(2);
    for (const half of route.lines) expect(half).toMatchObject(look);
    expect(checked(route)).toBe(true);
  });

  // v3's DEF-22: a fork f → b1 → b2 → z beside the trunk f → z. A point put on a branch's line is walked between that
  // line's ends, in the branch's one run; v4 has no runs to split, so the walk is the pin.
  const branch = () => drawn('a f b1 b2 z', ['a>f', 'f>b1', 'b1>b2', 'b2>z', 'f>z']);
  it('on a branch’s first line, the new point is walked between b1 and b2, and the branch is still one run', () => {
    expect(walked(branch())).toEqual(['a>f', 'f>b1', 'b1>b2', 'b2>z', 'f>z']);
    const { route } = done(splitLine(branch(), counter('n'), 'l3', bend));
    expect(walked(route)).toEqual(['a>f', 'f>b1', 'b1>n1', 'n1>b2', 'b2>z', 'f>z']);
    expect([...leadWalk(route).joins]).toEqual(['z']);
    expect(leadWalk(route).leftOut).toEqual([]);
  });

  it('on a branch’s last line, the new point is walked between b2 and the rejoin', () => {
    const { route } = done(splitLine(branch(), counter('n'), 'l4', bend));
    expect(walked(route)).toEqual(['a>f', 'f>b1', 'b1>b2', 'b2>n1', 'n1>z', 'f>z']);
    expect([...leadWalk(route).joins]).toEqual(['z']);
  });

  it('a line the route does not hold is refused, and no id is drawn', () => {
    const ids: string[] = [];
    const nextId = () => {
      ids.push('x');
      return 'x';
    };
    expect(splitLine(drawn('A B', ['A>B']), nextId, 'nope', bend)).toEqual({ refused: 'no-such-line', id: 'nope' });
    expect(ids).toEqual([]);
  });
});

describe('moving points (v3’s nudge, its sizes and clamp the page’s)', () => {
  it('each named point moves by the same amount; every other point is the same object', () => {
    const route = drawn('A B C', ['A>B', 'B>C']);
    const after = done(movePoints(route, ['A', 'C'], 0.005, -0.02));
    expect(after.points.map((p) => [p.id, p.x, p.y])).toEqual([
      ['A', 0.005, 0.48],
      ['B', 0.1, 0.5],
      ['C', 0.2 + 0.005, 0.48],
    ]);
    expect(after.points[1]).toBe(route.points[1]);
    for (const key of ['lines', 'marks', 'leadStart', 'settings', 'id'] as const) expect(after[key]).toBe(route[key]);
  });

  it('nothing is clamped: a point moved past the coordinates’ edge is refused by checkScene, not by the edit', () => {
    const route = drawn('A B', ['A>B']);
    const after = done(movePoints(route, ['A'], -10, 0));
    expect(after.points[0]?.x).toBe(-10);
    expect(checked(after)).toBe(true);
    expect(checked(done(movePoints(after, ['A'], -0.001, 0)))).toBe(false);
  });

  it('a move of nothing, or by 0 and 0, gives back the same route; an unknown point refuses the move', () => {
    const route = drawn('A B', ['A>B']);
    expect(movePoints(route, ['A'], 0, 0)).toBe(route);
    expect(movePoints(route, [], 0.1, 0.1)).toBe(route);
    expect(movePoints(route, ['A', 'nope'], 0.1, 0)).toEqual({ refused: 'no-such-point', id: 'nope' });
  });

  it('a move too small to change a coordinate gives back the same route, and the same point (Codex: 0.5 by 1e-20)', () => {
    const route = drawn('A B', ['A>B']);
    expect(route.points[1]).toMatchObject({ x: 0.1, y: 0.5 });
    expect(movePoints(route, ['B'], 1e-20, 1e-20)).toBe(route);
    const one = done(movePoints(route, ['A', 'B'], 1e-20, 0));
    expect(one.points[0]?.x).toBe(1e-20);
    expect(one.points[1]).toBe(route.points[1]);
  });
});

describe('duplicating points (D238, answered 25 Nov: copies, as built)', () => {
  // B a stop pausing 500 ms, C a bend, and B = C at 2.5 times: none of them a default, so a copy reset to the defaults
  // (a stop, no pause, 1 times) fails the assertions below.
  const marked = () => {
    const route = drawn('A B C', ['A>B', 'B=C', 'C>A']);
    return frozen({
      ...route,
      points: route.points.map((point) =>
        point.id === 'B' ? { ...point, pauseMs: 500 } : point.id === 'C' ? { ...point, kind: 'bend' as const } : point,
      ),
      lines: route.lines.map((line) => (line.id === 'l2' ? { ...line, speedFactor: 2.5 } : line)),
      marks: [{ point: 'B', end: 'start' as const }],
    });
  };

  it('copies each named point in the order given, 0.02 right and down, with its kind, label and pause', () => {
    const route = marked();
    expect(route.points.slice(1).map((p) => [p.kind, p.label, p.pauseMs])).toEqual([
      ['stop', 'B', 500],
      ['bend', 'C', 0],
    ]);
    const { route: after, points } = done(duplicatePoints(route, counter('d'), ['C', 'B']));
    expect(points).toEqual(['d1', 'd2']);
    expect(after.points.slice(3)).toEqual([
      { id: 'd1', x: 0.2 + DUPLICATE_OFFSET, y: 0.5 + DUPLICATE_OFFSET, kind: 'bend', label: 'C', pauseMs: 0, ...NO_OWN_MARKER },
      { id: 'd2', x: 0.1 + DUPLICATE_OFFSET, y: 0.5 + DUPLICATE_OFFSET, kind: 'stop', label: 'B', pauseMs: 500, ...NO_OWN_MARKER },
    ]);
    expect(after.points.slice(0, 3)).toEqual(route.points);
    expect(after.marks).toBe(route.marks);
    expect(after.leadStart).toBe(route.leadStart);
    expect(checked(after)).toBe(true);
  });

  it('copies each line between two named points, with its direction and speed, and no line with an end outside', () => {
    const route = marked();
    const { route: after } = done(duplicatePoints(route, counter('d'), ['C', 'B']));
    expect(shape(after)).toEqual(['l1:A>B', 'l2:B=C', 'l3:C>A', 'd3:d2=d1']);
    expect(after.lines.slice(0, 3)).toEqual(route.lines);
    expect(route.lines[1]).toMatchObject({ direction: 'both ways', speedFactor: 2.5 });
    expect(after.lines[3]).toEqual({
      id: 'd3', from: 'd2', to: 'd1', direction: 'both ways', speedFactor: 2.5, colour: null, width: null, dash: null, shape: null,
    });
  });

  it('a copy of a point beyond the picture\'s edge stays beside it, never pulled onto the picture (INTAKE.19, D278)', () => {
    const base = marked();
    const route = { ...base, points: base.points.map((p) => (p.id === 'A' ? { ...p, x: 1.5, y: -0.3 } : p)) };
    const { route: after, points } = done(duplicatePoints(route, counter('d'), ['A']));
    expect(points).toEqual(['d1']);
    expect(after.points[3]).toMatchObject({ id: 'd1', x: 1.5 + DUPLICATE_OFFSET, y: -0.3 + DUPLICATE_OFFSET });
    expect(checked(after)).toBe(true);
  });

  it('one point gives an unjoined copy; an unknown point refuses; nothing named gives back the same route', () => {
    const route = marked();
    const { route: one, points } = done(duplicatePoints(route, counter('d'), ['A']));
    expect(points).toEqual(['d1']);
    expect(one.lines).toEqual(route.lines);
    expect(duplicatePoints(route, counter('d'), ['A', 'nope'])).toEqual({ refused: 'no-such-point', id: 'nope' });
    expect(done(duplicatePoints(route, counter('d'), [])).route).toBe(route);
  });
});

describe('placing a drag’s points (CORE-06, chat C)', () => {
  it('sets each named point to its start place plus the offset, and changes nothing else', () => {
    const route = drawn('A B C', ['A>B', 'B>C']);
    const after = done(placePoints(route, [{ id: 'A', x: 0.2, y: 0.4 }, { id: 'C', x: 0.9, y: 0.9 }], 0.1, -0.3));
    expect(after.points.map(({ id, x, y }) => [id, x, y])).toEqual([
      ['A', 0.2 + 0.1, 0.4 - 0.3],
      ['B', 0.1, 0.5],
      ['C', 0.9 + 0.1, 0.9 - 0.3],
    ]);
    expect(after.points[1]).toBe(route.points[1]);
    expect(after.lines).toBe(route.lines);
    expect(after.points[0]).toEqual({ ...route.points[0], x: 0.2 + 0.1, y: 0.4 - 0.3 });
  });

  it('places from the start, never adding to where a point stands now, and is unclamped', () => {
    const route = drawn('A B', ['A>B']);
    const once = done(placePoints(route, [{ id: 'B', x: 0.1, y: 0.5 }], 0.05, 0));
    const twice = done(placePoints(once, [{ id: 'B', x: 0.1, y: 0.5 }], 0.05, 0));
    expect(twice.points[1]).toEqual(once.points[1]);
    expect(twice).toBe(once);
    expect(done(placePoints(route, [{ id: 'A', x: 0, y: 0 }], -2, 3)).points[0]).toMatchObject({ x: -2, y: 3 });
  });

  it('gives back the route given when no place changes, and refuses a point the route does not hold', () => {
    const route = drawn('A B', ['A>B']);
    expect(placePoints(route, [{ id: 'B', x: 0.1, y: 0.5 }], 0, 0)).toBe(route);
    expect(placePoints(route, [], 0.1, 0.1)).toBe(route);
    expect(placePoints(route, [{ id: 'A', x: 0, y: 0.5 }, { id: 'gone', x: 0, y: 0 }], 0.1, 0)).toEqual({
      refused: 'no-such-point',
      id: 'gone',
    });
  });
});
