// CORE-12, stage 5a: the Marker section on stand-in settings (a feature's test reaches no store: the boundaries' rule
// 4), drawn to markup (no page, no jsdom): what a stop's empty field draws, as the stop panel reads it, agrees with the
// markers' own model (`lookOf`); the first view's two controls and More's in each view; "As route" and the colour's
// words; "Your own picture" only while it is the marker shown; the picture's choices and the word for none. The same
// section on the real store, through the panel's fitting, is src/editor/panels/stopSections.test.ts's.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newRoute, type IdSource, type Route } from '../../../core/model/scene';
import { FOLLOW } from '../../../editor/kit/choices';
import { editOfOne, type Result } from '../../../editor/kit/controls';
import type { StopOrRoute } from '../../../editor/kit/stopControls';
import { AS_ROUTE_OF } from '../../../editor/panels/stopLooks';
import { lookOf, type MarkerStyle } from '../model/look';
import {
  asRouteColourWords,
  MarkerMore,
  MarkerSection,
  NO_OWN_NONE,
  NO_PICTURE,
  NO_TURN_YET,
  pictureChoices,
  pictureWords,
  SIZE_RANGE,
  SIZE_WHOLE,
  type MarkerSectionProps,
} from './MarkerSection';

function counter(prefix: string): IdSource {
  let n = 0;
  return () => `${prefix}-${String((n += 1))}`;
}

/** A stand-in setting holding `value`, and what its edits set; `whose` given, a stop's. */
function held<V>(value: V | undefined, whose?: 'own' | 'as route' | 'mixed'): StopOrRoute<V> & { readonly sets: V[] } {
  const sets: V[] = [];
  return {
    sets,
    read: () => value,
    mixed: () => whose === 'mixed',
    subscribe: () => () => undefined,
    begin: () => ({
      ok: true,
      edit: {
        set: (next: V): Result => {
          sets.push(next);
          return { ok: true, changed: true };
        },
        commit: () => ({ ok: true, changed: true }),
        cancel: () => ({ ok: true, changed: false }),
      },
    }),
    ...(whose === undefined ? {} : { whose: () => whose, reset: (): Result => ({ ok: true, changed: true }) }),
  };
}

const pictures = (ids: readonly string[]) => ({ read: () => ids, subscribe: () => () => undefined });

/** The no-stop view's props: the route's own settings, no `whose`. */
function routeProps(style: 'dot' | 'custom' = 'dot'): MarkerSectionProps {
  const colour = held<string>('#d55e00');
  return {
    settings: {
      style: held(style),
      colour,
      size: held(8),
      picture: held<string | null>(null),
      appearance: held<'always' | 'from arrival' | 'until arrival' | 'at arrival' | 'never'>('from arrival'),
      rotation: null,
      turn: null,
      turnFirst: null,
    },
    stops: false,
    routeColour: colour,
    lineColour: held('#0072b2'),
    pictures: pictures(['image-1']),
    picturesDrawn: true,
  };
}

/**
 * The stops view's props: every field `whose`, the route's colour `routeColour`, the marker `style` (null: a mix, read
 * as none held), and whether the preview draws a marker's picture.
 */
function stopProps(
  whose: 'own' | 'as route' | 'mixed',
  routeColour = '#d55e00',
  style: MarkerStyle | null = 'dot',
  picturesDrawn = true,
): MarkerSectionProps {
  return {
    settings: {
      style: held(style ?? undefined, whose),
      colour: held('#d55e00', whose),
      size: held(8, whose),
      picture: held<string | null>(null, whose),
      appearance: null,
      rotation: held<'fixed' | 'auto'>('fixed', whose),
      turn: held(0, whose),
      turnFirst: () => 0,
    },
    stops: true,
    routeColour: held(routeColour),
    lineColour: held('#0072b2'),
    pictures: pictures([]),
    picturesDrawn,
  };
}

const first = (props: MarkerSectionProps) => renderToStaticMarkup(createElement(MarkerSection, props));
const more = (props: MarkerSectionProps) => renderToStaticMarkup(createElement(MarkerMore, props));
const controls = (html: string) =>
  [...html.matchAll(/<(?:button|fieldset|input|select)\b[^>]*?\sid="([^"]+)"/g)].map((found) => found[1]);
/** The controls but each Reset to route. */
const fields = (html: string) => controls(html).filter((id) => id !== undefined && !id.endsWith('-reset'));

