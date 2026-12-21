// CORE-12, stage 5a: the markers' editor part, the stop panel's Marker controls (the plan's §8, rule 3; DESIGN-289,
// section 1). It is handed one setting for each marker field, the route's markers' colour (FOLLOW while they take the
// line's), the line's colour (read only, for the chip of "Line’s colour") and the project's pictures; never the store.
// - The first view (`MarkerSection`): Marker, a choice of style; Marker colour, swatches. With no stop chosen the
//   colour offers "Line’s colour" first (the route's `colourFrom`, CORE-12.A67, the head colour's pattern); over stops
//   the Okabe-Ito eight alone.
// - More stop settings (`MarkerMore`): Marker shows (no stop chosen only: the route's alone), Marker size, Marker
//   picture (while the marker is your own picture), Marker turns (stops only, while the marker is your own picture:
//   the drawing turns only a picture, draw/markers.ts; wish CORE-12.43) and Marker angle (the same, and while the
//   picture turns with the route: the model reads the turn only then, look.ts and draw/markers.ts `turnOf`). Over
//   stops whose marker styles differ, neither picture nor turns shows, as no one marker is shown.
// - Marker turns and Marker angle only while the preview draws a marker's own picture (`picturesDrawn`, Codex round 1
//   of CORE-19): until it hands its pictures in (wish CORE-13.4) it draws that marker as a dot, which never turns, so
//   in their place over a picture stop a line says why there is no turn to set (CORE-19.A18).
// - Over stops, every control says "As route" and is drawn faint while the stops show the route's value (a colour,
//   "As route: Vermillion #D55E00" or "As route: Line’s colour"), and has Reset to route under it while they hold their
//   own value or a mix (the kit's stopControls.tsx). With no stop chosen, the settings are the route's own: neither.
//   Marker turns and Marker angle never: the route has neither, so they show the value the drawing uses (Fixed and 0°
//   where a stop holds none, stopLooks.ts), and a Reset would change nothing the author sees (wish CORE-12.44).
// - "Your own picture" is listed only while it is the marker shown, since no command adds a picture yet (as the
//   Lead section's head): a marker that came with its picture keeps its word, and no one picks one that has none. The
//   pictures have no names, so each is called by its place among the project's pictures ("Picture 1").
// - A marker size outside 4 to 16 pixels is refused in the design's words before the store is asked, never clamped.
// - As Marker picture, Marker turns or Marker angle goes while it has focus, focus goes to the choice that took it
//   away.
import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { MARKER_SETTINGS } from '../../../core/config/settings';
import { FOLLOW, NOT_AVAILABLE, type Swatch } from '../../../editor/kit/choices';
import type { Begun, Setting } from '../../../editor/kit/controls';
import { handFocusOn } from '../../../editor/kit/handFocus';
import { SettingChoice } from '../../../editor/kit/SettingChoice';
import { SettingColour } from '../../../editor/kit/SettingColour';
import { SettingField } from '../../../editor/kit/SettingField';
import { SettingSlider } from '../../../editor/kit/SettingSlider';
import { AS_ROUTE, asRouteOf, StopReset, useWhose, withinRange, type StopOrRoute } from '../../../editor/kit/stopControls';
import { LINES_COLOUR, OKABE_ITO } from '../../../editor/kit/swatches';
import type { MarkerStyle } from '../model/look';

type Appearance = (typeof MARKER_SETTINGS.appearance.choices)[number];
type Rotation = 'fixed' | 'auto';

/** What the Marker section is handed: settings only, so the section never reaches the store. */
export interface MarkerSectionProps {
  readonly settings: {
    readonly style: StopOrRoute<MarkerStyle>;
    /** With no stop chosen, the route's colour as one control (FOLLOW or its own); over stops, theirs. */
    readonly colour: StopOrRoute<string>;
    readonly size: StopOrRoute<number>;
    readonly picture: StopOrRoute<string | null>;
    /** When the route's markers show; null over stops (the route's alone). */
    readonly appearance: Setting<Appearance> | null;
    /** Whether a stop's picture turns with the route; null with no stop chosen (a stop's alone). */
    readonly rotation: StopOrRoute<Rotation> | null;
    /** A stop's further turn in degrees; null with no stop chosen. */
    readonly turn: StopOrRoute<number> | null;
    /** Where the turn's slider rests while the stops differ: the first stop's turn. */
    readonly turnFirst: (() => number | undefined) | null;
  };
  /** Whether stops are chosen (the stops view), or none (the route's own values, "Every stop"). */
  readonly stops: boolean;
  /** The route's markers' colour: FOLLOW while they take the line's colour; for a stop's "As route" words. */
  readonly routeColour: Setting<string>;
  /** The line's colour, only read, for the chip of "Line’s colour". */
  readonly lineColour: Setting<string>;
  /** The project's pictures' ids, in saved order. */
  readonly pictures: { read(): readonly string[]; subscribe(listener: () => void): () => void };
  /** Whether the preview draws a marker's own picture; while it does not, Marker turns and Marker angle are not. */
  readonly picturesDrawn: boolean;
}

