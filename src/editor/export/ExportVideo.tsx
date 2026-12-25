// CORE-08 stage 3: Export video's controls, under the Video export section in the frame's Export region, drawn from
// the session's one exporter (exporterLogic.ts) and from nothing else. It draws no canvas: the job draws the video on
// a canvas of its own (pageParts.ts).
//
// Its claim (what the markup and the exporter's tests show; what a press, Escape and focus really do is the page's to
// prove):
// 1. A Format choice: Carbon's Select (a native `<select>`, `export-format`), its visible label "Format", MP4 and WebM,
//    the exporter's format selected (MP4 at first, v3's default), at Carbon's large size, as the kit's choice "Scene
//    length" is drawn (SettingChoice.tsx). It is disabled while an export runs, since the one running keeps its format.
//    It was Carbon's RadioButtonGroup until the stage's journeys: a native radio is visually hidden (1 px by 1 px), so
//    the pack measured the radios, not their labels, and they failed 2.1.1 (the radio not picked is never reached by
//    Tab), 2.5.5 (two 1 px targets), 1.4.11 (no pixel at 3:1), 1.4.1 with colours forced (no cue between the states)
//    and 2.4.11 and 2.4.12 (focus hidden), as PROBE-282 found for the swatches; sub-chat 309 chose the select, whose
//    look and checks the page already passes.
// 2. "Export video" (`export-video`), Carbon's primary button, never disabled: a press while an export runs is refused
//    in words by the exporter (its point 2), as v3 refused a second request, and the button keeps its focus.
// 3. While an export runs: Carbon's ProgressBar, its label "Exporting <format> <percent>%" (the line said at 25, 50
//    and 75), and "Cancel" (`export-cancel`). As they appear, focus on "Export video" (or fallen to the page's body) is
//    put on Cancel, as v3 put it on its Cancel; as they go, focus held in them is handed back to "Export video" (the
//    kit's `handFocusOn`), never to the page's body.
// 4. Escape pressed inside these controls while an export runs cancels it, and goes no further (so it does not also
//    let go of the chosen points, keydown.ts). Unlike v3's, it is not a listener on the whole page in the capture
//    phase, which would take Escape from a dialog, a menu or a drag while a video is made.
// 5. A refusal: Carbon's InlineNotification (`export-video__notice`, drawn as Open's notice is: its Close's ring and
//    its look with colours forced, exportVideoLook.css), kind "error", its title "Video not exported", its words the
//    exporter's as held, one close button "Close" that puts focus on "Export video" and puts the exporter at rest;
//    Carbon's own closing is refused, so what shows is always the exporter's state. A done or cancelled ending is one
//    line of text (`export-outcome`), with the rounding's words when the size was rounded. Neither is a live region:
//    the exporter says every ending through the queue, in the order it happened (its point 11), and an alert would be
//    heard ahead of that order and say it twice. Carbon gives the notice a live role unless it is handed null
//    (recovery/Notice.tsx point 4).
//    CORE-08 stage 4: under a refusal that offers another video (the exporter's point 12), one button for each offer,
//    named by its format and size. They stand under the notice, not in it, as Carbon's inline notice may hold no
//    control but its Close. As they go, focus held in one goes to Cancel when an export starts (point 3), else to
//    "Export video".
// 6. Drawn from the exporter's state by `useSyncExternalStore`, with the same `read` for the server's render, so Node
//    draws it; every word is in `EXPORTER_WORDS`.
import { Button, InlineNotification, ProgressBar, Select, SelectItem } from '@carbon/react';
import { useLayoutEffect, useRef, useSyncExternalStore, type KeyboardEvent } from 'react';
import type { VideoFormat } from '../../adapters/video/codecs';
import { handFocusOn } from '../kit/handFocus';
import type { Offer } from './exportJob';
import { EXPORTER_WORDS, FORMAT_LABELS, type Exporter } from './exporterLogic';
import './exportVideoLook.css';

const EXPORT_ID = 'export-video';
const CANCEL_ID = 'export-cancel';

/** What Export video's controls are handed: the exporter alone, never the store, so they can only ask it. */
export interface ExportVideoProps {
  /** The page's one exporter, made by the session. */
  readonly exporter: Pick<Exporter, 'read' | 'subscribe' | 'choose' | 'start' | 'accept' | 'cancel' | 'dismiss'>;
}

