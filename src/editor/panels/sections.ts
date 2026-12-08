// CORE-12, stage 3: what a scene section is to the panel's frame, and the settings it is handed. A section is a feature's
// editor part as the editor's catalogue lists it (src/features/catalogue.editor.ts, EDITOR_SECTIONS): its heading, the
// frame's slot it stands in, and how to draw its controls from the `Setting`s of its own module. The frame owns the
// wiring to the store, as the shell owns dispatch (the plan's rule 3): `fittedOf` makes each module's settings once for
// the store's life, so a control is handed the same `Setting` at every draw and a slider never gets a new one
// (D277's second debt, read since CORE-16 as: one slider, one setting, for the page's life).
import type { ReactNode } from 'react';
import type { Scene } from '../../core/model/scene';
import type { Setting } from '../kit/controls';
import { sceneSetting } from '../shell/settings';
import type { Store } from '../store/store';

type SceneSettings = Scene['settings'];
/** One `Setting` for each field of one scene module. */
type SettingsOf<M extends keyof SceneSettings> = { readonly [K in keyof SceneSettings[M]]: Setting<SceneSettings[M][K]> };

/**
 * The settings of each scene module the panel shows, the same ones for the store's life. Written out field by field,
 * so a field a module gains is a type error here until it is fitted, and so is a control for it.
 */
export interface Fitted {
  readonly background: SettingsOf<'background'>;
  readonly clock: SettingsOf<'clock'>;
  readonly export: SettingsOf<'export'>;
}

/** One section of the scene panel, as the editor's catalogue lists it. */
export interface SceneSection {
  /** Its id on the page: its heading's id is made from it. */
  readonly id: string;
  /** Its heading, in sentence case. */
  readonly title: string;
  /** The frame's slot it stands in: the Settings region, or the Export region. */
  readonly slot: 'panels' | 'exportPanel';
  /** Its controls, drawn from the settings it is handed. */
  readonly draw: (fitted: Fitted) => ReactNode;
}

const FITTED = new WeakMap<Store, Fitted>();

/** The one set of settings for `store`: made the first time they are asked for and kept. */
export function fittedOf(store: Store): Fitted {
  const found = FITTED.get(store);
  if (found !== undefined) return found;
  const fitted: Fitted = {
    background: {
      showImage: sceneSetting(store, 'background', 'showImage'),
      tint: sceneSetting(store, 'background', 'tint'),
      zoom: sceneSetting(store, 'background', 'zoom'),
    },
    clock: {
      length: sceneSetting(store, 'clock', 'length'),
      fixedLengthMs: sceneSetting(store, 'clock', 'fixedLengthMs'),
      holdAtStartMs: sceneSetting(store, 'clock', 'holdAtStartMs'),
      holdAtEndMs: sceneSetting(store, 'clock', 'holdAtEndMs'),
    },
    export: {
      width: sceneSetting(store, 'export', 'width'),
      height: sceneSetting(store, 'export', 'height'),
      frameRate: sceneSetting(store, 'export', 'frameRate'),
    },
  };
  FITTED.set(store, fitted);
  return fitted;
}
