// CORE-12, stage 3: the scene panel's frame. It draws the sections the catalogue lists for one of the shell's slots,
// each a `<section>` named by a real `<h3>` (the slot's own heading is the frame's `<h2>`): a heading is a heading, with
// no button role around it, so every section is found by heading and by region (UI-06 B-21). Sections do not fold, so
// there is no folded header to lose its focus ring (UI-06 B-02; CORE-12.A7). Each section is handed the store's one
// set of settings (sections.ts) and never the store.
// CORE-12, stage 3 (the owner's answer to FINDING-270's second point, "Announce it, as stage 1 does (Recommended)"):
// the panel is handed the page's announcer, as the lists are (App.tsx), and hands it to every number field in its
// sections (the kit's `FieldAnnouncer`), so a refusal is said in the shell's one status region. No section is told.
// CORE-20: the panel is handed the session's picture chooser too, and hands each section it with whether the project
// holds a picture (sections.ts, `PictureControl`): Background's Choose image draws from them, never from the store.
import { useMemo } from 'react';
import type { Announce } from '../kit/announce';
import { FieldAnnouncer } from '../kit/SettingField';
import type { Store } from '../store/store';
import { fittedOf, picturedOf, pictureSizeOf, type PictureControl, type SceneSection } from './sections';
import './panelLook.css';

/** What the scene panel is handed: the store it edits, the sections and slot it draws, the status region's voice. */
export interface ScenePanelProps {
  readonly store: Store;
  /** The scene's sections, as the editor's catalogue lists them. */
  readonly sections: readonly SceneSection[];
  /** The frame's slot this panel stands in; it draws the sections listed for it, in the catalogue's order. */
  readonly slot: SceneSection['slot'];
  /** The announcer that speaks into the shell's one status region; a number field says its refusals through it. */
  readonly announce?: Announce;
  /** The session's picture chooser, for Choose image (CORE-20). */
  readonly chooser: PictureControl['chooser'];
}

/** The scene's sections for one slot of the frame. */
export function ScenePanel({ store, sections, slot, announce, chooser }: ScenePanelProps) {
  const fitted = fittedOf(store);
  const picture = useMemo((): PictureControl => ({
    chooser, pictured: picturedOf(store), size: pictureSizeOf(store),
  }), [chooser, store]);
  return (
    <FieldAnnouncer value={announce}>
      {sections
        .filter((section) => section.slot === slot)
        .map(({ id, title, draw }) => (
          <section key={id} className="panel__section" aria-labelledby={`${id}-heading`}>
            <h3 id={`${id}-heading`} className="panel__heading">
              {title}
            </h3>
            <div className="panel__controls">{draw(fitted, picture)}</div>
          </section>
        ))}
    </FieldAnnouncer>
  );
}