/** No role at all (point 5): Carbon's default, "status", applies only to undefined, and React writes no null. */
const NO_ROLE: { readonly [attribute: string]: null } = { role: null };

const isFormat = (value: unknown): value is VideoFormat => value === 'mp4' || value === 'webm';

/** The progress and Cancel, drawn while an export runs (point 3). */
function Running({ label, percent, onCancel }: {
  readonly label: string; readonly percent: number; readonly onCancel: () => void;
}) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    const page = held?.ownerDocument;
    const active = page?.activeElement ?? null;
    if (page !== undefined && (active === null || active === page.body || active.id === EXPORT_ID)) {
      page.getElementById(CANCEL_ID)?.focus();
    }
    return () => {
      handFocusOn(held, EXPORT_ID);
    };
  }, []);
  return (
    <div ref={around} className="export-video__running">
      <ProgressBar label={label} value={percent} max={100} />
      <Button id={CANCEL_ID} kind="secondary" onClick={onCancel}>
        {EXPORTER_WORDS.cancel}
      </Button>
    </div>
  );
}

/** The videos offered in place of one refused, a button each (point 5). */
function Offers({ offers, onAccept }: {
  readonly offers: readonly Offer[]; readonly onAccept: (offer: Offer) => void;
}) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      handFocusOn(held, EXPORT_ID);
    };
  }, []);
  return (
    <div ref={around} className="export-video__offers">
      {offers.map((offer) => (
        <Button
          key={offer.format} id={`export-offer-${offer.format}`} kind="tertiary" onClick={() => { onAccept(offer); }}
        >
          {EXPORTER_WORDS.accept(offer)}
        </Button>
      ))}
    </div>
  );
}

/** Export video: the Format choice, the button, and the export's progress or ending (points 1 to 6). */
export function ExportVideo({ exporter }: ExportVideoProps) {
  const { format, status } = useSyncExternalStore(exporter.subscribe, exporter.read, exporter.read);
  const running = status.kind === 'running';
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !running) return;
    event.preventDefault();
    event.stopPropagation();
    exporter.cancel();
  };
  return (
    // Escape is heard here only while an export runs, from the controls inside (point 4); the group is no control.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="export-video" onKeyDown={onKeyDown}>
      <Select
        id="export-format"
        labelText={EXPORTER_WORDS.format}
        size="lg"
        value={format}
        disabled={running}
        onChange={(event) => {
          const { value } = event.target;
          if (isFormat(value)) exporter.choose(value);
        }}
      >
        <SelectItem value="mp4" text={FORMAT_LABELS.mp4} />
        <SelectItem value="webm" text={FORMAT_LABELS.webm} />
      </Select>
      <Button
        id={EXPORT_ID}
        kind="primary"
        onClick={() => {
          void exporter.start();
        }}
      >
        {EXPORTER_WORDS.button}
      </Button>
      {status.kind === 'running' ? (
        <Running
          label={EXPORTER_WORDS.progress(FORMAT_LABELS[status.format], status.percent)}
          percent={status.percent}
          onCancel={() => {
            exporter.cancel();
          }}
        />
      ) : null}
      {status.kind === 'running' && status.rounded !== null ? (
        <p className="export-video__line">{status.rounded}</p>
      ) : null}
      {status.kind === 'refused' ? (
        <InlineNotification
          {...NO_ROLE}
          className="export-video__notice"
          kind="error"
          title={EXPORTER_WORDS.refusedTitle}
          subtitle={status.words}
          aria-label={EXPORTER_WORDS.close}
          statusIconDescription={EXPORTER_WORDS.error}
          onClose={() => {
            document.getElementById(EXPORT_ID)?.focus();
            exporter.dismiss();
            return false;
          }}
        />
      ) : null}
      {status.kind === 'refused' && status.offers !== undefined ? (
        <Offers offers={status.offers} onAccept={(offer) => { void exporter.accept(offer); }} />
      ) : null}
      {status.kind === 'done' || status.kind === 'cancelled' ? (
        <p id="export-outcome" className="export-video__line">
          {status.words}
          {status.kind === 'done' && status.rounded !== null ? ` ${status.rounded}` : null}
        </p>
      ) : null}
    </div>
  );
}
