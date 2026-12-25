// FEAT-06 stages 1 and 2: the camera, an added scene feature (the plan's §5, C1): the view at a moment, following a route's
// lead. Ported from v3's CameraService (v3/src/services/CameraService.js:112–182): the view centred on the lead's head
// at a zoom, and flat at 1×. Its easing is not ported: v3 eased by its own last frame and by the wall clock, so one
// instant drew different views (DEF-07, TST-09.1, UI-06.11, UI-06.13). Here the view is the average of the lead's
// place over the last moments of the scene's own time, so it depends on the scene and the moment alone, and it is held
// close enough to the lead that the lead stays in view. Keeping the view inside the frame, which v3 did here, is the
// composer's (FEAT-08.A2).
import { LIMITS } from '../../../core/config/limits';
import type { AddedSceneBasis, AddedSceneModel, TravellerRef, View } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { boolean, choice, group, number, optional, text, type Values } from '../../../core/schema/field';
import { keeper } from '../../../core/timing/timeline';
import { headPath, placeOn, type HeadPath } from './headPath';
import { zoomAt, zoomPlan, zoomSettledMs, type ZoomPlan } from './zoom';

/** How close the camera may look: v3's range for its control (v3/src/services/CameraService.js:22–25). */
const ZOOM_RANGE = { min: 1, max: 16, unit: 'times' } as const;

const CAMERA_FIELDS = {
  // A name, not a reference, which an added feature may not keep (FEAT-08.A3): so it may outlive its route.
  routeId: text({
    default: '',
    maxLength: LIMITS.idLength,
    description: 'The id of the route whose lead the camera follows; with none, or one gone, the whole picture shows.',
  }),
  zoom: number({
    default: 2,
    ...ZOOM_RANGE,
    description: 'How close the camera looks where no stop sets its own zoom: 1 shows the whole picture.',
  }),
  // v3's "Camera movement" (v3/index.html:1062), which it kept with the export; here with the camera, so that the
  // preview and the video agree.
  movement: boolean({
    default: true,
    description: 'Whether the camera moves; off, the whole picture shows and every zoom is kept.',
  }),
};

/** What the camera keeps on a stop (v3/src/models/Waypoint.js:133–139). A bend keeps its own and shows none of it. */
const STOP_FIELDS = {
  zoom: optional({
    of: number({ default: 2, ...ZOOM_RANGE, description: 'How close the camera looks at this stop.' }),
    description: 'How close the camera looks at this stop; with none, as the camera’s own zoom says.',
  }),
  transition: choice({
    choices: ['gradual', 'quick'],
    default: 'gradual',
    description: 'How the camera reaches this stop’s zoom: over the whole way to it, or at the start of the way.',
  }),
};

type Settings = Values<typeof CAMERA_FIELDS>;
type Basis = AddedSceneBasis<typeof CAMERA_FIELDS, typeof STOP_FIELDS>;

/** How far back the smoothing looks, in the scene's time (the plan's §5). */
const WINDOW_MS = 600;

/** The steps the window is sampled in: one each 10 ms, both its ends included, so a very fast leg does not jerk. */
const STEPS = 60;

/** How far from the view's centre to its edge the lead may be, on either axis: the rest is room for its head. */
const LEAD_WITHIN = 0.6;

/** The view with no camera: what an added camera shows while it has nothing to follow or nowhere to move. */
const WHOLE_PICTURE: View = { centre: { x: 0.5, y: 0.5 }, zoom: 1 };

/** The lead it follows, named even at 1×, so a removal of its route can always name the camera first. */
const refersTo = ({ routeId }: Settings): readonly TravellerRef[] =>
  routeId === '' ? [] : [{ routeId, featureId: 'lead' }];

/** The zooms along a lead's path, kept with its timeline while the points and the camera's own zoom are the same. */
const keptPlan = keeper<ZoomPlan>();