/** The words shown for each marker style a user can pick, in the declaration's order: all but your own picture. */
const STYLE_CHOICES = [
  { value: 'dot', text: 'Dot' },
  { value: 'square', text: 'Square' },
  { value: 'flag', text: 'Flag' },
  { value: 'none', text: 'None' },
] as const;

/** The styles listed while the marker shown is your own picture, in the declaration's order. */
const STYLE_CHOICES_WITH_PICTURE = [
  { value: 'dot', text: 'Dot' },
  { value: 'square', text: 'Square' },
  { value: 'flag', text: 'Flag' },
  { value: 'custom', text: 'Your own picture' },
  { value: 'none', text: 'None' },
] as const;

/** The words shown for when the route's markers show, in the declaration's order. */
const APPEARANCE_CHOICES = [
  { value: 'always', text: 'Always' },
  { value: 'from arrival', text: 'From arrival' },
  { value: 'until arrival', text: 'Until arrival' },
  { value: 'at arrival', text: 'At arrival' },
  { value: 'never', text: 'Never' },
] as const satisfies readonly { readonly value: Appearance; readonly text: string }[];

/** What stands in place of Marker turns over a picture stop while the preview draws that picture as a dot. */
export const NO_TURN_YET =
  'The preview shows your own picture as a dot for now, and a dot does not turn, so there is no turn to set yet.';

/** The words shown for how a stop's picture turns. */
const ROTATION_CHOICES = [
  { value: 'fixed', text: 'Fixed' },
  { value: 'auto', text: 'With the route' },
] as const;

/** What a marker size outside its range is refused with (DESIGN-289, section 1). */
export const SIZE_RANGE = `A marker is ${String(MARKER_SETTINGS.size.min)} to ${String(MARKER_SETTINGS.size.max)} pixels.`;

/** What a marker size with a fraction is refused with: a size is whole pixels (WALK-291, W-5). */
export const SIZE_WHOLE = 'A marker is a whole number of pixels, such as 8.';

/** The word the picture's choice holds for no picture: empty, never a picture's id (1 character or more). */
export const NO_PICTURE = '';

/** A stop's own picture is always one of the project's: "None" over stops is the route's, never a stop's own. */
export const NO_OWN_NONE = 'A stop’s own picture is one of the project’s pictures. Reset to route to use the route’s.';

/** A picture's name in the choice: its place among the project's pictures, from 1. */
const pictureName = (at: number): string => `Picture ${String(at + 1)}`;

/** A turn's words: "15°", "-90°". */
const degreesWords = (value: number): string => `${String(value)}°`;

/**
 * "As route" in a stop colour's words (CORE-12.A67): the route's swatch's name and hex ("As route: Vermillion
 * #D55E00"), its hex alone when it is no swatch, or "As route: Line’s colour" while the route's markers follow it.
 */
export function asRouteColourWords(routeColour: string | undefined, swatches: readonly Swatch[] = OKABE_ITO): string {
  if (routeColour === undefined) return AS_ROUTE;
  if (routeColour === FOLLOW) return `${AS_ROUTE}: ${LINES_COLOUR}`;
  const swatch = swatches.find((each) => each.hex.toLowerCase() === routeColour.toLowerCase());
  const hex = routeColour.toUpperCase();
  return swatch === undefined ? `${AS_ROUTE}: ${hex}` : `${AS_ROUTE}: ${swatch.name} ${hex}`;
}

/**
 * The picture's setting as a choice of words: a picture's id, or NO_PICTURE for none. With no stop chosen, "None"
 * empties the route's picture; over stops it is no change while they show none, else refused (`NO_OWN_NONE`), since a
 * stop's own picture is one of the project's and its empty field is the route's (Reset to route). Everything else the
 * setting says is kept.
 */
