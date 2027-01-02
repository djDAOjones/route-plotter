// V31-APP-PACK starter, editor, emptied by STACK-02: Carbon React renders one blank page and nothing else. The
// starter's canvas host, frame loop and shortcut dispatcher are left out: a still page queues no animation frame, and a
// control that does nothing is not shown. CORE-05 builds the editor shell here; nothing in it draws or saves yet.
// Stage 5: the page's one session, one keydown listener for the editor's keys, the live region the session's
// announcements are written to (visually hidden, empty at rest), and Help: its button, in the frame's header, and its
// dialog, opened also by `?`. Then the play bar (PlayBar): "Skip to start", "Play" or "Pause" and "Skip to end", each
// calling the session's editor's transport as its key does, and the line saying why Play is off while there is nothing
// to play (until a project is opened: the page starts on an empty scene). In the bar's group, after the buttons, the timeline (Timeline): a slider
// over the position, reading the time now of the whole time; an empty scene is 2 s long (Hold at end's), so it moves.
// All of it is drawn through the frame (Frame): its header holds the page's name and Help; its slots, the preview and
// the play bar today. App is the wiring.
// Stage 6: "Open project" (OpenButton) in the frame's header before Help, and its notice (OpenNotice: the busy line, or
// a refusal's alert) first in main, both drawn from the session's one opener. When the refusal's Close is pressed, focus
// goes to "Open project" (the notice is gone, and focus must not fall to the page's body), as Help returns focus to its
// opener.
// Cmd or Ctrl+O (D207) presses "Open project" itself, so the key and the button open the one chooser and cannot differ.
// CORE-07 stage 2 (the owner's "Yes, after Choose picture (Recommended)", 2026-12-17): "Save project" (SaveButton)
// after Open in the header, with the preview's notice (SAVE_NOTICE) beside it, and its notice (SaveNotice: the busy
// line, or a refusal's alert) after Open's, both drawn from the session's one saver; the refusal's Close puts focus on
// "Save project". Cmd or Ctrl+S saves through the same saver, as the button does, and both ask first whether a field
// on the page shows a text it refused (`askToSave`).
// Stage 6, the preview (brief 84): the canvas (Preview) in the frame's `preview` slot, on the session's one inputs and
// drawer.
// CORE-06 (D209, the owner's "Remove and enlarge"): the paragraph that stood above the preview ("Version 4 is being
// built here", with its link to GitHub) is gone, nothing in its place, and the preview takes the height left.
// CORE-12, stage 3: the scene panel (ScenePanel) in the frame's `panels` and `exportPanel` slots, drawing the sections
// the editor's catalogue lists for each (EDITOR_SECTIONS): Background and Timing under Settings, Video export under
// Export. CORE-20: each is handed the session's picture chooser, which Background's Choose image draws from.
// CORE-12, stage 3 (FINDING-270's second point, the owner's "Announce it, as stage 1 does (Recommended)"): each scene
// panel is handed the session's announcer, as the lists are, so a number field's refusal is said in the status region.
// CORE-12, stage 4: the route panel (RoutePanel) above the scene's, in the `panels` slot, drawing Line and Lead
// (EDITOR_SECTIONS.route) for the selected route, handed the session's announcer as the scene's is.
// CORE-12, stage 5a: the stop panel (StopPanel) after the route panel, in the `panels` slot, drawing Marker, Label and
// Pause (EDITOR_SECTIONS.stop) for the chosen stops, or the route's own values for every stop with none chosen, handed
// the session's announcer as the route panel is.
// CORE-09 stage 2: autosave starts with the editor and stops with it, a new session for each page, so every step the
// store makes is kept in v4's own browser storage (src/editor/recovery/). Nothing of it is drawn yet: stage 3 offers
// recovery and shows the changed mark and any problem.
// CORE-09 stage 3 (the mount, sub-chat 275): the page's one recovery (one `browserRecovery` promise), session id and
// autosave are made once a page, with the offer and the saying of autosave's problems (recovery/pageRecovery.ts), the
// first time App draws; strict mode's second drawing gets the same ones, and no effect starts or says anything. They
// live as long as the page, as its session does: nothing stops them when App unmounts. In the frame's `notice` place,
// after Open's notice and before the preview in reading and Tab order: autosave's problem (AutosaveNotice), then the
// offer of saved sessions (RecoveryOffer), whose focus goes to "Open project" once the last offer has gone. The
// changed mark is still drawn nowhere.
// CORE-07 stage 4: the outline (Outline) in the frame's `outline` slot, above the lists: one closed row at rest.
// CORE-08 stage 3: Export video (ExportVideo) in the `exportPanel` slot after the scene panel's Video export section:
// its Format choice, "Export video", and while it runs its progress and Cancel, drawn from the session's one exporter.
// CORE-10 stage 4: Export HTML (ExportHtml) after it, a section of its own, drawn from the session's one HTML exporter.
// CORE-11 stage 2: Help is handed the page's version (help/siteRecord.ts), asked for as App first draws, not as Help
// opens: a version published in between is not this page's.
// CORE-11 stage 3: Report a bug (BugReport), opened from Help's About in Help's place, over the browser's own part of
// it (help/pageReport.ts). While Help, the report or the recovery offer's "Discard this saved session?" is open,
// "Replace your route?" waits (help/heldQuestion.ts); and a newer Open lets an older one's question go. Nor does the
// offer take focus behind Help or the report, or while that question waits or is shown (help/offerBehind.ts).
import { Button } from '@carbon/react';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { EDITOR_SECTIONS } from '../features/catalogue.editor';
import { ExportHtml } from './export/ExportHtml';
import { ExportVideo } from './export/ExportVideo';
import { About, Privacy } from './help/About';
import { BugReport } from './help/BugReport';
import { holdQuestion } from './help/heldQuestion';
import { holdWhileAsking, offerBehind } from './help/offerBehind';
import { pageReport } from './help/pageReport';
import { pageVersion } from './help/siteRecord';
import { enterDraft } from './kit/draft';
import { Lists } from './lists/Lists';
import { Outline } from './outline/Outline';
import { RoutePanel } from './panels/RoutePanel';
import { StopPanel } from './panels/StopPanel';
import { ScenePanel } from './panels/ScenePanel';
import { browserRecovery, type Timer } from './recovery/autosave';
import { AutosaveNotice } from './recovery/Notice';
import { RecoveryOffer } from './recovery/Offer';
import { takeInto } from './recovery/offerLogic';
import { pageRecovery, seekThrough, startPageRecovery } from './recovery/pageRecovery';
import { decode } from './shell/decode';
import { askToSave } from './shell/dispatch';
import { Frame } from './shell/Frame';
import { Help } from './shell/Help';
import { listenForKeys, MAC } from './shell/keydown';
import { OpenButton, OpenNotice, type OpenProps } from './shell/Open';
import { SAVE_ID, SaveButton, SaveNotice, type SaveProps } from './shell/Save';
import { PlayBar } from './shell/PlayBar';
import { Preview } from './shell/Preview';
import { holdRegion, pageSession } from './shell/session';
import { Timeline } from './shell/Timeline';