/** The lead the view moves with: its path, its zooms and its end; null where the view stays on the whole picture. */
function followedLead({ settings, followed }: Basis) {
  const [ref] = refersTo(settings);
  const lead = ref === undefined || !settings.movement ? null : followed(ref);
  const path = lead === null ? null : headPath(lead.route.timeline);
  if (lead === null || path === null) return null;
  const { shape, timeline } = lead.route;
  const zooms = keptPlan(timeline, [shape.points, settings.zoom], () => {
    const stops = new Set(shape.points.filter(({ kind }) => kind === 'stop').map(({ id }) => id));
    return zoomPlan(path, settings.zoom, (id) => (stops.has(id) ? lead.point(id) : null));
  });
  const moves = zooms.first > 1 || zooms.moves.some(({ zoom }) => zoom > 1);
  return moves ? { path, zooms, endMs: lead.endMs } : null;
}

/**
 * A place averaged over the window that ends at `timeMs`. Taken as a running mean, which gives a place that does not
 * change back exactly, so a view at rest is one view and not nearly one.
 */
function smoothed(placeAt: (timeMs: number) => ImagePoint, timeMs: number): ImagePoint {
  let { x, y } = placeAt(timeMs);
  for (let step = 1; step <= STEPS; step += 1) {
    const at = placeAt(timeMs - (step * WINDOW_MS) / STEPS);
    x += (at.x - x) / (step + 1);
    y += (at.y - y) / (step + 1);
  }
  return { x, y };
}

const within = (value: number, of: number, reach: number) => Math.min(Math.max(value, of - reach), of + reach);

/**
 * The centre at a moment: the average, which trails a steady lead by half the window's travel however close the camera
 * looks, held near enough to the lead's place now that the lead stays in view (the owner's R6: smooth the view less
 * when it would lose the lead). The view reaches at least 0.5/zoom of the picture each way, while the picture is drawn
 * no larger than fits the frame.
 */
function centreAt(path: HeadPath, timeMs: number, zoom: number): ImagePoint {
  const placeAt = (ms: number) => placeOn(path, ms);
  const lead = placeAt(timeMs);
  const mean = smoothed(placeAt, timeMs);
  const reach = (LEAD_WITHIN * 0.5) / zoom;
  return { x: within(mean.x, lead.x, reach), y: within(mean.y, lead.y, reach) };
}

/**
 * When the view has settled: the window after the main head's last arrival, with the last zoom reached, and not before
 * what it follows has ended (FEAT-08.A6), so Hold at end shows it at rest, and a last pause that long adds nothing.
 */
function end(basis: Basis) {
  const lead = followedLead(basis);
  const last = lead?.path.legs.at(-1);
  if (lead === null || last === undefined) return null;
  return { endsAtMs: Math.max(lead.endMs, last.arriveMs + WINDOW_MS, zoomSettledMs(lead.zooms)) };
}

/** The view at a moment: the zoom first, then the centre, held to the lead by that zoom. */
function viewAt(lead: NonNullable<ReturnType<typeof followedLead>>, timeMs: number): View {
  const zoom = zoomAt(lead.zooms, timeMs);
  return zoom > 1 ? { centre: centreAt(lead.path, timeMs, zoom), zoom } : WHOLE_PICTURE;
}

/** The camera: which lead it follows and how close it looks, giving the one view the whole scene is drawn under. */
export const CAMERA: AddedSceneModel<typeof CAMERA_FIELDS, typeof STOP_FIELDS, View> = {
  id: 'camera',
  title: 'Camera',
  description: 'Follows a route’s lead across the picture, as close as you choose.',
  group: 'view',
  settings: group({ of: CAMERA_FIELDS, description: 'What the camera follows and how close it looks.' }),
  pointSettings: group({
    of: STOP_FIELDS,
    description: 'How close the camera looks at a stop, and how it gets there.',
  }),
  refersTo,
  evaluate: (input) => {
    const lead = input.lessMotion ? null : followedLead(input);
    return { ok: true, value: lead === null ? WHOLE_PICTURE : viewAt(lead, input.timeMs) };
  },
  end,
  view: (value) => value,
};
