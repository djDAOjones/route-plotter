// CORE-12, stage 5a: the stop panel's frame (DESIGN-289, section 1), as the route panel's (RoutePanel.tsx): one
// section named by a real `<h3>`, its controls handed the settings of the route or stops shown (stopSections.ts) and
// never the store, inside the page's announcer. App.tsx mounts it in the Settings region after the route panel.
// - Two views (Joe's answer 1): with the route chosen and no stop, "Every stop", the route's own marker and label
//   values, no pause and the line "Choose a stop to set its pause." (CORE-12.A63); with stops chosen, "Stop 2" or
//   "3 stops", each stop field over them and their pause. Only stops count: a bend in the selection is left out (it
//   has no marker, label or pause, D144), and a selection of bends alone shows "Every stop", as no stop chosen does.
//   With no route chosen it draws nothing in its container: the route panel above says to choose one.
// - First view in reading order, each section's first part: Marker style, Marker colour, Label, Pause (Joe's answer
//   2); then More stop settings, Carbon's accordion item, closed on each selection and not remembered (CORE-12.A66).
//   Its contents are drawn only while it is open, so a closed one holds no control (M5 counts its button alone).
// - Its contents are keyed by the route and the stops shown, so another selection's controls are made afresh: text
//   typed and not entered is never carried to another stop's field, and More is closed again.
// - The container is a group named "Stop settings" and takes focus (tabIndex -1, out of the tab order): when the
//   selection shown changes while focus is in the contents, focus goes to the control with the same id in the new
//   contents (both views use the same ids), else to More stop settings if it was inside it, else to the container
//   (RoutePanel's `focusHeldIn` and `focusAgain`), never to the page's body.
import { Accordion, AccordionItem } from '@carbon/react';
import {
  Fragment,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactElement,
  type RefObject,
} from 'react';
import type { Announce } from '../kit/announce';
import { FieldAnnouncer } from '../kit/SettingField';
import { pointName } from '../lists/listLogic';
import { travelOrder } from '../../core/model/commands/order';
import type { Route } from '../../core/model/scene';
import type { Store } from '../store/store';
import { focusAgain, focusHeldIn, routeShown } from './RoutePanel';
import { stopFittedOf, type StopSection } from './stopSections';
import './panelLook.css';

/** What the stop panel is handed: the store it edits, the sections it draws, the status region's voice. */
export interface StopPanelProps {
  readonly store: Store;
  /** The stop panel's sections, as the editor's catalogue lists them, in reading order. */
  readonly sections: readonly StopSection[];
  /** The announcer that speaks into the shell's one status region; refusals and resets are said through it. */
  readonly announce?: Announce;
}

/** The container's name, so focus put on it lands on a named group (WCAG 4.1.2), as the route panel's. */
export const STOP_SETTINGS = 'Stop settings';

/** The heading of the no-stop view, whose controls set every stop's value through the route (CORE-12.A63). */
export const EVERY_STOP = 'Every stop';

/** The line under the no-stop view's heading: the pause is a stop's own, with no route value (design fact 1). */
export const CHOOSE_A_STOP = 'Choose a stop to set its pause.';

/** The disclosure's words (Joe's answer 2) and its button's id. */
export const MORE_STOP_SETTINGS = 'More stop settings';
export const MORE_ID = 'stop-more';

/** What the panel shows: the route, the stops chosen in it (stops only, in the selection's order) and its heading. */
interface Shown {
  readonly route: string;
  readonly stops: readonly string[];
  readonly heading: string;
}

/** What the store holds that the panel reads: the routes, their points, lines and lead's start, and the selection. */
interface Held {
  readonly project: {
    readonly scene: {
      readonly routes: readonly HeldRoute[];
    };
  };
  readonly selection: { readonly route: string | null; readonly points: readonly string[] };
}

/** A route as the panel reads it: its points' kinds, and its lines and lead's start for its travel order. */
type HeldRoute = Pick<Route, 'id' | 'lines' | 'leadStart'> & {
  readonly points: readonly { readonly id: string; readonly kind: 'stop' | 'bend' }[];
};

/** A route's points by their rows in the points list, the lead's travel order (CORE-12 stage 6), each route's kept
 *  while the store keeps the route: the panel asks at every change the store tells of, a playback frame's too. */
const ROWS = new WeakMap<HeldRoute, string[]>();
function rowsOf(route: HeldRoute): string[] {
  const kept = ROWS.get(route);
  if (kept !== undefined) return kept;
  const rows = travelOrder(route);
  ROWS.set(route, rows);
  return rows;
}

/**
 * What the panel shows for `state`: null with no route chosen; else the route, the stops among the points chosen
 * (bends left out) and the heading, "Every stop" with none, "Stop 2" for one (its row in the points list, the lead's
 * travel order, as the points list names it), "3 stops" for more.
 */
export function stopsShown(state: Held): Shown | null {
  const route = routeShown(state);
  const held = state.project.scene.routes.find((each) => each.id === route);
  if (route === null || held === undefined) return null;
  const kinds = new Map(held.points.map((point) => [point.id, point.kind]));
  const stops = state.selection.points.filter((id) => kinds.get(id) === 'stop');
  const [only] = stops;
  const heading =
    stops.length === 0
      ? EVERY_STOP
      : stops.length === 1 && only !== undefined
        ? pointName('stop', Math.max(0, rowsOf(held).indexOf(only)), '')
        : `${String(stops.length)} stops`;
  return { route, stops, heading };
}