/** The store's telling of a change, and whether it plays now: one function each for the page's life, so a draw of
 *  App does not make the play bar subscribe anew. (The bar holds two subscriptions, one per hook.) */
const toldOfChange = (listener: () => void) => pageSession().store.subscribe(listener);
const playsNow = () => pageSession().store.playback().playing;
/**
 * The preview's pause (brief 141, FD; D272 (c), answered by the owner, 2026-11-27): Play or pause's own toggle, so the
 * press is heard as
 * "Animation paused" as Space and the Pause button are. The canvas calls it only while the store plays (dom.ts point 11).
 */
const pausePlay = (): void => {
  pageSession().transport.playPause();
};

/** The notice's opener: the session's, but Close also puts focus on "Open project" before the notice goes. */
const noticeOpener: OpenProps['opener'] = {
  read: () => pageSession().opener.read(),
  subscribe: (listener) => pageSession().opener.subscribe(listener),
  openFile: (file) => pageSession().opener.openFile(file),
  dismiss: () => {
    document.getElementById('open-project')?.focus();
    pageSession().opener.dismiss();
  },
};

/** CORE-07 stage 2: the notice's saver: the session's, but Close also puts focus on "Save project" before the notice
 *  goes, as Open's does on its own button. */
const noticeSaver: SaveProps['saver'] = {
  read: () => pageSession().saver.read(),
  subscribe: (listener) => pageSession().saver.subscribe(listener),
  save: () => pageSession().saver.save(),
  dismiss: () => {
    document.getElementById(SAVE_ID)?.focus();
    pageSession().saver.dismiss();
  },
};

/** CORE-07: the button's save: the session's, asked for as the chord asks, so neither saves over a refused text. */
const buttonSaver = {
  save: () => {
    askToSave({
      enterDraft,
      saveProject: () => {
        void pageSession().saver.save();
      },
      saveStopped: () => {
        pageSession().saver.stopped();
      },
    });
  },
};

/** CORE-09 stage 3: the browser's timer, the one autosave and the offer run on. */
const TIMER: Timer<ReturnType<typeof setTimeout>> = {
  set: (call, ms) => setTimeout(call, ms),
  clear: (handle) => {
    clearTimeout(handle);
  },
};

/**
 * CORE-09 stage 3: the page's one recovery, made on the first drawing: one `browserRecovery`, one id, autosave on the
 * session's store, and the offer, which restores into that store and seeks the player through the session's transport.
 */
