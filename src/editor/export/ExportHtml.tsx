// CORE-10 stage 4: Export HTML's controls, a section of their own after Export video in the frame's Export region,
// drawn from the session's one exporter (htmlExporterLogic.ts) and from nothing else. Its one consumer is App.tsx: it
// stands on cohesion, the section's markup kept apart from its rule.
//
// Its claim (what the markup and the exporter's tests show; what a press, a key and focus really do is the page's to
// prove):
// 1. A section named by its heading, "HTML page", outside Export video's controls, whose Escape cancels a video being
//    made (ExportVideo.tsx point 4). Everything in it is always in view, in the order it is read: the title, the
//    language, what a shared page holds, the button, and the last press's news.
// 2. "Page title": Carbon's text field at its large size, holding each keystroke. It refuses nothing, so it holds no
//    draft for `enterDraft`; and it is an ordinary text field, so the editor's own keys stand down in it (keydown.ts).
//    Its text, and not its label or help, is marked with the language chosen, at once (WCAG 3.1.2): an empty mark, for
//    the last choice, says that the language is not known. "Route animation" is the page's own words, whoever typed
//    it, so it is marked English whatever is chosen, as it is in the file (src/adapters/html/page.ts, point 5).
// 3. "Language of title and labels": Carbon's select at its large size, English first. Each has its help under it and
//    is described by it.
// 4. What the page tells whoever is given it, as text, always there (the owner's "Sentence by the button
//    (Recommended)"). "Export HTML" is described by it, as "Save project" is by its notice (Save.tsx point 2), so it is
//    read with the button as well as seen beside it.
// 5. "Export HTML" is never disabled: a press that can make no page is refused in words by the exporter, and the
//    button keeps its focus through waiting, done and refused.
// 6. While a page waits for the player, one line, "Exporting HTML…"; once done, one line with the file's name. A
//    refusal is Carbon's InlineNotification, kind "error", with one button, "Close", which puts focus on "Export HTML"
//    and the exporter at rest; Carbon's own closing is refused, so what shows is always the exporter's state. The lines
//    and the notice take Export video's own look (exportVideoLook.css). None is a live region: the exporter says each
//    through the queue (its point 9), and a live role would say it twice.
// 7. If the refusal goes any other way while focus is in it, focus is handed to "Export HTML" (the kit's
//    `handFocusOn`), so it never falls to the page's body.
import { Button, InlineNotification, Select, SelectItem, TextInput } from '@carbon/react';
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { handFocusOn } from '../kit/handFocus';
import { EXPORTER_WORDS } from './exporterLogic';
import { HTML_WORDS, type HtmlExporter } from './htmlExporterLogic';
import { ENGLISH, PAGE_LANGUAGES } from './pageLanguages';
import './exportVideoLook.css';
import './exportHtmlLook.css';

const EXPORT_ID = 'export-html';
const HEADING_ID = 'export-html-heading';
const TITLE_ID = 'export-html-title';
const LANGUAGE_ID = 'export-html-language';
const SHARING_ID = 'export-html-sharing';

/** No role at all (point 6): Carbon's default, "status", applies only to undefined, and React writes no null. */
const NO_ROLE: { readonly [attribute: string]: null } = { role: null };

/** The refusal held, with its Close; focus in it goes to "Export HTML" as it goes (points 6 and 7). */
function Refused({ words, dismiss }: { readonly words: string; readonly dismiss: () => void }) {
  const around = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const held = around.current;
    return () => {
      handFocusOn(held, EXPORT_ID);
    };
  }, []);
  return (
    <div ref={around} className="export-html__refusal">
      <InlineNotification
        {...NO_ROLE}
        className="export-video__notice"
        kind="error"
        title={HTML_WORDS.refusedTitle}
        subtitle={words}
        aria-label={EXPORTER_WORDS.close}
        statusIconDescription={EXPORTER_WORDS.error}
        onClose={() => {
          document.getElementById(EXPORT_ID)?.focus();
          dismiss();
          return false;
        }}
      />
    </div>
  );
}

interface ExportHtmlProps {
  /** The page's one exporter, made by the session. */
  readonly exporter: Pick<HtmlExporter, 'read' | 'subscribe' | 'retitle' | 'choose' | 'start' | 'dismiss'>;
}

/** Export HTML: the page's title and language, what the file holds, the button, and what came of it (points 1 to 7). */
export function ExportHtml({ exporter }: ExportHtmlProps) {
  const { title, language, status } = useSyncExternalStore(exporter.subscribe, exporter.read, exporter.read);
  return (
    <section className="panel__section export-html" aria-labelledby={HEADING_ID}>
      <h3 id={HEADING_ID} className="panel__heading">
        {HTML_WORDS.heading}
      </h3>
      <div className="export-html__controls">
        <TextInput
          id={TITLE_ID}
          labelText={HTML_WORDS.title}
          helperText={HTML_WORDS.titleHelp}
          aria-describedby={`${TITLE_ID}-helper-text`}
          size="lg"
          type="text"
          lang={title.trim() === HTML_WORDS.untitled ? ENGLISH : language}
          value={title}
          onChange={(event) => {
            exporter.retitle(event.target.value);
          }}
        />
        <Select
          id={LANGUAGE_ID}
          labelText={HTML_WORDS.language}
          helperText={HTML_WORDS.languageHelp}
          size="lg"
          value={language}
          onChange={(event) => {
            exporter.choose(event.target.value);
          }}
        >
          {PAGE_LANGUAGES.map(({ tag, name }) => (
            <SelectItem key={tag} value={tag} text={name} />
          ))}
        </Select>
        <p id={SHARING_ID} className="export-video__line">
          {HTML_WORDS.sharing}
        </p>
        <Button
          id={EXPORT_ID}
          kind="primary"
          aria-describedby={SHARING_ID}
          onClick={() => {
            void exporter.start();
          }}
        >
          {HTML_WORDS.button}
        </Button>
        {status.kind === 'refused' ? <Refused words={status.words} dismiss={exporter.dismiss} /> : null}
        {status.kind === 'making' || status.kind === 'done' ? (
          <p id="export-html-outcome" className="export-video__line">
            {status.kind === 'making' ? HTML_WORDS.making : status.words}
          </p>
        ) : null}
      </div>
    </section>
  );
}
