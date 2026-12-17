// CORE-05, stage 5: the frame every control of the page stands in (brief 69). It owns the layout and nothing else: no
// store, no transport, no key. Its props are the slots. The header is Carbon's `Header` (a `<header>`, the page's one
// banner) holding the product's name as the page's one `h1`, not a link (Carbon's `HeaderName` is one, and a link that
// goes nowhere is a control that does nothing), and Help's button at its end, its word showing (D191: words, not
// icons). Carbon fixes its header over the page; the theme (src/ui/theme.scss) undoes that, so nothing of the author's
// covers a focused control (2.4.12). Then the page's `main`: the named slots, each a node or nothing. A slot not filled
// draws nothing at all: no empty landmark, heading or column. A filled one stands in a region named by its visible
// heading. Where each stands (brief 69's ruling 6, to be confirmed by the owner when the first is filled): a left
// column, the outline over the points list; the centre, the preview over the play bar; a right
// column, the panels over the export panel. Reading and focus order: header, outline, points list, preview, play bar,
// panels, export panel; under 66rem one column in that same order (frameLook.css), but under 50rem (D332, below) the
// centre comes first. With only the centre filled, the centre takes the page.
// Stage 6 (brief 75, ruling 4) adds two places for Open, each drawing nothing unfilled: `open`, in the header's actions
// before Help (Help stays last, at the header's end, as v3's was), and `notice`, first in `main`, before the columns and
// across their whole width, in a plain `div` (no landmark, no heading: an alert names itself). Reading order: header,
// name, Open, Help; then the notice, then the columns.
// CORE-06 (D209): the centre's paragraph is gone, and with it the slot that held it. The centre column stands at the
// top of its row (frameLook.css), its height its own content's, never a taller neighbour's.
// CORE-12 stage 7, D332, the owner's answer of 5 Dec 2026, word for word: "Preview first, from stage 3 (Recommended)".
// Under 50rem (about 800 px) wide, the centre (the preview over the play bar) stands before the left column (the
// lists), so a drawing hand keeps the preview in sight as the lists grow; from 50rem the page is as before. The page's
// own order changes, not only where things are drawn (no CSS order), so reading and Tab meet what is seen in the order
// it is seen (1.3.2, 2.4.3). The two columns keep their keys, so React moves one rather than drawing either again (the
// preview's canvas stays); when the width crosses 50rem, focus inside the one moved is put back (`useWide`).
import { Content, Header } from '@carbon/react';
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import './frameLook.css';

export interface FrameProps {
  /** The header's last button: Help. */
  readonly help: ReactNode;
  /** The header's button before Help: Open. */
  readonly open?: ReactNode;
  /** Open's notice: first in `main`, across the columns. */
  readonly notice?: ReactNode;
  readonly outline?: ReactNode;
  readonly pointsList?: ReactNode;
  readonly preview?: ReactNode;
  /** The play bar. */
  readonly transport?: ReactNode;
  readonly panels?: ReactNode;
  readonly exportPanel?: ReactNode;
  /** What stands in `main` after the columns and is not seen at rest: the status region, Help's dialog. */
  readonly children?: ReactNode;
}

/** The page's name: its one `h1`, which also names the banner. */
export const PAGE_NAME = 'Route Plotter';
const NAME_ID = 'page-name';

/** Each slot's region: its id and the name its heading shows (the glossary's words). The play bar has none: it is
 *  already a group named "Playback", and stands in the centre as it is. */
export const SLOTS = {
  outline: { id: 'outline', name: 'Outline' },
  pointsList: { id: 'points', name: 'Points' },
  preview: { id: 'preview', name: 'Preview' },
  panels: { id: 'settings', name: 'Settings' },
  exportPanel: { id: 'export', name: 'Export' },
} as const;
type Slot = keyof typeof SLOTS;

const filled = (node: ReactNode): boolean => node !== undefined && node !== null && node !== false;

/** A filled slot in a region named by its heading; an empty one, nothing. */
function region(slot: Slot, node: ReactNode): ReactNode {
  if (!filled(node)) return null;
  const { id, name } = SLOTS[slot];
  return (
    <section key={id} className="frame__region" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="frame__heading">
        {name}
      </h2>
      {node}
    </section>
  );
}

/** A column holding its filled regions in order; with none, nothing. */
function column(place: string, regions: readonly ReactNode[]): ReactNode {
  const shown = regions.filter((r) => r !== null);
  return shown.length ? (
    <div key={place} className={`frame__column frame__column--${place}`}>
      {shown}
    </div>
  ) : null;
}

/** D332: from this width the lists stand before the preview, as before; under it, the preview first. */
export const WIDE = '(min-width: 50rem)';
/** Where no width can be asked (no `matchMedia`, as in Node), the page is as it was before D332. */
const isWide = (): boolean => typeof matchMedia !== 'function' || matchMedia(WIDE).matches;

/**
 * Whether the window is at least 50rem wide, heard as it changes. Moving a column out of the page and back in takes
 * focus from a control inside it, so the control that had focus when the width crossed is given it back.
 */
function useWide(): boolean {
  const had = useRef<Element | null>(null);
  const subscribe = useCallback((changed: () => void) => {
    if (typeof matchMedia !== 'function') return () => undefined;
    const query = matchMedia(WIDE);
    const heard = () => {
      had.current = document.activeElement;
      changed();
    };
    query.addEventListener('change', heard);
    return () => {
      query.removeEventListener('change', heard);
    };
  }, []);
  const wide = useSyncExternalStore(subscribe, isWide, isWide);
  useLayoutEffect(() => {
    const was = had.current;
    had.current = null;
    if (was instanceof HTMLElement && was.isConnected && document.activeElement !== was) {
      was.focus({ preventScroll: true });
    }
  }, [wide]);
  return wide;
}

/** The frame every control of the page stands in: it lays out the slots it is given and owns nothing else. */
export function Frame({ help, open, notice, outline, pointsList, preview, transport, panels, exportPanel, children }: FrameProps) {
  const wide = useWide();
  const left = column('left', [region('outline', outline), region('pointsList', pointsList)]);
  const right = column('right', [region('panels', panels), region('exportPanel', exportPanel)]);
  const sides = [left !== null && 'frame--left', right !== null && 'frame--right'].filter(Boolean).join(' ');
  const centre = (
    <div key="centre" className="frame__column frame__column--centre">
      {region('preview', preview)}
      {filled(transport) && transport}
    </div>
  );
  return (
    <>
      <Header aria-labelledby={NAME_ID} className="frame__header">
        <h1 id={NAME_ID} className="frame__name">
          {PAGE_NAME}
        </h1>
        <div className="frame__actions">
          {filled(open) && open}
          {help}
        </div>
      </Header>
      <Content className={sides ? `frame ${sides}` : 'frame'}>
        {filled(notice) && <div className="frame__notice">{notice}</div>}
        {wide ? [left, centre] : [centre, left]}
        {right}
        {children}
      </Content>
    </>
  );
}
