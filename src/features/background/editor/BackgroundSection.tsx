// CORE-12, stage 3: the background's editor part, the scene panel's Background section (the plan's §8, rule 3). It is
// handed one `Setting` for each of the background's settings and never the store; the panel's frame (src/editor/panels/)
// draws its heading. Its ranges are the model's own declarations, so the control and the open check keep one range
// (DEF-20.2's rule). Three controls: Show image, a switch whose help says what off stops and what stays; Tint, a slider
// read out in words (darker, lighter, none), never as a signed number; Zoom, a slider in per cent.
// CORE-20: Choose image, above them, so an author can start from their own map (Joe, 17 Dec 2026: "Yes, right after
// CORE-19 (Recommended)"). The section is handed the session's chooser and whether the project holds a picture
// (sections.ts, `PictureControl`), never the store; it draws from them alone:
// 1. One control, the kit's `FileButton`, `id="background-choose-image"`, "Choose image" (v3's word, CORE-20.A7),
//    offering PNG, JPEG and WebP first; any file chosen is judged by what it holds (pictureLogic.ts, io's gate).
// 2. While the project has no picture, one line of help under it, tied to it by `aria-describedby`: what to do first.
// 3. While a picture is read and judged, Carbon's `InlineLoading`, "Loading <name>…", in a polite live region, as
//    Open's busy line (Open.tsx point 4).
// 4. A refusal held: Carbon's `InlineNotification`, kind error, `role="alert"`, titled "Could not use <name>", its
//    words io's as they stand, one Close. Carbon's own closing is refused, so what shows is the chooser's state; Close
//    puts focus back on the button before the notice goes, so focus never falls to the page's body; so does anything
//    else that ends it while focus is in it (an Open, by its keys). It carries Open's notice class, `open-notice`
//    (DEF-102), so frameLook.css draws it in paired system colours when colours are forced.
// 5. A file's name is text a user's file brought: it is drawn as text, never as markup.
// 6. The busy line and the refusal carry `file-notice`: frameLook.css breaks a file's name anywhere in them, as in
//    Open's notice, so a long one with no spaces wraps inside the page at 320 px (1.4.10; Codex round 1, finding 3).
import { InlineLoading, InlineNotification } from '@carbon/react';
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { Scene } from '../../../core/model/scene';
import type { Setting } from '../../../editor/kit/controls';
import { FileButton } from '../../../editor/kit/FileButton';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { SettingSwitch } from '../../../editor/kit/SettingSwitch';
import { BACKGROUND } from '../model/background';

type Values = Scene['settings']['background'];

/** Something read and watched, never edited; its calls stand alone, as React's `useSyncExternalStore` calls them. */
interface Watched<T> {
  readonly read: () => T;
  readonly subscribe: (listener: () => void) => () => void;
}

/** The session's picture chooser as Choose image needs it (src/editor/shell/pictureLogic.ts), never the store. */
export interface ImageChooser extends Watched<{
  readonly choosing: boolean;
  readonly refusal: { readonly message: string } | null;
  readonly name: string | null;
}> {
  readonly chooseFile: (file: File) => unknown;
  readonly dismiss: () => void;
}

/** What the Background section is handed: the background's settings and the picture's control, never the store. */
export interface BackgroundSectionProps {
  /** One setting for each of the background's fields, made by the shell's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
  /** CORE-20: the session's chooser, and whether the project holds a picture now. */
  readonly picture: { readonly chooser: ImageChooser; readonly pictured: Watched<boolean> };
}

/** Every word of Choose image; a refusal's own words are io's. */
export const CHOOSE_IMAGE_WORDS = Object.freeze({
  /** The button: v3's "Choose image" (CORE-20.A7; Joe's card said "Choose picture"). */
  button: 'Choose image',
  /** The line of help while the project has no picture (CORE-20.A5). */
  empty: 'No image yet: choose one to draw your route on it.',
  /** The busy line. */
  loading: (name: string | null) => (name === null ? 'Loading the image…' : `Loading ${name}…`),
  /** A refusal's title, as Open's "Could not open <name>". */
  refused: (name: string | null) => `Could not use ${name ?? 'the image'}`,
  /** The refusal's close button's name. */
  close: 'Close',
  /** The refusal's icon's name, said before its title. */
  error: 'Error',
});

