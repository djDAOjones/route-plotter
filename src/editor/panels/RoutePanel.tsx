// CORE-12, stage 4: the route panel's frame, as the scene panel's (ScenePanel.tsx) for the route selected: each
// section the catalogue lists for a route is a `<section>` named by a real `<h3>`, handed that route's settings
// (routeSections.ts) and never the store, inside the page's announcer. App.tsx mounts it in the Settings region,
// above the scene's sections (stage 4, sub-chat 280).
// - With no route selected, or the one selected gone, it draws one line saying what to do, in the same container.
// - Its contents are keyed by the route's id, so a route's controls are made afresh for another route: text typed in a
//   field and not entered is never carried to another route's field (it is given up, as an Open gives it up).
// - The container is a group named "Route settings" and takes focus (tabIndex -1, out of the tab order): when the route
//   shown changes while focus is in the contents, focus goes to the control with the same id in the new route's
//   contents, else to the container, and never falls to the page's body as the old contents go.
// - Its headings' ids are the section's id after `route-` (`route-line-heading`), so they never meet the scene's own
//   on one page.
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore, type ReactElement, type RefObject } from 'react';
import type { Announce } from '../kit/announce';
import { FieldAnnouncer } from '../kit/SettingField';
import type { Store } from '../store/store';
import { routeFittedOf, type RouteSection } from './routeSections';
import './panelLook.css';

/** What the route panel is handed: the store it edits, the sections it draws, the status region's voice. */
export interface RoutePanelProps {
  readonly store: Store;
  /** The route's sections, as the editor's catalogue lists them, in reading order. */
  readonly sections: readonly RouteSection[];
  /** The announcer that speaks into the shell's one status region; a number field says its refusals through it. */
  readonly announce?: Announce;
}

/**
 * The container's name, so focus put on it (as the route shown changes) lands on a named group, never an unnamed
 * element (PROBE-279, the cold review's point 2; WCAG 4.1.2): the route's settings, inside the Settings region.
 */
export const ROUTE_SETTINGS = 'Route settings';

/** The line drawn while no route is selected: what to do to see the route's controls. */
export const NO_ROUTE = 'Choose a route to see its line and lead';

/** What the store holds that the panel reads: the route selected and the routes the project holds. */
interface Held {
  readonly project: { readonly scene: { readonly routes: readonly { readonly id: string }[] } };
  readonly selection: { readonly route: string | null };
}

/** The id of the route the panel shows: the one selected, or null when none is or it is gone. */
export function routeShown(state: Held): string | null {
  const { route } = state.selection;
  return route !== null && state.project.scene.routes.some((each) => each.id === route) ? route : null;
}

/**
 * What the rule reads of the contents as they go (an `HTMLElement`'s own members), so it can be proved on
 * stand-ins.
 */
export interface Contents<N> {
  readonly ownerDocument: { readonly activeElement: N | null };
  contains(node: N | null): boolean;
}

/**
 * Which control held focus in `contents` as they go: the id of the focused element or of its nearest ancestor with
 * one; '' when focus was in them on nothing with an id; null when focus was elsewhere, so nothing is to be moved.
 */
export function focusHeldIn<N extends { closest(selectors: string): { readonly id: string } | null }>(
  contents: Contents<N> | null,
): string | null {
  if (contents === null) return null;
  const active = contents.ownerDocument.activeElement;
  if (active === null || !contents.contains(active)) return null;
  return active.closest('[id]')?.id ?? '';
}

/** What the rule reads of the panel's container, so it can be proved on stand-ins. */
export interface Container<N extends { focus(): void }> {
  /** The first element inside the container that `selectors` match, or null. */
  find(selectors: string): N | null;
  /** Focuses the container itself. */
  focus(): void;
  /** The element focused on the page now. */
  focused(): unknown;
}

/**
 * Where focus goes inside the element with the id `id`: the element itself when it takes focus, else the radio picked
 * in it (a group of swatches, ARIA radios since PROBE-282), else its first control, a group's Tab stop among them (the
 * radio with tabindex 0, the first when none is picked).
 */
export function stopsFor(id: string): readonly string[] {
  const at = `[id="${id}"]`;
  return [
    `${at}:is(input, select, textarea, button)`,
    `${at} [role="radio"][aria-checked="true"]`,
    `${at} :is(input, select, textarea, button, [role="radio"][tabindex="0"])`,
  ];
}

/**
 * After the route shown has changed, with `held` what `focusHeldIn` found as the old contents went: focus goes to the
 * control with that id in the new contents, else to the container, so it never stays on the page's body. Nothing
 * moves when focus was not in the contents.
 */
export function focusAgain<N extends { focus(): void }>(container: Container<N>, held: string | null): void {
  if (held === null) return;
  const plain = held !== '' && !/["\\]/.test(held);
  const into = plain
    ? (stopsFor(held).map((selectors) => container.find(selectors)).find((found) => found !== null) ?? null)
    : null;
  into?.focus();
  if (into === null || container.focused() !== into) container.focus();
}

/** One route's sections; as they go, which control held focus in them is kept in `held` for the panel. */
function RouteContents({
  store,
  sections,
  routeId,
  held,
}: {
  readonly store: Store;
  readonly sections: readonly RouteSection[];
  readonly routeId: string;
  readonly held: RefObject<string | null>;
}) {
  const contents = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const around = contents.current;
    return () => {
      // React runs this before the sections' own (a parent's first), and before the contents leave the page.
      held.current = focusHeldIn<Element>(around);
    };
  }, [held]);
  const fitted = routeFittedOf(store, routeId);
  return (
    <div ref={contents}>
      {sections.map(({ id, title, draw }) => (
        <section key={id} className="panel__section" aria-labelledby={`route-${id}-heading`}>
          <h3 id={`route-${id}-heading`} className="panel__heading">
            {title}
          </h3>
          <div className="panel__controls">{draw(fitted)}</div>
        </section>
      ))}
    </div>
  );
}

/**
 * What the container holds for the route `routeId`: its sections, keyed by its id, so React makes them afresh for
 * another route and no control, nor text typed in it, is carried over; or, with none, the line saying to choose one.
 */
export function contentsOf(
  store: Store,
  sections: readonly RouteSection[],
  routeId: string | null,
  held: RefObject<string | null>,
): ReactElement {
  if (routeId === null) return <p className="route-panel__none">{NO_ROUTE}</p>;
  return <RouteContents key={routeId} store={store} sections={sections} routeId={routeId} held={held} />;
}

/** The selected route's sections, or the line saying to choose one. */
export function RoutePanel({ store, sections, announce }: RoutePanelProps) {
  const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
  const read = useCallback(() => routeShown(store.getState()), [store]);
  const routeId = useSyncExternalStore(subscribe, read, read);
  const container = useRef<HTMLDivElement>(null);
  const held = useRef<string | null>(null);
  useLayoutEffect(() => {
    const panel = container.current;
    const found = held.current;
    held.current = null;
    if (panel === null) return;
    focusAgain(
      {
        find: (selectors) => panel.querySelector<HTMLElement>(selectors),
        focus: () => panel.focus(),
        focused: () => panel.ownerDocument.activeElement,
      },
      found,
    );
  }, [routeId]);
  return (
    <FieldAnnouncer value={announce}>
      <div ref={container} className="route-panel" role="group" aria-label={ROUTE_SETTINGS} tabIndex={-1}>
        {contentsOf(store, sections, routeId, held)}
      </div>
    </FieldAnnouncer>
  );
}
