// CORE-10 stage 4: Export HTML's rule, as logic with no page. It holds the page's title and language, and on a press
// makes one self-contained page of the store's scene (src/adapters/html/page.ts, `buildPage`) and hands it over as a
// download, or says in words why not. The store, the queue, `canPlay`, `enterDraft`, the player's text, the download
// and the clock are handed in, so Node proves it; ExportHtml.tsx draws it.
//
// Its claim (one made a session, `createHtmlExporter`):
// 1. `start()` while a page is waiting for the player starts nothing and changes nothing: it is said
//    (`HTML_WORDS.alreadyRunning`), and the page being made goes on.
// 2. Otherwise it asks the kit's `enterDraft` first, as Export video does (exporterLogic.ts point 13): while a field
//    shows a text it refused nothing starts, focus is in that field, and `HTML_WORDS.stopped` is said. What the press
//    before left showing goes at each press, so no "HTML export complete" stands beside a stop; the state is then at
//    rest, since the field shows why.
// 3. With nothing to play (`canPlay()`, the Play button's rule), or a scene that lasts no time (the video job's rule,
//    exportJob.ts point 4), it is refused in words, and no player is waited for.
// 4. The project, the title and the language are read once, before anything is waited for. The store's project is never
//    changed in place, so an edit, an Open or a title typed during the wait changes nothing in the file (DEF-58).
// 5. The player's text is used at once when it has come (playerText.ts); then the page is made and handed over in the
//    press's own turn, and nothing says it started. When it has not come the state is `making` and the start is said.
// 6. The page is given the background's type and bytes, even when it does not show (`buildPage` then leaves it out),
//    and the ids of all the project's pictures. A project with no picture is exported (CORE-10.A2).
// 7. The bytes are handed to `download` once, as UTF-8 HTML, under a name stamped with the time as a video's is, and
//    never made from the title. The end is said and held with that name.
// 8. Anything else is a refusal in words that say what to do: each of `buildPage`'s four, a player that could not be
//    loaded or is another version's (playerText.ts point 5), a download the browser refused, and any throw. `start()`
//    itself never rejects.
// 9. What is said (WCAG 4.1.3) goes through the kit's teller under one key, polite and essential. Each newer piece of
//    news takes back the older ones still waiting, and every press first clears the one showing too, as Save does
//    (saveLogic.ts point 6): the same words told again would otherwise merge into the old copy, and not be heard. So
//    the last thing heard of Export HTML is the last thing that happened to it (htmlExporterHeard.test.ts).
// 10. The title and the language are the author's for this project only: they are not saved, make no undo step, and go
//    back to "Route animation" and English when the store opens a project, from a file or a saved session, so one
//    project's title never goes out on another's page.
// 11. The state is one frozen object until something changes; a listener that throws stops no other.
import { buildPage, type BuiltPage, type PageContent } from '../../adapters/html/page';
import { sizeOf } from '../../adapters/io/images';
import { playLength } from '../../core/clock/clock';
import { contentEnd } from '../../player/compose';
import { createTeller, type Announce, type Withdraw } from '../kit/announce';
import { backgroundOf, frameShape, SEED } from '../shell/previewLogic';
import type { Store } from '../store/store';
import { EXPORTER_WORDS, stampedName, whatOf } from './exporterLogic';
import { ENGLISH, PAGE_LANGUAGES } from './pageLanguages';
import { OtherPlayer, type PlayerText } from './playerText';

/** What a refusal's title says, and the first words said of it. */
const REFUSED_TITLE = 'HTML not exported';

const NO_PLAYER =
  'The part that plays the page could not be loaded. Check your connection, then export again. If it fails again, ' +
  'save your project and reload Route Plotter.';

const OTHER_PLAYER =
  'The part that plays the page comes from another version of Route Plotter. Save your project, reload Route ' +
  'Plotter, then export again.';

type Reason = Exclude<BuiltPage, { readonly ok: true }>['reason'];

/** The words for each thing that can stop `buildPage`. */
const REASONS: Readonly<Record<Reason, string>> = Object.freeze({
  background:
    'The background picture could not be read as a PNG, JPEG or WebP. Choose the image again, as one of those, then ' +
    'export again.',
  scene: 'Something in this scene cannot be played in a page. Undo your latest changes, then export again.',
  player: NO_PLAYER,
  language: 'The page cannot be marked with the language chosen. Choose another in the list, then export again.',
});