const CHOOSE_ID = 'background-choose-image';
const CHOOSE_HELP_ID = `${CHOOSE_ID}-help`;
/** frameLook.css's class for a notice that may carry a file's name: it wraps anywhere at 320 px (1.4.10). */
const FILE_NOTICE = 'file-notice';
/** The kinds of file the chooser offers first: the three a project may hold (io's `IMAGE_TYPES`). */
const ACCEPT = ['.png', '.jpg', '.jpeg', '.webp'];

/** Choose image: the button, its line of help on an empty project, and what the chooser holds (points 1 to 5). */
function ChooseImage({ chooser, pictured }: BackgroundSectionProps['picture']) {
  const { choosing, refusal, name } = useSyncExternalStore(chooser.subscribe, chooser.read, chooser.read);
  const hasPicture = useSyncExternalStore(pictured.subscribe, pictured.read, pictured.read);
  return (
    <>
      <FileButton
        id={CHOOSE_ID}
        accept={ACCEPT}
        describedBy={hasPicture ? undefined : CHOOSE_HELP_ID}
        onChoose={(file) => {
          chooser.chooseFile(file);
        }}
      >
        {CHOOSE_IMAGE_WORDS.button}
      </FileButton>
      {hasPicture ? null : (
        <p id={CHOOSE_HELP_ID} className="cds--form__helper-text">
          {CHOOSE_IMAGE_WORDS.empty}
        </p>
      )}
      {choosing ? (
        <InlineLoading className={FILE_NOTICE} description={CHOOSE_IMAGE_WORDS.loading(name)} aria-live="polite" />
      ) : null}
      {choosing || refusal === null ? null : (
        <Refusal
          title={CHOOSE_IMAGE_WORDS.refused(name)}
          message={refusal.message}
          onClose={() => {
            chooser.dismiss();
          }}
        />
      )}
    </>
  );
}

/** Choose image's refusal (point 4): Close, or anything else that ends it, leaves focus on the button. */
function Refusal({ title, message, onClose }: { title: string; message: string; onClose: () => void }) {
  const notice = useRef<HTMLDivElement>(null);
  // Codex round 1's named limit: an Open (or a new choice) clears the refusal too. Run as the notice goes, while it is
  // still in the page: focus held in it moves to the button, never to the page's body.
  useLayoutEffect(() => {
    const box = notice.current;
    return () => {
      if (box?.contains(document.activeElement)) document.getElementById(CHOOSE_ID)?.focus();
    };
  }, []);
  return (
    <div ref={notice} className={FILE_NOTICE}>
      <InlineNotification
        className="open-notice"
        kind="error"
        role="alert"
        title={title}
        subtitle={message}
        aria-label={CHOOSE_IMAGE_WORDS.close}
        statusIconDescription={CHOOSE_IMAGE_WORDS.error}
        onClose={() => {
          document.getElementById(CHOOSE_ID)?.focus();
          onClose();
          return false;
        }}
      />
    </div>
  );
}

/**
 * The tint in words, so no one has to read a minus sign as "darker": the thumb's value, or, with `end`, the word at
 * that end of the range.
 */
export function tintWords(value: number, end?: 'start' | 'end'): string {
  if (end === 'start') return 'Darker';
  if (end === 'end') return 'Lighter';
  if (value === 0) return 'No tint';
  return value < 0 ? `${String(-value)}% darker` : `${String(value)}% lighter`;
}

/** What the switch's help says: what turning it off stops, and what keeps working. */
export const SHOW_IMAGE_HELP = 'Off hides the image while editing, playing and in exports. Routes stay where they are.';

const { tint, zoom } = BACKGROUND.settings;

/** The Background section's controls, in reading order. */
export function BackgroundSection({ settings, picture }: BackgroundSectionProps) {
  return (
    <>
      <ChooseImage chooser={picture.chooser} pictured={picture.pictured} />
      <SettingSwitch id="background-show-image" labelText="Show image" help={SHOW_IMAGE_HELP} setting={settings.showImage} />
      <SettingSlider id="background-tint" labelText="Tint" setting={settings.tint} min={tint.min} max={tint.max} step={1} readout={tintWords} />
      <SettingSlider id="background-zoom" labelText="Zoom" setting={settings.zoom} min={zoom.min} max={zoom.max} step={1} unit="%" />
    </>
  );
}
