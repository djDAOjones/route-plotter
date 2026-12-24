// FEAT-04 stage 1: for the crowd's tests alone, routes written as text. `A>B` is a line one way, `A-B` one both ways,
// each line's id its text; a mark on a point no line names is left out. Points stand where `places` says, or in a row a
// tenth of the picture apart.
import { newLine, newPoint, newRoute, type Route } from '../../../core/model/scene';

interface Options {
  readonly places?: Readonly<Record<string, readonly [number, number]>>;
  readonly bends?: readonly string[];
  readonly starts?: readonly string[];
  readonly ends?: readonly string[];
  readonly leadStart?: string;
}

/** The route the text describes, every setting at its default; the lead starts at the first point named. */
export function routeOf(specs: string, options: Options = {}): Route {
  const { places = {}, bends = [], starts = [], ends = [] } = options;
  const lines = specs.split(' ').map((id): Route['lines'][number] => {
    const [from = '', to = ''] = id.split(/[>-]/);
    return { ...newLine(() => id, from, to), direction: id.includes('>') ? 'one way' : 'both ways' };
  });
  const ids = [...new Set(lines.flatMap((line) => [line.from, line.to]))];
  const points = ids.map((id, i) => {
    const [x, y] = places[id] ?? [i / 10, 0.5];
    return newPoint(() => id, { x, y, kind: bends.includes(id) ? 'bend' : 'stop' });
  });
  const marks = [
    ...starts.map((point) => ({ point, end: 'start' as const })),
    ...ends.map((point) => ({ point, end: 'end' as const })),
  ].filter((mark) => ids.includes(mark.point));
  return { ...newRoute(() => 'route'), points, lines, marks, leadStart: options.leadStart ?? ids[0] ?? null };
}