/** Every word of Export HTML: the exporter's and its controls' (ExportHtml.tsx). */
export const HTML_WORDS = Object.freeze({
  /** The section's heading. */
  heading: 'HTML page',
  /** The title box, and its help. */
  title: 'Page title',
  /** The title at first and after each Open, in English: what a blank one becomes on the page. */
  untitled: 'Route animation',
  titleHelp: 'Shown on the page’s browser tab and read out as its name. Left blank, it is Route animation.',
  /** The list of languages, and its help. */
  language: 'Language of title and labels',
  languageHelp: 'Tells screen readers how to say them. The page’s own words stay in English.',
  /** What a shared page tells whoever is given it: always in view beside the button. */
  sharing:
    'The HTML file holds your routes, timings and labels, including lines and markers you have hidden and labels ' +
    'that are never reached, and your whole background picture, with any details stored inside it, such as where a ' +
    'photo was taken and on which camera. Left out: labels set to Off, every label when Text labels is ' +
    'off, and the background picture when Show image is off. Nothing is uploaded: this leaves your ' +
    'browser only if you share the file.',
  button: 'Export HTML',
  /** Said as a press begins to wait for the player, and shown while it waits. */
  started: 'Starting HTML export',
  making: 'Exporting HTML…',
  alreadyRunning: 'An HTML export is already running.',
  /** Said, beside the field's own refusal, when a text it refused stopped the export. */
  stopped: `${REFUSED_TITLE}. Correct the value in the field, then export again.`,
  /** Said and shown once the page is downloaded. */
  done: (name: string) => `HTML export complete: ${name} downloaded.`,
  refusedTitle: REFUSED_TITLE,
  /** Said of a refusal: its title and its words, as the page shows them. */
  refused: (words: string) => `${REFUSED_TITLE}. ${words}`,
  noLength: 'The scene is 0 seconds long, so there is nothing to play. Add a route, a hold or a fixed length.',
  reasons: REASONS,
  failed: (what: string) =>
    `The page could not be made (${what}). Export again. If it fails again, try a smaller picture.`,
  notDownloaded: (what: string) => `The page was made but could not be downloaded (${what}). Export again.`,
});

/** Where the exporter is: at rest, waiting for the player, or the last press's ending, shown until the next. */
type HtmlStatus =
  | { readonly kind: 'idle' }
  | { readonly kind: 'making' }
  | { readonly kind: 'done'; readonly words: string }
  | { readonly kind: 'refused'; readonly words: string };

/** What the page reads: the title and language as they stand, and the status; the same object until one changes. */
interface HtmlExporterState {
  readonly title: string;
  readonly language: string;
  readonly status: HtmlStatus;
}

/** Export HTML's rule (the claim's points 1 to 11). */
export interface HtmlExporter {
  read(): HtmlExporterState;
  /** Calls `listener` when the state changes; gives back the call that stops it. */
  subscribe(listener: () => void): () => void;
  /** Holds the title as typed. */
  retitle(title: string): void;
  /** Holds a language by its tag; one that is not in the list is ignored. */
  choose(tag: string): void;
  /** Makes one page and hands it over, or says why not. Never rejects. */
  start(): Promise<void>;
  /** Puts an ending shown back at rest (a Close); does nothing while a page is waiting. */
  dismiss(): void;
}

/** What the exporter is handed: the page's parts, or a test's. */
interface HtmlExporterOptions {
  readonly store: Pick<Store, 'getState' | 'heed'>;
  readonly announce: Announce;
  readonly withdraw: Withdraw;
  /** Whether the scene has anything to play: the session's `canPlay`. */
  readonly canPlay: () => boolean;
  /** The kit's `enterDraft` (point 2). */
  readonly enterDraft: () => boolean;
  readonly player: PlayerText;
  /** Hands the file to the author. */
  readonly download: (bytes: Uint8Array, mimeType: string, name: string) => void;
  /** The time now, for the file's name. */
  readonly now: () => Date;
  /** The page's builder: `buildPage`, unless a test hands its own. */
  readonly build?: (content: PageContent) => BuiltPage;
}

