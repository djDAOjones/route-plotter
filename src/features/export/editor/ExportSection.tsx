// CORE-12, stage 3: the export settings' editor part, the section in the frame's Export region (plan 244, choice 3).
// It is handed one `Setting` for each of the export's settings and never the store. One control for each field the
// model declares and no other (the model holds no engine-only key): Width and Height, number fields in pixels, whose
// refusals are the declarations' own words; Frames a second, a slider over the model's own range; Text labels, a
// switch.
// CORE-08 stage 4: two parts more.
// 1. Video size, first: the width and height as one choice, one undo step. It offers v3's three presets with their
//    shapes, and the picture's own size when there is a picture a video can have the size of (`videoSizeFor`). The
//    size held is always the one shown: any other is "Custom", in the list only while it is held, so nothing in the
//    list does nothing. It stands before Width, so an error under Width never moves it.
// 2. Text labels, v3's "Include in export" switch of that name (wish CORE-04.15). v3's other, "Background image", was
//    Show image itself (UI-08), and v4 has the one switch, under Background; a line here says that it is how to export
//    without the image. v3's third, "Camera movement", comes with the camera (FEAT-06).
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import type { Scene } from '../../../core/model/scene';
import type { Setting, SizeWord, Watched } from '../../../editor/kit/controls';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { SettingSwitch } from '../../../editor/kit/SettingSwitch';
import { EXPORT, VIDEO_SIZES, videoSizeFor } from '../model/export';

type Values = Scene['settings']['export'];

/** What the Video export section is handed: the export's settings, so the section never reaches the store. */
export interface ExportSectionProps {
  /** One setting for each of the export's fields, made by the shell's fitter. */
  readonly settings: { readonly [K in keyof Values]: Setting<Values[K]> };
  /** The width and height as one choice. */
  readonly size: Setting<SizeWord>;
  /** The background picture's own size, or null with none. */
  readonly pictureSize: Watched<SizeWord | null>;
}

/** The section's words that more than one place reads. */
export const EXPORT_SECTION_WORDS = Object.freeze({
  /** The switch's help, in Show image's pattern: what off stops, and what stays. */
  textLabelsHelp: 'Off hides every stop’s label while editing, playing and in exports. Their words are kept.',
  /** How to export with no picture; labels have the switch above it. */
  withoutImage: 'To export without the image, on white, turn off Show image under Background.',
});

const { frameRate } = EXPORT.settings;

const wordOf = ({ width, height }: { readonly width: number; readonly height: number }): SizeWord =>
  `${width}x${height}`;
const said = (word: SizeWord): string => word.replace('x', ' by ');

/** The sizes offered, in order: the presets, the picture's when it has one of its own, and the one held if no other. */
export function sizeChoices(held: SizeWord | undefined, picture: SizeWord | null) {
  const [width = NaN, height = NaN] = picture?.split('x').map(Number) ?? [];
  const fitted = picture === null ? null : videoSizeFor({ width, height });
  const own = fitted === null ? null : wordOf(fitted);
  // Scaled to what a video may be, the size is no longer the image's, only its shape.
  const like = own === picture ? 'as the image' : 'the image’s shape';
  const presets = VIDEO_SIZES.map((each) => {
    const value = wordOf(each);
    return { value, text: `${said(value)} (${each.shape}${value === own ? `, ${like}` : ''})` };
  });
  const offered = (word: SizeWord) => presets.some(({ value }) => value === word);
  const image = own === null || offered(own) ? [] : [{ value: own, text: `${said(own)} (${like})` }];
  const custom = held === undefined || offered(held) || held === own
    ? []
    : [{ value: held, text: `${said(held)} (custom)` }];
  return [...presets, ...image, ...custom];
}

/** What `watched` reads now, drawn again as it changes. */
function useWatched<T>(watched: { read(): T; subscribe(listener: () => void): () => void }): T {
  const subscribe = useCallback((listener: () => void) => watched.subscribe(listener), [watched]);
  const read = useCallback(() => watched.read(), [watched]);
  return useSyncExternalStore(subscribe, read, read);
}

/** Video size: the width and height as one choice (point 1). */
function VideoSize({ size, pictureSize }: Pick<ExportSectionProps, 'size' | 'pictureSize'>) {
  const held = useWatched(size);
  const picture = useWatched(pictureSize);
  const choices = useMemo(() => sizeChoices(held, picture), [held, picture]);
  return <SettingChoice id="export-size" labelText="Video size" setting={size} choices={choices} />;
}

/** The Video export section's controls, in reading order. */
export function ExportSection({ settings, size, pictureSize }: ExportSectionProps) {
  return (
    <>
      <VideoSize size={size} pictureSize={pictureSize} />
      <SettingField id="export-width" labelText="Width (pixels)" setting={settings.width} />
      <SettingField id="export-height" labelText="Height (pixels)" setting={settings.height} />
      <SettingSlider id="export-frame-rate" labelText="Frames a second" setting={settings.frameRate} min={frameRate.min} max={frameRate.max} step={1} />
      <SettingSwitch
        id="export-text-labels" labelText="Text labels" help={EXPORT_SECTION_WORDS.textLabelsHelp}
        setting={settings.textLabels}
      />
      <p className="cds--form__helper-text">{EXPORT_SECTION_WORDS.withoutImage}</p>
    </>
  );
}
