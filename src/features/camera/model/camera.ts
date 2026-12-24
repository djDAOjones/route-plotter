// FEAT-06 stage 1: the camera, an added scene feature (the plan's §5, C1): the view at a moment, following a route's
// lead. Ported from v3's CameraService (v3/src/services/CameraService.js:112–182): the view centred on the lead's head
// at a zoom, and flat at 1×. Its easing is not ported: v3 eased by its own last frame and by the wall clock, so one
// instant drew different views (DEF-07, TST-09.1, UI-06.11, UI-06.13). Here the view is the average of the lead's
// place over the last moments of the scene's own time, so it depends on the scene and the moment alone. Keeping the
// view inside the frame, which v3 did here, is the composer's (FEAT-08.A2).
import { LIMITS } from '../../../core/config/limits';
import type { AddedSceneBasis, AddedSceneModel, NoSettings, TravellerRef, View } from '../../../core/feature/contract';
import type { ImagePoint } from '../../../core/geometry/units';
import { group, number, text, type Values } from '../../../core/schema/field';
import { leadAt } from '../../../core/timing/timeline';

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
};

type Settings = Values<typeof CAMERA_FIELDS>;

/** How far back the smoothing looks, in the scene's time (the plan's §5). */
const WINDOW_MS = 600;

/** How many steps the window is sampled in: one each 50 ms, both its ends included. */
const STEPS = 12;

/** The view with no camera: what an added camera shows while it has nothing to follow or nowhere to move. */
const WHOLE_PICTURE: View = { centre: { x: 0.5, y: 0.5 }, zoom: 1 };

/** The lead it follows, named even at 1×, so a removal of its route can always name the camera first. */
const refersTo = ({ routeId }: Settings): readonly TravellerRef[] =>
  routeId === '' ? [] : [{ routeId, featureId: 'lead' }];

/** The traveller the view moves with, or null where it stays on the whole picture: none is chosen, or the zoom is 1. */
const movesWith = (settings: Settings): TravellerRef | null =>
  settings.zoom > 1 ? (refersTo(settings)[0] ?? null) : null;

/**
 * A traveller's place averaged over the window that ends at `timeMs`; null where it has none. Taken as a running mean,
 * which gives a place that does not change back exactly, so a view at rest is one view and not nearly one.
 */
function smoothed(placeAt: (timeMs: number) => ImagePoint | null, timeMs: number): ImagePoint | null {
  let mean: ImagePoint | null = null;
  let count = 0;
  for (let step = 0; step <= STEPS; step += 1) {
    const at = placeAt(timeMs - (step * WINDOW_MS) / STEPS);
    if (at === null) continue;
    count += 1;
    mean = mean === null ? at : { x: mean.x + (at.x - mean.x) / count, y: mean.y + (at.y - mean.y) / count };
  }
  return mean;
}

/**
 * When the view has settled: the window after the main head's last arrival, and not before what it follows has ended
 * (FEAT-08.A6), so that Hold at end shows it at rest, and a last pause as long as the window adds nothing.
 */
function end({ settings, followed }: AddedSceneBasis<typeof CAMERA_FIELDS, NoSettings>) {
  const ref = movesWith(settings);
  const lead = ref === null ? null : followed(ref);
  if (lead === null || lead.route.timeline.lines.length === 0) return null;
  const { timeline } = lead.route;
  const restsAt = leadAt(timeline, timeline.endMs).main?.pointId ?? null;
  const arriveMs = restsAt === null ? undefined : timeline.points.get(restsAt)?.arriveMs;
  return { endsAtMs: Math.max(lead.endMs, (arriveMs ?? timeline.endMs) + WINDOW_MS) };
}

/** The camera: which lead it follows and how close it looks, giving the one view the whole scene is drawn under. */
export const CAMERA: AddedSceneModel<typeof CAMERA_FIELDS, NoSettings, View> = {
  id: 'camera',
  title: 'Camera',
  description: 'Follows a route’s lead across the picture, as close as you choose.',
  group: 'view',
  settings: group({ of: CAMERA_FIELDS, description: 'What the camera follows and how close it looks.' }),
  refersTo,
  evaluate: ({ settings, timeMs, travellerAt, lessMotion }) => {
    const ref = lessMotion ? null : movesWith(settings);
    const centre = ref === null ? null : smoothed((ms) => travellerAt(ref, ms), timeMs);
    return { ok: true, value: centre === null ? WHOLE_PICTURE : { centre, zoom: settings.zoom } };
  },
  end,
  view: (value) => value,
};
