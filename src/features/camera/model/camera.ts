// FEAT-06 stage 1: the camera, an added scene feature (the plan's §5, C1): the view at a moment, following a route's
// lead. Ported from v3's CameraService (v3/src/services/CameraService.js:112–182): the view centred on the lead's head
// at a zoom, and flat at 1×. Its easing is not ported: v3 eased by its own last frame and by the wall clock, so one
// instant drew different views (DEF-07, TST-09.1, UI-06.11, UI-06.13). Here the view is the average of the lead's
// place over the last moments of the scene's own time, so it depends on the scene and the moment alone, and it is held
// close enough to the lead that the lead stays in view. Keeping the view inside the frame, which v3 did here, is the
// composer's (FEAT-08.A2).
import { LIMITS } from '../../../core/config/limits';
import type { AddedSceneBasis, AddedSceneModel, NoSettings, TravellerRef, View } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { boolean, group, number, text, type Values } from '../../../core/schema/field';
import { headPath, placeOn, type HeadPath } from './headPath';

const CAMERA_FIELDS = {
  // A name, not a reference, which an added feature may not keep (FEAT-08.A3): so it may outlive its route.
  routeId: text({
    default: '',
    maxLength: LIMITS.idLength,
    description: 'The id of the route whose lead the camera follows; with none, or one gone, the whole picture shows.',
  }),
  zoom: number({
    default: 2,
    min: 1,
    max: 16,
    unit: 'times',
    description: 'How close the camera looks: 1 shows the whole picture.',
  }),
  // v3's "Camera movement" (v3/index.html:1062), which it kept with the export; here with the camera, so that the
  // preview and the video agree.
  movement: boolean({
    default: true,
    description: 'Whether the camera moves; off, the whole picture shows and every zoom is kept.',
  }),
};

type Settings = Values<typeof CAMERA_FIELDS>;

/** How far back the smoothing looks, in the scene's time (the plan's §5). */
const WINDOW_MS = 600;

/** How many steps the window is sampled in: one each 10 ms, both ends included, so a very fast leg does not jerk. */
const STEPS = 60;

/** How far from the view's centre to its edge the lead may be, on either axis: the rest is room for its head. */
const LEAD_WITHIN = 0.6;

/** The view with no camera: what an added camera shows while it has nothing to follow or nowhere to move. */
const WHOLE_PICTURE: View = { centre: { x: 0.5, y: 0.5 }, zoom: 1 };

/** The lead it follows, named even at 1×, so a removal of its route can always name the camera first. */
const refersTo = ({ routeId }: Settings): readonly TravellerRef[] =>
  routeId === '' ? [] : [{ routeId, featureId: 'lead' }];

/** The way of the lead the view moves with, or null where it stays on the whole picture. */
function followedPath({ settings, followed }: AddedSceneBasis<typeof CAMERA_FIELDS, NoSettings>) {
  const [ref] = refersTo(settings);
  if (ref === undefined || !settings.movement || settings.zoom <= 1) return null;
  const lead = followed(ref);
  const path = lead === null ? null : headPath(lead.route.timeline);
  return lead === null || path === null ? null : { path, endMs: lead.endMs };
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
 * when it would lose the lead). With the picture placed at `placement` times the size that fits the frame, the view
 * reaches at least 0.5/(zoom × placement) of it each way.
 */
function centreAt(path: HeadPath, timeMs: number, zoom: number, placement: number): ImagePoint {
  const placeAt = (ms: number) => placeOn(path, ms);
  const lead = placeAt(timeMs);
  const mean = smoothed(placeAt, timeMs);
  const reach = (LEAD_WITHIN * 0.5) / (zoom * placement);
  return { x: within(mean.x, lead.x, reach), y: within(mean.y, lead.y, reach) };
}

/**
 * When the view has settled: the window after the main head's last arrival, and not before what it follows has ended
 * (FEAT-08.A6), so that Hold at end shows it at rest, and a last pause as long as the window adds nothing.
 */
function end(basis: AddedSceneBasis<typeof CAMERA_FIELDS, NoSettings>) {
  const lead = followedPath(basis);
  const last = lead?.path.legs.at(-1);
  return lead === null || last === undefined ? null : { endsAtMs: Math.max(lead.endMs, last.arriveMs + WINDOW_MS) };
}

/** The camera: which lead it follows and how close it looks, giving the one view the whole scene is drawn under. */
export const CAMERA: AddedSceneModel<typeof CAMERA_FIELDS, NoSettings, View> = {
  id: 'camera',
  title: 'Camera',
  description: 'Follows a route’s lead across the picture, as close as you choose.',
  group: 'view',
  settings: group({ of: CAMERA_FIELDS, description: 'What the camera follows and how close it looks.' }),
  refersTo,
  evaluate: (input) => {
    const lead = input.lessMotion ? null : followedPath(input);
    const { zoom } = input.settings;
    if (lead === null) return { ok: true, value: WHOLE_PICTURE };
    return { ok: true, value: { centre: centreAt(lead.path, input.timeMs, zoom, input.placement), zoom } };
  },
  end,
  view: (value) => value,
};
