// CORE-07 stage 6: what the outline says of the chosen point's lines and of two chosen points' join, apart from the
// page, so it is proved in Node. A line cannot be chosen (D271), so the outline reaches one from a point at its end:
// each line of the point is named from it, "To Stop 3" or "From Bend 1", its far end called as its row is.
// OutlineLines.tsx draws them.
import { LIMITS } from '../../core/config/limits';
import { HIDDEN_LINE, type Route } from '../../core/model/scene';
import { rowNameOf } from './editNow';

/** One line of the chosen point: its id, which stands through a Reverse, and its words from that point. */
export interface PointLine {
  readonly id: string;
  readonly words: string;
}

/** The lines of point `pointId` of `route`, in the route's own order: "To" its far end where the lead leaves the
 *  point by it, "From" where it arrives, "To and from" for a two-way line; a hidden line says so. */
export function linesOf(route: Route, pointId: string): readonly PointLine[] {
  return route.lines.flatMap((line): PointLine[] => {
    if (line.from !== pointId && line.to !== pointId) return [];
    const leaves = line.from === pointId;
    const far = rowNameOf(route, leaves ? line.to : line.from);
    const way = line.direction === 'both ways' ? 'To and from' : leaves ? 'To' : 'From';
    return [{ id: line.id, words: `${way} ${far}${line.colour === HIDDEN_LINE ? ', hidden' : ''}` }];
  });
}

/** The join the outline offers of two chosen points. */
export interface Join {
  readonly from: string;
  readonly to: string;
  /** The button's words, which name the way the line will run. */
  readonly words: string;
  /** Why the button is off, or null when it is on. */
  readonly reason: string | null;
}

/** The join of the points `chosen` of `route`, from the one chosen first to the second (CORE-07.A33); null unless
 *  exactly two of the route's points are chosen. Two joined already, either way round, cannot be joined again, and
 *  none can once the project holds the most lines it may, `held` being how many its routes hold together. */
export function joinOf(route: Route, chosen: readonly string[], held: number): Join | null {
  const [from, to] = chosen;
  const has = (id: string) => route.points.some((each) => each.id === id);
  if (chosen.length !== 2 || from === undefined || to === undefined || !has(from) || !has(to)) return null;
  const [first, second] = [rowNameOf(route, from), rowNameOf(route, to)];
  const joined = route.lines.some(
    (line) => (line.from === from && line.to === to) || (line.from === to && line.to === from),
  );
  const full = held < LIMITS.lines ? null : `A project holds at most ${LIMITS.lines.toLocaleString('en-GB')} lines.`;
  return {
    from,
    to,
    words: `Join ${first} to ${second}`,
    reason: joined ? `${first} and ${second} are joined already.` : full,
  };
}