const recoveryOfPage = () =>
  pageRecovery(() =>
    startPageRecovery({
      store: pageSession().store,
      recovery: browserRecovery(decode),
      id: crypto.randomUUID(),
      take: takeInto({ store: pageSession().store, player: seekThrough(pageSession().transport) }),
      announce: pageSession().announce,
      withdraw: pageSession().withdraw,
      now: () => Date.now(),
      timer: TIMER,
    }),
  );

/**
 * CORE-09 stage 3: where the offer puts focus once its last offer has gone: "Open project", found by its id. CORE-11
 * stage 3: and where focus goes when a newer Open takes away the question that was showing.
 */
const openProject: RefObject<HTMLElement | null> = {
  get current() {
    return document.getElementById('open-project');
  },
};

/** The editor's page, mounted once by main.tsx: the frame and its controls, around the page's one session. */
export function App() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const helpButton = useRef<HTMLButtonElement>(null);
  const { autosave } = recoveryOfPage();
  const version = pageVersion();
  const [{ hold, opener }] = useState(() => {
    const page = pageSession().opener;
    const held = holdQuestion(page.question);
    holdWhileAsking(recoveryOfPage().offer, held.hold);
    const openFile = held.lettingGo((file: Parameters<typeof page.openFile>[0]) => page.openFile(file), (answer) => {
      flushSync(answer);
      openProject.current?.focus();
    });
    return { hold: held.hold, opener: { ...page, openFile, question: held.question } };
  });
  // One value for both windows: going from Help to the report changes both at once, and the question's hold never ends.
  const windowOpen = helpOpen || reportOpen;
  useLayoutEffect(() => (windowOpen ? hold() : undefined), [windowOpen, hold]);
  const [{ offer, behind }] = useState(() => offerBehind(recoveryOfPage().offer, pageSession().opener.question));
  useLayoutEffect(() => (windowOpen ? behind() : undefined), [windowOpen, behind]);
  useLayoutEffect(
    () =>
      listenForKeys(
        pageSession(),
        () => {
          setHelpOpen(true);
        },
        () => {
          document.getElementById('open-project')?.click();
        },
        () => {
          void pageSession().saver.save();
        },
      ),
    [],
  );
  return (
    <Frame
      open={
        <>
          <OpenButton opener={opener} />
          <SaveButton saver={buttonSaver} />
        </>
      }
      notice={
        <>
          <OpenNotice opener={noticeOpener} />
          <SaveNotice saver={noticeSaver} />
          <AutosaveNotice autosave={autosave} />
          <RecoveryOffer offer={offer} fallback={openProject} />
        </>
      }
      outline={
        <Outline
          store={pageSession().store}
          subscribe={toldOfChange}
          announce={pageSession().announce}
          withdraw={pageSession().withdraw}
        />
      }
      pointsList={<Lists store={pageSession().store} subscribe={toldOfChange} announce={pageSession().announce} withdraw={pageSession().withdraw} mac={MAC} />}
      panels={
        <>
          <RoutePanel store={pageSession().store} sections={EDITOR_SECTIONS.route} announce={pageSession().announce} />
          <StopPanel store={pageSession().store} sections={EDITOR_SECTIONS.stop} announce={pageSession().announce} />
          <ScenePanel
            store={pageSession().store}
            sections={EDITOR_SECTIONS.scene}
            slot="panels"
            announce={pageSession().announce}
            chooser={pageSession().picture}
          />
        </>
      }
      exportPanel={
        <>
          <ScenePanel
            store={pageSession().store}
            sections={EDITOR_SECTIONS.scene}
            slot="exportPanel"
            announce={pageSession().announce}
            chooser={pageSession().picture}
          />
          <ExportVideo exporter={pageSession().exporter} />
          <ExportHtml exporter={pageSession().htmlExporter} />
        </>
      }
      help={
        <Button
          id="help"
          ref={helpButton}
          onClick={() => {
            setHelpOpen(true);
          }}
        >
          Help
        </Button>
      }
      preview={<Preview drawer={pageSession().preview.drawer} inputs={pageSession().preview.inputs} subscribe={toldOfChange} store={pageSession().store} announce={pageSession().announce} pause={pausePlay} />}
      transport={
        <PlayBar
          transport={pageSession().transport}
          subscribe={toldOfChange}
          playing={playsNow}
          canPlay={pageSession().canPlay}
        >
          <Timeline timeline={pageSession().timeline} />
        </PlayBar>
      }
    >
      <div role="status" aria-live="polite" className="cds--visually-hidden" ref={holdRegion} />
      <Help
        opener={helpButton}
        open={helpOpen}
        onClose={() => {
          setHelpOpen(false);
        }}
        mac={MAC}
        singleKeys={pageSession().singleKeys}
      >
        <About
          version={version}
          onReport={() => {
            setHelpOpen(false);
            setReportOpen(true);
          }}
        />
        <Privacy />
      </Help>
      <BugReport
        opener={helpButton}
        open={reportOpen}
        onClose={() => {
          setReportOpen(false);
        }}
        parts={pageReport}
      />
    </Frame>
  );
}