export function pictureWords(setting: StopOrRoute<string | null>, stops: boolean): StopOrRoute<string> {
  return {
    ...setting,
    read: () => {
      const held = setting.read();
      return held === null ? NO_PICTURE : held;
    },
    begin: (): Begun<string> => {
      const begun = setting.begin();
      if (!begun.ok) return begun;
      const { edit } = begun;
      return {
        ok: true,
        edit: {
          set: (word) => {
            if (word !== NO_PICTURE) return edit.set(word);
            if (!stops) return edit.set(null);
            // Over stops, "None" is listed only while it is what they show: picked then, it is no change.
            return setting.read() === null ? { ok: true, changed: false } : { ok: false, why: NO_OWN_NONE };
          },
          commit: () => edit.commit(),
          cancel: () => edit.cancel(),
        },
      };
    },
  };
}

/**
 * The picture's choices: each of the project's pictures by its place; "None" with no stop chosen, or over stops while
 * it is what they show; and a picture held but no longer the project's, as "Not available", so the choice shows it.
 */
export function pictureChoices(
  ids: readonly string[],
  held: string | undefined,
  stops: boolean,
): readonly { readonly value: string; readonly text: string }[] {
  const listed = ids.map((id, at) => ({ value: id, text: pictureName(at) }));
  const none = !stops || held === NO_PICTURE ? [{ value: NO_PICTURE, text: 'None' }] : [];
  const gone = held !== undefined && held !== NO_PICTURE && !ids.includes(held) ? [{ value: held, text: NOT_AVAILABLE }] : [];
  return [...none, ...listed, ...gone];
}

/** `setting`'s value read each time it changes, so a section draws what is held now. */
function useHeld<V>(setting: { read(): V; subscribe(listener: () => void): () => void }): V {
  return useSyncExternalStore(
    (listener) => setting.subscribe(listener),
    () => setting.read(),
    () => setting.read(),
  );
}

/** One control and its Reset to route, read as one. */
function Owned({ children }: { readonly children: ReactNode }) {
  return <div className="stop-panel__control">{children}</div>;
}

/**
 * Controls shown only while another allows it; as they go, focus held in them is handed to the control `to`, or, when
 * that has gone with them, to `orElse` (Marker angle goes with Marker turns as the marker stops being a picture).
 */
function HandsBack({
  to,
  orElse,
  children,
}: {
  readonly to: string;
  readonly orElse?: string;
  readonly children: ReactNode;
}) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      handFocusOn(held, to);
      // Looked at after `to`'s look, and only if focus is still on the page's body, so `to` found is never overridden.
      if (orElse !== undefined) handFocusOn(held, orElse);
    };
  }, [to, orElse]);
  return (
    <div ref={around} className="stop-panel__control">
      {children}
    </div>
  );
}

const STYLE_ID = 'stop-marker-style';
const COLOUR_ID = 'stop-marker-colour';
const ROTATION_ID = 'stop-marker-rotation';
const STYLE = 'Marker';
const COLOUR = 'Marker colour';

/** The Marker section's first view: Marker (its style) and Marker colour. */
export function MarkerSection({ settings, stops, routeColour, lineColour }: MarkerSectionProps) {
  const { style, colour } = settings;
  const shownStyle = useHeld(style);
  const styleWhose = useWhose(style);
  const colourWhose = useWhose(colour);
  const lineHex = useHeld(lineColour);
  const routeHex = useHeld(routeColour);
  const follow = useMemo(() => (stops ? undefined : { name: LINES_COLOUR, hex: lineHex }), [stops, lineHex]);
  return (
    <>
      <Owned>
        <SettingChoice
          id={STYLE_ID}
          labelText={STYLE}
          setting={style}
          choices={shownStyle === 'custom' ? STYLE_CHOICES_WITH_PICTURE : STYLE_CHOICES}
          {...asRouteOf(styleWhose)}
        />
        <StopReset controlId={STYLE_ID} labelText={STYLE} setting={style} />
      </Owned>
      <Owned>
        <SettingColour
          id={COLOUR_ID}
          labelText={COLOUR}
          setting={colour}
          swatches={OKABE_ITO}
          follow={follow}
          {...asRouteOf(colourWhose, asRouteColourWords(routeHex))}
        />
        <StopReset controlId={COLOUR_ID} labelText={COLOUR} setting={colour} />
      </Owned>
    </>
  );
}

