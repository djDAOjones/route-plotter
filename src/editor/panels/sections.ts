// CORE-12, stage 3: what a scene section is to the panel's frame, and the settings it is handed. A section is a feature's
// editor part as the editor's catalogue lists it (src/features/catalogue.editor.ts, EDITOR_SECTIONS): its heading, the
// frame's slot it stands in, and how to draw its controls from the `Setting`s of its own module. The frame owns the
// wiring to the store, as the shell owns dispatch (the plan's rule 3): `fittedOf` makes each module's settings once for
// the store's life, so a control is handed the same `Setting` at every draw and a slider never gets a new one
// (D277's second debt, read since CORE-16 as: one slider, one setting, for the page's life).
// FINDING-269 (the owner's "Drop it on open (Recommended)", 8 Dec 2026): each setting also says which opening of a
// project it is read from, so a number field gives up text typed for a project since replaced (the kit's controls.ts,
// point 2). The store's Opens are counted from `heed`, the one call that hears an Open as an Open (D327): the store's
// Open is the only thing that replaces the project it holds (the page's "Open project" today; whatever comes to
// replace it later, a new project or a recovered one, is told here only if it goes through that Open), and an edit,
// an Undo and a Redo never raise the count.
// CORE-12, stage 4: the count is now the store's, not the scene panel's: `withOpening` keeps one heeder a store for
// the scene's settings and the route's (routeSections.ts, `routeFittedOf`) alike, so both say the same opening. The
// shell's bare fitters (src/editor/shell/settings.ts) still name none: a stop's fields (`stopSetting`), and a
// `routeSetting` or `sceneSetting` made outside these panels, keep their typed text across an Open until their panel
// wraps them as these are.
import type { ReactNode } from 'react';
import type { Project } from '../../adapters/io/format';
import { sizeOf } from '../../adapters/io/images';
import type { Scene } from '../../core/model/scene';
import type { Setting, Watched } from '../kit/controls';
import type { PictureChooser } from '../shell/pictureLogic';
import { sceneSetting, videoSizeSettings, type SizeWord } from '../shell/settings';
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
  /** The export's width and height as one choice (CORE-08 stage 4). */
  readonly videoSize: Setting<SizeWord>;
}

/**
 * CORE-20: what a section is handed for the project's picture, never the store: the session's chooser
 * (pictureLogic.ts), which Choose image hands a file and whose state it draws, and whether the project holds a picture
 * now, so an empty project can say what to do first. CORE-08 stage 4: and the background picture's own size, for Video
 * size to offer; null with no picture, or with one whose header does not say.
 */
export interface PictureControl {
  readonly chooser: Pick<PictureChooser, 'read' | 'subscribe' | 'chooseFile' | 'dismiss'>;
  readonly pictured: Watched<boolean>;
  readonly size: Watched<SizeWord | null>;
}

/** One section of the scene panel, as the editor's catalogue lists it. */
export interface SceneSection {
  /** Its id on the page: its heading's id is made from it. */
  readonly id: string;
  /** Its heading, in sentence case. */
  readonly title: string;
  /** The frame's slot it stands in: the Settings region, or the Export region. */
  readonly slot: 'panels' | 'exportPanel';
  /** Its controls, drawn from the settings it is handed and, for the background's, the picture's control (CORE-20). */
  readonly draw: (fitted: Fitted, picture: PictureControl) => ReactNode;
}

/** Each store's count of Opens, read by every setting `withOpening` makes over it. */
const OPENINGS = new WeakMap<Store, () => number>();

/**
 * How many projects `store` has opened, read now: one heeder a store counts them, made the first time it is asked for
 * and kept for the store's life, gone with it. One for the scene's settings and the route's alike, so a scene field
 * and a route field never disagree about which opening they are read from.
 */
function openingsOf(store: Store): () => number {
  const found = OPENINGS.get(store);
  if (found !== undefined) return found;
  let opening = 0;
  // Heeded before any setting `withOpening` makes can be subscribed to, and those that heed are told in the order they
  // asked: so the count has risen by the time a setting's own listener is told of the Open.
  // Until then, inside the store's own telling of that Open, the store holds the opened project and the count is
  // still the old one: a field's commit made there would enter text typed for the project that is gone. Not
  // reachable on the page today because nothing commits or moves focus inside that telling (React's listeners only
  // schedule a draw), and the heeders run before the Open returns.
  store.heed((heard) => {
    if (heard.kind === 'open') opening += 1;
  });
  const read = () => opening;
  OPENINGS.set(store, read);
  return read;
}

