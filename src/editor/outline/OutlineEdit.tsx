// CORE-07 stage 5: what stands under the outline while "Scene" is open, or while there are no routes: a line that says
// what is chosen, the four buttons that add to it or delete it, and, with one point chosen, its place in two number
// fields. The buttons act on the store's one selection, never on the row that last had focus, so what they will do is
// what the line says (CORE-07.A20's reason). What each does is editNow.ts's and the store's commands'.
import { Button } from '@carbon/react';
import { useMemo } from 'react';
import type { Project } from '../../adapters/io/format';
import { addPointAfter, deletePoints } from '../canvas/commands';
import type { Announce } from '../kit/announce';
import { FieldAnnouncer, SettingField } from '../kit/SettingField';
import { ADD_POINT, ADD_ROUTE } from '../lists/listLogic';
import { refused } from '../lists/stepPoint';
import { addRoute, removeRoute, type Command } from '../store/command';
import type { Selection } from '../store/selection';
import type { Store } from '../store/store';
import { editNow, rowAfterPoints, rowAfterRoute } from './editNow';
import { placeSetting, placeWords } from './placeSetting';

interface OutlineEditProps {
  readonly store: Store;
  readonly project: Project;
  readonly selection: Selection;
  readonly announce: Announce;
  /** A route or a point was added, and is what is chosen now: its row is to be shown. */
  readonly added: () => void;
  /** What had been chosen is gone: the row of `key` is to take focus. */
  readonly gone: (key: string) => void;
}

/** The line, the buttons and the place fields. */
export function OutlineEdit({ store, project, selection, announce, added, gone }: OutlineEditProps) {
  const now = useMemo(() => editNow(project, selection), [project, selection]);
  const { route, points } = now;
  const [only] = points;
  /** Runs `command`, then `then`; a refusal is said, `what` being what was asked for. */
  const run = (command: Command, what: string, then: () => void) => {
    if (store.dispatch(command).ok) then();
    else announce(refused(what), 'polite', { essential: true });
  };
  const described = { kind: 'secondary', 'aria-describedby': 'outline-edit-now' } as const;
  return (
    <>
      <p id="outline-edit-now" className="rp-outline-help">
        {now.words}
      </p>
      <div className="rp-outline-more">
        {/* The adds keep focus, so several can be made in a row, as the lists' Move buttons do. */}
        <Button
          {...described}
          id="outline-add-route"
          disabled={!now.canAddRoute}
          onClick={() => {
            run(addRoute(), 'add the route', added);
          }}
        >
          {ADD_ROUTE}
        </Button>
        {/* With no routes there is nothing for the rest to act on. */}
        {project.scene.routes.length > 0 && (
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
      {route !== null && only !== undefined && points.length === 1 && (
        <FieldAnnouncer value={announce}>
          {/* Drawn anew for each point, so text typed for one is never shown as another's. */}
          <PlaceFields key={`${route.id} ${only}`} store={store} routeId={route.id} pointId={only} />
        </FieldAnnouncer>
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