/** `shown` as one string, so the store's snapshot is the same while the panel shows the same. */
const keyOf = (shown: Shown | null): string => (shown === null ? '' : JSON.stringify(shown));

/**
 * More's toggle, Carbon's own button with the disclosure's id. One function for every draw: Carbon draws the toggle as
 * a component of this type, so a function made afresh at each draw was a new component each time, and React put a new
 * button in the old one's place as More opened or closed, focus falling to the page's body (WALK-291, W-1).
 */
const moreToggle: NonNullable<ComponentProps<typeof AccordionItem>['renderToggle']> = (props) => (
  <button {...props} id={MORE_ID} />
);

/** More stop settings: Carbon's accordion item, closed when made; its contents drawn only while open. */
function More({ children }: { readonly children: ReactElement[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Accordion size="lg" className="stop-panel__more">
      <AccordionItem
        title={MORE_STOP_SETTINGS}
        open={open}
        onHeadingClick={({ isOpen }) => {
          setOpen(isOpen);
        }}
        renderToggle={moreToggle}>
        {open ? <div className="panel__controls">{children}</div> : null}
      </AccordionItem>
    </Accordion>
  );
}

/** One selection's controls; as they go, which control held focus in them is kept in `held` for the panel. */
function StopContents({
  store,
  sections,
  shown,
  held,
}: {
  readonly store: Store;
  readonly sections: readonly StopSection[];
  readonly shown: Shown;
  readonly held: RefObject<{ readonly id: string | null; readonly inMore: boolean }>;
}) {
  const contents = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const around = contents.current;
    return () => {
      // React runs this before the sections' own (a parent's first), and before the contents leave the page.
      const active = around?.ownerDocument.activeElement ?? null;
      held.current = {
        id: focusHeldIn<Element>(around),
        inMore: active !== null && active.closest('.stop-panel__more .cds--accordion__content') !== null,
      };
    };
  }, [held]);
  const fitted = stopFittedOf(store, shown.route, shown.stops);
  const more = sections.flatMap(({ id, more: draw }) =>
    draw === undefined ? [] : [<Fragment key={id}>{draw(fitted)}</Fragment>],
  );
  return (
    <div ref={contents}>
      <section className="panel__section" aria-labelledby="stop-heading">
        <h3 id="stop-heading" className="panel__heading">
          {shown.heading}
        </h3>
        {shown.stops.length === 0 ? <p className="stop-panel__line">{CHOOSE_A_STOP}</p> : null}
        <div className="panel__controls">
          {sections.map(({ id, first }) => (
            <Fragment key={id}>{first(fitted)}</Fragment>
          ))}
          {more.length === 0 ? null : <More>{more}</More>}
        </div>
      </section>
    </div>
  );
}

/**
 * What the container holds for `shown`: its controls, keyed by the route and the stops, so React makes them afresh for
 * another selection and no control, nor text typed in it, is carried over; nothing with no route chosen.
 */
function stopContentsOf(
  store: Store,
  sections: readonly StopSection[],
  shown: Shown | null,
  held: RefObject<{ readonly id: string | null; readonly inMore: boolean }>,
): ReactElement | null {
  if (shown === null) return null;
  return <StopContents key={keyOf({ ...shown, heading: '' })} store={store} sections={sections} shown={shown} held={held} />;
}

/** The id of the panel's group, which takes focus from the outline's "Stop settings" button (CORE-07 stage 6). */
export const STOP_SETTINGS_ID = 'stop-settings';

/** The stop panel: the route's values for every stop, or the chosen stops' own. */
export function StopPanel({ store, sections, announce }: StopPanelProps) {
  const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
  const read = useCallback(() => keyOf(stopsShown(store.getState())), [store]);
  const key = useSyncExternalStore(subscribe, read, read);
  // Read again as the snapshot changes (the store holds what `key` was read from), so the panel draws what it says.
  const shown = useMemo(() => (key === '' ? null : stopsShown(store.getState())), [store, key]);
  const container = useRef<HTMLDivElement>(null);
  const held = useRef<{ readonly id: string | null; readonly inMore: boolean }>({ id: null, inMore: false });
  const selection = keyOf(shown === null ? null : { ...shown, heading: '' });
  useLayoutEffect(() => {
    const panel = container.current;
    const { id, inMore } = held.current;
    held.current = { id: null, inMore: false };
    if (panel === null) return;
    // A control of More stop settings is not drawn in the new contents (More is closed): its button takes focus.
    const found = id !== null && inMore && panel.querySelector(`[id="${CSS.escape(id)}"]`) === null ? MORE_ID : id;
    focusAgain(
      {
        find: (selectors) => panel.querySelector<HTMLElement>(selectors),
        focus: () => panel.focus(),
        focused: () => panel.ownerDocument.activeElement,
      },
      found,
    );
  }, [selection]);
  return (
    <FieldAnnouncer value={announce}>
      <div
        ref={container}
        id={STOP_SETTINGS_ID}
        className="stop-panel"
        role="group"
        aria-label={STOP_SETTINGS}
        tabIndex={-1}
      >
        {stopContentsOf(store, sections, shown, held)}
      </div>
    </FieldAnnouncer>
  );
}
