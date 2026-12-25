// CORE-07 stage 6: what the outline's "Rename stop" and "Stop settings" act on, apart from the page, so it is proved
// in Node: which is on, and the line that describes them both. They act on the store's one selection, as the four
// buttons over them do (editNow.ts). OutlineEdit.tsx draws them.
import type { Project } from '../../adapters/io/format';
import { routeName } from '../lists/listLogic';
import type { Selection } from '../store/selection';
import { rowNameOf } from './editNow';

/** What the two buttons act on now. */
export interface StopNow {
  /** The line over them: what each will do, or why "Rename stop" is off. */
  readonly words: string;
  /** The one chosen stop "Rename stop" renames; null with none or several chosen, or a bend. */
  readonly rename: string | null;
  /** Whether "Stop settings" has settings to go to: a route is chosen, so the stop panel shows its stops'. */
  readonly settings: boolean;
}

/** What is chosen in `project`, for the two buttons and their line. The stop panel shows the chosen stops' settings,
 *  and every stop's where none is chosen (panels/StopPanel.tsx, `stopsShown`), so the line says which. */
export function stopNow(project: Project, selection: Selection): StopNow {
  const { routes } = project.scene;
  const at = routes.findIndex((each) => each.id === selection.route);
  const route = routes[at];
  if (route === undefined) {
    return { words: 'Choose a stop above to rename it or to change its settings.', rename: null, settings: false };
  }
  const kinds = new Map(route.points.map((point) => [point.id, point.kind]));
  const stops = selection.points.filter((id) => kinds.get(id) === 'stop');
  const [stop] = stops;
  const [only] = selection.points;
  const rename = selection.points.length === 1 && only !== undefined && only === stop ? only : null;
  const renames =
    rename !== null
      ? `Rename stop gives ${rowNameOf(route, rename)} its label.`
      : selection.points.length === 1 && only !== undefined && kinds.get(only) === 'bend'
        ? 'A bend has no label.'
        : 'Choose one stop alone to rename it.';
  const settings =
    stop === undefined
      ? `the settings of every stop of ${routeName(at)}`
      : stops.length === 1
        ? `the marker, label and pause of ${rowNameOf(route, stop)}`
        : `the settings of the ${stops.length.toLocaleString('en-GB')} stops chosen`;
  return { words: `${renames} Stop settings goes to ${settings}.`, rename, settings: true };
}
