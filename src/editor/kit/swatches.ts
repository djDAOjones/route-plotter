// CORE-12, stage 4: the swatches a route's colour controls offer, the Okabe-Ito eight (Okabe and Ito's palette for
// colour-blind readers), as the theme carries them for map data (src/ui/theme.scss, --map-series-1 to -8, v3's
// --map-series names). Written once here so the line's colour and the head's offer the same eight, in the same order
// and under the same names; the theme's white (--map-series-0) is not one of the eight and is not offered.
import type { Swatch } from './choices';

/**
 * The Okabe-Ito eight in the palette's own order, each named as the palette names it, so a screen reader says the same
 * name a sighted user hovers. Vermillion is spelt as the model's default colour is (src/core/config/settings.ts).
 */
export const OKABE_ITO: readonly Swatch[] = [
  { hex: '#000000', name: 'Black' },
  { hex: '#e69f00', name: 'Orange' },
  { hex: '#56b4e9', name: 'Sky blue' },
  { hex: '#009e73', name: 'Bluish green' },
  { hex: '#f0e442', name: 'Yellow' },
  { hex: '#0072b2', name: 'Blue' },
  { hex: '#d55e00', name: 'Vermillion' },
  { hex: '#cc79a7', name: 'Reddish purple' },
];

/**
 * The name of the head colour's first option, which follows the line's colour (D296): the owner's words, "Line's
 * colour", in the house's typographic apostrophe. A panel hands it to `SettingColour` as its `follow` name.
 */
export const LINES_COLOUR = 'Line’s colour';