/**
 * The shell's `setting` over `store`, saying its opening as well (FINDING-269), so a number field over it gives up
 * text typed for a project since replaced. The store's subscribers are told of an Open before those that heed, so
 * before the count has risen; the listener is therefore told once more after it, or a control whose value the Open
 * left the same would never be drawn again. Each setting's `subscribe` heeds too, and stops when its listener stops.
 */
export function withOpening<V>(store: Store, setting: Setting<V>): Setting<V> {
  const opening = openingsOf(store);
  return {
    ...setting,
    opening,
    subscribe: (listener) => {
      const quit = setting.subscribe(listener);
      const deaf = store.heed((heard) => {
        if (heard.kind === 'open') listener();
      });
      return () => {
        quit();
        deaf();
      };
    },
  };
}

const PICTURED = new WeakMap<Store, Watched<boolean>>();

/**
 * CORE-20: whether `store`'s project holds a picture (its first is the background), one for the store's life, so the
 * control watching it subscribes to the same one at every draw.
 */
export function picturedOf(store: Store): Watched<boolean> {
  const found = PICTURED.get(store);
  if (found !== undefined) return found;
  const pictured: Watched<boolean> = {
    read: () => store.getState().project.images.length > 0,
    subscribe: (listener) => store.subscribe(listener),
  };
  PICTURED.set(store, pictured);
  return pictured;
}

type ImageRecord = Project['images'][number];
/** Each picture's size as its header says it, read once for each: a store tells of every frame a scene plays. */
const HEADERS = new WeakMap<ImageRecord, SizeWord | null>();
const SIZES = new WeakMap<Store, Watched<SizeWord | null>>();

/** The size of `store`'s background picture (its first, as above), one for the store's life, as `picturedOf`'s is. */
export function pictureSizeOf(store: Store): Watched<SizeWord | null> {
  const found = SIZES.get(store);
  if (found !== undefined) return found;
  const size: Watched<SizeWord | null> = {
    read: () => {
      const record = store.getState().project.images[0];
      if (record === undefined) return null;
      const known = HEADERS.get(record);
      if (known !== undefined) return known;
      const header = sizeOf(record.bytes, record.type);
      const word: SizeWord | null = header === null ? null : `${header.width}x${header.height}`;
      HEADERS.set(record, word);
      return word;
    },
    subscribe: (listener) => store.subscribe(listener),
  };
  SIZES.set(store, size);
  return size;
}

const FITTED = new WeakMap<Store, Fitted>();

/**
 * The one set of settings for `store`: made the first time they are asked for and kept. Each says which opening of a
 * project it is read from (`withOpening`).
 */
export function fittedOf(store: Store): Fitted {
  const found = FITTED.get(store);
  if (found !== undefined) return found;
  const fit = <M extends keyof SceneSettings, K extends keyof SceneSettings[M]>(
    module: M,
    key: K,
  ): Setting<SceneSettings[M][K]> => withOpening(store, sceneSetting(store, module, key));
  const video = videoSizeSettings(store);
  const fitted: Fitted = {
    background: {
      showImage: fit('background', 'showImage'),
      tint: fit('background', 'tint'),
      zoom: fit('background', 'zoom'),
    },
    clock: {
      length: fit('clock', 'length'),
      fixedLengthMs: fit('clock', 'fixedLengthMs'),
      holdAtStartMs: fit('clock', 'holdAtStartMs'),
      holdAtEndMs: fit('clock', 'holdAtEndMs'),
    },
    export: {
      width: withOpening(store, video.width),
      height: withOpening(store, video.height),
      frameRate: fit('export', 'frameRate'),
      textLabels: fit('export', 'textLabels'),
    },
    videoSize: withOpening(store, video.size),
  };
  FITTED.set(store, fitted);
  return fitted;
}
