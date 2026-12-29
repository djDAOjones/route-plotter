// CORE-07 stage 5: what stands under the outline while "Scene" is open, or while there are no routes: a line that says
// what is chosen, the four buttons that add to it or delete it, and, with one point chosen, its place in two number
// fields. The buttons act on the store's one selection, never on the row that last had focus, so what they will do is
// what the line says (CORE-07.A20's reason). What each does is editNow.ts's and the store's commands'.
// CORE-07 stage 6: "Add route" stands there with "Scene" closed too, alone (the owner's change to CORE-07.A23, "Always
// show Add route (Recommended)", 24 Dec 2026). Under the place: "Rename stop" and "Stop settings" with their own line
// (stopNow.ts), the open rename's field (lists/Rename.tsx), the lines of the one chosen point (OutlineLines.tsx), and,
// with two points chosen, the button that joins them (lineNow.ts).
import { Button } from '@carbon/react';
import { useMemo, type ReactElement } from 'react';
import type { Project } from '../../adapters/io/format';
import { LIMITS } from '../../core/config/limits';
import { addPointAfter, deletePoints, joinPoints } from '../canvas/commands';
import type { Announce } from '../kit/announce';
import { FieldAnnouncer, SettingField } from '../kit/SettingField';
import { ADD_POINT, ADD_ROUTE } from '../lists/listLogic';
import { refused } from '../lists/stepPoint';
import { STOP_SETTINGS_ID } from '../panels/StopPanel';
import { addRoute, removeRoute, type Command } from '../store/command';
import type { Selection } from '../store/selection';
import type { Store } from '../store/store';
import { editNow, rowAfterPoints, rowAfterRoute } from './editNow';
import { joinOf } from './lineNow';
import { OutlineLines } from './OutlineLines';
import { placeSetting, placeWords } from './placeSetting';
import { stopNow } from './stopNow';

interface OutlineEditProps {
  readonly store: Store;
  readonly project: Project;
  readonly selection: Selection;
  readonly announce: Announce;
  /** Whether all of the editing is drawn: "Scene" is open, or there are no routes. Otherwise "Add route" alone is. */
  readonly whole: boolean;
  /** A route or a point was added, and is what is chosen now: its row is to be shown. */
  readonly added: () => void;
  /** What had been chosen is gone: the row of `key` is to take focus. */
  readonly gone: (key: string) => void;
  /** "Rename stop": the rename of stop `pointId` of route `routeId` is to open. */
  readonly rename: (routeId: string, pointId: string) => void;
  /** The open rename's field and buttons; null with none open. */
  readonly renaming: ReactElement | null;
}

