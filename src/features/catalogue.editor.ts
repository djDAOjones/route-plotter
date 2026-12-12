// CORE-04 stage 6: the editor's catalogue (the plan's §8): what only the editor uses, never the player or an export.
// It starts with the editor's overlays' makers; the items that build the editor's panels add their lists here. The
// player-safe catalogue (src/features/catalogue.ts) never imports this file, and the boundaries' rules 6 and 7 keep
// a feature's draw/overlays.ts out of the player's and exported code's closure (DEF-99.1; D156).
import { createElement } from 'react';
import type { RouteSection } from '../editor/panels/routeSections';
import type { SceneSection } from '../editor/panels/sections';
import { BackgroundSection } from './background/editor/BackgroundSection';
import { ClockSection } from './clock/editor/ClockSection';
import { ExportSection } from './export/editor/ExportSection';
import { LeadSection } from './lead/editor/LeadSection';
import { LineSection } from './line/editor/LineSection';
import { guideOverlay, lineOverlay } from './line/draw/overlays';
import { dotOverlay, pointOverlay } from './markers/draw/overlays';

/**
 * The editor's overlays' makers (stage 6): each is handed plain ids and returns an Overlay for the request's list,
 * which only the editor passes; the composer draws that list last, in screen space. `guideLines` and `guideDots` are
 * the guide while paused (CORE-06, D265): every line and every point of the routes named.
 */
export const OVERLAY_MAKERS = { points: pointOverlay, lines: lineOverlay, guideLines: guideOverlay, guideDots: dotOverlay } as const;

/**
 * The scene panel's sections (CORE-12, stage 3), each a core module's `editor/` part, in reading order: the frame
 * (src/editor/panels/ScenePanel.tsx) draws each under its heading in the slot named, handing it the settings of its
 * own module and never the store. Background and Timing stand in the Settings region; Video export, under the
 * model's own title, in the Export region (CORE-12.A8).
 * The route panel's sections (CORE-12, stage 4), in reading order: Line, then Lead, each handed the selected route's
 * settings (src/editor/panels/RoutePanel.tsx) and never the store; the Lead section reads the line's colour besides,
 * for its head's "Line’s colour".
 */
export const EDITOR_SECTIONS = {
  scene: [
    { id: 'background', title: 'Background', slot: 'panels', draw: (fitted) => createElement(BackgroundSection, { settings: fitted.background }) },
    { id: 'timing', title: 'Timing', slot: 'panels', draw: (fitted) => createElement(ClockSection, { settings: fitted.clock }) },
    { id: 'video-export', title: 'Video export', slot: 'exportPanel', draw: (fitted) => createElement(ExportSection, { settings: fitted.export }) },
  ],
  route: [
    { id: 'line', title: 'Line', draw: (fitted) => createElement(LineSection, { settings: fitted.line }) },
    {
      id: 'lead',
      title: 'Lead',
      draw: (fitted) =>
        createElement(LeadSection, {
          settings: fitted.lead,
          headColour: fitted.headColourOrLine,
          lineColour: fitted.line.colour,
        }),
    },
  ],
} satisfies { readonly scene: readonly SceneSection[]; readonly route: readonly RouteSection[] };