/** Marker shows: when the route's markers show (no stop chosen only). */
function MarkerShows({ setting }: { readonly setting: Setting<Appearance> }) {
  return (
    <SettingChoice id="stop-marker-appearance" labelText="Marker shows" setting={setting} choices={APPEARANCE_CHOICES} />
  );
}

/** Marker size, a number field in whole pixels, refused outside its range in the design's words. */
function MarkerSize({ setting }: { readonly setting: StopOrRoute<number> }) {
  const sized = useMemo(
    () => withinRange(setting, MARKER_SETTINGS.size.min, MARKER_SETTINGS.size.max, SIZE_RANGE, SIZE_WHOLE),
    [setting],
  );
  const whose = useWhose(setting);
  const id = 'stop-marker-size';
  const label = 'Marker size (pixels)';
  return (
    <Owned>
      <SettingField id={id} labelText={label} setting={sized} {...asRouteOf(whose)} />
      <StopReset controlId={id} labelText={label} setting={setting} />
    </Owned>
  );
}

/** Marker picture, a choice of the project's pictures. */
function MarkerPicture({
  setting,
  stops,
  pictures,
}: {
  readonly setting: StopOrRoute<string | null>;
  readonly stops: boolean;
  readonly pictures: MarkerSectionProps['pictures'];
}) {
  const words = useMemo(() => pictureWords(setting, stops), [setting, stops]);
  const held = useHeld(words);
  const ids = useHeld(pictures);
  const whose = useWhose(setting);
  const id = 'stop-marker-picture';
  const label = 'Marker picture';
  return (
    <>
      <SettingChoice
        id={id}
        labelText={label}
        setting={words}
        choices={pictureChoices(ids, held, stops)}
        {...asRouteOf(whose)}
      />
      <StopReset controlId={id} labelText={label} setting={setting} />
    </>
  );
}

/**
 * Marker angle, a slider in whole degrees; while the stops differ it rests at the first stop's turn. The route has no
 * angle, so it shows the stops' real one (0° where empty) with no "As route" and no Reset to route (wish CORE-12.44).
 */
function MarkerAngle({
  setting,
  first,
}: {
  readonly setting: StopOrRoute<number>;
  readonly first: (() => number | undefined) | null;
}) {
  const range = { min: -180, max: 180 };
  return (
    <SettingSlider
      id="stop-marker-turn"
      labelText="Marker angle"
      setting={setting}
      min={range.min}
      max={range.max}
      step={1}
      readout={(value, end) => degreesWords(end === 'start' ? range.min : end === 'end' ? range.max : value)}
      {...(first === null ? {} : { mixedAt: first })}
    />
  );
}

/**
 * Marker turns, and the angle while the picture turns with the route (stops only, while the marker is a picture). The
 * route has no turns, so it shows the stops' real choice (Fixed where empty) with no "As route" and no Reset to route
 * (wish CORE-12.44).
 */
function MarkerTurns({
  rotation,
  turn,
  first,
}: {
  readonly rotation: StopOrRoute<Rotation>;
  readonly turn: StopOrRoute<number>;
  readonly first: (() => number | undefined) | null;
}) {
  const turns = useHeld(rotation) === 'auto';
  return (
    <>
      <HandsBack to={STYLE_ID}>
        <SettingChoice id={ROTATION_ID} labelText="Marker turns" setting={rotation} choices={ROTATION_CHOICES} />
      </HandsBack>
      {turns ? (
        <HandsBack to={ROTATION_ID} orElse={STYLE_ID}>
          <MarkerAngle setting={turn} first={first} />
        </HandsBack>
      ) : null}
    </>
  );
}

/** The Marker section's part of More stop settings, in reading order. */
export function MarkerMore({ settings, stops, pictures, picturesDrawn }: MarkerSectionProps) {
  const custom = useHeld(settings.style) === 'custom';
  return (
    <>
      {settings.appearance === null ? null : <MarkerShows setting={settings.appearance} />}
      <MarkerSize setting={settings.size} />
      {custom ? (
        <HandsBack to={STYLE_ID}>
          <MarkerPicture setting={settings.picture} stops={stops} pictures={pictures} />
        </HandsBack>
      ) : null}
      {!custom || settings.rotation === null || settings.turn === null ? null : picturesDrawn ? (
        <MarkerTurns rotation={settings.rotation} turn={settings.turn} first={settings.turnFirst} />
      ) : (
        <p className="stop-panel__line">{NO_TURN_YET}</p>
      )}
    </>
  );
}