/** The line, the buttons, the place fields, the rename and the lines. */
export function OutlineEdit(props: OutlineEditProps) {
  const { store, project, selection, announce, whole, added, gone, rename, renaming } = props;
  const now = useMemo(() => editNow(project, selection), [project, selection]);
  const stop = useMemo(() => stopNow(project, selection), [project, selection]);
  const { route, points } = now;
  const [only] = points;
  const lines = useMemo(() => project.scene.routes.reduce((n, each) => n + each.lines.length, 0), [project]);
  const join = useMemo(() => (route === null ? null : joinOf(route, points, lines)), [route, points, lines]);
  const routes = project.scene.routes.length;
  /** Runs `command`, then `then`; a refusal is said, `what` being what was asked for. */
  const run = (command: Command, what: string, then: () => void) => {
    if (store.dispatch(command).ok) then();
    else announce(refused(what), 'polite', { essential: true });
  };
  const described = { kind: 'secondary', 'aria-describedby': 'outline-edit-now' } as const;
  const byStop = { kind: 'secondary', 'aria-describedby': 'outline-stop-now' } as const;
  // With "Scene" closed its line is not drawn, so a full project's "Add route" is described by its own.
  const full = !whole && !now.canAddRoute;
  return (
    <>
      {whole && (
        <p id="outline-edit-now" className="rp-outline-help">
          {now.words}
        </p>
      )}
      <div className="rp-outline-more">
        {/* The adds keep focus, so several can be made in a row, as the lists' Move buttons do. */}
        <Button
          kind="secondary"
          aria-describedby={whole ? 'outline-edit-now' : full ? 'outline-routes-full' : undefined}
          id="outline-add-route"
          disabled={!now.canAddRoute}
          onClick={() => {
            run(addRoute(), 'add the route', added);
          }}
        >
          {ADD_ROUTE}
        </Button>
        {/* With no routes there is nothing for the rest to act on. */}
        {whole && routes > 0 && (
          <>
            <Button
              {...described}
              id="outline-add-point"
              disabled={route === null || !now.canAddPoint}
              onClick={() => {
                if (route !== null) run(addPointAfter(route.id, now.after), 'add the point', added);
              }}
            >
              {ADD_POINT}
            </Button>
            {/* The deletes give focus to a row, so a second press never deletes what is chosen next. */}
            <Button
              {...described}
              id="outline-delete-point"
              disabled={points.length === 0}
              onClick={() => {
                if (route === null) return;
                const next = rowAfterPoints(route, points);
                run(deletePoints(route.id, points), 'delete the point', () => {
                  gone(next);
                });
              }}
            >
              {now.deleteWords}
            </Button>
            <Button
              {...described}
              id="outline-delete-route"
              disabled={route === null}
              onClick={() => {
                if (route === null) return;
                const next = rowAfterRoute(project.scene.routes, route.id);
                run(removeRoute(route.id), 'delete the route', () => {
                  gone(next);
                });
              }}
            >
              Delete route
            </Button>
          </>
        )}
      </div>
      {full && (
        <p id="outline-routes-full" className="rp-outline-help">
          A project holds at most {String(LIMITS.routes)} routes.
        </p>
      )}
      {whole && route !== null && only !== undefined && points.length === 1 && (
        <FieldAnnouncer value={announce}>
          {/* Drawn anew for each point, so text typed for one is never shown as another's. */}
          <PlaceFields key={`${route.id} ${only}`} store={store} routeId={route.id} pointId={only} />
        </FieldAnnouncer>
      )}
      {whole && routes > 0 && (
        <>
          <p id="outline-stop-now" className="rp-outline-help">
            {stop.words}
          </p>
          <div className="rp-outline-more">
            {/* Focus goes into the rename's field as it opens, and to the stop's row once it is over. */}
            <Button
              {...byStop}
              id="outline-rename-stop"
              disabled={stop.rename === null}
              onClick={() => {
                if (route !== null && stop.rename !== null) rename(route.id, stop.rename);
              }}
            >
              Rename stop
            </Button>
            {/* The marker, the label's look and the pause keep their one home, the stop panel (CORE-07.A30): focus
                goes to its group, named "Stop settings" too, which shows what is chosen here. */}
            <Button
              {...byStop}
              id="outline-stop-settings"
              disabled={!stop.settings}
              onClick={() => {
                document.getElementById(STOP_SETTINGS_ID)?.focus();
              }}
            >
              Stop settings
            </Button>
          </div>
        </>
      )}
      {/* Drawn while a rename is open, "Scene" open or not: closing "Scene" never drops a label being typed. */}
      {renaming !== null && <div className="rp-outline-rename">{renaming}</div>}
      {whole && route !== null && only !== undefined && points.length === 1 && (
        // Drawn anew for each point, so a line picked for one is never kept for another.
        <OutlineLines
          key={`${route.id} ${only}`}
          store={store}
          project={project}
          selection={selection}
          route={route}
          pointId={only}
          announce={announce}
        />
      )}
      {whole && route !== null && join !== null && (
        <>
          {/* Joined, it turns off under focus, which the tab stop's row then takes (Outline.tsx). */}
          <div className="rp-outline-more">
            <Button
              kind="secondary"
              aria-describedby={join.reason === null ? undefined : 'outline-join-reason'}
              id="outline-join"
              disabled={join.reason !== null}
              onClick={() => {
                run(joinPoints(route.id, join.from, join.to), 'join the points', () => undefined);
              }}
            >
              {join.words}
            </Button>
          </div>
          {join.reason !== null && (
            <p id="outline-join-reason" className="rp-outline-help">
              {join.reason}
            </p>
          )}
        </>
      )}
    </>
  );
}

interface PlaceFieldsProps {
  readonly store: Store;
  readonly routeId: string;
  readonly pointId: string;
}

/** The chosen point's place across and down the picture. */
function PlaceFields({ store, routeId, pointId }: PlaceFieldsProps) {
  const x = useMemo(() => placeSetting(store, routeId, pointId, 'x'), [store, routeId, pointId]);
  const y = useMemo(() => placeSetting(store, routeId, pointId, 'y'), [store, routeId, pointId]);
  return (
    <div className="rp-outline-place">
      <SettingField id="outline-place-x" labelText="Horizontal position (%)" setting={x} format={placeWords} />
      <SettingField id="outline-place-y" labelText="Vertical position (%)" setting={y} format={placeWords} />
    </div>
  );
}