describe('what a stop’s empty field draws, as the markers’ model reads it', () => {
  it('agrees with lookOf for a stop that holds none: the markers’ own colour or the line’s, a picture or none', () => {
    const base = newRoute(counter('route'));
    for (const colourFrom of ['own', 'line'] as const) {
      for (const picture of [null, 'image-1']) {
        const route: Route = {
          ...base,
          settings: {
            ...base.settings,
            markers: { ...base.settings.markers, colourFrom, colour: '#0072b2', picture, style: 'custom' },
          },
        };
        const { markers, line } = route.settings;
        const look = lookOf({ ...markers, lineColour: line.colour }, {
          markerStyle: null,
          markerSize: null,
          markerColour: null,
          markerPicture: null,
          markerRotation: null,
          markerTurn: null,
        });
        expect(AS_ROUTE_OF.markerStyle(route)).toBe(look.style);
        expect(AS_ROUTE_OF.markerColour(route)).toBe(look.colour);
        expect(AS_ROUTE_OF.markerSize(route)).toBe(look.size);
        expect(AS_ROUTE_OF.markerRotation()).toBe(look.rotation);
        expect(AS_ROUTE_OF.markerTurn()).toBe(look.offsetDegrees);
        const shown = AS_ROUTE_OF.markerPicture(route);
        expect(look.image).toBe(shown === null ? null : `asset:${shown}`);
      }
    }
  });
});

describe('the Marker section’s controls', () => {
  it('no stop chosen: Marker and Marker colour with "Line’s colour" first; More holds Marker shows and size', () => {
    const props = routeProps();
    const html = first(props);
    expect(controls(html)).toEqual(['stop-marker-style', 'stop-marker-colour']);
    expect(html).toContain('<span class="rp-swatch__text">Line’s colour</span>');
    expect(html).not.toContain('As route');
    expect(html).not.toContain('Your own picture');
    expect(controls(more(props))).toEqual(['stop-marker-appearance', 'stop-marker-size']);
  });

  it('your own picture listed, and the picture chosen in More, only while it is the marker shown', () => {
    const props = routeProps('custom');
    expect(first(props)).toContain(
      '<option class="cds--select-option" value="custom" selected="">Your own picture</option>',
    );
    const html = more(props);
    expect(controls(html)).toEqual(['stop-marker-appearance', 'stop-marker-size', 'stop-marker-picture']);
    expect(html).toContain('<option class="cds--select-option" value="" selected="">None</option>');
    expect(html).toContain('<option class="cds--select-option" value="image-1">Picture 1</option>');
  });

  it('over stops showing the route’s value: "As route" on each, the colour’s words, no Reset, no follow option', () => {
    const props = stopProps('as route');
    const html = first(props) + more(props);
    expect(html).not.toContain('Line’s colour');
    expect(html).toContain(
      '<p id="stop-marker-colour-value" class="cds--form__helper-text rp-as-route">As route: Vermillion #D55E00</p>',
    );
    expect(html).toContain('<div class="cds--form-item rp-number-field rp-as-route cds--text-input-wrapper">');
    expect(html.match(/>As route</g)).toHaveLength(2);
    expect(html).not.toContain('Reset to route');
    expect(controls(html)).toEqual(['stop-marker-style', 'stop-marker-colour', 'stop-marker-size']);
  });

  it('over stops holding their own value: Reset to route under each, nothing faint', () => {
    const props = stopProps('own');
    const html = first(props) + more(props);
    expect(controls(html)).toEqual([
      'stop-marker-style',
      'stop-marker-style-reset',
      'stop-marker-colour',
      'stop-marker-colour-reset',
      'stop-marker-size',
      'stop-marker-size-reset',
    ]);
    expect(html).not.toContain('rp-as-route');
  });

  // Wish CORE-12.43: the drawing turns only a picture (draw/markers.ts), so turns and angle show only while it is one.
  it('Marker turns only while the marker is your own picture: none on a Dot stop or a mix, there on a picture', () => {
    expect(controls(more(stopProps('as route')))).not.toContain('stop-marker-rotation');
    // A mix of styles holds no one style (Codex round 1 of CORE-19: `undefined` had stood for the default, a Dot).
    const mix = stopProps('mixed', undefined, null);
    expect([mix.settings.style.read(), mix.settings.style.mixed?.()]).toEqual([undefined, true]);
    expect(fields(more(mix))).toEqual(['stop-marker-size']);
    expect(controls(more(stopProps('as route', undefined, 'custom')))).toContain('stop-marker-rotation');
  });

  // Codex round 1 of CORE-19: the preview draws a picture marker as a dot, which never turns, so over a picture stop
  // neither Marker turns nor Marker angle is shown while it does, and a line says why instead.
  it('no Marker turns or angle while the preview draws no marker picture, and words saying why', () => {
    for (const rotation of ['fixed', 'auto'] as const) {
      const props = stopProps('own', undefined, 'custom', false);
      const shown = { ...props, settings: { ...props.settings, rotation: held(rotation, 'own') } };
      const html = more(shown);
      expect(fields(html)).toEqual(['stop-marker-size', 'stop-marker-picture']);
      expect(html).toContain(`<p class="stop-panel__line">${NO_TURN_YET}</p>`);
    }
    // Not on a Dot stop, which has no picture to turn, nor over no stop, which has no turns.
    expect(more(stopProps('own', undefined, 'dot', false))).not.toContain(NO_TURN_YET);
    expect(more({ ...routeProps('custom'), picturesDrawn: false })).not.toContain(NO_TURN_YET);
  });
});

