// CORE-04: the line, a route module (the plan's §6 and §8): its settings and its place in the catalogue. Which part of
// each of the route's lines shows at a moment, and in what style, is worked out in src/core/timing/drawnLine.ts, where
// the edge beneath the line reads it too (FEAT-09). Its settings are the route's, declared once in
// src/core/config/settings.ts; a line's own colour, width and dash are the line's, declared once in
// src/core/model/scene.ts (CORE-13).
import { LINE_SETTINGS } from '../../../core/config/settings';
import type { RouteFeatureModel } from '../../../core/feature/contract';
import { drawnLine, trailEnd, type LineDrawing } from '../../../core/timing/drawnLine';

export { lineStyleOf, type Dash, type LineDrawing } from '../../../core/timing/drawnLine';

export const LINE: RouteFeatureModel<typeof LINE_SETTINGS, LineDrawing> = {
  id: 'line',
  title: 'Line',
  description: 'The route’s line: its colour, how thick it is drawn and how it appears as the lead moves.',
  group: 'core',
  settings: LINE_SETTINGS,
  select: (settings) => settings.line,
  evaluate: (input) => ({ ok: true, value: drawnLine(input) }),
  end: ({ settings, route }) => trailEnd(settings, route.timeline),
};
