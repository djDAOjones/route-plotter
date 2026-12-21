// CORE-08 stage 3: Export video's controls, under the Video export section in the frame's Export region, drawn from
// the session's one exporter (exporterLogic.ts) and from nothing else. It draws no canvas: the job draws the video on
// a canvas of its own (pageParts.ts).
//
// Its claim (what the markup and the exporter's tests show; what a press, Escape and focus really do is the page's to
// prove):
// 1. A Format choice: Carbon's RadioButtonGroup, its legend "Format", MP4 (`export-format-mp4`) and WebM
//    (`export-format-webm`), the exporter's format selected (MP4 at first, v3's default). It is disabled while an
//    export runs, since the one running keeps its format.
// 2. "Export video" (`export-video`), Carbon's primary button, never disabled: a press while an export runs is refused
//    in words by the exporter (its point 2), as v3 refused a second request, and the button keeps its focus.
// 3. While an export runs: Carbon's ProgressBar, its label "Exporting <format> <percent>%" (the line said at 25, 50
//    and 75), and "Cancel" (`export-cancel`). As they appear, focus on "Export video" (or fallen to the page's body) is
//    put on Cancel, as v3 put it on its Cancel; as they go, focus held in them is handed back to "Export video" (the
//    kit's `handFocusOn`), never to the page's body.
// 4. Escape pressed inside these controls while an export runs cancels it, and goes no further (so it does not also
//    clear the selection, keydown.ts). Unlike v3's, it is not a listener on the whole page in the capture phase, which
//    would take Escape from a dialog, a menu or a drag while a video is made.
// 5. A refusal: Carbon's InlineNotification, kind "error", `role="alert"` (so it is heard: the exporter does not say
//    it as well), its title "Video not exported", its words the exporter's as held, one close button "Close" that puts
//    focus on "Export video" and puts the exporter at rest; Carbon's own closing is refused, so what shows is always
//    the exporter's state. A done or cancelled ending is one line of text (`export-outcome`), with the rounding's
//    words when the size was rounded; it is said through the queue, so the line is not a live region.
// 6. Drawn from the exporter's state by `useSyncExternalStore`, with the same `read` for the server's render, so Node
//    draws it; every word is in `EXPORTER_WORDS`.
import { Button, InlineNotification, ProgressBar, RadioButton, RadioButtonGroup } from '@carbon/react';
import { useLayoutEffect, useRef, useSyncExternalStore, type KeyboardEvent } from 'react';
import type { VideoFormat } from '../../adapters/video/codecs';
import { handFocusOn } from '../kit/handFocus';
import { EXPORTER_WORDS, FORMAT_LABELS, type Exporter } from './exporterLogic';
import './exportVideoLook.css';

const EXPORT_ID = 'export-video';
const CANCEL_ID = 'export-cancel';

export interface ExportVideoProps {
  /** The page's one exporter, made by the session. */
  readonly exporter: Pick<Exporter, 'read' | 'subscribe' | 'choose' | 'start' | 'cancel' | 'dismiss'>;
}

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
      <RadioButtonGroup
        legendText={EXPORTER_WORDS.format}
        name="export-format"
        valueSelected={format}
        disabled={running}
        onChange={(value) => {
          if (isFormat(value)) exporter.choose(value);
        }}
      >
        <RadioButton id="export-format-mp4" labelText={FORMAT_LABELS.mp4} value="mp4" />
        <RadioButton id="export-format-webm" labelText={FORMAT_LABELS.webm} value="webm" />
      </RadioButtonGroup>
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
          kind="error"
          role="alert"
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
      {status.kind === 'done' || status.kind === 'cancelled' ? (
        <p id="export-outcome" className="export-video__line">
          {status.words}
          {status.kind === 'done' && status.rounded !== null ? ` ${status.rounded}` : null}
        </p>
      ) : null}
    </div>
  );
}