describe('the Marker section’s words', () => {
  it('a stop colour’s "As route" words', () => {
    expect(asRouteColourWords(FOLLOW)).toBe('As route: Line’s colour');
    expect(asRouteColourWords('#d55e00')).toBe('As route: Vermillion #D55E00');
    expect(asRouteColourWords('#123456')).toBe('As route: #123456');
    expect(asRouteColourWords(undefined)).toBe('As route');
    expect(first(stopProps('as route', FOLLOW))).toContain('As route: Line’s colour');
  });

  it('a marker size outside its range, in the design’s words', () => {
    expect(SIZE_RANGE).toBe('A marker is 4 to 16 pixels.');
    // WALK-291, W-5: a fraction in the house's words, not the model's ("…, or null"); MarkerSize hands both on.
    expect(SIZE_WHOLE).toBe('A marker is a whole number of pixels, such as 8.');
    expect(readFileText(new URL('MarkerSection.tsx', import.meta.url))).toContain(
      'withinRange(setting, MARKER_SETTINGS.size.min, MARKER_SETTINGS.size.max, SIZE_RANGE, SIZE_WHOLE)',
    );
  });

  const pictures = 'the picture’s choices: "None" with no stop chosen, or over stops while it shows';
  it(`${pictures}; a picture gone as "Not available"`, () => {
    expect(pictureChoices(['a', 'b'], 'a', false).map((each) => each.text)).toEqual(['None', 'Picture 1', 'Picture 2']);
    expect(pictureChoices(['a'], 'a', true).map((each) => each.text)).toEqual(['Picture 1']);
    expect(pictureChoices(['a'], NO_PICTURE, true).map((each) => each.text)).toEqual(['None', 'Picture 1']);
    expect(pictureChoices(['a'], 'gone', true)).toEqual([
      { value: 'a', text: 'Picture 1' },
      { value: 'gone', text: 'Not available' },
    ]);
  });

  it('the picture’s word for none: the route’s emptied; over stops no change while it shows, else refused', () => {
    const route = held<string | null>('image-1');
    expect(pictureWords(route, false).read()).toBe('image-1');
    expect(editOfOne(pictureWords(route, false), NO_PICTURE).ok).toBe(true);
    expect(route.sets).toEqual([null]);
    const none = held<string | null>(null, 'as route');
    expect(pictureWords(none, true).read()).toBe(NO_PICTURE);
    expect(editOfOne(pictureWords(none, true), NO_PICTURE)).toEqual({ ok: true, changed: true });
    expect(none.sets).toEqual([]);
    const own = held<string | null>('image-1', 'own');
    expect(editOfOne(pictureWords(own, true), NO_PICTURE)).toEqual({ ok: false, why: NO_OWN_NONE });
    expect(editOfOne(pictureWords(own, true), 'image-2').ok).toBe(true);
    expect(own.sets).toEqual(['image-2']);
    expect(pictureWords(own, true).whose?.()).toBe('own');
  });
});

// The tests run in Node; Node reads the section's own text (no Node types here), as ResetToRoute.test.ts reads a file.
const NODE_FS = 'node:fs';
const fsModule: unknown = await import(NODE_FS);
function readFileText(url: URL): string {
  if (
    typeof fsModule !== 'object' ||
    fsModule === null ||
    !('readFileSync' in fsModule) ||
    typeof fsModule.readFileSync !== 'function'
  ) {
    return '';
  }
  const text: unknown = Reflect.apply(fsModule.readFileSync, fsModule, [url, 'utf8']);
  return typeof text === 'string' ? text : '';
}