/** The key all of Export HTML's news is told under (point 9). */
const NEWS = Symbol('Export HTML’s news');

const IDLE: HtmlStatus = Object.freeze({ kind: 'idle' });
const MAKING: HtmlStatus = Object.freeze({ kind: 'making' });

/** Whether the project plays for any time at all (point 3). */
function lasts(project: ReturnType<Store['getState']>['project']): boolean {
  const { scene } = project;
  const background = backgroundOf(project);
  const image = background === null ? null : sizeOf(background.bytes, background.type);
  const ending = contentEnd({ scene, seed: SEED, size: frameShape(scene), image });
  const lengthMs = playLength(scene.settings.clock, ending);
  return Number.isFinite(lengthMs) && lengthMs > 0;
}

/** Export HTML's rule over the page's builder: one page a press, its ending held in words. */
export function createHtmlExporter({
  store, announce, withdraw, canPlay, enterDraft, player, download, now, build = buildPage,
}: HtmlExporterOptions): HtmlExporter {
  let state: HtmlExporterState = Object.freeze({ title: HTML_WORDS.untitled, language: ENGLISH, status: IDLE });
  const listeners = new Set<() => void>();

  const hold = (next: Partial<HtmlExporterState>): void => {
    const made = Object.freeze({ ...state, ...next });
    if (made.title === state.title && made.language === state.language && made.status === state.status) return;
    state = made;
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // dropped: the state is written already, and the others must still be told
      }
    }
  };

  store.heed((heard) => {
    if (heard.kind === 'open') hold({ title: HTML_WORDS.untitled, language: ENGLISH });
  });

  const { takeBack, tell } = createTeller(announce, withdraw);

  const refuse = (words: string): void => {
    hold({ status: Object.freeze({ kind: 'refused', words }) });
    tell(HTML_WORDS.refused(words), NEWS);
  };

  /** What the page is to be made from, as it stands now, but for the player; or null, refused (points 3, 4 and 6). */
  const read = (): Omit<PageContent, 'player'> | null => {
    if (!canPlay()) {
      refuse(EXPORTER_WORDS.nothingToPlay);
      return null;
    }
    const { project } = store.getState();
    if (!lasts(project)) {
      refuse(HTML_WORDS.noLength);
      return null;
    }
    const { title, language } = state;
    const pictures = project.images.map(({ id }) => id);
    return { title, language, scene: project.scene, background: backgroundOf(project), pictures };
  };

  /** Makes the page and hands it over (points 6 to 8). */
  const make = (content: PageContent): void => {
    const page = build(content);
    if (!page.ok) {
      refuse(REASONS[page.reason]);
      return;
    }
    const bytes = new TextEncoder().encode(page.html);
    const name = stampedName(now(), 'html');
    try {
      download(bytes, 'text/html;charset=utf-8', name);
    } catch (error) {
      refuse(HTML_WORDS.notDownloaded(whatOf(error)));
      return;
    }
    const words = HTML_WORDS.done(name);
    hold({ status: Object.freeze({ kind: 'done', words }) });
    tell(words, NEWS);
  };

  const start = async (): Promise<void> => {
    takeBack(NEWS, true);
    if (state.status.kind === 'making') {
      tell(HTML_WORDS.alreadyRunning, NEWS);
      return;
    }
    hold({ status: IDLE });
    try {
      if (!enterDraft()) {
        tell(HTML_WORDS.stopped, NEWS);
        return;
      }
      const content = read();
      if (content === null) return;
      let text = player.read();
      if (text === null) {
        hold({ status: MAKING });
        tell(HTML_WORDS.started, NEWS);
        try {
          text = await player.take();
        } catch (error) {
          refuse(error instanceof OtherPlayer ? OTHER_PLAYER : NO_PLAYER);
          return;
        }
      }
      make({ ...content, player: text });
    } catch (error) {
      refuse(HTML_WORDS.failed(whatOf(error)));
    }
  };

  return Object.freeze({
    read: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    retitle: (title: string) => {
      hold({ title });
    },
    choose: (tag: string) => {
      if (PAGE_LANGUAGES.some((each) => each.tag === tag)) hold({ language: tag });
    },
    start,
    dismiss: () => {
      if (state.status.kind === 'done' || state.status.kind === 'refused') hold({ status: IDLE });
    },
  });
}
