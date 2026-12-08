// CORE-12, stage 3: the scene panel's frame. It draws the sections the catalogue lists for one of the shell's slots,
// each a `<section>` named by a real `<h3>` (the slot's own heading is the frame's `<h2>`): a heading is a heading, with
// no button role around it, so every section is found by heading and by region (UI-06 B-21). Sections do not fold, so
// there is no folded header to lose its focus ring (UI-06 B-02; CORE-12.A7). Each section is handed the store's one
// set of settings (sections.ts) and never the store.
import type { Store } from '../store/store';
import { fittedOf, type SceneSection } from './sections';
import './panelLook.css';

export interface ScenePanelProps {
  readonly store: Store;
  /** The scene's sections, as the editor's catalogue lists them. */
  readonly sections: readonly SceneSection[];
  /** The frame's slot this panel stands in; it draws the sections listed for it, in the catalogue's order. */
  readonly slot: SceneSection['slot'];
}

/** The scene's sections for one slot of the frame. */
export function ScenePanel({ store, sections, slot }: ScenePanelProps) {
  const fitted = fittedOf(store);
  return (
    <>
      {sections
        .filter((section) => section.slot === slot)
        .map(({ id, title, draw }) => (
          <section key={id} className="panel__section" aria-labelledby={`${id}-heading`}>
            <h3 id={`${id}-heading`} className="panel__heading">
              {title}
            </h3>
            <div className="panel__controls">{draw(fitted)}</div>
          </section>
        ))}
    </>
  );
}
