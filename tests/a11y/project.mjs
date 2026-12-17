// The project's own declarations for the accessibility gate (V31-A11Y): its UI states, dialogs, keyboard functions
// and authored journeys, its server and the source the lint step reads. The pack writes this starter once and never
// overwrites it. Features live in project/a11y/coverage.json, not here. A state with no reviewed ARIA snapshot fails
// its snapshot test; an applicable row no journey claims fails its "not written" test.
//
// Route Plotter v4 (STACK-03): one state, the shell STACK-02 left, with the one link that gives its focus test a
// control. Each journey below checks what the shell has now, against the reviewed sequences under it, and fails as
// soon as the shell gains what it cannot yet check (a field, a setting, a status region, content a control opens, a
// control other than a link): the item that adds one writes its journey here, in the same pull request.
// CORE-05, stage 5's first piece (2026-11-21): the shell gains its one status region, which the editor's keys write
// to, and the keys themselves (Home and End; Space and the command chords Undo and Redo; the keys of one printable
// character held off, D183). Its journeys are `fields-and-status` (4.1.3) and `character-key-shortcuts` (2.1.4).
// CORE-05, stage 5's second piece (2026-11-21): Help, a button after the paragraph and the dialog it opens (also by
// `?`), listing the shortcuts, with the switch for single-key shortcuts, on to begin with (D183). The shell's journeys
// now open it: focus in, kept in, back to "Help" (2.4.3); the button and the switch by pointer (2.5.2); the switch's
// help (3.3.5) and its change of no context (3.2.2); the single-key shortcuts both ways (2.1.4).
// CORE-05, stage 5's third piece (2026-11-21): the play bar after "Help", a group "Playback" of three buttons, "Skip to
// start", "Play" and "Skip to end", each calling what its key calls; with nothing to play (always, on this page, until
// stage 6 brings Open) Play is disabled and described by the reason line under the group. The journeys: Tab meets
// the two skips, not the disabled Play (2.4.3); the reason line is read after the group (1.3.2); each button by
// pointer, Play doing nothing (2.5.2); Play's reason tied to it (3.3.5); the skips speak with focus kept (4.1.3); K
// says the reason with the switch on, and nothing off, on a button too (2.1.4).
// CORE-05, stage 5's sixth piece (2026-11-21): the timeline in the group "Playback" after the buttons, a slider over the
// position (thousandths of the length) reading "0:00 of 0:02" on the empty scene (2 s, Hold at end's), the time now and
// the whole time at its ends. The journeys: Tab meets it after "Skip to end" (2.4.3); its label read before the reason
// line (1.3.2); a press on its track and a drag move it, Escape before the release gives either up (2.5.2), and a press
// on the track is the single-pointer alternative to dragging (2.5.7); its label and two times (3.3.5); a key on it and
// a skip elsewhere change no context and keep focus (3.2.2); single keys on it say nothing with the switch off (2.1.4).
// CORE-05, stage 5's seventh piece (2026-11-21): the timeline takes Home, End, Page Up and Page Down itself (the kit's
// slider, D193), proved by keyboard functions in place of the one that found them doing nothing. Codex's findings on
// the sixth: a completed drag compared with a press on the track at the same point (2.5.7); 2.5.2's words for the
// slider; the thumb drawn where its value says; 3.3.5's report naming the timeline; every press of the pointer journey
// through the pointer adapter, so the touch run can credit it.
// CORE-05, stage 5's eighth piece (2026-11-22): the frame (src/editor/shell/Frame.tsx). A banner above main, Carbon's
// header in the page's flow (not fixed), holding the page's one h1, "Route Plotter", and Help; main holds the paragraph
// and the play bar, and the named slots that later items fill, which draw nothing yet. Help is now met before the
// progress link: FOCUS, the shell's snapshot and the waits for the h1 (now in the header) follow. The theme's colours
// come from the University's tokens (buttons, links, the focused knob); the contrast and focus rows measure them.
// CORE-05, stage 6 (2026-11-22, brief 76): "Open project" in the banner before Help (FOCUS and the shell's snapshot
// follow; the page reads the same blocks at rest), over a file input that is `hidden`, so in neither the tree nor the
// tab order. The journeys open the journeys' project (the golden src/editor/shell/goldens/two-stops.project.json,
// io's Save's own project.json, zipped here with jszip; 6 s long) through the browser's chooser: "Project opened" said
// once (4.1.3), a project opened over a playing says no pause and stands at 0 (DEF-67), a file that is no project
// refused by one alert in io's words with the status region silent (4.1.3), its Close putting focus back on the
// button (2.4.3), and the timeline neither echoing an older position during a playing nor pulling back a press held
// still (2.5.2); pointer-cancellation meets "Open project" too (no chooser on the down-event or on a press moved off).
// The `user-input` feature stays unknown: turned present, the report failed 1.3.5, 3.3.2, 3.3.3, 3.3.4 and 3.3.6 for
// want of a j-forms journey crediting them (brief 77, ruling 3: owed at the close). Brief 78 tried holding 1.3.5,
// 3.3.4 and 3.3.6 not applicable: the coverage tool refuses it (a row is not applicable only when its own trigger
// feature, here `user-input` itself, is declared absent), so the feature stays unknown and the six rows owed.
// CORE-06, chat E1 (2026-11-25, brief 109): the paragraph above the preview, "Version 4 is being built here", and its
// link to GitHub are gone (D209), and the preview takes the height left. The preview's box is now operable: an
// application named "Route animation preview" (D245; brief 114: it was a toolbar) with one tab stop, met by Tab
// after "Help" where the link was. READING, FOCUS and both snapshots follow; the journeys that stood on the link stand
// on the page's controls: the reduced-motion focus and the kept function focus the preview, the 320 px walk meets it
// in the link's place, Home on the focused preview speaks with focus kept (4.1.3), the single keys say nothing on it
// with the switch off (2.1.4), and the shell's keyboard task (P06) is turning single-key shortcuts off and on in Help
// by Tab, Enter, Space and Escape. The preview stays set aside from the contrast check, its count now what the probe
// finds once the box is no image: the canvas alone.
// CORE-06, chat E1c (2026-11-25, brief 112): the canvas takes the pointer; the pen's tap places a point on the up and
// joins it from the selected one, and Escape clears the selection. pointer-cancellation reads the preview while a press
// is held, after a press moved off and after a whole press (2.5.2).

// GATE-04 (D317): the run's port, 4173 unless ACCESSIBILITY_PORT names another, so two runs can pass side by side on
// one machine. Not an A11Y_ name: tools/a11y-run.mjs's childEnv drops those, and the run's workers read this file too.
const PORT = runPort(process.env.ACCESSIBILITY_PORT);
function runPort(value) {
  if (value === undefined || value === '') return 4173;
  if (!/^\d+$/.test(value) || Number(value) < 1024 || Number(value) > 65535) {
    throw new Error(`ACCESSIBILITY_PORT must be a whole number from 1024 to 65535, not ${JSON.stringify(value)}`);
  }
  return Number(value);
}
const ORIGIN = `http://127.0.0.1:${PORT}`;
// The reviewed sequences: the text blocks a reader meets, in order (1.3.2); the controls Tab reaches, in order
// (2.4.3); each route and its title (2.4.2). A change to the shell is reviewed here.
// CORE-12 stage 1 (brief 259, decided by orchestrator 103): READING and FOCUS are sequences, read in turn. Each runs top
// to bottom on its own; each next one stands wholly below the one before (the banner over the page) or wholly to its
// right (at 1280 wide the Points column, then the Preview column beside it: the left column is read first, as the DOM
// and Tab already go).
const READING = [
  ['Route Plotter'],
  ['Points', 'Routes', 'In each layer, the lines or the labels', 'With one route', 'Points', 'Select a route to see its points.'],
  ['Preview', 'Timeline', 'Add at least two points to a route to play.'],
  // CORE-12 stage 3: the scene panel, the Settings region and the Export region under it, read after the Preview column.
  // CORE-12 stage 4: the route panel's line, with no route selected, between the region's heading and its first
  // section.
  ['Settings', 'Choose a route to see its line and lead', 'Background', 'Show image',
    'Off hides the image while editing, playing and in exports.', 'Tint', 'Zoom', 'Timing', 'Scene length',
    'Hold at start', 'Hold at end', 'Export', 'Video export', 'Width (pixels)', 'Height (pixels)', 'Frames a second'],
];
const FOCUS = [
  ['button "Open project"', 'button "Help"'],
  ['option "Route 1 (0 points)"'],
  ['application "Route animation preview"', 'button "Skip to start"', 'button "Skip to end"', 'slider "Timeline": "0"'], // CORE-16: the range input's name carries its value
  // CORE-12 stage 3: the scene panel's nine controls at rest (the Fixed length field is shown only while the length is
  // fixed; the journey fixed-length-hand-over Tabs into it), a new project's values.
  ['switch "Show image" [checked]', 'slider "Tint": "0"', 'slider "Zoom": "100"', 'combobox "Scene length"', 'slider "Hold at start": "0"', 'slider "Hold at end": "20"', 'textbox "Width (pixels)": "1920"', 'textbox "Height (pixels)": "1080"', 'slider "Frames a second": "25"'],
];
// Where each item of the sequences stands: within its sequence below the one before; a sequence's first item below the
// whole sequence before or to the right of it. The problems, each naming the two items.
function inSequences(seqs, boxes, names) {
  const problems = [];
  let at = 0;
  seqs.forEach((seq, k) => {
    const mine = boxes.slice(at, at + seq.length);
    if (k > 0 && mine.length) {
      const prev = boxes.slice(at - seqs[k - 1].length, at), first = mine[0];
      const bottom = Math.max(...prev.map((b) => b.bottom)), right = Math.max(...prev.map((b) => b.right));
      if (!(first.top >= bottom - 1 || first.left >= right - 1)) problems.push(`${names[at]} stands neither below nor to the right of ${names[at - 1]}'s sequence, which is met first`);
    }
    mine.forEach((b, i) => { const a = mine[i - 1]; if (a && (b.top < a.top - 1 || (Math.abs(b.top - a.top) <= 1 && b.left < a.left))) problems.push(`${names[at + i]} sits above or before ${names[at + i - 1]}, which is met first`); });
    at += seq.length;
  });
  return problems;
}
const ROUTES = [{ path: '/', title: 'Route Plotter' }];
// The shell's one status region, and the words the editor's keys say in it (the editor's transport's own, WORDS).
const STATUS = '[role=status]';
const said = async (page) => (await page.locator(STATUS).textContent()) ?? '';
// CORE-12 stage 1: the route list, its rows, its help line, and the Points column's line while no route is chosen.
const ROUTE_LIST = '#route-list';
const ROUTE_OPTION = '#route-list [role=option]';
const ROUTE_HELP = 'In each layer, the lines or the labels for example, the first route is drawn first, under the rest. Drag a route, press Alt with an arrow key, or use Move route up and Move route down, to change the order.';
const NO_ROUTE = 'Select a route to see its points.';
// CORE-12 stage 1, after Codex's round 1 (finding 1, 2.5.7): the route list's single-pointer way to reorder, two buttons
// under its help acting on the selected route; a button that is off is described by the line under them (as Play is),
// in the words of listLogic.ts's moveOff. Every state here holds one route, so both are off there.
const MOVE_UP = '#move-route-up';
const MOVE_DOWN = '#move-route-down';
const ONE_ROUTE = 'With one route, there is no order to change.';
const SELECT_TO_MOVE = 'Select a route to move it.';
// What the status region says after a route moved (listLogic.ts's movedWords), or a drag dropped outside the list.
const MOVED_FIRST = 'Route moved to place 1 of 2, now Route 1, drawn first in each layer, under the others';
const MOVED_LAST = 'Route moved to place 2 of 2, now Route 2, drawn last in each layer, over the others';
const NOT_MOVED = 'Route not moved: dropped outside the list';
// Codex round 6 (listLogic.ts's listChanged, heldSaid and moveOff): a drag released after the list changed under it,
// Alt with an arrow key while a press is held, and the line that says why both move buttons are off meanwhile.
const LIST_CHANGED = 'Route not moved: the route list changed during the drag';
const HELD_SAID = 'Route not moved: a route is pressed or dragged. Release it first.';
const HELD_WHY = 'A route is pressed or dragged, so these buttons are off until it is released.';
// The route list's rows as read, each its name and [selected] when chosen.
const routeRows = async (page) => (await page.locator(ROUTE_LIST).ariaSnapshot()).split('\n').map((l) => /option "([^"]*)"( \[selected\])?/.exec(l)).filter(Boolean).map((m) => `${m[1]}${m[2] ? ' [selected]' : ''}`);
// The points list's rows as read, the same way.
const POINTS_LIST = '#points-list';
const POINT_OPTION = '#points-list [role=option]';
const pointRows = async (page) => (await page.locator(POINTS_LIST).ariaSnapshot()).split('\n').map((l) => /option "([^"]*)"( \[selected\])?/.exec(l)).filter(Boolean).map((m) => `${m[1]}${m[2] ? ' [selected]' : ''}`);
// The stop's rename field (finding 2): under the points list, outside the listbox.
const RENAME = '#stop-rename';
const RENAMED = 'Stop renamed';
const RENAME_HELP = 'Enter saves the label; Shift+Enter or New line starts a new line; Escape leaves it as it was.';
// Codex round 3, finding 3: a label over the model's 100,000 characters is refused, and the field shows why under it
// (listLogic.ts's labelProblem), tied to it as Carbon's invalid state ties it: aria-invalid, and aria-errormessage
// naming the words under the field (Carbon 1.x's TextInput; its helper text, by aria-describedby, gives way to them).
const TOO_LONG = 'That label is too long: a label holds at most 100,000 characters. Shorten it and press Enter again.';
// The rename field's error as the page shows it: aria-invalid, and the visible words of what it names as its error
// message or its description.
const renameError = (page) => page.locator(RENAME).evaluate((e) => ({
  invalid: e.getAttribute('aria-invalid') === 'true',
  shown: `${e.getAttribute('aria-errormessage') ?? ''} ${e.getAttribute('aria-describedby') ?? ''}`.split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).filter((n) => n && n.getBoundingClientRect().height > 0).map((n) => (n.textContent ?? '').trim()),
}));
// Codex round 2, finding 2 (1.4.10): Stop 1 given a label of 600 characters with no space (the model takes up to
// 100,000), by F2 and Enter; true when its words wrap inside its row, the row stands inside the points list, the list
// inside the window, and the page has no sideways scroll.
const LONG_LABEL = 'W'.repeat(600);
const longLabelWraps = async (page) => {
  const row = page.locator(POINT_OPTION).first();
  await row.focus();
  await page.keyboard.press('F2');
  await page.locator(RENAME).fill(LONG_LABEL);
  await page.keyboard.press('Enter');
  if (!(await page.waitForFunction(([s, l]) => !!document.querySelector(s)?.textContent?.includes(l), [POINT_OPTION, LONG_LABEL], { timeout: 3000 }).then(() => true, () => false))) return false;
  return row.evaluate((e) => {
    const range = document.createRange();
    range.selectNodeContents(e);
    const words = range.getBoundingClientRect(), box = e.getBoundingClientRect(), list = e.parentElement.getBoundingClientRect();
    return words.right <= box.right + 1 && box.right <= list.right + 1 && list.right <= window.innerWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1;
  });
};
// Codex round 2, finding 3: a finger drags a point only by its grip (stage 6, CORE-12.A95), so the row itself leaves
// touch panning on. In Chromium, a touch swipe up from Stop 1's row (CDP's synthesised scroll gesture, a touch source,
// which meets touch-action as a finger does) at 320 by 640 scrolls the page at least 50 px (the window put back after);
// Firefox and WebKit have no synthesised touch here, so there the row's computed touch-action is read, and must be
// auto.
const swipeFromPointRow = async (page) => {
  const row = page.locator(POINT_OPTION).first();
  if (page.context().browser()?.browserType().name() !== 'chromium') return (await row.evaluate((e) => getComputedStyle(e).touchAction)) === 'auto';
  const was = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 640 });
  try {
    await row.scrollIntoViewIfNeeded();
    const b = await row.boundingBox(), before = await page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page);
    // A finger's own touches, by the same CDP input as the journeys' fingers (Input.dispatchTouchEvent), which reach the
    // page's scrolling on Linux's headless shell as on macOS's; Input.synthesizeScrollGesture's touch scrolled nothing
    // in CI's Linux run (scroll 0 before and after, the page 1331 px tall in a 640 px window).
    const x = Math.round(b.x + b.width / 2), y = Math.round(b.y + b.height / 2);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
    for (let i = 1; i <= 10; i += 1) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 20 * i, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    if (await page.waitForFunction((y) => window.scrollY >= y + 50, before, { timeout: 2000 }).then(() => true, () => false)) return true;
    // Where the swipe went, first, within the 80 characters a kept function's failure shows: the page's scroll before
    // and after, its scroll height against the window's, and the row's top.
    const now = await page.evaluate(() => [Math.round(window.scrollY), document.documentElement.scrollHeight, window.innerHeight]);
    throw new Error(`y ${Math.round(before)}>${now[0]} sh ${now[1]} ih ${now[2]} row ${Math.round(b.y)}`);
  } finally {
    if (was) await page.setViewportSize(was);
  }
};
// The centre of a locator's box, where a press lands.
const centreOf = async (locator) => { const b = await locator.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
// Codex round 4, finding 5: the contrasts the round-3 moments measured through helpers.ts are measured here, in the
// journeys that reach them, so CORE-12 changes no shared helper. In the page, an element's colours as drawn: its text
// colour (its alpha times every ancestor's opacity) composited over the background it stands on, that background the
// ancestors' background colours walked up from it and composited, the nearest opaque one last (white past the root);
// with `edge` ('outline' or 'border-top'), that line's colour against its own background and against its parent's
// (each the walked-up background), the lower of the two. WCAG's ratio, (L1 + 0.05) / (L2 + 0.05). Returns
// { ratio, words }; ratio NaN when no colour could be read or the line is not drawn.
const INK = (e, edge) => {
  const parse = (v) => { const m = /rgba?\(([^)]+)\)/.exec(v ?? ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const backdrop = (n) => {
    const layers = [];
    for (; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } }
    return layers.reverse().reduce((bg, l) => over(l, bg), [255, 255, 255, 1]);
  };
  const fade = (n) => { let a = 1; for (; n; n = n.parentElement) a *= Number(getComputedStyle(n).opacity); return a; };
  const rgb = (c) => `rgb(${c.slice(0, 3).map(Math.round).join(', ')})`;
  const s = getComputedStyle(e);
  if (!edge) {
    const ink = parse(s.color), bg = backdrop(e);
    if (!ink) return { ratio: NaN, words: `no colour read (${s.color})` };
    const drawn = over([ink[0], ink[1], ink[2], ink[3] * fade(e)], bg);
    return { ratio: ratio(drawn, bg), words: `${rgb(drawn)} on ${rgb(bg)}` };
  }
  const style = s.getPropertyValue(`${edge}-style`), width = parseFloat(s.getPropertyValue(`${edge}-width`)), line = parse(s.getPropertyValue(`${edge}-color`));
  if (style === 'none' || !(width >= 1) || !line || line[3] < 1) return { ratio: NaN, words: `no ${edge} drawn (${style} ${width} px ${s.getPropertyValue(`${edge}-color`)})` };
  const own = backdrop(e), behind = backdrop(e.parentElement ?? e);
  return { ratio: Math.min(ratio(line, own), ratio(line, behind)), words: `a ${width} px ${edge} ${rgb(line)} on ${rgb(own)} and ${rgb(behind)}` };
};
// Each of `checks`, [what, locator, edge, least], measured by INK; the shortfalls as words (none when all reach their
// least), and every reading for the record.
const inkChecks = async (checks) => {
  const short = [], read = [];
  for (const [what, locator, edge, least] of checks) {
    const m = (await locator.count()) ? await locator.first().evaluate(INK, edge ?? null) : { ratio: NaN, words: 'not on the page' };
    read.push(`${what} ${Number.isFinite(m.ratio) ? m.ratio.toFixed(2) : 'unread'}:1`);
    if (!(m.ratio >= least)) short.push(`${what}: ${m.words}, ${Number.isFinite(m.ratio) ? `${m.ratio.toFixed(2)}:1` : 'no ratio'}, under ${least}:1`);
  }
  return { short, read };
};
// Codex round 5, finding 3: `checks`, as inkChecks takes them, read with colours forced, in a light and then a dark
// system scheme (Chromium's forced Canvas white, then black), the page's media put back after; the shortfalls and the
// readings as inkChecks gives them, each named by its scheme.
const forcedInk = async (page, checks) => {
  const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const short = [], read = [];
  try {
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
      const m = await inkChecks(checks);
      short.push(...m.short.map((w) => `with colours forced (${scheme}), ${w}`));
      read.push(`forced ${scheme}: ${m.read.join(', ')}`);
    }
  } finally {
    await page.emulateMedia({ forcedColors: 'none', colorScheme: dark ? 'dark' : 'light' });
  }
  return { short, read };
};
// Codex round 4, finding 3: the drop destination's cue, read from the pixels as drawn, so a cue forced colours drops
// (a box-shadow) reads as none. A band 10 px tall at the row's top (`edge` 'top') or bottom ('bottom') is taken; across
// the row (its 4 px edge and 8 px each end left out), the pixel half a pixel inside that edge against the one 8 px
// further in, the row's own background beside the glyphs' line; the columns that differ there by 3:1, of those read.
const LANDS = async ([png, edge]) => {
  const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const c = new OffscreenCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const { width: w, height: h, data } = g.getImageData(0, 0, img.width, img.height), scale = h / 10;
  const lum = (i) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(data[i]) + 0.7152 * f(data[i + 1]) + 0.0722 * f(data[i + 2]); };
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const [line, under] = edge === 'top' ? [Math.floor(0.5 * scale), Math.floor(8 * scale)] : [Math.floor(9.5 * scale), Math.floor(1.5 * scale)];
  const x0 = Math.ceil(12 * scale), x1 = Math.floor(w - 8 * scale);
  let on = 0;
  for (let x = x0; x < x1; x++) if (ratio(lum((line * w + x) * 4), lum((under * w + x) * 4)) >= 3) on++;
  return { on, of: x1 - x0 };
};
// Codex round 5, finding 4: the cue for a move up and for a move down. In the journeys' project with a second route
// (two rows), `way` 'up' drags Route 2's row by the mouse onto Route 1's upper quarter, where the route will stand
// above Route 1, and 'down' Route 1's onto Route 2's lower quarter, where it will stand below Route 2; the press is
// held on return. The destination row carries the class for that edge, and its two edges are read from the pixels:
// `shown` the edge the route will stand against, `other` the opposite one, which must stay plain.
const dropCueShown = async (page, way) => {
  const rows = page.locator(ROUTE_OPTION);
  const [fromAt, ontoAt, edge, depth] = way === 'up' ? [1, 0, 'top', 1 / 4] : [0, 1, 'bottom', 3 / 4];
  const from = await centreOf(rows.nth(fromAt)), onto = await rows.nth(ontoAt).boundingBox();
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i += 1) await page.mouse.move(from.x, from.y + ((onto.y + onto.height * depth - from.y) * i) / 6);
  // The list draws the cue on its next render, which a slower machine (CI's Linux run) has not reached the moment the
  // last move resolves: wait for it, up to 2 s, rather than read it at once.
  const lands = await page.waitForFunction(([i, c]) => document.querySelectorAll('#route-list [role=option]')[i]?.classList.contains(c), [ontoAt, `rp-list-row--lands-${edge}`], { timeout: 2000 }).then(() => true, () => false);
  // Where the drag stood, for a failure's first 80 characters: the press and pointer's y, the two rows' and the list's
  // top and bottom, the window's height and scroll.
  const at = await page.evaluate(() => { const r = (e) => (e ? `${Math.round(e.getBoundingClientRect().top)}-${Math.round(e.getBoundingClientRect().bottom)}` : '?'); const o = [...document.querySelectorAll('#route-list [role=option]')]; return `${o.map(r).join(',')} L${r(document.querySelector('#route-list'))} ih${window.innerHeight} sy${Math.round(window.scrollY)}`; });
  const where = `${Math.round(from.y)}>${Math.round(onto.y + onto.height * depth)} ${at}`;
  const box = await rows.nth(ontoAt).boundingBox();
  const band = async (at) => {
    const y = at === 'top' ? Math.ceil(box.y) : Math.floor(box.y + box.height) - 10;
    const png = (await page.screenshot({ clip: { x: box.x, y, width: box.width, height: 10 } })).toString('base64');
    return page.evaluate(LANDS, [png, at]);
  };
  return { edge, lands, where, shown: await band(edge), other: await band(edge === 'top' ? 'bottom' : 'top') };
};
// One Undo from the page, focus first taken off any control (as pointer-cancellation's): true once "Undo" is said.
const undoOnce = async (page) => {
  await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
  await page.keyboard.press(UNDO);
  return comesToWords(page, 'Undo');
};
// Each move button's state: off or on, and the visible words that describe it, if any.
const moveButtons = (page) => page.evaluate(([u, d]) => Object.fromEntries([['up', u], ['down', d]].map(([k, sel]) => {
  const e = document.querySelector(sel), id = e?.getAttribute('aria-describedby'), why = id ? document.getElementById(id) : null;
  return [k, { off: !!e?.disabled, why: why && why.getBoundingClientRect().height > 0 ? (why.textContent ?? '').trim() : '' }];
})), [MOVE_UP, MOVE_DOWN]);
const SKIPPED_TO_START = 'Skipped to start';
const SKIPPED_TO_END = 'Skipped to end';
// What the status region says after an edit (CORE-06, brief 134, ruling CV; D263's answer, "Yes, every edit", in D268's
// words, src/editor/canvas/words.ts): the pen's tap that places a point, and a point's drag released; a cancelled drag
// says nothing.
const POINT_ADDED = 'Point added';
const POINT_MOVED = 'Point moved';
// Said when a start is refused, and shown under the play bar while there is nothing to play (WORDS.nothingToPlay).
const NOTHING_TO_PLAY = 'Add at least two points to a route to play.';
// The play bar's buttons and the line that says why Play is off.
const SKIP_START = '#skip-to-start';
const PLAY = '#play-pause';
const SKIP_END = '#skip-to-end';
const REASON = '#play-reason';
// The timeline: its thumb (Carbon's role=slider) and track, what it holds and reads out, and where a press on its track
// at `f` of its width lands. Each move of it is a scrub: no undo step, nothing said.
const TIMELINE = '#timeline';
const TRACK = '#timeline'; // CORE-16: the range input is its own track (was Carbon's '.cds--slider').
const atNow = (page) => page.locator(TIMELINE).evaluate((e) => ({ now: Number((e.getAttribute('aria-valuenow') ?? e.value)), text: e.getAttribute('aria-valuetext') }));
// True once the timeline's value and words read `now` and `text`, within 3 s (brief 166's project-open keeps).
const timelineReads = (page, now, text) => page.waitForFunction(([s, n, t]) => { const e = document.querySelector(s); return Number((e?.getAttribute('aria-valuenow') ?? e?.value)) === n && e?.getAttribute('aria-valuetext') === t; }, [TIMELINE, now, text], { timeout: 3000 }).then(() => true, () => false);
// True once, after a skip, the timeline reads `now` and `text` and the status region says `words`, within 3 s; else it
// throws what it read.
const skipped = async (page, now, text, words) => {
  const ok = await page.waitForFunction(([s, n, t, st, w]) => { const e = document.querySelector(s); return Number((e?.getAttribute('aria-valuenow') ?? e?.value)) === n && e?.getAttribute('aria-valuetext') === t && document.querySelector(st)?.textContent === w; }, [TIMELINE, now, text, STATUS, words], { timeout: 3000 }).then(() => true, () => false);
  if (!ok) throw new Error(`the timeline read ${JSON.stringify(await atNow(page))} and the status ${JSON.stringify(await said(page))}, not ${now} "${text}" and "${words}"`);
  return true;
};
// Carbon throttles a drag's moves and draws the thumb after React's effects: wait (up to 2 s) until it holds `ok(now)`.
const comesTo = (page, ok) => page.waitForFunction(([s, f]) => new Function('n', `return ${f}`)(Number((document.querySelector(s)?.getAttribute('aria-valuenow') ?? document.querySelector(s)?.value))), [TIMELINE, ok], { timeout: 2000 }).then(() => true, () => false);
// CORE-16: where the thumb's centre stands at `f` of the range, in the page's own pixels. Carbon's role=slider
// keeps its form, the track's left plus f of its width. A range input draws its thumb (a square box, as wide as the
// input is tall: settingSliderLook.css) inside its own box, its centre from half a thumb in to half a thumb short of the
// end: left + half the thumb + (width - thumb) x f. Both forms, in the page; `place(page, f)` runs it there.
const PLACE = ([s, t, at]) => {
  const e = document.querySelector(s), r = document.querySelector(t)?.getBoundingClientRect();
  if (!e || !r) return null;
  if (e instanceof HTMLInputElement && e.type === 'range') return { x: r.left + r.height / 2 + (r.width - r.height) * at, y: r.top + r.height / 2, span: r.width - r.height, left: r.left + r.height / 2 };
  return { x: r.left + r.width * at, y: r.top + r.height / 2, span: r.width, left: r.left };
};
const place = (page, f) => page.evaluate(PLACE, [TIMELINE, TRACK, f]);
const onTrack = async (page, f) => { const p = await place(page, f); return { x: p.x, y: p.y }; };
// Whether the thumb is drawn at `f` of the track (wait up to 2 s): the centre of its box within two pixels of that
// point, a pixel for rounding either side; Carbon keeps the value it reports and the place it draws apart.
// CORE-16: a range input has no thumb element; the browser draws its thumb from the input's own `value` (not
// aria-valuenow) and the kit draws the track's fill from --setting-slider-fill. So for a range input the thumb is drawn
// at `f` when the place its value draws the thumb's centre, and the fill's edge, are each within the same two pixels of
// the place `f` names. For Carbon's role=slider: the centre of the thumb element's box, as before.
// CORE-16 (Codex line 16): for a range input those two computed places are kept, and beside them what is drawn
// is observed, in a screenshot of the input's box decoded through the page's own canvas (as the suite's helpers do):
// - the knob: the one run of whole pixel columns holding pixels away from the page's colour above or below the track's
//   rows (the middle 8 px); no run, or more than one, is no knob seen; its centre within the same 2 px of `f`'s place;
// - the fill: the track's rows column by column outside the knob (and a pixel either side), each nearer the fill's colour
//   (the kit's --cds-border-inverse) or the colour drawn at the track's right end; the fill's colour and that colour
//   apart, every column left of the knob the fill's and every column right of it the other. The drawn edge lies under
//   the knob, so the screenshot bounds it to the knob's half-width (7 px; 10 px under the pointer or focused) of `f`'s
//   place, and the 2 px is held by the variable's computed edge beside it.
// Tolerance and the 2 s wait unchanged; the screenshot leaves the page's animations running.
const PREDICTED = ([t, s, at]) => {
  const e = document.querySelector(t), track = document.querySelector(s)?.getBoundingClientRect();
  if (!e || !track) return false;
  const span = track.width - track.height, want = track.left + track.height / 2 + span * at;
  const lo = Number(e.min || 0), hi = Number(e.max || 100), drawn = track.left + track.height / 2 + span * ((Number(e.value) - lo) / (hi - lo));
  const fill = Number(getComputedStyle(e).getPropertyValue('--setting-slider-fill'));
  return Number.isFinite(fill) && getComputedStyle(e).getPropertyValue('--setting-slider-fill').trim() !== '' && Math.abs(drawn - want) <= 2 && Math.abs(track.left + track.height / 2 + span * fill - want) <= 2;
};
const DRAWN = async ([png, clip, r, at, t]) => {
  const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const c = new OffscreenCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const { width: w, height: h, data } = g.getImageData(0, 0, img.width, img.height);
  const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const far = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
  // The page's colour: the commonest in the box's top and bottom two rows (the thumb's square is transparent there).
  const count = new Map();
  for (const y of [0, 1, h - 2, h - 1]) for (let x = 0; x < w; x++) { const k = px(x, y).join(); count.set(k, (count.get(k) ?? 0) + 1); }
  const base = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number);
  const cy = r.y + r.height / 2 - clip.y, band = (y) => Math.abs(y + 0.5 - cy) < 4;
  const x0 = Math.ceil(r.x - clip.x), x1 = Math.floor(r.x + r.width - clip.x), runs = [];
  for (let x = x0; x < x1; x++) {
    let on = false;
    for (let y = 0; y < h && !on; y++) on = !band(y) && far(px(x, y), base) > 8;
    if (!on) continue;
    const last = runs[runs.length - 1];
    if (last && last[1] === x - 1) last[1] = x; else runs.push([x, x]);
  }
  const want = r.x + r.height / 2 + (r.width - r.height) * at;
  if (runs.length !== 1) return { ok: false, words: `${runs.length} drawn runs above or below the track, not one knob` };
  const [k0, k1] = runs[0], knob = clip.x + (k0 + k1 + 1) / 2;
  if (Math.abs(knob - want) > 2) return { ok: false, words: `knob drawn at ${(knob - r.x).toFixed(1)} px, ${(want - r.x).toFixed(1)} px wanted` };
  const token = getComputedStyle(document.querySelector(t)).getPropertyValue('--cds-border-inverse').trim();
  if (!token) return { ok: false, words: 'no fill colour (--cds-border-inverse) to look for' };
  const one = new OffscreenCanvas(1, 1).getContext('2d'); one.fillStyle = token; one.fillRect(0, 0, 1, 1);
  const fill = [...one.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  const ink = (x) => { let best = base, d = -1; for (let y = 0; y < h; y++) if (band(y)) { const p = px(x, y), q = far(p, base); if (q > d) { d = q; best = p; } } return best; };
  const rest = ink(x1 - 1);
  if (far(fill, rest) <= 8) return { ok: false, words: `the track's right end drawn in the fill's colour (${rest.join()}): no fill edge seen` };
  const wrong = [];
  for (let x = x0; x < x1; x++) {
    if (x >= k0 - 1 && x <= k1 + 1) continue;
    const p = ink(x); if ((x < k0) !== (far(p, fill) < far(p, rest))) wrong.push(x - x0);
  }
  if (wrong.length) return { ok: false, words: `fill drawn on the wrong side of the knob at ${wrong.length} columns (first ${wrong[0]} px from the left)` };
  return { ok: true, words: `knob drawn at ${(knob - r.x).toFixed(1)} px (${(want - r.x).toFixed(1)} wanted), ${k1 - k0 + 1} columns; fill ${fill.join()} to the knob, ${rest.join()} after it` };
};
const drawnAt = async (page, f) => {
  const r = await page.locator(TIMELINE).boundingBox();
  if (!r) return { ok: false, words: 'not drawn' };
  const clip = { x: Math.floor(r.x), y: Math.floor(r.y), width: Math.ceil(r.x + r.width) - Math.floor(r.x), height: Math.ceil(r.y + r.height) - Math.floor(r.y) };
  const png = await page.screenshot({ clip, animations: 'allow', scale: 'css' });
  return page.evaluate(DRAWN, [png.toString('base64'), clip, r, f, TIMELINE]);
};
// CORE-16 (Codex line 25), the drawn predicate's bounds: it assumes the box's top and bottom rows show one
// background colour (the page's), a track band of the middle 8 px rows, one run of whole columns drawn off that band
// (the knob), and it classes each track column as fill or rest by its nearness to --cds-border-inverse or to the colour
// drawn at the track's right end. It is not verified in forced colours (the look draws the knob in Highlight there,
// settingSliderLook.css); the value, the box and the screenshot are read apart while the page's animations run. The
// fill's drawn edge sits under the knob, so it is observed only to the knob's half-width plus the rim columns either
// side plus the knob's allowed 2 px; the 2 px on the fill is --setting-slider-fill's computed edge.
const thumbAt = async (page, f) => {
  const range = await page.evaluate((t) => { const e = document.querySelector(t); return e instanceof HTMLInputElement && e.type === 'range'; }, TIMELINE);
  if (!range) return page.waitForFunction(([t, s, at]) => {
    const e = document.querySelector(t), track = document.querySelector(s)?.getBoundingClientRect();
    if (!e || !track) return false;
    const thumb = e.getBoundingClientRect();
    return Math.abs(thumb.left + thumb.width / 2 - (track.left + track.width * at)) <= 2;
  }, [TIMELINE, TRACK, f], { timeout: 2000 }).then(() => true, () => false);
  const end = Date.now() + 2000;
  for (;;) {
    const predicted = await page.evaluate(PREDICTED, [TIMELINE, TRACK, f]);
    const seen = predicted ? await drawnAt(page, f) : { ok: false, words: 'the value or the fill variable is not at the place' };
    thumbAt.why = seen.words;
    // CORE-16 (Codex line 23): a success counts only when its observation ended within the 2 s: the time is
    // read after the screenshot is taken and decoded, before the success is returned; one ending later is a failure.
    // The 2 s is this loop's only: the check above of what kind of input the timeline is runs before `end` is set,
    // outside the budget.
    if (seen.ok && Date.now() <= end) return true;
    if (Date.now() >= end) return false;
    await page.waitForTimeout(50);
  }
};
export { thumbAt as probeThumbAt };
// A drag through the pointer adapter: down at `from`, then `steps` moves to `to` (the adapter moves in one step).
const dragBy = async (pointer, from, to, steps = 4) => {
  await pointer.down(from.x, from.y);
  for (let i = 1; i <= steps; i++) await pointer.move(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
};
// The fields a person meets: those drawn (Carbon keeps a hidden number input beside its slider, never shown, D181).
const shownFields = (page) => page.locator(FIELDS).filter({ visible: true });
const UNDO = process.platform === 'darwin' ? 'Meta+z' : 'Control+z';
// Redo's chord (CORE-06, brief 121): Cmd+Shift+Z on a Mac, Ctrl+Shift+Z elsewhere, as the editor's key list says.
const REDO = process.platform === 'darwin' ? 'Meta+Shift+z' : 'Control+Shift+z';
// The platform's command key alone (CORE-06, brief 122): held round a click for the toggle, Cmd on a Mac, Ctrl elsewhere.
const COMMAND = process.platform === 'darwin' ? 'Meta' : 'Control';
// Open project's chord (D207), as UNDO is built: Cmd+O on a Mac, Ctrl+O elsewhere.
const OPEN_KEY = process.platform === 'darwin' ? 'Meta+o' : 'Control+o';
// Presses Open project's chord where focus is and gives whether the page's own file chooser opened within `ms` and
// whether the key came out cancelled (a listener on the window, after the editor's on `document`, reads it). A
// scripted press does not pass through Chrome's own shortcuts, so this cannot show that Chrome hands a real Cmd or
// Ctrl+O to the page: only a real key press in Chrome shows that (D207).
// When no chooser opened, `link` names the last link of the chain that was reached (brief 177: CI once saw the key taken
// and no chooser; five causes, each forced by a probe, give those same words): the key reaching `document`, a dialog the editor counts as
// open (the same rule as `src/editor/shell/keydown.ts` isOpen), Open project's button clicked, the file input clicked
// and with what user activation, the input receiving `cancel` with no chooser event reaching the test, else no chooser event reached
// the test (whether Chrome sent one is not observed). Before the dialog link, a key that arrived as a repeat is named
// (the keydown mark keeps `repeat` and the Meta and Control state): the dispatcher takes a repeated chord and does not
// run Open (`src/editor/shell/dispatch.ts`, `press.repeat && !entry.repeats`). The links locate observations, not
// causes or owners. The marks only watch: the click is passed through unchanged. Playwright's evaluate just before the
// press grants a fresh user activation, which rules out an ordinarily missing initial activation; whether activation
// held at the input's click is what that mark reads. No assurance is given on paths a person can take that this
// scripted press does not: O held before Cmd or Ctrl is added (every later keydown is then a repeat, taken and not
// run), the browser's own shortcut handling, and composition or a widget intercepting the key.
// The chooser is caught by one `filechooser` listener per page (`catchChoosers`), added at the page's first press and
// kept for its life (the journey `open-over-changes` adds it before its own waiters), and the press waits until the
// enabling call has returned and a control has shown interception in effect (briefs 179 and 180, Codex's lines 34, 36). Before, each call started `waitForEvent` and pressed at once: Playwright's client sends the subscription that
// turns interception on without awaiting it, and turns it off again when the waiter ends (playwright-core 1.56.1,
// `client/channelOwner.js` 53-86), so every call raced its own enabling. CI once named the `cancel` link (run 46443211711):
// the input was clicked with user activation and received `cancel`, which is what a chooser Chrome does not intercept
// gives in headless Chrome, and what brief 177's four presses forced before the interception each gave; brief 177's 100
// ordinary calls gave none. So interception not yet in effect at the click is the likeliest cause, a loss of the test
// harness that a person's headed Chrome does not share; it is not proven without that run's protocol trace. (Brief
// 177's record ruled "interception late" out from one ordering on one Mac; that showed an order, not a barrier.)
// The enabling: the page's own subscription call, sent off and then on, both awaited, so the enabling is one this call
// sent itself, not one already counted as on while its reply is still due. That the call returned shows only that
// Playwright's attempt finished, not that Chrome intercepts: its server sends `Page.setInterceptFileChooserDialog` and
// swallows a rejected command (`server/page.js` 617-625, `server/chromium/crPage.js` 167-169 and 881-887; Codex's line
// 36). The call is private (`page._channel.updateSubscription`), read at playwright-core 1.56.1 and pinned to it: another
// version, or the call missing, throws here and fails the check by name, never passes it silently. The listener then
// keeps the page's count of `filechooser` listeners above nought, so no waiter's end turns interception off again, and
// each call counts only the choosers that came after its own press began.
// Interception shown in effect (brief 180): before the page's first press, the test adds a file input of its own (in a
// shadow root of a zero-size host, so its `cancel` and `change` do not reach the page's listeners), opens it with
// `showPicker()` under the user activation Playwright's evaluate grants, and waits for the `filechooser` event it
// gives: Playwright raises that event from Chrome's own `Page.fileChooserOpened`, which Chrome sends only for a chooser
// it intercepts, so the event is Chrome's observation, and a refusal (an error from `showPicker`, or no event within
// 3000 ms) fails the check by name with what was seen. The event must be for the test's own input, it is not counted
// by the catcher, and the input and host are removed; the page's element count, focused element, document focus and
// open dialogs are then compared with those before, and any difference fails by name. The negative checks ("opens
// nothing", the journey's press in a dialog) read the same count after this control, so they cannot pass merely
// because interception was off. The control shows interception at the control's moment on that page; the listener
// held from then is what keeps it on (no "off" is sent while it is held, `client/channelOwner.js` 80-86).
const PINNED_PLAYWRIGHT = '1.56.1';
const chooserCatchers = new WeakMap();
const catchChoosers = async (page) => {
  if (chooserCatchers.has(page)) return chooserCatchers.get(page);
  const root = process.env.A11Y_ROOT || process.cwd();
  const version = process.getBuiltinModule('node:module').createRequire(`${root}/package.json`)('playwright-core/package.json').version;
  const subscribe = page._channel?.updateSubscription;
  if (version !== PINNED_PLAYWRIGHT || typeof subscribe !== 'function') throw new Error(`the file chooser's interception cannot be enabled: playwright-core is ${version}, the private call page._channel.updateSubscription was read at ${PINNED_PLAYWRIGHT} and is ${typeof subscribe === 'function' ? 'present' : 'missing'}; read it again before pinning a new version`);
  const catcher = { count: 0, wake: new Set(), control: null };
  await page._channel.updateSubscription({ event: 'fileChooser', enabled: false });
  await page._channel.updateSubscription({ event: 'fileChooser', enabled: true });
  page.on('filechooser', (c) => { if (catcher.control) { catcher.control(c); return; } catcher.count += 1; for (const w of catcher.wake) w(); });
  await showInterception(page, catcher);
  chooserCatchers.set(page, catcher);
  return catcher;
};
const CONTROL_MS = 3000;
const showInterception = async (page, catcher) => {
  let timer;
  const arrived = new Promise((resolve) => { catcher.control = resolve; timer = setTimeout(() => resolve(null), CONTROL_MS); });
  const error = await page.evaluate(() => {
    const w = window;
    w.__chooserControl = { active: document.activeElement, focus: document.hasFocus(), elements: document.getElementsByTagName('*').length, dialogs: [...document.querySelectorAll('dialog[open], [aria-modal="true"]')].length, cancel: false, change: false };
    const host = document.createElement('div');
    host.id = '__chooser-control';
    host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden';
    const input = document.createElement('input');
    input.type = 'file';
    input.id = '__chooser-control-input';
    input.addEventListener('cancel', () => { w.__chooserControl.cancel = true; });
    input.addEventListener('change', () => { w.__chooserControl.change = true; });
    host.attachShadow({ mode: 'open' }).append(input);
    document.documentElement.append(host);
    try { input.showPicker(); return ''; } catch (e) { return `${e.name}: ${e.message}`; }
  });
  const chooser = await arrived;
  clearTimeout(timer);
  catcher.control = null;
  const ours = chooser ? await chooser.element().evaluate((e) => e.id === '__chooser-control-input') : false;
  const after = await page.evaluate(() => {
    const w = window;
    const was = w.__chooserControl;
    document.getElementById('__chooser-control')?.remove();
    delete w.__chooserControl;
    return { cancel: was.cancel, change: was.change, elements: document.getElementsByTagName('*').length === was.elements, active: document.activeElement === was.active, focus: document.hasFocus() === was.focus,
      dialogs: [...document.querySelectorAll('dialog[open], [aria-modal="true"]')].length === was.dialogs, gone: !document.getElementById('__chooser-control') };
  });
  const parts = [
    error && `opening the test's own file input threw ${error}`,
    !chooser && `the test's own file input, opened with user activation, gave no chooser event within ${CONTROL_MS} ms${after.cancel ? ' (it received cancel)' : ''}`,
    chooser && !ours && 'the chooser event that came was not for the test\'s own file input',
    catcher.count !== 0 && `the catcher counted ${catcher.count} chooser(s) during the control, not 0`,
    !after.gone && 'the test\'s file input was not removed',
    !after.elements && 'the page\'s element count changed across the control',
    !after.active && 'focus moved across the control',
    !after.focus && 'document focus changed across the control',
    !after.dialogs && 'the open dialogs changed across the control',
  ].filter(Boolean);
  if (parts.length) throw new Error(`the file chooser's interception was not shown in effect on this page: ${parts.join('; ')}`);
};
const nextChooser = (catcher, ms) => {
  const from = catcher.count;
  return new Promise((resolve) => {
    const done = (v) => { clearTimeout(timer); catcher.wake.delete(check); resolve(v); };
    const check = () => { if (catcher.count > from) done(true); };
    const timer = setTimeout(() => done(false), ms);
    catcher.wake.add(check);
  });
};
const pressOpenKey = async (page, ms = 3000) => {
  const catcher = await catchChoosers(page);
  await page.evaluate(() => {
    const w = window;
    w.__oTaken = null; addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'o') w.__oTaken = e.defaultPrevented; });
    w.__oLinks = { seen: false, repeat: false, meta: false, ctrl: false, dialogs: [], open: false, input: null, cancel: false };
    if (w.__oLinksWatched) return;
    w.__oLinksWatched = true;
    document.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'o') return;
      const open = (d) => { const c = d.closest('.cds--modal'); return d instanceof HTMLDialogElement ? d.open : c === null || c.classList.contains('is-visible'); };
      w.__oLinks.seen = true; w.__oLinks.repeat = e.repeat; w.__oLinks.meta = e.metaKey; w.__oLinks.ctrl = e.ctrlKey;
      w.__oLinks.dialogs = [...document.querySelectorAll('dialog, [aria-modal="true"]')].filter(open).map((d) => d.getAttribute('aria-label') || d.id || d.tagName.toLowerCase());
    }, true);
    const click = HTMLElement.prototype.click;
    HTMLElement.prototype.click = function () {
      if (this.id === 'open-project') w.__oLinks.open = true;
      if (this instanceof HTMLInputElement && this.type === 'file') w.__oLinks.input = navigator.userActivation.isActive;
      return click.call(this);
    };
    document.addEventListener('cancel', (e) => { if (e.target instanceof HTMLInputElement && e.target.type === 'file') w.__oLinks.cancel = true; }, true);
  });
  const chooser = nextChooser(catcher, ms);
  await page.keyboard.press(OPEN_KEY);
  const opened = await chooser;
  const { taken, links } = await page.evaluate(() => ({ taken: window.__oTaken === true, links: window.__oLinks }));
  const link = opened ? '' : !links.seen ? 'the key did not reach the page'
    : links.repeat ? `the key arrived as a repeat (Meta ${links.meta ? 'held' : 'not held'}, Control ${links.ctrl ? 'held' : 'not held'}): ${taken ? 'taken' : 'not taken'}, Open not run by design`
    : links.dialogs.length ? `a dialog counted as open: ${links.dialogs.join(', ')}`
    : !links.open ? 'Open project was not clicked'
    : links.input === null ? 'Open project was clicked, the file input was not'
    : !links.input ? 'the file input was clicked without user activation'
    : links.cancel ? 'the file input was clicked with user activation and received cancel; no chooser event reached the test'
    : 'the file input was clicked with user activation, no chooser event reached the test';
  return { opened, taken, link };
};
const focusOn = (page, sel) => page.evaluate((s) => !!document.activeElement?.matches(s), sel);
// True if the status region does not say `words` within `ms`: a second action a key must not also run (a message
// waiting behind another shows when the first's hold ends, about 2 s).
const neverSays = (page, words, ms = 3000) => page.waitForFunction(([s, w]) => document.querySelector(s)?.textContent === w, [STATUS, words], { timeout: ms }).then(() => false, () => true);
// Nothing at all is said for `ms`: the status region stays empty, whatever words might come (a step from a pause).
const saysNothing = (page, ms = 1000) => page.waitForFunction((s) => (document.querySelector(s)?.textContent ?? '') !== '', STATUS, { timeout: ms }).then(() => false, () => true);
// The keys of one printable character the editor's key table names: live while their switch is on, as the page opens,
// and doing nothing while it is off (D183).
const SINGLE_KEYS = ['j', 'k', 'l', ',', '.', '<', '>', '?'];
// Help: its button, its dialog, and the switch in it for single-key shortcuts, with the sentence under it.
const HELP = '#help';
const SWITCH = '#single-keys';
const helpButton = (page) => page.locator(HELP);
const helpDialog = (page) => page.getByRole('dialog', { name: 'Help' });
const singleKeys = (page) => page.locator(SWITCH);
const focusIs = (page, sel) => page.evaluate((s) => !!document.activeElement?.matches(s), sel);
// Help's content as a scrollable region (brief 123): once its three tables no longer fit the window, the kit's dialog
// (Carbon) makes the content a region named Help, in the Tab order, so the keyboard can scroll it. Shift+Tab from where
// focus lands (the content's start, inside it) meets that region first, and Close one press later.
const HELP_REGION = '[role=dialog] [role=region]';
const shiftTabToClose = async (page) => {
  await page.keyboard.press('Shift+Tab');
  const region = await focusIs(page, HELP_REGION);
  if (region) await page.keyboard.press('Shift+Tab');
  return region;
};
// Focus goes back to "Help" when Help closes (the kit's own call, kit/Dialog.tsx; Carbon's timer does not run on unmount): wait for it all the same.
const backOnHelp = (page) => page.waitForFunction((s) => !!document.activeElement?.matches(s), HELP, { timeout: 2000 }).then(() => true, () => false);
// The status region holds a message about 2 s: wait for it to empty before a check that it says nothing.
const quiet = (page) => page.waitForFunction((s) => !document.querySelector(s)?.textContent, STATUS, { timeout: 5000 }).then(() => true, () => false);
// Open (stage 6): its button; the journeys' project, the golden io's Save writes (openGolden.test.ts proves it), 6 s
// long, zipped here as a saved file is; a text file io refuses, in its words.
const OPEN = '#open-project';
const OPENED = 'Project opened';
const PAUSED = 'Animation paused';
const LENGTH_MS = 6000;
const NOT_A_PROJECT = 'This file is not a Route Plotter project, or it is damaged. Choose a project saved by Route Plotter v4 (a .zip file). Nothing was opened.';
// Its two parts, checked apart (STACK-08): what is wrong (3.3.1) and what to choose instead (3.3.3).
const NOT_A_PROJECT_CAUSE = 'This file is not a Route Plotter project, or it is damaged.';
const NOT_A_PROJECT_CHOICE = 'Choose a project saved by Route Plotter v4 (a .zip file).';
// (No import statement: the run's loader would make this file CommonJS. Node's own modules are reached by
// `process.getBuiltinModule`, jszip through a require made at the repository's root (the run's A11Y_ROOT, else the
// working folder); both only when a journey asks for the file.)
// With `png` (bytes), the golden gains one image as io names it (format.ts): the record { id, type } in project.json's
// `images`, and its bytes at `images/1.png` in the ZIP; nothing else changes.
// With `upright`, the golden's second stop moves from (0.75, 0.5) to (0.25, 1), so its line runs down the picture and
// a picture's shape changes how long it measures (a distance is in image widths: widthsBetween, units.ts).
// With `long`, the golden's clock is made a fixed twenty minutes (one replacement in its text, which throws if the
// golden's words have moved; the route unchanged).
// With `video` ({ width, height }), the golden's export size, 1920 by 1080, is made that one (one replacement in its
// text, which throws if the golden's words have moved): the video's shape, which the preview takes (D202).
// With `trail`, the golden's line drawn "grows" is drawn as a trail (one replacement, which throws if the golden's words
// have moved): the trail runs on after the lead stops, so the play length is longer than the golden's.
const LONG_MS = 1200000;
const projectFile = async (png, upright, long = false, video = null, trail = false) => {
  const root = process.env.A11Y_ROOT || process.cwd();
  const zip = new (process.getBuiltinModule('node:module').createRequire(`${root}/package.json`)('jszip'))();
  const read = process.getBuiltinModule('node:fs').readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8');
  if (upright && !read.includes('"x":0.75,"y":0.5')) throw new Error('the golden\'s second stop is no longer at (0.75, 0.5)');
  let golden = upright ? read.replace('"x":0.75,"y":0.5', '"x":0.25,"y":1') : read;
  if (long) {
    const from = '"clock":{"length":"from content","fixedLengthMs":10000,';
    if (golden.split(from).length !== 2) throw new Error('the golden\'s clock no longer reads "from content" with fixedLengthMs 10000, once');
    golden = golden.replace(from, `"clock":{"length":"fixed","fixedLengthMs":${LONG_MS},`);
  }
  if (trail) {
    const from = '"appearance":"grows"';
    if (golden.split(from).length !== 2) throw new Error('the golden\'s line no longer reads "grows", once');
    golden = golden.replace(from, '"appearance":"trail"');
  }
  if (video) {
    const from = '"export":{"width":1920,"height":1080,';
    if (golden.split(from).length !== 2) throw new Error('the golden\'s export no longer reads 1920 by 1080, once');
    golden = golden.replace(from, `"export":{"width":${video.width},"height":${video.height},`);
  }
  if (!png) zip.file('project.json', golden);
  else {
    if (!golden.endsWith('"images":[]}')) throw new Error('the golden no longer ends with its empty images list');
    zip.file('project.json', golden.replace(/"images":\[\]}$/, '"images":[{"id":"golden-5","type":"image/png"}]}'));
    zip.file('images/1.png', png, { createFolders: false }); // as io's Save: no `images/` folder entry, which io refuses
  }
  return { name: png ? 'with-image.zip' : long ? 'long.zip' : trail ? 'trail.zip' : 'two-stops.zip', mimeType: 'application/zip', buffer: await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }) };
};
// CORE-12 stage 1, after Codex's round 1 (findings 1 and 4): the golden with a second route after its own, of one stop,
// the golden's first stop copied (every id's "golden-" made "second-", so each id is new; no line). The route list then
// reads TWO_ROUTES; a route is named by its place, so a move shows in the counts: MOVED_ROWS. Opened on a fresh page
// (no "Replace your route?": nothing was drawn), "Project opened" said and the status region quiet again: true when so.
const TWO_ROUTES = ['Route 1 (2 points)', 'Route 2 (1 point)'];
const MOVED_ROWS = ['Route 1 (1 point)', 'Route 2 (2 points)'];
const openTwoRoutes = async (page) => {
  const root = process.env.A11Y_ROOT || process.cwd();
  const zip = new (process.getBuiltinModule('node:module').createRequire(`${root}/package.json`)('jszip'))();
  const golden = JSON.parse(process.getBuiltinModule('node:fs').readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8'));
  const [route] = golden.scene.routes;
  if (golden.scene.routes.length !== 1 || route.points.length !== 2) throw new Error('the golden no longer holds one route of two points');
  golden.scene.routes.push(JSON.parse(JSON.stringify({ ...route, points: [route.points[0]], lines: [] }).replaceAll('golden-', 'second-')));
  zip.file('project.json', JSON.stringify(golden));
  const file = { name: 'two-routes.zip', mimeType: 'application/zip', buffer: await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }) };
  return (await choose(page, file)) && (await saysOpened(page)) && (await quiet(page));
};
// Codex round 4, finding 2: the golden with no route, so the route list shows its empty state and "Add route" (a
// new page always starts with one route). Opened as openTwoRoutes opens its project: true once said and quiet again.
const openNoRoutes = async (page) => {
  const root = process.env.A11Y_ROOT || process.cwd();
  const zip = new (process.getBuiltinModule('node:module').createRequire(`${root}/package.json`)('jszip'))();
  const golden = JSON.parse(process.getBuiltinModule('node:fs').readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8'));
  golden.scene.routes = [];
  zip.file('project.json', JSON.stringify(golden));
  const file = { name: 'no-routes.zip', mimeType: 'application/zip', buffer: await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }) };
  return (await choose(page, file)) && (await saysOpened(page)) && (await quiet(page));
};
// CORE-12 stage 1, round 5 of the count begun again, finding 1: the golden with its two stops labelled as a file
// may hold them and a text area never shows them, Stop 1 "North\r\nGate" (CRLF) and Stop 2 "A\rB" (a lone CR).
// Opened as openNoRoutes opens its project: true once said and quiet again.
const openLabelEndings = async (page) => {
  const root = process.env.A11Y_ROOT || process.cwd();
  const zip = new (process.getBuiltinModule('node:module').createRequire(`${root}/package.json`)('jszip'))();
  const golden = JSON.parse(process.getBuiltinModule('node:fs').readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8'));
  const points = golden.scene.routes[0]?.points ?? [];
  if (points.length !== 2 || points.some((p) => p.kind !== 'stop')) throw new Error('the golden no longer holds two stops');
  points[0].label = 'North\r\nGate';
  points[1].label = 'A\rB';
  zip.file('project.json', JSON.stringify(golden));
  const file = { name: 'label-endings.zip', mimeType: 'application/zip', buffer: await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }) };
  return (await choose(page, file)) && (await saysOpened(page)) && (await quiet(page));
};
// A real PNG, 4 by 4, made by the page's own canvas (`toBlob`) in the run.
const canvasPng = async (page) => Buffer.from(await page.evaluate(() => new Promise((resolve) => {
  const c = Object.assign(document.createElement('canvas'), { width: 4, height: 4 });
  const g = c.getContext('2d'); g.fillStyle = '#003a65'; g.fillRect(0, 0, 4, 4);
  c.toBlob(async (b) => resolve([...new Uint8Array(await b.arrayBuffer())]), 'image/png');
})));
// The preview (brief 84): its box, an image named "Route animation preview", and its canvas, read back through the
// page's own context, never a screenshot. `pixels`: its size, a hash of every pixel and how many are drawn at all;
// `pixelAt`: the pixel at fractions of its size. The golden's line and markers are #d55e00.
const PREVIEW = '.preview';
const CANVAS = '.preview__canvas';
const ORANGE = [213, 94, 0];
const BLUE = [51, 102, 204]; // #3366cc, the plain picture's
// 1.4.11 (finding 85, ruled; D200): the preview is set aside from the contrast check on every state that shows it. Its
// pixels are the user's own picture and routes in their own colours, as the export draws them (1.4.11's essential
// presentation). CORE-06 (brief 109) draws the editor's own marks on the same canvas (its points, its lines and the
// selection's rings), never in an SVG or the DOM over it. They are left out of the probe only because they share the
// canvas with the user's picture, and sharing it establishes nothing of their contrast: that is still to be measured,
// by the next chat's (E2) pixel journey, not built yet. The count is reviewed: the graphics standing in the preview on every state
// that declares it, now the canvas alone (the box is an application, no longer an image). A different number found fails
// 1.4.11, so a change to what stands there changes it.
const PREVIEW_ASIDE = [{ selector: PREVIEW, count: 1, reason: "the preview shows the user's own picture and routes in their own colours, as the export will draw them (1.4.11, essential); the editor's own marks (points, lines, the selection's rings) are left out only because they are drawn on the same canvas; their contrast is not measured yet, and is still to be measured by a pixel journey (E2)" }];
// 1.4.11 (CORE-06, brief 117, ruling N; D252): pen-drawn's set-aside carries a measure, which contrastRows runs after
// every other reading of the state's contrast check (helpers.ts). pen-drawn alone draws a route; the two states above
// keep PREVIEW_ASIDE. In pen-drawn (the plain background, no picture, the default settings: two points and their line,
// the second point selected) the route is drawn whole only once the animation reaches its end, so the measure presses
// Skip to end and waits two frames. Where nothing is drawn the canvas is transparent and the box's own background
// shows: the nearest box under the canvas with an opaque background of its own. Each pixel read is composited over that
// background and its ratio taken against it. The line: its most opaque pixel of the seven in the column at the middle
// of the two taps. Each point: its marker, on the two rays from its tap square to the line; out from the tap the pixels
// are fully opaque up to the marker's outer edge (its white rim's antialiased fringe), and the pixel halfway to that
// edge is the marker's fill alone, clear of the line (half its width), of the rim and of the lead's head, which at the
// route's end is drawn over the second point and reaches a third of its size to each side; the lower of the two sides.
// The selected point's ring: the best of the pixels drawn (alpha over 60) and not the route's hue on the ray from the
// second point away from the first, from beyond the marker's outer edge on that ray out to 30 CSS px. Probed (brief
// 117, PROBE-117/probe): at 1280 by 800 the canvas is 704 px wide, the marker's edge 3 px out, the arrow covers the
// second point's centre and 1 px round it, and the ring's dash on that ray is black.
// The guide's line (CORE-06, brief 132, CP; D266, the owner's "Full colour, dashed"): read first, at Skip to start, where
// nothing of the line is drawn yet and the guide drawn while paused (D265) stands alone between the taps. 25 places 1
// canvas px apart along the line, centred between the taps, each the most opaque of the 7 pixels across the line there:
// some are the route's hue (the dashes) and some bare (alpha 0, the gaps, where the box's background shows), or no ratio
// is given (the line drawn there, or nothing); the most opaque of the route's hue is the guide's pixel, its ratio by the
// formula below. A page journey (the-guide) cannot record 1.4.11: the catalogue lists only the contrast method for it,
// and the report refuses a row whose methods a test's does not name (tools/a11y-report.mjs).
// One reader of the canvas for pen-drawn's measure, run in the page (Codex's list line 15: the box's background, the
// compositing, the luminance and the contrast written once for the five marks): at 'start' the guide's line, at 'end'
// the line, both points and the ring, each as described above; null when no box under the canvas has an opaque
// background of its own.
const penMarksRead = (c, [first, second, when]) => {
  let bg = null;
  for (let e = c.parentElement; e && !bg; e = e.parentElement) {
    const v = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (v.length === 3 || (v.length === 4 && v[3] === 1)) bg = v.slice(0, 3);
  }
  if (!bg) return null;
  const ctx = c.getContext('2d');
  const at = (fx, fy) => [...ctx.getImageData(Math.floor(fx), Math.floor(fy), 1, 1).data];
  const over = ([r, g, b, a]) => [r, g, b].map((v, i) => (v * a + bg[i] * (255 - a)) / 255);
  const lum = (rgb) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (p) => { const [x, y] = [lum(over(p)), lum(bg)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const routeHue = ([r, g, b, a]) => a > 60 && r > 120 && r > g && g >= b;
  const [px, py, qx, qy] = [second[0] * c.width, second[1] * c.height, first[0] * c.width, first[1] * c.height];
  const len = Math.hypot(px - qx, py - qy), [ux, uy] = [(px - qx) / len, (py - qy) / len];
  if (when === 'start') {
    const [mx, my] = [(px + qx) / 2, (py + qy) / 2];
    const places = Array.from({ length: 25 }, (_, k) => {
      let best = [0, 0, 0, 0];
      for (let d = -3; d <= 3; d += 1) { const p = at(mx + ux * (k - 12) - uy * d, my + uy * (k - 12) + ux * d); if (p[3] > best[3]) best = p; }
      return best;
    });
    const hued = places.filter(routeHue), bare = places.filter((p) => p[3] === 0).length;
    const pixel = hued.reduce((best, p) => (p[3] > best[3] ? p : best), [0, 0, 0, 0]);
    // The way arrow (D275; brief 151), two thirds along from the first tap, pointing to the second: 9 places along by
    // 2 to 4 px each side of the line, where the 2-wide guide never reaches; of those the route's hue at alpha 200 or
    // more, red over blue by more than 100 (routeHue alone lets the white edge's rgb(255, 254, 254) through: probed,
    // PROBE-151/probe-3.txt), is the arrow's fill inside its white edge, the most opaque its pixel and, among equally
    // opaque, the strongest hue (red over blue): at 1280 by 800 with the lists (CORE-12, sub-chat 258; canvas 777 px)
    // the first opaque one met was the fill blended into its white edge, rgb(220, 122, 45), while the fill itself,
    // rgb(213, 94, 0), stood two places on (PROBE-258/checks/probe-arrow2.log). A faint fill still fails: planted
    // #e9967a reads 2.10:1 (PROBE-258/plants/arrow-faint.log).
    const [ax, ay] = [qx + ((px - qx) * 2) / 3, qy + ((py - qy) * 2) / 3];
    const fills = [];
    for (let s = -4; s <= 4; s += 1) for (const d of [-4, -3, -2, 2, 3, 4]) { const p = at(ax + ux * s - uy * d, ay + uy * s + ux * d); if (routeHue(p) && p[3] >= 200 && p[0] - p[2] > 100) fills.push(p); }
    const fill = fills.reduce((best, p) => (p[3] > best[3] || (p[3] === best[3] && p[0] - p[2] > best[0] - best[2]) ? p : best), [0, 0, 0, 0]);
    return { bg: `rgb(${bg.join(', ')})`, pixel, hued: hued.length, bare, ratio: hued.length && bare ? ratio(pixel) : NaN, arrow: { pixel: fill, hued: fills.length, ratio: fills.length ? ratio(fill) : NaN } };
  }
  let line = [0, 0, 0, 0];
  for (let dy = -3; dy <= 3; dy += 1) { const p = at(0.5 * c.width, 0.5 * c.height + dy); if (p[3] > line[3]) line = p; }
  const out = 30 * (c.width / c.getBoundingClientRect().width);
  // The first distance out from (x, y) along (dx, dy) whose pixel is not fully opaque; past `out`, none.
  const edge = (x, y, dx, dy) => { let e = 1; while (e <= out && at(x + dx * e, y + dy * e)[3] === 255) e += 1; return e > out ? NaN : e; };
  const point = (x, y) => Math.min(...[[-uy, ux], [uy, -ux]].map(([dx, dy]) => { const h = Math.round(edge(x, y, dx, dy) / 2); return Number.isFinite(h) ? ratio(at(x + dx * h, y + dy * h)) : NaN; }));
  let ring = 0;
  const rim = edge(px, py, ux, uy);
  for (let d = rim + 1; d <= out; d += 1) { const p = at(px + ux * d, py + uy * d); if (p[3] > 60 && !routeHue(p)) ring = Math.max(ring, ratio(p)); }
  return { bg: `rgb(${bg.join(', ')})`, line: ratio(line), first: point(qx, qy), second: point(px, py), ring: Number.isFinite(rim) ? ring : NaN };
};
const PEN_DRAWN_ASIDE = [{
  selector: PREVIEW,
  count: 1,
  reason: "the user's own picture and routes in their own colours, as the export will draw them, are still set aside (1.4.11, essential); measured are only the editor's own marks at the default settings (the guide's line where only it draws, its way arrow, the line, both points, the selected point's ring) on the plain background with no picture, each against the box's own background",
  measure: async ({ page }) => {
    // CORE-12 (sub-chat 258): the state is opened again before the marks are read. The state-cue check runs first and
    // leaves its last press in place: with the points list it selects each unselected option in turn, so it ended with
    // Stop 1 selected and the ring round the first point (probed, PROBE-258/checks/probe-ring.log), and the ring read on
    // the second point's ray found nothing (0.00:1). Opened again, the second point is selected as the taps left it.
    const self = PROJECT.states.find((s) => s.name === 'pen-drawn');
    await page.goto(self.path);
    await self.setup({ page });
    await page.getByRole('button', { name: 'Skip to start' }).click();
    await twoFrames(page);
    const guide = await page.locator(CANVAS).evaluate(penMarksRead, [...TAPS, 'start']);
    if (!guide) throw new Error('no box with an opaque background stands under the canvas');
    await page.getByRole('button', { name: 'Skip to end' }).click();
    await twoFrames(page);
    const read = await page.locator(CANVAS).evaluate(penMarksRead, [...TAPS, 'end']);
    if (!read) throw new Error('no box with an opaque background stands under the canvas');
    const against = `against the box's background ${read.bg}, in pen-drawn`;
    const guideMark = `the guide's line at the start, where only it draws (its most opaque pixel of the route's hue, rgba(${guide.pixel.join(', ')}); of 25 places along it ${guide.hued} the route's hue, ${guide.bare} bare) against the box's background ${guide.bg}, in pen-drawn`;
    const arrowMark = `the way arrow on the one-way line at the start, two thirds along (its most opaque pixel of the route's hue off the line, rgba(${guide.arrow.pixel.join(', ')}); ${guide.arrow.hued} such of 54 places) against the box's background ${guide.bg}, in pen-drawn`;
    return [{ mark: guideMark, ratio: guide.ratio }, { mark: arrowMark, ratio: guide.arrow.ratio }, ...[['the line', read.line], ['the first point', read.first], ['the second point', read.second], ["the selected point's ring", read.ring]].map(([mark, ratio]) => ({ mark: `${mark} ${against}`, ratio }))];
  },
}];
const pixels = (page) => page.locator(CANVAS).evaluate((c) => {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let hash = 0, drawn = 0;
  for (let i = 0; i < d.length; i += 4) { hash = (hash * 31 + d[i] + d[i + 1] * 7 + d[i + 2] * 13 + d[i + 3] * 17) | 0; if (d[i + 3]) drawn += 1; }
  return { width: c.width, height: c.height, hash, drawn };
});
const pixelAt = (page, fx, fy) => page.locator(CANVAS).evaluate((c, [x, y]) => [...c.getContext('2d').getImageData(Math.floor(x * c.width), Math.floor(y * c.height), 1, 1).data], [fx, fy]);
// The most opaque pixel of the seven in a column round that place: a line 3 px thick falls between rows, so the one
// row at its centre may be its anti-aliased edge.
const strokeAt = (page, fx, fy) => page.locator(CANVAS).evaluate((c, [x, y]) => {
  const d = c.getContext('2d').getImageData(Math.floor(x * c.width), Math.floor(y * c.height) - 3, 1, 7).data;
  let best = [0, 0, 0, 0];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > best[3]) best = [d[i], d[i + 1], d[i + 2], d[i + 3]];
  return best;
}, [fx, fy]);
// CORE-06 (brief 128, BN): the most opaque pixel of each column (7 rows, as strokeAt) along 25 columns centred on a
// place: the editor's guide while paused (D265) is dashed 6 on and 4 off in canvas pixels (unitAt(1) whatever the
// pixel ratio), so in any 25 columns it leaves some bare, and only the frame's own line fills every one.
const rowAt = (page, fx, fy) => page.locator(CANVAS).evaluate((c, [x, y]) => {
  const d = c.getContext('2d').getImageData(Math.floor(x * c.width) - 12, Math.floor(y * c.height) - 3, 25, 7).data;
  return Array.from({ length: 25 }, (_, col) => {
    let best = [0, 0, 0, 0];
    for (let row = 0; row < 7; row += 1) { const i = (row * 25 + col) * 4; if (d[i + 3] > best[3]) best = [d[i], d[i + 1], d[i + 2], d[i + 3]]; }
    return best;
  });
}, [fx, fy]);
// CORE-06 (brief 151; D275): the way arrow on a one-way line, read where the guide never reaches. Of the 25 columns
// centred on a place on a level line, the pixels in rows 2 to 4 canvas px above and below the line's row, nearly opaque
// (alpha over 200): `hue` those of the route's colour (near()), `white` those white (each channel over 200). The guide
// is 2 wide (unitAt(1) whatever the pixel ratio) and lights none of them; the arrow (v3's 7 ahead and 4.2 behind and to
// each side, canvas px, edged white 1.5 wide as the marks) lights both. Probed at 1280 by 800 (PROBE-151/probe-guide-2.txt):
// paused, hue 3 and white about 20 at the arrow; none at 0.4 or 0.55 of the way; playing, none.
const arrowAt = (page, fx, fy) => page.locator(CANVAS).evaluate((c, [x, y, rgb]) => {
  const d = c.getContext('2d').getImageData(Math.floor(x * c.width) - 12, Math.floor(y * c.height) - 4, 25, 9).data;
  let hue = 0, white = 0;
  for (const row of [0, 1, 2, 6, 7, 8]) for (let col = 0; col < 25; col += 1) {
    const i = (row * 25 + col) * 4;
    if (d[i + 3] <= 200) continue;
    if (rgb.every((v, k) => Math.abs(d[i + k] - v) <= 24)) hue += 1;
    else if (d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) white += 1;
  }
  return { hue, white };
}, [fx, fy, ORANGE]);
const near = (p, rgb) => p[3] > 200 && rgb.every((v, i) => Math.abs(p[i] - v) <= 24);
// CORE-06 (brief 114, Codex line 24): the pen's marks in the pen-drawn state, each read where only it draws. At 0:00 the
// animation has drawn the first point alone (its line and the second point appear as the animation reaches them), so it
// skips to the end first. Orange is told by hue (red over green over blue; the selection's ring is white and black) and
// a least opacity, since at 320 CSS px wide the canvas is 256 px and its line's pixels are faint (alpha under 90). The
// line: the most opaque pixel of the column at the middle of the two taps, at alpha over 40. Each point: its marker on
// the far side from the other point, where the line does not reach (its round cap stands out half its width, under a
// pixel), 1 to a marker's radius away along that ray, at alpha over 60. Each is false when its mark is cleared, at 1280
// and at 320 CSS px wide (probed, brief 114).
const TAPS = [[0.45, 0.4], [0.55, 0.6]];
// CORE-06 (brief 116): where the drag journeys take the second point, inside the picture and well clear of the line.
const DRAG_TO = [0.6, 0.42];
const markBeyond = (page, [fx, fy], [ox, oy]) => page.locator(CANVAS).evaluate((c, [x, y, ax, ay]) => {
  const ctx = c.getContext('2d');
  const [px, py, qx, qy] = [x * c.width, y * c.height, ax * c.width, ay * c.height];
  const len = Math.hypot(px - qx, py - qy);
  const reach = Math.max(2, Math.ceil(c.width * 0.006));
  for (let d = 1; d <= reach; d += 1) {
    const [r, g, b, a] = ctx.getImageData(Math.floor(px + ((px - qx) / len) * d), Math.floor(py + ((py - qy) / len) * d), 1, 1).data;
    if (a > 60 && r > 120 && r > g && g >= b) return true;
  }
  return false;
}, [fx, fy, ox, oy]);
// CORE-06 (brief 122; shared by brief 124): the selection's ring round each place, read where only it draws: the pixels
// drawn (alpha over 60) and not the route's hue (orange, as markBeyond tells it) 5 to 9 units from the place. Probed
// (PROBE-122/probe-ring): a selected point's ring gives about 140 such pixels at 1280 by 800, an unselected point none.
const ringsAt = (page, places) => page.locator(CANVAS).evaluate((c, taps) => {
  const unit = c.width / c.getBoundingClientRect().width;
  const ctx = c.getContext('2d');
  return taps.map(([fx, fy]) => {
    const [cx, cy, reach] = [fx * c.width, fy * c.height, Math.ceil(9 * unit) + 1];
    const d = ctx.getImageData(Math.floor(cx) - reach, Math.floor(cy) - reach, 2 * reach + 1, 2 * reach + 1).data;
    let n = 0;
    for (let y = 0; y <= 2 * reach; y += 1) for (let x = 0; x <= 2 * reach; x += 1) {
      const dist = Math.round(Math.hypot(x - reach, y - reach) / unit);
      const i = (y * (2 * reach + 1) + x) * 4;
      const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
      if (dist >= 5 && dist <= 9 && a > 60 && !(r > 120 && r > g && g >= b)) n += 1;
    }
    return n;
  });
}, places);
const orange = ([r, g, b, a], least) => a > least && r > 120 && r > g && g >= b;
// The line is read a third of the way from the first tap, not at its middle (CORE-06, brief 151): the way arrow on a
// one-way line while paused (D275) sits two thirds along, and at 320 CSS px wide (reflow, canvas 256 by 144, the line
// about 38 px) its white edge reaches the middle's column (probed: PROBE-151/probe-reflow.txt); a third along is clear
// of it at every size and still clear of the first point's marker.
const marksDrawn = async (page) => {
  await page.getByRole('button', { name: 'Skip to end' }).click();
  await twoFrames(page);
  const [first, second] = TAPS;
  const third = [0, 1].map((i) => first[i] + (second[i] - first[i]) / 3);
  return { first: await markBeyond(page, first, second), second: await markBeyond(page, second, first), line: orange(await strokeAt(page, ...third), 40) };
};
// STACK-08 (brief 167; Codex list line 11): the opened golden's route at its end, read off the canvas under whatever
// adaptation the keep runs in. The canvas is shown (its box not empty, itself visible, nothing round it at opacity 0)
// and at its box's size; the line's #d55e00 stands at the start's place (a square fitted to the frame's height, centred:
// squareX) and the line's hue (orange, as marksDrawn reads it: alpha over 20) in all 25 columns a third of the way
// along it. Measured at 320 CSS px wide (reflow; PROBE-167): the end's faded line, thinner there, reads alpha 45 at its
// most opaque, under the-preview-draws's 64 (made at the default size); and the middle's columns meet the way arrow's
// white edge (1 of 25 bare), as marksDrawn found for pen-drawn, so the line is read a third along. A blank, cleared or
// hidden canvas fails: it throws what it read.
const routeShown = async (page) => {
  const hidden = await page.locator(CANVAS).evaluate((c) => {
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height) return 'the canvas has an empty box';
    if (getComputedStyle(c).visibility !== 'visible') return 'the canvas is not visible';
    for (let e = c; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) === 0) return `${e === c ? 'the canvas' : e.tagName.toLowerCase()} is at opacity 0`;
    return '';
  });
  if (hidden) throw new Error(hidden);
  if (!(await sizeSettled(page))) throw new Error('the canvas was not its box times the ratio');
  await twoFrames(page);
  const p = await pixels(page);
  const start = await strokeAt(page, squareX(p, 0.25), 0.5);
  const row = await rowAt(page, squareX(p, 0.25 + 0.5 / 3), 0.5);
  const bare = row.filter((q) => !orange(q, 20));
  if (bare.length || !near(start, ORANGE)) throw new Error(`${bare.length} of 25 columns a third along bare (alphas ${row.map((q) => q[3]).join(' ')}); the start's place ${start.join(', ')}`);
  return true;
};
// True once the canvas is its box times the ratio (to a pixel), within 3 s. CORE-06 (brief 111): Open's busy notice
// takes room from the box while a project opens and gives it back when it goes, so a frame drawn just after an open
// may be at the smaller size; two captures compared by their pixels are taken at the box's settled size.
const sizeSettled = (page) => page.waitForFunction((sel) => {
  const c = document.querySelector(sel), box = c.parentElement.getBoundingClientRect(), s = Math.min(devicePixelRatio, 3);
  return Math.abs(c.width - box.width * s) <= 1 && Math.abs(c.height - box.height * s) <= 1;
}, CANVAS, { timeout: 3000 }).then(() => true, () => false);
const boxOf = (page) => page.locator(PREVIEW).evaluate((e) => { const r = e.getBoundingClientRect(); return { width: r.width, height: r.height, ratio: devicePixelRatio }; });
// Two frames on, so a frame booked by what just happened has been drawn.
const twoFrames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
// The x of a point at `x` across a project with no picture: the scene measures as a square, fitted to the frame's
// height and centred in it (compose.ts), so (width - height) / 2 + x * height, over the width.
const squareX = ({ width, height }, x) => ((width - height) / 2 + x * height) / width;
// A PNG of `w` by `h` of one colour, made by the page's own canvas.
const plainPng = async (page, w, h, colour) => Buffer.from(await page.evaluate(([w, h, colour]) => new Promise((resolve) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = c.getContext('2d'); g.fillStyle = colour; g.fillRect(0, 0, w, h);
  c.toBlob(async (b) => resolve([...new Uint8Array(await b.arrayBuffer())]), 'image/png');
}), [w, h, colour]));
// Counts the frames the composer draws on the page's canvases from now on: it clears the whole frame first, once a
// frame (compose.ts), so each clearRect is one frame.
const countFrames = (page) => page.evaluate(() => {
  window.__frames = 0;
  const clear = CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect = function (...a) { window.__frames += 1; return clear.apply(this, a); };
});
// A PNG header and nothing more: the signature and a whole IHDR chunk (4 by 4, its check value right), so io reads its
// size and only the browser's decoder can find it damaged.
const headerOnlyPng = () => {
  const ihdr = Buffer.from([0x49, 0x48, 0x44, 0x52, 0, 0, 0, 4, 0, 0, 0, 4, 8, 6, 0, 0, 0]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(process.getBuiltinModule('node:zlib').crc32(ihdr));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]), ihdr, crc]);
};
// io's words for an image that does not decode (words.ts, openedInvalid, with images.ts's problem).
const NOT_SHOWN = 'This project could not be opened, because some of it is outside what Route Plotter allows (images[0]: expected a PNG image that can be shown, found a damaged image). Choose a project saved by Route Plotter v4 and not changed since. Nothing was opened.';
const TEXT_FILE = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('Not a project.\n') };
// The same text under a name of 60 characters with no spaces: the refusal's title carries it (brief 80, step 2).
const LONG_NAME = `${'a'.repeat(56)}.txt`;
const LONG_TEXT_FILE = { ...TEXT_FILE, name: LONG_NAME };
// Presses "Open project" (a real click, or `key` with focus on it) and chooses `file` in the chooser it opens; false
// when no chooser opened.
const choose = async (page, file, key) => {
  const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).then((c) => c, () => null);
  if (key) { await page.locator(OPEN).focus(); await page.keyboard.press(key); } else await page.locator(OPEN).click();
  const c = await chooser;
  if (c && file) await c.setFiles(file);
  return c !== null;
};
// Records every text the status region shows from now on, in order; the getter gives the non-empty ones.
const hear = async (page) => {
  await page.evaluate((s) => { const r = document.querySelector(s); window.__heard = []; new MutationObserver(() => window.__heard.push(r.textContent ?? '')).observe(r, { childList: true, characterData: true, subtree: true }); }, STATUS);
  return async () => (await page.evaluate(() => window.__heard)).filter(Boolean);
};
const saysOpened = (page) => page.waitForFunction(([s, w]) => document.querySelector(s)?.textContent === w, [STATUS, OPENED], { timeout: 6000 }).then(() => true, () => false);
// The timeline's position at each of `n` frames: [the frame's time, aria-valuenow].
const sample = (page, n) => page.evaluate(([sel, count]) => new Promise((resolve) => {
  const s = [], el = document.querySelector(sel);
  const tick = (t) => { s.push([t, Number((el.getAttribute('aria-valuenow') ?? el.value))]); if (s.length < count) requestAnimationFrame(tick); else resolve(s); };
  requestAnimationFrame(tick);
}), [TIMELINE, n]);
const backwards = (s) => s.slice(1).flatMap(([, v], i) => (v < s[i][1] ? [`${s[i][1]} to ${v}`] : []));
const playLabel = (page) => page.locator(PLAY).textContent();
// Whether the one button named `name` (its accessible name, exactly) is the element `handle`, still connected: the
// play bar's claim, one element whose words change, so focus stays on it.
const isNamed = (page, name, handle) => page.getByRole('button', { name, exact: true }).evaluate((e, h) => e === h && e.isConnected, handle, { timeout: 3000 }).catch(() => false);
// The journeys' project opened and the status region quiet again, then Tab from "Skip to start" onto Play: true when
// focus is on Play. `key` then presses it; `twice`, the same key again once "Playing animation" is said.
async function playKeyOnScene(page, key, twice) {
  if (!(await choose(page, await projectFile())) || !(await saysOpened(page)) || !(await quiet(page))) return false;
  await page.locator(SKIP_START).focus();
  await page.keyboard.press('Tab');
  if (!(await focusOn(page, PLAY))) return false;
  const button = await page.locator(PLAY).elementHandle();
  await page.keyboard.press(key);
  if (!(await comesToWords(page, PLAYING)) || !(await isNamed(page, 'Pause', button)) || !(await focusOn(page, PLAY))) return false;
  if (!twice) return true;
  await page.keyboard.press(key);
  return (await comesToWords(page, PAUSED)) && (await isNamed(page, 'Play', button)) && focusOn(page, PLAY);
}
// CORE-12 stage 3 (hand-over 266's finding 5): Carbon's `TextInput` always draws an empty `<span role="alert"
// aria-live="assertive">` for its character counter (TextInput.js; no prop turns it off), so a page with a number field
// holds one for each field. An alert, to these journeys, is any `role=alert` but those spans; the journey
// field-counter-alerts-stay-empty checks that the spans are Carbon's, one a field, and never hold a word.
const COUNTER_ALERT = '.cds--text-input__counter-alert';
const ALERT = `[role=alert]:not(${COUNTER_ALERT})`;
const alerts = (page) => page.locator(ALERT);
// J or L on "Open project" (brief 76's ruling 4: they do what they do on any button). The journeys' project opened by
// a press of the button (for J, a press on the timeline's track then puts the position at its middle), focus put back
// on the button and, before the key, a reader started in the page that writes down at every frame the position
// (aria-valuenow) and the status region's words, until "Animation complete" is said for J ("Playing animation" said
// and the position past where it started, for L), or 10 s. Nothing is judged at the moment a message shows (brief 97):
// "Playing animation" waits behind "Project opened" for whatever is left of its two seconds while the reverse from the
// middle takes about three, so a reading taken when the words show can come after the position has reached 0
// (FINDING-97). Checked from the frames: J starts at or under 510, never goes up, stands at some frame strictly between
// 0 and where it started, and ends at 0, with "Playing animation" and then "Animation complete" said. L starts at 1000,
// where an open leaves the position (its end: D251, brief 127), and so restarts from 0, as Play does at the end
// (DEF-62): it goes down once, to 50 or under, never goes down again, and ends past its lowest, with "Playing
// animation" said; its reader stops once the position has risen past its lowest. Then focus is still on the button and the key opened
// no file chooser. (FINDING-78's crash of J after a press, Carbon's late echo, is mended: brief 79.)
const PLAYING = 'Playing animation';
const COMPLETE = 'Animation complete';
const comesToWords = (page, w) => page.waitForFunction(([s, words]) => document.querySelector(s)?.textContent === words, [STATUS, w], { timeout: 6000 }).then(() => true, () => false);
// The state "playing" (brief 168). long.zip runs 20:00, so one thousandth of its timeline is 1.2 s and the value can
// stand still a second or more: playback is read by the timeline's words. True once, within 4 s, the seconds in them
// have gone forward from where they were when called, with the play button still reading "Pause".
const secondsIn = (w) => { const m = /^(\d+):(\d\d) of /.exec(w ?? ''); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
const playingOn = async (page) => {
  const from = secondsIn((await atNow(page)).text);
  return page.waitForFunction(([s, p, f]) => {
    const m = /^(\d+):(\d\d) of /.exec(document.querySelector(s)?.getAttribute('aria-valuetext') ?? '');
    return !!m && Number(m[1]) * 60 + Number(m[2]) > f && document.querySelector(p)?.textContent?.trim() === 'Pause';
  }, [TIMELINE, PLAY, from], { timeout: 4000 }).then(() => true, () => false);
};
// True when, a press of Pause made, "Animation paused" is said, the button reads "Play" and the timeline's value and
// words stand unchanged for 2.5 s (two of the words' seconds and two of the value's thousandths would pass if it ran).
const pausedStill = async (page) => {
  await page.locator(PLAY).click();
  if (!(await comesToWords(page, PAUSED))) throw new Error(`the status said ${JSON.stringify(await said(page))}, not "${PAUSED}"`);
  if ((await page.locator(PLAY).textContent())?.trim() !== 'Play') throw new Error('the button did not read "Play" after Pause');
  const a = await atNow(page);
  await page.waitForTimeout(2500);
  const b = await atNow(page);
  if (a.now !== b.now || a.text !== b.text) throw new Error(`the timeline moved after Pause: ${a.now} "${a.text}" to ${b.now} "${b.text}"`);
  return true;
};
// The opened route on the canvas while it plays: routeShown's readings but one. Measured at 320 CSS px wide
// (PROBE-168/discover/run4.txt), the start's mark reads 224,136,69 at alpha 223 while it plays (213,94,0 opaque at the
// end and when paused; at 1280 px it reads 213,94,0 opaque while it plays too), beyond near()'s 24 of the golden's
// orange, so routeShown cannot hold there while it plays; the start is read here by orange's hue at alpha over 200.
// The line a third along as routeShown reads it (at 320 px it plays at alpha 45, over orange()'s 20). A blank,
// cleared or hidden canvas fails: it throws what it read.
const routePlaying = async (page) => {
  const hidden = await page.locator(CANVAS).evaluate((c) => {
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height) return 'the canvas has an empty box';
    if (getComputedStyle(c).visibility !== 'visible') return 'the canvas is not visible';
    for (let e = c; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) === 0) return `${e === c ? 'the canvas' : e.tagName.toLowerCase()} is at opacity 0`;
    return '';
  });
  if (hidden) throw new Error(hidden);
  if (!(await sizeSettled(page))) throw new Error('the canvas was not its box times the ratio');
  await twoFrames(page);
  const p = await pixels(page);
  const start = await strokeAt(page, squareX(p, 0.25), 0.5);
  const row = await rowAt(page, squareX(p, 0.25 + 0.5 / 3), 0.5);
  const bare = row.filter((q) => !orange(q, 20));
  if (bare.length || !orange(start, 200)) throw new Error(`${bare.length} of 25 columns a third along bare (alphas ${row.map((q) => q[3]).join(' ')}); the start's place ${start.join(', ')}`);
  return true;
};
async function playsFromOpen(page, key, why = () => false) {
  if (!(await choose(page, await projectFile())) || !(await saysOpened(page))) return why('the project was not chosen, or "opened" was not said');
  if (key === 'j') {
    // Opening shows a notice above the columns. On a second open the preview's room was measured while it showed, and
    // measured again only after it cleared, in a task of its own after the ResizeObserver (Preview.tsx, watchRoom), so the
    // track sat 35 px higher for a few milliseconds after "opened". Brief 173's records: a middle measured in that window (y 689) was clicked after the
    // track came back (708 to 740), so the press missed it and the playhead stayed at 1000. Playwright's own click on the
    // track waits for its box to hold still across animation frames and for the track to receive the press, and finds
    // the middle then; the playhead must still come to 500.
    const track = page.locator(TRACK), box = await track.boundingBox();
    if (!box) return why('the track was not found before the setup click');
    await track.click({ position: { x: box.width * 0.5, y: box.height / 2 } });
    if (!(await comesTo(page, 'Math.abs(n - 500) <= 10'))) return why('the click to the middle of the track did not bring the playhead to 500');
  }
  let choosers = 0;
  page.on('filechooser', () => { choosers++; });
  await page.locator(OPEN).focus();
  // The reader's first frame is read now, before the key; the rest at each frame after it.
  await page.evaluate(([t, s, playing, complete, back]) => {
    const frames = [], until = performance.now() + 10000;
    window.__fromOpen = new Promise((resolve) => {
      const tick = () => {
        const n = Number((document.querySelector(t)?.getAttribute('aria-valuenow') ?? document.querySelector(t)?.value));
        const said = document.querySelector(s)?.textContent ?? '';
        frames.push([n, said]);
        const done = back ? said === complete : frames.some((f) => f[1] === playing) && n > Math.min(...frames.map((f) => f[0]));
        if (done || performance.now() > until) resolve(frames); else requestAnimationFrame(tick);
      };
      tick();
    });
  }, [TIMELINE, STATUS, PLAYING, COMPLETE, key === 'j']);
  await page.keyboard.press(key);
  const frames = await page.evaluate(() => window.__fromOpen);
  const at = frames.map(([n]) => n), start = at[0], end = at.at(-1);
  const steps = at.slice(1).map((n, i) => n - at[i]);
  const words = frames.map(([, w]) => w).filter((w, i, all) => w && w !== all[i - 1]);
  const playedAt = words.indexOf(PLAYING);
  const moved = key === 'j'
    ? start <= 510 && steps.every((d) => d <= 0) && at.some((n) => n > 0 && n < start) && end === 0 && playedAt !== -1 && words.indexOf(COMPLETE, playedAt) > playedAt
    : start === 1000 && steps.filter((d) => d < 0).length === 1 && Math.min(...at) <= 50 && end > Math.min(...at) && playedAt !== -1;
  const kept = await focusOn(page, OPEN);
  const parts = [!moved && `the playhead did not ${key === 'j' ? 'play back to the start' : 'play forward from the start'}`, !kept && 'focus left Open', choosers !== 0 && 'a file chooser opened'].filter(Boolean);
  return parts.length ? why(parts.join(', ')) : true;
}
// Open Help by its button from the keyboard, Tab to its switch, press Space, close it by Escape. The switch is drawn
// only while Help is open: what it said before and after the press, and whether focus came back to "Help".
async function flipByKeyboard(page) {
  await helpButton(page).focus();
  await page.keyboard.press('Enter');
  await helpDialog(page).waitFor();
  for (let i = 0; i < 6 && !(await focusIs(page, SWITCH)); i++) await page.keyboard.press('Tab');
  const before = await singleKeys(page).getAttribute('aria-checked');
  await page.keyboard.press('Space');
  const after = await singleKeys(page).getAttribute('aria-checked');
  await page.keyboard.press('Escape');
  return { before, after, back: await backOnHelp(page) };
}
// What Help shows, as reviewed: its close button, heading, the three groups of the key table (Editing added by brief
// 123, its two nudge rows by brief 125) and the switch. With the third table its content no longer fits a 1280 by 800 window, so the kit's dialog
// (Carbon) makes it a scrollable region named Help, which holds the tables and the switch. The chords
// read Cmd on a Mac and Ctrl elsewhere; a punctuation key is read by its name (comma, full stop, less than, greater
// than, question mark). Carbon's "Close" tooltip, shown while Close has focus, is not listed. Behind
// it, the play bar's Play stays disabled (a stated node, so listed).
// Reviewed (brief 141, FF; Codex list line 18): the point's menu open on pen-drawn's first point, read from the page
// (PROBE-141/run-snap): "Point actions" in document.body, its items in order with their states. "Set lead start" is
// off, its reason beside it, as the lead already starts at the first point (D267 (a)); a separator stands before
// Delete. The rest of the page is as pen-drawn's snapshot has it, behind the menu.
// CORE-12 stage 1: the Points column as each state shows it, above the preview in the reading order (reviewed from the
// page's own tree, 6 Dec 2026). The points list's help is left out: its words name Command or Ctrl by platform. After
// Codex's round 1 (6 Dec 2026, read from the page's tree again): the two move buttons under the route list's help, each
// off, and the line that says why, since every state holds one route.
// CORE-12 stage 6 (D324): under a listed route's points and their help, "Move point up" and "Move point down", each on
// or off as the page shows it for the chosen point (`off`: [up, down], true where the button is off), read from the
// page's own tree (PROBE-295/trees.txt, 16 Dec 2026). The line under them that says why is left out, as the points
// list's help is.
const pointsColumn = (route, { selected = false, points = null, off = null } = {}) => [
  '  - region "Points":',
  '    - heading "Points" [level=2]',
  '    - heading "Routes" [level=3]',
  '    - listbox "Routes":',
  `      - option "${route}"${selected ? ' [selected]' : ''}`,
  `    - paragraph: ${ROUTE_HELP}`,
  // Codex round 1, finding 1: the two move buttons, off with one route, and the line that says why.
  '    - button "Move route up" [disabled]',
  '    - button "Move route down" [disabled]',
  `    - paragraph: ${ONE_ROUTE}`,
  '    - heading "Points" [level=3]',
  ...(points ? ['    - listbox "Points":', ...points.map(([n, on]) => `      - option "${n}"${on ? ' [selected]' : ''}`)] : ['    - paragraph: Select a route to see its points.']),
  ...(points ? pointMoves(off) : []),
];
function pointMoves(off) {
  if (!Array.isArray(off) || off.length !== 2) {
    throw new Error('pointsColumn: a listed route\'s points need off: [up, down], as the page shows the two buttons');
  }
  const state = (on) => (on ? ' [disabled]' : '');
  return [`    - button "Move point up"${state(off[0])}`, `    - button "Move point down"${state(off[1])}`];
}
// CORE-12 stage 4: the route panel (src/editor/panels/RoutePanel.tsx), mounted in the Settings region above the scene's
// sections (App.tsx's `panels` slot): a group "Route settings" (tabIndex -1, out of the tab order) holding, with no
// route selected, one line saying what to do, and with one selected, its sections "Line" (LineSection.tsx) and "Lead"
// (LeadSection.tsx). Read from the page's own tree (PROBE-280, probe/snap.out and probe/refusal.mjs, 11 Dec 2026).
// routeTree gives the group's lines at the root (indent 0): `none` the line alone; else a route of the page's new
// route's settings (the golden's too: Vermillion, 3 px, solid, grows; the lead shown, an arrow in near black, timed by
// speed, 0.2 image widths a second, starting at 0), but `trail` (Appearance "Trail", so Trail length shows, at 20%),
// `hidden` (Show lead off, so Head and Head colour are gone), `follow` (Head colour on "Line’s colour"), `total`
// (Timed by "Total time", so Total time shows, 10000 ms, in Speed's place) and `refused` (5 entered in Speed and
// refused, its words under it). routeStated keeps of it what a snapshot after an interaction must list (snapshotRows,
// helpers.ts): the group, its regions and choices, and every node with a state.
const ROUTE_PANEL = '.route-panel';
const ROUTE_SETTINGS = 'Route settings';
const ROUTE_NONE = 'Choose a route to see its line and lead';
const LINES_COLOUR = 'Line’s colour';
const ROUTE_SWATCHES =
  ['Black', 'Orange', 'Sky blue', 'Bluish green', 'Yellow', 'Blue', 'Vermillion', 'Reddish purple'];
const SPEED_LABEL = 'Speed (image widths a second)';
const TOTAL_LABEL = 'Total time (milliseconds)';
const STARTS_LABEL = 'Starts at (milliseconds)';
const SPEED_RANGE = 'Enter a number from 0.001 to 4 image widths per second.';
const STARTS_RANGE = 'Enter a whole number from 0 to 86400000 milliseconds.';
const LEAD_HELP = 'Off hides the head. The route keeps its timing.';
const choices = (all, chosen, indent) => all.map((n) => `${indent}- option "${n}"${n === chosen ? ' [selected]' : ''}`);
const routeTree = ({
  none = false, trail = false, hidden = false, follow = false, total = false, refused = false
} = {}) => (none ? [`- group "${ROUTE_SETTINGS}":`, `  - paragraph: ${ROUTE_NONE}`] : [
  `- group "${ROUTE_SETTINGS}":`,
  '  - region "Line":',
  '    - heading "Line" [level=3]',
  // PROBE-282: the swatches' radio group, named by the fieldset's legend (the fieldset no role of its own), the words
  // under it beside it.
  '    - text: Colour',
  '    - radiogroup "Colour":',
  ...ROUTE_SWATCHES.map((n) => `      - radio "${n}"${n === 'Vermillion' ? ' [checked]' : ''}`),
  '    - paragraph: "Vermillion, #d55e00"',
  '    - text: Width 1 pixel',
  '    - slider "Width": "3"',
  '    - text: 40 pixels Dash',
  '    - combobox "Dash":',
  ...choices(['Solid', 'Dashed', 'Dotted'], 'Solid', '      '),
  '    - text: Appearance',
  '    - combobox "Appearance":',
  ...choices(['Whole', 'Grows behind the lead', 'Shrinks', 'Trail', 'Hidden'],
    trail ? 'Trail' : 'Grows behind the lead', '      '),
  ...(trail ? ['    - text: Trail length 4%', '    - slider "Trail length": "20"', '    - text: 400%'] : []),
  '  - region "Lead":',
  '    - heading "Lead" [level=3]',
  `    - switch "Show lead"${hidden ? '' : ' [checked]'}`,
  '    - text: Show lead',
  `    - paragraph: ${LEAD_HELP}`,
  ...(hidden ? [] : [
    '    - text: Head',
    '    - combobox "Head":',
    ...choices(['Dot', 'Arrow', 'Drone'], 'Arrow', '      '),
    '    - text: Head colour',
    '    - radiogroup "Head colour":',
    `      - radio "${LINES_COLOUR}"${follow ? ' [checked]' : ''}`,
    `      - radio "Near black"${follow ? '' : ' [checked]'}`,
    ...ROUTE_SWATCHES.map((n) => `      - radio "${n}"`),
    `    - paragraph: ${follow ? LINES_COLOUR : '"Near black, #111111"'}`,
  ]),
  '    - text: Timed by',
  '    - combobox "Timed by":',
  ...choices(['Speed', 'Total time'], total ? 'Total time' : 'Speed', '      '),
  ...(total
    ? [`    - text: ${TOTAL_LABEL}`, `    - textbox "${TOTAL_LABEL}": "10000"`, '    - alert']
    : [`    - text: ${SPEED_LABEL}`, `    - textbox "${SPEED_LABEL}": "${refused ? '5' : '0.2'}"`, '    - alert']),
  `    - text: ${refused ? `${SPEED_RANGE} ` : ''}${STARTS_LABEL}`,
  `    - textbox "${STARTS_LABEL}": "0"`,
  '    - alert',
]);
// Everything the state-cue check looks at but the route panel's sections: the page's main columns but the right one,
// and in that the scene's own sections (a state whose route is selected and whose set-up is slow, see pen-drawn).
// CORE-12 stage 5a: the stop panel's section (headed #stop-heading) is left out too, as the route panel's are: its
// swatches, eight more stateful controls, are measured in the stop-panel-* states, each opening a light state.
const ROUTE_ELSEWHERE = 'main > :not(.frame__column--right), .frame__column--right '
  + '.panel__section:not([aria-labelledby^="route-"]):not([aria-labelledby="stop-heading"])';
// The route panel's controls with an id, each by its kind and visible label (inputs-purpose-and-labels).
const ROUTE_FIELDS = [
  { id: 'line-width', kind: 'slider', label: 'Width' }, { id: 'line-dash', kind: 'choice', label: 'Dash' },
  { id: 'line-appearance', kind: 'choice', label: 'Appearance' },
  { id: 'line-trail-length', kind: 'slider', label: 'Trail length' },
  { id: 'lead-visible', kind: 'switch', label: 'Show lead' }, { id: 'lead-head', kind: 'choice', label: 'Head' },
  { id: 'lead-timing', kind: 'choice', label: 'Timed by' }, { id: 'lead-speed', kind: 'field', label: SPEED_LABEL },
  { id: 'lead-total-time', kind: 'field', label: TOTAL_LABEL },
  { id: 'lead-starts-at', kind: 'field', label: STARTS_LABEL },
];
// CORE-12 stage 5a: the stop panel's fields, as ROUTE_FIELDS: the first view's three and More's two a new route's stop
// shows (Marker size, Marker turns); its swatches are read as the route panel's are.
const STOP_FIELDS = [
  { id: 'stop-marker-style', kind: 'choice', label: 'Marker' },
  { id: 'stop-label-appearance', kind: 'choice', label: 'Label' },
  { id: 'stop-pause', kind: 'field', label: 'Pause (seconds)' },
  { id: 'stop-marker-size', kind: 'field', label: 'Marker size (pixels)' },
  { id: 'stop-marker-rotation', kind: 'choice', label: 'Marker turns' },
  // CORE-12 stage 5b: Label's in More.
  { id: 'stop-label-size', kind: 'field', label: 'Label size (pixels)' },
  { id: 'stop-label-width', kind: 'slider', label: 'Label width' },
  { id: 'stop-label-across', kind: 'slider', label: 'Label across' },
  { id: 'stop-label-down', kind: 'slider', label: 'Label down' },
  { id: 'stop-label-opacity', kind: 'slider', label: 'Label background opacity' },
];
const routeStated = (o = {}) => routeTree(o).filter((l) => /^\s*- (group|radiogroup|region|combobox|switch)\b/.test(l)
  || /\[(checked|selected)\]$/.test(l));
// The route panel's controls a state shows, by id, in reading order (a swatch group by its own id).
const routeIds = ({ trail = false, hidden = false, total = false } = {}) => [
  'line-colour', 'line-width', 'line-dash', 'line-appearance', ...(trail ? ['line-trail-length'] : []), 'lead-visible',
  ...(hidden ? [] : ['lead-head', 'lead-head-colour']), 'lead-timing', total ? 'lead-total-time' : 'lead-speed',
  'lead-starts-at'
];
// A route panel state's setup: the page settled; with `drawn`, the journeys' project with a second route opened
// (openTwoRoutes: the golden's Route 1, two points, the same settings as a new route's), else the page's own new route
// (no points); Route 1 chosen by a press on its row, then each [selector, key] pressed with focus on that control; last
// a press on the banner's blank corner, as refused-long-name's, so the Tab walk starts at the page's start, no
// transition left running and the status region quiet again (a refusal's words are held there for the queue's
// seconds, in a visually hidden box the reflow and spacing tests read as clipped). A route with points shows no "Add
// point" button, so only route-panel-new-route's checks meet it (its words #0f62fe on white, 5.00:1: PROBE-280's
// finding, stage 1's button, not the route panel's). PROBE-283: focusing a control low on the panel scrolls the page or
// its columns, so before the press on the corner each is scrolled back to the top, else (1,1) lands on main and the
// walk starts after the banner's controls (PROBE-282's impl-start-probe.txt).
const routeOpened = (keys, drawn = true) => async ({ page }) => {
  await settled({ page });
  if (drawn && !(await openTwoRoutes(page))) throw new Error('the project with a second route did not open');
  await page.locator(ROUTE_OPTION).first().click();
  await page.locator('#line-width').waitFor();
  for (const [sel, key] of keys) {
    await page.locator(sel).first().focus(); await page.keyboard.press(key); await twoFrames(page);
  }
  await page.evaluate(() => {
    for (const each of [document.scrollingElement, ...document.querySelectorAll('*')])
      if (each && (each.scrollTop || each.scrollLeft)) each.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
  await twoFrames(page);
  await page.mouse.click(1, 1);
  await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
  if (!(await quiet(page))) throw new Error('the status region did not come back to empty');
};
// One route panel state, `o` as routeTree's, with one interaction and its stated nodes, keeps `more` beside the panel's
// own (its headings and controls shown, Show lead's word inked, each control seen), and `cues`, the part of the panel
// whose stateful controls the state-cue check measures here (cuesRoot): the panel's seventeen, each opening the state
// afresh, would pass the pack's 60 s a test, so the states share them out, every one measured in at least one state
// (the Line section's swatches in route-panel-new-route and route-panel-trail; Show lead in route-panel-lead-hidden and
// route-panel-refusal; Head colour's swatches shared between route-panel-follow, the four after "Line’s colour",
// which is picked there, and route-panel-total-time, "Line’s colour" and the last five: nine measured in one state
// took 45 s of the 60, PROBE-280/a11y-n3.log). The rest of the page's are measured in the shell and the other states.
function routePanelState(name, what, keys, o, interaction, cues, more = [], drawn = true) {
  return {
    name,
    path: '/',
    setAside: PREVIEW_ASIDE,
    setup: routeOpened(keys, drawn),
    cuesRoot: cues,
    snapshotRoot: ROUTE_PANEL,
    snapshot: routeTree(o).join('\n'),
    dialogs: [],
    interactions: [interaction],
    keeps: {
      content: ['#route-line-heading', '#route-lead-heading', ...routeIds(o).map((id) => `#${id}`)],
      cues: ['.rp-switch:has(#lead-visible) > .rp-switch__state'],
      functions: [
        { name: `the route panel, ${what}: each control seen`, run: ({ page }) => panelSeenOk(page, routeIds(o)) },
        ...more],
    },
  };
}
// The journeys' project with a second route (openTwoRoutes's), `mod` given the parsed project first; a file to choose.
const routesFile = async (name, mod) => {
  const root = process.env.A11Y_ROOT || process.cwd();
  const zip = new (process.getBuiltinModule('node:module').createRequire(`${root}/package.json`)('jszip'))();
  const golden = JSON.parse(process.getBuiltinModule('node:fs')
    .readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8'));
  const [route] = golden.scene.routes;
  if (golden.scene.routes.length !== 1 || route.points.length !== 2)
    throw new Error('the golden no longer holds one route of two points');
  golden.scene.routes.push(JSON.parse(JSON.stringify({ ...route, points: [route.points[0]], lines: [] })
    .replaceAll('golden-', 'second-')));
  mod?.(golden);
  zip.file('project.json', JSON.stringify(golden));
  return {
    name, mimeType: 'application/zip', buffer: await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  };
};
// CORE-12 stage 6 (D324, the owner's "Move along its route"): the points list moves the one chosen point along its
// own run. FORKED is Route 1 of the journeys' project with a second route (routesFile) made eight stops labelled A to
// H: A > B > C > D, then D forks to E > F and to G > H, the lead from A. In travel order A, B and C stand on one run,
// D is the fork, E and F on one of its runs, G and H on the other; each row is named by its place and its label.
const FORKED = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const MOVE_POINT_UP = '#move-point-up';
const MOVE_POINT_DOWN = '#move-point-down';
// The points list's rows as `pointRows` reads them for an order of labels, the row `at` chosen.
const forkedRows = (order, at = -1) => order.map((l, i) => `Stop ${i + 1}, ${l}${i === at ? ' [selected]' : ''}`);
// `order` with the labels at rows `i` and `j` swapped: a move of one place.
const swapped = (order, i, j) => order.map((l, n) => (n === i ? order[j] : n === j ? order[i] : l));
// Opens FORKED on a fresh page, as stop-panel-pause-refused opens its project, and chooses Route 1 by a press on its
// row: true once the points list reads its eight rows, none chosen, and the status region is quiet.
const openForked = async (page) => {
  const file = await routesFile('forked.zip', (golden) => {
    const route = golden.scene.routes[0], [stop] = route.points, [line] = route.lines;
    const at = { A: [0.1, 0.5], B: [0.2, 0.5], C: [0.3, 0.5], D: [0.4, 0.5], E: [0.55, 0.3], F: [0.7, 0.3],
      G: [0.55, 0.7], H: [0.7, 0.7] };
    route.points = FORKED.map((l) => ({ ...stop, id: `golden-${l}`, x: at[l][0], y: at[l][1], label: l }));
    route.lines = ['AB', 'BC', 'CD', 'DE', 'EF', 'DG', 'GH'].map(([f, t]) => ({ ...line, id: `golden-${f}${t}`,
      from: `golden-${f}`, to: `golden-${t}` }));
    route.leadStart = 'golden-A';
  });
  if (!((await choose(page, file)) && (await saysOpened(page)) && (await quiet(page)))) return false;
  await page.locator(ROUTE_OPTION).first().click();
  const rows = await page.waitForFunction((s) => document.querySelectorAll(s).length === 8, POINT_OPTION,
    { timeout: 3000 }).then(() => true, () => false);
  return rows && JSON.stringify(await pointRows(page)) === JSON.stringify(forkedRows(FORKED)) && quiet(page);
};
// "Move point up" and "Move point down": each off or on, and the visible words that describe it (moveButtons's way).
const pointButtons = (page) => page.evaluate(([u, d]) => Object.fromEntries([['up', u], ['down', d]].map(([k, sel]) => {
  const e = document.querySelector(sel), id = e?.getAttribute('aria-describedby');
  const why = id ? document.getElementById(id) : null;
  const shown = why && why.getBoundingClientRect().height > 0 ? (why.textContent ?? '').trim() : '';
  return [k, { off: !!e?.disabled, why: shown }];
})), [MOVE_POINT_UP, MOVE_POINT_DOWN]);
// Whether focus comes to points list row `i` within two seconds.
const onPointRow = (page, i) => page.waitForFunction(
  ([s, n]) => document.activeElement === document.querySelectorAll(s)[n], [POINT_OPTION, i], { timeout: 2000 },
).then(() => true, () => false);
// Where focus is, as the route panel journeys name it: the page, the group "Route settings", a control by its id, or a
// swatch by its name (a radio has no id; an ARIA radio since PROBE-282, named by its aria-label or its words), with
// whether it is inside the route panel.
const routeFocus = (page) => page.evaluate((sel) => {
  const e = document.activeElement;
  if (!e || e === document.body) return 'the page';
  if (e.matches(sel)) return `the group "${e.getAttribute('aria-label')}"`;
  if (e.matches('[role=radio]')) return `radio "${e.getAttribute('aria-label') ?? e.textContent ?? ''}"`;
  return e.id ? `#${e.id}` : e.tagName.toLowerCase();
}, ROUTE_PANEL);
// Waits up to 2 s for focus to be `want` (routeFocus's words), as a hand-over may land a frame or a microtask late.
const routeFocusComes = async (page, want) => {
  const end = Date.now() + 2000; let at = await routeFocus(page);
  while (at !== want && Date.now() < end) { await twoFrames(page); at = await routeFocus(page); }
  return at;
};
// Chooses route `i` (0 for Route 1) by its row's key: focus on the row, Enter.
const routeByKey = async (page, i) => {
  await page.locator(ROUTE_OPTION).nth(i).focus(); await page.keyboard.press('Enter'); await twoFrames(page);
};
// Opens `file` by Open project's chord pressed where focus is (a typing field keeps that chord: CORE-12.A14); false
// if no chooser opened.
const openByChord = async (page, file) => {
  const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).then((c) => c, () => null);
  await page.keyboard.press(OPEN_KEY);
  const c = await chooser;
  if (c) await c.setFiles(file);
  return c !== null;
};
// CORE-12 stage 5a: the stop panel (src/editor/panels/StopPanel.tsx), mounted in the Settings region after the route
// panel, a group "Stop settings" (tabIndex -1, out of the tab order), empty while no route is selected; with Route 1
// chosen and no stop, "Every stop" (the route's own marker and label values, no Pause, "Line’s colour" first in Marker
// colour); with stops chosen, "Stop 2" or "2 stops" (each control over them, "As route" while they show the route's
// value, Reset to route while they hold their own or a mix, and Pause). Read from the page's own tree (PROBE-291, the
// scratch probe snap*.mjs, 14 Dec 2026). stopTree builds it from tokens, a run of words or a node's lines, so the words
// Carbon draws after one control and before the next (a helper line, then the next label) read as one text line, as
// the page's tree reads them.
const STOP_PANEL = '.stop-panel';
const STOP_HEADING = '#stop-heading';
const EVERY_STOP = 'Every stop';
const CHOOSE_A_STOP = 'Choose a stop to set its pause.';
const AS_ROUTE = 'As route';
const PAUSE_LABEL = 'Pause (seconds)';
const PAUSE_RANGE = 'A pause is 0 to 600 seconds (10 minutes).';
const MARKER_STYLES = ['Dot', 'Square', 'Flag', 'None'];
const LABEL_SHOWS = ['Off', 'On', 'Fade in', 'Fade in and out'];
const SWATCH_HEX = {
  Black: '#000000', Orange: '#e69f00', 'Sky blue': '#56b4e9', 'Bluish green': '#009e73', Yellow: '#f0e442',
  Blue: '#0072b2', Vermillion: '#d55e00', 'Reddish purple': '#cc79a7'
};
// The five controls of the stops view's first view, in reading order (Joe's answer 2: "Marker, colour, label, pause,
// More"); the no-stop view draws no Pause.
const STOP_IDS = ['stop-marker-style', 'stop-marker-colour', 'stop-label-appearance', 'stop-pause', 'stop-more'];
const EVERY_STOP_IDS = STOP_IDS.filter((id) => id !== 'stop-pause');
const words = (text) => ({ text });
const lines = (...l) => ({ lines: l });
// Tokens to the tree's lines at `indent`: adjacent words joined into one text line.
const flow = (tokens, indent) => {
  const out = []; let run = null;
  const flush = () => { if (run !== null) out.push(`${indent}- text: ${run}`); run = null; };
  for (const t of tokens.flat()) {
    if ('text' in t) run = run === null ? t.text : `${run} ${t.text}`;
    else { flush(); out.push(...t.lines.map((l) => `${indent}${l}`)); }
  }
  flush();
  return out;
};
// What follows a stop control: "As route" (`asRoute`, the words a control shows) while the stops show the route's value,
// Reset to route (its name the control's label after the visible words) while they hold their own value or a mix.
const afterStop = (label, whose, asRoute = [words(AS_ROUTE)]) => (whose === 'as route' ? asRoute
  : whose === 'own' || whose === 'mixed' ? [lines(`- button "Reset to route (${label})"`)] : []);
// A choice: its label, its select (Carbon's disabled "Mixed" item first and picked while the stops differ), then
// afterStop. `whose` is 'route' for the route's own value (the no-stop view), else as stopSetting's whose().
const stopChoice = (label, all, value, whose) => [words(label), lines(`- combobox "${label}":`,
  ...(whose === 'mixed' ? ['  - option "Mixed" [disabled] [selected]'] : []),
  ...all.map((n) => `  - option "${n}"${n === value && whose !== 'mixed' ? ' [selected]' : ''}`)), ...afterStop(label, whose)];
// Marker colour: the swatches ("Line’s colour" first with no stop chosen), then the value line: "Mixed" while the stops
// differ, "As route: <name> <HEX>" while they show the route's (that line alone, WALK-291 W-4), else the colour's own
// words; Reset to route under it while they hold their own or a mix.
const stopColour = (picked, whose) => [words('Marker colour'), lines('- radiogroup "Marker colour":',
  ...(whose === 'route' ? [`  - radio "${LINES_COLOUR}"${picked === LINES_COLOUR ? ' [checked]' : ''}`] : []),
  ...ROUTE_SWATCHES.map((n) => `  - radio "${n}"${n === picked && whose !== 'mixed' ? ' [checked]' : ''}`),
  `- paragraph: ${whose === 'mixed' ? 'Mixed' : whose === 'as route'
    ? JSON.stringify(`As route: ${picked} ${SWATCH_HEX[picked]?.toUpperCase()}`) : picked === LINES_COLOUR
      ? LINES_COLOUR : JSON.stringify(`${picked}, ${SWATCH_HEX[picked]}`)}`), ...afterStop('Marker colour', whose, [])];
// A number field: its label, its text box (empty while the stops differ), Carbon's counter alert, "Mixed" under it
// while they differ, then afterStop (`resets` false for Pause, which has no route value: no "As route", no Reset).
const stopField = (label, value, whose, resets = true) => [words(label),
  lines(`- textbox "${label}"${value === null ? '' : `: "${value}"`}`, '- alert'),
  ...(whose === 'mixed' ? [words('Mixed')] : []), ...(resets ? afterStop(label, whose) : [])];
// More stop settings: Carbon's accordion, a list of one item, its button, and its contents only while open.
const stopMore = (inner = null) => [lines('- list:', '  - listitem:',
  `    - button "More stop settings"${inner ? ' [expanded]' : ''}`, ...(inner ? flow(inner, '    ') : []))];
// The panel's tree: the group alone while no route is selected; else its region named by its heading.
const stopTree = (heading = null, tokens = []) => (heading === null ? ['- group "Stop settings"'] : [
  '- group "Stop settings":', `  - region "${heading}":`, `    - heading "${heading}" [level=3]`, ...flow(tokens, '    ')]);
// The views the states show. A stop of the journeys' project (the golden's: a new route's values, the stops holding
// none of their own) shows the route's values "As route": Dot, Vermillion, Fade in; its pause 1.5 s.
const everyStopTokens = (more = null) => [lines(`- paragraph: ${CHOOSE_A_STOP}`),
  stopChoice('Marker', MARKER_STYLES, 'Dot', 'route'), stopColour('Vermillion', 'route'),
  stopChoice('Label', LABEL_SHOWS, 'Fade in', 'route'), stopMore(more)];
const newStopTokens = (more = null) => [stopChoice('Marker', MARKER_STYLES, 'Dot', 'as route'),
  stopColour('Vermillion', 'as route'), stopChoice('Label', LABEL_SHOWS, 'Fade in', 'as route'),
  stopField(PAUSE_LABEL, '1.5', 'own', false), stopMore(more)];
// CORE-12 stage 5b: Label's part of More (src/features/labels/editor/LabelSection.tsx), after Marker's. A slider: its
// label and its start's words, the slider at its position, its end's words, then its line ("As route" while the stops
// show the route's value, "Mixed" while they differ) and Reset to route while they hold their own or a mix. A label
// colour as Marker colour is drawn, over its own swatches: the route's default first, named, then the eight; the text
// colour offers White after Near black (CORE-12.A88).
const LABEL_TEXT_SWATCHES = ['Near black', 'White', ...ROUTE_SWATCHES];
const LABEL_BACKGROUND_SWATCHES = ['White', ...ROUTE_SWATCHES];
const LABEL_HEX = { ...SWATCH_HEX, 'Near black': '#1a1a1a', White: '#ffffff' };
const stopSlider = (label, [start, end], value, whose) => [words(`${label} ${start}`),
  lines(`- slider "${label}": "${value}"`), words(end),
  ...(whose === 'mixed' ? [lines('- paragraph: Mixed')]
    : whose === 'as route' ? [lines(`- paragraph: ${AS_ROUTE}`)] : []),
  ...afterStop(label, whose === 'as route' ? 'route' : whose)];
const labelColour = (label, all, picked, whose) => [words(label), lines(`- radiogroup "${label}":`,
  ...all.map((n) => `  - radio "${n}"${n === picked && whose !== 'mixed' ? ' [checked]' : ''}`),
  `- paragraph: ${whose === 'mixed' ? 'Mixed' : whose === 'as route'
    ? JSON.stringify(`As route: ${picked} ${LABEL_HEX[picked]?.toUpperCase()}`)
    : JSON.stringify(`${picked}, ${LABEL_HEX[picked]}`)}`), ...afterStop(label, whose, [])];
// Label's seven over a stop of the journeys' project, the route's values (a new route's): 16 px, 15 % wide, not moved,
// near black on white, 85 % solid.
const LABEL_MORE = (whose = 'as route') => [stopField('Label size (pixels)', '16', whose),
  stopSlider('Label width', ['5%', '50%'], '15', whose), stopSlider('Label across', ['-50%', '50%'], '0', whose),
  stopSlider('Label down', ['-50%', '50%'], '0', whose),
  labelColour('Label text colour', LABEL_TEXT_SWATCHES, 'Near black', whose),
  labelColour('Label background', LABEL_BACKGROUND_SWATCHES, 'White', whose),
  stopSlider('Label background opacity', ['0%', '100%'], '85', whose)];
const LABEL_MORE_IDS = ['stop-label-size', 'stop-label-width', 'stop-label-across', 'stop-label-down',
  'stop-label-text-colour', 'stop-label-background', 'stop-label-opacity'];
const NEW_STOP_MORE = [stopField('Marker size (pixels)', '8', 'as route'),
  stopChoice('Marker turns', ['Fixed', 'With the route'], 'Fixed', 'as route'), ...LABEL_MORE()];
// Two stops that differ in each first-view control and in Marker size and Marker turns (MIXED_STOPS).
const mixedTokens = (more = null) => [stopChoice('Marker', MARKER_STYLES, null, 'mixed'), stopColour(null, 'mixed'),
  stopChoice('Label', LABEL_SHOWS, null, 'mixed'), stopField(PAUSE_LABEL, null, 'mixed', false), stopMore(more)];
const MIXED_MORE = [stopField('Marker size (pixels)', null, 'mixed'),
  stopChoice('Marker turns', ['Fixed', 'With the route'], null, 'mixed')];
const MIXED_STOPS = (golden) => {
  const [a, b] = golden.scene.routes[0].points;
  Object.assign(a, { markerStyle: 'square', markerColour: '#0072b2', labelAppearance: 'on', pauseMs: 2000,
    markerSize: 10, markerRotation: 'auto', markerTurn: 30 });
  Object.assign(b, { markerStyle: 'flag', markerColour: '#009e73', labelAppearance: 'off', pauseMs: 500,
    markerSize: 12, markerRotation: 'fixed', markerTurn: 0 });
  // CORE-12 stage 5b: Label's seven in More differ too.
  Object.assign(a, { labelSize: 20, labelWidth: 20, labelOffsetX: -10, labelOffsetY: 10, labelTextColour: '#0072b2',
    labelBackgroundColour: '#f0e442', labelBackgroundOpacity: 0.5 });
  Object.assign(b, { labelSize: 24, labelWidth: 30, labelOffsetX: 10, labelOffsetY: -10, labelTextColour: '#000000',
    labelBackgroundColour: '#ffffff', labelBackgroundOpacity: 0.25 });
};
// What a snapshot after an interaction must list of the stop panel (as routeStated): the group, its region and choices,
// More's button, and every node with a state.
// A node left with none of its children listed loses its colon, as the page's tree writes a leaf.
const stopStated = (tree) => tree.filter((l) => /^\s*- (group|radiogroup|region|combobox|list|listitem)\b/.test(l)
  || /- button "More stop settings"/.test(l) || /\[(checked|selected|expanded)\]$/.test(l))
  .map((l, i, all) => (l.endsWith(':') && !((all[i + 1] ?? '').search(/\S/) > l.search(/\S/)) ? l.slice(0, -1) : l));
// A stop panel state's setup: the page settled, the journeys' project with a second route opened (routesFile, `mod`
// given the parsed project first), Route 1 chosen by a press on its row, then the points list's rows `points` pressed
// (the first plainly, the rest with Shift, a run), then each [selector, key] pressed with focus on that control; last,
// as routeOpened, every scroll put back and a press on the banner's blank corner, the status region quiet again.
const stopOpened = ({ mod = null, points = [1], keys = [] } = {}) => async ({ page }) => {
  await settled({ page });
  if (!((await choose(page, await routesFile('stops.zip', mod))) && (await saysOpened(page)) && (await quiet(page))))
    throw new Error('the project with a second route did not open');
  await page.locator(ROUTE_OPTION).first().click();
  await page.locator('#line-width').waitFor();
  for (const [n, i] of points.entries())
    await page.locator(POINT_OPTION).nth(i).click(n ? { modifiers: ['Shift'] } : undefined);
  await page.locator(STOP_HEADING).waitFor();
  for (const [sel, key] of keys) {
    await page.locator(sel).first().focus(); await page.keyboard.press(key); await twoFrames(page);
  }
  await page.evaluate(() => {
    for (const each of [document.scrollingElement, ...document.querySelectorAll('*')])
      if (each && (each.scrollTop || each.scrollLeft)) each.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
  await twoFrames(page);
  await page.mouse.click(1, 1);
  await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
  if (!(await quiet(page))) throw new Error('the status region did not come back to empty');
};
// Where focus is, as the stop panel journeys name it: a control by its id, a swatch's group by the fieldset's id, or
// the page; inside the stop panel or not.
const stopFocus = (page) => page.evaluate(() => {
  const e = document.activeElement;
  if (!e || e === document.body) return 'the page';
  return e.id || e.closest('fieldset[id]')?.id || e.getAttribute('aria-label') || e.tagName.toLowerCase();
});
// Waits up to 2 s for focus to be `want` (stopFocus's words), as a hand-over may land a frame or a microtask late.
const stopFocusComes = async (page, want) => {
  const end = Date.now() + 2000; let at = await stopFocus(page);
  while (at !== want && Date.now() < end) { await twoFrames(page); at = await stopFocus(page); }
  return at;
};
// M5 on the page (DESIGN-289, section 2): with Stop 2 of a new route chosen, Tab from the route panel's first stop,
// "Colour"'s picked swatch, meets the route panel's ten and the stop panel's five, in reading order, and no Reset (the
// stop holds no own value): fifteen, then the scene's "Show image"; Shift+Tab from Show image comes back through the
// stop panel's five. Throws naming what it met.
const ROUTE_STOPS = ['line-colour', 'line-width', 'line-dash', 'line-appearance', 'lead-visible', 'lead-head',
  'lead-head-colour', 'lead-timing', 'lead-speed', 'lead-starts-at'];
const fifteenByKeys = async (page) => {
  await page.locator('#line-colour [role=radio][aria-checked=true]').focus();
  const met = [await stopFocus(page)];
  for (let i = 0; i < 15; i++) { await page.keyboard.press('Tab'); met.push(await stopFocus(page)); }
  const want = [...ROUTE_STOPS, ...STOP_IDS, 'background-show-image'];
  if (met.join() !== want.join()) throw new Error(`Tab from Colour met ${met.join(', ')}: not the route panel's ten, `
    + `then ${STOP_IDS.join(', ')}, then background-show-image (15 controls, no Reset)`);
  const back = [];
  for (let i = 0; i < 5; i++) { await page.keyboard.press('Shift+Tab'); back.push(await stopFocus(page)); }
  if (back.join() !== [...STOP_IDS].reverse().join())
    throw new Error(`Shift+Tab from Show image met ${back.join(', ')}: not the stop panel's five backwards`);
  return (await page.locator(`${STOP_PANEL} [id$="-reset"]`).count()) === 0;
};
// CORE-12.A59 and A60 on the page (DESIGN-289, section 3): each first-view control of a new route's stop shows the
// route's value "As route". In normal colours: its words, "As route" (Marker colour's "As route: Vermillion #D55E00"),
// are the control's own description (aria-describedby), so the meaning is never in the faint style alone (1.4.1); the
// faint value (Marker's and Label's select, Marker colour's value line) at 7:1 or more on its ground, a select at rest
// and hovered (its field #f4f4f4, hovered #e8e8e8), and the words at 7:1 on the page. With colours forced (the forced
// colours test opens the state so; read in a light and then a dark system scheme, the scheme put back after): the
// words drawn in the system's CanvasText, and the faint style gone, each faint value drawn as the route panel's own
// Dash select draws its value (the system's FieldText) and the value line in CanvasText. Throws naming each shortfall.
const AS_ROUTE_SAID = [['#stop-marker-style', AS_ROUTE], ['#stop-label-appearance', AS_ROUTE],
  ['#stop-marker-colour [role=radiogroup]', `As route: Vermillion ${SWATCH_HEX.Vermillion.toUpperCase()}`]];
const asRouteKept = async (page) => {
  const wrong = [], read = [];
  const said = await page.evaluate((pairs) => pairs.map(([sel, want]) => {
    const e = document.querySelector(sel);
    const ids = (e?.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    const help = ids.map((id) => document.getElementById(id)).find((h) => h?.textContent === want);
    if (help) help.setAttribute('data-a11y-as-route', sel);
    return help ? null : `${sel} is not described by the words "${want}" (it names ${JSON.stringify(ids)})`;
  }), AS_ROUTE_SAID);
  wrong.push(...said.filter(Boolean));
  const forced = await page.evaluate(() => matchMedia('(forced-colors: active)').matches);
  if (!forced) {
    const faint = [['Marker', page.locator('#stop-marker-style')], ['Label', page.locator('#stop-label-appearance')]];
    const m = await inkChecks([...faint.map(([w, l]) => [`${w}'s faint value at rest`, l, null, 7]),
      ['Marker colour\'s faint value line', page.locator('#stop-marker-colour-value'), null, 7],
      ...AS_ROUTE_SAID.map(([sel]) => [`the words under ${sel}`, page.locator(`[data-a11y-as-route="${sel}"]`), null, 7])]);
    wrong.push(...m.short); read.push(...m.read);
    for (const [w, l] of faint) {
      await l.scrollIntoViewIfNeeded(); await l.hover();
      const h = await inkChecks([[`${w}'s faint value hovered`, l, null, 7]]);
      const on = (await l.evaluate(INK, null)).words;
      if (!/rgb\(232, 232, 232\)$/.test(on)) h.short.push(`${w}'s field hovered is not Carbon's hover fill #e8e8e8 (${on})`);
      wrong.push(...h.short); read.push(...h.read);
    }
    await page.mouse.move(0, 0);
  } else {
    const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
    try {
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: scheme });
        const r = await page.evaluate(([pairs, ink]) => {
          const probe = (c) => { const s = document.createElement('span'); s.style.color = c; document.querySelector('.stop-panel').append(s); const v = getComputedStyle(s).color; s.remove(); return v; };
          const canvasText = probe('CanvasText'), plain = getComputedStyle(document.querySelector('#line-dash')).color;
          const INKF = new Function(`return (${ink})`)();
          const out = [];
          for (const [sel] of pairs) {
            const h = document.querySelector(`[data-a11y-as-route="${sel}"]`);
            if (!h) continue;
            const c = getComputedStyle(h).color, m = INKF(h, null);
            out.push([`the words under ${sel}`, c === canvasText && m.ratio >= 7, `${c} (CanvasText ${canvasText}), ${m.ratio.toFixed(2)}:1`]);
          }
          for (const sel of ['#stop-marker-style', '#stop-label-appearance']) {
            const c = getComputedStyle(document.querySelector(sel)).color;
            out.push([`${sel}'s value`, c === plain, `${c} (Dash's ${plain})`]);
          }
          const line = document.querySelector('#stop-marker-colour-value');
          const lc = line ? getComputedStyle(line).color : 'none';
          out.push(['Marker colour\'s value line', lc === canvasText, `${lc} (CanvasText ${canvasText})`]);
          return out;
        }, [AS_ROUTE_SAID, INK.toString()]);
        for (const [what, ok, how] of r) {
          read.push(`forced ${scheme}: ${what} ${how}`);
          if (!ok) wrong.push(`with colours forced (${scheme}), ${what}: ${how}, not CanvasText at 7:1, or the faint style kept`);
        }
      }
    } finally {
      await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' });
    }
  }
  await page.evaluate(() => document.querySelectorAll('[data-a11y-as-route]').forEach((e) => e.removeAttribute('data-a11y-as-route')));
  console.log(`stop-panel-as-route, ${forced ? 'colours forced' : 'normal colours'}: ${read.join('; ')}`);
  if (wrong.length) throw new Error(wrong.join('; '));
  return true;
};
// The no-stop view (CORE-12.A63, Joe's answer 1): headed "Every stop", the line "Choose a stop to set its pause."
// shown, no Pause, no "As route" and no Reset; Marker colour's first swatch "Line’s colour", nine in all.
const everyStopKept = async (page) => {
  const r = await page.evaluate(() => ({
    heading: document.querySelector('#stop-heading')?.textContent,
    line: document.querySelector('.stop-panel__line')?.textContent,
    pause: document.querySelectorAll('#stop-pause').length,
    resets: document.querySelectorAll('.stop-panel [id$="-reset"]').length,
    asRoute: [...document.querySelectorAll('.stop-panel *')].filter((e) => !e.children.length && /^As route/.test(e.textContent ?? '')).length,
    // A swatch's name is its aria-label; "Line’s colour"'s is its own words (no aria-label).
    swatches: [...document.querySelectorAll('#stop-marker-colour [role=radio]')]
      .map((e) => e.getAttribute('aria-label') ?? e.textContent),
  }));
  if (r.heading !== EVERY_STOP || r.line !== CHOOSE_A_STOP || r.pause || r.resets || r.asRoute
    || r.swatches[0] !== LINES_COLOUR || r.swatches.length !== 9)
    throw new Error(`the no-stop view read ${JSON.stringify(r)}`);
  return true;
};
// Stops that differ (MIXED_STOPS), each control's "Mixed": a choice's select reads its disabled "Mixed" item; Marker
// colour picks no swatch and its value line, which describes the group, says "Mixed"; a number field is empty and is
// described by "Mixed"; each of those but Pause has Reset to route (a mix counts as held), Pause none. Then More
// opened by Enter on its button, focus kept there: Marker size and Marker turns the same, and Label's seven (stage 5b),
// each slider resting with "Mixed" its value text and description. Throws naming each shortfall.
const mixedKept = async (page) => {
  const read = (ids) => page.evaluate((ids) => ids.map((id) => {
    const e = document.getElementById(id);
    if (!e) return `#${id} is not on the page`;
    const described = (n) => (n?.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
      .some((d) => document.getElementById(d)?.textContent === 'Mixed');
    const reset = !!document.getElementById(`${id}-reset`);
    const wantReset = id !== 'stop-pause';
    let ok;
    if (e.tagName === 'SELECT') ok = e.selectedOptions[0]?.textContent === 'Mixed' && e.selectedOptions[0]?.disabled;
    // CORE-12 stage 5b (CORE-12.A69): a slider rests at the first stop's value, its value text and line "Mixed".
    else if (e.type === 'range') ok = e.getAttribute('aria-valuetext') === 'Mixed' && described(e);
    else if (e.tagName === 'INPUT') ok = e.value === '' && described(e);
    else { const g = e.querySelector('[role=radiogroup]'); ok = !e.querySelector('[aria-checked=true]') && described(g); }
    return ok && reset === wantReset ? null : `#${id} does not read "Mixed"${reset === wantReset ? '' : wantReset ? ' with Reset to route' : ' without Reset'}`;
  }).filter(Boolean), ids);
  const wrong = await read(['stop-marker-style', 'stop-marker-colour', 'stop-label-appearance', 'stop-pause']);
  await page.locator('#stop-more').focus(); await page.keyboard.press('Enter');
  await page.locator('#stop-marker-size').waitFor({ timeout: 2000 }).catch(() => {});
  if (await stopFocus(page) !== 'stop-more') wrong.push(`Enter on More stop settings left focus on ${await stopFocus(page)}`);
  wrong.push(...(await read(['stop-marker-size', 'stop-marker-rotation', ...LABEL_MORE_IDS])));
  if (wrong.length) throw new Error(wrong.join('; '));
  return true;
};
// More stop settings by its keys (CORE-12.A66), in the stopped view with More opened by Enter in the setup: Space on
// its button closes it (aria-expanded false, its controls gone) and Enter opens it again, focus kept on the button
// each time; Tab from it then meets Marker size and Marker turns, each seen (panelSeen). Throws naming what it found.
const moreByKeys = async (page) => {
  const more = page.locator('#stop-more'), wrong = [];
  const at = async (what, open) => {
    await twoFrames(page);
    const now = await more.getAttribute('aria-expanded'), focus = await stopFocus(page);
    const shown = await page.locator('#stop-marker-size').count();
    if (now !== String(open) || focus !== 'stop-more' || !!shown !== open)
      wrong.push(`${what}: More read aria-expanded ${now}, focus on ${focus}, Marker size ${shown ? 'shown' : 'gone'}`);
  };
  await more.focus(); await page.keyboard.press('Space'); await at('Space on More stop settings', false);
  await page.keyboard.press('Enter'); await at('Enter on More stop settings', true);
  const met = [];
  for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); met.push(await stopFocus(page)); }
  if (met.join() !== 'stop-marker-size,stop-marker-rotation') wrong.push(`Tab from More met ${met.join(', ')}`);
  if (wrong.length) throw new Error(wrong.join('; '));
  return panelSeenOk(page, ['stop-more', 'stop-marker-size', 'stop-marker-rotation']);
};
// CORE-12 stage 5b: whether `sel` is described by words that start "As route" (a control's line, or a colour's value
// line), so the meaning is never in the faint style alone (1.4.1).
const describedAsRoute = (page, sel) => page.locator(sel).first().evaluate((e) => {
  const g = e.matches('fieldset') ? e.querySelector('[role=radiogroup]') : e;
  return (g.getAttribute('aria-describedby') ?? '').split(/\s+/)
    .some((d) => /^As route/.test(document.getElementById(d)?.textContent ?? ''));
});
// Label in the first view by its keys (CORE-12.A61, A62), on Stop 2 of a new route: Label described by "As route", no
// Reset; "o" picks Off, the stop's own, so "As route" goes and Reset to route stands under it, next in the Tab order;
// Enter on it takes the stop back to the route's Fade in, "As route" again, the button gone, focus handed to Label,
// never the page, and "Label reset to route" said in the status region. Throws naming each shortfall.
const labelResetKept = async (page) => {
  const wrong = [], label = page.locator('#stop-label-appearance');
  const reset = page.locator('#stop-label-appearance-reset');
  if (!(await describedAsRoute(page, '#stop-label-appearance')) || await reset.count())
    wrong.push('Label on a new route\'s stop is not described by "As route", or has a Reset');
  await label.focus(); await page.keyboard.press('o'); await twoFrames(page);
  if (await label.inputValue() !== 'off' || !(await reset.count())
    || await describedAsRoute(page, '#stop-label-appearance'))
    wrong.push(`"o" on Label left it ${await label.inputValue()}, its Reset `
      + `${await reset.count() ? 'drawn' : 'not drawn'}`);
  await page.keyboard.press('Tab');
  const next = await stopFocus(page);
  if (next !== 'stop-label-appearance-reset' && next !== 'Reset to route (Label)')
    wrong.push(`Tab from Label met ${next}, not its Reset to route`);
  await page.keyboard.press('Enter');
  const focus = await stopFocusComes(page, 'stop-label-appearance');
  const heard = await comesToWords(page, 'Label reset to route');
  if (await label.inputValue() !== 'fade in' || await reset.count()
    || !(await describedAsRoute(page, '#stop-label-appearance')))
    wrong.push(`Enter on Label's Reset to route left it ${await label.inputValue()}, not the route's Fade in `
      + '"As route"');
  if (focus !== 'stop-label-appearance' || !heard)
    wrong.push(`after Label's Reset focus was on ${focus}${heard ? '' : ', and "Label reset to route" was not said'}`);
  if (!(await quiet(page))) wrong.push('the status region did not come back to empty');
  if (wrong.length) throw new Error(wrong.join('; '));
  return true;
};
// Label's part of More by its keys, More opened by Enter in the setup, on Stop 2 of a new route: Space on More's button
// closes it and Enter opens it again, focus kept there; Tab from it meets Marker's two and then Label's seven in
// reading order, each described by "As route" (a colour's "As route: Near black #1A1A1A"); Label size's faint value at
// 7:1 or more at rest and hovered; 49 in Label size refused where made, "A label is 16 to 48 pixels." shown under it as
// its description, the field marked aria-invalid with the text and focus kept, and Escape gives back 16. Worked under
// each adaptation, 320 px wide among them. Throws naming each shortfall.
const LABEL_SIZE_RANGE = 'A label is 16 to 48 pixels.';
const labelMoreKept = async (page) => {
  const more = page.locator('#stop-more'), wrong = [];
  await more.focus(); await page.keyboard.press('Space'); await twoFrames(page);
  if (await page.locator('#stop-label-size').count()) wrong.push('Space on More stop settings left Label size shown');
  await page.keyboard.press('Enter'); await twoFrames(page);
  if (await stopFocus(page) !== 'stop-more' || !(await page.locator('#stop-label-size').count()))
    wrong.push(`Enter on More stop settings left focus on ${await stopFocus(page)}, Label size not shown`);
  const met = [];
  for (let i = 0; i < 2 + LABEL_MORE_IDS.length; i++) {
    await page.keyboard.press('Tab'); met.push(await stopFocus(page));
  }
  const want = ['stop-marker-size', 'stop-marker-rotation', ...LABEL_MORE_IDS];
  if (met.join() !== want.join()) wrong.push(`Tab from More met ${met.join(', ')}, not ${want.join(', ')}`);
  for (const id of LABEL_MORE_IDS)
    if (!(await describedAsRoute(page, `#${id}`))) wrong.push(`#${id} is not described by "As route"`);
  if (!(await page.evaluate(() => matchMedia('(forced-colors: active)').matches))) {
    const faint = page.locator('#stop-label-size');
    const m = await inkChecks([['Label size\'s faint value at rest', faint, null, 7]]);
    wrong.push(...m.short);
    // Hovered too, the case that fails first (CORE-12.A59, 9.43:1), as Marker's and Label's first-view values are.
    await faint.scrollIntoViewIfNeeded(); await faint.hover();
    const h = await inkChecks([['Label size\'s faint value hovered', faint, null, 7]]);
    wrong.push(...h.short);
    await page.mouse.move(0, 0);
  }
  const size = page.locator('#stop-label-size');
  await size.focus(); await page.keyboard.press(`${COMMAND}+a`); await page.keyboard.type('49');
  await page.keyboard.press('Enter'); await twoFrames(page);
  const at = await size.evaluate((e) => ({
    value: e.value, invalid: e.getAttribute('aria-invalid'), focused: document.activeElement === e,
    described: (e.getAttribute('aria-describedby') ?? '').split(/\s+/)
      .map((d) => document.getElementById(d)?.textContent ?? '').join(' | '),
    shown: [...e.closest('.cds--form-item').querySelectorAll('.cds--form-requirement')]
      .filter((r) => r.getBoundingClientRect().height > 0).map((r) => r.textContent).join(' | ')
  }));
  if (at.value !== '49' || at.invalid !== 'true' || !at.focused || at.shown !== LABEL_SIZE_RANGE
    || !at.described.includes(LABEL_SIZE_RANGE))
    wrong.push(`49 in Label size read ${JSON.stringify(at)}: not refused with "${LABEL_SIZE_RANGE}" shown `
      + 'and described');
  await page.keyboard.press('Escape'); await twoFrames(page);
  if (await size.inputValue() !== '16')
    wrong.push(`Escape after 49 left Label size ${await size.inputValue()}, not 16`);
  await quiet(page);
  if (wrong.length) throw new Error(wrong.join('; '));
  return panelSeenOk(page, ['stop-more', ...LABEL_MORE_IDS]);
};
// One stop panel state, as routePanelState: `setup` stopOpened's, its snapshot the group "Stop settings" alone
// (`tree`), one interaction with its stated nodes, `cues` the part of the panel whose stateful controls the state-cue
// check measures here (the swatches shared out between the states), and `more` beside the panel's own keeps (its
// heading and each control the state shows, by id, each seen).
function stopPanelState(name, what, setup, tree, ids, interaction, cues, more = []) {
  return {
    name,
    path: '/',
    setAside: PREVIEW_ASIDE,
    setup,
    cuesRoot: cues,
    snapshotRoot: STOP_PANEL,
    snapshot: tree.join('\n'),
    dialogs: [],
    interactions: [interaction],
    keeps: {
      content: [STOP_HEADING, ...ids.map((id) => `#${id}`)],
      functions: [
        { name: `the stop panel, ${what}: each control seen`, run: ({ page }) => panelSeenOk(page, ids) },
        ...more],
    },
  };
}
// CORE-12 stage 3: the scene panel as each state shows it, after the play bar (and Play's reason, where there is one)
// and before the status region, read from the page's own tree in each of the five states (PROBE-271, probe-adapt-2,
// 8 Dec 2026): the region "Settings" with its sections "Background" and "Timing", then the region "Export" with its
// section "Video export"; each control by role, name and value, the words drawn round it (a slider's label and its two
// ends, the switch's label, a field's label) and Carbon's empty counter span under each number field (an alert with
// nothing in it, COUNTER_ALERT). Every state holds a new project's settings, but `fixed` (playing's long.zip, on a
// fixed twenty-minute clock): "Fixed length" chosen, and the Fixed length field, 1200000 milliseconds, under it.
// CORE-12 stage 4: `route`, routeTree's options for the route panel above the scene's sections (its line alone, with no
// route selected, unless given). CORE-12 stage 5a: `stop`, stopTree's heading and tokens for the stop panel after the
// route panel: its group alone while no route is selected, else "Every stop" unless given (a state with a stop chosen).
const sceneColumn = (fixed = false, route = { none: true }, stop = route.none ? [] : [EVERY_STOP, everyStopTokens()]) => [
  '  - region "Settings":',
  '    - heading "Settings" [level=2]',
  ...routeTree(route).map((l) => `    ${l}`),
  ...stopTree(...stop).map((l) => `    ${l}`),
  '    - region "Background":',
  '      - heading "Background" [level=3]',
  '      - switch "Show image" [checked]',
  '      - text: Show image',
  `      - paragraph: ${SHOW_IMAGE_HELP}`,
  '      - text: Tint Darker',
  '      - slider "Tint": "0"',
  '      - text: Lighter Zoom 50%',
  '      - slider "Zoom": "100"',
  '      - text: 400%',
  '    - region "Timing":',
  '      - heading "Timing" [level=3]',
  '      - text: Scene length',
  '      - combobox "Scene length":',
  `        - option "From content"${fixed ? '' : ' [selected]'}`,
  `        - option "Fixed length"${fixed ? ' [selected]' : ''}`,
  ...(fixed ? ['      - text: Fixed length (milliseconds)', '      - textbox "Fixed length (milliseconds)": "1200000"', '      - alert'] : []),
  '      - text: Hold at start 0 seconds',
  '      - slider "Hold at start": "0"',
  '      - text: 10 seconds Hold at end 0 seconds',
  '      - slider "Hold at end": "20"',
  '      - text: 10 seconds',
  '  - region "Export":',
  '    - heading "Export" [level=2]',
  '    - region "Video export":',
  '      - heading "Video export" [level=3]',
  '      - text: Width (pixels)',
  '      - textbox "Width (pixels)": "1920"',
  '      - alert',
  '      - text: Height (pixels)',
  '      - textbox "Height (pixels)": "1080"',
  '      - alert',
  '      - text: Frames a second 10',
  '      - slider "Frames a second": "25"',
  '      - text: "60"',
];
// CORE-12 stage 3 (review 4, M1): the scene panel's two nodes that show a state, as a snapshot taken after an
// interaction must list them (snapshotRows, helpers.ts: 4.1.2 is not run while a stated node is left out): the switch
// "Show image", on, and the chosen option of "Scene length" ("Fixed length" in playing), each under its region and
// section, at `indent` (two spaces under '- main:', none where a template lists the page's regions at its top).
// Read from the page after each of the seven interactions (PROBE-271, probe-adapt-3): no interaction changes them.
// CORE-12 stage 4: with `route` (routeTree's options, a route selected), the route panel's stated nodes above them.
// CORE-12 stage 5a: with a route, the stop panel's stated nodes after the route panel's (stopStated): "Every stop"
// unless `stop` names the stop chosen ([heading, tokens]).
const sceneStated = (fixed, indent, route = null, stop = route ? [EVERY_STOP, everyStopTokens()] : null) => [
  '- region "Settings":',
  ...(route ? routeStated(route).map((l) => `  ${l}`) : []),
  ...(stop ? stopStated(stopTree(...stop)).map((l) => `  ${l}`) : []),
  '  - region "Background":',
  '    - switch "Show image" [checked]',
  '  - region "Timing":',
  '    - combobox "Scene length":',
  `      - option "${fixed ? 'Fixed length' : 'From content'}" [selected]`,
].map((l) => `${indent}${l}`);
const POINT_MENU_OPEN = [
  // The menu's point is chosen with it: the routes list keeps its route, the points list moves to Stop 1.
  '- main:',
  ...pointsColumn('Route 1 (2 points)', {
    selected: true, points: [['Stop 1', true], ['Stop 2', false]], off: [true, false],
  }),
  // CORE-12 stage 3: the scene panel's stated nodes, beside the menu (stage 4: the route panel's above them; stage
  // 5a: the stop panel's, for Stop 1, below them).
  ...sceneStated(false, '  ', {}, ['Stop 1', newStopTokens()]),
  '- menu "Point actions":',
  '  - menuitem "Mark as start"',
  '  - menuitem "Mark as end"',
  '  - menuitem "Set lead start" [disabled]',
  '  - menuitem "Make bend"',
  '  - menuitem "Move"',
  '  - separator',
  '  - menuitem "Delete"',
].join('\n');
// Every word of Help a reader can reach (briefs 174, 175, 176). The words expected are fixed by the dialog's text, not
// by how it is drawn: every word of every text node in the dialog, whatever its style, so a style that hides a word
// cannot take it out of the count. Only screen-reader names drawn hidden by design (.cds--visually-hidden, the names
// of punctuation keys whose keys are drawn) and Close's tooltip (shown on hover or focus only) are left out, by
// class and role. Each word is then judged lost if it has no box, or its element's computed visibility is not
// visible, or its opacity (multiplied up its ancestors) is near 0, or its text colour or fill is fully transparent,
// or its own ::before or ::after is positioned and paints (content, and text, a background, border or shadow), which
// counts as a cover wherever it lies, since no box can be read for it; otherwise it is brought into view by scrolling
// only what a reader can scroll (Help's region, any box whose overflow is auto or scroll, the window unless its
// overflow is locked) and judged where it lands: inside the viewport, inside every clipping box of its
// containing-block chain (a fixed dialog escapes the body's locked overflow), and at five points of each line box
// (centre, and inset from each end and edge) by paint, not by the pointer: for this function only, every element's
// inline pointer-events is set to auto with priority important, which no author style can beat, and its inert
// attribute lifted (an inert box is skipped by the hit test); pseudo-elements, which have no inline style, are forced by
// one injected rule, which an inline or more specific author !important rule on a pseudo-element can still beat (a
// limit). Each element's style attribute (its values and their priorities) and inert attribute are put back exactly,
// and the rule removed, before it returns, whatever happens; Chrome's hover is not moved by the call (Close hovered,
// its tooltip shown before and after; brief 178's probe). The elements at each point are read from the top down to the
// word's own element (for Close, any part of it), and every element above it must paint nothing there, or be the
// transparent switch over the word's own label, beneath which the reading carries on like anywhere else.
// Paint sources, from computed style (brief 178's enumeration, with brief 180's two additions). Read: background colour and image (gradients
// included); each border side (style, width, colour); border-image (its source); box-shadow; outline; column rules in
// a multi-column box; backdrop-filter; filter: url() (an SVG filter can flood an empty box; a CSS filter function on an
// empty box paints nothing, on a box that paints the box already counts); list items (their marker, ::marker); text
// of the element's own; text decoration (an underline, overline or line-through drawn across the element's own text
// that takes width, whitespace and no-break spaces included, from the element or an ancestor whose decoration reaches
// it in flow, with a colour that shows; any style counts); content on the element (content: url()) and on ::before, ::after and ::scroll-button; the box
// of ::first-letter, ::first-line and ::scroll-marker-group, and of ::details-content on a `details` element (its
// content area, styleable on its own; read open or closed, unless its display is none); replaced elements and controls (by tag), and any native
// appearance; scrollbars and resizers (overflow scroll, auto with overflow, a kept gutter, resize); the caret of the
// focused editable box; an open shadow root (counted as paint whole); other top-layer elements' ::backdrop (one line
// for the whole page); text-shadow and -webkit-text-stroke only with text, which already counts. On the word or an
// ancestor: visibility, opacity and filter: opacity() multiplied up, text colour and fill. Limits: paint outside a
// box's border box (box-shadow spread, outline offset, border-image-outset, drop-shadow, blur, text-shadow, a
// reflection) is not at the point, and stacking order cannot be read from computed style; mask, clip-path, other
// filters and blend modes on the word or its ancestors remove or alter its paint and are not modelled (a cover keeps
// counting as paint whatever its mask or clip); ::scroll-marker (computed style does not report it in this Chrome), a
// closed shadow root's content (judged by its host), highlights (::selection, ::highlight, ::target-text, spelling
// marks) over the word, view-transition pseudo-elements and a modal dialog's inert outside (below the top layer) are not
// read; the cursor is the system's, not the page's paint. Other limits: only the five points are read, so a cover that
// misses all five (a corner, a band off the centre lines) is not seen; a box above the word is judged by its own style,
// not at the point (a background that is transparent only there, through a gradient or image, still counts as paint);
// a word's own pseudo-element in flow (static) is not judged, and a positioned one is judged by style alone (one laid
// beneath the text or beside it still fails); the containing-block chain approximates clipping for this DOM (no
// clip-path, mask, filter or transform scale is modelled; it is not a general CSS clip engine); a colour too close to
// its background is the contrast checks' to find, not this one's. The list is what is read and what is named as a
// limit; it is not shown to be every way a box can paint, and a source named nowhere here is not seen (brief 178's
// list missed text decoration and ::details-content until brief 180). Returns the words judged and the lost.
function helpWords() {
  // Every element's own style attribute (its text, so each inline value and its priority) and its inert attribute,
  // kept before the forcing and written back in `finally`, whatever happens.
  const kept = [...document.querySelectorAll('*')].filter((e) => e.style).map((e) => [e, e.getAttribute('style'), e.getAttribute('inert')]);
  const force = document.createElement('style');
  force.textContent = '*::before, *::after { pointer-events: auto !important; } details::details-content { pointer-events: auto !important; }';
  try {
    document.head.appendChild(force);
    for (const [e] of kept) { e.style.setProperty('pointer-events', 'auto', 'important'); e.removeAttribute('inert'); }
    const dlg = document.querySelector('[role="dialog"]'), W = window.innerWidth, H = window.innerHeight, css = (e) => getComputedStyle(e);
    const locked = /(hidden|clip)/.test(css(document.documentElement).overflowY + css(document.body).overflowY);
    const pinned = [...document.querySelectorAll('*')].filter((e) => /(hidden|clip)/.test(css(e).overflowX + css(e).overflowY)).map((e) => [e, e.scrollTop, e.scrollLeft]);
    const union = (rs) => ({ top: Math.min(...rs.map((r) => r.top)), bottom: Math.max(...rs.map((r) => r.bottom)), left: Math.min(...rs.map((r) => r.left)), right: Math.max(...rs.map((r) => r.right)) });
    const inner = (p) => { const q = p.getBoundingClientRect(); return { top: q.top + p.clientTop, left: q.left + p.clientLeft, bottom: q.top + p.clientTop + p.clientHeight, right: q.left + p.clientLeft + p.clientWidth }; };
    const clippers = (el) => { const out = []; let pos = css(el).position; for (let p = el.parentElement; p && p !== document.documentElement && pos !== 'fixed'; p = p.parentElement) { const s = css(p); if (pos === 'absolute' && s.position === 'static' && s.transform === 'none') continue; if (s.overflowX !== 'visible' || s.overflowY !== 'visible') out.push(p); pos = s.position; } return out; };
    // The one cover allowed: Carbon's switch, a transparent button laid over its own label.
    // CORE-12 stage 3: the kit's switch (Switch.tsx) draws its "On" or "Off" itself, outside the label, in a word of
    // its own cell beside the track, and lays the same transparent button over it; seen through there too, and only
    // there (walked at 320 px, the four spacing overrides, colours forced and both orientations, PROBE-271: at each
    // the switch's own button, opacity 0, is the one box above the word). Anything else over the word is still a cover.
    const ownState = (hit, el) => { const cell = hit.closest('.rp-switch'); return !!cell && [...cell.children].some((c) => c.classList.contains('rp-switch__state') && c.contains(el)); };
    const seenThrough = (hit, el) => hit.getAttribute('role') === 'switch' && dlg.contains(hit) && css(hit).opacity === '0' && ([...(hit.labels || [])].some((l) => l.contains(el)) || ownState(hit, el));
    const alpha = (c) => { if (c === 'transparent') return 0; const m = /\(([^)]*)\)/.exec(c); if (!m) return 1; const s = m[1].includes('/') ? m[1].split('/')[1] : m[1].split(',')[3]; if (s === undefined) return 1; const a = parseFloat(s); return s.trim().endsWith('%') ? a / 100 : a; };
    const tag = (e) => e.id ? `#${e.id}` : e.tagName.toLowerCase();
    // Paint, read from computed style (the sources, read or limit, are listed in the comment above): a box paints if
    // its background (colour or image), any border side, its border image, shadow, outline, column rule (in a
    // multi-column box), backdrop filter or an SVG filter (url(), which can flood an empty box) shows; a generated box
    // (::before, ::after, ::scroll-button) if it has content and that content is text or its box paints; ::first-letter
    // and ::first-line if their box paints; ::scroll-marker-group if one is asked for and its box paints; ::details-content
    // (on a `details` element) if its box paints. An element
    // paints if it is replaced or a control, has a native appearance or replaced content (content: url()), is a list
    // item (its marker), has text of its own (whitespace too where a decoration line is drawn across it), draws a scrollbar or resizer, is the focused editable box (its caret),
    // hosts an open shadow root, or its box or any of those pseudo-elements paints.
    const clear = (c) => alpha(c) === 0;
    const boxPaints = (s) => !clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || (s.backdropFilter || 'none') !== 'none'
      || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s[`border${k}Width`]) > 0 && !/^(none|hidden)$/.test(s[`border${k}Style`]) && !clear(s[`border${k}Color`]))
      || s.borderImageSource !== 'none' || /url\(/.test(s.filter)
      || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && !clear(s.outlineColor))
      || ((s.columnCount !== 'auto' || s.columnWidth !== 'auto') && !/^(none|hidden)$/.test(s.columnRuleStyle) && parseFloat(s.columnRuleWidth) > 0 && !clear(s.columnRuleColor));
    const generated = (s) => !/^(none|normal)?$/.test(s.content) && (s.content !== '""' || boxPaints(s));
    const scrolls = (s) => s.overflowX !== 'visible' || s.overflowY !== 'visible';
    const pseudoPaints = (e, which) => generated(getComputedStyle(e, which));
    const detailsContent = (e) => { const q = getComputedStyle(e, '::details-content'); return q.display !== 'none' && boxPaints(q); };
    // A decoration reaches an element's text from the element itself or from an ancestor, in flow: it stops at a box
    // that is out of flow (absolute, fixed, floated) or an atomic inline (inline-block, -table, -flex, -grid).
    const decorated = (e) => {
      for (let d = e; d instanceof Element; d = d.parentElement) {
        const q = css(d);
        if (q.textDecorationLine !== 'none' && !clear(q.textDecorationColor)) return true;
        if (/^(absolute|fixed)$/.test(q.position) || q.float !== 'none' || /^inline-(block|table|flex|grid)$/.test(q.display)) return false;
      }
      return false;
    };
    const takesWidth = (n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].some((q) => q.width > 0); };
    const ownText = (e) => [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent.trim() || (n.textContent && decorated(e) && takesWidth(n))));
    const pseudosPaint = (e, s) => pseudoPaints(e, '::before') || pseudoPaints(e, '::after')
      || (e instanceof HTMLDetailsElement && detailsContent(e))
      || ['::first-letter', '::first-line'].some((w) => boxPaints(getComputedStyle(e, w)))
      || ((s.scrollMarkerGroup || 'none') !== 'none' && boxPaints(getComputedStyle(e, '::scroll-marker-group')))
      || (scrolls(s) && ['up', 'down', 'left', 'right', 'block-start', 'block-end', 'inline-start', 'inline-end'].some((d) => pseudoPaints(e, `::scroll-button(${d})`)));
    // A scrollbar is drawn on an axis whose overflow is scroll, or auto with something to scroll; a gutter kept for one
    // shows as width the client box lacks; a resizer is drawn on any box that clips and may be resized.
    const scrollbar = (e, s) => scrolls(s) && (s.resize !== 'none' || s.overflowX === 'scroll' || s.overflowY === 'scroll'
      || (s.overflowY === 'auto' && e.scrollHeight > e.clientHeight + 1) || (s.overflowX === 'auto' && e.scrollWidth > e.clientWidth + 1)
      || e.offsetWidth - e.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth) > 0.5
      || e.offsetHeight - e.clientHeight - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth) > 0.5);
    const paintsNothing = (e) => {
      if (!(e instanceof HTMLElement) || /^(img|svg|canvas|video|audio|iframe|object|embed|input|select|textarea|button|meter|progress)$/i.test(e.tagName)) return false;
      const s = css(e);
      return s.display !== 'list-item' && (s.appearance || 'none') === 'none' && /^(none|normal)$/.test(s.content) && !boxPaints(s)
        && !ownText(e)
        && !(e === document.activeElement && e.isContentEditable) && !e.shadowRoot && !scrollbar(e, s) && !pseudosPaint(e, s);
    };
    // The elements at a point, top down to the word's own (for a control, any part of it): '' if all above paint nothing
    // or are the transparent switch over the word's label, else the first that paints.
    const cover = (px, py, el, own) => {
      let under = '';
      for (const e of document.elementsFromPoint(px, py)) {
        if (own ? e === el : el.contains(e)) return '';
        if (seenThrough(e, el)) { under = ' beneath the switch'; continue; }
        if (!paintsNothing(e)) return `${tag(e)}${under}`;
      }
      return `nothing${under}`;
    };
    const hidden = (el, text) => {
      const s = css(el);
      if (s.visibility !== 'visible') return `is not visible (visibility ${s.visibility})`;
      let o = 1; for (let p = el; p; p = p.parentElement) { const q = css(p); o *= parseFloat(q.opacity); for (const m of q.filter.matchAll(/opacity\(([^)]*)\)/g)) o *= m[1].trim().endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1]); }
      if (o < 0.05) return `is transparent (opacity ${+o.toFixed(3)})`;
      if (text && (alpha(s.color) < 0.05 || alpha(s.webkitTextFillColor) < 0.05)) return `has a transparent text colour (${alpha(s.color) < 0.05 ? s.color : s.webkitTextFillColor})`;
      const over = text && ['::before', '::after'].find((w) => getComputedStyle(el, w).position !== 'static' && pseudoPaints(el, w));
      if (over) return `is covered by its own ${over}`;
      return '';
    };
    const reach = (el, boxes, own) => {
      if (!boxes().length) return 'has no box';
      const why = hidden(el, own);
      if (why) return why;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const s = css(p), r = union(boxes()), q = inner(p);
        if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) { if (r.top < q.top) p.scrollTop -= q.top - r.top; else if (r.bottom > q.bottom) p.scrollTop += Math.min(r.bottom - q.bottom, r.top - q.top); }
        if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) { if (r.left < q.left) p.scrollLeft -= q.left - r.left; else if (r.right > q.right) p.scrollLeft += Math.min(r.right - q.right, r.left - q.left); }
        if (s.position === 'fixed') break;
      }
      if (!locked) { const r = union(boxes()); if (r.top < 0 || r.bottom > H) window.scrollBy(0, r.top < 0 ? r.top : Math.min(r.bottom - H, r.top)); }
      const rs = boxes();
      if (!rs.length) return 'has no box';
      for (const r of rs) {
        if (r.top < -1 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1) return `lies outside the ${W} by ${H} viewport`;
        for (const p of clippers(el)) { const q = inner(p); if (r.left < q.left - 1 || r.right > q.right + 1 || r.top < q.top - 1 || r.bottom > q.bottom + 1) return `is clipped by ${tag(p)}`; }
        const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, dx = Math.min(2, r.width / 4), dy = Math.min(2, r.height / 4);
        for (const [px, py] of [[x, y], [r.left + dx, y], [r.right - dx, y], [x, r.top + dy], [x, r.bottom - dy]]) {
          // A word's own text must be reached through paint-free boxes only (a box inside its element counts as above
          // it); a control may be reached on its icon.
          const by = cover(px, py, el, own);
          if (by) return `is covered by ${by}`;
        }
      }
      return '';
    };
    const words = [], lost = [];
    const walker = document.createTreeWalker(dlg, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let t = walker.nextNode(); t; t = walker.nextNode()) if (t.textContent.trim() && !t.parentElement.closest('.cds--visually-hidden, [role="tooltip"]')) texts.push(t);
    for (const t of texts) {
      const el = t.parentElement;
      for (const m of t.textContent.matchAll(/\S+/g)) {
        const range = document.createRange(); range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length);
        const why = reach(el, () => [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0), true);
        words.push(m[0]); if (why) lost.push(`"${m[0]}" ${why}`);
      }
    }
    for (const c of dlg.querySelectorAll('button[aria-label]')) {
      if (c.textContent.trim()) continue;
      words.push(c.getAttribute('aria-label'));
      const why = reach(c, () => [c.getBoundingClientRect()].filter((r) => r.width > 0 && r.height > 0), false);
      if (why) lost.push(`${c.getAttribute('aria-label')} ${why}`);
    }
    // A top-layer element other than Help's own (a modal dialog, an open popover, a full-screen element) whose
    // ::backdrop paints lies over the whole page, Help included, and is not at any point: one line for them all.
    const top = (q) => { try { return [...document.querySelectorAll(q)]; } catch { return []; } };
    const backdrops = [':modal', ':popover-open', ':fullscreen'].flatMap(top).filter((e) => !e.contains(dlg) && !dlg.contains(e) && boxPaints(getComputedStyle(e, '::backdrop')));
    if (backdrops.length) lost.unshift(`a backdrop paints over Help: ${[...new Set(backdrops)].map((e) => `${tag(e)}::backdrop`).join(', ')}`);
    const moved = pinned.filter(([e, t, l]) => e.scrollTop !== t || e.scrollLeft !== l).map(([e]) => tag(e));
    if (moved.length) lost.unshift(`a box a reader cannot scroll was scrolled: ${moved.join(', ')}`);
    return { words, lost };
  } finally {
    force.remove();
    for (const [e, style, inert] of kept) {
      // Written whole, then removed if there was none: Chrome writes a style changed through the object into the
      // attribute only when the attribute is read, so a bare removal can leave `style=""` behind.
      e.setAttribute('style', style ?? '');
      if (style === null) e.removeAttribute('style');
      if (inert !== null) e.setAttribute('inert', inert);
    }
  }
}
// A cross-check, not the expected set (that is every word of the dialog's text, above): the words a judged Help must
// hold, so a dialog rendered empty, or missing its heading, a caption, the switch's label, the sentence's end or
// Close, cannot pass. A row lost before both passes is caught by neither this nor the words' own test (it is absent
// from the collected words too); a fixed per-row inventory would catch it, and there is none (a limit).
const HELP_HOLDS = ['Help', 'Playback', 'General', 'Editing', 'Single-key', 'shortcuts', 'working.', 'Close'];
// Every finite animation on the page awaited (Carbon's dialog container transform and the switch's slide; Help's fade
// is off, Dialog.tsx), so opacity and position are judged at rest. Awaited, not finished early: a finite animation
// paused would hold this until the test's own timeout (none on this page).
const animationsDone = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => null))));
// Help's words in both states of its switch; then, whatever happened, the switch back on and Help closed, so the page
// is left as found. A throw is a lost line of its own, after any words already lost. `first` holds each state's words
// from this run's first pass (the plain one); its later pass (the doubled font) must judge the same words. It compares
// one run's two passes, not one adaptation's run with another's.
async function helpReachable(page, at, first) {
  const lost = [];
  try {
    await helpButton(page).click();
    await helpDialog(page).waitFor();
    for (const state of ['on', 'off']) {
      if (state === 'off') await singleKeys(page).click();
      await animationsDone(page);
      if ((await singleKeys(page).getAttribute('aria-checked')) !== String(state === 'on')) lost.push(`${at}switch ${state}: the switch did not read ${state}`);
      const { words, lost: gone } = await page.evaluate(helpWords);
      const missing = HELP_HOLDS.filter((w) => !words.includes(w));
      if (missing.length) lost.push(`${at}switch ${state}: no ${missing.join(', ')} among ${words.length} words`);
      if (first[state] === undefined) first[state] = words.join(' ');
      else if (first[state] !== words.join(' ')) lost.push(`${at}switch ${state}: ${words.length} words, not the first pass's`);
      if (gone.length) lost.push(`${at}switch ${state}: ${gone.length} of ${words.length} lost, first ${gone[0]}`);
    }
  } catch (e) {
    lost.push(`${at}threw: ${String(e.message).split('\n')[0]}`);
  } finally {
    try {
      if ((await helpDialog(page).isVisible()) && (await singleKeys(page).getAttribute('aria-checked')) === 'false') await singleKeys(page).click();
      await page.keyboard.press('Escape');
      if (!(await backOnHelp(page))) lost.push(`${at}Help did not close back to its button`);
    } catch (e) {
      lost.push(`${at}could not leave the page as found: ${String(e.message).split('\n')[0]}`);
    }
  }
  return lost;
}
// The keep: under the adaptation the run sets, and once more at a doubled root font of its own, since the pack's 200 %
// run reads no keeps (adaptation.spec.ts: it only reports clipping candidates). The root font is put back in any case;
// a throw in setting or restoring it is a lost line of its own, after the words' lines, never in place of them.
async function helpWordsReachable(page) {
  const first = {};
  const lost = await helpReachable(page, '', first);
  let before;
  try {
    before = await page.evaluate(() => { const r = document.documentElement, was = r.style.fontSize; r.style.fontSize = `${parseFloat(getComputedStyle(r).fontSize) * 2}px`; return was; });
    lost.push(...(await helpReachable(page, 'at a doubled root font, ', first)));
  } catch (e) {
    lost.push(`could not double the root font: ${String(e.message).split('\n')[0]}`);
  } finally {
    if (before !== undefined) {
      try { await page.evaluate((was) => { document.documentElement.style.fontSize = was; }, before); } catch (e) { lost.push(`could not put the root font back: ${String(e.message).split('\n')[0]}`); }
    }
  }
  if (lost.length) throw new Error(lost.join('; '));
  return true;
}
const helpOpen = (checked) => [
  // CORE-12 (Codex round 1): the route list's two move buttons, off with the one route, behind the dialog.
  '- region "Points":',
  '  - button "Move route up" [disabled]',
  '  - button "Move route down" [disabled]',
  '- group "Playback":',
  '  - button "Play" [disabled]',
  // CORE-12 stage 3: the scene panel's stated nodes, behind the dialog.
  ...sceneStated(false, ''),
  '- dialog "Help":',
  '  - button "Close"',
  '  - heading "Help" [level=2]',
  '  - region "Help":',
  '    - table "Playback":',
  '      - caption: Playback',
  '      - rowgroup:',
  '        - row "Play/pause Space K"',
  '        - row "Play reverse J"',
  '        - row "Play forward L"',
  '        - row "Skip to start Home less than"',
  '        - row "Skip to end End greater than"',
  '        - row "Step back one frame comma"',
  '        - row "Step forward one frame full stop"',
  '    - table "General":',
  '      - caption: General',
  '      - rowgroup:',
  '        - row /Open project (Cmd|Ctrl)\\+O/',
  '        - row /Undo (Cmd|Ctrl)\\+Z/',
  '        - row /Redo (Cmd|Ctrl)\\+Shift\\+Z/',
  '        - row "Open help question mark"',
  '    - table "Editing":',
  '      - caption: Editing',
  '      - rowgroup:',
  '        - row "Delete the selected points Delete Backspace"',
  '        - row /Duplicate the selected points (Cmd|Ctrl)\\+D/',
  '        - row /Select all points (Cmd|Ctrl)\\+A/',
  '        - row "Nudge the selected points Left arrow Right arrow Up arrow Down arrow"',
  '        - row "Nudge them further Shift+Left arrow Shift+Right arrow Shift+Up arrow Shift+Down arrow"',
  `    - switch "Single-key shortcuts"${checked ? ' [checked]' : ''}`,
  '    - paragraph: Turned off, K, J, L, <, >, comma, full stop and ? do nothing. Space, Home, End, Delete, Backspace, Open project, Undo, Redo, Duplicate and Select all keep working.',
].join('\n');
// The processes the shell presents (CONF03): none. A process is a series of steps toward a goal inside the app; the
// shell has no form and no link at all (its one link, to a page it did not own, went with D209). The item that adds a
// process names it here and writes the journey that runs every step.
const PROCESSES = [];

// What the journeys look for: every control a pointer or Tab reaches (the pack's target selector); fields and
// settings; content a control opens; status regions.
const CONTROLS = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=option], [role=slider], [role=spinbutton], [role=combobox], [tabindex]:not([tabindex="-1"])';
const FIELDS = 'input:not([type=hidden]), select, textarea, [contenteditable=""], [contenteditable=true], [role=textbox], [role=searchbox], [role=combobox], [role=spinbutton], [role=slider], [role=checkbox], [role=radio], [role=switch], [role=listbox]';
const OPENS = '[aria-expanded], [aria-haspopup], [aria-controls], details, dialog, [role=dialog], [role=alertdialog]';
const LIVE = '[role=status], [role=alert], [role=log], [role=marquee], [role=timer], [role=progressbar], [aria-live], output';

// No test reaches the network: a page outside the app is answered by this local stand-in, any other request refused.
const STAND_IN = '<!doctype html><html lang="en-GB"><title>Outside Route Plotter</title><main><p>A local stand-in for a page outside Route Plotter.</p></main></html>';
async function offline({ page }) {
  await page.route((url) => url.origin !== ORIGIN, (route) => (route.request().isNavigationRequest()
    ? route.fulfill({ status: 200, contentType: 'text/html', body: STAND_IN })
    : route.abort()));
}
// The shell as a reader meets it once it has settled (its h1 is the header's, outside main, since the frame). React draws it after the page's load event, and its bundled IBM
// Plex fonts load only then: on CI's Linux runner, whose fallback font is wider, the link moved 63 px when they arrived,
// after the focus test had measured it (wish STACK-03.6). Each state opens offline and settled: drawn, laid out, and its
// fonts loaded.
async function settled({ page }) {
  await offline({ page });
  await page.locator('header h1').waitFor();
  await page.evaluate(async () => { void document.body.getBoundingClientRect(); await document.fonts.ready; });
}
const arrives = (page, url) => page.waitForURL(url, { timeout: 5000 }).then(() => true, () => false);
const named = async (locator) => (await locator.ariaSnapshot()).split('\n')[0].replace(/^- /, '').replace(/:$/, '');
// Tab from a fresh open until focus leaves the page or comes round: each control met, by role and name, and where it
// sits; the problems against the reviewed order (2.4.3).
async function tabOrder(page, tab) {
  const order = [], boxes = [];
  for (let i = 0; i < 40; i++) {
    await tab();
    const focused = page.locator(':focus');
    if (!(await focused.count())) break;
    const name = await named(focused);
    if (order.includes(name)) break;
    order.push(name);
    const b = (await focused.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
    // CORE-12 stage 3: with the scene panel the shell is taller than the run's window, and Tab scrolls it (Width took
    // focus under the fold, so its box in the window read above Hold at end's, taken before the scroll). A box is
    // where the control stands on the page: the window's scroll is added. A page that does not scroll reads as before.
    const [sx, sy] = await page.evaluate(() => [scrollX, scrollY]);
    boxes.push({ top: b.y + sy, left: b.x + sx, bottom: b.y + sy + b.height, right: b.x + sx + b.width });
  }
  const problems = [], flat = FOCUS.flat();
  if (JSON.stringify(order) !== JSON.stringify(flat)) problems.push(`Tab meets ${JSON.stringify(order)}, reviewed ${JSON.stringify(flat)}`);
  else problems.push(...inSequences(FOCUS, boxes, order));
  return { order, problems };
}

// CORE-12 stage 3: the scene panel's settings as the forms journeys know them (keyboard-task's 3.2.2,
// fields-and-status's 3.3.5, inputs-purpose-and-labels's 1.3.5 and 3.3.2), in the order the page draws them. Each is
// one of the kit's controls: the switch "Show image", its help under it; a slider, its visible label and a word at
// each end of it; the choice "Scene length"; a number field, whose visible label carries its unit. `fixed` marks the
// Fixed length field, shown only while the scene's length is fixed. A field's `good` is a value it takes, `limits` its
// two ends, taken, `past` the whole number beyond each, refused with `range`, the declaration's own words; what is
// no number in figures (nothing, letters, 1e3) is refused with NOT_A_NUMBER. All as walked on the page (PROBE-270).
const NOT_A_NUMBER = 'Enter a number in figures, such as 12 or 0.5.';
const NO_NUMBERS = ['', 'abc', '1e3'];
const SHOW_IMAGE_HELP = 'Off hides the image while editing, playing and in exports. Routes stay where they are.';
const PANEL = [
  { id: 'background-show-image', kind: 'switch', label: 'Show image', help: SHOW_IMAGE_HELP },
  { id: 'background-tint', kind: 'slider', label: 'Tint', ends: ['Darker', 'Lighter'] },
  { id: 'background-zoom', kind: 'slider', label: 'Zoom', ends: ['50%', '400%'] },
  { id: 'clock-length', kind: 'choice', label: 'Scene length', choices: ['From content', 'Fixed length'] },
  { id: 'clock-fixed-length', kind: 'field', fixed: true, label: 'Fixed length (milliseconds)', unit: 'milliseconds', good: '2000', limits: ['1', '86400000'], past: ['0', '86400001'], range: 'Enter a whole number from 1 to 86400000 milliseconds.' },
  { id: 'clock-hold-at-start', kind: 'slider', label: 'Hold at start', ends: ['0 seconds', '10 seconds'] },
  { id: 'clock-hold-at-end', kind: 'slider', label: 'Hold at end', ends: ['0 seconds', '10 seconds'] },
  { id: 'export-width', kind: 'field', label: 'Width (pixels)', unit: 'pixels', good: '1280', limits: ['100', '7680'], past: ['99', '7681'], range: 'Enter a whole number from 100 to 7680 pixels.' },
  { id: 'export-height', kind: 'field', label: 'Height (pixels)', unit: 'pixels', good: '720', limits: ['100', '4320'], past: ['99', '4321'], range: 'Enter a whole number from 100 to 4320 pixels.' },
  { id: 'export-frame-rate', kind: 'slider', label: 'Frames a second', ends: ['10', '60'] },
];
const PANEL_AT_REST = PANEL.filter((s) => !s.fixed).map((s) => s.id);
// CORE-12 stage 3 (2.5.2, 2.5.7): one scene panel control's pointer journey, as walked on the page (PROBE-271,
// probe-pointer-1 to -3), read on the control itself after each action (its value, or the switch's state; whether
// "Fixed length" is shown; the status region; focus) and by Undo. The control is scrolled into view first (the panel
// runs below the window). A press is moved off to a point clear of every control by 30 px, as pointer-cancellation's.
// Nothing here sleeps: a read waits two frames (an event's render is done by then), or for the change it expects.
// - The switch: nothing on the down or by a press moved off; a whole press turns it, on the up, one undo step.
// - The choice, the browser's own select: the down must reach it (focus on it after the down) and changes neither its
//   value nor what it shows, nor does a second, whole press. Its list is the browser's: Chromium opens it at the down
//   and, its list taking the mouse, delivers the press's up and click there too, so a press on it is one event and a
//   press moved off is not abandoned on it. The list and a choice in it are not driven by the run: no choice by the
//   pointer is claimed, only that no press on the select itself changes anything.
// - A number field: a press puts focus in it (the browser's own) and changes nothing, on the down, by a press moved
//   off, by a whole press or by leaving it; no undo step is made (one Undo changes nothing and says nothing).
// - A slider: the browser's range input. 2.5.2, abort: a press on its track held and dragged, then Escape before the
//   release, puts it back where the press found it, focus kept, and the moves and release after change nothing, no
//   undo step. 2.5.2, undo: a drag of its thumb to 70 % of the track, moved off the control 200 px below and released
//   there, keeps the value it had at 70 %, and one Undo puts it back. Both remedies are keys (Escape, the Undo chord),
//   as the timeline's. The drag begins on the thumb: the thumb's width is read from the page's own rule for it
//   (`::-webkit-slider-thumb`, settingSliderLook.css), its centre found where the value stands (the browser keeps it
//   inside the track by half its width), and the down there must leave the value where it stood (a down on the track
//   beside it moves it). 2.5.7 (`drag`), on a fresh page (`fresh`): a whole press on the track at the same point,
//   no drag, moved from rest, gives the drag's value within two pixels' worth, the drag's value being within that of
//   70 % of the range, and one Undo puts it back. A drag that fails is named as the drag's fault, not the press's.
// Gives { bad, done, drag }: bad the 2.5.2 faults, done what was found, drag (sliders) { ok, text } for 2.5.7.
const PANEL_SLIDERS = PANEL.filter((s) => s.kind === 'slider').map((s) => s.id);
const panelPointer = async (page, pointer, id, fresh) => {
  const kind = PANEL.find((s) => s.id === id).kind;
  const bad = [];
  const read = async () => {
    await twoFrames(page);
    return page.evaluate(([i, s]) => {
      const e = document.getElementById(i);
      return { value: e?.getAttribute('role') === 'switch' ? e.getAttribute('aria-checked') : (e?.value ?? null), fixed: !!document.getElementById('clock-fixed-length'), focus: document.activeElement?.id ?? '', words: document.querySelector(s)?.textContent ?? '' };
    }, [id, STATUS]);
  };
  const boxOf = async () => { await page.locator(`#${id}`).scrollIntoViewIfNeeded(); return page.locator(`#${id}`).boundingBox(); };
  const same = (a, b) => a.value === b.value && a.fixed === b.fixed && a.words === b.words;
  const show = (r) => `${JSON.stringify(r.value)}${r.words ? `, saying ${JSON.stringify(r.words)}` : ''}`;
  const undoQuiet = async () => {
    await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
    await page.keyboard.press(UNDO);
    return read();
  };
  const offPoint = () => page.evaluate((sel) => {
    const all = [...document.querySelectorAll(sel)];
    for (let py = 10; py < innerHeight; py += 20) for (let px = 10; px < innerWidth; px += 20) {
      const hit = document.elementFromPoint(px, py);
      if (hit && !all.some((c) => c.contains(hit) || hit.contains(c)) && all.every((c) => { const r = c.getBoundingClientRect(); return px < r.left - 30 || px > r.right + 30 || py < r.top - 30 || py > r.bottom + 30; })) return { x: px, y: py };
    }
    return null;
  }, CONTROLS);
  if (kind !== 'slider') {
    const box = await boxOf();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const off = await offPoint();
    if (!off) return { bad: ['no clear point beside it to move a press off to'], done: '' };
    const rest = await read();
    await pointer.down(x, y);
    const down = await read();
    if (!same(down, rest)) bad.push(`the down acted: it read ${show(down)}, at rest ${show(rest)}`);
    if (kind === 'choice' && down.focus !== id) bad.push(`after the down focus was on ${JSON.stringify(down.focus)}, not on it: the press did not reach it`);
    await pointer.move(off.x, off.y);
    await pointer.up();
    const moved = await read();
    if (!same(moved, rest)) bad.push(`a press moved off it and released acted: it read ${show(moved)}, at rest ${show(rest)}`);
    await pointer.down(x, y);
    await pointer.up();
    if (kind === 'switch') {
      const turned = await page.waitForFunction(([i, was]) => document.getElementById(i)?.getAttribute('aria-checked') !== was, [id, rest.value], { timeout: 2000 }).then(() => true, () => false);
      const whole = await read();
      if (!turned || whole.words !== rest.words) bad.push(`a whole press read ${show(whole)}, not turned from ${show(rest)} with nothing said`);
      else if (!(await undoOnce(page)) || (await read()).value !== rest.value) bad.push('one Undo after a whole press did not turn it back: the press was not one undo step');
      if (!bad.length) return { bad, done: `nothing on the down or by a press moved off; a whole press turned it from ${rest.value === 'true' ? 'on to off' : 'off to on'}, on the up, and one Undo turned it back`, drag: null };
      return { bad, done: '', drag: null };
    }
    const whole = await read();
    if (!same(whole, rest)) bad.push(`a whole press acted: it read ${show(whole)}, at rest ${show(rest)}`);
    if (kind === 'field') {
      if (whole.focus !== id) bad.push(`a whole press left focus on ${JSON.stringify(whole.focus)}, not in it`);
      const after = await undoQuiet();
      if (!same(after, rest)) bad.push(`leaving it after a whole press, then one Undo, read ${show(after)}, at rest ${show(rest)}: a press made a change or an undo step`);
    }
    if (bad.length) return { bad, done: '', drag: null };
    return { bad, done: kind === 'field' ? `focus in it on a press, its value ${show(rest)} unchanged by the down, a press moved off, a whole press, leaving it and one Undo` : `the down reached it (focus on it) and, with a second press, left its value ${show(rest)} and what it shows unchanged; its list, which the browser opens at the down, and a choice in it are the browser's own and not driven here, so no choice by the pointer is claimed`, drag: null };
  }
  // A slider. Its range; the thumb's width, from the page's own rule for it; a point at a fraction of the track, where
  // the thumb's centre stands for that fraction of the range.
  const range = await page.locator(`#${id}`).evaluate((e) => ({ min: Number(e.min), max: Number(e.max) }));
  const thumb = await page.evaluate(() => {
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch { continue; }
      for (const r of rules) if (r.selectorText === '.setting-slider__input::-webkit-slider-thumb' && r.style.inlineSize) {
        const probe = document.createElement('div');
        probe.style.cssText = `position:absolute;inline-size:${r.style.inlineSize}`;
        document.body.append(probe);
        const w = probe.getBoundingClientRect().width;
        probe.remove();
        return w;
      }
    }
    return null;
  });
  if (!thumb) return { bad: ['no rule for its thumb\'s width was found on the page'], done: '', drag: { ok: false, text: 'its thumb\'s width could not be read' } };
  let box = await boxOf();
  const onIt = (b, f) => ({ x: b.x + thumb / 2 + (b.width - thumb) * f, y: b.y + b.height / 2 });
  const rest = await read();
  await pointer.down(onIt(box, 0.8).x, onIt(box, 0.8).y);
  const held = await read();
  // To 40 %, a value none of the five holds at rest (Frames a second's 25 lies at 30 %).
  await pointer.move(onIt(box, 0.4).x, onIt(box, 0.4).y);
  const dragged = await read();
  if (held.value === rest.value && dragged.value === rest.value) bad.push(`a press held on its track and dragged left it at ${show(rest)}, so no abort by Escape could be shown`);
  await page.keyboard.press('Escape');
  const escaped = await read();
  if (escaped.value !== rest.value || escaped.words !== '') bad.push(`a press held on its track (${show(held)}) and dragged (${show(dragged)}), then Escape, read ${show(escaped)}, not ${show(rest)} as the press found it`);
  if (escaped.focus !== id) bad.push(`Escape mid-drag left focus on ${JSON.stringify(escaped.focus)}, not on it`);
  await pointer.move(onIt(box, 0.6).x, onIt(box, 0.6).y);
  await pointer.up();
  const after = await read();
  if (after.value !== rest.value || after.words !== '') bad.push(`the moves and release after Escape left it at ${show(after)}, not ${show(rest)}`);
  const noStep = await undoQuiet();
  if (noStep.value !== rest.value || noStep.words !== '') bad.push(`one Undo after the abandoned press read ${show(noStep)}: the abandoned press made an undo step`);
  // The drag of the thumb, from its centre where the value stands, to 70 %; then off the control and released there.
  box = await boxOf();
  const from = onIt(box, (Number(rest.value) - range.min) / (range.max - range.min)), seventy = onIt(box, 0.7);
  const tolerance = Math.max(1, Math.ceil((2 * (range.max - range.min)) / (box.width - thumb)));
  const aim = Math.round(range.min + 0.7 * (range.max - range.min));
  await pointer.down(from.x, from.y);
  const onThumb = await read();
  for (let i = 1; i <= 6; i++) await pointer.move(from.x + ((seventy.x - from.x) * i) / 6, from.y);
  // As the timeline's: a quick last move can be dropped, so the pointer moves to 70 % once more.
  await pointer.move(seventy.x, seventy.y);
  const reached = await read();
  await pointer.move(seventy.x, seventy.y + 200);
  await pointer.up();
  const kept = await read();
  const dragWrong = [];
  if (onThumb.value !== rest.value) dragWrong.push(`the drag's down at its thumb's centre (the thumb ${thumb} px wide, by the page's rule) moved it to ${show(onThumb)}, from ${show(rest)}: the down was not on the thumb`);
  else if (Math.abs(Number(reached.value) - aim) > tolerance) dragWrong.push(`a drag of its thumb to 70 % of the track read ${show(reached)}, not ${aim} (70 % of its range) within ${tolerance}: no drag to compare a press with`);
  if (reached.value === rest.value) bad.push(`a drag of its thumb to 70 % left it at ${show(reached)}, where it was, so no undo of a drag could be shown`);
  else if (kept.value !== reached.value || kept.words !== '') bad.push(`a drag of its thumb to 70 % read ${show(reached)}, then, moved off the control and released there, ${show(kept)}`);
  else if (!(await undoOnce(page)) || (await read()).value !== rest.value) bad.push(`one Undo after the drag released off the control did not put it back to ${show(rest)}: the drag was not one undo step`);
  const done = `a press on its track dragged then Escape before the release put it back to ${show(rest)} (from ${show(held)} on the down, ${show(dragged)} dragged), focus kept, no undo step; a drag of its thumb (a down on the thumb, the value unmoved) to 70 % (${show(kept)}) released off the control kept, one Undo put it back`;
  // 2.5.7: on a fresh page (`fresh`), so the status region is quiet again, a whole press on the track at 70 %, no
  // drag; within two pixels' worth of the drag's value.
  await fresh();
  const atRest = await read();
  if (!dragWrong.length && !same(atRest, rest)) dragWrong.push(`it read ${show(atRest)}, not ${show(rest)}, on a fresh page before the press on its track, so the press could not be shown`);
  if (!dragWrong.length) {
    box = await boxOf();
    const pressAt = onIt(box, 0.7);
    await pointer.down(pressAt.x, pressAt.y);
    await pointer.up();
    const pressed = await read();
    if (pressed.words !== '') dragWrong.push(`a whole press on its track said ${JSON.stringify(pressed.words)}`);
    else if (pressed.value === rest.value || Math.abs(Number(pressed.value) - Number(reached.value)) > tolerance) dragWrong.push(`a whole press on its track at 70 % left it at ${show(pressed)}, from ${show(rest)}; the drag of its thumb there read ${show(reached)}, ${tolerance} apart at most`);
    else if (!(await undoOnce(page)) || (await read()).value !== rest.value) dragWrong.push(`one Undo after a whole press on its track did not put it back to ${show(rest)}`);
    else return { bad, done: bad.length ? '' : done, drag: { ok: true, text: `the drag of its thumb to 70 % ${show(reached)} (about ${aim}), a whole press on the track there ${show(pressed)}, within ${tolerance}, one Undo each` } };
  }
  return { bad, done: bad.length ? '' : done, drag: { ok: false, text: dragWrong.join('; ') } };
};
// What each of those reads as on the page. "Shown" is stricter than a box with some height: more than one pixel each
// way and not hidden, so a label kept for assistive technology alone (Carbon's visually hidden, 1 px by 1 px) is not
// a visible label. `label` is the control's label as tied (aria-labelledby, or the label whose `for` is its id), its
// words if shown; `described` the shown words of each element its aria-describedby names; `ends` a slider's own two
// end words (those of its own `.setting-slider`, no other's) and which side of the track each stands; `choices` a
// select's options.
const panelReads = (page, ids) => page.evaluate((all) => {
  const shown = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
  const words = (e) => (shown(e) ? (e.textContent ?? '').replace(/\s+/g, ' ').trim() : '');
  return Object.fromEntries(all.map((id) => {
    const e = document.getElementById(id);
    if (!e) return [id, null];
    const by = e.getAttribute('aria-labelledby'), box = e.getBoundingClientRect();
    const ends = [...(e.closest('.setting-slider')?.querySelectorAll('.setting-slider__end') ?? [])].map((x) => { const r = x.getBoundingClientRect(); return { words: words(x), side: r.right <= box.left + 1 ? 'before' : r.left >= box.right - 1 ? 'after' : 'over' }; });
    return [id, { label: words(by ? document.getElementById(by) : (e.labels?.[0] ?? null)), described: (e.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map((i) => words(document.getElementById(i))), ends, choices: e.tagName === 'SELECT' ? [...e.options].map((o) => (o.textContent ?? '').trim()) : [] }];
  }));
}, ids);
// A panel control's help, judged: the problems, each naming the control.
function panelHelpProblems(s, got) {
  if (!got) return [`#${s.id} is not on the page`];
  const problems = [];
  if (got.label !== s.label) problems.push(`#${s.id}'s visible label, as tied to it, reads ${JSON.stringify(got.label)}, not ${JSON.stringify(s.label)}`);
  if (s.kind === 'switch' && !got.described.includes(s.help)) problems.push(`the switch "${s.label}" has no visible help tied to it by aria-describedby reading ${JSON.stringify(s.help)}: its description reads ${JSON.stringify(got.described)}`);
  if (s.kind === 'slider' && JSON.stringify(got.ends) !== JSON.stringify([{ words: s.ends[0], side: 'before' }, { words: s.ends[1], side: 'after' }])) problems.push(`the slider "${s.label}" has not its two visible end words, ${JSON.stringify(s.ends[0])} before its track and ${JSON.stringify(s.ends[1])} after: ${JSON.stringify(got.ends)}`);
  if (s.kind === 'choice' && JSON.stringify(got.choices) !== JSON.stringify(s.choices)) problems.push(`the choice "${s.label}" offers ${JSON.stringify(got.choices)}, not ${JSON.stringify(s.choices)}`);
  if (s.kind === 'field' && !got.label.endsWith(`(${s.unit})`)) problems.push(`the field "${s.label}" does not carry its unit, ${s.unit}, in its visible label, which reads ${JSON.stringify(got.label)}`);
  return problems;
}
// A panel number field as it stands: its text, whether it is marked invalid, the element its aria-errormessage names
// and that element's words if shown, whether they stand under the field, its aria-describedby, and whether it holds
// focus.
const fieldReads = (page, id) => page.evaluate((i) => {
  const e = document.getElementById(i);
  if (!e) return null;
  const by = e.getAttribute('aria-errormessage'), err = by ? document.getElementById(by) : null, r = err?.getBoundingClientRect();
  return { value: e.value, invalid: e.getAttribute('aria-invalid') === 'true', tied: by, error: err && r.width > 1 && r.height > 1 && getComputedStyle(err).visibility !== 'hidden' ? (err.textContent ?? '').replace(/\s+/g, ' ').trim() : '', under: !!r && r.top >= e.getBoundingClientRect().bottom - 1, describedBy: e.getAttribute('aria-describedby'), focus: document.activeElement === e };
}, id);
// Types `text` over a panel number field's own, by the keyboard: select all, then the text (Delete for none).
const typeOver = async (page, id, text) => {
  await page.locator(`#${id}`).focus();
  await page.keyboard.press(`${COMMAND}+a`);
  if (text === '') await page.keyboard.press('Delete'); else await page.keyboard.type(text);
};
// CORE-12 stage 3: what each declared state keeps of the scene panel under each adaptation that reads the keeps
// (reflow at 320 px, the four spacing overrides, colours forced, portrait and landscape), as walked on the page
// (PROBE-271, probe-adapt-1 to -4). The content: the panel's two region headings and three section headings, the
// switch's help, and each control by its id (the pack's content rule: shown, unclipped, inside the window's width; no
// hit test). The cue: the switch's state word, inked (the pack's: any pixel at 3:1 in its box).
// panelSeen, in every state, for each control the state shows (`ids`), by its id, in one call to the page: shown
// (its visibility visible and its opacity, times every ancestor's, over 0.05; the switch's by its cell, since its
// button is transparent by design); scrolled to the
// middle of the window; its box, measured on the page (the window's sideways scroll added), not more than 1 px outside
// the window's width; and hit tests at its centre and 2 px in from each side (each inside the window) finding the
// control or a part of it on top, with every element's pointer events forced on for the call (as helpWords does, put
// back after), so a box over it that takes no pointer still counts as a cover; for the switch, its state word too,
// on top at its centre under only the switch's own button, and its label's words and its track the same way (the
// button, transparent and over the whole switch, wins the control's own hit tests). Limits: a control cut away by
// clip-path or mask, or drawn in its ground's colour, is not seen as lost here; only the five points (three for the
// switch's parts) are read, so a box between them (over the left of a field's value, say) passes; forcing pointer
// events on makes a control that takes no pointer read as seen (that is panel-pointer's to catch: plant R33, the
// select taking no pointer, turns it red); and a wrapper faded to just over 0.05 passes as shown.
// panelKept, in shell, refused-long-name and pen-drawn (one function, since the orientation test opens the state
// afresh for each function in both orientations, inside the pack's 60 s a test): panelSeen, then each control worked
// by its keys as keyboard-task works it (the switch by Space, off and on again; a slider by ArrowRight, one step up,
// and ArrowLeft, back; the choice by ArrowDown or ArrowUp, else the letter F where an arrow opens the system's list,
// to the other choice and back; a number field by a value typed over its own and Enter, then Escape, which gives up a
// draft not taken, and the value read must be the one typed; then its own value typed back, entered and read again,
// so the page is left as found), each key changing the setting and leaving focus on the control. While the choice
// stands at "Fixed length" the Fixed length field it shows is seen (panelSeen) and worked as a number field. Last the
// switch's two states told apart as drawn: each state read with focus and the pointer away, animations stopped for
// the screenshot; its word ("On", then "Off") on top at its centre under only the switch's own transparent button,
// pointer events forced on; the word inked (6 px or more at 3:1 against the commonest colour of the switch's box); the
// word's own box changing between the states (6 px or more at 3:1 between the two states' pixels, so a box over the
// word, which stays the same, fails); and the pixels that change between the states, where they border pixels that do
// not, at 3:1 against them over at least 6 px (stateCues' measure, helpers.ts). The words alone can meet the last
// two: a track drawn alike in both states passes. Each fault begins with what it is about (the pack shows 80
// characters of the first). Throws what it found.
const panelContent = (fixed) => ['#settings-heading', '#background-heading', '#timing-heading', '#export-heading', '#video-export-heading', '#background-show-image-help', ...PANEL.filter((s) => fixed || !s.fixed).map((s) => `#${s.id}`)];
const PANEL_WORD = '.rp-switch:has(#background-show-image) > .rp-switch__state';
// In the page: every element's pointer events forced on (and inert lifted) while `fn` runs, then put back exactly.
const POINTER_ON = (fn) => {
  const kept = [...document.querySelectorAll('*')].filter((e) => e.style).map((e) => [e, e.getAttribute('style'), e.getAttribute('inert')]);
  const force = document.createElement('style');
  force.textContent = '*::before, *::after { pointer-events: auto !important; }';
  try {
    document.head.appendChild(force);
    for (const [e] of kept) { e.style.setProperty('pointer-events', 'auto', 'important'); e.removeAttribute('inert'); }
    return fn();
  } finally {
    force.remove();
    for (const [e, style, inert] of kept) { e.setAttribute('style', style ?? ''); if (style === null) e.removeAttribute('style'); if (inert !== null) e.setAttribute('inert', inert); }
  }
};
const panelSeen = (page, ids) => page.evaluate(([all, on]) => {
  const pointerOn = new Function(`return (${on})`)();
  const tag = (h) => (!h ? 'nothing' : h.id ? `#${h.id}` : `${h.tagName.toLowerCase()}${typeof h.className === 'string' && h.className.trim() ? `.${h.className.trim().split(/\s+/)[0]}` : ''}`);
  const bad = [];
  for (const id of all) {
    const e = document.getElementById(id);
    if (!e) { bad.push(`#${id} is not on the page`); continue; }
    // The switch's button is transparent by design, laid over the switch it takes the press for: the switch is drawn
    // by its own cell (track and words), whose opacity is read in its place.
    const drawer = e.getAttribute('role') === 'switch' ? (e.closest('.rp-switch') ?? e) : e;
    let o = 1; for (let p = drawer; p; p = p.parentElement) o *= Number(getComputedStyle(p).opacity);
    if (getComputedStyle(drawer).visibility !== 'visible' || o <= 0.05) { bad.push(`#${id} is not shown (visibility ${getComputedStyle(drawer).visibility}, opacity ${+o.toFixed(3)})`); continue; }
    e.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = e.getBoundingClientRect(), W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    if (r.width < 1 || r.height < 1) { bad.push(`#${id} has no box (${Math.round(r.width)} by ${Math.round(r.height)})`); continue; }
    const left = r.left + scrollX, right = r.right + scrollX;
    if (left < -1 || right > W + 1) { bad.push(`#${id} stands ${Math.round(Math.max(-left, right - W))} px outside the ${W} px window's width`); continue; }
    const at = [[(r.left + r.right) / 2, (r.top + r.bottom) / 2], [r.left + 2, (r.top + r.bottom) / 2], [r.right - 2, (r.top + r.bottom) / 2], [(r.left + r.right) / 2, r.top + 2], [(r.left + r.right) / 2, r.bottom - 2]].filter(([x, y]) => x >= 1 && x <= W - 1 && y >= 1 && y <= H - 1);
    if (!at.length) { bad.push(`#${id} is not inside the window after it was scrolled to`); continue; }
    const hits = pointerOn(() => at.map(([x, y]) => document.elementFromPoint(x, y)));
    const over = hits.find((h) => !(h && (h === e || e.contains(h))));
    if (over !== undefined) { bad.push(`#${id} is covered by ${tag(over)}`); continue; }
    // The switch's state word, beside its track: on top at its centre, under only the switch's own transparent button.
    const word = e.getAttribute('role') === 'switch' ? e.closest('.rp-switch')?.querySelector(':scope > .rp-switch__state') : null;
    if (word) {
      const q = word.getBoundingClientRect();
      const stack = pointerOn(() => document.elementsFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2)).filter((h) => h !== e);
      if (stack[0] !== word) bad.push(`#${id}: its word ${JSON.stringify(word.textContent)} is covered by ${tag(stack[0])}`);
      // Review 4, round 2 (N1): the switch's label and its track too, since its button wins every hit test above. Each
      // line box of the label's words, and the track, visible and on top (the button left out) at its centre and 2 px
      // in from each end, pointer events forced on: the label's words' own element or a part of it; the track or its knob.
      const label = document.getElementById(e.getAttribute('aria-labelledby') ?? '') ?? e.labels?.[0];
      const track = e.closest('.rp-switch')?.querySelector('.cds--toggle__switch');
      const parts = [];
      for (const n of label ? [...(function* t(w) { for (let x = w.nextNode(); x; x = w.nextNode()) if (x.textContent.trim()) yield x; })(document.createTreeWalker(label, NodeFilter.SHOW_TEXT))] : []) { const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 0 && q.height > 0) parts.push(['its label', n.parentElement, q]); }
      if (track) parts.push(['its track', track, track.getBoundingClientRect()]);
      if (!parts.some(([w]) => w === 'its label')) bad.push(`#${id}: its label has no words drawn`);
      if (!track) bad.push(`#${id}: its track is not on the page`);
      for (const [what, own, q] of parts) {
        if (getComputedStyle(own).visibility !== 'visible' || q.width < 1 || q.height < 1) { bad.push(`#${id}: ${what} is not shown`); continue; }
        const pts = [[(q.left + q.right) / 2, (q.top + q.bottom) / 2], [q.left + 2, (q.top + q.bottom) / 2], [q.right - 2, (q.top + q.bottom) / 2]];
        if (pts.some(([x, y]) => x < 1 || x > W - 1 || y < 1 || y > H - 1)) { bad.push(`#${id}: ${what} lies outside the window`); continue; }
        const hit = pts.map(([x, y]) => pointerOn(() => document.elementsFromPoint(x, y)).filter((h) => h !== e)[0]).find((h) => !(h && (h === own || own.contains(h))));
        if (hit !== undefined) bad.push(`#${id}: ${what} is covered by ${tag(hit)}`);
      }
    }
  }
  return bad;
}, [ids, POINTER_ON.toString()]);
// For a state whose keeps cannot take a function of their own (time): the controls seen, or throws.
const panelSeenOk = async (page, ids) => { const bad = await panelSeen(page, ids); if (bad.length) throw new Error(bad.join('; ')); return true; };
const SWITCH_PIXELS = async ([png, word]) => {
  const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const c = new OffscreenCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const { width: w, height: h, data } = g.getImageData(0, 0, img.width, img.height);
  const lum = (i) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(data[i]) + 0.7152 * f(data[i + 1]) + 0.0722 * f(data[i + 2]); };
  const counts = new Map();
  for (let i = 0; i < data.length; i += 4) { const k = `${data[i]},${data[i + 1]},${data[i + 2]}`; counts.set(k, (counts.get(k) ?? 0) + 1); }
  const mode = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number), base = (() => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(mode[0]) + 0.7152 * f(mode[1]) + 0.0722 * f(mode[2]); })();
  let inked = 0;
  for (let y = Math.max(0, word.y); y < Math.min(h, word.y + word.h); y++) for (let x = Math.max(0, word.x); x < Math.min(w, word.x + word.w); x++) { const l = lum((y * w + x) * 4); if ((Math.max(l, base) + 0.05) / (Math.min(l, base) + 0.05) >= 3) inked++; }
  return { w, h, data: [...data], inked };
};
async function panelKept(page, ids) {
  const bad = await panelSeen(page, ids);
  const unseen = new Set(bad.map((b) => /^#([\w-]+)/.exec(b)?.[1]));
  const value = (id) => page.evaluate((i) => { const e = document.getElementById(i); return e ? (e.getAttribute('aria-checked') ?? e.value) : null; }, id);
  // A number field: `to` typed over its own and entered, then Escape (a draft not taken goes back); the value the page
  // then holds must be `to`, focus kept, no refusal shown.
  const entered = async (id, to, how) => {
    await typeOver(page, id, to);
    await page.keyboard.press('Enter');
    await twoFrames(page);
    await page.keyboard.press('Escape');
    await twoFrames(page);
    const now = await fieldReads(page, id);
    if (now?.value !== to || now.invalid || !now.focus) bad.push(`#${id}: ${to} ${how}, entered, then Escape, read ${JSON.stringify(now && { value: now.value, invalid: now.invalid, focus: now.focus })}: not taken with focus kept`);
  };
  const field = async (id) => {
    const s = PANEL.find((p) => p.id === id);
    await page.locator(`#${id}`).focus();
    const was = await value(id);
    await entered(id, s.good === was ? s.limits[0] : s.good, `typed over ${JSON.stringify(was)}`);
    await entered(id, was, 'typed back');
  };
  for (const id of ids) {
    if (unseen.has(id)) continue;
    const s = PANEL.find((p) => p.id === id), el = page.locator(`#${id}`);
    await el.focus();
    const was = await value(id);
    const pressed = async (key, want) => {
      await page.keyboard.press(key);
      await twoFrames(page);
      const now = await value(id), kept = await focusOn(page, `#${id}`);
      if (now !== want || !kept) bad.push(`#${id}: ${key} left it at ${JSON.stringify(now)}, focus ${kept ? 'kept' : 'lost'}: not ${JSON.stringify(want)}, focus kept`);
    };
    if (s.kind === 'switch') { await pressed('Space', was === 'true' ? 'false' : 'true'); await pressed('Space', was); }
    else if (s.kind === 'slider') { await pressed('ArrowRight', String(Number(was) + 1)); await pressed('ArrowLeft', was); }
    else if (s.kind === 'choice') {
      for (const [arrow, want] of was === 'fixed' ? [['ArrowUp', 'from content'], ['ArrowDown', 'fixed']] : [['ArrowDown', 'fixed'], ['ArrowUp', 'from content']]) {
        await el.focus();
        await page.keyboard.press(arrow);
        await twoFrames(page);
        if ((await value(id)) !== want) { await page.keyboard.press('f'); await twoFrames(page); }
        const now = await value(id), kept = await focusOn(page, `#${id}`);
        if (now !== want || !kept) bad.push(`#${id}: ${arrow} (else the letter F) left it at ${JSON.stringify(now)}, focus ${kept ? 'kept' : 'lost'}: not ${JSON.stringify(want)}, focus kept`);
        // The Fixed length field, shown while the choice stands at "Fixed length", where the state does not list it.
        const fixed = PANEL.find((p) => p.fixed).id;
        if (now === 'fixed' && !ids.includes(fixed)) {
          const gone = await panelSeen(page, [fixed]);
          if (gone.length) bad.push(...gone); else await field(fixed);
        }
      }
    } else await field(id);
  }
  // The switch's two states, as drawn: one clip for both, the switch's box at the first state and 16 px more to its
  // right (the box is as wide as its words, so "Off" makes it a pixel wider than "On").
  const SHOW = '#background-show-image', cell = page.locator('.rp-switch:has(#background-show-image)');
  if ((await cell.count()) && (await cell.isVisible())) {
    let clip = null;
    const drawn = async () => {
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.activeElement?.blur?.());
      await twoFrames(page);
      await cell.scrollIntoViewIfNeeded();
      const box = await cell.boundingBox();
      const top = await page.locator(PANEL_WORD).evaluate((w, on) => {
        const r = w.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
        const over = new Function(`return (${on})`)()(() => document.elementsFromPoint(x, y)).filter((h) => !(h.getAttribute('role') === 'switch' && getComputedStyle(h).opacity === '0' && h.closest('.rp-switch') === w.parentElement));
        return { text: w.textContent, first: over[0] === w ? '' : over[0] ? (over[0].id ? `#${over[0].id}` : over[0].tagName.toLowerCase()) : 'nothing', at: { x: r.left, y: r.top, w: r.width, h: r.height } };
      }, POINTER_ON.toString());
      clip ??= { x: Math.floor(box.x), y: Math.floor(box.y), width: Math.min(Math.ceil(box.width) + 16, page.viewportSize().width - Math.floor(box.x)), height: Math.ceil(box.height) };
      const png = (await page.screenshot({ clip, animations: 'disabled' })).toString('base64');
      const word = { x: Math.floor(top.at.x - clip.x), y: Math.floor(top.at.y - clip.y), w: Math.ceil(top.at.w), h: Math.ceil(top.at.h) };
      const px = await page.evaluate(SWITCH_PIXELS, [png, word]);
      return { ...top, ...px, word, checked: await page.locator(SHOW).getAttribute('aria-checked') };
    };
    const one = await drawn();
    await page.locator(SHOW).focus();
    await page.keyboard.press('Space');
    const two = await drawn();
    await page.locator(SHOW).focus();
    await page.keyboard.press('Space');
    for (const [st, want] of [[one, one.checked === 'true' ? 'On' : 'Off'], [two, two.checked === 'true' ? 'On' : 'Off']]) {
      if (st.text !== want || st.first) bad.push(`the switch's word, aria-checked ${st.checked}, read ${JSON.stringify(st.text)}${st.first ? ` covered by ${st.first}` : ''}: not ${JSON.stringify(want)}, seen`);
      if (st.inked < 6) bad.push(`the switch's word ${JSON.stringify(st.text)} is inked in ${st.inked} px at 3:1, not 6 or more`);
    }
    if (one.checked === two.checked) bad.push(`the switch: Space did not turn it (aria-checked ${one.checked} both times)`);
    else if (one.w !== two.w || one.h !== two.h) bad.push(`the switch's box changed size between its states (${one.w} by ${one.h}, then ${two.w} by ${two.h})`);
    else {
      const lum = (d, i) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]); };
      const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      // Inside the word's own box (the wider of the two states'), the pixels at 3:1 between the two states.
      const x0 = Math.min(one.word.x, two.word.x), y0 = Math.min(one.word.y, two.word.y), x1 = Math.max(one.word.x + one.word.w, two.word.x + two.word.w), y1 = Math.max(one.word.y + one.word.h, two.word.y + two.word.h);
      let turned = 0;
      for (let y = Math.max(0, y0); y < Math.min(one.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(one.w, x1); x++) { const i = (y * one.w + x) * 4; if (ratio(lum(one.data, i), lum(two.data, i)) >= 3) turned++; }
      if (turned < 6) bad.push(`the switch's word changes in ${turned} px at 3:1 between its states, inside its own box: not 6 or more`);
      const changed = new Uint8Array(one.w * one.h);
      for (let p = 0, i = 0; i < one.data.length; i += 4, p++) if (one.data[i] !== two.data[i] || one.data[i + 1] !== two.data[i + 1] || one.data[i + 2] !== two.data[i + 2]) changed[p] = 1;
      const edge = (d) => {
        let n = 0;
        for (let y = 0; y < one.h; y++) for (let x = 0; x < one.w; x++) {
          const p = y * one.w + x;
          if (changed[p] && [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => a >= 0 && b >= 0 && a < one.w && b < one.h && !changed[b * one.w + a] && ratio(lum(d, p * 4), lum(d, (b * one.w + a) * 4)) >= 3)) n++;
        }
        return n;
      };
      const strong = Math.max(edge(one.data), edge(two.data));
      if (strong < 6) bad.push(`the switch's two states differ in ${strong} px at 3:1 against their unchanged neighbours, not 6 or more`);
    }
  } else bad.push('the switch "Show image" is not shown');
  if (bad.length) throw new Error(bad.join('; '));
  return true;
}

// CORE-09 stage 3: the recovery offer (src/editor/recovery/Offer.tsx and offerLogic.ts), mounted in the frame's notice
// place, before the preview (App.tsx). Its state and journeys need saved sessions in the browser's storage before the
// page that offers them loads: `offered` opens the page settled, writes two v4 sessions into IndexedDB
// `route-plotter-v4.recovery` as recovery.ts writes them (store `sessions`, keyed by the session's id, each record
// `{ savedAt, json, pictures }`: json is project.json as Save writes it, each picture `{ hash, name }` with its bytes
// kept apart in `images`), then reloads, so the page that offers them loads with them there. The restorable one is the
// journeys' golden (two-stops.project.json, no picture). The kept one (CORE-09 stage 3, round 3, review S4) is a record
// as recovery.ts's write leaves one for a project with one picture: its json declares the picture
// (`{ id, type: 'image/png' }`, as projectJson writes it), its `pictures` name it in step (`images/1.png` with the
// SHA-256 of a real PNG made on the page), and that picture's bytes are not in `images`. recovery.ts itself never
// deletes a picture a record names (its sweeps keep every hash a record refers to, and Discard deletes the record
// first): the bytes are gone from under it, storage lost or damaged, which is the case RECOVERY_WORDS.picturesUnreadable
// answers. So recovery keeps it with those words and offers no Restore.
// Both stores are cleared first, so each open offers these two and no other (a session this tab wrote at an earlier
// open is gone). The offer lists newest first: the restorable one (9 December 2026, 14:30:05 UTC) over the kept one
// (8 December, 09:05:40 UTC). The browser words a time in its own zone; the words expected are made here in Node's,
// on the same machine (offerWhen), as Offer.tsx makes them.
const SESSIONS = [
  { id: '0d6f2a4e-1b3c-4d5e-8f60-7a8b9c0d1e2f', savedAt: Date.UTC(2026, 11, 9, 14, 30, 5), picture: false },
  { id: '5e4d3c2b-1a09-4f8e-9d7c-6b5a49382716', savedAt: Date.UTC(2026, 11, 8, 9, 5, 40), picture: true },
];
const offerWhen = (ms, timeZone) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'medium', timeZone }).format(ms);
// CORE-09 stage 3: the offer's words (OFFER_WORDS, offerLogic.ts) as the page shows and says them, and the kept session's
// (RECOVERY_WORDS.picturesUnreadable, recovery.ts).
const OFFER_SAYS = {
  title: 'Saved sessions',
  intro: 'The browser kept these from earlier visits. Restore one to carry on with it.',
  found: '2 saved sessions were found.',
  listFailed: 'The browser’s storage could not be read, so saved sessions could not be looked for. Nothing was changed. Look again, or reload the page.',
  lookAgain: 'Look again',
  restore: 'Restore',
  keep: 'Keep for later',
  discard: 'Discard',
  cancel: 'Cancel',
  restoring: 'Restoring the saved session…',
  discarding: 'Discarding the saved session…',
  restored: 'Saved session restored',
  kept: 'Saved session kept for later',
  discarded: 'Saved session discarded',
  discardTitle: 'Discard this saved session?',
  discardCancelled: 'Discard cancelled',
};
const OFFER_ROWS = SESSIONS.map(({ savedAt }) => `Saved session, ${offerWhen(savedAt)}`);
const OFFER_DISCARD_TEXT = `${OFFER_ROWS[0]}: it will be deleted from this browser and cannot be brought back.`;
const PICTURES_UNREADABLE = 'Some of this saved session’s pictures are missing or could not be read, so it could not be restored. It is kept until you discard it.';
// CORE-09 stage 3: the offer on the page: its section in the notice place; a row's button by its row (1 is the top) and its word; the
// question Discard asks (the kit's Dialog, named by its heading).
const OFFER = '.frame__notice > section';
const offerButton = (row, words) => `${OFFER} li:nth-child(${row}) button:text-is("${words}")`;
const OFFER_QUESTION = `[role=dialog][aria-label="${OFFER_SAYS.discardTitle}"]`;
const offerRows = (page) => page.locator(`${OFFER} li`).count();
// CORE-09 stage 3: two faults of the browser's storage the offer's checks ask for, by an init script on every load of the page, each
// asleep until asked: the listing refused (the `sessions` store's getAllKeys throws, once, at the first load after
// sessionStorage's `a11y-listing-refused` is set), and every `get` and `getAllKeys` answered `window.__a11yLate` ms late
// while that is set, so an answer (a Restore's read, a Discard's sweep of its pictures) stays in hand long enough to
// read the offer meanwhile.
const STORAGE_FAULTS = () => {
  if (window.__a11yStorageFaults) return;
  window.__a11yStorageFaults = true;
  let refuse = sessionStorage.getItem('a11y-listing-refused') !== null;
  sessionStorage.removeItem('a11y-listing-refused');
  const lateAnswer = (request) => {
    const late = window.__a11yLate;
    if (!late) return request;
    let heard = null;
    Object.defineProperty(request, 'onsuccess', { configurable: true, get: () => heard, set: (f) => { heard = f; } });
    request.addEventListener('success', (e) => { setTimeout(() => heard?.call(request, e), late); });
    return request;
  };
  const keys = IDBObjectStore.prototype.getAllKeys;
  IDBObjectStore.prototype.getAllKeys = function (...args) {
    if (refuse && this.name === 'sessions') { refuse = false; throw new DOMException('refused by the accessibility run', 'UnknownError'); }
    return lateAnswer(keys.apply(this, args));
  };
  const get = IDBObjectStore.prototype.get;
  IDBObjectStore.prototype.get = function (...args) { return lateAnswer(get.apply(this, args)); };
  // CORE-09 stage 3 (round 3, review S6): while window.__a11yWritesRefused is set, the browser refuses every write
  // of a session's record (autosave's write fails, and its problem is said).
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (window.__a11yWritesRefused && this.name === 'sessions') throw new DOMException('refused by the accessibility run', 'QuotaExceededError');
    return put.apply(this, args);
  };
};
const faulted = new WeakSet();
// CORE-09 stage 3: the two sessions written as recovery.ts writes them, both stores cleared first; the page then reloaded, drawn, laid
// out and its fonts loaded, the offer's two rows shown, "2 saved sessions were found." said and the status region quiet
// again. The storage faults' init script is added once a page, before the reload.
async function offered({ page }) {
  await settled({ page });
  if (!faulted.has(page)) { faulted.add(page); await page.addInitScript(STORAGE_FAULTS); }
  const root = process.env.A11Y_ROOT || process.cwd();
  const golden = process.getBuiltinModule('node:fs').readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8');
  if (!golden.endsWith('"images":[]}')) throw new Error('the golden no longer ends with its empty images list');
  const png = await plainPng(page, 200, 100, '#3366cc');
  const hash = process.getBuiltinModule('node:crypto').createHash('sha256').update(png).digest('hex');
  const records = SESSIONS.map(({ id, savedAt, picture }) => (picture
    ? { id, savedAt, text: golden.replace(/"images":\[\]}$/, '"images":[{"id":"golden-5","type":"image/png"}]}'), pictures: [{ hash, name: 'images/1.png' }] }
    : { id, savedAt, text: golden, pictures: [] }));
  await page.evaluate(async (sessions) => {
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open('route-plotter-v4.recovery', 1);
      r.onupgradeneeded = () => { for (const n of ['sessions', 'images']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const t = db.transaction(['sessions', 'images'], 'readwrite');
    t.objectStore('images').clear();
    t.objectStore('sessions').clear();
    for (const { id, savedAt, text, pictures } of sessions) t.objectStore('sessions').put({ savedAt, json: new TextEncoder().encode(text), pictures }, id);
    await new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); });
    db.close();
  }, records);
  await page.reload();
  await page.locator('header h1').waitFor();
  await page.evaluate(async () => { void document.body.getBoundingClientRect(); await document.fonts.ready; });
  if (!(await comesToWords(page, OFFER_SAYS.found))) throw new Error(`the status region never said "${OFFER_SAYS.found}" (it read "${await said(page)}")`);
  if ((await offerRows(page)) !== 2) throw new Error(`the offer showed ${await offerRows(page)} row(s), not 2`);
  if (!(await quiet(page))) throw new Error(`the status region did not come back to empty after "${OFFER_SAYS.found}"`);
}
// CORE-09 stage 3 (sub-chat 275, group 5): since the mount, the page offers every session an earlier load left, and a
// journey's own changes on one load leave its session for the next load in the same browser context: that load says
// "1 saved session was found." (held 2 s, so a message asked for in that time is heard after it) and draws the offer
// over the columns, moving them down. A journey whose next step needs a fresh page, as a first visit has it, with no
// saved session, calls this on a page opened after the one that made the changes (so no write of that page's lands
// later) and opens again: both stores are cleared, as `offered` clears them, and the next load offers nothing.
async function noSavedSessions(page) {
  const left = await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open('route-plotter-v4.recovery', 1);
      r.onupgradeneeded = () => { for (const n of ['sessions', 'images']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const t = db.transaction(['sessions', 'images'], 'readwrite');
    t.objectStore('images').clear();
    t.objectStore('sessions').clear();
    const count = t.objectStore('sessions').count();
    await new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); });
    db.close();
    return count.result;
  });
  if (left !== 0) throw new Error(`${left} saved session(s) were left in the browser's storage after both stores were cleared`);
}
// CORE-09 stage 3: the offer's region as the page reads it with `rows` of the two shown (0 the restorable, 1 the kept), at `indent`;
// with `busy`, the answer in hand on the restorable row: its busy line (Carbon's InlineLoading, its spinner an image
// named "loading") and every button of the offer read as off (aria-disabled).
const offerRegion = (rows, indent = '  ', busy = false) => [
  '- region "Saved sessions":',
  '  - heading "Saved sessions" [level=2]',
  `  - paragraph: ${OFFER_SAYS.intro}`,
  '  - list:',
  ...rows.flatMap((i) => [
    '    - listitem:',
    `      - paragraph: ${OFFER_ROWS[i]}`,
    ...(i === 1 ? [`      - paragraph: ${PICTURES_UNREADABLE}`] : []),
    ...(busy && i === 0 ? ['      - img "loading"', `      - text: ${OFFER_SAYS.restoring}`] : []),
    ...(i === 0 ? [`      - button "Restore"${busy ? ' [disabled]' : ''}`] : []),
    `      - button "Keep for later"${busy ? ' [disabled]' : ''}`,
    `      - button "Discard"${busy ? ' [disabled]' : ''}`,
  ]),
].map((l) => `${indent}${l}`);
// CORE-09 stage 3: what every live region holds, from the page's first moment (an init script): each new text of the status region
// (`window.__offerSaid`) and of every other live region, Carbon's empty counter spans left out (`window.__offerLive`,
// each as "<its live value>: <its text>"), read at every change of the document.
const LIVE_RECORDER = () => {
  window.__offerSaid = [];
  window.__offerLive = [];
  const last = new WeakMap();
  new MutationObserver(() => {
    const status = document.querySelector('[role=status]');
    for (const e of document.querySelectorAll('[role=status], [role=alert], [role=log], [aria-live]')) {
      if (e.matches('.cds--text-input__counter-alert')) continue;
      const text = e.textContent ?? '';
      if (last.get(e) === text) continue;
      last.set(e, text);
      if (!text) continue;
      if (e === status) window.__offerSaid.push(text);
      else window.__offerLive.push(`${e.getAttribute('aria-live') ?? e.getAttribute('role')}: ${text}`);
    }
  }).observe(document, { childList: true, characterData: true, subtree: true });
};

// CORE-09 stage 3 (round 3, review S1): every button of the offer, while an answer is in hand, read and drawn as off,
// each held to the off look itself, not to its look at rest (a focused button differs from its rest look whatever it
// draws): aria-disabled; its words in Carbon's text-disabled colour (GrayText with colours forced), read from a probe
// element in the same place; no fill (transparent) unless colours are forced; the pointer "not-allowed". Read once
// Carbon's 110 ms ease has run. Throws what it read when a button is not off.
async function heldLooksOff(page) {
  await page.waitForTimeout(400);
  const read = await page.locator(OFFER).evaluate((o) => {
    const forced = matchMedia('(forced-colors: active)').matches;
    const probe = document.createElement('span');
    probe.style.color = forced ? 'GrayText' : 'var(--cds-text-disabled)';
    o.append(probe);
    const off = getComputedStyle(probe).color;
    probe.remove();
    return { forced, off, buttons: [...o.querySelectorAll('li button')].map((b) => { const s = getComputedStyle(b); return { word: b.textContent ?? '', held: b.getAttribute('aria-disabled') === 'true', color: s.color, fill: s.backgroundColor, cursor: s.cursor, focused: b === document.activeElement }; }) };
  });
  const wrong = read.buttons.flatMap((b) => [
    !b.held && `"${b.word}" not aria-disabled`,
    b.color !== read.off && `"${b.word}"${b.focused ? ' (focused)' : ''} drawn in ${b.color}, not the off colour ${read.off}`,
    !read.forced && b.fill !== 'rgba(0, 0, 0, 0)' && `"${b.word}"${b.focused ? ' (focused)' : ''} filled ${b.fill}`,
    b.cursor !== 'not-allowed' && `"${b.word}" shows the pointer "${b.cursor}"`,
  ].filter(Boolean));
  if (read.buttons.length !== 5) wrong.push(`${read.buttons.length} buttons held, not 5`);
  if (wrong.length) throw new Error(wrong.join('; '));
  return true;
}

// CORE-09 stage 3 (group 4): autosave's notice (src/editor/recovery/Notice.tsx, noticeLogic.ts), mounted in the frame's
// notice place before the offer (App.tsx). Autosave writes the tab's session a second after each step; when the
// browser's storage refuses that write (the storage faults' `window.__a11yWritesRefused`: every `put` of a session's
// record throws QuotaExceededError), autosave holds AUTOSAVE_WORDS.failed(writeRefused) as its problem, and the
// notice shows it: Carbon's InlineNotification, kind "error", its title NOTICE_WORDS.title, its text the problem's
// own words, its icon named "Error", no close button, and no live role (said once through the status region by
// sayAutosaveProblems instead). Walked on the page (PROBE-275, probe-notice-1 to 6, 10 Dec 2026): the box #393939, its
// words #ffffff, its icon and left edge (3 px) #fa4d56; with colours forced, Carbon's theme turns the box SelectedItem
// (rgb(179, 215, 255) in Chromium) with a 1 px outline in CanvasText, its words CanvasText, and leaves the icon red.
// Round 2 (PROBE-275, probe-notice-r2-1): in a dark scheme those words were white on that light blue, 1.49:1; the
// notice's own look (src/editor/recovery/noticeLook.css) now draws its box Canvas and its words, edge and icon CanvasText.
const NOTICE = '.frame__notice > .cds--inline-notification';
const NOTICE_SAYS = {
  title: 'Changes not kept in the browser',
  icon: 'Error',
  refused: 'Your last change could not be kept in the browser: The browser’s storage refused to keep it. It will be tried again at your next change.',
  added: 'Point added',
};
// CORE-09 stage 3 (group 4): a tap on the preview at fractions of its box, brought into view first (as pen-drawn's taps).
async function tapPreview(page, [fx, fy]) {
  await page.locator(PREVIEW).scrollIntoViewIfNeeded();
  const box = await page.locator(PREVIEW).boundingBox();
  await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
}
// CORE-09 stage 3 (group 4): the storage faults put in the page as it stands (no reload: they wrap IndexedDB's methods,
// read at each call), and the browser's refusal of every session write turned on or off.
const writesRefused = async (page, on) => {
  await page.evaluate(STORAGE_FAULTS);
  await page.evaluate((v) => { window.__a11yWritesRefused = v; }, on);
};
// CORE-09 stage 3 (group 4): the settled page with the browser refusing every write of the tab's session, one point drawn
// (its write refused a second later), the notice shown, "Point added" and then the problem said, the status region
// quiet again, the page back at its top and the Tab starting point at the document's start (a press on the banner's
// blank corner, as pen-drawn's), and no transition running.
async function notKept({ page }) {
  await settled({ page });
  await writesRefused(page, true);
  await tapPreview(page, TAPS[0]);
  await page.locator(NOTICE).waitFor({ timeout: 6000 });
  if (!(await comesToWords(page, NOTICE_SAYS.refused))) throw new Error(`the status region never said the problem (it read "${await said(page)}")`);
  if (!(await quiet(page))) throw new Error('the status region did not come back to empty after the problem');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.click(1, 1);
  await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
}
// CORE-09 stage 3 (group 4): the notice as the page holds it: how many stand, its title, its words, its icon's name, every
// element in it with a live role or aria-live, and every control or focusable element in it. Throws what it read when
// it is not the one notice of the problem, read in place and closed by nothing.
async function noticeSays(page, words = NOTICE_SAYS.refused) {
  const read = await page.locator('.frame__notice').evaluate((place) => {
    const n = place.querySelector(':scope > .cds--inline-notification');
    if (!n) return { count: 0 };
    return {
      count: place.querySelectorAll(':scope > .cds--inline-notification').length,
      title: n.querySelector('.cds--inline-notification__title')?.textContent ?? '',
      words: n.querySelector('.cds--inline-notification__subtitle')?.textContent ?? '',
      icon: n.querySelector('svg')?.getAttribute('aria-label') ?? '',
      live: [n, ...n.querySelectorAll('*')].filter((e) => e.hasAttribute('aria-live') || ['status', 'alert', 'log', 'marquee', 'timer', 'alertdialog', 'dialog'].includes(e.getAttribute('role') ?? '')).map((e) => `${e.tagName.toLowerCase()}[role=${e.getAttribute('role')}][aria-live=${e.getAttribute('aria-live')}]`),
      controls: [...n.querySelectorAll('button, a[href], input, select, textarea, [tabindex], [role=button]')].map((e) => `${e.tagName.toLowerCase()} "${e.getAttribute('aria-label') ?? e.textContent ?? ''}"`),
      focused: n.contains(document.activeElement),
    };
  });
  const wrong = [
    read.count !== 1 && `${read.count} notices stood, not 1`,
    read.count && read.title !== NOTICE_SAYS.title && `its title read "${read.title}"`,
    read.count && read.words !== words && `its words read "${read.words}"`,
    read.count && read.icon !== NOTICE_SAYS.icon && `its icon was named "${read.icon}"`,
    read.live?.length && `a live region in it: ${read.live.join(', ')}`,
    read.controls?.length && `a control in it: ${read.controls.join(', ')}`,
    read.focused && 'focus was in it',
  ].filter(Boolean);
  if (wrong.length) throw new Error(`the notice: ${wrong.join('; ')}`);
  return true;
}
// CORE-09 stage 3 (group 4): what noticeInk reads of the notice in the page, as the page draws it now.
const NOTICE_INK = (n) => {
  const forced = matchMedia('(forced-colors: active)').matches;
  const parse = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c ?? ''); if (!m) return null; const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const over = (c, bg) => (c[3] >= 1 ? c : [0, 1, 2].map((i) => c[i] * c[3] + bg[i] * (1 - c[3])).concat(1));
  const behind = (e) => { for (let a = e; a; a = a.parentElement) { const c = parse(getComputedStyle(a).backgroundColor); if (c && c[3] > 0) return c; } return [255, 255, 255, 1]; };
  const s = getComputedStyle(n);
  const outside = behind(n.parentElement);
  const box = over(parse(s.backgroundColor) ?? [0, 0, 0, 0], outside);
  const text = ['title', 'subtitle'].map((k) => { const e = n.querySelector(`.cds--inline-notification__${k}`); const c = e && parse(getComputedStyle(e).color); return c ? ratio(over(c, box), box) : 0; });
  const icon = n.querySelector('svg'), mark = icon?.querySelector('path:not([data-icon-path])');
  const ib = icon?.getBoundingClientRect();
  const fill = mark && parse(getComputedStyle(mark).fill);
  const shown = !!icon && ib.width >= 16 && ib.height >= 16 && getComputedStyle(icon).visibility === 'visible' && Number(getComputedStyle(icon).opacity) > 0 && !!fill && fill[3] >= 1;
  const edge = parse(s.borderLeftColor);
  const outline = parse(s.outlineColor);
  return {
    forced, box: box.slice(0, 3).join(', '), outside: outside.slice(0, 3).join(', '), text, shown,
    mark: fill ? ratio(over(fill, box), box) : 0, markInk: fill ? fill.slice(0, 3).join(', ') : 'none',
    edge: { style: s.borderLeftStyle, width: parseFloat(s.borderLeftWidth), box: edge ? ratio(over(edge, box), box) : 0, outside: edge ? ratio(over(edge, outside), outside) : 0 },
    outline: { style: s.outlineStyle, width: parseFloat(s.outlineWidth), outside: outline ? ratio(over(outline, outside), outside) : 0 },
  };
};
// CORE-09 stage 3 (group 4): the notice's colours as drawn, each ratio by WCAG's luminance, each colour composited over
// what lies behind it: its title and words against its box (7:1, 1.4.6), its icon's mark (the circle; its cross is a
// hole showing the box) against the box and its left edge against the box and against the page outside it (3:1,
// 1.4.11). With colours forced the same, read in a light and then a dark system scheme (as forcedInk reads, Codex round
// 5, finding 3; round 2 of 275's group 4: Carbon's own forced theme drew the words 1.49:1 in the dark one), the page's
// media put back after, and its outline drawn too (a style, at least 1 px, at 3:1 against the page outside it).
// Throws every shortfall, named by its scheme, when one falls short; else true.
async function noticeInk(page) {
  const forced = await page.evaluate(() => matchMedia('(forced-colors: active)').matches);
  const readings = [];
  if (!forced) readings.push(['', await page.locator(NOTICE).evaluate(NOTICE_INK)]);
  else {
    const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
    try {
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
        readings.push([` with colours forced (${scheme})`, await page.locator(NOTICE).evaluate(NOTICE_INK)]);
      }
    } finally {
      await page.emulateMedia({ forcedColors: 'active', colorScheme: dark ? 'dark' : 'light' });
    }
  }
  const wrong = readings.flatMap(([how, read]) => [
    ...read.text.map((r, i) => r < 7 && `its ${i ? 'words' : 'title'} at ${r}:1 against its box (rgb(${read.box}))`),
    !read.shown && "its icon's mark not drawn",
    read.mark < 3 && `its icon's mark at ${read.mark}:1 against its box (rgb(${read.markInk}) on rgb(${read.box}))`,
    (read.edge.style === 'none' || read.edge.width < 1) && `its left edge ${read.edge.style} ${read.edge.width} px`,
    read.edge.box < 3 && `its left edge at ${read.edge.box}:1 against its box`,
    read.edge.outside < 3 && `its left edge at ${read.edge.outside}:1 against the page (rgb(${read.outside}))`,
    read.forced && (read.outline.style === 'none' || read.outline.width < 1 || read.outline.outside < 3) && `its outline ${read.outline.style} ${read.outline.width} px at ${read.outline.outside}:1 against the page (rgb(${read.outside}))`,
  ].filter(Boolean).map((w) => `${how ? `${how.trim()}, ` : ''}${w}`));
  if (wrong.length) throw new Error(`the notice: ${wrong.join('; ')}`);
  return true;
}

// DEF-102: what openNoticeInk reads of Open's refusal's Close as the page draws it now, with focus on it by the keyboard:
// its cross's fill and its ring's colour, style and width, each colour composited over the notice's box.
const OPEN_CLOSE_INK = (n) => {
  const parse = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c ?? ''); if (!m) return null; const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const over = (c, bg) => (c[3] >= 1 ? c : [0, 1, 2].map((i) => c[i] * c[3] + bg[i] * (1 - c[3])).concat(1));
  const behind = (e) => { for (let a = e; a; a = a.parentElement) { const c = parse(getComputedStyle(a).backgroundColor); if (c && c[3] > 0) return c; } return [255, 255, 255, 1]; };
  const box = over(parse(getComputedStyle(n).backgroundColor) ?? [0, 0, 0, 0], behind(n.parentElement));
  const b = n.querySelector('.cds--inline-notification__close-button');
  const cross = b?.querySelector('svg');
  const fill = cross && parse(getComputedStyle(cross).fill);
  const s = b ? getComputedStyle(b) : null;
  const ring = s && parse(s.outlineColor);
  return {
    focused: !!b && document.activeElement === b && b.matches(':focus-visible'), box: box.slice(0, 3).join(', '),
    cross: fill ? ratio(over(fill, box), box) : 0, crossInk: fill ? fill.slice(0, 3).join(', ') : 'none',
    ring: { style: s?.outlineStyle ?? 'none', width: parseFloat(s?.outlineWidth ?? '0'), box: ring ? ratio(over(ring, box), box) : 0, ink: ring ? ring.join(', ') : 'none' },
  };
};
// DEF-102 (FINDING-275 option 1): Open's refusal's colours as drawn, as noticeInk reads autosave's notice: its title and
// words against its box (7:1, 1.4.6), its icon's mark and its left edge (3:1, 1.4.11) and, with colours forced, its
// outline (noticeInk, on the one notice the state shows); and its Close, reached by Tab from Help so its ring shows as a
// keyboard user sees it: its cross at 3:1 against the box (1.4.11) and its ring a style, 2 px or more, at 3:1 against
// the box it is drawn over (2.4.7, 2.4.13; FINDING-275: Highlight over Carbon's forced SelectedItem box was 1.04:1 in a
// dark scheme). With colours forced, each read in a light and then a dark system scheme, the page's media put back
// after, and the Tab starting point put back at the document's start (as the state's setup leaves it). Throws every
// shortfall, named by its scheme; else true.
async function openNoticeInk(page) {
  await noticeInk(page);
  const forced = await page.evaluate(() => matchMedia('(forced-colors: active)').matches);
  const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const readings = [];
  try {
    await page.locator(HELP).focus();
    await page.keyboard.press('Tab');
    // Carbon's ring comes in by a transition from transparent: read it once every transition has ended.
    await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
    for (const scheme of forced ? ['light', 'dark'] : [null]) {
      if (scheme) await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
      readings.push([scheme ? `with colours forced (${scheme})` : '', await page.locator(NOTICE).evaluate(OPEN_CLOSE_INK)]);
    }
  } finally {
    if (forced) await page.emulateMedia({ forcedColors: 'active', colorScheme: dark ? 'dark' : 'light' });
    await page.mouse.click(1, 1);
  }
  const wrong = readings.flatMap(([how, read]) => [
    !read.focused && 'its Close not focused by Tab from Help, or not :focus-visible',
    read.cross < 3 && `its Close's cross at ${read.cross}:1 against its box (rgb(${read.crossInk}) on rgb(${read.box}))`,
    (read.ring.style === 'none' || read.ring.width < 2 || read.ring.box < 3) && `its Close's ring ${read.ring.style} ${read.ring.width} px at ${read.ring.box}:1 against its box (rgba(${read.ring.ink}) on rgb(${read.box}))`,
  ].filter(Boolean).map((w) => `${how ? `${how}, ` : ''}${w}`));
  if (wrong.length) throw new Error(`Open's refusal: ${wrong.join('; ')}`);
  return true;
}

// CORE-09 stage 3 (group 4; criterion 5, hand-over 274 item 6): v3's storage, as v3 names it (v3/src/config/constants.js
// :141-157, keybindings.js:18, SectionController.js:22-23, playback.js:17; read only): its localStorage keys, every
// one beginning `routePlotter_` (a kept record's key is the prefix and when it was kept); its image database
// `routePlotter_recoveryImages`, version 1, one store `images` keyed by `key`, each record `{ key: 'sha256-<hex>',
// mimeType, width, height, byteLength, bytes }` (RecoveryImageStore.js:117-133, :585-592); and the Web Locks a tab of
// v3 holds, shared, while it keeps an image, `routePlotter_recoveryImages:<key>` (RecoveryImageStore.js:386). Each
// value holds an accented letter, a NUL and a character outside the basic plane, so a rewrite that changed its
// encoding would show.
const V3_KEYS = ['routePlotter_autosave', 'routePlotter_keptAutosave:1764000000000', 'routePlotter_heldAutosave', 'routePlotter_preferences', 'routePlotter_splashShown', 'routePlotter_customKeybindings', 'routePlotter_sectionState', 'routePlotter_lastSection', 'routePlotter_previewTipDismissed'];
const V3_DATABASE = 'routePlotter_recoveryImages';
// CORE-09 stage 3 (group 4): a tab of v3 beside the page: a stand-in page on the app's own origin (so it shares the
// page's localStorage, IndexedDB and locks), answered by the test, never by the app.
const V3_TAB = `${ORIGIN}/a11y-v3-tab.html`;
// CORE-09 stage 3 (group 4): written in the tab of v3, before v4 loads: v3's keys, its image database with two images,
// the locks v3 holds on them (shared, never let go while the tab stands), and v4's two sessions as `offered` writes them.
const V3_SEED = async ({ keys, images, sessions }) => {
  for (const [k, v] of keys) localStorage.setItem(k, v);
  const opened = (name, version, upgrade) => new Promise((resolve, reject) => {
    const r = indexedDB.open(name, version);
    r.onupgradeneeded = () => upgrade(r.result);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  const done = (t) => new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); });
  const v3 = await opened('routePlotter_recoveryImages', 1, (db) => { if (!db.objectStoreNames.contains('images')) db.createObjectStore('images', { keyPath: 'key' }); });
  const t3 = v3.transaction('images', 'readwrite');
  for (const { key, width, height, bytes } of images) t3.objectStore('images').put({ key, mimeType: 'image/png', width, height, byteLength: bytes.length, bytes: new Uint8Array(bytes).buffer });
  await done(t3);
  v3.close();
  const v4 = await opened('route-plotter-v4.recovery', 1, (db) => { for (const n of ['sessions', 'images']) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); });
  const t4 = v4.transaction(['sessions', 'images'], 'readwrite');
  t4.objectStore('images').clear();
  t4.objectStore('sessions').clear();
  for (const { id, savedAt, text, pictures } of sessions) t4.objectStore('sessions').put({ savedAt, json: new TextEncoder().encode(text), pictures }, id);
  await done(t4);
  v4.close();
  await Promise.all(images.map(({ key }) => new Promise((held) => { navigator.locks.request(`routePlotter_recoveryImages:${key}`, { mode: 'shared' }, () => { held(); return new Promise(() => {}); }); })));
};
// CORE-09 stage 3 (group 4): everything of v3's as the tab of v3 reads it: every localStorage key and value; every
// database named `routePlotter_` and its version; v3's image database's stores, each with its key path, indexes, keys and
// records (bytes as numbers); the locks held and asked for under v3's names. Opened without a version and never made:
// an upgrade asked for means the database is gone, and is refused.
const V3_READ = async () => {
  const local = Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]);
  const databases = (await indexedDB.databases()).filter((d) => d.name.startsWith('routePlotter_')).map((d) => `${d.name} v${d.version}`).sort();
  const stores = await new Promise((resolve) => {
    const r = indexedDB.open('routePlotter_recoveryImages');
    r.onupgradeneeded = () => r.transaction.abort();
    r.onerror = () => resolve('the database is gone');
    r.onsuccess = async () => {
      const db = r.result, out = [`version ${db.version}`];
      const asked = (q) => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
      const bytes = (_k, v) => (v instanceof ArrayBuffer ? { arrayBuffer: [...new Uint8Array(v)] } : ArrayBuffer.isView(v) ? { [v.constructor.name]: [...new Uint8Array(v.buffer, v.byteOffset, v.byteLength)] } : v);
      for (const name of [...db.objectStoreNames]) {
        const s = db.transaction(name).objectStore(name);
        out.push(JSON.stringify({ name, keyPath: s.keyPath, autoIncrement: s.autoIncrement, indexes: [...s.indexNames], keys: await asked(s.getAllKeys()), records: await asked(s.getAll()) }, bytes));
      }
      db.close();
      resolve(out);
    };
  });
  const q = await navigator.locks.query();
  const v3 = (l) => l.name.startsWith('routePlotter_');
  return { local, databases, stores, held: q.held.filter(v3).map((l) => `${l.name} ${l.mode}`).sort(), pending: q.pending.filter(v3).map((l) => `${l.name} ${l.mode}`).sort() };
};
// CORE-09 stage 3 (group 4): what v4's page itself does with the browser's storage, from its first moment (an init
// script): every call of localStorage's or sessionStorage's methods (`clear` by name, the rest with their key), every
// database opened or deleted by name, every Web Lock asked for by name.
const V4_STORAGE_WATCH = () => {
  const w = { storage: [], opened: [], deleted: [], locks: [] };
  window.__v4Storage = w;
  const S = Storage.prototype;
  const which = (s) => (s === window.localStorage ? 'localStorage' : 'sessionStorage');
  for (const m of ['clear', 'setItem', 'removeItem', 'getItem', 'key']) {
    const f = S[m];
    S[m] = function (...args) { w.storage.push(`${which(this)}.${m}(${m === 'clear' ? '' : String(args[0])})`); return f.apply(this, args); };
  }
  const open = IDBFactory.prototype.open;
  IDBFactory.prototype.open = function (name, ...rest) { w.opened.push(String(name)); return open.call(this, name, ...rest); };
  const del = IDBFactory.prototype.deleteDatabase;
  IDBFactory.prototype.deleteDatabase = function (name) { w.deleted.push(String(name)); return del.call(this, name); };
  const ask = LockManager.prototype.request;
  LockManager.prototype.request = function (name, ...rest) { w.locks.push(String(name)); return ask.call(this, name, ...rest); };
};

const PROJECT = {
  // How the gate reaches the app: a base URL, and the command that serves it on that URL (or null if already served).
  baseURL: ORIGIN,
  server: { command: `npm run preview -- --port ${PORT} --strictPort --configLoader native`, url: ORIGIN },
  // Source the lint step reads with the project's ESLint configuration, which imports eslint.a11y.mjs.
  lint: ['src/**/*.{jsx,tsx}'],
  // The house target size for SUP03, in CSS px.
  houseTarget: 44,
  // Each UI state: a name, a path, optional setup with real input, a reviewed ARIA snapshot (a row is credited only
  // when the snapshot lists, with names and states, every node of the roles it speaks to), dialogs, the interactions
  // whose motion the reduced-motion check samples (an empty list declares that none triggers motion), each with the
  // reviewed snapshot taken after it where a control's state changes (4.1.2), and what reflow, text spacing, forced colours and both orientations must keep:
  // content and cue selectors, and functions that return true when they still work.
  states: [
    {
      name: 'shell',
      path: '/',
      setAside: PREVIEW_ASIDE,
      setup: settled,
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        ...pointsColumn('Route 1 (0 points)'),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Play" [disabled]',
        '    - button "Skip to end"',
        '    - text: Timeline 0:00',
        '    - slider "Timeline"',
        '    - text: 0:02',
        `  - paragraph: ${NOTHING_TO_PLAY}`,
        // CORE-12 stage 3: the scene panel, as the page reads it here (sceneColumn).
        ...sceneColumn(),
        '  - status',
      ].join('\n'),
      dialogs: [{ name: 'help', opener: HELP }],
      interactions: [
        { name: 'focus the preview', run: async ({ page }) => { await page.locator(PREVIEW).focus(); } },
        { name: 'open help', run: async ({ page }) => { await helpButton(page).click(); await helpDialog(page).waitFor(); }, snapshot: helpOpen(true) },
        {
          name: 'turn single-key shortcuts off',
          run: async ({ page }) => { await helpButton(page).click(); await singleKeys(page).click(); },
          snapshot: helpOpen(false),
        },
        // The skips change no control's state: Play stays disabled, so no snapshot after them.
        { name: 'skip to start by its button', run: async ({ page }) => { await page.locator(SKIP_START).click(); } },
        { name: 'skip to end by its button', run: async ({ page }) => { await page.locator(SKIP_END).click(); } },
        // A key on the timeline moves its thumb: Carbon's slider draws no motion of its own for a key beyond the knob's.
        { name: 'move the timeline by a key', run: async ({ page }) => { await page.locator(TIMELINE).focus(); await page.keyboard.press('Shift+ArrowRight'); } },
      ],
      keeps: {
        content: ['h1', 'main p', PREVIEW, REASON, ...panelContent(false)],
        // CORE-12 stage 3: the scene panel's content (panelContent), and the switch's state word inked (PANEL_WORD).
        cues: [PANEL_WORD],
        functions: [
          // CORE-12 stage 3: the scene panel under this adaptation (panelKept): each control the state shows, by its id,
          // seen and worked by its keys, and the switch's two states told apart as drawn.
          { name: "the scene panel: each control seen and worked by its keys, the switch's two states told apart as drawn", run: ({ page }) => panelKept(page, PANEL_AT_REST) },
          { name: 'focus the preview', run: async ({ page }) => { await page.locator(PREVIEW).focus(); return focusOn(page, PREVIEW); } },
          // Help is closed again after, so the page is left as found (the forced-colours test counts stateful controls next).
          { name: 'open help', run: async ({ page }) => { await helpButton(page).click(); const shown = await helpDialog(page).isVisible(); await page.keyboard.press('Escape'); return shown && backOnHelp(page); } },
          // Every word of Help reachable by scrolling its region, in both switch states, here and at a doubled root font.
          { name: "help's words reachable", run: ({ page }) => helpWordsReachable(page) },
          // Codex round 4, finding 3: where a dragged route will land is shown under every adaptation, forced colours
          // (which drop the box-shadow that marks it elsewhere) among them. Round 5, finding 4: on the edge the route
          // will stand against, for a move each way. The journeys' project with a second route opened; Route 2's row
          // dragged by the mouse onto Route 1's upper quarter and held: Route 1's row is the destination, its top edge
          // drawn at 3:1 against the row in at least half its columns and its bottom edge in under a tenth
          // (dropCueShown); then Route 1's onto Route 2's lower quarter: Route 2's bottom edge drawn, its top plain.
          // Each press is carried outside the list and released there, so nothing moves. Planted faults (kept outside
          // the code) turn it red alone: the forced-colours rule for the destination left out; the line on the top
          // edge for a move down.
          { name: 'show where a dragged route lands', run: async ({ page }) => {
            if (!(await openTwoRoutes(page))) throw new Error('the project with a second route did not open');
            const away = await centreOf(page.getByRole('heading', { name: 'Points', level: 2 }));
            // No text drag from a route row (CI's Linux run): the browser's drag of a selection there cancels the
            // pointer, and with it the route's drag, so a row neither starts a native drag nor selects text.
            const handle = await page.locator(ROUTE_OPTION).first().evaluate((e) => ({ kept: e.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true })), select: getComputedStyle(e).userSelect }));
            if (handle.kept || handle.select !== 'none') throw new Error(`a route row ${handle.kept ? 'starts a native drag' : 'cancels a native drag'}, user-select ${handle.select}`);
            const bad = [];
            for (const way of ['up', 'down']) {
              const cue = await dropCueShown(page, way);
              await page.mouse.move(away.x, away.y, { steps: 4 });
              await page.mouse.up();
              if (!cue.lands || cue.shown.on * 2 < cue.shown.of || cue.other.on * 10 >= cue.other.of) bad.push(`${way} ${cue.where}; a move ${way}: the destination ${cue.lands ? 'marked' : 'not marked'} on its ${cue.edge} edge, that edge at 3:1 in ${cue.shown.on} of ${cue.shown.of} columns, the other in ${cue.other.on} of ${cue.other.of}`);
            }
            if (bad.length) throw new Error(bad.join('; '));
            return (await routeRows(page)).join() === TWO_ROUTES.join();
          } },
          { name: 'skip to start by its button', run: async ({ page }) => { await page.locator(SKIP_START).click(); return (await said(page)) === SKIPPED_TO_START; } },
          { name: 'skip to end by its button', run: async ({ page }) => { await page.locator(SKIP_END).click(); return (await said(page)) === SKIPPED_TO_END; } },
          { name: 'move the timeline by a key', run: async ({ page }) => { await page.locator(SKIP_START).click(); await page.locator(TIMELINE).focus(); await page.keyboard.press('Shift+ArrowRight'); return (await atNow(page)).now === 4; } },
        ],
      },
    },
    {
      // Open's refusal showing, for a text file whose name is 60 characters with no spaces (stage 6, brief 80): its
      // title and io's sentence wrap inside the page at 320 px, nothing cut and no sideways scroll (1.4.10, reflow),
      // and, at the pack's 1280 by 800 (its focus walk's size, keyboard.spec.ts), no control that takes focus is covered
      // by it (2.4.12, focus). The name breaks anywhere (frameLook.css). The focus walk at 320 px (Codex on brief 81) is
      // a keep below (brief 96): no journey may credit 2.4.12 (it lists only the pack's focus method, and a journey's
      // method must be j- or keyboard, tools/a11y-run.mjs), so it is kept under each adaptation where the state's keeps are.
      name: 'refused-long-name',
      path: '/',
      setAside: PREVIEW_ASIDE,
      // The choice leaves focus on "Open project" (the claim: refused-close-returns-focus); the pack's walk Tabs on from
      // wherever focus stands and stops when it leaves the page, so from there it never comes back to Open (6 of 7,
      // brief 81). A press on the banner's blank corner puts the Tab starting point at the document's start, where the
      // other state's walk starts; a blur would not (Chromium keeps the starting point on Open). Nothing is hidden by it:
      // every control is still reached by Tab alone, Open first.
      setup: async ({ page }) => { await settled({ page }); await choose(page, LONG_TEXT_FILE); await alerts(page).waitFor(); await page.mouse.click(1, 1); },
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        '  - alert:',
        '    - img "Error"',
        `    - text: Could not open ${LONG_NAME} ${NOT_A_PROJECT}`,
        '    - button "Close"',
        ...pointsColumn('Route 1 (0 points)'),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Play" [disabled]',
        '    - button "Skip to end"',
        '    - text: Timeline 0:00',
        '    - slider "Timeline"',
        '    - text: 0:02',
        `  - paragraph: ${NOTHING_TO_PLAY}`,
        // CORE-12 stage 3: the scene panel, as the page reads it here (sceneColumn).
        ...sceneColumn(),
        '  - status',
      ].join('\n'),
      dialogs: [],
      // Nothing here draws motion: the notice stands until it is closed. Choosing the route is the one state change
      // (CORE-12 stage 1): its row reads as selected and the points list offers Add point, as reviewed below.
      interactions: [
        {
          name: 'choose the route by a click',
          run: async ({ page }) => { await page.locator(ROUTE_OPTION).first().click(); },
          snapshot: [
            '- main:', '  - region "Points":', '    - listbox "Routes":',
            '      - option "Route 1 (0 points)" [selected]', '    - button "Move route up" [disabled]',
            '    - button "Move route down" [disabled]', `    - paragraph: ${ONE_ROUTE}`,
            '    - heading "Points" [level=3]', '    - button "Add point"', '  - group "Playback":',
            '    - button "Play" [disabled]', ...sceneStated(false, '  ', {})].join('\n'),
        },
      ],
      keeps: {
        content: ['[role=alert] .cds--inline-notification__title', '[role=alert] .cds--inline-notification__subtitle', ...panelContent(false)],
        // CORE-12 stage 3: the scene panel's content (panelContent), and the switch's state word inked (PANEL_WORD).
        cues: [PANEL_WORD],
        functions: [
          // CORE-12 stage 3: the scene panel under this adaptation (panelKept): each control the state shows, by its id,
          // seen and worked by its keys, and the switch's two states told apart as drawn.
          { name: "the scene panel: each control seen and worked by its keys, the switch's two states told apart as drawn", run: ({ page }) => panelKept(page, PANEL_AT_REST) },
          // DEF-102: Open's refusal's ink: words 7:1, icon and left edge 3:1, Close's cross and ring 3:1 on the box; with colours
          // forced the same in a light and a dark scheme, and its outline (openNoticeInk). Before the notice is closed below.
          { name: "Open's refusal: words at 7:1, icon, left edge, Close's cross and ring at 3:1; forced, in a light and a dark scheme, the same and its outline", run: ({ page }) => openNoticeInk(page) },
          { name: 'close the notice', run: async ({ page }) => { await alerts(page).getByRole('button', { name: 'Close' }).click(); return (await alerts(page).count()) === 0 && focusOn(page, OPEN); } },
          // With the notice showing, the window 320 px wide (put back after): Tab from the document's start through every
          // control, eight by name and in order, and at each the pack's grid of hit tests across the focused control
          // (focusStep in helpers.ts, its 2.4.12 evidence), each finding the control, a part of it or an ancestor. Three
          // differences from the pack's measure, ruled by orchestrator 28 (CONTINUE-83, B) for this keep only, since at
          // 320 px a control flush with the window's edge, or a pixel or two under the fold, finds nothing there:
          // (i) after each Tab the control's box is read against the window first, and more than 1 px of it outside the
          // window is its own failure, "outside the window after Tab" (nothing here scrolls it in); (ii) only grid points
          // at least 1 px inside the window on every side are sampled, and the record counts those at the edge, not
          // sampled; (iii) a sampled point that finds nothing, or anything but the control, a part of it or an ancestor,
          // fails, naming what covered it. The notice must still be showing at the end. Throws what it saw.
          {
            name: 'walk the seventeen controls at 320 px with the notice showing, none outside the window or covered in any part',
            run: async ({ page }) => {
              const size = page.viewportSize();
              try {
                await page.setViewportSize({ width: 320, height: size.height });
                const key = page.context().browser()?.browserType().name() === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'; // the pack's tabKey
                // CORE-12 (sub-chat 256): the route list's one row joined the walk, after the notice's Close and before the
                // preview, where the Points region stands; it is held to the same window and cover tests as the rest.
                // CORE-12 stage 3: the scene panel's nine controls at rest joined the walk, after the timeline, each held to the
                // same window and cover tests as the rest, by its name and by its id (ids, each focused element's own id).
                const seven = ['Open project', 'Help', 'Close', 'Route 1 (0 points)', 'Route animation preview', 'Skip to start', 'Skip to end', 'Timeline', ...PANEL.filter((c) => !c.fixed).map((c) => c.label)];
                const walked = [], problems = [], edges = [], ids = [];
                for (let i = 0; i < 20; i++) {
                  await page.keyboard.press(key);
                  const at = await page.evaluate(() => {
                    const e = document.activeElement;
                    if (!e || e === document.body) return null;
                    const r = e.getBoundingClientRect(), W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
                    const out = Math.max(0, -r.left, r.right - W, -r.top, r.bottom - H);
                    const step = Math.max(2, Math.sqrt((r.width * r.height) / 1600));
                    const points = [];
                    for (let x = r.x + 0.5; x < r.x + r.width; x += step) for (let y = r.y + 0.5; y < r.y + r.height; y += step) points.push([x, y]);
                    for (const [x, y] of [[r.x + r.width - 0.5, r.y + 0.5], [r.x + 0.5, r.y + r.height - 0.5], [r.x + r.width - 0.5, r.y + r.height - 0.5]]) points.push([x, y]);
                    const inside = points.filter(([x, y]) => x >= 1 && x <= W - 1 && y >= 1 && y <= H - 1);
                    const misses = inside.filter(([x, y]) => { const h = document.elementFromPoint(x, y); return !(h && (h === e || e.contains(h) || h.contains(e))); });
                    const by = misses.map(([x, y]) => document.elementFromPoint(x, y)).map((h) => (!h ? 'nothing' : h.closest('[role=alert]') ? 'the alert' : h.tagName.toLowerCase()));
                    return { out: Math.round(out * 100) / 100, misses: misses.length, of: inside.length, edge: points.length - inside.length, by: [...new Set(by)], id: e.id };
                  });
                  if (!at) break;
                  const name = /"([^"]*)"/.exec(await page.locator(':focus').ariaSnapshot())?.[1] ?? '?';
                  if (walked.length && name === walked[0]) break;
                  walked.push(name);
                  ids.push(at.id);
                  if (at.out > 1) problems.push(`${name} ${at.out} px outside the window after Tab`);
                  if (at.misses) problems.push(`${name} covered at ${at.misses}/${at.of} sampled points by ${at.by.join(', ')}`);
                  if (at.edge) edges.push(`${name} ${at.edge}`);
                }
                if (JSON.stringify(walked) !== JSON.stringify(seven)) throw new Error(`walked ${walked.join(', ')}`);
                if (JSON.stringify(ids.slice(8)) !== JSON.stringify(PANEL_AT_REST)) throw new Error(`the panel's controls walked by id ${ids.slice(8).map((i) => `#${i}`).join(', ')}, not ${PANEL_AT_REST.map((i) => `#${i}`).join(', ')}`);
                if (problems.length) throw new Error(`${problems.join('; ')} (at the edge, not sampled: ${edges.join(', ') || 'none'})`);
                if (!(await alerts(page).isVisible())) throw new Error('the notice was gone');
                console.log(`focus walk at 320 px: ${walked.length} walked, none outside the window or covered; at the edge, not sampled: ${edges.join(', ') || 'none'}`);
                return true;
              } finally {
                await page.setViewportSize(size);
              }
            },
          },
        ],
      },
    },
    {
      // CORE-06 (brief 109, ruling 11; built by brief 113): the pen has drawn. On the plain background (no picture), two
      // taps on nothing: two points and one line, the second point selected. The setup waits for the frame itself, never
      // on the page having settled alone: the canvas at its box's size, two frames drawn after each tap, and the canvas
      // then holding what it did not hold before the taps (it throws if not). A press on the banner's blank corner then
      // puts the Tab starting point at the document's start, as refused-long-name's does; it is not on the canvas. Last,
      // it waits until no transition runs on the page, for the final state only. Brief 114 (Codex line 23) measured
      // Play during its enabling transition: Carbon faded its background over 70 ms under text already white, 1.71:1 at
      // worst (the 6.10:1 brief 113 met was one frame of it); the theme no longer fades Play's background, and the
      // setup throws if Play's transition names its background again, so the frames before the wait are held to 7:1.
      name: 'pen-drawn',
      path: '/',
      setAside: PEN_DRAWN_ASIDE,
      // CORE-12 stage 4: with a route selected the route panel shows its seventeen stateful controls (its swatches,
      // Show lead), and the state-cue check opens this slow state afresh for each, past the pack's 60 s a test (the
      // forced-colours and contrast tests timed out at 1.0m, PROBE-280/a11y-baseline.log). The check looks here at
      // everything it looked at before the route panel was mounted, the page but the route panel's sections; those are
      // measured in the route-panel-* states, each opening a light state.
      cuesRoot: ROUTE_ELSEWHERE,
      setup: async ({ page }) => {
        await settled({ page });
        if (!(await sizeSettled(page))) throw new Error('the canvas was not its box times the ratio');
        await twoFrames(page);
        const empty = await pixels(page);
        // CORE-12 (sub-chat 256): the preview is brought into view and its box read before each tap, as a person
        // scrolls to it and aims where it stands now. Where the Points region stands above the preview (320 px wide,
        // portrait), the first tap adds a route row and its first point's row and the preview moves down, at 320 by
        // 640 below the window; a box read once put the second tap off the canvas. The page goes back to its top after.
        for (const [fx, fy] of TAPS) {
          await page.locator(PREVIEW).scrollIntoViewIfNeeded();
          const box = await page.locator(PREVIEW).boundingBox();
          await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
          await twoFrames(page);
        }
        if ((await pixels(page)).hash === empty.hash) throw new Error('two taps on the preview drew nothing');
        await page.evaluate(() => window.scrollTo(0, 0));
        const fades = await page.locator('#play-pause').evaluate((el) => getComputedStyle(el).transitionProperty);
        if (/\b(all|background(-color)?)\b/.test(fades)) throw new Error(`Play's background fades as it is enabled (${fades})`);
        await page.mouse.click(1, 1);
        // Play has just been enabled: the final state is measured once the page's transitions have ended.
        await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
        // The taps' "Point added" (brief 134, ruling CV; D263, D268) holds the status region for its two seconds: the
        // state is the editor at rest, its status empty, as the snapshot below has it. Measured (brief 134): without this
        // wait the status still read "Point added" as the set-up ended, and the snapshot (a partial match) passed anyway.
        if (!(await page.waitForFunction((s) => (document.querySelector(s)?.textContent ?? '') === '', STATUS, { timeout: 6000 }).then(() => true, () => false))) throw new Error('the status region did not come back to empty after the taps');
      },
      // Reviewed (brief 113): as the shell's, but two points joined by a line make a route that plays, so Play is
      // enabled, the reason it was not is gone, and the timeline runs to the route's length (0:04).
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        ...pointsColumn('Route 1 (2 points)', {
          selected: true, points: [['Stop 1', false], ['Stop 2', true]], off: [false, true],
        }),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Play"',
        '    - button "Skip to end"',
        '    - text: Timeline 0:00',
        '    - slider "Timeline"',
        '    - text: 0:04',
        // CORE-12 stage 3: the scene panel, as the page reads it here (sceneColumn).
        ...sceneColumn(false, {}, ['Stop 2', newStopTokens()]),
        '  - status',
      ].join('\n'),
      dialogs: [],
      // Nothing here draws motion: the points stand until they are edited. "open point menu" (brief 141, FF; Codex list
      // line 18): a right-click on the first point opens "Point actions"; its reviewed snapshot is the catalogue's
      // evidence for 4.1.2 for the menu (each item's role, name and state). No axe runs on the open menu (a menu-open
      // state would add 14 tests a run, and the menu closes on Tab and blur inside three of them); the reduced-motion
      // test now samples this interaction too.
      interactions: [
        {
          name: 'open point menu',
          run: async ({ page }) => {
            const box = await page.locator(PREVIEW).boundingBox();
            const [fx, fy] = TAPS[0];
            await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy, { button: 'right' });
            await page.locator('[role=menu]').waitFor();
          },
          snapshot: POINT_MENU_OPEN,
        },
      ],
      keeps: {
        content: [PREVIEW, ...panelContent(false)],
        // CORE-12 stage 3: the scene panel's content (panelContent), and the switch's state word inked (PANEL_WORD).
        cues: [PANEL_WORD],
        functions: [
          // CORE-12 stage 3: the scene panel under this adaptation (panelKept): each control the state shows, by its id,
          // seen and worked by its keys, and the switch's two states told apart as drawn.
          { name: "the scene panel: each control seen and worked by its keys, the switch's two states told apart as drawn", run: ({ page }) => panelKept(page, PANEL_AT_REST) },
          // Brief 114 (Codex line 24): each mark read where only it draws, at the route's end (marksDrawn).
          { name: 'at the route\'s end, both points and their line are drawn where tapped', run: async ({ page }) => { const m = await marksDrawn(page); return m.first && m.second && m.line; } },
          // CORE-12 stage 1, Codex round 2 (findings 2 and 3): a long unbroken label wraps; a swipe on a point row scrolls.
          { name: 'a stop\'s label of 600 characters with no space wraps inside the Points column', run: ({ page }) => longLabelWraps(page) },
          { name: 'a swipe that starts on a point row scrolls the page', run: ({ page }) => swipeFromPointRow(page) },
        ],
      },
    },
    {
      // STACK-08 stage 2b part 1 (brief 166; Joe's decisions of 27 Nov, before CORE-07): a project file opened, its
      // route shown. From the settled page, "Open project" and two-stops.zip chosen (the fixture the journeys open: the
      // golden's two stops and their line, no picture); "Project opened" said, then the status region quiet again; two
      // frames drawn. The project opens at its end (D251), so the setup throws unless the timeline then reads 1000
      // "0:06 of 0:06" and Play is enabled. A press on the banner's blank corner then puts the Tab starting point at
      // the document's start, as refused-long-name's and pen-drawn's do (the choice leaves focus on "Open project", and
      // the pack's walk Tabs on from wherever focus stands). Last, as pen-drawn's, it waits until no transition runs
      // (Play has just been enabled), for the final state only.
      name: 'project-open',
      path: '/',
      // PREVIEW_ASIDE as the shell's, its reason unchanged: here the canvas draws the opened project's route in the
      // project's own colours (no picture in this file), with the editor's own marks on the same canvas, and neither
      // is measured yet (pen-drawn's measure reads the default settings' marks only, which a file need not use).
      setAside: PREVIEW_ASIDE,
      setup: async ({ page }) => {
        await settled({ page });
        if (!(await choose(page, await projectFile()))) throw new Error('a press on "Open project" opened no file chooser');
        if (!(await saysOpened(page))) throw new Error(`the status region never said "${OPENED}"`);
        if (!(await quiet(page))) throw new Error(`the status region did not come back to empty after "${OPENED}"`);
        await twoFrames(page);
        const at = await atNow(page);
        if (at.now !== 1000 || at.text !== '0:06 of 0:06') throw new Error(`the opened project's timeline read ${at.now} "${at.text}", not 1000 "0:06 of 0:06"`);
        if (await page.locator(PLAY).isDisabled()) throw new Error('Play was disabled with a project open');
        await page.mouse.click(1, 1);
        await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
      },
      // Reviewed (brief 166), each line against the page with two-stops.zip open, read from the run's own tree
      // (PROBE-166/run-discovery.txt): the banner and the preview as the shell's; Play enabled (no [disabled]), since
      // the opened route plays; the timeline at the route's end, as the file opens (D251): "Timeline 0:06" now and 0:06
      // its length (the golden's two stops, Hold at end counted; an empty page's is 0:02); no paragraph of the reason
      // Play was disabled (NOTHING_TO_PLAY is gone); and the status region empty, "Project opened" having passed.
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        ...pointsColumn('Route 1 (2 points)'),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Play"',
        '    - button "Skip to end"',
        '    - text: Timeline 0:06',
        '    - slider "Timeline"',
        '    - text: 0:06',
        // CORE-12 stage 3: the scene panel, as the page reads it here (sceneColumn).
        ...sceneColumn(),
        '  - status',
      ].join('\n'),
      dialogs: [{ name: 'help', opener: HELP }],
      // The play bar's skips and a timeline key, as the shell's; none starts motion (Play is not pressed): each moves
      // the playhead at once. They change no control's state (Play stays "Play" and enabled, nothing is pressed or
      // expanded), so no snapshot after them.
      interactions: [
        { name: 'focus the preview', run: async ({ page }) => { await page.locator(PREVIEW).focus(); } },
        { name: 'skip to start by its button', run: async ({ page }) => { await page.locator(SKIP_START).click(); } },
        { name: 'skip to end by its button', run: async ({ page }) => { await page.locator(SKIP_END).click(); } },
        { name: 'move the timeline by a key', run: async ({ page }) => { await page.locator(SKIP_START).click(); await page.locator(TIMELINE).focus(); await page.keyboard.press('Shift+ArrowRight'); } },
        // CORE-12 stage 1: choosing the opened route selects its row and lists its two stops, none selected.
        {
          name: 'choose the route by a click',
          run: async ({ page }) => { await page.locator(ROUTE_OPTION).first().click(); },
          snapshot: [
            '- main:', '  - region "Points":', '    - listbox "Routes":',
            '      - option "Route 1 (2 points)" [selected]', '    - button "Move route up" [disabled]',
            '    - button "Move route down" [disabled]', `    - paragraph: ${ONE_ROUTE}`, '    - listbox "Points":',
            '      - option "Stop 1"', '      - option "Stop 2"',
            // CORE-12 stage 6: the point buttons, both off with no point chosen (PROBE-295/trees.txt).
            '    - button "Move point up" [disabled]', '    - button "Move point down" [disabled]',
            ...sceneStated(false, '  ', {})].join('\n'),
        },
      ],
      keeps: {
        content: ['h1', PREVIEW, ...panelContent(false)],
        // CORE-12 stage 3: the scene panel's content (panelContent), and the switch's state word inked (PANEL_WORD).
        cues: [PANEL_WORD],
        functions: [
          // CORE-12 stage 3: no panelKept here (its keys and the switch's two states). The orientation test opens the state
          // afresh for each function in both orientations: with it, orientation took 50.9 s on project-open and 56.0 s on
          // playing (g4-mid1, of the pack's 60 s). Here the nine controls at rest are only seen (panelSeen, no keys), added to 'focus the preview' below,
          // which costs no opening of its own; and kept as content and cue, and read whole by the snapshot.
          // The opened route is still there and operable: Play enabled, and at the route's end the timeline reads the
          // opened file's length, "0:06 of 0:06" (an empty page reads 0:02). The skips' keeps wait (up to 3 s) for the
          // timeline's value and words and the status's words, which follow the press (read at once, they had not
          // all moved: PROBE-166's runs), and throw what they read if not.
          { name: 'the opened route: Play enabled, the timeline 0:06 long', run: async ({ page }) => { await page.locator(SKIP_END).click(); return (await timelineReads(page, 1000, '0:06 of 0:06')) && !(await page.locator(PLAY).isDisabled()); } },
          // Brief 167 (Codex list line 11): the opened route itself, drawn on the canvas at its end (routeShown).
          { name: 'the opened route drawn on the canvas at its end', run: async ({ page }) => { await page.locator(SKIP_END).click(); return (await timelineReads(page, 1000, '0:06 of 0:06')) && routeShown(page); } },
          { name: "focus the preview, and the scene panel's nine controls seen", run: async ({ page }) => { await page.locator(PREVIEW).focus(); return (await focusOn(page, PREVIEW)) && panelSeenOk(page, PANEL_AT_REST); } },
          { name: 'skip to start by its button', run: async ({ page }) => { await page.locator(SKIP_START).click(); return skipped(page, 0, '0:00 of 0:06', SKIPPED_TO_START); } },
          { name: 'skip to end by its button', run: async ({ page }) => { await page.locator(SKIP_START).click(); await page.locator(SKIP_END).click(); return skipped(page, 1000, '0:06 of 0:06', SKIPPED_TO_END); } },
          // From the start, Shift+ArrowRight moves the thumb to 4 (of 1000), as the shell's: 24 ms of 6 s, "0:00".
          { name: 'move the timeline by a key', run: async ({ page }) => { await page.locator(SKIP_START).click(); await page.locator(TIMELINE).focus(); await page.keyboard.press('Shift+ArrowRight'); return timelineReads(page, 4, '0:00 of 0:06'); } },
        ],
      },
    },
    {
      // Brief 168 (stage 2b part 2): playback running. long.zip (20:00, the golden's route on a fixed twenty-minute
      // clock) so that it runs through every check the state is opened for and never ends inside one; opened, it
      // waits at its end, and Play there restarts it from 0 (DEF-62). Each opening starts a new playing.
      // Reduced motion (2.3.3) and 2.2.2: the reduced-motion check samples only CSS transitions and Web Animations
      // (none here: document.getAnimations() reads 0 while it plays, PROBE-168/discover); the playback is drawn by
      // script on the canvas, which that check does not see, so its result on this state says nothing of the
      // playback and nothing is claimed for 2.3.3 from it. The playback starts only on the user's press of Play
      // (moving-content: never by itself) and Pause stops it (the keep below). Measured (PROBE-168/discover): the
      // canvas changes only in the first 2 s or so of a playing (the golden's line drawn) and then holds while the
      // words run on; Help, focus on the preview, a timeline key, 320 px wide and forced colours leave it playing;
      // Pause, Skip to start and Skip to end stop it.
      name: 'playing',
      path: '/',
      // PREVIEW_ASIDE as project-open's, its reason unchanged: the canvas draws the opened route as it plays.
      setAside: PREVIEW_ASIDE,
      setup: async ({ page }) => {
        await settled({ page });
        if (!(await choose(page, await projectFile(undefined, false, true)))) throw new Error('a press on "Open project" opened no file chooser');
        if (!(await saysOpened(page))) throw new Error(`the status region never said "${OPENED}"`);
        if (!(await quiet(page))) throw new Error(`the status region did not come back to empty after "${OPENED}"`);
        await twoFrames(page);
        const at = await atNow(page);
        if (at.now !== 1000 || at.text !== '20:00 of 20:00') throw new Error(`the opened project's timeline read ${at.now} "${at.text}", not 1000 "20:00 of 20:00"`);
        await page.locator(PLAY).click();
        if (!(await comesToWords(page, PLAYING))) throw new Error(`the status region never said "${PLAYING}" after Play`);
        if (!(await quiet(page))) throw new Error(`the status region did not come back to empty after "${PLAYING}"`);
        await page.mouse.click(1, 1);
        // Play at the end restarts from 0:00; the setup ends about 4 s after opening and about 2 s after Play (each of the
        // two messages holds 2 s), when the words read about 0:02 (PROBE-168/discover/run3.txt); the check asks 1 s or more.
        // Read at once, not waited for a rise (each opening counts: see the interactions).
        const on = await atNow(page), button = (await page.locator(PLAY).textContent())?.trim();
        if (!(secondsIn(on.text) >= 1) || button !== 'Pause') throw new Error(`playback was not running as the setup ended: the timeline read ${on.now} "${on.text}", the button "${button}"`);
        await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 3000 });
      },
      // Reviewed (brief 168), each line against the page with long.zip playing, read from a run's own tree
      // (PROBE-168/discover/run1.txt, then the state's runs): the banner and the preview as project-open's; the play
      // button named "Pause" (the same button, renamed while it plays: play-and-pause's journey); the time shown
      // beside the timeline runs on, so it is pinned by its form alone (/Timeline m:ss/; a text line, which the cover
      // does not count); the slider named "Timeline" (no value in the tree); the length 20:00, which does not move; and
      // the status region empty, "Playing animation" having passed (the setup waits for it).
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        ...pointsColumn('Route 1 (2 points)'),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Pause"',
        '    - button "Skip to end"',
        '    - text: /Timeline \\d+:\\d\\d/',
        '    - slider "Timeline"',
        '    - text: 20:00',
        // CORE-12 stage 3: the scene panel, as the page reads it here (sceneColumn).
        ...sceneColumn(true),
        '  - status',
      ].join('\n'),
      // Help opens while it plays, as the shell's; the playback runs on behind it and after it closes (measured,
      // PROBE-168/discover/run1.txt: 0:05 to 0:08 with Help open).
      dialogs: [{ name: 'help', opener: HELP }],
      // Pause and Skip to start stop the playback, the button back to "Play" (a control's name changed, so each has its
      // snapshot after); a timeline key leaves it playing (it moves the playhead on at once, by 4 thousandths, and the
      // playing goes on from there), so no snapshot after it. Three, not every control: the reduced-motion check opens
      // the state afresh twice for each (2 x (1 + 3) openings of about 5.5 s, the two status messages' 4 s in each),
      // inside the pack's 60 s a test. Measured and left out (PROBE-168/discover/run2.txt): Skip to end stops it as
      // Skip to start does; focus on the preview leaves it playing and changes nothing.
      interactions: [
        { name: 'pause by its button', run: async ({ page }) => { await page.locator(PLAY).click(); }, snapshot: '- main:\n  - region "Points":\n    - button "Move route up" [disabled]\n    - button "Move route down" [disabled]\n  - group "Playback":\n    - button "Skip to start"\n    - button "Play"\n    - button "Skip to end"' + ['', ...sceneStated(true, '  ')].join('\n') },
        { name: 'skip to start by its button', run: async ({ page }) => { await page.locator(SKIP_START).click(); }, snapshot: '- main:\n  - region "Points":\n    - button "Move route up" [disabled]\n    - button "Move route down" [disabled]\n  - group "Playback":\n    - button "Skip to start"\n    - button "Play"\n    - button "Skip to end"' + ['', ...sceneStated(true, '  ')].join('\n') },
        { name: 'move the timeline by a key', run: async ({ page }) => { await page.locator(TIMELINE).focus(); await page.keyboard.press('Shift+ArrowRight'); } },
      ],
      keeps: {
        content: ['h1', PREVIEW, ...panelContent(true)],
        // CORE-12 stage 3: the scene panel's content (panelContent), and the switch's state word inked (PANEL_WORD).
        cues: [PANEL_WORD],
        functions: [
          // CORE-12 stage 3: no panelKept here (its keys and the switch's two states). The orientation test opens the state
          // afresh for each function in both orientations: with it, orientation took 50.9 s on project-open and 56.0 s on
          // playing (g4-mid1, of the pack's 60 s). Here the ten controls, the Fixed length field among them, are only seen (panelSeen, no keys), added to 'pause stops the playback' below,
          // which costs no opening of its own; and kept as content and cue, and read whole by the snapshot.
          // Under each adaptation that runs the keeps (reflow, text spacing, forced colours, both orientations) the opened
          // route is drawn on the canvas as it plays (routePlaying: the playing's first
          // 2 s draw the golden's line, which then holds while the words run on, PROBE-168/discover/run1.txt) and the
          // playback still runs (the seconds in the timeline's words rising, "Pause" shown); and Pause stops it
          // ("Animation paused" said, "Play" shown, the value and words still for 2.5 s). Two, not more: orientation
          // opens the state afresh for each function in both orientations, inside the pack's 60 s a test.
          { name: 'the route drawn on the canvas, and the playback still runs', run: async ({ page }) => (await routePlaying(page)) && playingOn(page) },
          { name: "pause stops the playback, and the scene panel's ten controls seen", run: async ({ page }) => (await pausedStill(page)) && panelSeenOk(page, PANEL.map((p) => p.id)) },
        ],
      },
    },
    {
      // CORE-09 stage 3 (hand-over 274, item 6): the recovery offer, two saved sessions offered as the page opens
      // (`offered`): the restorable one with Restore, Keep for later and Discard, the kept one with its words and Keep
      // for later and Discard. The offer is a region, not a dialog: the editor stays usable beside it, and the page
      // takes no focus as it shows (the journey the-offer-by-keyboard reads that).
      name: 'recovery-offered',
      path: '/',
      setAside: PREVIEW_ASIDE,
      setup: offered,
      // CORE-09 stage 3: reviewed against the page (PROBE-275, probe-offer-1, 10 Dec 2026): the shell's tree, with the region "Saved
      // sessions" first in main, before the Points region (the frame's notice place); its heading at level 2 under the
      // banner's h1, as the Points, Preview, Settings and Export regions' are; the intro, then a list of two rows, each
      // named by when it was saved, the kept one with recovery's words, each with its buttons by their visible words.
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        ...offerRegion([0, 1]),
        ...pointsColumn('Route 1 (0 points)'),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Play" [disabled]',
        '    - button "Skip to end"',
        '    - text: Timeline 0:00',
        '    - slider "Timeline"',
        '    - text: 0:02',
        `  - paragraph: ${NOTHING_TO_PLAY}`,
        ...sceneColumn(),
        '  - status',
      ].join('\n'),
      // CORE-09 stage 3: Discard's question, from the restorable row's Discard: Enter opens it with focus inside, Escape closes it and
      // gives focus back to that Discard (the kit's Dialog).
      dialogs: [{ name: 'discard question', opener: offerButton(1, OFFER_SAYS.discard), dialog: OFFER_QUESTION }],
      // CORE-09 stage 3: each answer, from a fresh open, and the page after it as reviewed (PROBE-275, probe-offer-2 to 4): the rows that
      // stay, with the scene panel's and the Points region's stated nodes (sceneStated, pointsColumn). After Restore the
      // golden is in the editor: one route of two points, Play on, the timeline at its end, 0:06. "Look again" is
      // offered only after a listing the browser refused: the run asks the storage faults for one at a reload, then
      // presses it; the reduced-motion check's recorder does not outlive that reload, so for this one interaction it
      // reads only what runs at its samples. The last holds a Restore in hand (every `get` 5 s late): its busy line
      // shown, and every button of the offer read as off.
      interactions: [
        {
          name: 'restore a session by its button',
          run: async ({ page }) => { await page.locator(offerButton(1, OFFER_SAYS.restore)).click(); await page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 1, OFFER, { timeout: 5000 }); },
          snapshot: ['- main:', ...offerRegion([1]), ...pointsColumn('Route 1 (2 points)'), '  - group "Playback":', '    - button "Play"', '    - text: Timeline 0:06', '    - slider "Timeline"', '    - text: 0:06', ...sceneStated(false, '  ')].join('\n'),
        },
        {
          name: 'keep a session for later by its button',
          run: async ({ page }) => { await page.locator(offerButton(1, OFFER_SAYS.keep)).click(); await page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 1, OFFER, { timeout: 5000 }); },
          snapshot: ['- main:', ...offerRegion([1]), ...pointsColumn('Route 1 (0 points)'), '  - group "Playback":', '    - button "Play" [disabled]', ...sceneStated(false, '  ')].join('\n'),
        },
        {
          name: 'discard a session, then cancel',
          run: async ({ page }) => {
            await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
            await page.locator(OFFER_QUESTION).waitFor();
            await page.locator(OFFER_QUESTION).getByRole('button', { name: OFFER_SAYS.cancel, exact: true }).click();
            await page.locator(OFFER_QUESTION).waitFor({ state: 'detached' });
          },
          snapshot: ['- main:', ...offerRegion([0, 1]), ...pointsColumn('Route 1 (0 points)'), '  - group "Playback":', '    - button "Play" [disabled]', ...sceneStated(false, '  ')].join('\n'),
        },
        {
          name: 'discard a session, then discard',
          run: async ({ page }) => {
            await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
            await page.locator(OFFER_QUESTION).waitFor();
            await page.locator(OFFER_QUESTION).getByRole('button', { name: OFFER_SAYS.discard, exact: true }).click();
            await page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 1, OFFER, { timeout: 5000 });
          },
          snapshot: ['- main:', ...offerRegion([1]), ...pointsColumn('Route 1 (0 points)'), '  - group "Playback":', '    - button "Play" [disabled]', ...sceneStated(false, '  ')].join('\n'),
        },
        {
          name: 'look again after a listing the browser refused',
          run: async ({ page }) => {
            await page.evaluate(() => sessionStorage.setItem('a11y-listing-refused', '1'));
            await page.reload();
            await page.getByRole('button', { name: OFFER_SAYS.lookAgain, exact: true }).click();
            await page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 2, OFFER, { timeout: 5000 });
          },
          snapshot: ['- main:', ...offerRegion([0, 1]), ...pointsColumn('Route 1 (0 points)'), '  - group "Playback":', '    - button "Play" [disabled]', ...sceneStated(false, '  ')].join('\n'),
        },
        {
          name: 'restore a session, the answer still in hand',
          run: async ({ page }) => {
            await page.evaluate(() => { window.__a11yLate = 5000; });
            await page.locator(offerButton(1, OFFER_SAYS.restore)).focus();
            await page.keyboard.press('Enter');
            await page.locator(`${OFFER} .cds--inline-loading`).waitFor();
          },
          snapshot: ['- main:', ...offerRegion([0, 1], '  ', true), ...pointsColumn('Route 1 (0 points)'), '  - group "Playback":', '    - button "Play" [disabled]', ...sceneStated(false, '  ')].join('\n'),
        },
      ],
      keeps: {
        // CORE-09 stage 3: the offer's heading, intro, the two rows' names, the kept row's words and the five buttons, beside the shell's.
        content: ['h1', `${OFFER} h2`, `${OFFER} > p`, `${OFFER} li:nth-child(1) p`, `${OFFER} li:nth-child(2) p`, `${OFFER} li:nth-child(2) p + p`,
          offerButton(1, OFFER_SAYS.restore), offerButton(1, OFFER_SAYS.keep), offerButton(1, OFFER_SAYS.discard), offerButton(2, OFFER_SAYS.keep), offerButton(2, OFFER_SAYS.discard),
          PREVIEW, ...panelContent(false)],
        cues: [PANEL_WORD],
        functions: [
          // CORE-09 stage 3: the region's name, by its heading at level 2.
          { name: 'the offer is the region "Saved sessions", named by its heading at level 2', run: async ({ page }) => { const region = page.getByRole('region', { name: OFFER_SAYS.title, exact: true }); return (await region.count()) === 1 && region.getByRole('heading', { name: OFFER_SAYS.title, level: 2, exact: true }).isVisible(); } },
          // CORE-09 stage 3: OFFER_WORDS as the page shows them: the heading, the intro, each row's name (and the kept one's words), each
          // button's word, each button described by its row's name.
          {
            name: "the offer's words, each button described by its row's name",
            run: async ({ page }) => {
              const read = await page.locator(OFFER).evaluate((s) => ({
                heading: s.querySelector('h2')?.textContent ?? '',
                intro: s.querySelector(':scope > p')?.textContent ?? '',
                rows: [...s.querySelectorAll('li')].map((li) => ({
                  words: [...li.querySelectorAll('p')].map((p) => p.textContent ?? ''),
                  buttons: [...li.querySelectorAll('button')].map((b) => ({ word: b.textContent ?? '', by: (b.getAttribute('aria-describedby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ') })),
                })),
              }));
              const buttons = (words, row) => words.map((word) => ({ word, by: OFFER_ROWS[row] }));
              const want = { heading: OFFER_SAYS.title, intro: OFFER_SAYS.intro, rows: [
                { words: [OFFER_ROWS[0]], buttons: buttons([OFFER_SAYS.restore, OFFER_SAYS.keep, OFFER_SAYS.discard], 0) },
                { words: [OFFER_ROWS[1], PICTURES_UNREADABLE], buttons: buttons([OFFER_SAYS.keep, OFFER_SAYS.discard], 1) },
              ] };
              if (JSON.stringify(read) !== JSON.stringify(want)) throw new Error(`the offer read ${JSON.stringify(read).slice(0, 240)}`);
              return true;
            },
          },
          // CORE-09 stage 3 (round 2; round 3, review S1): while an answer is in hand (every read 5 s late, a Restore
          // pressed by Enter, so Restore keeps focus) every button of the offer is aria-disabled and drawn as off
          // (heldLooksOff).
          {
            name: 'while an answer is in hand, every button of the offer reads and looks off',
            run: async ({ page }) => {
              await page.evaluate(() => { window.__a11yLate = 5000; });
              await page.locator(offerButton(1, OFFER_SAYS.restore)).focus();
              await page.keyboard.press('Enter');
              await page.locator(`${OFFER} .cds--inline-loading`).waitFor({ timeout: 3000 });
              return heldLooksOff(page);
            },
          },
        ],
      },
    },
    {
      // CORE-09 stage 3 (round 3, review S2): the offer after a listing the browser refused (the storage faults, at a
      // reload after `offered`): its words and "Look again", so the state's checks (contrast, targets, text blocks,
      // adaptations) reach them. Its snapshot is the offer's region alone (snapshotRoot); the rest of the page is the
      // shell's, read in recovery-offered.
      name: 'recovery-listing-refused',
      path: '/',
      setAside: PREVIEW_ASIDE,
      setup: async ({ page }) => {
        await offered({ page });
        await page.evaluate(() => sessionStorage.setItem('a11y-listing-refused', '1'));
        await page.reload();
        await page.locator('header h1').waitFor();
        await page.evaluate(async () => { void document.body.getBoundingClientRect(); await document.fonts.ready; });
        if (!(await comesToWords(page, OFFER_SAYS.listFailed))) throw new Error(`the status region never said "${OFFER_SAYS.listFailed}"`);
        await page.getByRole('button', { name: OFFER_SAYS.lookAgain, exact: true }).waitFor();
        if (!(await quiet(page))) throw new Error('the status region did not come back to empty after the refused listing');
      },
      snapshotRoot: OFFER,
      snapshot: ['- region "Saved sessions":', '  - heading "Saved sessions" [level=2]', `  - paragraph: ${OFFER_SAYS.listFailed}`, '  - button "Look again"'].join('\n'),
      dialogs: [],
      interactions: [
        {
          name: 'look again by its button',
          run: async ({ page }) => { await page.getByRole('button', { name: OFFER_SAYS.lookAgain, exact: true }).click(); await page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 2, OFFER, { timeout: 5000 }); },
          snapshot: offerRegion([0, 1], '').join('\n'),
        },
      ],
      keeps: {
        content: [`${OFFER} h2`, `${OFFER} > p`, `${OFFER} button`],
        functions: [
          { name: '"Look again" lists the two sessions', run: async ({ page }) => { await page.getByRole('button', { name: OFFER_SAYS.lookAgain, exact: true }).click(); return page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 2, OFFER, { timeout: 5000 }).then(() => true, () => false); } },
        ],
      },
    },
    {
      // CORE-09 stage 3 (round 3, review S2): the offer with an answer in hand: Restore pressed while every
      // read is two minutes late, so its busy line (Carbon's InlineLoading) shows and every button is held off, for the
      // whole of each check. Its snapshot is the offer's region alone (snapshotRoot). Held buttons are aria-disabled, so
      // the contrast check sets their words aside as a disabled widget's (helpers.ts); the busy line's words are measured.
      name: 'recovery-answer-held',
      path: '/',
      setAside: PREVIEW_ASIDE,
      setup: async ({ page }) => {
        await offered({ page });
        await page.evaluate(() => { window.__a11yLate = 120000; });
        // Restore is pressed by the element's own click(), which moves neither focus nor the point Tab starts from, so
        // the state's Tab walk starts, as every state's does, at the page's start (pressed by a key, the walk began
        // at Restore and never reached the three controls before it).
        await page.locator(offerButton(1, OFFER_SAYS.restore)).evaluate((b) => b.click());
        await page.locator(`${OFFER} .cds--inline-loading`).waitFor({ timeout: 3000 });
        await page.waitForTimeout(400);
      },
      snapshotRoot: OFFER,
      // Restore holds the editor until it ends (the owner's answer of 2026-12-10, "Lock editing during Restore"), so no
      // control outside the offer can change here: the state-cue check looks in the offer alone (CORE-09.A30; the
      // owner's "(a) Check only the offer (Recommended)").
      cuesRoot: OFFER,
      snapshot: offerRegion([0, 1], '', true).join('\n'),
      dialogs: [],
      interactions: [
        {
          name: 'press "Keep for later" while the answer is in hand',
          run: async ({ page }) => { await page.locator(offerButton(2, OFFER_SAYS.keep)).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300); },
          snapshot: offerRegion([0, 1], '', true).join('\n'),
        },
      ],
      keeps: {
        content: [`${OFFER} .cds--inline-loading`, `${OFFER} li:nth-child(1) p`, offerButton(1, OFFER_SAYS.restore), offerButton(2, OFFER_SAYS.discard)],
        functions: [
          { name: 'every button of the offer reads and looks off', run: ({ page }) => heldLooksOff(page) },
        ],
      },
    },
    {
      // CORE-09 stage 3 (group 4; hand-over 274, item 6): autosave's notice, standing: the browser's storage refuses every
      // write of the tab's session (`notKept`), one point drawn, its write refused a second later; the notice shows the
      // problem, said once through the status region (the journey autosave-notice-heard-once). The state's own checks
      // reach it: its words' contrast, its icon among the graphics (1.4.11), reflow at 320 px and the root font at 200 %,
      // text spacing, forced colours, both orientations; the keeps below read its words and its ink under each.
      name: 'autosave-refused',
      path: '/',
      setAside: PREVIEW_ASIDE,
      // CORE-12 stage 4: with a route selected the route panel shows its seventeen stateful controls (its swatches,
      // Show lead), and the state-cue check opens this slow state afresh for each, past the pack's 60 s a test (the
      // forced-colours and contrast tests timed out at 1.0m, PROBE-280/a11y-baseline.log). The check looks here at
      // everything it looked at before the route panel was mounted, the page but the route panel's sections; those are
      // measured in the route-panel-* states, each opening a light state.
      cuesRoot: ROUTE_ELSEWHERE,
      setup: notKept,
      // CORE-09 stage 3 (group 4): reviewed against the page (PROBE-275, probe-notice-1, 10 Dec 2026): the shell's tree with
      // the notice first in main, before the Points region (App.tsx puts it before the offer): its icon an image named
      // "Error", then its title and words as one text, no role of its own; one route of one point, that point selected.
      snapshot: [
        '- banner "Route Plotter":',
        '  - heading "Route Plotter" [level=1]',
        '  - button "Open project"',
        '  - button "Help"',
        '- main:',
        `  - img "${NOTICE_SAYS.icon}"`,
        `  - text: ${JSON.stringify(`${NOTICE_SAYS.title} ${NOTICE_SAYS.refused}`)}`,
        ...pointsColumn('Route 1 (1 point)', { selected: true, points: [['Stop 1', true]], off: [true, true] }),
        '  - region "Preview":',
        '    - heading "Preview" [level=2]',
        '    - application "Route animation preview"',
        '  - group "Playback":',
        '    - button "Skip to start"',
        '    - button "Play" [disabled]',
        '    - button "Skip to end"',
        '    - text: Timeline 0:00',
        '    - slider "Timeline"',
        '    - text: 0:02',
        `  - paragraph: ${NOTHING_TO_PLAY}`,
        ...sceneColumn(false, {}, ['Stop 1', newStopTokens()]),
        '  - status',
      ].join('\n'),
      dialogs: [],
      // CORE-09 stage 3 (group 4): the browser lets writes through again and a second point is drawn: its write lands and
      // the notice goes (the journey reads that it goes; a partial snapshot cannot show a node absent). Two points, the
      // second selected, Play on, the timeline 0:04.
      interactions: [
        {
          name: 'a write that lands, the browser letting writes through again',
          run: async ({ page }) => {
            await writesRefused(page, false);
            await tapPreview(page, TAPS[1]);
            await page.locator(NOTICE).waitFor({ state: 'detached', timeout: 5000 });
          },
          snapshot: [
            '- main:',
            ...pointsColumn('Route 1 (2 points)', {
              selected: true, points: [['Stop 1', false], ['Stop 2', true]], off: [false, true],
            }),
            '  - group "Playback":', '    - button "Play"', '    - text: Timeline 0:00', '    - slider "Timeline"',
            '    - text: 0:04', ...sceneStated(false, '  ', {}, ['Stop 2', newStopTokens()])].join('\n'),
        },
      ],
      keeps: {
        // CORE-09 stage 3 (group 4): the notice's icon, title and words, beside the preview and the scene panel's content.
        content: [`${NOTICE} svg`, `${NOTICE} .cds--inline-notification__title`, `${NOTICE} .cds--inline-notification__subtitle`, PREVIEW, ...panelContent(false)],
        cues: [PANEL_WORD],
        functions: [
          // CORE-09 stage 3 (group 4): one notice, NOTICE_WORDS.title and the problem's words, its icon named "Error"; no
          // live role and no aria-live in it, no close button nor any control, focus not in it (noticeSays).
          { name: "the notice: its title and the problem's words, no live role, no close", run: ({ page }) => noticeSays(page) },
          // CORE-09 stage 3 (group 4): its ink: words 7:1, icon and left edge 3:1; with colours forced the same in a light and
          // a dark scheme, and its outline (noticeInk).
          { name: "the notice's words at 7:1, its icon and left edge at 3:1; forced, in a light and a dark scheme, the same and its outline", run: ({ page }) => noticeInk(page) },
        ],
      },
    },
    // { name: 'home', path: '/', snapshot: '- main:\n  - heading "Home" [level=1]', dialogs: [{ name: 'help', opener: '#help' }],
    //   interactions: [{ name: 'open menu', run: async ({ page }) => page.getByRole('button', { name: 'Menu' }).click(), snapshot: '- button "Menu" [expanded]' }],
    //   keeps: { content: ['h1', '#total'], cues: ['#saved-icon'], functions: [{ name: 'save', run: async ({ page }) => { await page.getByRole('button', { name: 'Save' }).click(); return page.getByRole('status').isVisible(); } }] } },
    // CORE-12 stage 4: the route panel's states (PROBE-279's ENTRIES-route-panel.md, put into this file's shape by
    // PROBE-280). Each is the page with the route panel showing what the state names, its snapshot the group "Route
    // settings" alone (snapshotRoot; the rest of the page is the shell's and the other states'), so the state's own
    // checks reach the panel: axe, its words' contrast (the refusal's #a2191f among them), its targets, its text
    // blocks, the focus walk across its controls (the follow option's ring among them, 2.4.13), reflow at 320 px, the
    // root font at 200 %, text spacing, forced colours, both orientations and reduced motion. The keeps: the sections'
    // headings and each control the state shows, by its id (the pack's content rule), Show lead's state word inked (the
    // cue), and each control seen (panelSeen, as the scene panel's: shown, inside the window's width, on top at its
    // centre and 2 px in from each side). Each declares one interaction with the stated nodes after it (4.1.2).
    {
      // route-panel-none: no route selected, after an Open, which clears the selection (WALK-279, W-5): the group holds
      // one line, saying what to do. The journeys' project with a second route opened.
      name: 'route-panel-none',
      path: '/',
      setAside: PREVIEW_ASIDE,
      setup: async ({ page }) => {
        await settled({ page });
        if (!(await openTwoRoutes(page))) throw new Error('the project with a second route did not open');
        await page.mouse.click(1, 1);
      },
      // No route selected: the group holds no stateful control; the page's others are the shell's and the other
      // states'.
      cuesRoot: ROUTE_PANEL,
      snapshotRoot: ROUTE_PANEL,
      snapshot: routeTree({ none: true }).join('\n'),
      dialogs: [],
      interactions: [
        {
          name: 'choose Route 1 by a click',
          run: async ({ page }) => {
            await page.locator(ROUTE_OPTION).first().click(); await page.locator('#line-width').waitFor();
          },
          snapshot: routeStated().join('\n') },
      ],
      keeps: {
        content: ['.route-panel__none'],
        functions: [{
          name: 'the route panel: its line seen',
          run: ({ page }) => panelSeenOk(page, []).then(() => page.locator('.route-panel__none').isVisible()) }],
      },
    },
    routePanelState('route-panel-new-route', 'a new route selected (the page\'s own Route 1): Line\'s Colour, Width, '
      + 'Dash and Appearance; Lead\'s Show lead, Head, Head colour ("Line’s colour" first, its words shown), '
      + 'Timed by, Speed and Starts at, ten controls', [], {}, {
      name: `pick "${LINES_COLOUR}" by ArrowLeft`,
      run: async ({ page }) => {
        await page.locator('#lead-head-colour [role=radio][aria-checked=true]').focus();
        await page.keyboard.press('ArrowLeft');
      },
      snapshot: routeStated({ follow: true }).join('\n'),
    }, '[aria-labelledby="route-line-heading"]', [], false),
    // route-panel-trail: Trail length's slider (ends "4%" and "400%", its thumb "20% of the route") is held at 320 px
    // wide by its own keep: its track 44 px or more both ways (WALK-279, W-2: the long ends left it 12 px wide at 320
    // px).
    routePanelState('route-panel-trail', 'Appearance "Trail", so Trail length shows', [['#line-appearance', 't']],
      { trail: true }, {
      name: 'move Trail length one step by ArrowRight',
      run: async ({ page }) => {
        await page.locator('#line-trail-length').focus(); await page.keyboard.press('ArrowRight');
      },
      snapshot: routeStated({ trail: true }).join('\n'),
    }, '[aria-labelledby="route-line-heading"]', [{
      name: 'Trail length\'s track: 44 px or more both ways', run: async ({ page }) => {
      const box = await page.locator('#line-trail-length').evaluate((e) => {
        e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
        return { w: r.width, h: r.height, text: e.getAttribute('aria-valuetext') };
      });
      if (box.w < 44 || box.h < 44) throw new Error(`Trail length's track is ${box.w.toFixed(2)} by `
        + `${box.h.toFixed(2)} px at a window ${page.viewportSize().width} px wide: under 44 px`);
      return box.text === '20% of the route';
    } }]),
    routePanelState('route-panel-lead-hidden', 'Show lead off, so Head and Head colour are gone',
      [['#lead-visible', 'Space']], { hidden: true }, {
      name: 'turn Show lead on by Space',
      run: async ({ page }) => { await page.locator('#lead-visible').focus(); await page.keyboard.press('Space'); },
      snapshot: routeStated().join('\n'),
    }, '[aria-labelledby="route-lead-heading"]'),
    routePanelState('route-panel-total-time',
      'Timed by "Total time", so Total time (milliseconds) shows in Speed\'s place', [['#lead-timing', 't']],
      { total: true }, {
      name: `pick "${LINES_COLOUR}" by ArrowLeft`,
      run: async ({ page }) => {
        await page.locator('#lead-head-colour [role=radio][aria-checked=true]').focus();
        await page.keyboard.press('ArrowLeft');
      },
      snapshot: routeStated({ total: true, follow: true }).join('\n'),
    }, '#lead-head-colour .rp-swatch:is(:nth-child(1), :nth-child(n+6))'),
    routePanelState('route-panel-follow',
      `Head colour on "${LINES_COLOUR}": its radio checked, its picked ring, its chip the line's colour`,
      [['#lead-head-colour [role=radio][aria-checked=true]', 'ArrowLeft']], { follow: true }, {
      name: 'pick "Near black" by ArrowRight',
      run: async ({ page }) => {
        await page.locator('#lead-head-colour [role=radio][aria-checked=true]').focus();
        await page.keyboard.press('ArrowRight');
      },
      snapshot: routeStated().join('\n'),
    }, '#lead-head-colour .rp-swatch:nth-child(-n+5)'),
    // route-panel-refusal: 5 entered in Speed (past 4), refused: the field keeps the text, marked aria-invalid, and the
    // range's words stand under it in #a2191f (the state's contrast test measures them); the press on the banner's
    // blank corner after it leaves the field with the refusal standing.
    routePanelState('route-panel-refusal', 'a number field holding a value past its limit, its words shown under it',
      [['#lead-speed', `${COMMAND}+a`], ['#lead-speed', '5'], ['#lead-speed', 'Enter']], { refused: true }, {
      name: 'give Speed its held value back by Escape',
      run: async ({ page }) => { await page.locator('#lead-speed').focus(); await page.keyboard.press('Escape'); },
      snapshot: routeStated().join('\n'),
    }, '.rp-switch:has(#lead-visible)'),
    // CORE-12 stage 5a: the stop panel's states (DESIGN-289, section 5's journeys), each the page with the stop panel
    // showing what the state names, its snapshot the group "Stop settings" alone (snapshotRoot), so the state's own
    // checks reach the panel: axe, its words' contrast (the faint "As route" value line among them, at 7:1), its
    // targets (each Reset to route 44 px or more), its text blocks, reflow at 320 px, the root font at 200 %, text
    // spacing, forced colours (each keep function run with colours forced), both orientations and reduced motion. The
    // keeps: the heading and each control the state shows, by its id, each seen, and the state's own function. Each
    // declares one interaction with the stated nodes after it (4.1.2).
    stopPanelState('stop-panel-new-route', 'Stop 2 of a new route (the journeys\' project\'s Route 1): Marker, '
      + 'Marker colour, Label, Pause and More stop settings, five controls, fifteen with the route panel\'s ten',
      stopOpened(), stopTree('Stop 2', newStopTokens()), STOP_IDS, {
        name: 'pick "Square" on Marker by its letter',
        run: async ({ page }) => { await page.locator('#stop-marker-style').focus(); await page.keyboard.press('s'); },
        snapshot: stopStated(stopTree('Stop 2', [stopChoice('Marker', MARKER_STYLES, 'Square', 'own'),
          stopColour('Vermillion', 'as route'), stopChoice('Label', LABEL_SHOWS, 'Fade in', 'as route'),
          stopField(PAUSE_LABEL, '1.5', 'own', false), stopMore()])).join('\n'),
      }, '#stop-marker-colour .rp-swatch:nth-child(-n+4)', [{
        name: 'M5 by keys: Tab meets the route panel\'s ten and the stop panel\'s five, in order, and no Reset',
        run: ({ page }) => fifteenByKeys(page) }]),
    stopPanelState('stop-panel-no-stop', 'no stop chosen, "Every stop": the route\'s own Marker, Marker colour '
      + `("${LINES_COLOUR}" first), Label and More stop settings, no Pause`, stopOpened({ points: [] }),
    stopTree(EVERY_STOP, everyStopTokens()), EVERY_STOP_IDS, {
      name: `pick "${LINES_COLOUR}" by Space`,
      run: async ({ page }) => {
        await page.locator('#stop-marker-colour [role=radio]').first().focus(); await page.keyboard.press('Space');
      },
      snapshot: stopStated(stopTree(EVERY_STOP, [stopChoice('Marker', MARKER_STYLES, 'Dot', 'route'),
        stopColour(LINES_COLOUR, 'route'), stopChoice('Label', LABEL_SHOWS, 'Fade in', 'route'), stopMore()])).join('\n'),
    }, '#stop-marker-colour .rp-swatch:nth-child(1)', [{
      name: `the no-stop view: "Every stop", its line, no Pause, no "As route", no Reset, "${LINES_COLOUR}" first`,
      run: ({ page }) => everyStopKept(page) }]),
    // stop-panel-as-route: the faint value and its words (CORE-12.A59, A60). Its keep function measures them in
    // normal colours (7:1 at rest and hovered) and, in the forced colours test, with colours forced, light and dark
    // (the words in CanvasText, the faint style gone): that test's 1.4.1 row is the forced-colours row.
    stopPanelState('stop-panel-as-route', 'Stop 2 showing the route\'s values "As route", drawn faint',
      stopOpened(), stopTree('Stop 2', newStopTokens()), STOP_IDS, {
        name: 'pick "Off" on Label by its letter',
        run: async ({ page }) => { await page.locator('#stop-label-appearance').focus(); await page.keyboard.press('o'); },
        snapshot: stopStated(stopTree('Stop 2', [stopChoice('Marker', MARKER_STYLES, 'Dot', 'as route'),
          stopColour('Vermillion', 'as route'), stopChoice('Label', LABEL_SHOWS, 'Off', 'own'),
          stopField(PAUSE_LABEL, '1.5', 'own', false), stopMore()])).join('\n'),
      }, '#stop-marker-colour .rp-swatch:nth-child(n+5)', [{
        name: 'the faint value at 7:1 at rest and hovered, its words "As route" its description; with colours forced, '
          + 'the words in CanvasText and the faint style gone',
        run: ({ page }) => asRouteKept(page) }]),
    stopPanelState('stop-panel-mixed', 'two stops that differ, each control "Mixed" with Reset to route, Pause none',
      stopOpened({ mod: MIXED_STOPS, points: [0, 1] }), stopTree('2 stops', mixedTokens()), STOP_IDS, {
        name: 'pick "Dot" on Marker by its letter, for both stops',
        run: async ({ page }) => { await page.locator('#stop-marker-style').focus(); await page.keyboard.press('d'); },
        snapshot: stopStated(stopTree('2 stops', [stopChoice('Marker', MARKER_STYLES, 'Dot', 'own'),
          stopColour(null, 'mixed'), stopChoice('Label', LABEL_SHOWS, null, 'mixed'),
          stopField(PAUSE_LABEL, null, 'mixed', false), stopMore()])).join('\n'),
      }, '#stop-marker-colour .rp-swatch:nth-child(-n+2)', [{
        name: 'each control "Mixed", in the first view and in More', run: ({ page }) => mixedKept(page) }]),
    // stop-panel-more: More stop settings opened by Enter on its button; its keep function works it by its keys under
    // each adaptation, at 320 px wide among them (reflow).
    stopPanelState('stop-panel-more', 'More stop settings open by Enter: Marker size and Marker turns, and Label\'s '
      + 'seven (stage 5b)', stopOpened({ keys: [['#stop-more', 'Enter']] }),
      stopTree('Stop 2', newStopTokens(NEW_STOP_MORE)),
      [...STOP_IDS, 'stop-marker-size', 'stop-marker-rotation', ...LABEL_MORE_IDS], {
        name: 'close More stop settings by Space',
        run: async ({ page }) => { await page.locator('#stop-more').focus(); await page.keyboard.press('Space'); },
        snapshot: stopStated(stopTree('Stop 2', newStopTokens())).join('\n'),
        // Stage 5b: Label's swatches are shared out with stop-panel-label-more, the background's eight here, so
        // neither state's forced colours test nears its time limit.
      }, '#stop-label-background .rp-swatch:nth-child(n+2)', [{
        name: 'More by its keys: Space closes it, Enter opens it, focus kept; Tab meets its two controls',
        run: ({ page }) => moreByKeys(page) }]),
    // CORE-12 stage 5b: Label's states (DESIGN-289, section 5). stop-panel-label: Label in the first view, "As route"
    // on a new route's stop, its Reset by the keyboard and focus handed back (CORE-12.A61, A62), worked under each
    // adaptation. stop-panel-label-more: More opened by Enter, Label's seven in it, each "As route", Label size's faint
    // value at 7:1 and its refusal shown, worked under each adaptation, 320 px wide among them; each with the states'
    // own checks (contrast at 7:1, targets of 44 px, reflow, forced colours, text spacing).
    stopPanelState('stop-panel-label', 'Stop 2 of a new route, Label "As route": Off picked by its letter, Reset to '
      + 'route under it by Enter, focus handed back to Label', stopOpened(), stopTree('Stop 2', newStopTokens()),
      STOP_IDS, {
        name: 'pick "Off" on Label by its letter',
        run: async ({ page }) => {
          await page.locator('#stop-label-appearance').focus(); await page.keyboard.press('o');
        },
        snapshot: stopStated(stopTree('Stop 2', [stopChoice('Marker', MARKER_STYLES, 'Dot', 'as route'),
          stopColour('Vermillion', 'as route'), stopChoice('Label', LABEL_SHOWS, 'Off', 'own'),
          stopField(PAUSE_LABEL, '1.5', 'own', false), stopMore()])).join('\n'),
        // The first view's Label is a choice with no swatches, so this state's share of the swatches the state-cue
        // check measures is Marker colour's last; Label's own are measured in More (stop-panel-more, -label-more).
      }, '#stop-marker-colour .rp-swatch:nth-child(n+8)', [{
        name: 'Label by its keys: "As route", then Off, its Reset next in the Tab order, Enter on it gives back '
          + 'Fade in, focus handed to Label and "Label reset to route" said',
        run: ({ page }) => labelResetKept(page) }]),
    stopPanelState('stop-panel-label-more', 'More stop settings open by Enter: Label\'s seven, each "As route"',
      stopOpened({ keys: [['#stop-more', 'Enter']] }), stopTree('Stop 2', newStopTokens(NEW_STOP_MORE)),
      [...STOP_IDS, ...LABEL_MORE_IDS], {
        name: 'pick "Blue" on Label text colour by Space',
        run: async ({ page }) => {
          await page.locator('#stop-label-text-colour [role=radio][aria-label="Blue"]').focus();
          await page.keyboard.press('Space');
        },
        snapshot: stopStated(stopTree('Stop 2', newStopTokens([...NEW_STOP_MORE.slice(0, 2),
          ...LABEL_MORE().slice(0, 4), labelColour('Label text colour', LABEL_TEXT_SWATCHES, 'Blue', 'own'),
          ...LABEL_MORE().slice(5)]))).join('\n'),
      }, '#stop-label-text-colour .rp-swatch:nth-child(n+2)', [{
        name: 'Label\'s More by its keys: Tab meets Label\'s seven, each "As route"; Label size\'s faint value at 7:1; '
          + '49 refused with its words shown and described, focus kept; Escape gives back 16',
        run: ({ page }) => labelMoreKept(page) }]),
  ],
  // Keyboard functions run at no delay and with long gaps between keys: steps of { focus }, { press } or { type }.
  keyboardFunctions: [
    // The editor's keys act with the preview focused (CORE-06), and focus stays on it.
    { name: 'skip-to-end-by-end-on-preview', state: 'shell', steps: [{ focus: PREVIEW }, { press: 'End' }], check: async ({ page }) => (await said(page)) === SKIPPED_TO_END && focusOn(page, PREVIEW) },
    // The editor's keys, each checked by the words it says in the status region.
    { name: 'skip-to-start-by-home', state: 'shell', steps: [{ press: 'Home' }], check: async ({ page }) => (await said(page)) === SKIPPED_TO_START },
    { name: 'skip-to-end-by-end', state: 'shell', steps: [{ press: 'End' }], check: async ({ page }) => (await said(page)) === SKIPPED_TO_END },
    // Comma and full stop step one frame (D205): the empty shell's scene is 2 s long and its export frame rate 25, so a
    // frame is 40 ms, 20 thousandths on the timeline. From a pause a step says nothing (the status region stays empty a
    // second after it, so neither a skip's words nor any other are said); the timeline's value carries it.
    { name: 'step-forward-by-full-stop', state: 'shell', steps: [{ press: '.' }], check: async ({ page }) => (await comesTo(page, 'n === 20')) && saysNothing(page) },
    { name: 'step-back-by-comma', state: 'shell', steps: [{ press: '.' }, { press: '.' }, { press: '.' }, { press: ',' }], check: async ({ page }) => (await comesTo(page, 'n === 40')) && saysNothing(page) },
    // Help: opened by its button and by `?` (focus moves in), closed by Escape with focus back on "Help"; its switch
    // turned off and on again by Space.
    { name: 'open-help-by-button', state: 'shell', steps: [{ focus: HELP }, { press: 'Enter' }], check: async ({ page }) => (await helpDialog(page).isVisible()) && helpDialog(page).evaluate((e) => e.contains(document.activeElement)) },
    { name: 'open-help-by-question-mark', state: 'shell', steps: [{ press: '?' }], check: async ({ page }) => (await helpDialog(page).isVisible()) && helpDialog(page).evaluate((e) => e.contains(document.activeElement)) },
    { name: 'close-help-by-escape', state: 'shell', steps: [{ focus: HELP }, { press: 'Enter' }, { press: 'Escape' }], check: async ({ page }) => !(await helpDialog(page).isVisible()) && backOnHelp(page) },
    { name: 'single-keys-off', state: 'shell', steps: [{ focus: HELP }, { press: 'Enter' }, { focus: SWITCH }, { press: 'Space' }], check: async ({ page }) => (await singleKeys(page).getAttribute('aria-checked')) === 'false' },
    { name: 'single-keys-on', state: 'shell', steps: [{ focus: HELP }, { press: 'Enter' }, { focus: SWITCH }, { press: 'Space' }, { press: 'Space' }], check: async ({ page }) => (await singleKeys(page).getAttribute('aria-checked')) === 'true' },
    // The play bar's skips by their buttons, focus staying on the button. A focused button keeps Space and Enter
    // (dispatch.ts's point 2): Space on "Skip to end" presses it alone, and Play/pause, Space's own action, never runs.
    { name: 'skip-to-start-by-button', state: 'shell', steps: [{ focus: SKIP_START }, { press: 'Enter' }], check: async ({ page }) => (await said(page)) === SKIPPED_TO_START && focusOn(page, SKIP_START) },
    { name: 'skip-to-end-by-button-space-kept', state: 'shell', steps: [{ focus: SKIP_END }, { press: 'Space' }], check: async ({ page }) => (await said(page)) === SKIPPED_TO_END && (await focusOn(page, SKIP_END)) && neverSays(page, NOTHING_TO_PLAY) },
    // Nothing to play on this page: Space off any button, and K, J and L on a button and off it, say why and start nothing.
    { name: 'play-refused-by-space', state: 'shell', steps: [{ press: 'Space' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY },
    { name: 'play-refused-by-k', state: 'shell', steps: [{ press: 'k' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY },
    { name: 'play-refused-by-k-on-button', state: 'shell', steps: [{ focus: SKIP_START }, { press: 'k' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY && focusOn(page, SKIP_START) },
    { name: 'play-refused-by-j-on-button', state: 'shell', steps: [{ focus: SKIP_START }, { press: 'j' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY && focusOn(page, SKIP_START) },
    // "Open project" (stage 6): Enter and Space on it open the browser's file chooser, and a project chosen through it
    // opens; Space starts no playing (Space is Play's key elsewhere; on the empty scene a leak would say why Play is
    // off); K on it is K anywhere (on the empty scene, the refusal), focus kept. No key opens a file elsewhere.
    { name: 'open-by-enter-on-button', state: 'shell', steps: [{ focus: OPEN }], check: async ({ page }) => (await choose(page, await projectFile(), 'Enter')) && (await saysOpened(page)) && focusOn(page, OPEN) },
    { name: 'open-by-space-plays-nothing', state: 'shell', steps: [{ focus: OPEN }], check: async ({ page }) => (await choose(page, null, 'Space')) && (await neverSays(page, NOTHING_TO_PLAY)) && !(await said(page)) && focusOn(page, OPEN) },
    // Cmd or Ctrl+O (D207) opens the page's own file chooser from wherever focus is, the key cancelled so the browser's
    // own "Open File" does not open; with Help open it opens nothing and is still cancelled. A scripted press does not
    // pass through Chrome's own shortcuts: that Chrome hands a real Cmd or Ctrl+O to the page is not shown here.
    { name: 'open-by-command-o', state: 'shell', steps: [{ focus: TIMELINE }], check: async ({ page, why }) => { const { opened, taken, link } = await pressOpenKey(page); const kept = await focusOn(page, TIMELINE); const parts = [!opened && `file chooser not opened (${link})`, !taken && 'Cmd or Ctrl+O not taken', !kept && 'focus left the timeline'].filter(Boolean); return parts.length ? why(parts.join(', ')) : true; } },
    { name: 'command-o-in-help-opens-nothing', state: 'shell', steps: [{ focus: HELP }, { press: 'Enter' }], check: async ({ page }) => { const { opened, taken } = await pressOpenKey(page, 1500); return !opened && taken && helpDialog(page).isVisible(); } },
    { name: 'play-refused-by-k-on-open', state: 'shell', steps: [{ focus: OPEN }, { press: 'k' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY && focusOn(page, OPEN) },
    // With the project opened, L on it plays forward and J plays back (from the start, into it), as on any button; no
    // chooser, focus kept.
    { name: 'play-forward-by-l-on-open', state: 'shell', steps: [{ focus: OPEN }], check: async ({ page, why }) => playsFromOpen(page, 'l', why) },
    { name: 'play-reverse-by-j-on-open', state: 'shell', steps: [{ focus: OPEN }], check: async ({ page, why }) => playsFromOpen(page, 'j', why) },
    // The play bar on a scene (stage 6): Tab onto Play, Space plays ("Playing animation", the same button now named
    // "Pause", focus on it); Enter on it then pauses ("Animation paused", named "Play" again, focus kept).
    { name: 'play-by-space-on-a-scene', state: 'shell', steps: [{ focus: OPEN }], check: async ({ page }) => playKeyOnScene(page, 'Space') },
    { name: 'pause-by-enter-on-a-scene', state: 'shell', steps: [{ focus: OPEN }], check: async ({ page }) => playKeyOnScene(page, 'Enter', true) },
    { name: 'play-refused-by-l-on-button', state: 'shell', steps: [{ focus: SKIP_END }, { press: 'l' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY && focusOn(page, SKIP_END) },
    // The timeline: an arrow moves it one thousandth and Shift with it four (Carbon's), and the words hold until a whole
    // second is passed; End off it skips and its thumb follows, drawn at the track's end, and Home brings it back to the
    // start; on it, K says the refusal and Escape with no drag keeps focus and the position. Home, End, Page Up and Page
    // Down on it are the slider's (the kit's, D193): from an interior value Page Up moves a tenth up and Page Down back,
    // End to the end and Home to the start, nothing said and focus kept, and Undo after changes nothing; a held Page Up
    // repeats, even three presses in one frame.
    { name: 'timeline-by-arrow', state: 'shell', steps: [{ focus: TIMELINE }, { press: 'ArrowRight' }], check: async ({ page }) => (await atNow(page)).now === 1 && focusOn(page, TIMELINE) },
    { name: 'timeline-by-shift-arrow', state: 'shell', steps: [{ focus: TIMELINE }, { press: 'Shift+ArrowRight' }, { press: 'Shift+ArrowRight' }], check: async ({ page }) => (await atNow(page)).now === 8 && (await said(page)) === '' },
    { name: 'timeline-words-follow-a-second', state: 'shell', steps: [{ focus: TIMELINE }, { press: 'Shift+ArrowRight' }], check: async ({ page }) => {
      const seen = [];
      for (let i = 0; i < 130 && (await atNow(page)).now < 500; i++) { seen.push((await atNow(page)).text); await page.keyboard.press('Shift+ArrowRight'); }
      const t = await atNow(page);
      return seen.at(-1) === '0:00 of 0:02' && t.now === 500 && t.text === '0:01 of 0:02' && focusOn(page, TIMELINE);
    } },
    // End off the slider writes the store at once, but Carbon copies the value it is handed into its own state in an
    // effect, a setState React runs as a later task (React 19, Carbon 1.118): wait for the value (it must come within
    // 2 s), then read the words, as the Home half does. Read at once, it failed once on CI at no delay (brief 78).
    { name: 'timeline-follows-skip-to-end', state: 'shell', steps: [{ press: 'End' }], check: async ({ page }) => {
      if (!(await comesTo(page, 'n === 1000'))) return false;
      const t = await atNow(page);
      if (t.now !== 1000 || t.text !== '0:02 of 0:02' || (await said(page)) !== SKIPPED_TO_END || !(await thumbAt(page, 1))) return false;
      await page.keyboard.press('Home');
      return (await comesTo(page, 'n === 0')) && thumbAt(page, 0);
    } },
    // End then Home as two steps, so the fast run sends them with no gap: Carbon's echo of 1000 comes after 0 is held,
    // which the kit's slider once took for a key's nudge (Home lost, or React's error 185 and the timeline gone,
    // FINDING-78; brief 79). The position comes to 0, the thumb is drawn at the start, "Skipped to start" is said (it
    // waits behind "Skipped to end", about 2 s) and the timeline is still there; then, heard this time, the pair again:
    // no page error.
    { name: 'timeline-end-then-home', state: 'shell', steps: [{ press: 'End' }, { press: 'Home' }], check: async ({ page }) => {
      const settled = async () => (await comesTo(page, 'n === 0')) && (await thumbAt(page, 0)) && (await comesToWords(page, SKIPPED_TO_START)) && (await atNow(page)).now === 0;
      if (!(await settled())) return false;
      const errors = [];
      const onError = (e) => errors.push(String(e));
      page.on('pageerror', onError);
      try {
        await page.keyboard.press('End');
        await page.keyboard.press('Home');
        await page.waitForTimeout(800);
        return (await page.locator(TIMELINE).count()) === 1 && (await settled()) && errors.length === 0;
      } finally {
        page.off('pageerror', onError);
      }
    } },
    { name: 'timeline-page-home-end-on-slider', state: 'shell', steps: [{ focus: TIMELINE }, { press: 'Shift+ArrowRight' }], check: async ({ page }) => {
      const after = async (key, want) => { await page.keyboard.press(key); return (await comesTo(page, `n === ${want}`)) && (await focusOn(page, TIMELINE)); };
      if ((await atNow(page)).now !== 4) return false;
      if (!(await after('PageUp', 104)) || !(await after('PageDown', 4)) || !(await after('End', 1000))) return false;
      if ((await atNow(page)).text !== '0:02 of 0:02' || !(await neverSays(page, SKIPPED_TO_END, 1000)) || (await said(page)) !== '') return false;
      if (!(await after('Home', 0)) || !(await neverSays(page, SKIPPED_TO_START, 1000))) return false;
      await page.keyboard.press(UNDO);
      await page.waitForTimeout(400);
      return (await atNow(page)).now === 0 && (await said(page)) === '' && focusOn(page, TIMELINE);
    } },
    // A held Page Up: three downs as fast as Playwright sends them, then the up. It checks the repeat; it also failed 10
    // of 10 with the redraw taken out, but that rests on timing, which timeline-two-keys-one-task does not.
    { name: 'timeline-page-up-held', state: 'shell', steps: [{ focus: TIMELINE }], check: async ({ page }) => {
      for (let i = 0; i < 3; i++) await page.keyboard.down('PageUp');
      await page.keyboard.up('PageUp');
      return (await comesTo(page, 'n === 300')) && (await said(page)) === '' && focusOn(page, TIMELINE);
    } },
    // The crash two of these keys once caused (brief 67), reproduced in a fixed order rather than left to timing: two
    // Page Up downs on the thumb in one task, the second after React has drawn the first's position and before Carbon
    // has reported it, then the up. They must reach 200 with focus kept and no page error. With the redraw after a key
    // taken out of the kit's slider (bringIntoStep in its place), this failed 10 runs of 10, each with React's error 185
    // and the timeline gone (sub-chat 68); with the redraw, it passed 10 of 10. Sending both downs before React draws
    // the first did not crash without the redraw, so that order is not the one tested.
    { name: 'timeline-two-keys-one-task', state: 'shell', steps: [{ focus: TIMELINE }], check: async ({ page }) => {
      const errors = [];
      const onError = (e) => errors.push(String(e));
      page.on('pageerror', onError);
      try {
        await page.evaluate(async (s) => {
          // Each key goes where a browser sends it, the focused element, which must be the thumb (the redraw puts a new
          // thumb in the old one's place, focused).
          const send = (type) => {
            const at = document.activeElement;
            if (at?.matches(s)) at.dispatchEvent(new KeyboardEvent(type, { key: 'PageUp', code: 'PageUp', bubbles: true, cancelable: true, composed: true }));
          };
          send('keydown');
          // React draws the first key's position in a microtask queued during it; this one comes after, still before
          // any frame or timer, so Carbon has been given the first position and has not yet reported it.
          await new Promise((r) => queueMicrotask(r));
          send('keydown');
          send('keyup');
        }, TIMELINE);
        const reached = await comesTo(page, 'n === 200');
        await page.waitForTimeout(500);
        return reached && errors.length === 0 && (await atNow(page)).now === 200 && (await said(page)) === '' && focusOn(page, TIMELINE);
      } finally {
        page.off('pageerror', onError);
      }
    } },
    { name: 'play-refused-by-k-on-timeline', state: 'shell', steps: [{ focus: TIMELINE }, { press: 'k' }], check: async ({ page }) => (await said(page)) === NOTHING_TO_PLAY && (await atNow(page)).now === 0 && focusOn(page, TIMELINE) },
    { name: 'timeline-escape-no-drag', state: 'shell', steps: [{ focus: TIMELINE }, { press: 'ArrowRight' }, { press: 'Escape' }], check: async ({ page }) => (await atNow(page)).now === 1 && focusOn(page, TIMELINE) },
    // { name: 'set-hold', state: 'home', steps: [{ focus: '#hold' }, { press: 'Meta+A' }, { type: '11' }, { press: 'Enter' }], check: async ({ page }) => (await page.locator('#hold').inputValue()) === '11' },
  ],
  // Authored journeys: a name, a catalogue method (j-* or keyboard), the rows it claims, and run({ page, expect, open, record }).
  journeys: [
    {
      // 1.3.2: the text blocks, in reading order, match the reviewed sequence and run top to bottom on screen (closed,
      // Help's content is hidden and read by no one). 2.4.3: Tab meets the reviewed controls in order, top to bottom;
      // the one control that opens content, "Help", opens its dialog with focus inside, Tab and Shift+Tab keep focus
      // in it, and focus returns to "Help" when it closes by one Escape wherever focus is: from where focus lands, from
      // the switch, and from "Close", whose Carbon tooltip shows while it has focus and which the kit's dialog takes
      // Escape first on (D206, superseding D186's two Escapes there). A further control that opens content needs its own check. The play bar's reason line is read
      // after the group; its disabled Play is not met by Tab (as v3), and the two skips are.
      name: 'reading-and-focus-order',
      method: 'j-order',
      rows: ['1.3.2', '2.4.3'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const blocks = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, dt, dd, th, td, caption, figcaption, blockquote, pre, label, legend')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; })
          .map((e) => { const r = e.getBoundingClientRect(); return { text: e.innerText.replace(/\s+/g, ' ').trim(), top: r.top, left: r.left, bottom: r.bottom, right: r.right }; }));
        const reading = [], flat = READING.flat();
        if (blocks.length !== flat.length) reading.push(`${blocks.length} text block(s), reviewed ${flat.length}: ${blocks.map((b) => JSON.stringify(b.text.slice(0, 30))).join(', ')}`);
        blocks.forEach((b, i) => { if (flat[i] !== undefined && !b.text.startsWith(flat[i])) reading.push(`block ${i + 1} reads ${JSON.stringify(b.text.slice(0, 40))}, reviewed ${JSON.stringify(flat[i])}`); });
        if (!reading.length) reading.push(...inSequences(READING, blocks, blocks.map((b, i) => `block ${i + 1} (${JSON.stringify(b.text.slice(0, 20))})`)));
        record('1.3.2', !reading.length, reading.length ? reading.join('; ') : `${blocks.length} text blocks in the reviewed order, in ${READING.length} sequences (the banner, the Points column, the Preview column beside it, the scene panel's Settings and Export), each top to bottom on screen, each next below or to the right of the one before`);

        const { order, problems: focus } = await tabOrder(page, tab);
        const opens = await page.locator(OPENS).count();
        if (opens) focus.push(`${opens} element(s) open or are opened content at rest; Help's dialog, drawn only while open, is checked below: write the check for any other`);
        await open('shell');
        await helpButton(page).focus();
        await page.keyboard.press('Enter');
        const dialog = helpDialog(page);
        const shown = await dialog.isVisible();
        const inside = async () => dialog.evaluate((e) => e.contains(document.activeElement));
        if (!shown) focus.push('Enter on "Help" did not open its dialog');
        else {
          if (!(await inside())) focus.push('focus did not move into Help when it opened');
          for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
            await page.keyboard.press(key);
            if (!(await inside())) { focus.push(`${key} took focus out of the open dialog`); break; }
          }
          if (!(await focusIs(page, SWITCH))) focus.push('Tab and Shift+Tab did not end on the switch');
          await page.keyboard.press('Escape');
          if (!(await backOnHelp(page))) focus.push('focus did not return to "Help" when its dialog closed by one Escape from the switch');
          await helpButton(page).focus();
          await page.keyboard.press('Enter');
          await helpDialog(page).waitFor();
          await page.keyboard.press('Escape');
          if (!(await backOnHelp(page))) focus.push('focus did not return to "Help" when one Escape closed it from where focus landed');
          await helpButton(page).focus();
          await page.keyboard.press('Enter');
          await helpDialog(page).waitFor();
          const viaRegion = await shiftTabToClose(page);
          const onClose = await focusIs(page, '.cds--modal-close');
          await page.keyboard.press('Escape');
          if (!onClose) focus.push(`Shift+Tab from where focus landed${viaRegion ? ', then from Help\'s scrollable region,' : ''} did not reach "Close"`);
          else if (await helpDialog(page).isVisible()) focus.push('on "Close", one Escape left Help open (D206: one Escape closes it wherever focus is)');
          if (!(await backOnHelp(page))) focus.push('focus did not return to "Help" when one Escape on "Close" closed it');
        }
        record('2.4.3', !focus.length, focus.length ? focus.join('; ') : `Tab meets the ${order.length} reviewed control(s) in order, top to bottom (${order.join(', ')}); "Help" opens its dialog with focus inside, Tab and Shift+Tab keep it there, and it returns to "Help" on one Escape, from where focus lands, from the switch and from "Close" (D206)`);
      },
    },
    {
      // 2.4.2: each route carries its reviewed title.
      name: 'route-titles',
      method: 'j-routes',
      rows: ['2.4.2'],
      run: async ({ page, record }) => {
        const wrong = [];
        for (const r of ROUTES) {
          await page.goto(r.path);
          const title = await page.title();
          if (title !== r.title) wrong.push(`${r.path} is titled ${JSON.stringify(title)}, reviewed ${JSON.stringify(r.title)}`);
        }
        record('2.4.2', !wrong.length, wrong.length ? wrong.join('; ') : `${ROUTES.length} route(s), each with its reviewed title: ${ROUTES.map((r) => `${r.path} "${r.title}"`).join(', ')}`);
      },
    },
    {
      // 2.5.2: each button, link and switch does nothing on the down-event, a press moved off it before release does
      // nothing, and a whole press acts, on the up-event: "Help" (its dialog opens) and,
      // inside Help, the switch (it turns). A press on the switch is moved off to a point inside the dialog, as a press
      // outside Help closes it. The play bar: each skip says its words on a whole press and nothing before; Play,
      // disabled with nothing to play, does nothing on any press. The timeline, a slider, does move on the down-event, as
      // a provisional scrub: Escape before the release aborts it (the position back where the press found it, focus
      // kept, and the moves and release after it change nothing), and the release completes it with no undo step.
      // 2.5.7: the page's dragging movements are the timeline's and the preview's two (a point's, a group's; CORE-06,
      // briefs 115 and 122). The timeline's, the thumb along the track, has a single-pointer alternative with the same
      // result: a drag of the thumb completed at 70 % of the track, then, on a fresh page, a whole press on the track at
      // the same point, the two positions compared. This row checks the timeline's drag only; the preview's two have the
      // point's menu "Move" then one click (D270), checked by point-move (brief 139); the route list's drag (CORE-12) has
      // "Move route up" and "Move route down", checked by route-order-by-pointer; no keyboard way is credited to 2.5.7.
      // The two move buttons, off in the shell (one route), do nothing on a whole press. Every press goes through the pointer adapter, so a touch run can credit it. "Open project"
      // (stage 6) opens the browser's file chooser on a whole press only, none on the down-event or on a press moved
      // off. The preview (CORE-06, brief 112): the pen's tap, read while held, after a press moved off and after a whole
      // press: a point on the up only, in one undo step. Any other control needs its
      // own journey.
      // CORE-12 stage 3: the scene panel's nine controls at rest are met here, each by its id, and walked by panel-pointer
      // (2.5.2 for each; 2.5.7 for its five sliders), so this journey's 2.5.7 still checks the timeline's drag alone.
      name: 'pointer-cancellation',
      method: 'j-pointer',
      rows: ['2.5.2', '2.5.7'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        const count = await page.locator(CONTROLS).filter({ visible: true }).count();
        const problems = [], done = [], slider = [];
        let compared = '';
        // CORE-12 stage 3: the scene panel's controls met, by id.
        const metPanel = new Set();
        // "Open project" acts by opening the browser's file chooser: each one opened is counted (stage 6).
        let choosers = 0;
        page.on('filechooser', () => { choosers += 1; });
        for (let i = 0; i < count; i++) {
          await open('shell');
          choosers = 0;
          const control = page.locator(CONTROLS).filter({ visible: true }).nth(i);
          const name = await named(control);
          const href = await control.getAttribute('href');
          const isHelp = await control.evaluate((e, s) => e.matches(s), HELP);
          const skip = await control.evaluate((e, [a, b]) => (e.matches(a) ? 'start' : e.matches(b) ? 'end' : ''), [SKIP_START, SKIP_END]);
          const offPlay = await control.evaluate((e, s) => e.matches(s) && e.disabled, PLAY);
          // CORE-12 (Codex round 1, finding 1): the route list's move buttons, both off with the shell's one route; a whole
          // press on either does nothing. Pressed while on, they are route-order-by-pointer's.
          const offMove = await control.evaluate((e, [u, d]) => (e.matches(u) || e.matches(d)) && e.disabled, [MOVE_UP, MOVE_DOWN]);
          const isOpen = await control.evaluate((e, s) => e.matches(s), OPEN);
          const isPreview = await control.evaluate((e, s) => e.matches(s), PREVIEW);
          if (await control.evaluate((e, s) => e.matches(s), TIMELINE)) {
            const bad = [];
            // 2.5.2: a press on the track and a drag, aborted by Escape before the release.
            const half = await onTrack(page, 0.5), far = await onTrack(page, 0.9);
            await pointer.down(half.x, half.y);
            const pressedOk = await comesTo(page, 'n > 400 && n < 600');
            const pressed = (await atNow(page)).now;
            for (const f of [0.6, 0.7, 0.8, 0.9]) { const at = await onTrack(page, f); await pointer.move(at.x, at.y); }
            // As below: Carbon can drop a drag's last quick move, so the pointer rests at 90 % and moves there once more.
            await page.waitForTimeout(100);
            await pointer.move(far.x, far.y);
            const draggedOk = await comesTo(page, 'n > 850');
            const moved = (await atNow(page)).now;
            await page.keyboard.press('Escape');
            await comesTo(page, 'n === 0');
            const back = await atNow(page);
            if (!pressedOk || !draggedOk) bad.push(`a press and drag on it read ${pressed} then ${moved}, not about 500 then 900`);
            if (back.now !== 0 || back.text !== '0:00 of 0:02') bad.push(`Escape mid-drag left it at ${back.now} (${back.text}), not where the press found it`);
            if (!(await focusOn(page, TIMELINE))) bad.push('Escape mid-drag took focus off it');
            await pointer.move(half.x, half.y);
            await pointer.up();
            await page.waitForTimeout(300);
            if ((await atNow(page)).now !== 0) bad.push('the moves and release after Escape moved it');
            // 2.5.7: a drag of the thumb completed at 70 %, kept on the release with no undo step.
            const thumb = await page.locator(TIMELINE).boundingBox(), seventy = await onTrack(page, 0.7);
            const width = (await page.locator(TRACK).boundingBox()).width;
            await dragBy(pointer, { x: thumb.x + thumb.width / 2, y: thumb.y + thumb.height / 2 }, seventy, 6);
            // Carbon throttles a drag's moves and its release takes no point, so a quick last move can be dropped: the
            // pointer rests at 70 % and moves there once more before the release, as a person's would.
            await page.waitForTimeout(100);
            await pointer.move(seventy.x, seventy.y);
            const reached = await comesTo(page, 'n > 650 && n < 750');
            const beforeUp = (await atNow(page)).now;
            await pointer.up();
            await page.waitForTimeout(300);
            const dragged = await atNow(page);
            if (!reached || dragged.now !== beforeUp) bad.push(`a drag of the thumb to 70 % read ${beforeUp} before the release and ${dragged.now} after it`);
            await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
            await page.keyboard.press(UNDO);
            await page.waitForTimeout(300);
            if ((await atNow(page)).now !== dragged.now || (await said(page)) !== '') bad.push('Undo after the drag changed the position or said something: the drag made an undo step');
            // The same point by a whole press on the track, from the start on a fresh page. A pixel of the track is
            // 1000 / its width thousandths; the two may differ by two pixels' worth (rounding of each point), at least 2.
            await open('shell');
            await pointer.down(seventy.x, seventy.y);
            await pointer.up();
            await comesTo(page, 'n > 650');
            const kept = await atNow(page);
            const tolerance = Math.max(2, Math.ceil(2000 / width));
            if (Math.abs(kept.now - dragged.now) > tolerance || kept.text !== dragged.text) bad.push(`a whole press on the track at 70 % left it at ${kept.now} (${kept.text}), the drag at ${dragged.now} (${dragged.text}), more than ${tolerance} apart`);
            await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
            await page.keyboard.press(UNDO);
            await page.waitForTimeout(300);
            if ((await atNow(page)).now !== kept.now || (await said(page)) !== '') bad.push('Undo after the press changed the position or said something: a move of it made an undo step');
            if (bad.length) problems.push(`${name}: ${bad.join('; ')}`);
            else { slider.push(`${name}`); compared = `a drag of the thumb completed at 70 % of the track held ${dragged.now} (${dragged.text}), and a whole press on the track at the same point ${kept.now} (${kept.text}), within ${tolerance} (two pixels); neither made an undo step`; }
            continue;
          }
          if (isPreview) {
            // The preview (CORE-06, brief 112): the pen's tap acts on the up only (2.5.2). On the shell's empty route a
            // press on an empty place is read while held, after it is moved off the box and released (abandoned), and
            // after a whole press: nothing drawn changes on the down or by the abandoned press; the whole press places
            // one point (what is drawn changes) in one undo step (one Undo draws the frame found again). Brief 134 (ruling
            // CV; D263, D268): the status region is empty after the held press, the abandoned press and the whole press's
            // down, and says "Point added" after the whole press.
            const box = await control.boundingBox();
            const x = box.x + box.width * 0.3, y = box.y + box.height * 0.5;
            const bad = [];
            const now = async () => { await page.waitForTimeout(250); await twoFrames(page); return (await pixels(page)).hash; };
            const before = await now();
            const quiet = async (when) => { const words = await said(page); if (words !== '') bad.push(`${when} said ${JSON.stringify(words)}`); };
            await pointer.down(x, y);
            if ((await now()) !== before) bad.push('a press held on an empty place changed what it draws');
            await quiet('a press held on an empty place');
            await pointer.move(x + box.width + 40, y);
            await pointer.up();
            if ((await now()) !== before) bad.push('a press moved off it and released changed what it draws');
            await quiet('a press moved off it and released');
            await pointer.down(x, y);
            if ((await now()) !== before) bad.push('the down of a whole press changed what it draws');
            await quiet('the down of a whole press');
            await pointer.up();
            if ((await now()) === before) bad.push('a whole press drew no point');
            if ((await said(page)) !== POINT_ADDED) bad.push(`a whole press said ${JSON.stringify(await said(page))}, not ${JSON.stringify(POINT_ADDED)}`);
            await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
            await page.keyboard.press(UNDO);
            if ((await now()) !== before) bad.push('one Undo did not take the point away: the press was not one step');
            if (bad.length) problems.push(`${name}: ${bad.join('; ')}`);
            else done.push(`${name} (the pen's tap: nothing drawn or said on the down, nothing left or said by a press moved off, one point and one undo step on the up, saying "${POINT_ADDED}")`);
            continue;
          }
          if (await control.evaluate((e, s) => e.matches(s), ROUTE_OPTION)) {
            // 2.5.2 (CORE-12): a route in the route list is chosen on the up-event. Nothing is chosen or said on the
            // down; a press moved off the row sideways and released is abandoned (no route chosen, nothing said); the
            // whole press chooses it, and the Points column then shows that route (its own line, not NO_ROUTE).
            const box = await control.boundingBox();
            const x = box.x + box.width / 2, y = box.y + box.height / 2;
            const bad = [];
            const now = async () => ({ chosen: await control.getAttribute('aria-selected'), none: await page.getByText(NO_ROUTE, { exact: true }).count(), words: await said(page) });
            const rest = await now();
            if (rest.chosen !== 'false' || rest.none !== 1 || rest.words !== '') bad.push(`at rest it reads ${JSON.stringify(rest)}, not unchosen under "${NO_ROUTE}" with nothing said`);
            await pointer.down(x, y);
            await page.waitForTimeout(250);
            const down = await now();
            if (JSON.stringify(down) !== JSON.stringify(rest)) bad.push(`the down acted: ${JSON.stringify(down)}`);
            await pointer.move(box.x + box.width + 60, y);
            await pointer.up();
            await page.waitForTimeout(400);
            const off = await now();
            if (JSON.stringify(off) !== JSON.stringify(rest)) bad.push(`a press moved off it and released still acted: ${JSON.stringify(off)}`);
            await pointer.down(x, y);
            await pointer.up();
            await page.waitForTimeout(400);
            const whole = await now();
            if (whole.chosen !== 'true' || whole.none !== 0 || whole.words !== '') bad.push(`a whole press read ${JSON.stringify(whole)}, not the route chosen and its points shown, nothing said`);
            if (bad.length) problems.push(`${name}: ${bad.join('; ')}`);
            else done.push(`${name} (nothing chosen or said on the down, nothing by a press moved off, the route chosen and its points shown on the up)`);
            continue;
          }
          // CORE-12 stage 3: the scene panel's nine controls at rest are panel-pointer's, each walked there by its id;
          // here each is noted as met, by its id.
          const panelId = await control.evaluate((e, ids) => (ids.includes(e.id) ? e.id : ''), PANEL_AT_REST);
          if (panelId) { metPanel.add(panelId); continue; }
          if (!href && !isHelp && !skip && !offPlay && !offMove && !isOpen) { problems.push(`${name} is neither a link nor "Help": write its pointer journey (what its up-event does, and how a press is abandoned)`); continue; }
          const box = await control.boundingBox();
          const x = box.x + box.width / 2, y = box.y + box.height / 2;
          // A point well clear of every control, to move the press off to before release.
          const off = await page.evaluate((sel) => {
            const all = [...document.querySelectorAll(sel)];
            for (let py = 10; py < innerHeight; py += 20) for (let px = 10; px < innerWidth; px += 20) {
              const hit = document.elementFromPoint(px, py);
              if (hit && !all.some((c) => c.contains(hit) || hit.contains(c)) && all.every((c) => { const r = c.getBoundingClientRect(); return px < r.left - 30 || px > r.right + 30 || py < r.top - 30 || py > r.bottom + 30; })) return { x: px, y: py };
            }
            return null;
          }, CONTROLS);
          if (!off) { problems.push(`${name}: no clear point beside it to move a press off to`); continue; }
          const start = page.url();
          const acted = async () => page.url() !== start || (await helpDialog(page).isVisible()) || (await said(page)) !== '' || choosers > 0;
          await pointer.down(x, y);
          await page.waitForTimeout(250);
          if (await acted()) { problems.push(`${name} acted on the down-event`); continue; }
          await pointer.move(off.x, off.y);
          await pointer.up();
          await page.waitForTimeout(400);
          if (await acted()) { problems.push(`${name}: a press moved off it before release still acted`); continue; }
          await pointer.down(x, y);
          await pointer.up();
          if (isOpen) {
            await page.waitForTimeout(400);
            if (choosers !== 1) problems.push(`${name}: a whole press opened ${choosers} file chooser(s), not one`);
            else done.push(`${name} (the file chooser on the release)`);
            continue;
          }
          if (offPlay || offMove) {
            await page.waitForTimeout(400);
            if (await acted()) problems.push(`${name}, disabled, acted on a whole press`);
            else done.push(`${name} (disabled: nothing)`);
            continue;
          }
          if (skip) {
            const want = skip === 'start' ? SKIPPED_TO_START : SKIPPED_TO_END;
            if ((await said(page)) !== want) problems.push(`${name}: a whole press said ${JSON.stringify(await said(page))}, not ${JSON.stringify(want)}`);
            else done.push(name);
            continue;
          }
          if (isHelp) {
            await page.waitForTimeout(400);
            if (!(await helpDialog(page).isVisible())) { problems.push(`${name}: a whole press did not open Help`); continue; }
            done.push(name);
            // Inside Help, the switch: a point in the dialog clear of its controls to move the press off to.
            const sw = singleKeys(page), was = await sw.getAttribute('aria-checked');
            // Help scrolls at 1280 by 800 (FINDING-123, D264): with the nudge's two rows (brief 125) the switch sits below
            // the region's visible part, and a press at its unscrolled place lands outside Help and closes it.
            await sw.scrollIntoViewIfNeeded();
            const sbox = await sw.boundingBox();
            const sx = sbox.x + sbox.width / 2, sy = sbox.y + sbox.height / 2;
            const inner = await page.evaluate(({ sel, ctl }) => {
              const box = document.querySelector(sel)?.getBoundingClientRect();
              const all = [...document.querySelectorAll(ctl)].filter((c) => c.getBoundingClientRect().width > 0);
              if (!box) return null;
              for (let py = box.top + 10; py < box.bottom; py += 10) for (let px = box.left + 10; px < box.right; px += 10) {
                if (all.every((c) => { const r = c.getBoundingClientRect(); return px < r.left - 30 || px > r.right + 30 || py < r.top - 30 || py > r.bottom + 30; })) return { x: px, y: py };
              }
              return null;
            }, { sel: '[role=dialog]', ctl: CONTROLS });
            const swName = await named(sw);
            if (!inner) { problems.push(`${swName}: no clear point inside Help to move a press off to`); continue; }
            await pointer.down(sx, sy);
            await page.waitForTimeout(250);
            if ((await sw.getAttribute('aria-checked')) !== was) { problems.push(`${swName} turned on the down-event`); continue; }
            await pointer.move(inner.x, inner.y);
            await pointer.up();
            await page.waitForTimeout(250);
            if ((await sw.getAttribute('aria-checked')) !== was || !(await helpDialog(page).isVisible())) { problems.push(`${swName}: a press moved off it before release still acted`); continue; }
            await pointer.down(sx, sy);
            await pointer.up();
            await page.waitForTimeout(250);
            if ((await sw.getAttribute('aria-checked')) === was) problems.push(`${swName}: a whole press did not turn it`);
            else done.push(swName);
            continue;
          }
          const target = new URL(href, start).href;
          if (!(await arrives(page, target))) problems.push(`${name}: a whole press did not follow it to ${target} (at ${page.url()})`);
          else done.push(name);
        }
        // CORE-12 stage 3: each of the scene panel's nine met among the shell's controls, by its id (walked by panel-pointer).
        for (const id of PANEL_AT_REST) if (!metPanel.has(id)) problems.push(`#${id} was not met among the shell's controls`);
        const slid = slider.length > 0;
        record('2.5.7', slid && !problems.some((p) => p.startsWith('slider')), slid ? `of the page's dragging movements, this row checks the timeline's only: its thumb along the track has a single-pointer alternative with the same result: ${compared}; the preview's two (a point's, a group's) have the point's menu "Move" then one click, checked by point-move; the route list's drag has "Move route up" and "Move route down", checked by route-order-by-pointer` : problems.find((p) => p.startsWith('slider')) ?? 'the timeline was not met');
        record('2.5.2', !problems.length && done.length > 0 && slid, problems.length ? problems.join('; ') : done.length && slid ? `${done.length} button(s), link(s) and switch(es) do nothing on the down-event or on a press moved off before release, and, where enabled, act on a whole press, on the up-event: ${done.join(', ')}; the slider, ${slider.join(', ')}, moves on the down-event as a provisional scrub, which Escape aborts before the release (abort before completion) and the release completes, with no undo step` : 'no control to press, or the timeline not met');
      },
    },
    {
      // 1.4.13: the page's two pieces of content shown on hover or focus, both Carbon's tooltips: Help's "Close" (its
      // close button's) and the timeline's thumb (the value words, "0:00 of 0:02"). Each is shown both ways, by focus
      // and by the pointer resting on it. Shown is measured on the tooltip's content as drawn (a box, shown, its exact
      // words); hidden on the content's box alone (not drawn, whatever its words); the opposite state measured first.
      // Dismissible: one Escape hides it with the pointer unmoved, focus where it was and nothing else changed (the
      // timeline where it was); one case apart, Close, where one Escape closes Help, label and all: shown by hover with
      // focus elsewhere in Help, Carbon's Modal and Tooltip both hear Escape on the document (ruled with D195), and shown
      // by focus the kit's dialog takes Escape first (D206, superseding D186's first Escape hiding the label alone).
      // That tooltip is held to 1.4.13's exception, content that obscures nothing, measured shown by hover and shown by
      // focus (the pointer away), each at the run's width and at 320 px: its box and caret meet no words outside it and
      // no control or image but Close, and do not overlap Close itself (its icon, its box: clearOfTrigger), where they show, judged
      // by what is painted (two pictures of each overlap with the tooltip unpainted, with and without the words' parent
      // or the control; equal pictures, nothing of it shows there; obscures() below says how it checks itself). What
      // Escape does there is pinned (Help closed, focus on "Help"), so that a change in Carbon's listeners fails here and
      // the case is ruled again. Hoverable: shown by hover, the pointer moves in steps from the trigger onto the
      // content; shown by focus, the pointer, away, comes onto the content in steps from the side away from the trigger;
      // either way it rests there 1 s, past Carbon's leave delay (300 ms), the pointer's own last position on the
      // content, the content still shown (and, by focus, focus unmoved). Not claimed: the pointer leaving the content
      // again while focus stays. Persistent: held by focus or hover and nothing pressed, it is still shown after a rest
      // past every Carbon delay, and it goes when the focus or the pointer goes. The thumb's tooltip covers part of the
      // label "Timeline" while the thumb has focus: 1.4.13 allows that because one Escape hides it, which this journey
      // proves. Nothing is pressed; hovering has no touch form. A further piece of content shown on hover or focus
      // needs its own check here.
      name: 'content-on-hover-or-focus',
      method: 'j-hover',
      rows: ['1.4.13'],
      run: async ({ page, open, record }) => {
        const OFF = { x: 5, y: 5 };
        const rest = (ms) => page.waitForTimeout(ms);
        // The tooltip's content as drawn: Carbon puts role=tooltip on a wrapper the size of the trigger, and draws the
        // words in its .cds--popover-content, display none while closed.
        const tip = (sel) => page.evaluate((s) => {
          const c = document.querySelector(s)?.closest('.cds--popover-container')?.querySelector('[role=tooltip] .cds--popover-content');
          if (!c) return { shown: false, text: '', at: null };
          const r = c.getBoundingClientRect(), cs = getComputedStyle(c);
          return { shown: r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0, text: c.textContent ?? '', at: { x: r.x + r.width / 2, y: r.y + r.height / 2 } };
        }, sel);
        // Shown: the content drawn with these exact words. Hidden: the content not drawn at all, whatever its words, so
        // a tooltip left drawn with other words is not taken for hidden.
        const showing = async (sel, words) => { const t = await tip(sel); return t.shown && t.text === words; };
        const hidden = async (sel) => !(await tip(sel)).shown;
        // What the shown tooltip covers: its content's box (required to have a size, or the check fails) and its caret's,
        // against the client rectangles of every text node outside the tooltip (a Range over each) and the box of every
        // control and image but its own trigger and the elements holding it: for each, the rectangles where it overlaps
        // a box (geometry alone; blank space of an element is not content). Where it shows there is judged by what is
        // painted, as 1.4.13's "obscure" asks, not by hit-testing: each overlap's rectangle (grown outward to whole pixels,
        // kept inside the viewport) is pictured with the tooltip's content and caret unpainted but still hit (opacity 0,
        // no transition; never visibility or display, which would end the hover under test), the base, and again with the
        // candidate unpainted too (words: their parent element; a control or image: itself). Equal pictures: nothing of
        // it is painted there, so the tooltip hides nothing of it (words under Help's opaque container at 320 px). Unequal:
        // it shows there, and it is reported. Unpainting the words' parent unpaints its children too, so the measure can
        // report more than the words (the safe side); a candidate holding the tooltip or its trigger, which cannot be
        // unpainted alone, counts as showing. It checks itself: the bases are taken again after the candidates, and if
        // they differ the page under the tooltip is not still and nothing is established. It leaves the state as it
        // found it: every style it set is taken off (the element's own style attribute put back), and the journey then
        // checks the tooltip is still shown with its words and the pointer's last position unmoved.
        const obscures = async (sel) => {
          const found = await page.evaluate(([s, controls]) => {
            const trigger = document.querySelector(s), wrap = trigger?.closest('.cds--popover-container')?.querySelector('[role=tooltip]');
            const sized = (r) => !!r && r.width > 0 && r.height > 0;
            const contentEl = wrap?.querySelector('.cds--popover-content'), content = contentEl?.getBoundingClientRect();
            if (!sized(content)) return null;
            const caretEl = wrap.querySelector('.cds--popover-caret');
            const boxes = [content, caretEl?.getBoundingClientRect()].filter(sized);
            const W = innerWidth, H = innerHeight;
            const overlaps = (r) => (sized(r) ? boxes : []).flatMap((b) => {
              const left = Math.max(r.left, b.left), right = Math.min(r.right, b.right), top = Math.max(r.top, b.top), bottom = Math.min(r.bottom, b.bottom);
              if (!(left < right && top < bottom)) return [];
              const x = Math.max(0, Math.floor(left)), y = Math.max(0, Math.floor(top)), x2 = Math.min(W, Math.ceil(right)), y2 = Math.min(H, Math.ceil(bottom));
              return x2 > x && y2 > y ? [{ x, y, width: x2 - x, height: y2 - y }] : [];
            });
            const cands = [];
            const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              if (!n.textContent.trim() || wrap.contains(n) || getComputedStyle(n.parentElement).visibility === 'hidden') continue;
              const range = document.createRange(); range.selectNodeContents(n);
              const rects = [...range.getClientRects()].flatMap(overlaps);
              if (rects.length) cands.push({ label: `the words "${n.textContent.trim().slice(0, 30)}"`, el: n.parentElement, rects });
            }
            for (const e of document.querySelectorAll(`${controls}, img, svg, canvas, video, [role=img]`)) {
              if (e === trigger || trigger.contains(e) || e.contains(trigger) || wrap.contains(e)) continue;
              const rects = overlaps(e.getBoundingClientRect());
              if (rects.length) cands.push({ label: `the ${e.tagName.toLowerCase()} ${e.id || e.getAttribute('aria-label') || ''}`.trim(), el: e, rects });
            }
            // Unpainting and painting again: inline opacity 0 with no transition, each element's own style attribute
            // kept and put back (opacity taken off while the transition is still none, so nothing fades back in).
            const kept = new Map();
            const off = (els) => { for (const e of els) { if (!kept.has(e)) kept.set(e, e.getAttribute('style')); e.style.setProperty('transition', 'none', 'important'); e.style.setProperty('opacity', '0', 'important'); } };
            const on = (els) => { for (const e of els) { if (!kept.has(e)) continue; e.style.setProperty('transition', 'none', 'important'); e.style.removeProperty('opacity'); void getComputedStyle(e).opacity; const was = kept.get(e); kept.delete(e); if (was === null) e.removeAttribute('style'); else e.setAttribute('style', was); } };
            window.__paint = { tip: [contentEl, caretEl].filter(Boolean), cands: cands.map((c) => c.el), off, on };
            return cands.map((c) => ({ label: c.label, rects: c.rects, holds: c.el.contains(trigger) || c.el.contains(wrap) }));
          }, [sel, CONTROLS]);
          if (!found) return { hits: ['(no tooltip box to measure)'], still: true, candidates: 0, pictures: 0 };
          const key = (r) => `${r.x},${r.y},${r.width},${r.height}`;
          const shot = (r) => page.screenshot({ clip: r });
          const rects = [...new Map(found.flatMap((c) => c.rects).map((r) => [key(r), r])).values()];
          const hits = [], base = new Map();
          let pictures = 0;
          await page.evaluate(() => window.__paint.off(window.__paint.tip));
          for (const r of rects) { base.set(key(r), await shot(r)); pictures++; }
          for (const [i, c] of found.entries()) {
            if (c.holds) { hits.push(c.label); continue; }
            await page.evaluate((k) => window.__paint.off([window.__paint.cands[k]]), i);
            let shows = false;
            for (const r of c.rects) { if (!(await shot(r)).equals(base.get(key(r)))) shows = true; pictures++; }
            await page.evaluate((k) => window.__paint.on([window.__paint.cands[k]]), i);
            if (shows) hits.push(c.label);
          }
          let still = true;
          for (const r of rects) { if (!(await shot(r)).equals(base.get(key(r)))) still = false; pictures++; }
          await page.evaluate(() => window.__paint.on(window.__paint.tip));
          return { hits, still, candidates: found.length, pictures };
        };
        // What the shown tooltip covers of its own trigger (Codex's list, line 9): obscures() leaves the trigger and all
        // inside it out, so it would pass a label drawn over the trigger itself. Here, by geometry alone (no overlap at
        // all, so nothing painted there can be hidden): the content's box and the caret's against the trigger's icon (the
        // svg inside it, its painted content) and against the trigger's own box. Each overlap is its area in CSS pixels.
        const clearOfTrigger = (sel) => page.evaluate((s) => {
          const trigger = document.querySelector(s), wrap = trigger?.closest('.cds--popover-container')?.querySelector('[role=tooltip]');
          const box = (e) => { const r = e?.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? { x: r.x, y: r.y, width: r.width, height: r.height } : null; };
          const content = box(wrap?.querySelector('.cds--popover-content')), caret = box(wrap?.querySelector('.cds--popover-caret'));
          const icon = box(trigger?.querySelector('svg')), button = box(trigger);
          const area = (a, b) => (a && b ? Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)) : 0);
          // Close's focus outline (Codex's list, line 10): the border box grown by the computed outline-offset plus
          // outline-width, read from the page; null while no outline is drawn. Where the label's or the caret's box
          // overlaps it, the overlap's rectangle, settled below by what is painted there.
          const cs = trigger ? getComputedStyle(trigger) : null;
          const ow = cs ? parseFloat(cs.outlineWidth) || 0 : 0, oo = cs ? parseFloat(cs.outlineOffset) || 0 : 0;
          const grow = cs && cs.outlineStyle !== 'none' && ow > 0 ? oo + ow : null;
          const outline = button && grow !== null ? { x: button.x - grow, y: button.y - grow, width: button.width + 2 * grow, height: button.height + 2 * grow } : null;
          const overlap = (a, b) => { if (!a || !b) return null; const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y), w = Math.min(a.x + a.width, b.x + b.width) - x, h = Math.min(a.y + a.height, b.y + b.height) - y; return w > 0 && h > 0 ? { x, y, width: w, height: h } : null; };
          const overOutline = [overlap(content, outline), overlap(caret, outline)].filter(Boolean);
          return { content, caret, icon, button, outline, grow, overOutline, overIcon: area(content, icon) + area(caret, icon), overButton: area(content, button) + area(caret, button) };
        }, sel);
        // Whether the shown label paints anything inside `r`: two pictures of it, the label and its caret shown and then
        // unpainted (inline opacity 0, no transition, each style attribute put back), equal when it paints nothing there.
        const tipPaints = async (r) => {
          const clip = { x: Math.floor(r.x), y: Math.floor(r.y) };
          clip.width = Math.ceil(r.x + r.width) - clip.x; clip.height = Math.ceil(r.y + r.height) - clip.y;
          const shown = await page.screenshot({ clip });
          await page.evaluate(() => {
            window.__tipKept = [...document.querySelectorAll('[role=dialog] .cds--popover-container [role=tooltip] .cds--popover-content, [role=dialog] .cds--popover-container [role=tooltip] .cds--popover-caret')].map((e) => [e, e.getAttribute('style')]);
            for (const [e] of window.__tipKept) { e.style.setProperty('transition', 'none', 'important'); e.style.setProperty('opacity', '0', 'important'); }
          });
          const hidden = await page.screenshot({ clip });
          await page.evaluate(() => { for (const [e, was] of window.__tipKept) { e.style.removeProperty('opacity'); void getComputedStyle(e).opacity; if (was === null) e.removeAttribute('style'); else e.setAttribute('style', was); } window.__tipKept = null; });
          return { clip, paints: !shown.equals(hidden) };
        };
        const triggerClear = [];
        const clearOf = async (how, at, bad) => {
          const c = await clearOfTrigger('[role=dialog] .cds--modal-close');
          const where = `${how} ${at ? at.trim() : 'at the run\'s width'}`;
          if (!c.content || !c.icon || !c.button) { bad(`${where}: no box to measure against "Close" itself (label ${!!c.content}, icon ${!!c.icon}, button ${!!c.button})`); return; }
          if (c.overIcon > 0) bad(`${where}: the label or its caret covers ${c.overIcon.toFixed(1)} px² of Close's own icon`);
          if (c.overButton > 0) bad(`${where}: the label or its caret covers ${c.overButton.toFixed(1)} px² of the Close button's own box`);
          const r = (b) => `${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.width.toFixed(0)}x${b.height.toFixed(0)}`;
          let ring = '';
          if (how === 'shown by focus') {
            if (!c.outline) { bad(`${where}: no focus outline drawn on "Close" to measure against`); return; }
            const settled = [];
            for (const o of c.overOutline) {
              const { clip, paints } = await tipPaints(o);
              if (paints) bad(`${where}: the label or its caret paints over Close's focus outline (overlap ${r(o)}, ${(o.width * o.height).toFixed(1)} px², pixels ${r(clip)} differ with it unpainted)`);
              settled.push(`${r(o)} overlaps it, ${(o.width * o.height).toFixed(1)} px², painted nothing there`);
            }
            ring = `, focus outline ${r(c.outline)} (box grown ${c.grow.toFixed(0)} px: offset plus width, read from the page)${settled.length ? `: ${settled.join(', ')}` : ', no box over it'}`;
          }
          triggerClear.push(`${where}: label ${r(c.content)}${c.caret ? `, caret ${r(c.caret)}` : ''}, icon ${r(c.icon)}, button ${r(c.button)}, 0 px² over either${ring}`);
        };
        const focused = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName || '');
        // Where the pointer really is (its last mousemove), and whether the tooltip's drawn content is what lies under it.
        const track = () => page.evaluate(() => { window.__at = null; addEventListener('mousemove', (e) => { window.__at = { x: e.clientX, y: e.clientY }; }, true); });
        const onContent = () => page.evaluate(() => { const p = window.__at; return !!p && !!document.elementFromPoint(p.x, p.y)?.closest('[role=tooltip] .cds--popover-content'); });
        const centre = async (sel) => { const b = await page.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
        const TIPS = [
          {
            name: 'Close', trigger: '[role=dialog] .cds--modal-close', words: 'Close', byException: true,
            // Help opened from the keyboard, the pointer away; focus lands at the content's start, not on Close.
            setup: async () => { await open('shell'); await page.mouse.move(OFF.x, OFF.y); await helpButton(page).focus(); await page.keyboard.press('Enter'); await helpDialog(page).waitFor(); },
            // Shift+Tab from the content's start reaches Close (the kit's Dialog), past Help's scrollable region when its
            // content scrolls (brief 123).
            focus: async () => { await shiftTabToClose(page); },
            kept: async () => String(await helpDialog(page).isVisible()),
          },
          {
            // CORE-16 (Codex line 20): Joe's answer of 30 Nov, "(a) Drop it": the timeline's thumb shows no
            // bubble, so nothing is shown on its hover or focus and 1.4.13 does not apply to it; the time now and the whole
            // time stay shown at its two ends. Checked as that, below (quietly), not as a tooltip.
            name: 'the timeline', trigger: TIMELINE, words: '', quietly: true,
            setup: async () => { await open('shell'); await page.mouse.move(OFF.x, OFF.y); },
            focus: async () => { await page.locator(TIMELINE).focus(); },
            kept: async () => String((await atNow(page)).now),
          },
        ];
        // CORE-16: a trigger that shows nothing on hover or focus (`quietly`, the timeline by Joe's answer). What is
        // drawn: every element with a box that checkVisibility passes, with its own words, and every ::before or ::after
        // drawn with content. Taken with the pointer away and focus elsewhere; again once focus has rested on the trigger
        // 1.5 s; again (the page opened afresh) once the pointer, moved onto the thumb's drawn place, has rested 1 s; and
        // after both have gone. Anything drawn then that was not drawn before is content shown on hover or focus, and fails
        // (it would need 1.4.13's checks, which this case does not make). Its two end labels (the kit's
        // .setting-slider__end beside it) are shown, with words, before, during and after.
        const drawnNow = () => page.evaluate(() => {
          const out = [];
          for (const e of document.body.querySelectorAll('*')) {
            if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
            const r = e.getBoundingClientRect(), cls = typeof e.className === 'string' && e.className.trim() ? `.${e.className.trim().split(/\s+/).join('.')}` : '';
            const id = `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${cls}`, own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
            if (r.width > 0 && r.height > 0) out.push(`${id}${own ? ` "${own}"` : ''}`);
            for (const p of ['::before', '::after']) { const c = getComputedStyle(e, p); if (c.content !== 'none' && c.content !== 'normal' && c.display !== 'none') out.push(`${id}${p} ${c.content}`); }
          }
          return out;
        });
        const ends = (sel) => page.locator(sel).evaluate((e) => [...(e.closest('.setting-slider')?.querySelectorAll('.setting-slider__end') ?? [])].map((x) => (x.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && x.getBoundingClientRect().width > 0 ? x.textContent.trim() : '')));
        const quiet = [];
        const quietly = async (t, bad) => {
          const endsShown = async (when) => { const e = await ends(t.trigger); if (e.length !== 2 || e.some((x) => !x)) bad(`${when}: its two end labels not both shown with words (${JSON.stringify(e)})`); return e; };
          const fresh = (before, after) => { const had = new Set(before); return [...new Set(after.filter((x) => !had.has(x)))]; };
          const before = await drawnNow(), shown = [];
          shown.push(await endsShown('before'));
          await t.focus();
          if (!(await page.locator(t.trigger).evaluate((e) => e === document.activeElement))) bad('focus did not reach the trigger');
          await rest(1500);
          const onFocus = fresh(before, await drawnNow());
          if (onFocus.length) bad(`shown on focus: ${onFocus.slice(0, 3).join(', ')} (Joe's answer: nothing is shown)`);
          shown.push(await endsShown('on focus'));
          await t.setup();
          const before2 = await drawnNow(), f = await page.locator(t.trigger).evaluate((e) => (Number(e.value) - Number(e.min || 0)) / ((Number(e.max || 100) - Number(e.min || 0)) || 1));
          const on = await onTrack(page, f);
          await page.mouse.move(on.x, on.y, { steps: 5 });
          await rest(1000);
          if (!(await page.locator(t.trigger).evaluate((e) => e.matches(':hover')))) bad('the pointer did not rest on the trigger');
          const onHover = fresh(before2, await drawnNow());
          if (onHover.length) bad(`shown on hover: ${onHover.slice(0, 3).join(', ')} (Joe's answer: nothing is shown)`);
          shown.push(await endsShown('on hover'));
          await page.mouse.move(OFF.x, OFF.y, { steps: 5 });
          await rest(400);
          const left = fresh(before2, await drawnNow());
          if (left.length) bad(`after the pointer went: ${left.slice(0, 3).join(', ')} still drawn`);
          shown.push(await endsShown('after'));
          quiet.push(`${t.name}: nothing shown on its hover or focus (Joe's answer, 30 Nov: no bubble), so 1.4.13 does not apply to it; its two end labels shown before, on focus, on hover and after (${shown.map((e) => e.join(' / ')).join('; ')})`);
        };
        const problems = [], done = [], byFocusMeasured = [];
        for (const t of TIPS) {
          await t.setup();
          const words = t.words || (await atNow(page)).text;
          const bad = (what) => problems.push(`${t.name}: ${what}`);
          if (t.quietly) { await quietly(t, bad); continue; }
          // By focus.
          if (!(await hidden(t.trigger))) bad('shown before focus');
          await t.focus();
          if (!(await page.locator(t.trigger).evaluate((e) => e === document.activeElement))) bad('focus did not reach the trigger');
          if (!(await showing(t.trigger, words))) bad('not shown on focus');
          await rest(1500);
          if (!(await showing(t.trigger, words))) bad('focus held 1.5 s: no longer shown (persistent)');
          let who = await focused(), kept = await t.kept();
          if (t.byException) {
            // Close shown by focus (D206): one Escape closes Help, label and all, so the label is not dismissed alone;
            // 1.4.13 then rests on its exception, content that obscures nothing, measured here shown by focus with the
            // pointer away, at the run's width and at 320 px, each measure leaving the state as found (the label shown
            // with its words, focus unmoved); then one Escape closes Help with focus back on "Help".
            const byFocus = async (at) => {
              const before = await showing(t.trigger, words), was = await focused();
              const { hits, still, candidates, pictures } = await obscures(t.trigger);
              if (!before) bad(`shown by focus${at}: not shown when measured`);
              if (!still) bad(`shown by focus${at}: the page under the label is not still (its base pictures differ), so what it obscures is not established`);
              if (hits.length) bad(`shown by focus${at}: it obscures ${hits.join(', ')}`);
              await clearOf('shown by focus', at, bad);
              if (before && !(await showing(t.trigger, words))) bad(`shown by focus${at}: after the measure no longer shown with its words (the measure changed the state)`);
              if ((await focused()) !== was) bad(`shown by focus${at}: the measure moved focus from ${was} to ${await focused()}`);
              byFocusMeasured.push(`${at ? at.trim() : 'the run\'s width'}: ${candidates} overlap(s), ${pictures} picture(s)`);
            };
            await byFocus('');
            const width = page.viewportSize();
            await page.setViewportSize({ width: 320, height: width.height });
            await t.setup(); await t.focus();
            await byFocus(' at 320 px');
            await page.setViewportSize(width);
            await t.setup(); await t.focus();
            await page.keyboard.press('Escape');
            await rest(400);
            if (await helpDialog(page).isVisible()) bad('shown by focus: one Escape on "Close" left Help open (D206)');
            if (!(await focusIs(page, HELP))) bad(`shown by focus: after one Escape focus is on ${await focused()}, not "Help" (D206)`);
          } else {
            await page.keyboard.press('Escape');
            await rest(400);
            if (!(await hidden(t.trigger))) bad('shown by focus: still shown after one Escape (dismissible)');
            if ((await focused()) !== who) bad(`shown by focus: Escape moved focus from ${who} to ${await focused()}`);
            if ((await t.kept()) !== kept) bad(`shown by focus: Escape changed what it must not (${kept} to ${await t.kept()})`);
          }
          // Hoverable when shown by focus: the pointer, away, comes onto the content from the side away from the trigger
          // (so it never passes over the trigger, which would show it by hover) in steps, and rests there 1 s.
          await t.setup(); await t.focus();
          if (!(await showing(t.trigger, words))) bad('not shown on focus before the pointer came');
          else {
            who = await focused();
            const from = await centre(t.trigger), box = await page.evaluate((s) => {
              const r = document.querySelector(s)?.closest('.cds--popover-container')?.querySelector('[role=tooltip] .cds--popover-content')?.getBoundingClientRect();
              return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height } : null;
            }, t.trigger);
            const dx = box.x - from.x, dy = box.y - from.y, len = Math.hypot(dx, dy) || 1;
            const reach = Math.abs(dx / len) * box.w / 2 + Math.abs(dy / len) * box.h / 2 + 20;
            const near = { x: box.x + (dx / len) * reach, y: box.y + (dy / len) * reach };
            await track();
            await page.mouse.move(near.x, near.y, { steps: 5 });
            for (let i = 1; i <= 5; i++) { await page.mouse.move(near.x + ((box.x - near.x) * i) / 5, near.y + ((box.y - near.y) * i) / 5); await rest(50); }
            const under = await onContent();
            await rest(1000);
            if (!under) bad('shown by focus: the pointer did not come to rest on the content');
            if (!(await showing(t.trigger, words))) bad('shown by focus: the pointer rested 1 s on the content: no longer shown (hoverable)');
            if ((await focused()) !== who) bad(`shown by focus: the pointer on the content moved focus from ${who} to ${await focused()}`);
          }
          await t.setup(); await t.focus();
          if (!(await showing(t.trigger, words))) bad('not shown on focus again');
          await page.keyboard.press('Tab');
          await rest(400);
          if (!(await hidden(t.trigger))) bad('still shown after focus went (persistent: it goes with the focus)');
          // By the pointer.
          await t.setup();
          if (!(await hidden(t.trigger))) bad('shown before hover');
          const on = await centre(t.trigger);
          await page.mouse.move(on.x, on.y, { steps: 5 });
          await rest(500);
          if (!(await showing(t.trigger, words))) bad('not shown on hover');
          await rest(1500);
          if (!(await showing(t.trigger, words))) bad('hover held 1.5 s: no longer shown (persistent)');
          const to = (await tip(t.trigger)).at;
          if (!to) bad('no content to move onto');
          else {
            await track();
            for (let i = 1; i <= 10; i++) { await page.mouse.move(on.x + ((to.x - on.x) * i) / 10, on.y + ((to.y - on.y) * i) / 10); await rest(50); }
            const under = await onContent();
            await rest(1000);
            if (!under) bad('the pointer did not come to rest on the content');
            if (!(await showing(t.trigger, words))) bad('the pointer rested 1 s on the content: no longer shown (hoverable)');
          }
          await page.mouse.move(OFF.x, OFF.y, { steps: 3 });
          await rest(700);
          if (!(await hidden(t.trigger))) bad('still shown 700 ms after the pointer went (persistent: it goes with the pointer)');
          await t.setup(); await track();
          await page.mouse.move(on.x, on.y, { steps: 5 });
          await rest(500);
          if (!(await showing(t.trigger, words))) bad('not shown on hover again');
          if (t.byException) {
            // Close shown by hover: dismissal is not required of content that obscures nothing (1.4.13's exception),
            // measured here at the run's width and, below, at 320 px; after each measure, the state it found: the
            // tooltip still shown with its words, the pointer's last position unmoved.
            const measured = async (at) => {
              const was = await page.evaluate(() => window.__at), before = await showing(t.trigger, words);
              const { hits, still } = await obscures(t.trigger);
              if (!still) bad(`shown by hover${at}: the page under the tooltip is not still (its base pictures differ), so what it obscures is not established`);
              if (hits.length) bad(`shown by hover${at}: it obscures ${hits.join(', ')}`);
              await clearOf('shown by hover', at, bad);
              if (before && !(await showing(t.trigger, words))) bad(`shown by hover${at}: after the measure no longer shown with its words (the measure changed the state)`);
              const now = await page.evaluate(() => window.__at);
              if (!was || !now || was.x !== now.x || was.y !== now.y) bad(`shown by hover${at}: the pointer's last position is not the one before the measure`);
            };
            await measured('');
            const width = page.viewportSize();
            await page.setViewportSize({ width: 320, height: width.height });
            await t.setup(); await track();
            const narrow = await centre(t.trigger);
            await page.mouse.move(narrow.x, narrow.y, { steps: 5 });
            await rest(500);
            if (!(await showing(t.trigger, words))) bad('not shown on hover at 320 px');
            await measured(' at 320 px');
            await page.setViewportSize(width);
            await t.setup();
            await page.mouse.move(on.x, on.y, { steps: 5 });
            await rest(500);
            if (!(await showing(t.trigger, words))) bad('not shown on hover before Escape');
            // Pinned as Carbon has it: one Escape closes Help, and focus goes back to "Help".
            await page.keyboard.press('Escape');
            await rest(400);
            if (await helpDialog(page).isVisible()) bad('shown by hover: one Escape left Help open (the pinned behaviour changed: rule again)');
            if (!(await focusIs(page, HELP))) bad(`shown by hover: after one Escape focus is on ${await focused()}, not "Help" (the pinned behaviour changed: rule again)`);
          } else {
            who = await focused(); kept = await t.kept();
            await page.keyboard.press('Escape');
            await rest(400);
            if (!(await hidden(t.trigger))) bad('shown by hover: still shown after one Escape (dismissible)');
            if ((await focused()) !== who) bad(`shown by hover: Escape moved focus from ${who} to ${await focused()}`);
            if ((await t.kept()) !== kept) bad(`shown by hover: Escape changed what it must not (${kept} to ${await t.kept()})`);
          }
          done.push(t.name);
        }
        record('1.4.13', !problems.length, problems.length ? problems.join('; ') : `${done.join(' and ')}: each shown by focus and by hover, and kept, shown either way, while the pointer moves onto it and rests; held past every delay; its content no longer drawn once the focus or the pointer goes; each hidden by one Escape with the pointer unmoved, focus kept and nothing else changed, except Close, shown by focus or by hover, which obscures no words and no other control where they are painted (two pictures of each overlap, the tooltip unpainted, with and without the words' parent or the control, equal; the page still under it; the state left as found), at the run's width and at 320 px (the exception; by focus: ${byFocusMeasured.join('; ')}), and covers nothing of "Close" itself, its icon or its box (by geometry), nor paints over its focus outline where the label's or caret's box overlaps it (by pixels, label shown and unpainted) (${triggerClear.join('; ')}), one Escape there closing Help with focus back on "Help" (D206)${quiet.length ? `; ${quiet.join('; ')}` : ''}`);
      },
    },
    {
      // 3.3.5: the shell's two fields. The timeline asks for no text: its help is its visible label, tied to it, and the
      // two times at its ends. The switch for single-key shortcuts in Help (drawn only while Help is open)
      // has its help: the sentence under it, visible once Help is open and tied to it by aria-describedby, so it is
      // read with the switch. A further field needs its own check here. The play bar's Play, disabled with nothing to
      // play, has its reason: the line under the group, visible, tied to it by aria-describedby and not in its name
      // (UI-06 J-21). CORE-12 (Codex round 1): the stop's rename field, opened by F2 in pen-drawn, has its help, the line
      // under it, visible and tied by aria-describedby. 4.1.3: the shell's one status region, role status, is empty
      // and nothing changes in the 2 s after the shell loads; a real key (Home, with the preview focused) raises
      // the editor's message in it, and focus stays on the preview. A further status region needs its own check here.
      // CORE-12 stage 3 (3.3.5): the scene panel's fields, PANEL. At rest its nine: the switch "Show image", its help
      // under it, visible and tied by aria-describedby; each slider, its visible label tied to it and its own two
      // visible end words, one each side of its track (the timeline's two times are read from its own slider too, no
      // longer from every slider on the page); the choice "Scene length", its visible label and its two choices; the
      // fields "Width" and "Height", each its visible label, which carries its unit. Then a project with a fixed
      // length opened, and the Fixed length field the same. Each number field at its limits, by the keyboard:
      // nothing, letters and 1e3, the whole number past each end and 1500.5 are each refused, the words shown under
      // the field, the field marked aria-invalid and the words tied by Carbon with aria-errormessage (read as the
      // field's error message), the typed text and focus kept. Whether the words are also in the field's accessible
      // description is computed and said, not required here: CORE-12 stage 3 (FINDING-270's second point, the owner's
      // "Announce it, as stage 1 does (Recommended)"): the kit's field now names them by aria-describedby as well, and
      // panel-field-error-announced requires it, with their saying in the status region. The error
      // clears on Escape, which gives the held value back, and as soon as the text is typed over; each end of the
      // range, and a value within it, is taken.
      name: 'fields-and-status',
      method: 'j-forms',
      rows: ['3.3.5', '4.1.3'],
      run: async ({ page, open, record, expect }) => {
        await open('shell');
        const rest = await shownFields(page).evaluateAll((all, [t, r, panel]) => all.map((e) => (e.matches(t) ? 'timeline' : e.matches(r) ? 'routes' : panel.includes(e.id) ? e.id : 'other')), [TIMELINE, ROUTE_LIST, PANEL_AT_REST]);
        await helpButton(page).click();
        await helpDialog(page).waitFor();
        const inHelp = await helpDialog(page).locator(FIELDS).filter({ visible: true }).evaluateAll((all, s) => all.map((e) => e.matches(s)), SWITCH);
        const fields = rest.length + inHelp.length;
        const onlySwitch = [...rest].sort().join() === ['routes', 'timeline', ...PANEL_AT_REST].sort().join() && inHelp.length === 1 && inHelp[0];
        // CORE-12: the route list's help, the line under it, visible and tied to it by aria-describedby.
        const routeHelp = await page.locator(ROUTE_LIST).evaluate((e) => {
          const id = e.getAttribute('aria-describedby'), el = id ? document.getElementById(id) : null;
          return el && el.getBoundingClientRect().height > 0 ? (el.textContent ?? '').replace(/\s+/g, ' ').trim() : '';
        });
        const helpText = await singleKeys(page).evaluate((e) => {
          const id = e.getAttribute('aria-describedby'), el = id ? document.getElementById(id) : null;
          return el && el.getBoundingClientRect().height > 0 ? (el.textContent ?? '').trim() : '';
        });
        await open('shell');
        const play = page.locator(PLAY);
        const reason = await play.evaluate((e) => {
          const id = e.getAttribute('aria-describedby'), el = id ? document.getElementById(id) : null;
          return el && el.getBoundingClientRect().height > 0 ? (el.textContent ?? '').trim() : '';
        });
        const playName = await named(play);
        // The timeline asks for no text: its help is its visible label, tied to it, and the two times at its ends.
        const timeline = await page.locator(TIMELINE).evaluate((e) => {
          const id = e.getAttribute('aria-labelledby'), label = e.labels?.[0] ?? (id ? document.getElementById(id) : null);
          const ends = [...(e.closest('.setting-slider')?.querySelectorAll('.setting-slider__end') ?? [])].map((x) => x.getBoundingClientRect().height > 0 ? (x.textContent ?? '').trim() : ''); // CORE-12 stage 3: its own slider's ends
          return { label: label && label.getBoundingClientRect().height > 0 ? (label.textContent ?? '').trim() : '', ends };
        });
        // CORE-12 (Codex round 1, finding 2): the stop's rename field, opened by F2 on Stop 1 in pen-drawn: its help, the line
        // under it, visible and tied to it by aria-describedby. Play is read first, as the shell has it.
        const playOff = await play.isDisabled();
        await open('pen-drawn');
        await page.locator(POINT_OPTION).first().focus();
        await page.keyboard.press('F2');
        const renameHelp = await page.locator(RENAME).evaluate((e) => {
          const el = document.getElementById(e.getAttribute('aria-describedby') ?? '');
          return el && el.getBoundingClientRect().height > 0 ? (el.textContent ?? '').trim() : '';
        }, undefined, { timeout: 2000 }).catch(() => 'no field');
        // CORE-12 stage 3: the scene panel's fields (the comment over this journey). The nine at rest, then the tenth
        // with a fixed length; then each number field at its limits.
        await open('shell');
        const panelProblems = [];
        const atRestReads = await panelReads(page, PANEL_AT_REST);
        for (const s of PANEL.filter((x) => !x.fixed)) panelProblems.push(...panelHelpProblems(s, atRestReads[s.id]));
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) panelProblems.push('the project with a fixed length did not open');
        const fixedField = PANEL.find((s) => s.fixed);
        panelProblems.push(...panelHelpProblems(fixedField, (await panelReads(page, [fixedField.id]))[fixedField.id]));
        const inDescription = new Set(), refusals = [];
        for (const s of PANEL.filter((x) => x.kind === 'field')) {
          const field = page.locator(`#${s.id}`);
          const held = (await fieldReads(page, s.id))?.value;
          if (held === undefined) { panelProblems.push(`the field "${s.label}" is not on the page`); continue; }
          for (const [text, words] of [...NO_NUMBERS.map((t) => [t, NOT_A_NUMBER]), ...s.past.map((t) => [t, s.range]), ['1500.5', s.range]]) {
            await typeOver(page, s.id, text);
            await page.keyboard.press('Enter');
            const asError = await expect(field).toHaveAccessibleErrorMessage(words, { timeout: 1000 }).then(() => true, () => false);
            const described = await expect(field).toHaveAccessibleDescription(new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), { timeout: 100 }).then(() => true, () => false);
            const got = await fieldReads(page, s.id);
            inDescription.add(described);
            if (!got.invalid || got.error !== words || !got.under || !got.tied || !asError || got.value !== text || !got.focus) panelProblems.push(`${JSON.stringify(text)} entered in "${s.label}" read ${JSON.stringify({ ...got, asError })}: not refused with ${JSON.stringify(words)} shown under it, the field marked aria-invalid, the words tied to it by aria-errormessage and read as its error message, the typed text kept and focus kept`);
          }
          refusals.push(`"${s.label}" refuses ${[...NO_NUMBERS, ...s.past, '1500.5'].map((t) => JSON.stringify(t)).join(', ')} (${JSON.stringify(NOT_A_NUMBER)} for the first ${NO_NUMBERS.length}, ${JSON.stringify(s.range)} for the rest) and takes ${s.limits.join(', ')} and ${s.good}`);
          // The error clears: Escape gives the held value back; then, refused again, the next text typed over it clears
          // it before Enter, and Enter takes that text.
          await page.keyboard.press('Escape');
          const escaped = await fieldReads(page, s.id);
          if (escaped.value !== held || escaped.invalid || escaped.tied || escaped.error || !escaped.focus) panelProblems.push(`Escape after a refusal in "${s.label}" read ${JSON.stringify(escaped)}: not the held ${held} back, the error gone and focus kept`);
          await typeOver(page, s.id, s.past[0]);
          await page.keyboard.press('Enter');
          const again = await fieldReads(page, s.id);
          await typeOver(page, s.id, s.good);
          const typed = await fieldReads(page, s.id);
          if (!again.invalid || again.error !== s.range || typed.invalid || typed.tied || typed.error) panelProblems.push(`"${s.label}", refused again with ${s.past[0]}, read ${JSON.stringify(again)}, and with ${s.good} typed over it, before Enter, ${JSON.stringify(typed)}: the error did not show and then clear as the text changed`);
          for (const text of [s.good, ...s.limits]) {
            await typeOver(page, s.id, text);
            await page.keyboard.press('Enter');
            const taken = await fieldReads(page, s.id);
            if (taken.value !== text || taken.invalid || taken.tied || taken.error || !taken.focus) panelProblems.push(`${text} entered in "${s.label}" read ${JSON.stringify(taken)}: not taken, with no error and focus kept`);
          }
        }
        const errorWhere = inDescription.has(true) ? (inDescription.has(false) ? 'for some refusals also in the field\'s accessible description and for others not' : 'also in the field\'s accessible description, named by its aria-describedby (the owner\'s answer to FINDING-270; panel-field-error-announced requires it and hears them said)') : 'not in the field\'s accessible description (the field has no aria-describedby), so read only where aria-errormessage is read';
        const fieldProblems = [
          renameHelp !== RENAME_HELP && `the rename field's help reads ${JSON.stringify(renameHelp)}, not ${JSON.stringify(RENAME_HELP)}, visible and tied to it by aria-describedby`,
          !onlySwitch && `${fields} field(s), at rest ${rest.join(', ')}; the shell has twelve, the route list, the timeline, the scene panel's nine and the switch in Help: write the check that reaches each other one's help`,
          routeHelp !== ROUTE_HELP && `the route list's help reads ${JSON.stringify(routeHelp)}, not ${JSON.stringify(ROUTE_HELP)}, visible and tied to it by aria-describedby`,
          !helpText && 'the switch has no visible help tied to it by aria-describedby',
          !playOff && 'Play is not disabled with nothing to play',
          reason !== NOTHING_TO_PLAY && `Play's description reads ${JSON.stringify(reason)}, not ${JSON.stringify(NOTHING_TO_PLAY)}, visible`,
          playName !== 'button "Play" [disabled]' && `Play is named ${playName}: the reason belongs in its description, not its name`,
          (timeline.label !== 'Timeline' || timeline.ends.join(' ') !== '0:00 0:02') && `the timeline's visible label and times read ${JSON.stringify(timeline)}, not "Timeline" with 0:00 and 0:02`,
          ...panelProblems,
        ].filter(Boolean);
        record('3.3.5', !fieldProblems.length, fieldProblems.length ? fieldProblems.join('; ') : `the shell's twelve fields have their help: the route list "Routes", its help under it, visible and tied to it by aria-describedby: ${JSON.stringify(routeHelp)}; the switch "Single-key shortcuts" in Help, its help under it, tied to it and read with it: ${JSON.stringify(helpText)}; the timeline, asking for no text, has its visible label "Timeline" tied to it and the two times at its ends, ${timeline.ends.join(' and ')}; Play, disabled with nothing to play, keeps its name and is described by the visible line under the play bar: ${JSON.stringify(reason)}; the stop's rename field, opened by F2, has its help under it, visible and tied to it: ${JSON.stringify(renameHelp)}; the scene panel's nine at rest, and the Fixed length field with a project of fixed length opened: the switch "Show image", its help under it, visible and tied to it by aria-describedby: ${JSON.stringify(SHOW_IMAGE_HELP)}; the sliders, each its visible label tied to it and its own two visible end words, one each side of its track (${PANEL.filter((s) => s.kind === 'slider').map((s) => `"${s.label}" ${s.ends.join(' and ')}`).join('; ')}); the choice "Scene length", its visible label tied to it, offering ${PANEL.find((s) => s.kind === 'choice').choices.join(' and ')}; the number fields, each its visible label tied to it and carrying its unit (${PANEL.filter((s) => s.kind === 'field').map((s) => `"${s.label}"`).join(', ')}); each number field at its limits, by the keyboard: ${refusals.join('; ')}; each refusal's words are shown under the field, the field is marked aria-invalid and the words are tied to it by aria-errormessage (Carbon's) and read as its error message, the typed text and focus kept; the words are ${errorWhere}; the error clears on Escape, which gives the held value back, and as soon as the text is typed over`);
        // CORE-09 stage 3 (sub-chat 275, group 5): the fields entered above were steps, so autosave kept this load's
        // session, and the shell opened next would offer it and say so. The shell this row reads is a first visit's,
        // with no saved session (noSavedSessions); the found message's hold is the announcer's rule, not checked here.
        await open('shell');
        await noSavedSessions(page);
        await open('shell');
        // Carbon's empty counter spans (COUNTER_ALERT) are live regions of the number fields' own, checked by the
        // journey field-counter-alerts-stay-empty; the shell's one live region is counted apart from them.
        const live = (await page.locator(LIVE).count()) - (await page.locator(COUNTER_ALERT).count());
        const statuses = await page.locator(STATUS).count();
        const atRest = await said(page);
        const changes = await page.evaluate(() => new Promise((done) => {
          let n = 0;
          const watch = new MutationObserver((list) => { n += list.length; });
          watch.observe(document.body, { subtree: true, childList: true, characterData: true });
          setTimeout(() => { watch.disconnect(); done(n); }, 2000);
        }));
        await page.locator(PREVIEW).focus();
        await page.keyboard.press('Home');
        const words = await said(page);
        const focusStays = await focusOn(page, PREVIEW);
        const byButton = [];
        for (const [sel, want] of [[SKIP_START, SKIPPED_TO_START], [SKIP_END, SKIPPED_TO_END]]) {
          await open('shell');
          await page.locator(sel).click();
          const got = await said(page);
          if (got !== want) byButton.push(`${sel} said ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
          if (!(await focusOn(page, sel))) byButton.push(`focus left ${sel} when it raised its message`);
        }
        const problems = [
          ...byButton,
          (live !== 1 || statuses !== 1) && `${live} live region(s), ${statuses} with role status: the shell has one, role status; write the check for any other`,
          atRest && `the status region shows ${JSON.stringify(atRest)} at rest`,
          changes && `the shell changed ${changes} time(s) in the 2 s after it loaded`,
          words !== SKIPPED_TO_START && `Home said ${JSON.stringify(words)} in the status region, not ${JSON.stringify(SKIPPED_TO_START)}`,
          !focusStays && 'focus left the preview when Home raised the message',
        ].filter(Boolean);
        record('4.1.3', !problems.length, problems.length ? problems.join('; ') : `one status region, role status, empty at rest; nothing changes in the 2 s after the shell loads; Home, pressed on the focused preview, says "${SKIPPED_TO_START}" in it and focus stays on the preview; "Skip to start" and "Skip to end", pressed, say "${SKIPPED_TO_START}" and "${SKIPPED_TO_END}" in it with focus kept on each`);
      },
    },
    {
      // 2.1.4, both ways: as the page opens, single-key shortcuts are on and < says "Skipped to start". Their switch
      // in Help, turned off by the keyboard, turns them off: J, K, L, comma, full stop, <, > and ? pressed on the page
      // and on the focused preview and "Skip to start" then say nothing, open nothing, follow nothing and move
      // the timeline not at all (a frame step says nothing even when on, D205), while Home still speaks (the listener
      // was live throughout), on the focused "Skip to start" too. Turned on again, full stop steps one frame, > says
      // "Skipped to end" and K the reason there is nothing to play.
      name: 'character-key-shortcuts',
      method: 'keyboard',
      rows: ['2.1.4'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const start = page.url();
        const problems = [];
        await page.keyboard.press('<');
        if ((await said(page)) !== SKIPPED_TO_START) problems.push(`with the switch on, < said ${JSON.stringify(await said(page))}, not ${JSON.stringify(SKIPPED_TO_START)}`);
        const off = await flipByKeyboard(page);
        if (off.before !== 'true') problems.push('the switch was not on as the page opened');
        if (off.after !== 'false') problems.push('Space on the switch did not turn it off');
        if (!off.back) problems.push('focus did not come back to "Help" after turning the switch off');
        if (!(await quiet(page))) problems.push('the status region did not empty');
        for (const where of ['the page', 'the focused preview', 'the focused "Skip to start"', 'the focused timeline']) {
          if (where === 'the page') await page.locator('header h1').click();
          else if (where === 'the focused preview') await page.locator(PREVIEW).focus();
          else if (where === 'the focused timeline') await page.locator(TIMELINE).focus();
          else await page.locator(SKIP_START).focus();
          for (const key of SINGLE_KEYS) {
            await page.keyboard.press(key);
            const words = await said(page);
            if (words) problems.push(`with the switch off, ${key} on ${where} said ${JSON.stringify(words)}`);
            if ((await atNow(page)).now !== 0) { problems.push(`with the switch off, ${key} on ${where} moved the timeline to ${String((await atNow(page)).now)}`); await page.keyboard.press('Home'); }
            if (await helpDialog(page).isVisible()) { problems.push(`with the switch off, ${key} on ${where} opened Help`); await page.keyboard.press('Escape'); }
            if (page.url() !== start) { problems.push(`${key} on ${where} left the shell for ${page.url()}`); break; }
          }
        }
        await page.locator('header h1').click();
        await page.keyboard.press('Home');
        if ((await said(page)) !== SKIPPED_TO_START) problems.push('Home said nothing with the switch off: the editor\'s keys were not listened for, so the check proves nothing');
        const on = await flipByKeyboard(page);
        if (on.before !== 'false' || on.after !== 'true') problems.push(`the switch read ${String(on.before)} when Help opened again and ${String(on.after)} after Space, not false then true`);
        if (!on.back) problems.push('focus did not come back to "Help" after turning the switch on');
        if (!(await quiet(page))) problems.push('the status region did not empty');
        await page.locator('header h1').click();
        await page.keyboard.press('.');
        if (!(await comesTo(page, 'n === 20'))) problems.push(`with the switch on again, full stop moved the timeline to ${String((await atNow(page)).now)}, not one frame (20)`);
        await page.keyboard.press('>');
        if ((await said(page)) !== SKIPPED_TO_END) problems.push(`with the switch on again, > said ${JSON.stringify(await said(page))}, not ${JSON.stringify(SKIPPED_TO_END)}`);
        if (!(await quiet(page))) problems.push('the status region did not empty');
        await page.keyboard.press('k');
        if ((await said(page)) !== NOTHING_TO_PLAY) problems.push(`with the switch on again, K said ${JSON.stringify(await said(page))}, not ${JSON.stringify(NOTHING_TO_PLAY)}`);
        record('2.1.4', !problems.length, problems.length ? problems.join('; ') : `single-key shortcuts can be turned off (D183): on as the page opens, < says "${SKIPPED_TO_START}"; with their switch in Help turned off by the keyboard, ${SINGLE_KEYS.join(' ')} pressed on the page, on the focused preview, on the focused "Skip to start" and on the focused timeline say, open, follow and move nothing while Home still says "${SKIPPED_TO_START}"; turned on again, full stop steps one frame (20 thousandths) and > says "${SKIPPED_TO_END}"`);
      },
    },
    {
      // With real key events: 2.4.3, Tab meets the reviewed controls in order; 3.2.2, the shell's one setting, the switch
      // in Help, turned off and on by Space changes no context (same page, no new window, Help still open, focus still on
      // the switch); 3.2.5, left
      // alone for 3 s nothing changes context, nothing refreshes the page and no link opens another window; P06, the
      // shell's one task by keyboard (since D209 took its link), turning single-key shortcuts off in Help, runs by Tab,
      // Enter, Space and Escape from a fresh open, and the same keys turn them on again, recovering the shell as it
      // opened; CONF03, the shell presents no process (PROCESSES).
      // CORE-12 stage 3: 3.2.2 takes in the scene panel's nine settings and the Fixed length field its choice shows,
      // each changed by the keyboard (the comment at the check says by which keys); the shell's settings are known
      // each by its id, so a further one fails until its check is written.
      name: 'keyboard-task',
      method: 'keyboard',
      rows: ['2.4.3', '3.2.2', '3.2.5', 'P06', 'CONF03'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const { order, problems } = await tabOrder(page, tab);
        record('2.4.3', !problems.length, problems.length ? problems.join('; ') : `Tab meets the ${order.length} reviewed control(s) in order, top to bottom: ${order.join(', ')}`);
        await open('shell');
        const start = page.url(), pages = page.context().pages().length;
        const context = [];
        const atRest = await shownFields(page).count();
        // CORE-12 stage 3: which settings the shell shows at rest, each by its id, not only how many.
        const settingsAtRest = await shownFields(page).evaluateAll((all) => all.map((e) => e.id));
        await page.locator(TIMELINE).focus();
        for (const key of ['Shift+ArrowRight', 'ArrowLeft']) {
          await page.keyboard.press(key);
          if (page.url() !== start || page.context().pages().length !== pages || !(await focusOn(page, TIMELINE))) context.push(`${key} on the timeline changed the page, opened a window or moved focus`);
        }
        if ((await atNow(page)).now !== 3) context.push('Shift+Right then Left on the timeline did not move it to 3');
        await helpButton(page).focus();
        await page.keyboard.press('Enter');
        await helpDialog(page).waitFor();
        const settings = atRest + await helpDialog(page).locator(FIELDS).filter({ visible: true }).count();
        if (settings !== 12 || JSON.stringify(settingsAtRest) !== JSON.stringify(['route-list', 'timeline', ...PANEL_AT_REST]) || (await page.locator(ROUTE_LIST).count()) !== 1) context.push(`${settings} setting(s), at rest ${settingsAtRest.map((id) => `#${id}`).join(', ')}; the shell has twelve, the route list, the timeline, the scene panel's nine (${PANEL_AT_REST.map((id) => `#${id}`).join(', ')}) and the switch in Help: write the check for any other`);
        await singleKeys(page).focus();
        for (const want of ['false', 'true']) {
          await page.keyboard.press('Space');
          if ((await singleKeys(page).getAttribute('aria-checked')) !== want) context.push(`Space did not turn the switch to ${want}`);
          if (page.url() !== start || page.context().pages().length !== pages) context.push('turning the switch changed the page or opened a window');
          if (!(await helpDialog(page).isVisible()) || !(await focusIs(page, SWITCH))) context.push('turning the switch closed Help or moved focus');
        }
        // CORE-12: the route list, the third setting. Its keys choose a route and change no context: ArrowDown (the choice
        // follows focus), Space, Enter, Home and End on Route 1 choose it and the Points column shows it; the page, its
        // windows and focus on the row stay, and Help stays shut. Help is closed first: its dialog is modal.
        await page.keyboard.press('Escape');
        await open('shell');
        const route = page.locator(ROUTE_OPTION).first();
        await route.focus();
        for (const key of ['ArrowDown', 'Space', 'Enter', 'Home', 'End']) {
          await page.keyboard.press(key);
          await page.waitForTimeout(150);
          if (page.url() !== start || page.context().pages().length !== pages || (await helpDialog(page).isVisible()) || !(await route.evaluate((e) => e === document.activeElement))) context.push(`${key} on the route list changed the page, opened a window or Help, or moved focus`);
          if ((await route.getAttribute('aria-selected')) !== 'true' || (await page.getByText(NO_ROUTE, { exact: true }).count()) !== 0) context.push(`${key} on the route list did not leave Route 1 chosen with its points shown`);
        }
        // CORE-12 stage 3: the scene panel's nine settings, and the Fixed length field its choice shows, each changed by
        // the keyboard as walked on the page (PROBE-270): the switch "Show image" by Space, off and on again; each
        // slider by ArrowRight, one step up, and ArrowLeft, back; each number field by a value typed over its own and
        // Enter; the choice "Scene length" by ArrowDown and ArrowUp where a closed select takes the arrows itself, and
        // by the letter F (both its choices begin with it) where an arrow opens the system's own list instead and
        // changes nothing by itself, as on macOS. After every key: the same page, no new window, Help shut, focus
        // still on the control; and the key did change the setting, so a key that does nothing proves nothing.
        // "Fixed length" chosen shows the Fixed length field with focus left on the choice; "From content" chosen
        // again takes it away, focus still on the choice. A fresh shell before, and the journey opens another after.
        await open('shell');
        const panelValue = (id) => page.evaluate((i) => { const e = document.getElementById(i); return e ? (e.getAttribute('aria-checked') ?? e.value) : null; }, id);
        const kept = async (s, how) => {
          await twoFrames(page);
          const lost = [page.url() !== start && 'changed the page', page.context().pages().length !== pages && 'opened a window', (await helpDialog(page).isVisible()) && 'opened Help', !(await focusOn(page, `#${s.id}`)) && 'moved focus'].filter(Boolean);
          if (lost.length) context.push(`${how} on "${s.label}" ${lost.join(', ')}`);
        };
        const pressed = async (s, key, want) => {
          await page.keyboard.press(key);
          await kept(s, key);
          const now = await panelValue(s.id);
          if (now !== want) context.push(`${key} on "${s.label}" left it at ${JSON.stringify(now)}, not ${JSON.stringify(want)}`);
        };
        const entered = async (s) => {
          const was = await panelValue(s.id);
          await typeOver(page, s.id, s.good);
          await page.keyboard.press('Enter');
          await kept(s, `${s.good} and Enter`);
          const now = await fieldReads(page, s.id);
          if (was === s.good || now?.value !== s.good || now.invalid) context.push(`${s.good} typed over ${JSON.stringify(was)} and entered in "${s.label}" left it reading ${JSON.stringify(now)}: not changed to ${s.good} and taken`);
        };
        const chosenBy = [];
        const choose2 = async (s, arrow, want) => {
          await page.keyboard.press(arrow);
          await kept(s, arrow);
          let by = arrow;
          if ((await panelValue(s.id)) !== want) { await page.keyboard.press('f'); await kept(s, 'the letter F'); by = `${arrow}, which opens the system's own list, then the letter F`; }
          const now = await panelValue(s.id);
          if (now !== want) context.push(`${by} on "${s.label}" left it at ${JSON.stringify(now)}, not ${JSON.stringify(want)}`);
          chosenBy.push(by);
        };
        const lengthChoice = PANEL.find((s) => s.kind === 'choice'), fixedField = PANEL.find((s) => s.fixed);
        for (const s of PANEL) {
          if (s.fixed) {
            if ((await panelValue(s.id)) === null) { context.push(`"${s.label}" is not shown with "Fixed length" chosen`); continue; }
            await entered(s);
            await page.locator(`#${lengthChoice.id}`).focus();
            await choose2(lengthChoice, 'ArrowUp', 'from content');
            const gone = await page.waitForFunction((i) => !document.getElementById(i), s.id, { timeout: 2000 }).then(() => true, () => false);
            if (!gone || !(await focusOn(page, `#${lengthChoice.id}`))) context.push(`"From content" chosen again ${gone ? 'took' : 'did not take'} the Fixed length field away, focus ${(await focusOn(page, `#${lengthChoice.id}`)) ? 'kept' : 'not kept'} on "Scene length"`);
            continue;
          }
          await page.locator(`#${s.id}`).focus();
          const was = await panelValue(s.id);
          if (s.kind === 'switch') {
            if (was !== 'true') context.push(`"${s.label}" read ${JSON.stringify(was)} in a new project, not on`);
            await pressed(s, 'Space', 'false');
            await pressed(s, 'Space', 'true');
          } else if (s.kind === 'slider') {
            await pressed(s, 'ArrowRight', String(Number(was) + 1));
            await pressed(s, 'ArrowLeft', was);
          } else if (s.kind === 'field') await entered(s);
          else {
            if (was !== 'from content' || (await panelValue(fixedField.id)) !== null) context.push(`"${s.label}" read ${JSON.stringify(was)} in a new project, the Fixed length field ${(await panelValue(fixedField.id)) === null ? 'not shown' : 'shown'}: not from content, with no such field`);
            await choose2(s, 'ArrowDown', 'fixed');
            const shows = await page.locator(`#${fixedField.id}`).waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false);
            if (!shows || !(await focusOn(page, `#${s.id}`))) context.push(`"Fixed length" chosen ${shows ? 'showed' : 'did not show'} the Fixed length field, focus ${(await focusOn(page, `#${s.id}`)) ? 'kept' : 'not kept'} on "${s.label}"`);
          }
        }
        record('3.2.2', !context.length, context.length ? context.join('; ') : `the shell's twelve settings change no context: the route list, whose ArrowDown, Space, Enter, Home and End choose Route 1 and show its points (same page, no new window, focus kept on the row, Help shut); the timeline moved by Shift+Right and Left (same page, no new window, focus kept on it), and the switch "Single-key shortcuts" in Help turned off and on by Space (same page, no new window, Help still open, focus still on the switch); and the scene panel's nine, with the Fixed length field its choice shows, each changed by the keyboard with the same page, no new window, Help shut and focus kept on the control: the switch "Show image" turned off and on by Space; the sliders "Tint", "Zoom", "Hold at start", "Hold at end" and "Frames a second" moved one step by ArrowRight and back by ArrowLeft; the choice "Scene length" set to "Fixed length" by ${chosenBy[0]}, which shows the Fixed length field and leaves focus on the choice, and to "From content" again by ${chosenBy[1]}, which takes the field away; the fields "Fixed length", "Width" and "Height" given ${PANEL.filter((s) => s.kind === 'field').map((s) => s.good).join(', ')} by typing and Enter`);
        await open('shell');
        await page.waitForTimeout(3000);
        const idle = page.url() === start && page.context().pages().length === pages;
        const refresh = await page.locator('meta[http-equiv="refresh" i]').count();
        const windows = await page.locator('a[target]:not([target="_self"]), form[target]:not([target="_self"])').count();
        const change = [!idle && 'the context changed while the shell was left alone', refresh && 'a meta refresh', windows && `${windows} link(s) or form(s) open another window`].filter(Boolean);
        record('3.2.5', !change.length, change.length ? change.join('; ') : 'left alone for 3 s nothing changed context; no refresh and no link opening another window');
        // P06: from a fresh open, Tab to "Help", Enter, Tab to the switch, Space, Escape; then the same to undo it.
        await open('shell');
        let reached = false;
        for (let i = 0; i < 20 && !reached; i++) { await tab(); reached = await focusIs(page, HELP); }
        const task = [];
        if (!reached) task.push('Tab did not reach "Help"');
        else {
          await page.keyboard.press('Enter');
          if (!(await helpDialog(page).waitFor({ timeout: 2000 }).then(() => true, () => false))) task.push('Enter on "Help" did not open it');
          else {
            for (let i = 0; i < 6 && !(await focusIs(page, SWITCH)); i++) await page.keyboard.press('Tab');
            const was = await singleKeys(page).getAttribute('aria-checked');
            await page.keyboard.press('Space');
            const now = await singleKeys(page).getAttribute('aria-checked');
            await page.keyboard.press('Escape');
            if (was !== 'true' || now !== 'false') task.push(`the switch read ${String(was)} then ${String(now)}, not on then off`);
            if (!(await backOnHelp(page))) task.push('focus did not come back to "Help" after the task');
            const again = await flipByKeyboard(page);
            if (again.before !== 'false' || again.after !== 'true' || !again.back) task.push(`turned on again it read ${String(again.before)} then ${String(again.after)}${again.back ? '' : ', focus not back on "Help"'}`);
          }
        }
        if (page.url() !== start) task.push(`the task left the shell for ${page.url()}`);
        record('P06', !task.length, task.length ? task.join('; ') : 'the shell\'s one task by keyboard, turning single-key shortcuts off in Help, runs from a fresh open by Tab to "Help", Enter, Tab to the switch, Space and Escape, with focus back on "Help"; the same keys turn them on again, recovering the shell as it opened');
        // CONF03: the shell's process boundary, observed. A form, or a link to another of the app's pages, means a process
        // may be presented: it is declared in PROCESSES and its journey runs every step.
        await open('shell');
        const forms = await page.locator('form').count();
        const inApp = await page.evaluate((origin) => [...document.querySelectorAll('a[href]')].filter((a) => a.origin === origin && a.pathname !== location.pathname).length, ORIGIN);
        record('CONF03', !PROCESSES.length && !forms && !inApp, PROCESSES.length ? `${PROCESSES.length} declared process(es): write the journey that runs every step of each` : forms || inApp ? `${forms} form(s) and ${inApp} link(s) to other pages of the app: declare the process they present in PROCESSES and run every step` : 'the shell presents no process: no form and no link to another of the app\'s pages; its one link leaves Route Plotter, so its destination is no step of a Route Plotter process');
      },
    },
    {
      // 4.1.3 (stage 6): "Open project" pressed and the journeys' project chosen: the status region says "Project
      // opened", once, and nothing else, with no alert and focus kept on the button; the line saying why Play is off is
      // gone; the position waits at the end (1000: D251, brief 127); Play pressed plays from 0, the position rising.
      // Criterion 3's open half on the page.
      name: 'open-a-project',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const heard = await hear(page);
        const wrong = [];
        if (!(await choose(page, await projectFile()))) wrong.push('a press on "Open project" opened no file chooser');
        if (!(await saysOpened(page))) wrong.push(`the status region never said "${OPENED}"`);
        await quiet(page);
        const texts = await heard();
        if (JSON.stringify(texts) !== JSON.stringify([OPENED])) wrong.push(`the status region said ${JSON.stringify(texts)}, not "${OPENED}" once and nothing else`);
        if (await alerts(page).count()) wrong.push('an alert showed');
        if (!(await focusOn(page, OPEN))) wrong.push('focus left "Open project"');
        if (await page.getByText(NOTHING_TO_PLAY).count()) wrong.push('the line saying why Play is off still shows');
        const from = (await atNow(page)).now;
        await page.locator(PLAY).click();
        const played = await sample(page, 30);
        const last = played.at(-1)[1];
        if (from !== 1000) wrong.push(`the position before Play was ${from}, not 1000 (the end)`);
        if (!(last > 0) || backwards(played).length) wrong.push(`after Play the position went ${played.map(([, v]) => v).join(', ')}, not rising from 0`);
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `"${OPENED}" said once and nothing else, no alert, focus kept on "Open project", the reason line gone, the position at 1000 (the end); Play played from 0 to ${last} thousandths in 30 frames`);
      },
    },
    {
      // D276 (a), kept as built: the parent chat's reading of the owner's answer of 2026-11-27, which stands unless he
      // objects (brief 145, ruling JC 4; widened by brief 147, ruling KA 3): Open over a route drawn since
      // the page opened asks first. In pen-drawn (two taps: the route has changed), the journeys' project chosen
      // through "Open project" shows one dialog, "Replace your route?", naming the file, with focus on "Keep my route".
      // It is then kept four ways, each from a fresh Open: one Escape, "Keep my route" by its button, the dialog's
      // Close, and a press outside it; each time the dialog is gone, the canvas reads as before (the same pixels),
      // "Open cancelled" is heard once more and nothing else, and focus is back on "Open project". Then a second ask
      // while one is shown (Codex on 3491f00): with the dialog up and focus moved by Tab to "Replace", the page's own
      // Open key (Cmd/Ctrl+O) opens nothing (the open dialog takes it, keydown.ts), and the button is behind the
      // dialog, so from the page a second ask comes only from a second picker opened before the first question
      // appeared, its file chosen after the question showed (were the second file chosen before the first question
      // appeared, the first open would be superseded and never ask). The journey holds that order itself: it presses
      // "Open project" twice, so both pickers are open before any file is chosen, then chooses the same file in the
      // first, moves focus to "Replace" once the question shows, then chooses in the second;
      // the first open is set aside unsaid (openLogic.ts point 14), one dialog stays, and focus goes back to "Keep my
      // route". Escape then keeps the route as before. Open again and "Replace": "Project opened" heard, the opened
      // project drawn (the canvas changed), focus back on "Open project". Open once more, nothing drawn since: no
      // dialog, "Project opened". It claims 3.3.4 (the one action that throws work away is confirmed); the runner
      // refuses 2.4.3 for a j-forms journey, so focus is read here as part of 3.3.4's result only. 3.3.6 (STACK-08,
      // brief 161): Open over changes is the page's one submission that throws work away, and it is confirmed; the
      // canvas edits are reversed by one Undo (a-delete-is-undone); the switch is turned back by itself; the timeline
      // is a position, not a submission.
      name: 'open-over-changes',
      method: 'j-forms',
      rows: ['3.3.4', '3.3.6'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        // The page's chooser catcher, before any chooser waiter here, so no waiter's end sends "off" (brief 180, line 37).
        await catchChoosers(page);
        const wrong = [];
        const question = page.getByRole('dialog', { name: 'Replace your route?' });
        const asked = () => question.waitFor({ state: 'visible', timeout: 6000 }).then(() => true, () => false);
        const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.tagName || 'nothing');
        const focusComesTo = (words) => page.waitForFunction((w) => document.activeElement?.textContent?.trim() === w, words, { timeout: 3000 }).then(() => true, () => false);
        const says = (w) => page.waitForFunction(([sel, words]) => document.querySelector(sel)?.textContent === words, [STATUS, w], { timeout: 6000 }).then(() => true, () => false);
        const drawn = await pixels(page);
        const heard = await hear(page);
        let cancels = 0;
        // After a way of keeping: the dialog gone, "Open cancelled" heard once more, the canvas as before, focus back.
        const keptBy = async (how) => {
          if (await question.count()) wrong.push(`${how} left the dialog open`);
          if (!(await says('Open cancelled'))) wrong.push(`"Open cancelled" was not said after ${how}`);
          await quiet(page);
          await twoFrames(page);
          cancels += 1;
          if ((await pixels(page)).hash !== drawn.hash) wrong.push(`after ${how} the canvas did not read as before the Open: the route was replaced`);
          if (!(await focusOn(page, OPEN))) wrong.push(`after ${how} focus was on "${await focused()}", not "Open project"`);
          const texts = await heard();
          if (JSON.stringify(texts) !== JSON.stringify(Array(cancels).fill('Open cancelled'))) wrong.push(`after ${how} the status region had said ${JSON.stringify(texts)}, not "Open cancelled" ${cancels} time(s) and nothing else`);
        };
        // (1) Asked, kept by Escape.
        if (!(await choose(page, await projectFile()))) wrong.push('a press on "Open project" opened no file chooser');
        if (!(await asked())) wrong.push('no "Replace your route?" dialog showed over a drawn route');
        else {
          if ((await page.getByRole('dialog').count()) !== 1) wrong.push(`${await page.getByRole('dialog').count()} dialogs showed, not one`);
          const text = await question.innerText();
          if (!/Replace your route with \S+\? What you have drawn is not saved and will be lost\./.test(text)) wrong.push(`the dialog read "${text}", not naming the file and saying the route will be lost`);
          const first = await focused();
          if (first !== 'Keep my route') wrong.push(`as the dialog opened focus was on "${first}", not "Keep my route"`);
          await page.keyboard.press('Escape');
          await keptBy('Escape');
        }
        // (1b) Kept by "Keep my route", by Close and by a press outside, each from a fresh Open.
        for (const [how, act] of [
          ['"Keep my route" by its button', () => question.getByRole('button', { name: 'Keep my route', exact: true }).click()],
          ['the dialog\'s Close', () => question.getByRole('button', { name: 'Close', exact: true }).click()],
          ['a press outside the dialog', () => page.mouse.click(4, 4)],
        ]) {
          if (!(await choose(page, await projectFile()))) wrong.push(`before ${how} a press on "Open project" opened no file chooser`);
          if (!(await asked())) wrong.push(`before ${how} no dialog showed over the drawn route`);
          else {
            await act();
            await keptBy(how);
          }
        }
        // (1c) A second ask while one is shown: one dialog, focus back on "Keep my route".
        {
          const chooser = () => page.waitForEvent('filechooser', { timeout: 3000 }).then((c) => c, () => null);
          const one = chooser();
          await page.locator(OPEN).click();
          const c1 = await one;
          const two = chooser();
          await page.locator(OPEN).click();
          const c2 = await two;
          if (!c1 || !c2) wrong.push(`two presses on "Open project" opened ${[c1, c2].filter(Boolean).length} file chooser(s), not two`);
          else {
            await c1.setFiles(await projectFile());
            if (!(await asked())) wrong.push('no dialog showed for the first of two files chosen');
            else {
              await page.keyboard.press('Tab');
              const moved = await focused();
              if (moved !== 'Replace') wrong.push(`Tab from "Keep my route" put focus on "${moved}", not "Replace"`);
              const { opened } = await pressOpenKey(page, 1500);
              if (opened) wrong.push('the Open key, pressed in the dialog, opened a file chooser');
              await c2.setFiles(await projectFile());
              if (!(await focusComesTo('Keep my route'))) wrong.push(`a second ask for the same file while the question showed left focus on "${await focused()}", not "Keep my route"`);
              if ((await page.getByRole('dialog').count()) !== 1) wrong.push(`after a second ask ${await page.getByRole('dialog').count()} dialogs showed, not one`);
              await page.keyboard.press('Escape');
              await keptBy('Escape on the second ask');
            }
          }
        }
        const kept = await heard();
        // (2) Asked, replaced.
        if (!(await choose(page, await projectFile()))) wrong.push('the press before "Replace" opened no file chooser');
        if (!(await asked())) wrong.push('no dialog showed on the Open before "Replace" over the drawn route');
        else {
          await question.getByRole('button', { name: 'Replace', exact: true }).click();
          if (!(await saysOpened(page))) wrong.push(`after "Replace" the status region never said "${OPENED}"`);
          if (await question.count()) wrong.push('"Replace" left the dialog open');
          await quiet(page);
          await twoFrames(page);
          if ((await pixels(page)).hash === drawn.hash) wrong.push('after "Replace" the canvas read as the drawn route: the project was not shown');
          if (!(await focusOn(page, OPEN))) wrong.push(`after "Replace" focus was on "${await focused()}", not "Open project"`);
        }
        const replaced = (await heard()).slice(kept.length);
        if (JSON.stringify(replaced) !== JSON.stringify([OPENED])) wrong.push(`after "Replace" the status region said ${JSON.stringify(replaced)}, not "${OPENED}" once`);
        // (3) Nothing drawn since the Open: no question.
        if (!(await choose(page, await projectFile()))) wrong.push('the third press on "Open project" opened no file chooser');
        if (!(await saysOpened(page))) wrong.push(`with nothing drawn since, the status region never said "${OPENED}"`);
        if (await page.getByRole('dialog').count()) wrong.push('with nothing drawn since the last Open a dialog showed');
        await quiet(page);
        record('3.3.6', !wrong.length, wrong.length ? wrong.join('; ') : 'Open over a drawn route is confirmed: "Replace your route?" asked, each way of keeping kept the route as before, only "Replace" opened the project');
        record('3.3.4', !wrong.length, wrong.length ? wrong.join('; ') : `over a drawn route Open asked "Replace your route?" in one dialog with focus on "Keep my route"; one Escape, "Keep my route" by its button, the dialog's Close and a press outside each kept the route (the canvas as before), said "Open cancelled" once more and put focus back on "Open project"; with focus moved to "Replace", the Open key opened nothing, and a second ask for the same file left one dialog with focus back on "Keep my route", and Escape kept the route; "Replace" opened the project, said "${OPENED}" once and put focus back on "Open project"; with nothing drawn since, Open asked nothing`);
      },
    },
    {
      // STACK-08 (briefs 164 and 165), 3.3.7 Redundant Entry: Open over a route drawn since the page opened is a process
      // of more than one step ("Open project", the file chosen, then "Replace your route?"). First, for reference,
      // two-stops.zip is opened on the page fresh (nothing drawn), and its canvas and timeline are read. Then, in
      // pen-drawn, the project chosen once, the dialog asks for nothing the user gave before: it names the file already
      // chosen ("Replace your route with <name>?"); its only controls are the buttons "Close", "Keep my route" and
      // "Replace", each once, and nothing else in it is focusable, of an entry tag or of a role outside INERT_ROLES
      // (DIALOG_CONTROLS, ENTRY, FOCUSABLE; brief 166, an allowlist); and "Replace" opens that file with no second
      // choice of file: no file chooser opens within 3 s of the press, "Project opened" is said, and the canvas and the
      // timeline read as the reference's, so the file opened is the one chosen (another project, or a cleared canvas,
      // reads otherwise). Save is not on the page yet; when it is, its steps need this check too.
      name: 'replace-asks-nothing-again',
      method: 'j-multi-step',
      rows: ['3.3.7'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const ENTRY = 'input, select, textarea, [contenteditable]:not([contenteditable="false"])';
        const FOCUSABLE = 'button, a[href], area[href], summary, iframe, embed, object, audio[controls], video[controls], [tabindex]';
        // The only roles an element in the dialog may carry beyond the three buttons' "button", each found there and
        // none operable: Carbon's Close button holds its tooltip, a span with role "tooltip" inside aria-hidden (found
        // by brief 165's first run and again by brief 166's), which shows the button's name and takes no input.
        const INERT_ROLES = { tooltip: "Carbon's Close tooltip: it shows the button's name and takes no input" };
        const DIALOG_CONTROLS = ['Close', 'Keep my route', 'Replace'];
        const file = await projectFile();
        await open('shell');
        let reference = null;
        if (!(await choose(page, await projectFile())) || !(await saysOpened(page))) wrong.push(`for reference, ${file.name} did not open on a fresh page`);
        else { await quiet(page); await twoFrames(page); reference = { canvas: await pixels(page), at: await atNow(page) }; }
        await open('pen-drawn');
        const question = page.getByRole('dialog', { name: 'Replace your route?' });
        const drawn = await pixels(page);
        if (reference && reference.canvas.hash === drawn.hash) wrong.push(`the reference ${file.name} reads as the drawn route, so the canvas cannot tell them apart`);
        let controls = [], read = 0, inerts = [];
        if (!(await choose(page, file))) wrong.push('a press on "Open project" opened no file chooser');
        if (!(await question.waitFor({ state: 'visible', timeout: 6000 }).then(() => true, () => false))) wrong.push('no "Replace your route?" dialog showed over a drawn route');
        else {
          const text = await question.innerText();
          if (!text.includes(`Replace your route with ${file.name}?`)) wrong.push(`the dialog read "${text}", not naming the file already chosen, ${file.name}`);
          // Every element in the dialog is read (Codex's list line 10, brief 166: an allowlist, not a list of roles to
          // catch): each one of an entry tag (ENTRY), focusable (FOCUSABLE: any tabindex, in the Tab order or not) or
          // with a role attribute, its role split into tokens, is kept with its name. Allowed only: the buttons
          // DIALOG_CONTROLS, each once (a <button> or role "button" alone, named by aria-label, aria-labelledby or
          // text); Carbon's focus landing (the dialog's body, a div with tabindex=-1, data-modal-primary-focus and no
          // role, where focus goes as the dialog opens), once; and an element neither focusable nor of an entry tag
          // whose every role token is in INERT_ROLES. Any other element so read, whatever its role or roles, fails
          // 3.3.7.
          controls = await question.locator('*').evaluateAll((els, [entry, focusable]) => ({ read: els.length, kept: els.map((e) => ({
            entry: e.matches(entry),
            focusable: e.matches(focusable),
            tag: e.tagName.toLowerCase(),
            roles: (e.getAttribute('role') || '').trim().split(/\s+/).filter(Boolean),
            landing: e.matches('div[tabindex="-1"][data-modal-primary-focus]:not([role])'),
            hidden: !!e.closest('[aria-hidden="true"]'),
            name: (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ') || e.textContent || '').trim(),
            html: e.outerHTML.slice(0, 80),
          })).filter((c) => c.entry || c.focusable || c.roles.length) }), [ENTRY, FOCUSABLE]);
          read = controls.read;
          controls = controls.kept;
          const expected = (c) => !c.entry && DIALOG_CONTROLS.includes(c.name) && (c.roles.length ? c.roles.length === 1 && c.roles[0] === 'button' : c.tag === 'button');
          const landing = (c) => c.landing && !c.entry && !c.roles.length;
          const inert = (c) => !c.entry && !c.focusable && c.roles.every((r) => Object.hasOwn(INERT_ROLES, r));
          const other = controls.filter((c) => !expected(c) && !landing(c) && !inert(c));
          inerts = controls.filter((c) => !expected(c) && !landing(c) && inert(c)).map((c) => `${c.roles.join(' ')} "${c.name}"${c.hidden ? ' (inside aria-hidden)' : ''}`);
          if (controls.filter(landing).length > 1) wrong.push('the dialog holds more than one focus landing');
          if (other.length) wrong.push(`the dialog holds ${other.length} element(s) beyond ${DIALOG_CONTROLS.join(', ')} that are focusable, of an entry tag or of a role outside ${Object.keys(INERT_ROLES).join(', ')}, which could ask again: ${other.map((c) => `${c.roles.join(' ') || c.tag} "${c.name}" ${c.html}`).join(' | ')}`);
          for (const n of DIALOG_CONTROLS) { const k = controls.filter((c) => expected(c) && c.name === n).length; if (k !== 1) wrong.push(`the dialog holds ${k} button(s) "${n}", not one`); }
          const askedAgain = page.waitForEvent('filechooser', { timeout: 3000 }).then(() => true, () => false);
          await question.getByRole('button', { name: 'Replace', exact: true }).click();
          if (!(await saysOpened(page))) wrong.push(`after "Replace" the status region never said "${OPENED}"`);
          if (await askedAgain) wrong.push('"Replace" opened a file chooser: the file was asked for again');
          await quiet(page);
          await twoFrames(page);
          const after = { canvas: await pixels(page), at: await atNow(page) };
          if (reference && after.canvas.hash !== reference.canvas.hash) wrong.push(`after "Replace" the canvas did not read as ${file.name} opened on a fresh page (hash ${after.canvas.hash}, ${after.canvas.drawn} pixels drawn; the reference's ${reference.canvas.hash}, ${reference.canvas.drawn}): the file chosen was not what opened`);
          if (reference && (after.at.now !== reference.at.now || after.at.text !== reference.at.text)) wrong.push(`after "Replace" the timeline read ${after.at.now} "${after.at.text}", not the reference's ${reference.at.now} "${reference.at.text}"`);
        }
        record('3.3.7', !wrong.length, wrong.length ? wrong.join('; ') : `Open over a drawn route takes three steps ("Open project", ${file.name} chosen, "Replace your route?") and asks for nothing already given: the dialog names ${file.name}; of the ${read} elements in it, read whole, the ${controls.length} focusable (any tabindex), of an entry tag (${ENTRY}) or with a role are the buttons ${DIALOG_CONTROLS.join(', ')}, each once, Carbon's focus landing (the dialog's body, tabindex=-1, no role) and, neither focusable nor of an entry tag, ${inerts.length ? inerts.join(', ') : 'nothing else'}, of the roles allowed (${Object.entries(INERT_ROLES).map(([r, why]) => `${r}: ${why}`).join('; ')}); and "Replace" opened that file with no second chooser within 3 s, "${OPENED}" said, the canvas and the timeline ("${reference.at.text}") reading as ${file.name} opened on a fresh page`);
      },
    },
    {
      // D251's first half (Joe, 26 Nov: "End, plus a guide"; brief 127): a project whose route ends in a trail opened, the
      // timeline waits at its end, its words "x of x" (the trail's run-on and Hold at end counted: longer than the empty
      // page's 0:02), and stays there with nothing pressed; the status region says "Project opened" and nothing else
      // (not "Skipped to end", not "Animation complete"); Play then plays from 0, the position rising.
      name: 'opens-at-the-end',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const empty = await atNow(page);
        const heard = await hear(page);
        const wrong = [];
        if (!(await choose(page, await projectFile(null, false, false, null, true)))) wrong.push('a press on "Open project" opened no file chooser');
        if (!(await saysOpened(page))) wrong.push(`the status region never said "${OPENED}"`);
        const at = await atNow(page);
        const halves = /^(\d+:\d\d) of (\d+:\d\d)$/.exec(at.text ?? '');
        if (at.now !== 1000) wrong.push(`after the open the position was ${at.now}, not 1000 (the end)`);
        if (!halves || halves[1] !== halves[2]) wrong.push(`after the open the time read "${at.text}", not "x of x"`);
        if (at.text === empty.text) wrong.push(`the time read "${at.text}", as the empty page did: the opened length was not taken`);
        const still = await sample(page, 20);
        await page.waitForTimeout(500);
        const later = await atNow(page);
        if (still.some(([, v]) => v !== 1000) || later.now !== 1000 || later.text !== at.text) wrong.push(`left alone the position went ${still.map(([, v]) => v).join(', ')}, then ${later.now} ("${later.text}"), not held at the end`);
        if ((await playLabel(page)) !== 'Play') wrong.push(`the play button reads "${await playLabel(page)}", not "Play"`);
        await quiet(page);
        const texts = await heard();
        if (JSON.stringify(texts) !== JSON.stringify([OPENED])) wrong.push(`the status region said ${JSON.stringify(texts)}, not "${OPENED}" once and nothing else`);
        await page.locator(PLAY).click();
        const played = await sample(page, 30);
        const last = played.at(-1)[1];
        if (!(played[0][1] <= 50) || !(last > played[0][1]) || backwards(played).length) wrong.push(`after Play the position went ${played.map(([, v]) => v).join(', ')}, not rising from 0`);
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `a trail's project opened: the time "${at.text}" (the empty page's "${empty.text}"), the position 1000 and held 20 frames and half a second with Play offered; "${OPENED}" said once and nothing else; Play played from ${played[0][1]} to ${last} thousandths in 30 frames`);
      },
    },
    {
      // D251's second half (Joe, 26 Nov: "End, plus a guide (d)"; D265; brief 128, BT): while the preview is not playing,
      // the editor's guide traces every line of every route and marks every point, whatever the line's look; while
      // playing it is gone. (1) A trail's project opened (opens-at-the-end's), paused at the end, where a trail draws
      // nothing: along 25 columns at 0.55 of the way from the first stop's x (0.25 of the square) to the second's
      // (0.75; 0.65 until brief 151, moved off the way arrow two thirds along, D275, whose white edge filled 6 of those
      // columns: PROBE-151/probe-guide.txt, 7 lit where the dashes light 13), the guide's dashes, some columns the line's colour (alpha 64 or more) and some bare (rowAt: dashed 6 on
      // and 4 off); at each stop, the line's colour opaque (strokeAt, near(); the stops' own markers read so with the
      // guide off too, probed: the guide's dot is proved at the copies, (4)). (2) Play: the position rises, and at that
      // place every column is bare (the trail's comet starts behind the head at the first stop and is nowhere near). (3)
      // Pause: "Animation paused", and the dashes are back; played through to "Animation complete", back again. (4) CARRY-F6: pen-drawn,
      // End, Escape, Cmd+A, Cmd+D, Escape: at each copy (2% right and down of its tap, joined to no line, so the
      // animation draws nothing for it: FINDING-124), 2 canvas px further from the line (the line passes 2.5 px from
      // it), a pixel bare before Cmd+D reads the line's colour opaque after Escape: its guide dot; the canvas is not as
      // before Cmd+D. Faults that fail it (PROBE-128/mut): (u) the guide drawn while playing fails (2); (w) the guide for
      // the selected route only fails (1), (3) and (4). (v) `playing` out of the drawer's Key does not fail it: in the page
      // a Pause, or the end, always brings a position not yet drawn (point 4g's frame late), so a frame is drawn anyway;
      // the Node test of point 4b holds it (previewLogic.test.ts, a Pause at the same position books). (5) D275 (brief 151): at
      // each of (1), (3) and (3b), round two thirds of the way (the trail's line runs one way, first stop to second), rows
      // 2 to 4 px off the line hold the route's colour and white (arrowAt): the way arrow, which the 2-wide guide never
      // reaches; in (2), playing, none. It claims nothing for an export (the import rules keep the guide out of one:
      // catalogue.editor.ts) and nothing spoken.
      name: 'the-guide',
      method: 'j-timing',
      rows: ['2.2.2'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        if (!(await choose(page, await projectFile(null, false, false, null, true))) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the trail\'s project did not open');
        if (!(await sizeSettled(page))) wrong.push('after the open the canvas was not its box times the ratio');
        await twoFrames(page);
        const opened = await pixels(page);
        const [x0, x1] = [squareX(opened, 0.25), squareX(opened, 0.75)];
        const along = x0 + 0.55 * (x1 - x0);
        const way = x0 + (2 / 3) * (x1 - x0);
        const arrowed = (a) => a.hue >= 1 && a.white >= 8;
        const lit = (p) => p[3] >= 64 && ORANGE.every((v, i) => Math.abs(p[i] - v) <= 24);
        const dashes = async () => { const row = await rowAt(page, along, 0.5); return { lit: row.filter(lit).length, alphas: row.map((p) => p[3]).join(', ') }; };
        const atEnd = await dashes();
        const arrowEnd = await arrowAt(page, way, 0.5);
        if (!arrowed(arrowEnd)) wrong.push(`paused at the end, round ${way.toFixed(4)} (two thirds along the one-way line) rows 2 to 4 px off it read ${arrowEnd.hue} of the line's colour and ${arrowEnd.white} white, not the way arrow (D275)`);
        if (!(atEnd.lit >= 5 && atEnd.lit <= 20)) wrong.push(`paused at the end, ${atEnd.lit} of 25 columns at ${along.toFixed(4)} are the line's colour (alphas ${atEnd.alphas}), not the guide's dashes`);
        const stops = [await strokeAt(page, x0, 0.5), await strokeAt(page, x1, 0.5)];
        if (!stops.every((p) => near(p, ORANGE))) wrong.push(`paused at the end the stops read ${stops.map((p) => p.join(', ')).join(' and ')}, not the line's colour`);
        await page.locator(PLAY).click();
        await page.waitForTimeout(250);
        const playing = await dashes();
        const arrowPlaying = await arrowAt(page, way, 0.5);
        const moving = await sample(page, 3);
        if (!(moving.at(-1)[1] > 0)) wrong.push(`after Play the position read ${moving.map(([, v]) => v).join(', ')}, not rising`);
        if (arrowPlaying.hue !== 0 || arrowPlaying.white !== 0) wrong.push(`playing, round ${way.toFixed(4)} rows 2 to 4 px off the line read ${arrowPlaying.hue} of the line's colour and ${arrowPlaying.white} white: the way arrow is drawn while playing`);
        if (playing.lit !== 0) wrong.push(`playing, ${playing.lit} of 25 columns at ${along.toFixed(4)} are the line's colour (alphas ${playing.alphas}): the guide is drawn while playing`);
        await page.locator(PLAY).click();
        if (!(await comesToWords(page, PAUSED))) wrong.push(`Pause: "${PAUSED}" was not said`);
        await twoFrames(page);
        const paused = await dashes();
        const arrowPaused = await arrowAt(page, way, 0.5);
        if (!arrowed(arrowPaused)) wrong.push(`paused again, round ${way.toFixed(4)} rows 2 to 4 px off the line read ${arrowPaused.hue} of the line's colour and ${arrowPaused.white} white, not the way arrow`);
        if (!(paused.lit >= 5 && paused.lit <= 20)) wrong.push(`paused again, ${paused.lit} of 25 columns at ${along.toFixed(4)} are the line's colour (alphas ${paused.alphas}), not the guide's dashes`);
        // (3b) Played through: at "Animation complete" the playing stops at the end, and the guide is back.
        await page.locator(PLAY).click();
        const done = await page.waitForFunction(([st, w]) => document.querySelector(st)?.textContent === w, [STATUS, COMPLETE], { timeout: 15000 }).then(() => true, () => false);
        if (!done) wrong.push(`"${COMPLETE}" was not said`);
        await twoFrames(page);
        const ended = await dashes();
        const arrowEnded = await arrowAt(page, way, 0.5);
        if (!arrowed(arrowEnded)) wrong.push(`at "${COMPLETE}" round ${way.toFixed(4)} rows 2 to 4 px off the line read ${arrowEnded.hue} of the line's colour and ${arrowEnded.white} white, not the way arrow`);
        if (!(ended.lit >= 5 && ended.lit <= 20)) wrong.push(`at "${COMPLETE}" ${ended.lit} of 25 columns at ${along.toFixed(4)} are the line's colour (alphas ${ended.alphas}), not the guide's dashes`);
        // (4) Duplicate's copies.
        await open('pen-drawn');
        const [first, second] = TAPS;
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const press = async (key) => { await page.keyboard.press(key); await settle(); };
        const box = await boxOf(page);
        const across = (0.02 * box.height) / box.width;
        const copies = [first, second].map(([fx, fy]) => [fx + across, fy + 0.02]);
        const dotsAt = () => page.locator(CANVAS).evaluate((c, [places, [a, b]]) => {
          const [dx, dy] = [(b[0] - a[0]) * c.width, (b[1] - a[1]) * c.height];
          const len = Math.hypot(dx, dy);
          const [nx, ny] = [dy / len, -dx / len];
          return places.map(([fx, fy]) => {
            const [x, y] = [fx * c.width, fy * c.height];
            const side = Math.sign((x - a[0] * c.width) * nx + (y - a[1] * c.height) * ny) || 1;
            return [...c.getContext('2d').getImageData(Math.floor(x + 2 * side * nx), Math.floor(y + 2 * side * ny), 1, 1).data];
          });
        }, [copies, [first, second]]);
        let tabs = 0;
        while (!(await focusOn(page, PREVIEW)) && tabs < 8) { await page.keyboard.press('Tab'); tabs += 1; }
        if (!(await focusOn(page, PREVIEW))) wrong.push('eight presses of Tab did not reach the preview box');
        await press('End');
        await press('Escape');
        const before = await dotsAt();
        const beforeCopy = (await pixels(page)).hash;
        await press(`${COMMAND}+a`);
        await press(`${COMMAND}+d`);
        await press('Escape');
        const after = await dotsAt();
        if (before.some((p) => near(p, ORANGE))) wrong.push(`before Cmd+D the copies' places already read ${before.map((p) => p.join(', ')).join(' and ')}`);
        if (!after.every((p) => near(p, ORANGE))) wrong.push(`after Cmd+D and Escape the copies' places read ${after.map((p) => p.join(', ')).join(' and ')}, not their guide dots in the line's colour`);
        if ((await pixels(page)).hash === beforeCopy) wrong.push('after Cmd+D and Escape the canvas is as before Cmd+D: the copies show nothing');
        record('2.2.2', !wrong.length, wrong.length ? wrong.join('; ') : `a trail's project paused at its end: at ${along.toFixed(4)} ${atEnd.lit} of 25 columns the guide's dashes (alphas ${atEnd.alphas}), both stops the line's colour; playing, none (alphas ${playing.alphas}); paused again, ${paused.lit} (the guide back); pen-drawn, after Cmd+A, Cmd+D and Escape, each copy's guide dot (${after.map((p) => p.join(', ')).join(' and ')}) where before Cmd+D there was ${before.map((p) => p.join(', ')).join(' and ')}`);
      },
    },
    {
      // The preview (brief 84, a; brief 128, BN): before any open the canvas is sized to its box times the pixel ratio
      // (a paint ran) and holds an empty scene's frame, nothing drawn; the golden opened, its pixels differ and the
      // position waits at the end (1000, as opens-at-the-end reads it: D251), the line's colour stands at the start's
      // place by arithmetic (a square fitted to the frame's height, centred: squareX) and at the middle the end's faded
      // line, read as the-preview-plays reads it (the line's colour at alpha 64 or more: near()'s 200 would pass with the
      // line gone) in every one of 25 columns there (rowAt: the guide drawn while paused, dashed, leaves some bare, so
      // only the frame's line passes; probed, PROBE-128/s3probe-run.txt); left alone a second, nothing changes (no
      // motion until Play: 2.2.2).
      name: 'the-preview-draws',
      method: 'j-timing',
      rows: ['2.2.2'],
      run: async ({ page, open, record }) => {
        await open('shell');
        await twoFrames(page);
        const wrong = [];
        const box = await boxOf(page);
        const empty = await pixels(page);
        const sized = [Math.round(box.width * box.ratio), Math.round(box.height * box.ratio)];
        if (empty.width !== sized[0] || empty.height !== sized[1]) wrong.push(`the canvas is ${empty.width} by ${empty.height}, not its box times the ratio, ${sized.join(' by ')}`);
        if (empty.drawn) wrong.push(`before any open ${empty.drawn} pixels are drawn, not an empty scene's none`);
        if (!(await choose(page, await projectFile())) || !(await saysOpened(page))) wrong.push('the project did not open');
        await twoFrames(page);
        const at = await atNow(page);
        const opened = await pixels(page);
        const x = squareX(opened, 0.25);
        const start = await strokeAt(page, x, 0.5);
        const row = await rowAt(page, 0.5, 0.5);
        const middle = row[12];
        if (at.now !== 1000) wrong.push(`after the open the position was ${at.now}, not 1000 (the end)`);
        if (opened.hash === empty.hash) wrong.push('the canvas did not change when the project opened');
        if (!near(start, ORANGE)) wrong.push(`at the start's place (${x.toFixed(4)}, 0.5) the canvas holds ${start.join(', ')}, not the line's #d55e00`);
        const bare = row.filter((p) => !(p[3] >= 64 && ORANGE.every((v, i) => Math.abs(p[i] - v) <= 24)));
        if (bare.length) wrong.push(`at the end ${bare.length} of 25 columns at the middle are not the line's colour (alphas ${row.map((p) => p[3]).join(', ')})`);
        await page.waitForTimeout(1000);
        if ((await pixels(page)).hash !== opened.hash) wrong.push('left alone a second, the canvas changed');
        record('2.2.2', !wrong.length, wrong.length ? wrong.join('; ') : `the canvas ${sized.join(' by ')}, its box times the ratio, empty before an open; the golden opened: changed, the position 1000 (the end), #d55e00 at (${x.toFixed(4)}, 0.5), the start's place ((${opened.width} - ${opened.height}) / 2 + 0.25 x ${opened.height}, over ${opened.width}), the line's colour in all 25 columns at the middle (${middle.join(', ')} at its centre); still over a second with nothing playing`);
      },
    },
    {
      // The preview (brief 84, b): Play moves the picture (two moments differ); Pause holds it (the same pixels half a
      // second on: a playing can be stopped, 2.2.2); played to the end, "Animation complete", the canvas holds what a
      // press of End draws from a fresh open, the whole line, the middle in the line's colour: the end is drawn.
      name: 'the-preview-plays',
      method: 'j-timing',
      rows: ['2.2.2'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        if (!(await choose(page, await projectFile())) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the project did not open');
        await page.locator(PLAY).click();
        await page.waitForTimeout(300);
        const one = await pixels(page);
        await page.waitForTimeout(300);
        const two = await pixels(page);
        if (one.hash === two.hash) wrong.push('playing, the canvas did not change between two moments 300 ms apart');
        await page.locator(PLAY).click();
        if (!(await comesToWords(page, PAUSED))) wrong.push(`Pause: "${PAUSED}" was not said`);
        await twoFrames(page);
        const paused = await pixels(page);
        await page.waitForTimeout(500);
        if ((await pixels(page)).hash !== paused.hash) wrong.push('paused, the canvas still changed');
        await page.locator(PLAY).click();
        const done = await page.waitForFunction(([st, w]) => document.querySelector(st)?.textContent === w, [STATUS, COMPLETE], { timeout: 12000 }).then(() => true, () => false);
        if (!done) wrong.push(`"${COMPLETE}" was not said`);
        if (!(await sizeSettled(page))) wrong.push('at "Animation complete" the canvas was not its box times the ratio');
        await twoFrames(page);
        const ended = await pixels(page);
        const middle = await strokeAt(page, 0.5, 0.5);
        await open('shell');
        if (!(await choose(page, await projectFile())) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the second open failed');
        await page.keyboard.press('End');
        if (!(await sizeSettled(page))) wrong.push('after End the canvas was not its box times the ratio');
        await twoFrames(page);
        const byEnd = await pixels(page);
        if (ended.hash !== byEnd.hash) wrong.push('at "Animation complete" the canvas is not what End draws from a fresh open');
        // At the end the line's trail stands faded behind the head (101 of 255 measured at the middle): its colour, seen.
        if (!(middle[3] >= 64 && ORANGE.every((v, i) => Math.abs(middle[i] - v) <= 24))) wrong.push(`at the end the middle holds ${middle.join(', ')}, not the line's colour`);
        record('2.2.2', !wrong.length, wrong.length ? wrong.join('; ') : `playing, the canvas changed between two moments; Pause held it half a second; at "${COMPLETE}" it equals End from a fresh open, the middle #d55e00: the end drawn`);
      },
    },
    {
      // The preview (brief 84, c; D202, the owner's choice): a project whose picture is 200 by 100 of #3366cc, its second
      // stop at (0.25, 1) so the line runs down x = 0.25 of it. The box takes the video's shape, not the picture's, and
      // the composer fits the picture inside (imageBounds, "fit", centred). (a) The golden's video, 1920 by 1080: the
      // picture (2 to 1) is wider than the frame (16 to 9), so it fills the width and its height is the width / 2, that
      // is 16/9 / 2 = 8/9 of the frame's; the bands are the top and bottom 1/18 each (0.0556). Picture (0.75, 0.25) and
      // (0.75, 0.75) fall at frame (0.75, 0.0556 + 0.25 x 8/9 = 0.2778) and (0.75, 0.7222): blue; (0.75, 0.02) and
      // (0.75, 0.98) are in the bands, where the background draws its white margin over the whole frame before the
      // picture, as the export does (background.ts, v3's): opaque white, not the picture. (b) The same with a video of
      // 1080 by 1920: the box is 9 to 16 and the picture's height is 9/16 / 2 = 9/32 of the frame's (0.2813), from 0.3594
      // to 0.6406: blue at (0.75, 0.40) and (0.75, 0.60), the white margin at (0.75, 0.2) and (0.75, 0.8). (c) The golden
      // opened again brings the box
      // back to 16 to 9: the shape follows the scene held. Each time the canvas is its box times the pixel ratio. (d)
      // The length is the picture's measure: 0.5 heights down a 2:1 picture is 0.25 widths, 1.25 s at the golden's speed
      // (0.2 widths a second), with a stop's 1.5 s and the 2 s hold 4.75 s, "0:04"; the same project with no picture
      // measures as a square, 0.5 widths, 2.5 s, 6 s, "0:06".
      name: 'the-preview-shows-the-picture',
      method: 'j-timing',
      rows: ['2.2.2'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        // Waits until the canvas has the shape asked (within 0.02), its box's size times the ratio (to a pixel) and the
        // blue at (fx, fy): the frame drawn at the box's settled size. CORE-06 (brief 111): Open's busy notice takes
        // room from the box while a project opens, and gives it back when it goes, so a frame of the right shape can
        // be drawn at the smaller size before the box grows again; `frameAs` still checks the size by itself. Brief 129:
        // so each open is waited out to `quiet` (the status emptied, about 2 s on) before `drawnAs`: the busy line goes
        // with "Project opened", the room is measured again a task later and the canvas follows a frame after that, so
        // a frame drawn at the smaller size in that gap met `drawnAs` and `frameAs` then read the grown box against it
        // (2 of 40 runs on f9e285b: 684 by 385 against 704 by 396; the canvas was its box at the next reading,
        // PROBE-129). Steps (b) and (c) waited `quiet` before their open, for the last "Project opened"; now each
        // open is followed by it, the first included, so the next one starts quiet as before.
        const drawnAs = (shape, fx, fy) => page.waitForFunction(([sel, rgb, shape, x, y]) => {
          const c = document.querySelector(sel);
          if (Math.abs(c.width / c.height - shape) > 0.02) return false;
          const box = c.parentElement.getBoundingClientRect(), s = Math.min(devicePixelRatio, 3);
          if (Math.abs(c.width - box.width * s) > 1 || Math.abs(c.height - box.height * s) > 1) return false;
          const [r, g, b, a] = c.getContext('2d').getImageData(Math.floor(x * c.width), Math.floor(y * c.height), 1, 1).data;
          return a > 200 && Math.abs(r - rgb[0]) <= 24 && Math.abs(g - rgb[1]) <= 24 && Math.abs(b - rgb[2]) <= 24;
        }, [CANVAS, BLUE, shape, fx, fy], { timeout: 3000 }).then(() => true, () => false);
        // The box's shape, the canvas as its box times the ratio (to a pixel), blue at `inside`, the white margin at `bands`.
        const frameAs = async (label, shape, inside, bands) => {
          const box = await boxOf(page);
          const { width, height } = await pixels(page);
          if (Math.abs(box.width / box.height - shape) > 0.02) wrong.push(`${label}: the box is ${box.width} by ${box.height}, not ${shape.toFixed(4)} wide to 1 high`);
          const scale = Math.min(box.ratio, 3);
          if (Math.abs(width - box.width * scale) > 1 || Math.abs(height - box.height * scale) > 1) wrong.push(`${label}: the canvas is ${width} by ${height}, not its box ${box.width} by ${box.height} times ${scale}`);
          for (const [x, y] of inside) { const p = await pixelAt(page, x, y); if (!near(p, BLUE)) wrong.push(`${label}: not the picture's #3366cc at (${x}, ${y}) (${p.join(', ')})`); }
          for (const [x, y] of bands) { const p = await pixelAt(page, x, y); if (!near(p, [255, 255, 255])) wrong.push(`${label}: not the white margin in a band at (${x}, ${y}) (${p.join(', ')})`); }
          return `${box.width} by ${box.height}`;
        };
        if (!(await choose(page, await projectFile(null, true))) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the project with no picture did not open');
        const square = (await atNow(page)).text?.split(' of ')[1];
        const png = await plainPng(page, 200, 100, '#3366cc');
        // (a) the golden's video, 1920 by 1080.
        if (!(await choose(page, await projectFile(png, true))) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the project with the picture did not open');
        if (!(await drawnAs(16 / 9, 0.75, 0.2778))) wrong.push('with the picture and a 1920 by 1080 video, no 16 to 9 frame with the blue at (0.75, 0.2778) came');
        const wide = await frameAs('1920 by 1080', 16 / 9, [[0.75, 0.2778], [0.75, 0.7222]], [[0.75, 0.02], [0.75, 0.98]]);
        const pictured = (await atNow(page)).text?.split(' of ')[1];
        // A picture that arrives late draws once, and then nothing moves: the same pixels half a second on (2.2.2).
        await twoFrames(page);
        const drawn = await pixels(page);
        await page.waitForTimeout(500);
        if ((await pixels(page)).hash !== drawn.hash) wrong.push('with the picture drawn and nothing playing, the canvas changed over half a second');
        // (b) the same project with a video of 1080 by 1920.
        if (!(await choose(page, await projectFile(png, true, false, { width: 1080, height: 1920 }))) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the project with an upright video did not open');
        if (!(await drawnAs(9 / 16, 0.75, 0.4))) wrong.push('with the picture and a 1080 by 1920 video, no 9 to 16 frame with the blue at (0.75, 0.4) came');
        const upright = await frameAs('1080 by 1920', 9 / 16, [[0.75, 0.4], [0.75, 0.6]], [[0.75, 0.2], [0.75, 0.8]]);
        // (c) the golden again.
        if (!(await choose(page, await projectFile(png, true))) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the project with the picture did not open again');
        if (!(await drawnAs(16 / 9, 0.75, 0.2778))) wrong.push('the golden opened again did not bring back a 16 to 9 frame with the blue at (0.75, 0.2778)');
        const again = await frameAs('1920 by 1080 again', 16 / 9, [[0.75, 0.2778], [0.75, 0.7222]], [[0.75, 0.02], [0.75, 0.98]]);
        // (d) the length's two readings.
        if (pictured !== '0:04') wrong.push(`with the picture the length reads "${pictured}", not the picture's measure, "0:04"`);
        if (square !== '0:06') wrong.push(`with no picture the length reads "${square}", not the square's "0:06"`);
        record('2.2.2', !wrong.length, wrong.length ? wrong.join('; ') : `the box takes the video's shape, not the picture's: ${wide} (16 to 9) with a 1920 by 1080 video, the 2:1 picture's #3366cc at (0.75, 0.2778) and (0.75, 0.7222) and the white margin in the bands at (0.75, 0.02) and (0.75, 0.98); ${upright} (9 to 16) with 1080 by 1920, blue at (0.75, 0.4) and (0.75, 0.6), the white margin at (0.75, 0.2) and (0.75, 0.8); ${again} again with the golden; the canvas its box times the ratio each time; the length "${pictured}" (0.25 widths, 4.75 s), not the square's "${square}" (6 s); still half a second on with nothing playing`);
      },
    },
    {
      // The preview (brief 84, e): the frames the composer draws, counted through the page (one clearRect a frame):
      // over a still second after an open, none; over sixty frames of a playing, some, and never more than one in a
      // frame (2.2.2: nothing moves unless played).
      name: 'the-preview-is-still',
      method: 'j-timing',
      rows: ['2.2.2'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        await countFrames(page);
        if (!(await choose(page, await projectFile())) || !(await saysOpened(page)) || !(await quiet(page))) wrong.push('the project did not open');
        await twoFrames(page);
        await page.evaluate(() => { window.__frames = 0; });
        await page.waitForTimeout(1000);
        const still = await page.evaluate(() => window.__frames);
        if (still) wrong.push(`over a still second the composer drew ${still} frames`);
        const counted = page.evaluate(() => new Promise((resolve) => {
          const each = []; let last = window.__frames;
          const tick = () => { each.push(window.__frames - last); last = window.__frames; if (each.length < 60) requestAnimationFrame(tick); else resolve(each); };
          requestAnimationFrame(tick);
        }));
        await page.locator(PLAY).click();
        const each = await counted;
        const most = Math.max(...each), total = each.reduce((a, b) => a + b, 0);
        if (most > 1) wrong.push(`playing, the composer drew ${most} frames in one`);
        if (total < 30) wrong.push(`playing, the composer drew ${total} frames in 60`);
        record('2.2.2', !wrong.length, wrong.length ? wrong.join('; ') : `no frame over a still second; playing, ${total} frames in 60, never more than one in one`);
      },
    },
    {
      // 4.1.3 (stage 6): Play and Pause pressed on a scene, by the pointer, as the play bar's claim says (PlayBar.tsx;
      // the words are the editor's transport's, transport.ts). Play: "Playing animation", the one button now named
      // "Pause", the position rising. Pause: "Animation paused", named "Play" again, the position then standing (thirty
      // frames, one value, neither the start nor the end). Play again goes on from there. Left to run out: "Animation
      // complete", once, named "Play", at the end; the status region said those four and nothing else. Play pressed at
      // the end plays from the start (the player's `play`, DEF-62) and says "Playing animation". The same element
      // throughout.
      name: 'play-and-pause',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        if (!(await choose(page, await projectFile())) || !(await saysOpened(page))) wrong.push('the journeys\' project was not opened');
        await quiet(page);
        const heard = await hear(page);
        const button = await page.locator(PLAY).elementHandle();
        const values = (s) => s.map(([, v]) => v);
        // How far a playing can have gone (Codex on brief 81, twice): bounded by what the playing did, never by the click,
        // since a page slow after the press holds time in which nothing plays (the player's first frame moves one frame's
        // worth however long it waited). A recorder starts a frame before the press and runs through it (`pressed`); of
        // the frames after the press, the first that has moved off `from` (for a restart, off 1000 and 0) is at most
        // from + 10, and each later one at most that value + ceil((t − t0) / 6) + 10, t0 the time of the frame before
        // that first move was seen: the timeline shows a frame's move at the next frame, and the first frame after a
        // long task can carry an early time (seen: blocked 300 ms, +3 then +16 in 17 ms). The journeys' scene is 6 s for
        // 1000 thousandths, one for each 6 ms of the frames' own clock, and 10 (60 ms) for a slow frame and rounding. A
        // resume from 30 that lands on 700, a restart that begins at 300 ms (50), fail. Beside those, from the first move
        // on, no sample is more than 20 past the one before it (Codex on brief 82): the player moves at most
        // `MAX_GAP_MS`, 100 ms, a frame (src/player/transport/transport.ts), which is 17 thousandths of the 6 s scene,
        // and 3 for rounding and a draw a frame late; one long interval no longer pays for a jump, so Codex's own
        // example, 30, 30, 33 at 300 ms, then 83 at 317 ms, is refused by these words (83 is 50 past 33).
        await page.locator(PLAY).evaluate((b) => b.addEventListener('click', () => { window.__pressedAt = performance.now(); }));
        // Presses Play with the recorder running; gives back [the frame's time, aria-valuenow] for `n` frames after it.
        const pressed = async (n) => {
          await page.evaluate(([sel, count]) => {
            window.__pressedAt = undefined;
            window.__rec = new Promise((resolve) => {
              const s = [], el = document.querySelector(sel);
              const tick = (t) => { s.push([t, Number((el.getAttribute('aria-valuenow') ?? el.value))]); if (s.filter(([u]) => u > (window.__pressedAt ?? Infinity)).length < count) requestAnimationFrame(tick); else resolve(s); };
              requestAnimationFrame(tick);
            });
            return new Promise((r) => requestAnimationFrame(() => r()));
          }, [TIMELINE, n]);
          await page.locator(PLAY).click();
          return page.evaluate(async () => { const s = await window.__rec; return s.slice(Math.max(0, s.findIndex(([t]) => t > window.__pressedAt) - 1)); });
        };
        // `s` from the last frame before the press: the frames after it, and the one before for t0.
        const past = (s, from, skip = () => false) => {
          const i = s.findIndex(([, v], k) => k > 0 && v !== from && !skip(v));
          if (i < 0) return [`it never moved off ${from}`];
          const [t1] = s[i - 1], [, v1] = s[i];
          // From the first move on every sample is kept (`skip` names only the leading ones, before it): a later 1000,
          // or any fall, on the restart or the resume is a playing gone back, and fails (Codex on brief 83).
          const moved = s.slice(i);
          const steps = moved.slice(1).flatMap(([t, v], k) => (v > moved[k][1] + 20 ? [`${v} straight after ${moved[k][1]}, a step of more than 20, at ${Math.round(t - t1)} ms after ${v1}`] : v < moved[k][1] ? [`${v} straight after ${moved[k][1]}, a fall, at ${Math.round(t - t1)} ms after ${v1}`] : []));
          return [...(v1 > from + 10 ? [`its first move was to ${v1}`] : []), ...s.slice(i + 1).filter(([t, v]) => v > v1 + Math.ceil((t - t1) / 6) + 10).map(([t, v]) => `${v} at ${Math.round(t - t1)} ms after ${v1}`), ...steps];
        };
        await page.locator(PLAY).click();
        if (!(await comesToWords(page, PLAYING))) wrong.push(`Play: "${PLAYING}" was not said`);
        if (!(await isNamed(page, 'Pause', button))) wrong.push('Play: the same button is not now named "Pause"');
        const rising = await sample(page, 10);
        if (!(rising.at(-1)[1] > rising[0][1]) || backwards(rising).length) wrong.push(`Play: the position went ${values(rising).join(', ')}`);
        await page.locator(PLAY).click();
        if (!(await comesToWords(page, PAUSED))) wrong.push(`Pause: "${PAUSED}" was not said`);
        if (!(await isNamed(page, 'Play', button))) wrong.push('Pause: the same button is not named "Play" again');
        const still = values(await sample(page, 30));
        const stood = still[0];
        if (new Set(still).size !== 1 || stood <= 0 || stood >= 1000) wrong.push(`Pause: over thirty frames the position was ${[...new Set(still)].join(', ')}`);
        const resumedAt = await pressed(10);
        const resumed = values(resumedAt.slice(1));
        if (resumed.some((v) => v < stood) || !(resumed.at(-1) > stood)) wrong.push(`Play again: from ${stood} the position went ${resumed.join(', ')}`);
        const jumped = past(resumedAt, stood);
        if (jumped.length) wrong.push(`Play again: from ${stood}, further than the playing allows: ${jumped.join(', ')}`);
        if (!(await isNamed(page, 'Pause', button))) wrong.push('Play again: the same button is not named "Pause"');
        const done = await page.waitForFunction(([st, w]) => document.querySelector(st)?.textContent === w, [STATUS, COMPLETE], { timeout: 12000 }).then(() => true, () => false);
        if (!done) wrong.push(`left to run: "${COMPLETE}" was not said`);
        if (!(await isNamed(page, 'Play', button))) wrong.push('at the end: the same button is not named "Play"');
        if ((await atNow(page)).now !== 1000) wrong.push(`at the end: the position is ${(await atNow(page)).now}`);
        await quiet(page);
        const once = await neverSays(page, COMPLETE, 2500);
        const texts = await heard();
        const expected = [PLAYING, PAUSED, PLAYING, COMPLETE];
        if (!once || JSON.stringify(texts) !== JSON.stringify(expected)) wrong.push(`the status region said ${JSON.stringify(await heard())}, not ${JSON.stringify(expected)}`);
        const againAt = await pressed(10);
        // The frame before the press, and any frame still showing the end (the move is shown a frame late), left out.
        const again = values(againAt.slice(1)).filter((v, k, a) => !(v === 1000 && a.slice(0, k + 1).every((u) => u === 1000)));
        if (!(await comesToWords(page, PLAYING))) wrong.push(`Play at the end: "${PLAYING}" was not said`);
        if (!(again.at(-1) < 500) || !(again.at(-1) > again[0]) || again[0] > 100) wrong.push(`Play at the end: the position went ${again.join(', ')}, not from the start`);
        const partWay = past(againAt, 0, (v) => v === 1000);
        if (partWay.length) wrong.push(`Play at the end: further from the start than the playing allows: ${partWay.join(', ')}`);
        if (!(await isNamed(page, 'Pause', button))) wrong.push('Play at the end: the same button is not named "Pause"');
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `by the pointer on the one button: Play, "${PLAYING}", named "Pause", rising; Pause, "${PAUSED}", named "Play", standing at ${stood} over thirty frames; Play again from ${stood}, no further than the playing allows and no step of more than 20 a sample; left to run, "${COMPLETE}" once at 1000; said ${JSON.stringify(expected)} and nothing else; Play at the end played from the start, no further than the playing allows and no step of more than 20 a sample`);
      },
    },
    {
      // 4.1.3 (stage 6, brief 81's step 4): while an open is under way Open draws one line, "Opening <name>…", in
      // Carbon's live region made polite (Open.tsx, point 4), gone by the time "Project opened" is said (the two
      // may come in one batch, so not "before"). A MutationObserver set on the page before the choice records
      // every text holding "Opening", with its nearest aria-live, and whether it was still there at a callback
      // where the status region said "Project opened"; no timed wait in the page and no slowed read (io's read is
      // async, so the line is drawn before it ends, the golden as it is). Carbon's nested assertive region (its
      // spinner's "loading", A11Y-03) is recorded, not failed. The line is one and can be seen (Codex on brief
      // 81, asked for by brief 83): at each of the observer's callbacks it also records how many lines there
      // were, and for each whether it has a box (getClientRects) and is not hidden (checkVisibility, with
      // visibility and opacity); a hidden line, or a callback that finds more than one, fails; between two
      // callbacks nothing is seen. Paint is not claimed: a quick open may end inside one frame.
      name: 'the-opening-line',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        await page.evaluate((st) => {
          window.__opening = [];
          new MutationObserver(() => {
            const lines = [...document.querySelectorAll('main *')].filter((e) => e.children.length === 0 && /Opening/.test(e.textContent ?? ''));
            const said = document.querySelector(st)?.textContent ?? '';
            for (const e of lines) window.__opening.push({ text: e.textContent, live: e.closest('[aria-live]')?.getAttribute('aria-live') ?? null, inner: [...(e.closest('[aria-live]')?.querySelectorAll('[aria-live]') ?? [])].map((n) => n.getAttribute('aria-live')), said, count: lines.length, shown: e.getClientRects().length > 0 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) });
          }).observe(document.body, { childList: true, subtree: true, characterData: true });
        }, STATUS);
        const file = await projectFile();
        const wrong = [];
        if (!(await choose(page, file)) || !(await saysOpened(page))) wrong.push(`"${OPENED}" was not said`);
        const seen = await page.evaluate(() => window.__opening);
        const words = `Opening ${file.name}\u2026`;
        const line = seen.filter((s) => s.text === words);
        if (!line.length) wrong.push(`"${words}" was never seen; seen ${JSON.stringify(seen.map((s) => s.text))}`);
        if (line.some((s) => s.live !== 'polite')) wrong.push(`the line's region was ${JSON.stringify([...new Set(line.map((s) => s.live))])}, not polite`);
        if (seen.some((s) => s.said === OPENED)) wrong.push(`the line was still there when "${OPENED}" was said`);
        if (line.some((s) => !s.shown)) wrong.push('the line was there but had no box or was hidden');
        const most = Math.max(0, ...seen.map((s) => s.count));
        if (most > 1) wrong.push(`${most} lines holding "Opening" at one of the observer's callbacks`);
        if (await page.locator('main').getByText('Opening', { exact: false }).count()) wrong.push('the line is still there after the open');
        const inner = [...new Set(line.flatMap((s) => s.inner))];
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `"${words}" seen, one line with a box and not hidden, in a polite region while the open was under way (Carbon's nested regions: ${JSON.stringify(inner)}, recorded), gone by the time "${OPENED}" was said`);
      },
    },
    {
      // 4.1.3 and DEF-67 (stage 6): a project opened while another plays: the status region never says "Animation
      // paused", says "Project opened", and the position waits at the opened project's end (1000: D251, brief 127) with
      // nothing playing.
      name: 'open-over-a-playing',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        await choose(page, await projectFile());
        await saysOpened(page);
        await page.locator(PLAY).click();
        const playing = await comesTo(page, 'n >= 50');
        const heard = await hear(page);
        const wrong = [];
        if (!playing) wrong.push('the first project did not play');
        await choose(page, await projectFile());
        if (!(await neverSays(page, PAUSED))) wrong.push(`the status region said "${PAUSED}"`);
        if (!(await saysOpened(page))) wrong.push(`the status region never said "${OPENED}"`);
        const texts = await heard();
        if (texts.includes(PAUSED)) wrong.push(`"${PAUSED}" was among what the region said: ${JSON.stringify(texts)}`);
        const still = await sample(page, 20);
        if (still.some(([, v]) => v !== 1000)) wrong.push(`the position went ${still.map(([, v]) => v).join(', ')}, not held at 1000 (the end)`);
        if ((await playLabel(page)) !== 'Play') wrong.push(`the play button reads "${await playLabel(page)}", not "Play"`);
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `opened over a playing: "${OPENED}" said, "${PAUSED}" never (the region said ${JSON.stringify(texts)}), the position at 1000 (the end) for 20 frames, Play offered`);
      },
    },
    {
      // 4.1.3 (stage 6): a file that is no project is refused by one alert (role alert, said by itself), titled with the
      // file's name and holding io's sentence whole, the status region saying nothing; focus stays on "Open project"
      // and the play bar is as it was. After Close the same file chosen again is a new choice, refused again.
      // 3.3.1 (STACK-08, brief 161): the error is identified and described in text: the alert's title names the item
      // (the file, "Could not open notes.txt") and its first sentence says what is wrong with it. 3.3.3: the
      // suggestion, "Choose a project saved by Route Plotter v4 (a .zip file).", is checked on its own, so a refusal
      // that lost it fails 3.3.3 and not 3.3.1 (4.1.3 holds the sentence whole, so fails too). Every other refusal to
      // open has its suggestion held by the unit test (src/adapters/io/words.test.ts), not by a journey.
      name: 'refused-not-a-project',
      method: 'j-forms',
      rows: ['4.1.3', '3.3.1', '3.3.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const heard = await hear(page);
        const bar = async () => JSON.stringify([await playLabel(page), await page.locator(PLAY).isDisabled(), (await atNow(page)).now, await page.getByText(NOTHING_TO_PLAY).count()]);
        const before = await bar();
        const wrong = [];
        await choose(page, TEXT_FILE);
        await alerts(page).first().waitFor({ timeout: 5000 }).catch(() => undefined);
        const count = await alerts(page).count();
        const words = ((await alerts(page).first().textContent({ timeout: 2000 }).catch(() => '')) ?? '').replace(/\s+/g, ' ');
        const title = ((await alerts(page).first().locator('.cds--inline-notification__title').textContent({ timeout: 2000 }).catch(() => '')) ?? '').trim();
        if (count !== 1) wrong.push(`${count} alert(s), not one`);
        if (title !== `Could not open ${TEXT_FILE.name}`) wrong.push(`the alert's title is ${JSON.stringify(title)}, not "Could not open ${TEXT_FILE.name}"`);
        if (!words.includes(NOT_A_PROJECT)) wrong.push(`the alert does not hold io's sentence whole: ${JSON.stringify(words)}`);
        const identified = [
          title !== `Could not open ${TEXT_FILE.name}` && `the alert's title is ${JSON.stringify(title)}: it does not name the file`,
          !words.includes(NOT_A_PROJECT_CAUSE) && `the alert does not say what is wrong in text ("${NOT_A_PROJECT_CAUSE}"): ${JSON.stringify(words)}`,
        ].filter(Boolean);
        record('3.3.1', !identified.length, identified.length ? identified.join('; ') : `the error identified and described in text: the alert's title names the item, "Could not open ${TEXT_FILE.name}", and it says "${NOT_A_PROJECT_CAUSE}"`);
        const suggested = words.includes(NOT_A_PROJECT_CHOICE);
        record('3.3.3', suggested, suggested ? `the alert suggests the correction: "${NOT_A_PROJECT_CHOICE}"` : `the alert suggests no correction ("${NOT_A_PROJECT_CHOICE}" not in ${JSON.stringify(words)})`);
        if (await neverSays(page, OPENED, 2500) === false || (await heard()).length) wrong.push(`the status region said ${JSON.stringify(await heard())}`);
        if (!(await focusOn(page, OPEN))) wrong.push('focus left "Open project"');
        if ((await bar()) !== before) wrong.push(`the play bar was ${before} and is ${await bar()}`);
        await page.getByRole('button', { name: 'Close' }).click();
        const gone = !(await alerts(page).count());
        if (!gone) wrong.push('Close left the alert');
        await choose(page, TEXT_FILE);
        const again = await alerts(page).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
        if (!again) wrong.push('the same file chosen again showed no alert');
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `one alert, "Could not open ${TEXT_FILE.name}" and io's sentence whole; the status region silent; focus kept; the play bar as it was; Close removed it, and the same file chosen again was refused again`);
      },
    },
    {
      // 1.3.5 and 3.3.2 (STACK-08, briefs 161 and 162): every field on the page, hidden ones included (FIELDS with
      // every input, type=hidden too, not only those shown), read in the shell, with Help open, and with the
      // "Replace your route?" dialog open over a drawn route.
      // The page has four: the file input under "Open project" (hidden: out of the layout, the tab order and the
      // accessibility tree; the button, named by its visible word, opens its chooser, kit/FileButton.tsx), the switch
      // "Single-key shortcuts" in Help, the slider "Timeline", and the slider's own number box, which Carbon's Slider
      // renders as an input of type=hidden (hideTextInput, kit/SettingSlider.tsx) labelled by the same visible
      // "Timeline"; the dialog holds none. 1.3.5: no field carries an `autocomplete` purpose and none takes typed
      // text, so none collects the user's own details (a field that does must carry its purpose). 3.3.2: each has a
      // visible label or instructions: the file input the visible "Open project" beside it, the switch its visible
      // label as its name, the slider its visible label "Timeline" tied to it, and its hidden number box that label
      // too; the canvas, an application, sits in the region under the visible heading "Preview" (its keys in Help's
      // tables). A further field, or any field inside the dialog, fails both until its check is written here.
      // CORE-12 (Codex round 1): the stop's rename field, opened by F2 in pen-drawn, a text input named by its visible
      // label "Rename Stop 1"; it takes typed text, a stop's label, which is no detail about the user.
      // CORE-12 stage 3: the scene panel adds ten (PANEL), so the journey reads sixteen fields: nine at rest in the
      // shell (the switch "Show image", five sliders, the choice "Scene length" and the number fields "Width" and
      // "Height") and the number field "Fixed length", read with a project of fixed length opened. 3.3.2: each is the
      // kind it is on the page and is named by its visible label, seen (not only present) and tied to it. 1.3.5: the
      // three number fields take typed text, a scene's length and a video's size, no detail about the user; none
      // carries `autocomplete`.
      name: 'inputs-purpose-and-labels',
      method: 'j-forms',
      rows: ['1.3.5', '3.3.2'],
      run: async ({ page, open, record }) => {
        // This journey's own inventory: the shared FIELDS with every input, type=hidden included, not only shown ones.
        const ALL = FIELDS.replace('input:not([type=hidden])', 'input');
        const read = () => page.locator(ALL).evaluateAll((all) => all.map((e) => {
          const by = e.getAttribute('aria-labelledby'), label = by ? document.getElementById(by) : (e.labels?.[0] ?? null);
          const before = e.previousElementSibling;
          return {
            // PROBE-282: a swatch is an ARIA radio with no id, named by its role.
            what: e.id ? `#${e.id}` : e.matches('[role=radio]') ? '[role=radio]'
              : `${e.tagName.toLowerCase()}[type=${e.getAttribute('type') ?? ''}]`,
            tag: e.tagName.toLowerCase(), type: e.getAttribute('type') ?? '', role: e.getAttribute('role') ?? '',
            autocomplete: e.getAttribute('autocomplete'), hidden: e.hidden, tabIndex: e.tabIndex,
            typed: e.isContentEditable || e.tagName === 'TEXTAREA' || ['textbox', 'searchbox', 'combobox'].includes(e.getAttribute('role') ?? '')
              || (e.tagName === 'INPUT' && !['file', 'hidden', 'checkbox', 'radio', 'range', 'button', 'submit', 'reset', 'image', 'color'].includes(e.getAttribute('type') ?? 'text')),
            opener: before && before.id === 'open-project' && before.getBoundingClientRect().height > 0 ? (before.textContent ?? '').trim() : '',
            labelledBy: label && label.getBoundingClientRect().height > 0 ? (label.textContent ?? '').trim() : '',
            // CORE-12 stage 3: the label is seen, more than one pixel each way and not hidden (Carbon's visually hidden
            // label is 1 px by 1 px, so its height alone says nothing); asked of the scene panel's fields.
            labelSeen: !!label && label.getBoundingClientRect().width > 1 && label.getBoundingClientRect().height > 1 && getComputedStyle(label).visibility !== 'hidden',
            // CORE-12 stage 4: a swatch (a radio of the kit's SettingColour): its group's legend, seen, its own name
            // (its aria-label, or its own words, "Line’s colour"), and the words its group is described by, seen.
            // PROBE-282: the group is the radio group the legend names (aria-labelledby), inside the fieldset.
            legend: (() => {
              const l = e.closest('fieldset')?.querySelector(':scope > legend'); const r = l?.getBoundingClientRect();
              return l && r.width > 1 && r.height > 1 && getComputedStyle(l).visibility !== 'hidden'
                ? (l.textContent ?? '').trim() : '';
            })(),
            ownName: e.getAttribute('aria-label')
              ?? (e.labels ? e.labels[0]?.textContent ?? '' : e.textContent ?? '').trim(),
            groupSaid: (() => {
              const f = e.closest('[role=radiogroup]') ?? e.closest('fieldset');
              const d = f ? document.getElementById((f.getAttribute('aria-describedby') ?? '').split(' ')[0]) : null;
              const r = d?.getBoundingClientRect();
              return d && r.width > 1 && r.height > 1 ? (d.textContent ?? '').trim() : '';
            })(),
          };
        }));
        const seen = [];
        await open('shell');
        seen.push(['the shell', await read()]);
        await helpButton(page).click();
        await helpDialog(page).waitFor();
        seen.push(['Help open', await read()]);
        const switchName = await named(page.getByRole('switch', { name: 'Single-key shortcuts', exact: true }));
        const switchShown = await helpDialog(page).getByText('Single-key shortcuts', { exact: true }).filter({ visible: true }).count();
        await open('pen-drawn');
        const question = page.getByRole('dialog', { name: 'Replace your route?' });
        const asked = (await choose(page, await projectFile())) && await question.waitFor({ state: 'visible', timeout: 6000 }).then(() => true, () => false);
        const inQuestion = asked ? await question.locator(ALL).count() : -1;
        if (asked) seen.push(['"Replace your route?" open', await read()]);
        if (asked) await page.keyboard.press('Escape');
        // CORE-12 (Codex round 1, findings 2 and 4): the stop's rename field, opened by F2 on Stop 1's row in pen-drawn.
        await open('pen-drawn');
        await page.locator(POINT_OPTION).first().focus();
        await page.keyboard.press('F2');
        const renaming = await page.locator(RENAME).waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false);
        if (renaming) seen.push(['the rename field open', await read()]);
        // CORE-12 stage 3: the scene panel's tenth field, Fixed length, is shown only while the scene's length is fixed:
        // a project with a fixed length opened in the shell, and every field read again.
        await open('shell');
        const fixedOpened = (await choose(page, await projectFile(undefined, false, true))) && await saysOpened(page);
        if (fixedOpened) seen.push(['a project with a fixed length opened', await read()]);
        // CORE-12 stage 4: the route panel's fields shown only while another allows it: Trail length (the line a trail)
        // and Total time (the lead timed by total time); pen-drawn's route shows the rest above.
        await open('route-panel-trail');
        seen.push(['the route panel with the line a trail', await read()]);
        await open('route-panel-total-time');
        seen.push(['the route panel with the lead timed by total time', await read()]);
        // CORE-12 stage 5a: the stop panel's More, open (its fields drawn only while it is), on a new route's Stop 2.
        await open('stop-panel-more');
        seen.push(['the stop panel with More open', await read()]);
        await open('shell');
        const heading = await page.getByRole('region', { name: 'Preview' }).getByRole('heading', { name: 'Preview', level: 2 }).filter({ visible: true }).count();
        const app = await page.getByRole('region', { name: 'Preview' }).getByRole('application').count();
        const known = {
          'input[type=file]': (f) => f.hidden && f.tabIndex === -1 && f.opener === 'Open project',
          '#single-keys': (f) => f.role === 'switch' && switchName.startsWith('switch "Single-key shortcuts"') && switchShown === 1,
          '#timeline': (f) => (f.role === 'slider' || (f.tag === 'input' && f.type === 'range')) && f.labelledBy === 'Timeline', // CORE-16: the range input
          // CORE-12: each list named by its visible heading over it, tied by aria-labelledby; neither takes typed text.
          '#route-list': (f) => f.role === 'listbox' && f.labelledBy === 'Routes',
          '#points-list': (f) => f.role === 'listbox' && f.labelledBy === 'Points',
          // Codex round 1: the rename field, a text input named by its visible label over it.
          // A text area since round 2 of the count begun again (a label may hold line breaks).
          '#stop-rename': (f) => f.tag === 'textarea' && f.labelledBy === 'Rename Stop 1',
          // CORE-12 stage 3: the scene panel's ten (PANEL), each what its kind is on the page (the switch a button of
          // role switch, a slider a range input, the choice a select, a number field a text input) and named by its
          // visible label, seen and tied to it (aria-labelledby for the switch, the label's `for` for the rest).
          ...Object.fromEntries(PANEL.map((s) => [`#${s.id}`, (f) => f.labelSeen && f.labelledBy === s.label && { switch: f.tag === 'button' && f.role === 'switch', slider: f.tag === 'input' && f.type === 'range', choice: f.tag === 'select', field: f.tag === 'input' && f.type === 'text' }[s.kind]])),
          // CORE-12 stage 4: the route panel's controls (ROUTE_FIELDS), each what its kind is and named by its visible
          // label, seen and tied to it; and its swatches, radios in a group whose legend ("Colour", "Head colour") is
          // seen, each named (a colour's name, or "Line’s colour" in words beside its chip), the group described by
          // the words under it naming the colour picked, seen.
          ...Object.fromEntries(ROUTE_FIELDS.map((s) => [`#${s.id}`, (f) => f.labelSeen && f.labelledBy === s.label && {
            switch: f.tag === 'button' && f.role === 'switch', slider: f.tag === 'input' && f.type === 'range',
            choice: f.tag === 'select', field: f.tag === 'input' && f.type === 'text' }[s.kind]])),
          // CORE-12 stage 5a: the stop panel's controls (STOP_FIELDS), the same: each what its kind is and named by its
          // visible label, seen and tied to it; its swatches those of the group "Marker colour", read with the rest.
          ...Object.fromEntries(STOP_FIELDS.map((s) => [`#${s.id}`, (f) => f.labelSeen && f.labelledBy === s.label && {
            switch: f.tag === 'button' && f.role === 'switch', slider: f.tag === 'input' && f.type === 'range',
            choice: f.tag === 'select', field: f.tag === 'input' && f.type === 'text' }[s.kind]])),
          '[role=radio]': (f) => ['Colour', 'Head colour', 'Marker colour', 'Label text colour', 'Label background']
            .includes(f.legend) && f.ownName !== '' && f.groupSaid !== '',
        };
        // Fields that take typed text which is not the user's own details, and why (1.3.5 asks a purpose only of those).
        const notTheirs = {
          '#stop-rename': "a stop's label on the user's route, not a detail about the user",
          // CORE-12 stage 3: the scene panel's three number fields take a figure about the scene or its video.
          '#clock-fixed-length': "a scene's length in milliseconds, not a detail about the user",
          '#export-width': "a video's width in pixels, not a detail about the user",
          '#export-height': "a video's height in pixels, not a detail about the user",
          // CORE-12 stage 4: the route panel's three number fields take a figure about the route's lead.
          '#lead-speed': "a lead's speed in image widths a second, not a detail about the user",
          '#lead-total-time': "a lead's total time in milliseconds, not a detail about the user",
          '#lead-starts-at': "when a lead starts, in milliseconds, not a detail about the user",
          // CORE-12 stage 5a: the stop panel's two number fields take a figure about a stop.
          '#stop-pause': "a stop's pause in seconds, not a detail about the user",
          '#stop-marker-size': "a stop's marker size in pixels, not a detail about the user",
          // CORE-12 stage 5b: Label size, a figure about a stop's label.
          '#stop-label-size': "a stop's label size in pixels, not a detail about the user",
        };
        const purpose = [], labels = [], found = new Set(), typed = new Set();
        if (!fixedOpened) purpose.push('the project with a fixed length did not open'), labels.push('the project with a fixed length did not open');
        if (!asked) purpose.push('no "Replace your route?" dialog showed over the drawn route'), labels.push('no "Replace your route?" dialog showed over the drawn route');
        if (!renaming) purpose.push('F2 on Stop 1 opened no rename field'), labels.push('F2 on Stop 1 opened no rename field');
        if (inQuestion > 0) {
          const line = `the "Replace your route?" dialog holds ${inQuestion} field(s): write their check here`;
          purpose.push(line), labels.push(line);
        }
        for (const [where, fields] of seen) {
          for (const f of fields) {
            found.add(f.what);
            if (f.typed) typed.add(f.what);
            if (f.autocomplete !== null) purpose.push(`${where}: ${f.what} carries autocomplete="${f.autocomplete}"`);
            if (f.typed && !notTheirs[f.what]) purpose.push(`${where}: ${f.what} takes typed text: check whether it collects the user's own details and carries their purpose`);
            if (!known[f.what]) {
              const line = `${where}: ${f.what} (${f.tag} ${f.type} ${f.role}) is a field this journey does not know: write its checks`;
              purpose.push(line), labels.push(line);
            } else if (!known[f.what](f)) labels.push(`${where}: ${f.what} has no visible label or instructions as written here (${JSON.stringify(f)}${f.what === '#single-keys' ? `, named ${switchName}, its words shown ${switchShown} time(s)` : ''})`);
          }
        }
        for (const what of Object.keys(known)) if (!found.has(what)) labels.push(`${what} was not found: the page changed; read it again`);
        if (heading !== 1 || app !== 1) labels.push(`the region "Preview" holds ${heading} visible heading(s) "Preview" and ${app} application(s), not one of each`);
        const list = [...found].join(', ');
        record('1.3.5', !purpose.length, purpose.length ? purpose.join('; ') : `every field, hidden ones included, in the shell, with Help open, with "Replace your route?" open, with the rename field open and with a project of fixed length opened (${list}): none carries an autocomplete purpose; the ${typed.size} that take typed text take no detail about the user (${[...typed].map((what) => `${what}, ${notTheirs[what]}`).join('; ')}), so none collects the user's own details`);
        record('3.3.2', !labels.length, labels.length ? labels.join('; ') : `each input has a visible label or instructions: the hidden file input, out of the tab order, opened by the visible button "Open project" beside it; the switch named by its visible label "Single-key shortcuts" in Help; the route list and the points list each by its visible heading over it ("Routes", "Points"), tied by aria-labelledby; the rename field by its visible label "Rename Stop 1"; the slider "Timeline" by its visible label tied to it, and its hidden number box (type=hidden) by the same label; "Replace your route?" holds no field; the canvas application sits in the region under the visible heading "Preview"; the scene panel's ten, each by its visible label, seen and tied to it: the switch "Show image" (aria-labelledby), the sliders ${PANEL.filter((s) => s.kind === 'slider').map((s) => `"${s.label}"`).join(', ')}, the choice "Scene length" and the number fields ${PANEL.filter((s) => s.kind === 'field').map((s) => `"${s.label}"`).join(', ')} (the Fixed length field shown with a project of fixed length opened); the route panel's and the stop panel's, each by its visible label, seen and tied to it, and their swatches by their groups' legends ("Colour", "Head colour", "Marker colour"), seen, the colour picked said under each (the stop panel's More read open)`);
      },
    },
    {
      // 3.3.6 (STACK-08, brief 161): a canvas edit is reversible. In pen-drawn, as edit-keys begins (Tab to the preview
      // box, End, Escape), Cmd/Ctrl+A then Delete takes both points away (neither marker drawn, nor the line between
      // them); one Undo draws the whole canvas as before the Delete (pixels' hash) and both markers again. Tap, move,
      // duplicate and the point menu's "Delete" are undone the same way (one Undo, the keyboard and pointer journeys);
      // Open over changes is confirmed (open-over-changes).
      name: 'a-delete-is-undone',
      method: 'j-forms',
      rows: ['3.3.6'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const press = async (key) => { await page.keyboard.press(key); await page.waitForTimeout(250); await twoFrames(page); };
        const marks = async () => ({ first: await markBeyond(page, first, second), second: await markBeyond(page, second, first) });
        const wrong = [];
        let tabs = 0;
        while (!(await focusOn(page, PREVIEW)) && tabs < 8) { await page.keyboard.press('Tab'); tabs += 1; }
        if (!(await focusOn(page, PREVIEW))) wrong.push('eight presses of Tab did not reach the preview box');
        await press('End');
        await press('Escape');
        await press(`${COMMAND}+a`);
        const before = (await pixels(page)).hash;
        const drawn = await marks();
        if (!drawn.first || !drawn.second) wrong.push(`before the Delete the markers read ${JSON.stringify(drawn)}, not both drawn`);
        await press('Delete');
        const gone = { ...(await marks()), line: orange(await strokeAt(page, 0.5, 0.5), 40) };
        if (gone.first || gone.second || gone.line) wrong.push(`after Delete the drawing read ${JSON.stringify(gone)}: the points were not taken away`);
        await press(UNDO);
        const back = await marks();
        if ((await pixels(page)).hash !== before || !back.first || !back.second) wrong.push(`after one Undo the canvas was ${(await pixels(page)).hash === before ? '' : 'not '}as before the Delete and the markers read ${JSON.stringify(back)}`);
        record('3.3.6', !wrong.length, wrong.length ? wrong.join('; ') : 'in pen-drawn, Cmd/Ctrl+A then Delete took both points away (neither marker nor the line drawn); one Undo drew the whole canvas as before the Delete, both markers again');
      },
    },
    {
      // 2.4.3 (stage 6): Close on a refusal's alert removes it and puts focus on "Open project", not on the page's
      // body, and Tab from there goes on to "Help" as the reviewed order has it.
      name: 'refused-close-returns-focus',
      method: 'j-order',
      rows: ['2.4.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        await choose(page, TEXT_FILE);
        await alerts(page).first().waitFor({ timeout: 5000 }).catch(() => undefined);
        const wrong = [];
        if (!(await alerts(page).count())) wrong.push('no alert showed');
        await page.getByRole('button', { name: 'Close' }).click();
        if (await alerts(page).count()) wrong.push('Close left the alert');
        if (!(await focusOn(page, OPEN))) wrong.push(`focus went to ${await page.evaluate(() => document.activeElement?.tagName ?? 'nothing')}, not "Open project"`);
        await page.keyboard.press('Tab');
        if (!(await focusOn(page, HELP))) wrong.push('Tab from "Open project" did not go on to "Help"');
        record('2.4.3', !wrong.length, wrong.length ? wrong.join('; ') : 'Close removed the alert and put focus on "Open project"; Tab went on to "Help"');
      },
    },
    {
      // 2.5.2 (stage 6, the echo, HANDOVER-65's test): Carbon's slider reports every change of its thumb, the echo of a
      // new position included; an echo of an older one would read as a nudge and scrub back. During a playing with no
      // input for 60 frames the position never goes backwards and gains what the frame clock gained (a scrub would lose
      // time); then a press held still on the track at 50 % moves the position there on the down-event, as a
      // provisional scrub, and nothing pulls it back after: it never goes backwards and the playing goes on from there.
      name: 'the-echo',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        await choose(page, await projectFile());
        await saysOpened(page);
        await page.locator(PLAY).click();
        const free = await sample(page, 60);
        const moving = free.filter(([, v]) => v > 0);
        const wrong = [];
        if (moving.length < 30) wrong.push(`the playing moved in only ${moving.length} of 60 frames`);
        const [[t0, v0], [t1, v1]] = [moving[0] ?? [0, 0], moving.at(-1) ?? [0, 0]];
        // GATE-06: the player moves at most `MAX_GAP_MS`, 100 ms, a frame (src/player/transport/transport.ts), so a
        // frame drawn late (a busy runner, a collection) gains 100 ms however long it waited; against the raw clock one
        // stall of about 150 ms in the sampled second failed this row with no fault. The clock counts each frame's
        // interval up to 100 ms, as the player does. A playhead that runs slow, stops or goes back still fails.
        const span = free.filter(([t]) => t >= t0 && t <= t1);
        const clock = span.slice(1).reduce((sum, [t], i) => sum + Math.min(t - span[i][0], 100), 0);
        const gained = ((v1 - v0) * LENGTH_MS) / 1000;
        if (backwards(free).length) wrong.push(`with no input the position went back: ${backwards(free).join(', ')}`);
        if (Math.abs(gained - clock) > 50) wrong.push(`with no input the position gained ${gained} ms over ${Math.round(clock)} ms of frames`);
        const at = await onTrack(page, 0.5);
        await pointer.down(at.x, at.y);
        const held = await sample(page, 45);
        await pointer.up();
        const first = held[0][1], end = held.at(-1)[1];
        if (Math.abs(first - 500) > 10) wrong.push(`the press at 50 % put the position at ${first}`);
        if (backwards(held).length) wrong.push(`with the press held still the position went back: ${backwards(held).join(', ')}`);
        if (!(end > first)) wrong.push(`with the press held still the playing did not go on (${first} to ${end})`);
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `no input: never back, ${gained} ms gained over ${Math.round(clock)} ms of frames; a press held still at 50 %: at ${first}, never pulled back, playing on to ${end}`);
      },
    },
    {
      // 2.5.2 (stage 6, brief 66's owed test, recorded under the-echo's row by orchestrator 27; brief 86): on a long scene
      // one thousandth of the timeline is more than a second, so its words (aria-valuetext, "m:ss of m:ss", the claim in
      // timelineLogic.ts) must move on while aria-valuenow does not; and as the value steps, Carbon draws one frame with
      // its old thumb, whose words must still be the time now (the kit's readout, controls.ts point 6), never a second
      // back. The golden made twenty minutes long (1.2 s a thousandth), opened, played by the pointer for about five
      // seconds, each frame's value and words recorded, then paused: the seconds in the words went forward at least twice
      // while the value stood (against the frame before, the value the same in that frame and the next), and, over every
      // pair of frames, the time in them never went backwards.
      name: 'the-long-scene-words',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        const wrong = [];
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) wrong.push('the long scene was not opened');
        const box = await page.locator(PLAY).boundingBox();
        await pointer.tap(box.x + box.width / 2, box.y + box.height / 2);
        const frames = await page.evaluate((sel) => new Promise((resolve) => {
          const s = [], el = document.querySelector(sel), end = performance.now() + 5000;
          const tick = (t) => { s.push([Number((el.getAttribute('aria-valuenow') ?? el.value)), el.getAttribute('aria-valuetext') ?? '']); if (t < end) requestAnimationFrame(tick); else resolve(s); };
          requestAnimationFrame(tick);
        }), TIMELINE);
        await pointer.tap(box.x + box.width / 2, box.y + box.height / 2);
        const seconds = (w) => { const m = /^(\d+):(\d\d) of /.exec(w); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
        const bad = frames.filter(([, w]) => Number.isNaN(seconds(w)));
        if (bad.length) wrong.push(`words not "m:ss of m:ss": ${JSON.stringify(bad[0][1])}`);
        // An advance counts only where the value stands in the frame before it, at it and in the frame after: at a step
        // of the value, aria-valuenow may follow the words a frame late, which is not the words moving within one.
        const stood = frames.slice(1, -1).filter(([v, w], k) => v === frames[k][0] && v === frames[k + 2][0] && seconds(w) > seconds(frames[k][1])).map(([v, w]) => `${w} at ${v}`);
        if (stood.length < 2) wrong.push(`the seconds in the words went forward at an unchanged value ${stood.length} time(s) in ${frames.length} frames (${[...new Set(frames.map(([v, w]) => `${v} ${w}`))].join(', ')})`);
        const back = frames.slice(1).map((f, k) => [frames[k], f]).filter(([a, b]) => seconds(b[1]) < seconds(a[1])).map(([a, b]) => `${a[1]} then ${b[1]} at ${b[0]}`);
        if (back.length) wrong.push(`the time in the words went backwards: ${back.join(', ')}`);
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `a twenty-minute scene played by the pointer for 5 s (${frames.length} frames, values ${frames[0][0]} to ${frames.at(-1)[0]}): the seconds in the words went forward at an unchanged value ${stood.length} times (${stood.join(', ')}), the time in them never backwards`);
      },
    },
    {
      // 2.1.1 (brief 79, FINDING-78): Carbon's slider echoes a new position two passes after it is handed, and on a slow
      // page that is after the value held has moved on; the kit's slider once took that late echo for a key's nudge.
      // React's scheduler is slowed here (each MessageChannel delivery, its tasks, held 60 ms: a slow machine), set before
      // the page loads. End then Home with no gap: the position comes to 0, the thumb at the start, "Skipped to start"
      // said last. Then the journeys' project, a press on the track's middle and J on "Open project": the position goes
      // down to 0, never up, and "Animation complete" is said. Through both, the timeline stays and no page error is
      // heard. Before the fix both crashed the page with React's error 185 (5 of 5 each, sub-chat 79).
      name: 'the-late-echo',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        await page.addInitScript(() => {
          const Real = window.MessageChannel;
          window.MessageChannel = function () {
            const ch = new Real();
            const send = ch.port2.postMessage.bind(ch.port2);
            ch.port2.postMessage = (m) => setTimeout(() => send(m), 60);
            return ch;
          };
        });
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e).slice(0, 120)));
        const wrong = [];
        const there = async () => (await page.locator(TIMELINE).count()) === 1;
        await open('shell');
        const heard = await hear(page);
        await page.keyboard.press('End');
        await page.keyboard.press('Home');
        await page.waitForTimeout(1500);
        if (!(await there())) wrong.push('End then Home: the timeline is gone');
        else {
          const { now } = await atNow(page);
          if (now !== 0) wrong.push(`End then Home: the position is ${now}`);
          if (!(await thumbAt(page, 0))) wrong.push('End then Home: the thumb is not drawn at the start');
          // "Skipped to start" waits behind "Skipped to end" (about 2 s): wait for it, then it must be the last said.
          await comesToWords(page, SKIPPED_TO_START);
          const words = await heard();
          if (words.at(-1) !== SKIPPED_TO_START) wrong.push(`End then Home: said last "${words.at(-1)}"`);
          if ((await atNow(page)).now !== 0) wrong.push('End then Home: the position left 0 later');
        }
        await open('shell');
        await choose(page, await projectFile());
        if (!(await saysOpened(page))) wrong.push('the journeys\' project was not opened');
        const middle = await onTrack(page, 0.5);
        await page.mouse.click(middle.x, middle.y);
        if (!(await comesTo(page, 'Math.abs(n - 500) <= 10'))) wrong.push('the press on the track did not put the position at its middle');
        await page.locator(OPEN).focus();
        // The thumb's element before J: a late echo on this slow page must not draw Carbon's slider anew (brief 80).
        const thumbBefore = await page.locator(TIMELINE).elementHandle();
        await page.keyboard.press('j');
        // Each frame's position until "Animation complete" is said (or 10 s): null once the timeline is gone.
        const run = await page.evaluate(([t, s, w]) => new Promise((resolve) => {
          const seen = [], until = performance.now() + 10000;
          const tick = () => {
            const v = (document.querySelector(t)?.getAttribute('aria-valuenow') ?? document.querySelector(t)?.value);
            seen.push(v == null ? null : Number(v));
            const done = document.querySelector(s)?.textContent === w;
            if (done || v == null || performance.now() > until) resolve({ seen, done }); else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }), [TIMELINE, STATUS, COMPLETE]);
        const ups = run.seen.slice(1).flatMap((v, i) => (v !== null && run.seen[i] !== null && v > run.seen[i] ? [`${run.seen[i]} to ${v}`] : []));
        if (run.seen.includes(null) || !(await there())) wrong.push('J after a press: the timeline is gone');
        if (ups.length) wrong.push(`J after a press: the position went up: ${ups.slice(0, 5).join(', ')}`);
        if (!run.done) wrong.push('J after a press: "Animation complete" was not said');
        if (!(await thumbBefore.evaluate((el, t) => el.isConnected && document.querySelector(t) === el, TIMELINE))) wrong.push('J after a press: the thumb was drawn anew during the playing');
        if ((await there()) && (await atNow(page)).now !== 0) wrong.push(`J after a press: ended at ${(await atNow(page)).now}`);
        if (errors.length) wrong.push(`page error: ${errors[0]}`);
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `with React's scheduler slowed 60 ms a task: End then Home at no gap stands at 0, "Skipped to start" said last; J after a press at 50 % plays down to 0 over ${run.seen.length} frames, never up, "Animation complete" said; the thumb's element the same throughout, the timeline stays, no page error`);
      },
    },
    {
      // 2.5.2 (brief 88, finding 86): a quick drag on a slow page. React's scheduler slowed as in the-late-echo, the
      // twenty-minute scene opened and still, the pointer down on the timeline's thumb, moved in five quick steps of a
      // twentieth of the track each, then rests a moment where it is and is let go: the timeline stays, no page error is
      // heard, and the position held is where the thumb was let go (a quarter of the track on from where it was pressed,
      // within a hundredth of the range), and still there a second later. An open leaves the thumb at the end (D251,
      // brief 127), so the steps go left, towards the start; before, from 0, they went right. Before the mend the kit took Carbon's
      // late follow of a position it had handed before for a move of the drag; the two answered each other until React
      // gave up (error 185) and the timeline was gone (claim point 3, the trail).
      name: 'the-quick-drag',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record }) => {
        await page.addInitScript(() => {
          const Real = window.MessageChannel;
          window.MessageChannel = function () {
            const ch = new Real();
            const send = ch.port2.postMessage.bind(ch.port2);
            ch.port2.postMessage = (m) => setTimeout(() => send(m), 60);
            return ch;
          };
        });
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e).slice(0, 120)));
        const wrong = [];
        await open('shell');
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) wrong.push('the long scene was not opened');
        // CORE-16: a range input has no thumb element and no aria-valuemax; read its `.max`, press on its
        // thumb's drawn centre (place, from its value) and measure the steps and the let-go on the span its thumb's
        // centre runs over (place's `span`, the input's width less a thumb). Carbon's role=slider reads as before.
        const thumb = await page.locator(TIMELINE).boundingBox();
        const kind = await page.locator(TIMELINE).evaluate((e) => (e instanceof HTMLInputElement && e.type === 'range' ? { range: true, now: Number(e.value), lo: Number(e.min || 0), hi: Number(e.max || 100) } : { range: false }));
        const max = kind.range ? kind.hi : Number(await page.locator(TIMELINE).getAttribute('aria-valuemax'));
        const track = kind.range ? await place(page, 0) : await page.locator(TRACK).boundingBox().then((b) => ({ left: b.x, span: b.width }));
        const from = kind.range ? await onTrack(page, (kind.now - kind.lo) / (kind.hi - kind.lo)) : { x: thumb.x + thumb.width / 2, y: thumb.y + thumb.height / 2 };
        const to = from.x - track.span / 4;
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        for (let s = 1; s <= 5; s++) await page.mouse.move(from.x - (s * track.span) / 20, from.y, { steps: 2 });
        // Then the pointer rests before it is let go, as a hand does (brief 95, FINDING-94-quick-drag-ci). Carbon's slider
        // takes at most one move of a drag in each 16 ms, the first and not the last (node_modules/@carbon/react/lib/
        // components/Slider/Slider.js, line 70, EVENT_THROTTLE = 16, and lines 325 to 333, throttle leading only), and
        // at the release it takes no place from the pointer (lines 278 to 287). So on a slow page the tenth quick move,
        // within 16 ms of the ninth, was dropped, and the thumb rested where the ninth put it (225, not 250): CI's pull
        // request runner, and this Mac with the page's CPU slowed fourfold (PROBE-95). The rest is timed on the page's
        // own clock, after the quick moves are handled, so a busy page cannot run it short; then one more move to the
        // same place, which Carbon takes, and the release.
        await page.evaluate(() => new Promise((rest) => setTimeout(rest, 50)));
        await page.mouse.move(to, from.y);
        await page.mouse.up();
        await page.waitForTimeout(1500);
        const expected = Math.round(((to - track.left) / track.span) * max);
        let held = null;
        if ((await page.locator(TIMELINE).count()) !== 1) wrong.push('the timeline is gone');
        else {
          held = (await atNow(page)).now;
          if (Math.abs(held - expected) > max / 100) wrong.push(`let go at ${expected} of ${max}, the position held is ${held}`);
          await page.waitForTimeout(1000);
          const later = (await page.locator(TIMELINE).count()) === 1 ? (await atNow(page)).now : null;
          if (later !== held) wrong.push(`a second later the position is ${later}, not ${held}`);
        }
        if (errors.length) wrong.push(`page error: ${errors[0]}`);
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `with React's scheduler slowed 60 ms a task, the twenty-minute scene still: the thumb pressed at the end and moved left in five quick steps, let go at ${expected} of ${max}: the position held is ${held}, a second later too; the timeline stays, no page error`);
      },
    },
    {
      // 2.5.2 (CORE-06, brief 116, ruling Y (1)): a point dragged to a new place, then undone. In pen-drawn's set-up (two
      // taps, the second point selected), the route skipped to its end, the second point's marker is read where only it
      // draws (markBeyond: on the ray from it away from the first point) at its tap and at DRAG_TO, a place inside the
      // picture well clear of the line. The pointer then presses on the second point, moves to DRAG_TO in four steps and
      // is let go. Skipped to the end again (the route's length changed), the marker is read at DRAG_TO and not at the
      // tap; then one Undo (focus off the Skip button) and the marker is back at the tap and not at DRAG_TO. It reads the
      // second point's marker only: no other mark is claimed. It fails with the drag's commit dropped (brief 116, (f)).
      name: 'point-drag-moves',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const atEnd = async () => { await page.getByRole('button', { name: 'Skip to end' }).click(); await page.waitForTimeout(250); await twoFrames(page); };
        const read = async () => ({ tap: await markBeyond(page, second, first), moved: await markBeyond(page, DRAG_TO, first) });
        const wrong = [];
        await atEnd();
        const before = await read();
        if (!before.tap || before.moved) wrong.push(`before the drag the marker read ${before.tap ? '' : 'not '}at the tap and ${before.moved ? '' : 'not '}at the new place`);
        const box = await page.locator(PREVIEW).boundingBox();
        const from = { x: box.x + box.width * second[0], y: box.y + box.height * second[1] };
        await dragBy(pointer, from, { x: box.x + box.width * DRAG_TO[0], y: box.y + box.height * DRAG_TO[1] });
        await pointer.up();
        await atEnd();
        const after = await read();
        if (!after.moved || after.tap) wrong.push(`after the drag the marker read ${after.moved ? '' : 'not '}at the new place and ${after.tap ? '' : 'not '}at the tap`);
        await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
        await page.keyboard.press(UNDO);
        await atEnd();
        const undone = await read();
        if (!undone.tap || undone.moved) wrong.push(`after one Undo the marker read ${undone.tap ? '' : 'not '}at the tap and ${undone.moved ? '' : 'not '}at the new place`);
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : 'in pen-drawn, the second point pressed and dragged to a new place in the picture: after the release its marker is drawn there and not at its tap; one Undo draws it at its tap again and not at the new place');
      },
    },
    {
      // 2.5.2 (CORE-06, brief 116, ruling Y (2)): Escape aborts a point's drag before the release. In pen-drawn's set-up,
      // skipped to the route's end, the whole canvas is read (pixels' hash). The pointer presses on the second point and
      // moves to DRAG_TO in four steps: read while held, the canvas has changed and the marker is drawn at DRAG_TO (the
      // drag is live). Escape: the canvas is as before the press. The pointer then moves on and is let go: the canvas is
      // still as before the press, so the later release places nothing. It fails with cancelDrag doing nothing (brief
      // 116, (g)). Brief 134 (ruling CV; D268, a cancelled drag says nothing): in the three seconds after the release the
      // status region never says "Point moved" (Skip to end's words may still show).
      name: 'point-drag-escape',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const now = async () => { await page.waitForTimeout(250); await twoFrames(page); return (await pixels(page)).hash; };
        const wrong = [];
        await page.getByRole('button', { name: 'Skip to end' }).click();
        const before = await now();
        const box = await page.locator(PREVIEW).boundingBox();
        const from = { x: box.x + box.width * second[0], y: box.y + box.height * second[1] };
        const to = { x: box.x + box.width * DRAG_TO[0], y: box.y + box.height * DRAG_TO[1] };
        await dragBy(pointer, from, to);
        const held = await now();
        const live = held !== before && (await markBeyond(page, DRAG_TO, first));
        if (!live) wrong.push('the press and moves on the second point did not draw it at the new place while held');
        await page.keyboard.press('Escape');
        if ((await now()) !== before) wrong.push('Escape mid-drag did not draw the canvas as before the press');
        await pointer.move(to.x + 20, to.y + 20);
        await pointer.up();
        if ((await now()) !== before) wrong.push('the release after Escape changed what is drawn');
        if (!(await neverSays(page, POINT_MOVED))) wrong.push(`the drag cancelled by Escape said "${POINT_MOVED}"`);
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `in pen-drawn, the second point pressed and dragged to a new place, drawn there while held; Escape before the release drew the whole canvas as before the press, and the release after it changed nothing drawn; in the 3 s after the release the status region never said "${POINT_MOVED}"`);
      },
    },
    {
      // 2.5.2 (CORE-06, brief 122, ruling AJ): a group's drag, reached on the page by Cmd+click (Ctrl+click elsewhere,
      // ruling AH's toggle), is done on the up, aborted by Escape before it, and undone in one step. In pen-drawn's set-up,
      // skipped to the route's end, Escape clears the selection (a plain tap on a point with the pen on another would
      // join them, so the points are picked with the command key only). The mouse is off the preview at every reading
      // where it can be (a resting mouse draws the hover, HANDOVER-121).
      // (1) The selection's ring, read where only it draws: round each tap, the pixels drawn (alpha over 60) and not the
      // route's hue (orange, as markBeyond tells it) 5 to 9 units from the tap. Probed (brief 122, PROBE-122/probe-ring):
      // at 1280 by 800 the canvas is 704 px at 704 CSS px; a selected point's ring gives 140 such pixels there, an
      // unselected point none (the lead's arrow at the second point draws within 2 px of it, inside the ring). Ringed is
      // over 50; not ringed is under 10. After Escape neither is ringed; a command-click on the first rings it alone; one
      // on the second rings both. (1b) A second command-click on the first takes it out (the second alone ringed) and a
      // third puts it back (both ringed): the toggle's "taken out" branch, brief 122's (w).
      // (2) The abort: the whole canvas read (pixels' hash) as the baseline; a press on the second point moved in four
      // steps to DRAG_TO and, while held, Escape: the canvas reads as the baseline, both markers at their taps; the mouse
      // then leaves the preview and is let go: still the baseline.
      // (3) The drag: a press on the second point moved in four steps to DRAG_TO and let go; skipped to the end again,
      // both markers read at their new places (markBeyond, as point-drag-moves reads one): the second at DRAG_TO, the
      // first moved by the same offset; neither at its tap.
      // (4) One Undo (focus off the Skip button): the whole canvas reads as the hash before (3), the baseline.
      // The 2.5.2 credit rests on (2) to (4) alone. Faults that fail it (brief 122): (u) the toggle's call removed from
      // bindCanvas fails (1); (v) groupOf giving the grabbed point alone fails (3); (w) the "taken out" branch made "add
      // again" fails (1b). Nothing is claimed for 2.5.7 here: a group's drag has its single-pointer way in the point's menu
      // "Move" then one click (D250, D270), checked by point-move (brief 139). Nothing for 2.5.8,
      // 1.4.11 (the rings stay under the preview's set-aside) or 1.4.13.
      name: 'group-drag',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const shift = [DRAG_TO[0] - second[0], DRAG_TO[1] - second[1]];
        const firstTo = [first[0] + shift[0], first[1] + shift[1]];
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const atEnd = async () => { await page.getByRole('button', { name: 'Skip to end' }).click(); await settle(); };
        const hash = async () => (await pixels(page)).hash;
        const box = await page.locator(PREVIEW).boundingBox();
        const on = ([fx, fy]) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
        const off = async () => { await page.mouse.move(1, 1); await settle(); };
        const commandClick = async (place) => {
          const { x, y } = on(place);
          await page.keyboard.down(COMMAND);
          await page.mouse.click(x, y);
          await page.keyboard.up(COMMAND);
          await off();
        };
        const rings = () => ringsAt(page, [first, second]);
        const ringed = async (want, when) => {
          const counts = await rings();
          const read = counts.map((n) => (n > 50 ? true : n < 10 ? false : null));
          if (read.some((each, i) => each !== want[i])) wrong.push(`${when} the rings read ${JSON.stringify(counts)} pixels at the first and second taps, where the first should read ${want[0] ? 'ringed' : 'not ringed'} and the second ${want[1] ? 'ringed' : 'not ringed'}`);
        };
        const marks = async (at) => ({ first: await markBeyond(page, at[0], at[1]), second: await markBeyond(page, at[1], at[0]) });
        const wrong = [];
        await atEnd();
        await page.keyboard.press('Escape');
        await settle();
        // (1) and (1b): no credit; the page's way to a multi-selection.
        await ringed([false, false], 'after Escape');
        await commandClick(first);
        await ringed([true, false], 'after a command-click on the first point');
        await commandClick(second);
        await ringed([true, true], 'after a command-click on the second point');
        await commandClick(first);
        await ringed([false, true], 'after a second command-click on the first point');
        await commandClick(first);
        await ringed([true, true], 'after a third command-click on the first point');
        // (2) The abort.
        const baseline = await hash();
        await dragBy(pointer, on(second), on(DRAG_TO));
        await page.keyboard.press('Escape');
        await settle();
        const aborted = { hash: await hash(), ...(await marks([first, second])) };
        if (aborted.hash !== baseline || !aborted.first || !aborted.second) wrong.push(`Escape mid-drag left the canvas ${aborted.hash === baseline ? 'as' : 'not as'} before the press, the first marker ${aborted.first ? '' : 'not '}at its tap and the second ${aborted.second ? '' : 'not '}at its tap`);
        await page.mouse.move(1, 1);
        await pointer.up();
        await settle();
        if ((await hash()) !== baseline) wrong.push('the release after Escape changed what is drawn');
        // (3) The drag.
        const beforeDrag = await hash();
        await dragBy(pointer, on(second), on(DRAG_TO));
        await pointer.up();
        await atEnd();
        const moved = await marks([firstTo, DRAG_TO]);
        const left = await marks([first, second]);
        if (!moved.first || !moved.second || left.first || left.second) wrong.push(`after the drag the first marker read ${moved.first ? '' : 'not '}at its new place and ${left.first ? '' : 'not '}at its tap, the second ${moved.second ? '' : 'not '}at DRAG_TO and ${left.second ? '' : 'not '}at its tap`);
        // (4) One Undo.
        await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
        await page.keyboard.press(UNDO);
        await atEnd();
        if ((await hash()) !== beforeDrag) wrong.push('after one Undo the canvas was not as before the drag');
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : 'in pen-drawn, both points picked by command-clicks (each ringed, one taken out and put back): a press on the second moved past the threshold and aborted by Escape left the whole canvas as before the press, and the release after changed nothing; pressed, dragged and released, both markers are drawn at their new places and neither at its tap; one Undo draws the whole canvas as before the drag');
      },
    },
    {
      // 2.1.1 (CORE-06, brief 123 ruling AR, built by brief 124): the three Editing keys (Delete, Cmd+D and Cmd+A; Ctrl
      // elsewhere) do their edits from the keyboard alone. In pen-drawn (two points joined by a line; the mouse rests at
      // the banner's corner, off the preview, since the setup's last press), Tab reaches the preview box (at most eight
      // presses), End skips the route to its end there and Escape clears the selection: no ring at either tap. Every key
      // after that is pressed with focus on the box, and it is still there at the end.
      // (1) Cmd+A: both taps ringed (ringsAt, group-drag's reading: over 50 ringed, under 10 not; probed, PROBE-124: 147
      // and 146 after, 0 before).
      // (2) Cmd+D: each copy stands 2% of the picture right and down of its point (no picture: the scene is a square
      // fitted to the box's height, so 2% of it across is 0.02 times height over width of the box, squareX's ratio, and
      // 2% down is 0.02 of the box). The copies are not reached by the lead's walk (D238: no lead's start is copied), so
      // the animation draws no marker or line for them, at the end or anywhere (probed: after Escape the canvas is as
      // before Cmd+D; FINDING-124). What does draw is their ring, as the copies are the selection: each copy's place
      // reads ringed (probed 145 and 144; 39 and 40 there before, from the originals' rings 11 px away), the originals'
      // places fall under 50 (probed 38: only the copies' rings reach their band) and both original markers are still
      // drawn (markBeyond, each on its far side from the other).
      // (3) Undo: the whole canvas (pixels' hash) as before (2).
      // (4) Cmd+A, then Delete: no marker at either tap (markBeyond) and no line at their middle (strokeAt, as
      // marksDrawn reads it).
      // (5) Undo: the whole canvas as before (4).
      // Faults that fail it (brief 124, PROBE-124/mut): (x) Delete's call removed from editKey fails (4); (y) Duplicate's
      // call removed fails (2); (z) Select all picking the first point only fails (1) and (4). It claims nothing for
      // drawing points (still a pointer's: the pen's tap), nothing for 2.5.7, and nothing spoken (D263).
      name: 'edit-keys',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const hash = async () => (await pixels(page)).hash;
        const press = async (key) => { await page.keyboard.press(key); await settle(); };
        const box = await boxOf(page);
        const across = (0.02 * box.height) / box.width;
        const copies = [first, second].map(([fx, fy]) => [fx + across, fy + 0.02]);
        const wrong = [];
        let tabs = 0;
        while (!(await focusOn(page, PREVIEW)) && tabs < 8) { await page.keyboard.press('Tab'); tabs += 1; }
        if (!(await focusOn(page, PREVIEW))) wrong.push('eight presses of Tab did not reach the preview box');
        await press('End');
        await press('Escape');
        const none = await ringsAt(page, TAPS);
        if (none.some((n) => n >= 10)) wrong.push(`after Escape the taps' rings read ${JSON.stringify(none)} pixels, not under 10`);
        // (1) Select all.
        await press(`${COMMAND}+a`);
        const all = await ringsAt(page, TAPS);
        if (all.some((n) => n <= 50)) wrong.push(`after Cmd+A the taps' rings read ${JSON.stringify(all)} pixels, not both over 50`);
        // (2) Duplicate.
        const beforeCopy = await hash();
        await press(`${COMMAND}+d`);
        const [atCopies, atOriginals] = [await ringsAt(page, copies), await ringsAt(page, TAPS)];
        const kept = { first: await markBeyond(page, first, second), second: await markBeyond(page, second, first) };
        if (atCopies.some((n) => n <= 50) || atOriginals.some((n) => n >= 50) || !kept.first || !kept.second) wrong.push(`after Cmd+D the rings read ${JSON.stringify(atCopies)} pixels 2% right and down of the taps (both should be over 50) and ${JSON.stringify(atOriginals)} at the taps (both under 50), and the markers ${kept.first ? '' : 'not '}at the first tap and ${kept.second ? '' : 'not '}at the second`);
        // (3) Undo.
        await press(UNDO);
        if ((await hash()) !== beforeCopy) wrong.push('after one Undo the canvas was not as before Cmd+D');
        // (4) Select all, then Delete.
        await press(`${COMMAND}+a`);
        const beforeDelete = await hash();
        await press('Delete');
        const gone = { first: await markBeyond(page, first, second), second: await markBeyond(page, second, first), line: orange(await strokeAt(page, 0.5, 0.5), 40) };
        if (gone.first || gone.second || gone.line) wrong.push(`after Cmd+A and Delete a marker read ${gone.first ? '' : 'not '}at the first tap and ${gone.second ? '' : 'not '}at the second, and the line ${gone.line ? '' : 'not '}at their middle`);
        // (5) Undo.
        await press(UNDO);
        if ((await hash()) !== beforeDelete) wrong.push('after one Undo the canvas was not as before Delete');
        if (!(await focusOn(page, PREVIEW))) wrong.push('focus was not on the preview box at the end');
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `in pen-drawn, with focus moved to the preview box by Tab (${tabs} presses), the route skipped to its end by End and the selection cleared by Escape, keys alone: Cmd+A rings both points; Cmd+D rings a copy 2% of the picture right and down of each (the copies the selection; the copies draw no marker of their own), the originals still drawn; one Undo draws the whole canvas as before it; Cmd+A then Delete leaves neither marker nor the line; one Undo draws the whole canvas as before it; focus stays on the box`);
      },
    },
    {
      // 2.1.1 (CORE-06, brief 126, rulings BB and BC; brief 125's BA): the arrow keys nudge the selected points, from
      // the keyboard alone. In pen-drawn, as edit-keys begins (Tab to the preview box, End, Escape), then Cmd/Ctrl+A,
      // with the rings both read by ringsAt (over 100 pixels each at the taps, RINGED). The step is 0.5% of the picture over the
      // zoom (dom.ts NUDGE, NUDGE_FURTHER 2%), in image fractions; the zoom in pen-drawn was read by a probe, not assumed
      // (PROBE-126/mut/probe-1.txt: three presses moved the rings' peak 6 px on a 396 px picture, 3 × 0.005 × 396: zoom
      // 1), and image fractions across are converted by the ratio the copies' reading uses (edit-keys: height over width).
      // (1) ArrowRight three times at once: each tap's ring reads 1.5% of the picture right (over 100 pixels) and the old
      // place under two thirds that (LEFT). (2) One Undo (by keyboard: the dispatch closes the burst before Undo runs, so no wait):
      // the whole canvas (pixels' hash) reads as before (1): three presses, one step. (3) Shift+ArrowDown: each ring
      // reads 2% lower, the old place under two thirds. (4) A wait past NUDGE_QUIET_MS (400 ms), ArrowLeft once, one Undo: the
      // canvas reads as after (3): a press after the quiet is a step of its own. (5) The page's listener (keydown.ts's
      // `onElse`, registered for pointerdown and focusout): first a reference, ArrowRight once, a wait past 400 ms, the
      // canvas read (one step from (3)), Undo. Then ArrowRight once; a pointer press on the page where nothing else
      // is (no control, off the preview: the first such place on a 40 by 20 px grid, the page's header; probed, a press
      // there moves focus to the body, so both of onElse's events fire, and it reaches neither the dispatch nor the
      // canvas's binding); ArrowRight once, all three inside 400 ms (timed: the run fails if not); one Undo: the canvas
      // reads as the reference (where the first press left the points: the press closed the burst, so the second press
      // was its own step), and a second Undo as after (3). The hash, not the rings, judges (5): a 2 px step is under the
      // rings' reach (probe-1: 147, 147 and 131 pixels at 0, 1 and 2 px from a ring). Faults that fail it (brief 126,
      // PROBE-126/mut): (x) Shift's size equal to the plain one fails (3); (y) every press its own step fails (2); (z)
      // the nudge's call removed fails (1); (w) onElse's endNudge removed fails (5). It claims nothing for 2.5.7 (D250:
      // the point's menu "Move", G), nothing for drawing points, nothing spoken (D263).
      name: 'nudge-keys',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const hash = async () => (await pixels(page)).hash;
        const press = async (key) => { await page.keyboard.press(key); await settle(); };
        const box = await boxOf(page);
        const across = box.height / box.width;
        // CORE-12 stage 3: a ring at its place reads over 100 pixels (it was 120). The ring stands 4 units out from the
        // marker's edge, and the marker's radius is 8 reference pixels, of a frame's short edge of 1080 (renderScale, D126),
        // so it shrinks with the box: with the scene panel in the right column the preview is 512 by 288 at 1280 by 800
        // (it was 777 by 437 with the lists alone, 704 by 396 at brief 126), the ring's radius 6.1 px (7.2, 6.9), and
        // its inner edge falls inside ringsAt's band of 5 to 9 units. Probed (PROBE-272/probe-preview-2.txt): after
        // Cmd+A 123 and 119 at the taps (147 and 146 at brief 124), 115 and 104 at 1 and 2 px off, 80 to 91 at 3 px. 120
        // was four fifths of the ring at its place and under its reading 2 px off (131); 100 is both again: the same
        // rule, the new geometry. The old place reads under two thirds of the new (it was half): the step is a share of
        // the picture, so three presses (1.5%) now move a ring 4.3 px (they moved it 6 px at brief 126), while the ring's
        // band, in units, is as wide as it was; a ring 4 and 5 px off reads 70 and 55 (probed), 66 and 64 at the taps
        // after the three presses, half of 122 and 123 being 61. Half, at this size, asks a ring moved 4.6 px of a 4.3 px
        // move; two thirds asks 3.3 px, so two presses of the three (2.9 px) still fail it.
        const RINGED = 100;
        const LEFT = 2 / 3;
        const moved = (dx, dy) => TAPS.map(([fx, fy]) => [fx + dx * across, fy + dy]);
        const ringsMoved = async (to, what) => {
          const [there, before] = [await ringsAt(page, to), await ringsAt(page, TAPS)];
          return there.some((n) => n <= RINGED) || before.some((n, i) => n >= (there[i] ?? 0) * LEFT) ? [`${what}: the rings read ${JSON.stringify(there)} pixels at the new places (both should be over ${RINGED}) and ${JSON.stringify(before)} at the taps (each under two thirds)`] : [];
        };
        const wrong = [];
        let tabs = 0;
        while (!(await focusOn(page, PREVIEW)) && tabs < 8) { await page.keyboard.press('Tab'); tabs += 1; }
        if (!(await focusOn(page, PREVIEW))) wrong.push('eight presses of Tab did not reach the preview box');
        await press('End');
        await press('Escape');
        await press(`${COMMAND}+a`);
        const all = await ringsAt(page, TAPS);
        if (all.some((n) => n <= RINGED)) wrong.push(`after Cmd+A the taps' rings read ${JSON.stringify(all)} pixels, not both over ${RINGED}`);
        const start = await hash();
        // (1) Three quick presses.
        for (let n = 0; n < 3; n += 1) await page.keyboard.press('ArrowRight');
        await settle();
        wrong.push(...(await ringsMoved(moved(0.015, 0), 'after ArrowRight three times')));
        // (2) One Undo.
        await press(UNDO);
        if ((await hash()) !== start) wrong.push('after one Undo the canvas was not as before the three presses');
        // (3) Shift+ArrowDown.
        await press('Shift+ArrowDown');
        wrong.push(...(await ringsMoved(moved(0, 0.02), 'after Shift+ArrowDown')));
        const lower = await hash();
        // (4) After the quiet, a press of its own.
        await page.waitForTimeout(450);
        await press('ArrowLeft');
        await press(UNDO);
        if ((await hash()) !== lower) wrong.push('after a wait past 400 ms, ArrowLeft and one Undo, the canvas was not as after Shift+ArrowDown');
        if (!(await focusOn(page, PREVIEW))) wrong.push('focus was not on the preview box after (4)');
        // (5) The page's listener: a reference step, then a press between two arrows.
        await press('ArrowRight');
        await page.waitForTimeout(450);
        const oneStep = await hash();
        await press(UNDO);
        if ((await hash()) !== lower) wrong.push('the reference ArrowRight was not undone by one Undo');
        const spot = await page.evaluate((sel) => {
          for (let y = 5; y < innerHeight; y += 20) for (let x = 5; x < innerWidth; x += 40) {
            const el = document.elementFromPoint(x, y);
            if (el && !el.closest(sel) && !el.closest('button,a,input,select,textarea,[tabindex],[role],summary,label,dialog,canvas,[contenteditable]')) return { x, y, tag: el.tagName.toLowerCase() };
          }
          return null;
        }, PREVIEW);
        if (spot === null) wrong.push('no place on the page off the preview and every control was found');
        else {
          const t0 = Date.now();
          await page.keyboard.press('ArrowRight');
          await page.mouse.click(spot.x, spot.y);
          await page.keyboard.press('ArrowRight');
          const took = Date.now() - t0;
          await settle();
          if (took >= 400) wrong.push(`ArrowRight, the press and ArrowRight took ${took} ms, not under 400`);
          await press(UNDO);
          if ((await hash()) !== oneStep) wrong.push(`after ArrowRight, a press on the page's ${spot.tag} at (${spot.x}, ${spot.y}), ArrowRight and one Undo, the canvas was not as after one ArrowRight`);
          await press(UNDO);
          if ((await hash()) !== lower) wrong.push('a second Undo did not draw the canvas as after Shift+ArrowDown');
        }
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `in pen-drawn, with focus moved to the preview box by Tab (${tabs} presses), End, Escape and Cmd+A, keys alone: ArrowRight three times moves both points' rings 1.5% of the picture right; one Undo draws the whole canvas as before them; Shift+ArrowDown moves the rings 2% lower; after a wait past 400 ms, ArrowLeft and one Undo draw the canvas as after Shift+ArrowDown; ArrowRight, a pointer press on the page's ${spot?.tag} at (${spot?.x}, ${spot?.y}) and ArrowRight, inside 400 ms, then one Undo draws the canvas as after one ArrowRight, and a second Undo as before it`);
      },
    },
    {
      // 2.1.1, 2.4.3 (CORE-06, brief 135; brief 130's CF; D267 (a), answered by the owner, 2026-11-27): the point's
      // menu. Its name and roles are
      // read too and fail 2.1.1 (the items the keys operate), but claim nothing for 4.1.2: the catalogue lists only axe,
      // lint and a snapshot for 4.1.2, and tools/a11y-run.mjs refuses a journey that claims it (brief 136). In pen-drawn,
      // as edit-keys begins (Tab to the preview box, End, Escape). The status region's every text is kept from here.
      // (1) A right-click on the first tap (the lead's start): a menu named "Point actions" shows, in document.body and
      // not inside .preview, its top left at the click (within 2 px), focus on its first item; its items read, in order,
      // "Mark as start", "Mark as end", "Set lead start" (aria-disabled, described by "This point is already where the
      // lead starts."), "Make bend", "Delete", a separator before Delete; the point is selected (its ring over 50).
      // (2) ArrowDown moves to the second item, ArrowUp twice wraps to the last, Home to the first, End to the last,
      // ArrowDown wraps to the first; Escape closes it, focus is back on the box and the point still ringed (an Escape
      // that reached the editor would have cleared it). (3) Shift+F10 on the box: the menu opens just right of the point
      // (its left 0 to 30 px right of the tap, its top within 2 px), focus on its first item; ArrowDown three times and
      // Enter on "Make bend": the menu closes, focus is on the box, and the point reads as a bend as the 2.5.2 journey
      // reads one: its grey dot (3 or more dark pixels within 2 px, where the stop read under 3) and the canvas changed.
      // The stop's orange marker beyond the point is not read: the line's round cap draws orange 1 to 3 px beyond it
      // too, as far as the stop's marker reached, so it does not tell a stop from a bend at 1280 wide (brief 136,
      // PROBE-136/probe-ray.jsonl). One Undo draws the whole canvas as before. (4)
      // Shift+F10, Enter on "Mark as start": the menu closes; opened again, its first item reads "Remove start mark" (no
      // drawing reads a route's marks yet, so nothing on the canvas is claimed for it); Escape, one Undo, opened again it
      // reads "Mark as start" again. (5) Shift+F10, ArrowDown twice to "Set lead start": focus is on it; Enter, Space and
      // a click on it leave the menu open, focus on it and the canvas as before; Escape. (6) After the status comes back
      // to empty, Shift+F10, End, Enter on "Delete": the point's marker and the line no longer read, the status comes to
      // "Point deleted"; one Undo draws the canvas as before. Each item's words (D269) and each "Undo" are waited for as
      // they come (comesToWords), never by a fixed wait. (7) A window 200 px high at the usual width (set before the
      // menu opens: a resize closes it), the page scrolled to put the first point mid-window, a right-click on it: End
      // reaches "Delete", whose box and the menu's lie inside the window, the item the element at its own centre; a wheel
      // scroll up over the menu scrolls its items and leaves it open; a scroll of the page outside it closes it (Codex
      // finding 1 on brief 136's range; red on a1e37df: Delete from 200 to 244 px, PROBE-137/red-run-a1e37df.txt); the
      // window is put back. Over the whole run the status said, in turn and each once, "Point made a bend", "Undo", "Start
      // marked", "Undo", "Point deleted", "Undo" (brief 137, D269 and Codex list line 17: every change of the status is
      // kept, not a set, so a repeat fails; read once the status has come back to empty, the queue drained); the
      // disabled item said nothing. Before brief 137 it read only "Undo" and
      // "Point deleted", as a set (the other items were silent then). Faults that fail it (brief 136, PROBE-136/mut-*.txt): (y) the
      // menu mounted inside .preview fails (1); (z) focus not returned on Escape fails (2); (aa) an item that is off
      // still run (and the menu closed) fails (5); (af) "Make bend" not dispatched fails (3); (brief 137,
      // PROBE-137/mut-*.txt) (ag) the menu's maximum height removed fails (7) at End (Delete from 200 to 244 px); (ah) the
      // scroll listener closing on a scroll inside the menu fails (7): End's own scroll into view closes it. (ai) "Make bend"'s
      // words left out of editWords fails (3) and the run's words; (aj) a second "Point deleted" announced 2.5 s after the
      // first fails the run's words (one announced in the same task is merged by the queue, announce.ts, so never shown). It claims nothing for 2.5.7
      // ("Move", which stands before Delete here, is checked by point-move, brief 139) nor for the marks' drawing.
      name: 'point-menu',
      method: 'keyboard',
      rows: ['2.1.1', '2.4.3'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const hash = async () => (await pixels(page)).hash;
        const press = async (key) => { await page.keyboard.press(key); await settle(); };
        const MENU = '[role=menu]';
        const shown = () => page.locator(MENU).count().then((n) => n === 1);
        const focusedItem = () => page.evaluate(() => { const e = document.activeElement; return e?.getAttribute('role') === 'menuitem' ? e.getAttribute('aria-label') : null; });
        // D274's marks (brief 142, GD): how many pixels round a point, beyond the guide dot's radius 3 and up to 8 canvas
        // pixels from its centre (a mark reaches 7 at the default zoom), read the route's hue (penMarksRead's test). A mark
        // adds such pixels where only it draws; the line through the point, the selection's ring and anything else drawn
        // there count the same marked or not.
        const markRead = ([fx, fy]) => page.locator(CANVAS).evaluate((c, [fx, fy]) => {
          const ctx = c.getContext('2d'); const [cx, cy] = [fx * c.width, fy * c.height]; const [x0, y0] = [Math.floor(cx) - 8, Math.floor(cy) - 8];
          const d = ctx.getImageData(x0, y0, 17, 17).data; let n = 0;
          for (let i = 0; i < d.length; i += 4) {
            const far = Math.hypot(x0 + ((i / 4) % 17) + 0.5 - cx, y0 + Math.floor(i / 68) + 0.5 - cy);
            const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
            if (far > 3 && far <= 8 && a > 60 && r > 120 && r > g && g >= b) n += 1;
          }
          return n;
        }, [fx, fy]);
        const dark = () => page.locator(CANVAS).evaluate((c, [fx, fy]) => {
          const ctx = c.getContext('2d'); const [cx, cy] = [Math.floor(fx * c.width), Math.floor(fy * c.height)];
          const reach = Math.max(2, Math.round(2 * (c.width / c.getBoundingClientRect().width))); let n = 0;
          for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) { const [r, g, b, a] = ctx.getImageData(cx + dx, cy + dy, 1, 1).data; if (a > 100 && r < 140 && g < 140 && b < 140) n += 1; }
          return n;
        }, first);
        const keys = { wrong: [] }, names = { wrong: [] }, order = { wrong: [] };
        const heard = async (words, after) => { if (!(await comesToWords(page, words))) names.wrong.push(`after ${after} the status did not come to ${JSON.stringify(words)}`); };
        let tabs = 0;
        while (!(await focusOn(page, PREVIEW)) && tabs < 8) { await page.keyboard.press('Tab'); tabs += 1; }
        if (!(await focusOn(page, PREVIEW))) keys.wrong.push('eight presses of Tab did not reach the preview box');
        await press('End');
        await press('Escape');
        await page.locator(STATUS).evaluate((s) => { window.__said = []; new MutationObserver(() => { window.__said.push(s.textContent ?? ''); }).observe(s, { childList: true, characterData: true, subtree: true }); });
        const box = await page.locator(CANVAS).boundingBox();
        const tap = { x: box.x + box.width * first[0], y: box.y + box.height * first[1] };
        // (1) A right-click on the first point.
        await page.mouse.click(tap.x, tap.y, { button: 'right' });
        await settle();
        const menu = (await shown()) ? await page.locator(MENU).evaluate((m) => {
          const r = m.getBoundingClientRect();
          const items = [...m.querySelectorAll('[role=menuitem]')].map((e) => ({ name: e.getAttribute('aria-label'), off: e.getAttribute('aria-disabled') === 'true', reason: document.getElementById(e.getAttribute('aria-describedby') ?? '')?.textContent ?? null, wrapper: e.parentElement?.getAttribute('role') }));
          const apart = m.querySelector('[role=separator]')?.nextElementSibling?.querySelector('[role=menuitem]')?.getAttribute('aria-label') ?? null;
          return { name: m.getAttribute('aria-label'), inBody: m.parentElement === document.body, inPreview: m.closest('.preview') !== null, left: r.left, top: r.top, items, apart };
        }) : null;
        // Brief 138 (DA; D270): "Move" stands before Delete; the walk by the arrows, Home and End is unchanged by it.
        const ITEMS = ['Mark as start', 'Mark as end', 'Set lead start', 'Make bend', 'Move', 'Delete'];
        const LEAD = 'This point is already where the lead starts.';
        if (menu === null) names.wrong.push('a right-click on the first point showed no menu');
        else {
          if (menu.name !== 'Point actions') names.wrong.push(`the menu was named ${JSON.stringify(menu.name)}`);
          if (!menu.inBody || menu.inPreview) order.wrong.push(`the menu stood ${menu.inPreview ? 'inside .preview' : 'outside document.body'}`);
          if (Math.abs(menu.left - tap.x) > 2 || Math.abs(menu.top - tap.y) > 2) order.wrong.push(`the menu's top left was (${menu.left}, ${menu.top}), not at the click (${tap.x}, ${tap.y})`);
          const read = menu.items.map((i) => i.name);
          if (JSON.stringify(read) !== JSON.stringify(ITEMS)) names.wrong.push(`its items read ${JSON.stringify(read)}`);
          const offs = menu.items.filter((i) => i.off).map((i) => `${i.name}: ${i.reason}`);
          if (JSON.stringify(offs) !== JSON.stringify([`Set lead start: ${LEAD}`])) names.wrong.push(`its items that are off read ${JSON.stringify(offs)}`);
          if (menu.items.some((i) => i.wrapper !== 'none') || menu.apart !== 'Delete') names.wrong.push(`its wrappers or separator were not as built (${JSON.stringify(menu.items.map((i) => i.wrapper))}, apart ${menu.apart})`);
        }
        if ((await focusedItem()) !== 'Mark as start') order.wrong.push(`on opening, focus was on ${JSON.stringify(await focusedItem())}, not "Mark as start"`);
        if ((await ringsAt(page, [first]))[0] <= 50) names.wrong.push('the right-clicked point was not ringed');
        // (2) The arrows, Home, End, then Escape.
        const walk = [];
        for (const key of ['ArrowDown', 'ArrowUp', 'ArrowUp', 'Home', 'End', 'ArrowDown']) { await page.keyboard.press(key); walk.push(await focusedItem()); }
        const WALK = ['Mark as end', 'Mark as start', 'Delete', 'Mark as start', 'Delete', 'Mark as start'];
        if (JSON.stringify(walk) !== JSON.stringify(WALK)) keys.wrong.push(`ArrowDown, ArrowUp twice, Home, End and ArrowDown went to ${JSON.stringify(walk)}`);
        await press('Escape');
        if (await shown()) keys.wrong.push('Escape left the menu open');
        if (!(await focusOn(page, PREVIEW))) order.wrong.push('after Escape focus was not back on the preview box');
        if ((await ringsAt(page, [first]))[0] <= 50) keys.wrong.push('after Escape the point was no longer ringed');
        // (3) Shift+F10, then "Make bend".
        const before = await hash();
        const stopDark = await dark();
        await press('Shift+F10');
        const at = (await shown()) ? await page.locator(MENU).evaluate((m) => { const r = m.getBoundingClientRect(); return { left: r.left, top: r.top }; }) : null;
        if (at === null) keys.wrong.push('Shift+F10 on the box showed no menu');
        else if (at.left - tap.x < 0 || at.left - tap.x > 30 || Math.abs(at.top - tap.y) > 2) order.wrong.push(`by Shift+F10 the menu's top left was (${at.left}, ${at.top}), not just right of the point (${tap.x}, ${tap.y})`);
        if ((await focusedItem()) !== 'Mark as start') order.wrong.push('by Shift+F10 focus was not on its first item');
        for (let n = 0; n < 3; n += 1) await page.keyboard.press('ArrowDown');
        if ((await focusedItem()) !== 'Make bend') keys.wrong.push(`three ArrowDowns reached ${JSON.stringify(await focusedItem())}, not "Make bend"`);
        await press('Enter');
        await heard('Point made a bend', '"Make bend"');
        const bend = { open: await shown(), box: await focusOn(page, PREVIEW), dark: await dark(), hash: await hash() };
        if (bend.open || stopDark >= 3 || bend.dark < 3 || bend.hash === before) keys.wrong.push(`after "Make bend" the menu was ${bend.open ? '' : 'not '}open and ${bend.dark} pixel(s) within 2 px of the point read dark (a bend's grey dot reads at least 3; ${stopDark} read so as a stop, before)${bend.hash === before ? ', and the canvas was as before' : ''}`);
        if (!bend.box) order.wrong.push('after "Make bend" focus was not on the box');
        await press(UNDO);
        await heard('Undo', 'the Undo of "Make bend"');
        if ((await hash()) !== before) keys.wrong.push('after one Undo the canvas was not as before "Make bend"');
        // (4) "Mark as start", read by the menu's words.
        const firstItem = async () => { await press('Shift+F10'); const w = await focusedItem(); await press('Escape'); return w; };
        await press('Shift+F10');
        await press('Enter');
        await heard('Start marked', '"Mark as start"');
        // D274 part 1: the start's triangle drawn while paused round the point, beyond the guide dot, and gone after the Undo.
        const apex = await markRead(first);
        const marked = await firstItem();
        await press(UNDO);
        await heard('Undo', 'the Undo of "Mark as start"');
        const apexAfter = await markRead(first);
        if (apex - apexAfter < 3) keys.wrong.push(`after "Mark as start" ${apex} pixel(s) 3 to 8 canvas pixels round the point read the route's hue, and ${apexAfter} after the Undo (D274's triangle adds at least 3)`);
        const unmarked = await firstItem();
        if (marked !== 'Remove start mark' || unmarked !== 'Mark as start') keys.wrong.push(`after "Mark as start" the menu's first item read ${JSON.stringify(marked)}, and after one Undo ${JSON.stringify(unmarked)}`);
        // (5) The item that is off.
        const still = await hash();
        await press('Shift+F10');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        const off = [await focusedItem()];
        await press('Enter'); off.push((await shown()) && (await focusedItem()));
        await press('Space'); off.push((await shown()) && (await focusedItem()));
        { const b = await page.getByRole('menuitem', { name: 'Set lead start' }).boundingBox({ timeout: 2000 }).catch(() => null); if (b) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); } await settle(); off.push((await shown()) && (await focusedItem()));
        if (off.some((w) => w !== 'Set lead start') || (await hash()) !== still) keys.wrong.push(`"Set lead start" on the lead's start: focus read ${JSON.stringify(off)} after reaching it, Enter, Space and a click (the menu open throughout), and the canvas ${(await hash()) === still ? 'as before' : 'changed'}`);
        await press('Escape');
        // (6) Delete from the menu.
        if (!(await page.waitForFunction((s) => (document.querySelector(s)?.textContent ?? '') === '', STATUS, { timeout: 12000 }).then(() => true, () => false))) keys.wrong.push('the status did not come back to empty before Delete');
        const kept = await hash();
        await press('Shift+F10');
        await page.keyboard.press('End');
        await press('Enter');
        const gone = { mark: await markBeyond(page, first, second), line: orange(await strokeAt(page, 0.5, 0.5), 40), said: await comesToWords(page, 'Point deleted') };
        if (gone.mark || gone.line || !gone.said) keys.wrong.push(`after "Delete" the marker read ${gone.mark ? '' : 'not '}beyond the point, the line ${gone.line ? '' : 'not '}at the middle, and "Point deleted" was ${gone.said ? '' : 'not '}said`);
        await press(UNDO);
        await heard('Undo', 'the Undo of "Delete"');
        if ((await hash()) !== kept) keys.wrong.push('after one Undo the canvas was not as before "Delete"');
        // (6b) "Mark as end" on the second point from its menu (a right-click), D274 part 1: the end's square drawn while
        // paused round the point, beyond the guide dot, and gone after the Undo.
        if (!(await page.waitForFunction((s) => (document.querySelector(s)?.textContent ?? '') === '', STATUS, { timeout: 12000 }).then(() => true, () => false))) keys.wrong.push('the status did not come back to empty before "Mark as end"');
        { const b = await page.locator(CANVAS).boundingBox(); await page.mouse.click(b.x + b.width * second[0], b.y + b.height * second[1], { button: 'right' }); }
        await settle();
        const endAsked = (await shown()) && (await focusedItem());
        if (endAsked === 'Mark as start') await page.keyboard.press('ArrowDown');
        const endItem = await focusedItem();
        await press('Enter');
        await heard('End marked', '"Mark as end"');
        const corner = await markRead(second);
        await press(UNDO);
        await heard('Undo', 'the Undo of "Mark as end"');
        const cornerAfter = await markRead(second);
        if (endItem !== 'Mark as end' || corner - cornerAfter < 3) keys.wrong.push(`"Mark as end" on the second point (focus read ${JSON.stringify(endItem)}): ${corner} pixel(s) 3 to 8 canvas pixels round the point read the route's hue, and ${cornerAfter} after the Undo (D274's square adds at least 3)`);
        // (7) A short window (Codex finding 1 on brief 136's range): 200 px high at the usual width, set before the menu
        // opens (a resize closes it), the page scrolled to put the first point mid-window, then a right-click on it.
        const view = page.viewportSize();
        await page.setViewportSize({ width: view.width, height: 200 });
        await settle();
        await page.locator(CANVAS).evaluate((c, [, fy]) => {
          for (let n = 0; n < 2; n += 1) {
            const r = c.getBoundingClientRect(); const dy = r.top + r.height * fy - window.innerHeight / 2;
            let e = c.parentElement;
            while (e && e !== document.body && !(e.scrollHeight > e.clientHeight && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
            (e && e !== document.body ? e : document.scrollingElement).scrollBy(0, dy);
          }
        }, first);
        await settle();
        const low = await page.locator(CANVAS).boundingBox();
        await page.mouse.click(low.x + low.width * first[0], low.y + low.height * first[1], { button: 'right' });
        await settle();
        const short = { open: await shown() };
        if (short.open) {
          await press('End');
          short.end = await focusedItem();
          short.fit = await page.evaluate(() => {
            const m = document.querySelector('[role=menu]'); const e = document.activeElement; if (m === null || !m.contains(e)) return null;
            const r = e.getBoundingClientRect(); const b = m.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[role=menuitem]') === e;
            return { item: [r.top, r.bottom], menu: [b.top, b.bottom], height: window.innerHeight, inside: r.top >= 0 && r.bottom <= window.innerHeight && b.top >= 0 && b.bottom <= window.innerHeight, hit, scrolled: m.scrollTop };
          });
        }
        if (short.open && short.fit !== null) {
          const mid = await page.locator(MENU).boundingBox();
          await page.mouse.move(mid.x + mid.width / 2, mid.y + mid.height / 2);
          await page.mouse.wheel(0, -120);
          await settle();
          short.wheel = { open: await shown(), scrolled: (await shown()) ? await page.locator(MENU).evaluate((m) => m.scrollTop) : null };
          await page.locator(CANVAS).evaluate((c) => {
            let e = c.parentElement;
            while (e && e !== document.body && !(e.scrollHeight > e.clientHeight && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
            (e && e !== document.body ? e : document.scrollingElement).scrollBy(0, -10);
          });
          await settle();
          short.outside = await shown();
        }
        if (!short.open) keys.wrong.push('in a window 200 px high a right-click on the point showed no menu');
        else if (short.fit === null) keys.wrong.push(`in a window 200 px high End closed the menu (focus on ${JSON.stringify(short.end)})`);
        else {
          const f = short.fit;
          if (short.end !== 'Delete' || !f.inside || !f.hit) keys.wrong.push(`in a window ${f.height} px high, End reached ${JSON.stringify(short.end)}, its box from ${f.item[0]} to ${f.item[1]} px and the menu's from ${f.menu[0]} to ${f.menu[1]} px${f.hit ? '' : ', the item not the element at its own centre'}`);
          if (!short.wheel.open || !(short.wheel.scrolled < f.scrolled)) keys.wrong.push(`in the short window a wheel scroll up over the menu left it ${short.wheel.open ? `open, its scroll ${f.scrolled} then ${short.wheel.scrolled}` : 'closed'}`);
          else if (short.outside) keys.wrong.push('in the short window a scroll of the page outside the menu left it open');
        }
        await page.setViewportSize(view);
        await settle();
        if (!(await focusOn(page, PREVIEW))) order.wrong.push('focus was not on the preview box at the end');
        if (!(await page.waitForFunction((st) => (document.querySelector(st)?.textContent ?? '') === '', STATUS, { timeout: 12000 }).then(() => true, () => false))) names.wrong.push('the status did not come back to empty at the end');
        const said = (await page.evaluate(() => window.__said)).filter(Boolean);
        const SAID = ['Point made a bend', 'Undo', 'Start marked', 'Undo', 'Point deleted', 'Undo', 'End marked', 'Undo'];
        if (JSON.stringify(said) !== JSON.stringify(SAID)) names.wrong.push(`the status said ${JSON.stringify(said)} in turn; ${JSON.stringify(SAID)} were expected, each once (D269; the disabled item says nothing)`);
        const how = `in pen-drawn, focus moved to the preview box by Tab (${tabs} presses), End, Escape`;
        const wrong = [...names.wrong, ...keys.wrong];
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `${how}: a right-click on the point shows a menu named "Point actions" with menuitems ${JSON.stringify(ITEMS)} (wrappers of role none, a separator before Delete), "Set lead start" aria-disabled and described by "${LEAD}"; the point is selected; over the run the status said, in turn and each once, ${JSON.stringify(said)} (D269's words after "Make bend" and "Mark as start", "Point deleted" once after "Delete", nothing for the disabled item); Shift+F10 opens it; ArrowDown, ArrowUp, Home and End move and wrap; Escape closes it with the point still selected; "Make bend" by Enter draws the point's grey dot (${bend.dark} dark pixels within 2 px, ${stopDark} as a stop) and changes the canvas, and one Undo draws the canvas as before; "Mark as start" makes the menu read "Remove start mark", undone by one Undo; "Set lead start" on the lead's start stays open on Enter, Space and a click and changes nothing; "Delete" removes the point and its line, says "Point deleted", and one Undo draws the canvas as before; in a window 200 px high End reaches "Delete" inside the window (its box from ${short.fit?.item.join(' to ')} px), a wheel over the menu scrolls it and leaves it open, and a scroll of the page outside closes it`);
        record('2.4.3', !order.wrong.length, order.wrong.length ? order.wrong.join('; ') : `${how}: the menu stands in document.body, outside .preview, at the click (or just right of the point by Shift+F10), focus on its first item on opening; after Escape, an item chosen, and at the end focus is on the preview box`);
      },
    },
    {
      // 2.5.7 and 2.5.1 (CORE-06, brief 139 for brief 138's DE; D242, D250 (a), D270, provisional until the owner
      // objects): the preview's two dragging movements, a point's and a group's, each have a single-pointer way, the
      // point's menu "Move" then one click, by the pointer alone (no key between the right-click and the place, except
      // where Escape is the step). In pen-drawn's set-up (two taps, the second point selected), skipped to the route's
      // end; the mouse is off the preview at every whole-canvas reading (a resting mouse draws the hover).
      // (1) One point: a right-click on the second point, "Move" clicked in its menu: the status comes to D270's prompt
      // and the canvas's cursor reads "crosshair" (it read otherwise before); a click on empty picture at DRAG_TO; skipped
      // to the end again, its marker reads at DRAG_TO and not at its tap (markBeyond, as point-drag-moves reads), the
      // cursor no longer "crosshair", and in the status's every change since the click "Point moved" once and "Point
      // added" never (the click placed no point); one Undo (focus off the Skip button) draws it at its tap again.
      // (2) Escape: the whole canvas read (pixels' hash), "Move" chosen again, the mouse off, Escape: the status comes to
      // "Move cancelled", the canvas reads as before, the cursor not "crosshair"; a click on empty picture then adds a
      // point as the pen always does ("Point added"), undone at once. (2b) A right-click on empty picture while it waits:
      // "Move cancelled" said, no menu opened, the canvas as before. (2c) Focus leaving the preview: "Move" chosen, then
      // a click on the "Skip to end" button: "Move cancelled" among the status's changes, the cursor not "crosshair",
      // the canvas as before. After each of the three cancels, the history is read as unchanged (gpt-6-astra, Codex list
      // line 20: the canvas alone cannot see an empty step): before (2), one Undo and one Redo, the canvas read after
      // each; after each cancel the same Undo and Redo must read the same two canvases, so one Undo takes back the step
      // before "Move" (a step the cancel left would be undone first, and the Undo would draw the canvas unchanged).
      // (3) The group: Escape clears the selection, a command-click on each point selects both (as group-drag does,
      // before the right-click); a right-click on the second, "Move" clicked: the group's prompt; a click at DRAG_TO:
      // both markers read at their places moved by the same offset (the second at DRAG_TO), neither at its tap, and "2
      // points moved" among the status's changes.
      // 2.5.7 rests on (1) to (3); the timeline's drag is checked by pointer-cancellation (a press on the track); no
      // keyboard way is credited. 2.5.1: the page's path gestures are its three drags and each has a single-pointer
      // way: the preview's two shown here, the timeline's by pointer-cancellation. Faults that fail it (brief 139,
      // PROBE-139/mut-*.txt): (ak) the pen's tap not held off while it waits; (al) Escape not cancelling the wait; (am)
      // only the menu's point moved in the group case.
      name: 'point-move',
      method: 'j-pointer',
      rows: ['2.5.1', '2.5.7'],
      run: async ({ page, open, record, pointer }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const shift = [DRAG_TO[0] - second[0], DRAG_TO[1] - second[1]];
        const firstTo = [first[0] + shift[0], first[1] + shift[1]];
        const EMPTY = [0.3, 0.7];
        const MOVE_ONE = 'Move: click where the point should go, or press Escape to cancel';
        const MOVE_GROUP = 'Move: click where the point should go; the other selected points come with it. Escape cancels';
        const CANCELLED = 'Move cancelled';
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const atEnd = async () => { await page.getByRole('button', { name: 'Skip to end' }).click(); await settle(); };
        const hash = async () => (await pixels(page)).hash;
        const box = await page.locator(PREVIEW).boundingBox();
        const on = ([fx, fy]) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
        const off = async () => { await page.mouse.move(1, 1); await settle(); };
        const tapAt = async (place) => { const { x, y } = on(place); await pointer.tap(x, y); await settle(); };
        const cursor = () => page.locator(CANVAS).evaluate((c) => getComputedStyle(c).cursor);
        const said = () => page.evaluate(() => [...window.__said]);
        // The queue shows each message in turn, each held a while (announce.ts): wait for words among the changes since
        // `from`, and for the region to come back to empty (the queue drained) before counting.
        const heardSince = (from, words) => page.waitForFunction(([f, w]) => window.__said.slice(f).includes(w), [from, words], { timeout: 6000 }).then(() => true, () => false);
        const drained = () => page.waitForFunction((s) => document.querySelector(s)?.textContent === '', STATUS, { timeout: 10000 }).then(() => true, () => false);
        const menuShown = () => page.locator('[role=menu]').count().then((n) => n === 1);
        const unfocus = () => page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
        const wrong = [];
        // A right-click on a place, then "Move" clicked in the menu; false when there was no "Move" to click.
        const chooseMove = async (place, prompt, when) => {
          const { x, y } = on(place);
          await page.mouse.click(x, y, { button: 'right' });
          await settle();
          const item = page.getByRole('menuitem', { name: 'Move' });
          if ((await item.count()) !== 1) { wrong.push(`${when}: the right-click showed no "Move"`); return false; }
          await item.click();
          await settle();
          if (!(await comesToWords(page, prompt))) wrong.push(`${when}: the status did not come to ${JSON.stringify(prompt)}`);
          if ((await cursor()) !== 'crosshair') wrong.push(`${when}: while it waited the cursor read ${JSON.stringify(await cursor())}, not "crosshair"`);
          return true;
        };
        const notWaiting = async (when) => { const c = await cursor(); if (c === 'crosshair') wrong.push(`${when}: the cursor still read "crosshair"`); };
        const read = async () => ({ tap: await markBeyond(page, second, first), moved: await markBeyond(page, DRAG_TO, first) });
        await atEnd();
        await page.locator(STATUS).evaluate((s) => { window.__said = []; new MutationObserver(() => { window.__said.push(s.textContent ?? ''); }).observe(s, { childList: true, characterData: true, subtree: true }); });
        // (1) One point.
        await off();
        const before = await read();
        if (!before.tap || before.moved) wrong.push(`(1) before "Move" the marker read ${before.tap ? '' : 'not '}at the tap and ${before.moved ? '' : 'not '}at the new place`);
        await notWaiting('(1) before "Move"');
        if (await chooseMove(second, MOVE_ONE, '(1)')) {
          const from = (await said()).length;
          await tapAt(DRAG_TO);
          await off();
          await notWaiting('(1) after the click');
          await atEnd();
          const after = await read();
          if (!after.moved || after.tap) wrong.push(`(1) after the click the marker read ${after.moved ? '' : 'not '}at the new place and ${after.tap ? '' : 'not '}at the tap`);
          await heardSince(from, POINT_MOVED);
          await drained();
          const since = (await said()).slice(from);
          const moved = since.filter((w) => w === POINT_MOVED).length;
          if (moved !== 1 || since.includes(POINT_ADDED)) wrong.push(`(1) after the click the status said "${POINT_MOVED}" ${moved} time(s)${since.includes(POINT_ADDED) ? ` and "${POINT_ADDED}"` : ''}`);
          await unfocus();
          await page.keyboard.press(UNDO);
          await atEnd();
          const undone = await read();
          if (!undone.tap || undone.moved) wrong.push(`(1) after one Undo the marker read ${undone.tap ? '' : 'not '}at the tap and ${undone.moved ? '' : 'not '}at the new place`);
        }
        // (2) Escape.
        await off();
        const baseline = await hash();
        // One Undo and one Redo, the canvas read after each (the history check of each cancel, Codex list line 20).
        const undoRedo = async () => {
          await unfocus();
          await page.keyboard.press(UNDO);
          await off();
          const undone = await hash();
          await page.keyboard.press(REDO);
          await off();
          return { undone, redone: await hash() };
        };
        const history = await undoRedo();
        if (history.undone === history.redone) wrong.push('(2) before "Move" one Undo drew the canvas as one Redo did, so the history check could see nothing');
        const historyKept = async (when) => {
          const now = await undoRedo();
          if (now.undone !== history.undone || now.redone !== history.redone) wrong.push(`${when}: one Undo then one Redo did not draw the canvases they drew before "Move" (${now.undone === history.redone ? 'the Undo changed nothing: the cancel left a step' : 'the history changed'})`);
        };
        if (await chooseMove(second, MOVE_ONE, '(2)')) {
          await off();
          await page.keyboard.press('Escape');
          await settle();
          if (!(await comesToWords(page, CANCELLED))) wrong.push(`(2) after Escape the status did not come to "${CANCELLED}"`);
          if ((await hash()) !== baseline) wrong.push('(2) after Escape the canvas was not as before "Move"');
          await notWaiting('(2) after Escape');
          await historyKept('(2) after Escape');
          await tapAt(EMPTY);
          if (!(await comesToWords(page, POINT_ADDED))) wrong.push(`(2) the click after Escape did not add a point ("${POINT_ADDED}" not heard)`);
          await unfocus();
          await page.keyboard.press(UNDO);
          await off();
          if ((await hash()) !== baseline) wrong.push('(2) the Undo of the pen\'s point did not draw the canvas as before');
        }
        // (2b) A right-click while it waits.
        if (await chooseMove(second, MOVE_ONE, '(2b)')) {
          const { x, y } = on(EMPTY);
          await page.mouse.click(x, y, { button: 'right' });
          await settle();
          if (!(await comesToWords(page, CANCELLED))) wrong.push(`(2b) after a right-click the status did not come to "${CANCELLED}"`);
          if (await menuShown()) wrong.push('(2b) the right-click that cancelled opened a menu');
          await off();
          if ((await hash()) !== baseline) wrong.push('(2b) after the right-click the canvas was not as before "Move"');
          await notWaiting('(2b) after the right-click');
          await historyKept('(2b) after the right-click');
        }
        // (2c) Focus leaving the preview.
        if (await chooseMove(second, MOVE_ONE, '(2c)')) {
          const from = (await said()).length;
          await atEnd();
          await off();
          if (!(await heardSince(from, CANCELLED))) wrong.push(`(2c) a click on "Skip to end" while it waited did not say "${CANCELLED}"`);
          await notWaiting('(2c) after the click on "Skip to end"');
          if ((await hash()) !== baseline) wrong.push('(2c) after the click on "Skip to end" the canvas was not as before "Move"');
          await historyKept('(2c) after the click on "Skip to end"');
        }
        // (3) The group.
        await page.keyboard.press('Escape');
        await settle();
        for (const place of [first, second]) {
          const { x, y } = on(place);
          await page.keyboard.down(COMMAND);
          await page.mouse.click(x, y);
          await page.keyboard.up(COMMAND);
          await off();
        }
        const rings = await ringsAt(page, [first, second]);
        if (rings.some((n) => n <= 50)) wrong.push(`(3) the command-clicks left the rings at ${JSON.stringify(rings)} pixels, not both ringed`);
        if (await chooseMove(second, MOVE_GROUP, '(3)')) {
          const from = (await said()).length;
          await tapAt(DRAG_TO);
          await off();
          await atEnd();
          const marks = { second: await markBeyond(page, DRAG_TO, firstTo), first: await markBeyond(page, firstTo, DRAG_TO), secondTap: await markBeyond(page, second, first), firstTap: await markBeyond(page, first, second) };
          if (!marks.second || !marks.first || marks.secondTap || marks.firstTap) wrong.push(`(3) after the click the second marker read ${marks.second ? '' : 'not '}at DRAG_TO and the first ${marks.first ? '' : 'not '}moved by the same offset; ${marks.secondTap ? 'the second still at its tap' : 'the second not at its tap'}, ${marks.firstTap ? 'the first still at its tap' : 'the first not at its tap'}`);
          if (!(await heardSince(from, '2 points moved'))) wrong.push('(3) the status never said "2 points moved"');
        }
        const ok = !wrong.length;
        record('2.5.7', ok, ok ? `in pen-drawn, by the pointer alone: the second point right-clicked and its menu's "Move" clicked, the status said "${MOVE_ONE}" and the cursor read crosshair; one click on empty picture drew its marker there and not at its tap, "${POINT_MOVED}" said once and "${POINT_ADDED}" never, and one Undo put it back; Escape, a right-click and a click on "Skip to end" each cancelled the wait with "${CANCELLED}" and the canvas as before, and after each one Undo then one Redo drew the canvases they drew before "Move" (the history unchanged); with both points selected, "Move" on the second and one click drew both markers moved by the same offset, "2 points moved" said. The preview's two drags (a point's, a group's) have this single-pointer way; the timeline's drag is checked by pointer-cancellation; no keyboard way is credited` : wrong.join('; '));
        record('2.5.1', ok, ok ? 'the page\'s path gestures are its three drags, each with a single-pointer way: a point\'s and a group\'s on the preview by the point\'s menu "Move" and one click (shown in this run: one point, Escape, a right-click, focus leaving, the group); the timeline\'s by a press on the track (pointer-cancellation\'s 2.5.7)' : wrong.join('; '));
      },
    },
    {
      // 2.4.3 (CORE-06, brief 140, ruling EF; D271 (a), answered by the owner, 2026-11-27): a line's menu, by pointer.
      // In pen-drawn's set-up (two taps, the second point selected), skipped to the route's end. A listener on the
      // document (after the canvas's own) notes whether each right-click's menu event was cancelled.
      // (1) A right-click three tenths along the line (line-insert-plus's place, clear of the points and the "+"): a
      // menu named "Line actions" stands in document.body, outside .preview, its menuitems "Make line two-way" then
      // "Reverse line" (the line runs one way), focus on the first; the browser's menu cancelled. Escape closes it,
      // focus on the box, and the rings at the two taps read as before the right-click (the selection unchanged).
      // (2) Again; "Make line two-way" clicked: the menu closes, focus on the box, "Line made two-way" heard. (3) Again:
      // the first item now reads "Make line one way" (the direction read back); "Reverse line" clicked: "Line reversed"
      // heard, focus on the box. (4) One Undo: "Undo" heard, and a right-click still shows "Make line one way" (the Undo
      // took back the Reverse alone, which the editor does not draw); Escape. (5) A second Undo: a right-click shows
      // "Make line two-way"; Escape. (6) The mouse rests on the line's middle, as line-insert-plus hovers the "+", then a
      // right-click there opens the same menu; Escape closes it with focus on the box. (7) A right-click on empty picture
      // opens no menu and leaves the browser's menu alone. (8) It shows D273 part 1's look and words (brief 143; nothing
      // new is claimed, so no new row): the line's middle stretch read whole (the line drawn at the end, the guide over
      // it); "Reverse line", from the menu opened as in (5), leaves the one-way line pointing back at the lead start:
      // "Line reversed. 1 line the lead does not walk" heard, and the middle stretch reads dotted (the guide's round dots
      // alone: "grows" draws a line the lead never reaches nowhere); one Undo: "Undo. The lead walks every line" heard,
      // and the stretch reads whole again. Over the run the status said, in turn and each once, "Line made two-way",
      // "Line reversed", "Undo", "Undo" and (8)'s two (words read as point-move reads them). The menu opens by pointer
      // only: nothing is claimed for 2.1.1 (no key picks out a line yet, D271 part (1)), nor for 1.4.11 or 2.5.x. The
      // row is 2.4.3 under the j-order method (the catalogue takes 2.4.3 from keyboard or j-order journeys; this one has
      // no keyboard way). Faults that fail it (brief 140, PROBE-140/mut-*.txt): (ao) the opener ignoring line hits;
      // (ap) the direction item always "Make line one way"; (aq) the line's words dropped. Step (8) was red on brief 143's
      // stage 2 build with the guide's dotted branch removed: "(8) after "Reverse line" the line's middle read 72% of 43
      // samples in the route's hue, longest run 7, not dotted" (the lane's PROBE-143/red-line-menu.txt). Faults that
      // fail (8), run by sub-chat 143 (PROBE-143/mut-ba.txt, mut-bb.txt, mut-bd.txt): (ba) a left-out line drawn in the
      // guide's dashes: the same words as the red run; (bb) the sentence never added: ""Line reversed. 1 line the lead
      // does not walk" was not heard after "Reverse line"" and ""Undo. The lead walks every line" was not heard"; (bd)
      // "The lead walks every line" never said: the second of those.
      name: 'line-menu',
      method: 'j-order',
      rows: ['2.4.3'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        const [first, second] = TAPS;
        const ALONG = 0.3;
        const LINE = [first[0] + (second[0] - first[0]) * ALONG, first[1] + (second[1] - first[1]) * ALONG];
        const MIDDLE = [(first[0] + second[0]) / 2, (first[1] + second[1]) / 2];
        const EMPTY = [0.3, 0.7];
        const NAME = 'Line actions';
        const [TWO, ONE, REVERSE] = ['Make line two-way', 'Make line one way', 'Reverse line'];
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const box = await page.locator(PREVIEW).boundingBox();
        const on = ([fx, fy]) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
        const off = async () => { await page.mouse.move(1, 1); await settle(); };
        const said = () => page.evaluate(() => [...window.__said]);
        const heardSince = (from, words) => page.waitForFunction(([f, w]) => window.__said.slice(f).includes(w), [from, words], { timeout: 6000 }).then(() => true, () => false);
        const drained = () => page.waitForFunction((s) => document.querySelector(s)?.textContent === '', STATUS, { timeout: 12000 }).then(() => true, () => false);
        const readMenu = () => page.evaluate(() => {
          const m = document.querySelector('[role=menu]');
          if (!m) return null;
          const e = document.activeElement;
          return { name: m.getAttribute('aria-label'), inBody: m.parentElement === document.body, inPreview: m.closest('.preview') !== null, items: [...m.querySelectorAll('[role=menuitem]')].map((each) => each.getAttribute('aria-label')), focused: e?.getAttribute('role') === 'menuitem' ? e.getAttribute('aria-label') : null };
        });
        const rightClick = async (place) => { const { x, y } = on(place); await page.mouse.click(x, y, { button: 'right' }); await settle(); };
        const prevented = () => page.evaluate(() => window.__menuPrevented);
        const ringed = async () => (await ringsAt(page, [first, second])).map((n) => n > 50);
        const wrong = [];
        // A right-click at `place` opens "Line actions" with `head` first, then "Reverse line", focus on the first.
        const opens = async (place, head, when) => {
          await rightClick(place);
          const m = await readMenu();
          if (m === null) { wrong.push(`${when}: the right-click opened no menu`); return false; }
          if (m.name !== NAME) wrong.push(`${when}: the menu was named ${JSON.stringify(m.name)}`);
          if (!m.inBody || m.inPreview) wrong.push(`${when}: the menu stood ${m.inPreview ? 'inside .preview' : 'outside document.body'}`);
          if (JSON.stringify(m.items) !== JSON.stringify([head, REVERSE])) wrong.push(`${when}: its items read ${JSON.stringify(m.items)}, not ${JSON.stringify([head, REVERSE])}`);
          if (m.focused !== head) wrong.push(`${when}: focus was on ${JSON.stringify(m.focused)} on opening, not ${JSON.stringify(head)}`);
          if ((await prevented()) !== true) wrong.push(`${when}: the browser's own menu was not cancelled`);
          return true;
        };
        const closes = async (when) => {
          await page.keyboard.press('Escape');
          await settle();
          if ((await readMenu()) !== null) wrong.push(`${when}: Escape left the menu open`);
          if (!(await focusOn(page, PREVIEW))) wrong.push(`${when}: after Escape focus was not on the preview box`);
        };
        const choose = async (label, words, when) => {
          const from = (await said()).length;
          await page.getByRole('menuitem', { name: label }).click();
          await settle();
          if ((await readMenu()) !== null) wrong.push(`${when}: the menu stayed open after "${label}"`);
          if (!(await focusOn(page, PREVIEW))) wrong.push(`${when}: after "${label}" focus was not on the preview box`);
          if (!(await heardSince(from, words))) wrong.push(`${when}: "${words}" was not heard after "${label}"`);
        };
        // The queue merges the same words written while the region still shows them (announce.ts): each Undo waits for
        // the region to come back to empty, so the second "Undo" is written again.
        const undo = async (when, words = 'Undo') => {
          await drained();
          const from = (await said()).length;
          await page.keyboard.press(UNDO);
          await settle();
          if (!(await heardSince(from, words))) wrong.push(`${when}: "${words}" was not heard`);
        };
        // The line's middle stretch (three tenths to seven tenths along), read every canvas pixel: at each, the strongest
        // pixel within 2 across the line. `share` is the part of them in the route's hue (penMarksRead's test), `run` the
        // longest stretch of them in a row.
        const stretchRead = () => page.locator(CANVAS).evaluate((c, [a, b]) => {
          const ctx = c.getContext('2d');
          const at = (x, y) => [...ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data];
          const routeHue = ([r, g, bl, al]) => al > 60 && r > 120 && r > g && g >= bl;
          const [qx, qy, px, py] = [a[0] * c.width, a[1] * c.height, b[0] * c.width, b[1] * c.height];
          const len = Math.hypot(px - qx, py - qy), [ux, uy] = [(px - qx) / len, (py - qy) / len];
          const hued = [];
          for (let d = 0.3 * len; d <= 0.7 * len; d += 1) {
            let best = [0, 0, 0, 0];
            for (let e = -2; e <= 2; e += 1) { const p = at(qx + ux * d - uy * e, qy + uy * d + ux * e); if (p[3] > best[3]) best = p; }
            hued.push(routeHue(best));
          }
          let run = 0, longest = 0;
          for (const h of hued) { run = h ? run + 1 : 0; longest = Math.max(longest, run); }
          return { n: hued.length, share: hued.filter(Boolean).length / hued.length, run: longest };
        }, [first, second]);
        await page.getByRole('button', { name: 'Skip to end' }).click();
        await settle();
        await page.evaluate(() => { window.__menuPrevented = null; document.addEventListener('contextmenu', (e) => { window.__menuPrevented = e.defaultPrevented; }); });
        await page.locator(STATUS).evaluate((s) => { window.__said = []; new MutationObserver(() => { window.__said.push(s.textContent ?? ''); }).observe(s, { childList: true, characterData: true, subtree: true }); });
        await off();
        const rings = await ringed();
        // (1) Opened, read, closed; the selection unchanged.
        if (await opens(LINE, TWO, '(1)')) {
          await closes('(1)');
          await off();
          const now = await ringed();
          if (JSON.stringify(now) !== JSON.stringify(rings)) wrong.push(`(1) the rings at the taps read ${JSON.stringify(now)} after the menu, ${JSON.stringify(rings)} before (the selection changed)`);
        }
        // (2) "Make line two-way".
        if (await opens(LINE, TWO, '(2)')) await choose(TWO, 'Line made two-way', '(2)');
        // (3) The direction read back; "Reverse line".
        if (await opens(LINE, ONE, '(3)')) await choose(REVERSE, 'Line reversed', '(3)');
        // (4) One Undo: the Reverse alone taken back.
        await undo('(4)');
        if (await opens(LINE, ONE, '(4)')) await closes('(4)');
        // (5) A second Undo: the line one way again.
        await undo('(5)');
        if (await opens(LINE, TWO, '(5)')) await closes('(5)');
        // (6) The "+": the mouse rests on the line's middle first.
        const middle = on(MIDDLE);
        await page.mouse.move(middle.x, middle.y);
        await settle();
        if (await opens(MIDDLE, TWO, '(6) on the "+"')) await closes('(6)');
        // (7) Empty picture.
        await rightClick(EMPTY);
        if ((await readMenu()) !== null) wrong.push('(7) a right-click on empty picture opened a menu');
        if ((await prevented()) !== false) wrong.push('(7) a right-click on empty picture cancelled the browser\'s menu');
        await off();
        // (8) D273 part 1: the line one way again, "Reverse line" leaves it pointing back at the lead start, so the lead
        // cannot walk it: the words say so, and paused the line shows dotted (the guide's round dots alone, as the line's
        // own "grows" layer draws a line the lead never reaches nowhere) where it showed whole under the guide's dashes;
        // the Undo says the lead walks every line again, and the line reads as before.
        await drained();
        const walkedRead = await stretchRead();
        if (await opens(LINE, TWO, '(8)')) await choose(REVERSE, 'Line reversed. 1 line the lead does not walk', '(8)');
        await off();
        const leftRead = await stretchRead();
        await undo('(8) the Undo of "Reverse line"', 'Undo. The lead walks every line');
        await off();
        const backRead = await stretchRead();
        // Probed (the lane's PROBE-143/probe-figures.md, 43 samples): walked 1.00 (longest run 43), dotted 0.42 (4), and
        // the guide's dashes alone, fault (ba), 0.72 (7): dotted is a share from 0.20 to 0.57, walked 0.90 or more.
        const reads = (r) => `${Math.round(r.share * 100)}% of ${String(r.n)} samples in the route's hue, longest run ${String(r.run)}`;
        const whole = (r) => r.share >= 0.9;
        const dotted = (r) => r.share >= 0.2 && r.share <= 0.57;
        if (!whole(walkedRead)) wrong.push(`(8) before "Reverse line" the line's middle read ${reads(walkedRead)}, not whole`);
        if (!dotted(leftRead)) wrong.push(`(8) after "Reverse line" the line's middle read ${reads(leftRead)}, not dotted`);
        if (!whole(backRead)) wrong.push(`(8) after its Undo the line's middle read ${reads(backRead)}, not whole`);
        await drained();
        const all = (await said()).filter(Boolean);
        const SAID = ['Line made two-way', 'Line reversed', 'Undo', 'Undo', 'Line reversed. 1 line the lead does not walk', 'Undo. The lead walks every line'];
        if (JSON.stringify(all) !== JSON.stringify(SAID)) wrong.push(`the status said ${JSON.stringify(all)} in turn; ${JSON.stringify(SAID)} were expected, each once (D271)`);
        const ok = !wrong.length;
        record('2.4.3', ok, ok ? `in pen-drawn, by the pointer: a right-click three tenths along the line, and one on its "+" with the mouse resting there, each opened a menu named "${NAME}" in document.body, outside .preview, focus on its first item, the browser's menu cancelled; its items read "${TWO}" then "${REVERSE}" while the line ran one way and "${ONE}" first after "${TWO}" was chosen; after Escape and after each item chosen the menu closed and focus was on the preview box; the rings at the taps read as before the menu (the selection unchanged); over the run the status said, in turn and each once, ${JSON.stringify(all)} (D271's words, then one Undo that left "${ONE}" first and a second that brought back "${TWO}"); a right-click on empty picture opened no menu and left the browser's own. The menu opens by pointer only (no 2.1.1 claim)` : wrong.join('; '));
      },
    },
    {
      // 2.2.2 (CORE-06, brief 141, FE; D272 (c), answered by the owner, 2026-11-27): a press on the picture while
      // the route plays pauses the play and does nothing else (dom.ts point 11; the page hands the binding Play or
      // pause's own toggle, which the binding calls only while playing). In pen-drawn's set-up (two taps, one line), at
      // the route's end with the mouse off the preview, the whole canvas is read (pixels' hash) as the baseline. Then
      // Skip to start and Play: (1) while the button reads "Pause", a tap on empty picture: "Animation paused" is heard,
      // the button reads "Play", and no "Point added" is heard; skipped to the end with the mouse off, the canvas reads
      // the baseline (no point was added, the selection is as it was). (2) Paused, a tap at the same place: "Point
      // added" is heard (the pen works again), and at the end the canvas is no longer the baseline. (3) One Undo with
      // focus on the box: "Undo" heard, the canvas the baseline again. (4) Skip to start, Play again, and while the
      // button reads "Pause" a right-click on the first point: "Animation paused" heard again, the button reads "Play",
      // no menu opens (no [role=menu], nothing named "Point actions"), the browser's own menu is cancelled, and at the
      // end the canvas reads the baseline (nothing selected or changed). The status queue merges the same words written
      // while the region still shows them (announce.ts): each step waits for it to come back to empty, as line-menu and
      // point-move do. The row is 2.2.2 under the j-timing method: a pointer way to pause the moving preview, beside the
      // Pause button and Space (no new row; nothing is claimed for 3.2.x). Faults that fail it, run by sub-chat 142
      // (the lane's PROBE-142/mut-as.txt, mut-at.txt): (as) the binding's playing branch removed: 2.2.2 failed with
      // "the button read "Pause" just after the press, not "Play" (the play went on)" and ""Point added" was heard
      // after the tap while playing"; (at) the press swallowed but `pause` not called: 2.2.2 failed with "the button
      // read "Pause" just after the press" and ""Animation paused" was not heard" at steps (1) and (4). It was red on
      // stage 2's build, where the page handed no `pause` (PROBE-141/red-press-while-playing.txt).
      name: 'press-while-playing',
      method: 'j-timing',
      rows: ['2.2.2'],
      run: async ({ page, open, record }) => {
        await open('pen-drawn');
        const [first] = TAPS;
        const EMPTY = [0.3, 0.7];
        const settle = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const box = await page.locator(PREVIEW).boundingBox();
        const on = ([fx, fy]) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
        const off = async () => { await page.mouse.move(1, 1); await settle(); };
        const said = () => page.evaluate(() => [...window.__said]);
        const heardSince = (from, words) => page.waitForFunction(([f, w]) => window.__said.slice(f).includes(w), [from, words], { timeout: 6000 }).then(() => true, () => false);
        const drained = () => page.waitForFunction((s) => document.querySelector(s)?.textContent === '', STATUS, { timeout: 12000 }).then(() => true, () => false);
        const button = () => page.locator('#play-pause').textContent().then((t) => (t ?? '').trim());
        const prevented = () => page.evaluate(() => window.__menuPrevented);
        const atEnd = async () => { await page.getByRole('button', { name: 'Skip to end' }).click(); await off(); return (await pixels(page)).hash; };
        const wrong = [];
        // Skip to start and Play; true once the button reads "Pause" (the play under way).
        const play = async (when) => {
          await drained();
          await page.getByRole('button', { name: 'Skip to start' }).click();
          await drained();
          await page.getByRole('button', { name: 'Play' }).click();
          const going = await page.waitForFunction(() => document.querySelector('#play-pause')?.textContent?.trim() === 'Pause', undefined, { timeout: 3000 }).then(() => true, () => false);
          if (!going) wrong.push(`${when}: after Play the button read ${JSON.stringify(await button())}, not "Pause"`);
          await drained();
          return going;
        };
        // After a press while playing: the button reads "Play" at once (read first: the route is 4 s long and would end by
        // itself while the words are waited for), and "Animation paused" is heard.
        const paused = async (from, when) => {
          const now = await button();
          if (now !== 'Play') wrong.push(`${when}: the button read ${JSON.stringify(now)} just after the press, not "Play" (the play went on)`);
          if (!(await heardSince(from, 'Animation paused'))) wrong.push(`${when}: "Animation paused" was not heard`);
        };
        await page.evaluate(() => { window.__menuPrevented = null; document.addEventListener('contextmenu', (e) => { window.__menuPrevented = e.defaultPrevented; }); });
        await page.locator(STATUS).evaluate((s) => { window.__said = []; new MutationObserver(() => { window.__said.push(s.textContent ?? ''); }).observe(s, { childList: true, characterData: true, subtree: true }); });
        const baseline = await atEnd();
        // (1) A tap on empty picture while playing.
        if (await play('(1)')) {
          const from = (await said()).length;
          const { x, y } = on(EMPTY);
          await page.mouse.click(x, y);
          await settle();
          await paused(from, '(1)');
          await drained();
          if ((await said()).slice(from).includes('Point added')) wrong.push('(1) "Point added" was heard after the tap while playing');
          if ((await atEnd()) !== baseline) wrong.push('(1) at the end the canvas did not read as before the tap (a point was added or the selection changed)');
        }
        // (2) The same tap, paused: the pen's again.
        await drained();
        let from = (await said()).length;
        const { x, y } = on(EMPTY);
        await page.mouse.click(x, y);
        await settle();
        if (!(await heardSince(from, 'Point added'))) wrong.push('(2) "Point added" was not heard after the tap, paused');
        if ((await atEnd()) === baseline) wrong.push('(2) at the end the canvas read as before the tap, paused (nothing was added)');
        // (3) One Undo with focus on the box.
        await drained();
        await page.locator(PREVIEW).focus();
        from = (await said()).length;
        await page.keyboard.press(UNDO);
        await settle();
        if (!(await heardSince(from, 'Undo'))) wrong.push('(3) "Undo" was not heard');
        if ((await atEnd()) !== baseline) wrong.push('(3) after one Undo the canvas did not read the baseline');
        // (4) A right-click on the first point while playing.
        if (await play('(4)')) {
          from = (await said()).length;
          const point = on(first);
          await page.mouse.click(point.x, point.y, { button: 'right' });
          await settle();
          await paused(from, '(4)');
          const menu = await page.evaluate(() => document.querySelector('[role=menu]')?.getAttribute('aria-label') ?? null);
          if (menu !== null) wrong.push(`(4) a menu opened (${JSON.stringify(menu)}) on a right-click while playing`);
          if ((await page.getByRole('menu', { name: 'Point actions' }).count()) !== 0) wrong.push('(4) "Point actions" opened');
          if ((await prevented()) !== true) wrong.push('(4) the browser\'s own menu was not cancelled');
          if ((await atEnd()) !== baseline) wrong.push('(4) at the end the canvas did not read the baseline (the right-click changed something)');
        }
        await drained();
        const ok = !wrong.length;
        record('2.2.2', ok, ok ? 'in pen-drawn, by the pointer: while the route played (the button read "Pause"), a tap on empty picture paused it ("Animation paused" heard, the button read "Play"), no "Point added" was heard, and at the end the canvas read as before; the same tap, paused, added a point ("Point added" heard, the canvas changed), and one Undo ("Undo" heard) brought the canvas back; played again, a right-click on the first point paused it ("Animation paused" heard, the button read "Play"), opened no menu, cancelled the browser\'s own, and changed nothing on the canvas (D272 (c))' : wrong.join('; '));
      },
    },
    {
      // 2.5.2 (CORE-06, brief 121, ruling AD; brief 120's "+", D208's hover): a bend inserted by the "+" at a line's
      // middle, completed on the up, undone in one step, and aborted by moving off before the up. It takes the place of
      // brief 119's line-hover-halo, whose three hover readings it carries in as regression checks: the 2.5.2 credit
      // rests on readings (5) to (8) alone (the press, the up, Undo and the abort; gpt-6-astra's condition on brief 120's
      // range, its "added question"); (1) to (4) are hovers with no press and earn nothing by themselves.
      // In pen-drawn's set-up (two taps, the second point selected, so the route is selected), skipped to the route's
      // end, with the mouse off the preview, the whole canvas is read (pixels' hash) as the baseline.
      // (1) to (3), as line-hover-halo read them: two pixels where only one mark draws, three tenths of the way along the
      // line from the first tap (about 32 px from it and 21 px from the middle, clear of both points and of the "+"):
      // the line's centre pixel (the most opaque within 1 px of the place, the route's hue, alpha over 200), and a pixel
      // beside it on the ray square to the line, the first fully transparent one out from the centre, used only within
      // 3 px (the halo's two strokes are the line's width + 9 and + 4 units, overlays.ts GLOW, so it reaches at least
      // 4.5 units out; probed, brief 119). The mouse moves there with no press: (1) the centre pixel reads in the line's
      // own colour, as before (within 24 a channel), not the halo blended over it; (2) the pixel beside reads the halo
      // (alpha over 200, blue at least green at least red, blue over 200). The mouse leaves the preview in one move: (3)
      // both read as before (within 8 a channel). Each fails with its fault put back (brief 119's (k), (l), (m)).
      // (4) The mouse moves back onto the line's middle, the "+"'s place (the middle of the two taps: the line is
      // straight, and the overlay draws the "+" at its middle sample, brief 120). plusHandle draws it active, the mouse on
      // it, as a disc of radius 11 units filled in the accent #0f62fe with a white cross 2 units wide, arms 5.5 long; idle,
      // radius 9, filled white with an accent cross. Probed (brief 121, PROBE-121/probe-plus.txt): at 1280 by 800 the
      // canvas is 704 by 396 at 704 CSS px (ratio 1, unit 1). The "+" reads active when its centre pixel is the cross's
      // white (alpha over 200, every channel over 230) and the four pixels 4 px out on its diagonals (5.7 px from the
      // centre: inside the disc, off the cross) read the accent fill (alpha over 200, blue over 200, red under 60);
      // idle, both would read the other way round. Offsets scale by the canvas's ratio.
      // (5) A press on the "+" (through the pointer adapter) adds nothing before the up: while it is held the whole
      // canvas reads as the baseline, so no mark is added anywhere, and no pixel within 2 px of the middle reads dark (a
      // bend's mark is v3's grey dot, black at half alpha edged white: alpha over 100, every channel under 140; the line's
      // own pixels there read red over 200). A down clears the hover, as every down does (dom.ts, point 6), so the "+"
      // is not drawn while held: "as before the press" is read as the canvas before the mouse came onto the preview.
      // (6) The up adds the point there: skipped to the end again (the mouse leaves for the button), at least three
      // pixels within 2 px of the middle read dark, the new bend's grey dot (the reading point-drag-moves makes of a
      // marker, where only that mark draws, by a bend's own mark), and the canvas is no longer the baseline.
      // (7) One Undo (focus off the Skip button) and the whole canvas reads as the baseline again.
      // (8) The abort: the mouse back on the "+" (it reads active again: the route is still selected, so the "+" is
      // live), a press there moved in four steps to 32 px right and 32 px up (45 px from the "+", well beyond
      // DRAG_THRESHOLD's 3 px and the "+"'s 12 px, and square to the line, beyond its 8 px), and released there: the
      // whole canvas reads as the baseline (no point added), and one Redo then draws the grey dot at the middle again
      // (the insert undone at (7) is still the step to redo, so the abort made no step).
      // Faults that fail it (brief 121): (r) penTap's insert branch removed fails (6); (s) the insert done on the down
      // fails (5); (t) a moved press giving a tap fails (8). Nothing is claimed for 2.5.8 (the "+"'s target size, D255),
      // 1.4.11 (the "+" and the halo stay under the preview's set-aside), 1.4.13, or 2.5.7 (the preview's drags' single-pointer way is checked by point-move, brief 139).
      name: 'line-insert-plus',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        await open('pen-drawn');
        const now = async () => { await page.waitForTimeout(250); await twoFrames(page); };
        const atEnd = async () => { await page.getByRole('button', { name: 'Skip to end' }).click(); await now(); };
        const blur = () => page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
        await atEnd();
        // Where the two pixels are, in canvas pixels, from the taps and the canvas before the hover.
        // Three tenths along from the first tap: off the "+" at the middle (its hit 12 px, its disc 9 to 11) and the points.
        const ALONG = 0.3;
        const spot = await page.locator(CANVAS).evaluate((c, [[ax, ay], [bx, by], ALONG]) => {
          const ctx = c.getContext('2d');
          const [px, py, qx, qy] = [ax * c.width, ay * c.height, bx * c.width, by * c.height];
          const len = Math.hypot(qx - px, qy - py), [ux, uy] = [(qx - px) / len, (qy - py) / len];
          // The line is about 1 px wide here: of the pixels within 1 px of the place, the most opaque is its centre pixel.
          const [fx, fy] = [Math.floor(px + (qx - px) * ALONG), Math.floor(py + (qy - py) * ALONG)];
          let [mx, my, top] = [fx, fy, -1];
          for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
            const alpha = ctx.getImageData(fx + dx, fy + dy, 1, 1).data[3];
            if (alpha > top) [mx, my, top] = [fx + dx, fy + dy, alpha];
          }
          let d = 1;
          while (d <= 3 && ctx.getImageData(Math.floor(mx - uy * d), Math.floor(my + ux * d), 1, 1).data[3] !== 0) d += 1;
          return { line: [mx, my], beside: [Math.floor(mx - uy * d), Math.floor(my + ux * d)], d };
        }, [...TAPS, ALONG]);
        const read = () => page.locator(CANVAS).evaluate((c, at) => at.map(([x, y]) => [...c.getContext('2d').getImageData(x, y, 1, 1).data]), [spot.line, spot.beside]);
        const same = (p, q, by) => p.every((v, i) => Math.abs(v - q[i]) <= by);
        const halo = ([r, g, b, a]) => a > 200 && b > 200 && b >= g && g >= r;
        // The middle: the "+"'s centre pixel, its four diagonal pixels, and the dark pixels within 2 px (a bend's grey dot).
        const MIDDLE = [(TAPS[0][0] + TAPS[1][0]) / 2, (TAPS[0][1] + TAPS[1][1]) / 2];
        const middle = async () => ({ hash: (await pixels(page)).hash, ...(await page.locator(CANVAS).evaluate((c, [fx, fy]) => {
          const ctx = c.getContext('2d');
          const ratio = c.width / c.getBoundingClientRect().width;
          const [cx, cy] = [Math.floor(fx * c.width), Math.floor(fy * c.height)];
          const at = (dx, dy) => [...ctx.getImageData(cx + Math.round(dx * ratio), cy + Math.round(dy * ratio), 1, 1).data];
          const reach = Math.max(2, Math.round(2 * ratio));
          let dark = 0;
          for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
            const [r, g, b, a] = ctx.getImageData(cx + dx, cy + dy, 1, 1).data;
            if (a > 100 && r < 140 && g < 140 && b < 140) dark += 1;
          }
          return { centre: at(0, 0), diagonals: [at(4, 4), at(-4, 4), at(4, -4), at(-4, -4)], dark };
        }, MIDDLE)) });
        const active = ({ centre: [r, g, b, a], diagonals }) => a > 200 && r > 230 && g > 230 && b > 230 && diagonals.every(([dr, , db, da]) => da > 200 && db > 200 && dr < 60);
        const wrong = [];
        const base = await middle();
        if (base.dark !== 0) wrong.push(`before the hover ${base.dark} pixel(s) within 2 px of the middle read dark, with no point there`);
        const [line, beside] = await read();
        if (spot.d > 3) wrong.push('no pixel within 3 px of the line\'s centre, square to it, was clear of the line before the hover');
        if (!orange(line, 200)) wrong.push(`before the hover the line's centre pixel read rgba(${line}), not the line`);
        const box = await page.locator(CANVAS).boundingBox();
        const [[ax, ay], [bx, by]] = TAPS;
        await page.mouse.move(box.x + box.width * (ax + (bx - ax) * ALONG), box.y + box.height * (ay + (by - ay) * ALONG), { steps: 4 });
        await now();
        const [lineOn, besideOn] = await read();
        if (!same(lineOn, line, 24) || !orange(lineOn, 200)) wrong.push(`(1) with the mouse on the line its centre pixel read rgba(${lineOn}), not the line's own rgba(${line})`);
        if (!halo(besideOn)) wrong.push(`(2) with the mouse on the line the pixel ${spot.d} px beside it read rgba(${besideOn}), not the halo`);
        // Off the preview in one move: the canvas hears pointer moves only over itself, so its pointerleave alone can
        // clear the hover (a move in steps would cross empty canvas first, and a move over nothing clears it too).
        await page.mouse.move(1, 1);
        await now();
        const [lineOff, besideOff] = await read();
        if (!same(lineOff, line, 8) || !same(besideOff, beside, 8)) wrong.push(`(3) after the mouse left the preview the two pixels read rgba(${lineOff}) and rgba(${besideOff}), not as before the hover, rgba(${line}) and rgba(${beside})`);
        const plus = { x: box.x + box.width * MIDDLE[0], y: box.y + box.height * MIDDLE[1] };
        await page.mouse.move(plus.x, plus.y, { steps: 4 });
        await now();
        const on = await middle();
        if (!active(on)) wrong.push(`(4) with the mouse on the line's middle the "+" did not read active: its centre rgba(${on.centre}), its diagonals ${on.diagonals.map((p) => `rgba(${p})`).join(', ')}`);
        await pointer.down(plus.x, plus.y);
        await now();
        const held = await middle();
        if (held.hash !== base.hash || held.dark !== 0) wrong.push(`(5) while the press on the "+" was held the canvas was ${held.hash === base.hash ? '' : 'not '}as before, and ${held.dark} pixel(s) at the middle read dark`);
        await pointer.up();
        await atEnd();
        const added = await middle();
        if (added.dark < 3 || added.hash === base.hash) wrong.push(`(6) after the up ${added.dark} pixel(s) within 2 px of the middle read dark (a bend's grey dot reads at least 3)${added.hash === base.hash ? ', and the canvas was as before' : ''}`);
        await blur();
        await page.keyboard.press(UNDO);
        await atEnd();
        const undone = await middle();
        if (undone.hash !== base.hash) wrong.push(`(7) after one Undo the canvas was not as before the insert (${undone.dark} pixel(s) at the middle read dark)`);
        await page.mouse.move(plus.x, plus.y, { steps: 4 });
        await now();
        const again = await middle();
        if (!active(again)) wrong.push(`(8) back on the line's middle after the Undo the "+" did not read active: its centre rgba(${again.centre})`);
        await pointer.down(plus.x, plus.y);
        for (let i = 1; i <= 4; i += 1) await pointer.move(plus.x + 8 * i, plus.y - 8 * i);
        await pointer.up();
        await page.mouse.move(1, 1);
        await atEnd();
        const aborted = await middle();
        if (aborted.hash !== base.hash) wrong.push(`(8) after a press on the "+" moved 45 px off it and released there the canvas was not as before (${aborted.dark} pixel(s) at the middle read dark)`);
        await blur();
        await page.keyboard.press(REDO);
        await atEnd();
        const redone = await middle();
        if (redone.dark < 3) wrong.push(`(8) after the abort one Redo did not draw the undone bend again (${redone.dark} pixel(s) at the middle read dark): the abort made a step`);
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `in pen-drawn, skipped to the end: (1) to (3), with no press, the mouse on the line three tenths along read its centre pixel in the line's own colour (rgba(${lineOn}), before rgba(${line})) and a pixel ${spot.d} px beside it in the halo (rgba(${besideOn})), both as before once the mouse left; (4) on the line's middle the "+" read active (centre rgba(${on.centre}), diagonals rgba(${on.diagonals[0]})); for 2.5.2: (5) a press on the "+", held, left the whole canvas as before the hover, nothing dark at the middle; (6) the up drew a bend's grey dot there (${added.dark} dark pixels within 2 px); (7) one Undo drew the whole canvas as before; (8) a press on the "+" moved 45 px off and released there left the canvas as before, and one Redo then drew the undone bend again (${redone.dark} dark pixels), so the abort made no step`);
      },
    },
    {
      // 4.1.3 (stage 6, the browser's decoder): the golden with one image, a real PNG the page's canvas made, opens:
      // "Project opened" said, no alert, Play offered.
      name: 'an-image-that-decodes',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const png = await canvasPng(page);
        const wrong = [];
        await choose(page, await projectFile(png));
        if (!(await saysOpened(page))) wrong.push(`the status region never said "${OPENED}"`);
        if (await alerts(page).count()) wrong.push(`an alert showed: ${JSON.stringify(await alerts(page).first().textContent({ timeout: 2000 }).catch(() => ''))}`);
        if (await page.locator(PLAY).isDisabled()) wrong.push('Play is still disabled');
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `the golden with a ${png.length}-byte PNG from the page's canvas opened: "${OPENED}" said, no alert, Play offered`);
      },
    },
    {
      // 4.1.3 (stage 6, the browser's decoder): the same project whose image is a PNG header and nothing more is refused
      // by one alert in io's own words, the status region silent, nothing opened (Play still off).
      name: 'an-image-that-does-not-decode',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const heard = await hear(page);
        const wrong = [];
        await choose(page, await projectFile(headerOnlyPng()));
        await alerts(page).first().waitFor({ timeout: 5000 }).catch(() => undefined);
        const count = await alerts(page).count();
        const words = ((await alerts(page).first().textContent({ timeout: 2000 }).catch(() => '')) ?? '').replace(/\s+/g, ' ');
        if (count !== 1) wrong.push(`${count} alert(s), not one`);
        if (!words.includes('Could not open with-image.zip') || !words.includes(NOT_SHOWN)) wrong.push(`the alert is not io's refusal of the image: ${JSON.stringify(words)}`);
        if (!(await neverSays(page, OPENED, 2500)) || (await heard()).length) wrong.push(`the status region said ${JSON.stringify(await heard())}`);
        if (!(await page.locator(PLAY).isDisabled())) wrong.push('Play is enabled: something was opened');
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `a PNG header alone, its size readable, refused by the browser's decoder: one alert, "${NOT_SHOWN}"; the status region silent; nothing opened`);
      },
    },
    {
      // 4.1.3 (stage 6): after a refusal, a second choice, the golden: the alert is gone before "Project opened" is said,
      // and stays gone.
      name: 'a-second-choice-clears-it',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        await choose(page, TEXT_FILE);
        if (!(await alerts(page).first().waitFor({ timeout: 5000 }).then(() => true, () => false))) wrong.push('the text file showed no alert');
        await page.evaluate(([s, w, a]) => {
          const r = document.querySelector(s);
          window.__alertsAtOpened = null;
          new MutationObserver(() => { if (r.textContent === w && window.__alertsAtOpened === null) window.__alertsAtOpened = document.querySelectorAll(a).length; }).observe(r, { childList: true, characterData: true, subtree: true });
        }, [STATUS, OPENED, ALERT]);
        await choose(page, await projectFile());
        if (!(await saysOpened(page))) wrong.push(`the status region never said "${OPENED}"`);
        const atOpened = await page.evaluate(() => window.__alertsAtOpened);
        if (atOpened !== 0) wrong.push(`${atOpened} alert(s) showed when "${OPENED}" was said`);
        if (await alerts(page).count()) wrong.push('an alert shows after the open');
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `after a refusal, the golden chosen: no alert when "${OPENED}" was said, nor after`);
      },
    },
    {
      // 2.5.7 and 2.5.2 (CORE-12 stage 1, Codex round 1, findings 1 and 4): the route list's drag and its single-pointer
      // way, by the pointer adapter alone. In the shell, the journeys' project with a second route opened (openTwoRoutes:
      // TWO_ROUTES, none chosen): both move buttons are off, each described by the visible line "Select a route to move
      // it."; Route 2 chosen by a press, "Move route up" is on and "Move route down" off, described by "Route 2 is drawn
      // last, so it cannot move down.". (1) The drag: Route 2's row pressed, dragged onto Route 1's and released there
      // reads MOVED_ROWS (the moved route chosen) and says MOVED_FIRST; one Undo puts TWO_ROUTES back. While it is held
      // (Codex round 4, finding 5), the dragged row's name and count are at 7:1 and its outline at 3:1 (INK); Codex round
      // 5, finding 3: so too with colours forced, in a light and a dark scheme (forcedInk), with the destination's
      // name and count; and after the Undo, Route 2's row chosen and focused and its stop's row chosen, each name and
      // the route's count at 7:1 with colours forced. (2) "Move route
      // up": a press held does nothing (order and status as before), a press moved off to the column's heading and
      // released does nothing, a whole press reads the drag's rows and says the drag's words, and focus, the button now
      // off, is on the moved route's row; one Undo puts it back. (3) A drag of Route 2 released outside the list says
      // NOT_MOVED and changes nothing. (4) Route 1 chosen, "Move route down" pressed reads MOVED_ROWS with Route 2 chosen
      // and says MOVED_LAST; one Undo puts it back. (5) Codex round 2, finding 1, as round 5's finding 5 leaves it (the
      // drag takes no Escape of its own, CORE-12.A5): with Route 1 chosen, Route 2's row pressed and dragged onto Route
      // 1's, Escape pressed (the shell's: it clears the selection) and the press released outside the list reads
      // TWO_ROUTES with none chosen and says NOT_MOVED: the release neither moves nor selects. Route 1 is chosen again
      // by a press. (6) Codex round 3,
      // finding 1, in Chromium by its own touch events (CDP), each finger its own pointerId: one finger drags Route 1's
      // row, Route 1 chosen, onto Route 2's and holds it; a second presses the dragged row, is carried onto Route 2's and
      // lifts; a third taps Route 2's row, not chosen, and a pen taps it too, as Chromium sends no click for a further
      // finger's tap (Codex round 4, finding 4: a tap on the chosen route chose nothing anew, so proved nothing); after each, TWO_ROUTES with Route 1 chosen and nothing said; then the first, carried
      // outside the list and lifted, says NOT_MOVED: the drag stayed the first finger's. (7) Codex round 5, finding 2, the
      // order the pen's tap in (6) left out: a finger presses Route 1's row and holds it still, a pen presses Route 2's
      // row, the finger lifts, and then the pen: TWO_ROUTES with Route 1 chosen; and again with the finger dragging Route
      // 1 out of the list before it lifts (NOT_MOVED said): the pen, ignored from its down, chose nothing on its release.
      // Codex round 6: (8) with a finger holding Route 1's drag, both move buttons off and described by HELD_WHY, a pen's
      // tap on "Move route down" and Alt+Down move nothing (finding 2); (9) on a fresh page, a drag held across an Open of
      // the same project, and one across an Undo, moves nothing when lifted over the list and says LIST_CHANGED (finding
      // 1), and one whose capture is lost is given up; (10) a cancelled touch owes no click, an owed click is spent on its own row alone, and a keydown forgets it:
      // rows activated with no pointer are chosen (finding 3). Codex round 7: (11) a drag held across an Undo that leaves
      // the routes' order as it was (a stop renamed just before, then undone) moves nothing when lifted over the list and
      // says LIST_CHANGED (finding 1); (12) a touch drag of Route 1 released on its own row, then Route 1's row activated
      // with no pointer at once, is chosen (finding 2). Codex round 8's finding 1, Help over a held press, is
      // route-press-under-help's.
      // Planted faults (kept outside the code) turn it red alone: "Move route up" moving nothing; the button moving on its
      // press's down; any pointer's down taking the press over; a click while a press is held choosing its route; the
      // dragged row's count at the old opacity; the selected row out of forced colours (round 5); an ignored pointer's
      // click left unswallowed (round 5); the release outside the list after the shell's Escape choosing the route; and
      // (round 6) the buttons left on while a press is held; Alt with an arrow moving while one is; a press kept across
      // an Open; a press kept across an Undo; a press kept when its capture is lost; a cancel owing a click; an owed click
      // spent on any row; a keydown not forgetting it; (round 7) a press kept across an Undo that keeps the order; a
      // click with no pointer spending a click owed on its own row.
      name: 'route-order-by-pointer',
      method: 'j-pointer',
      rows: ['2.5.2', '2.5.7'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [], cancel = [];
        const press = async (locator) => { const c = await centreOf(locator); await pointer.down(c.x, c.y); await pointer.up(); };
        const rows = page.locator(ROUTE_OPTION);
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        const chosen = (names, at) => names.map((n, i) => (i === at ? `${n} [selected]` : n));
        await open('shell');
        if (!(await openTwoRoutes(page))) {
          for (const id of ['2.5.2', '2.5.7']) record(id, false, 'the journeys\' project with a second route was not opened');
          return;
        }
        const rest = await moveButtons(page);
        if (!same(await routeRows(page), TWO_ROUTES)) wrong.push(`opened, the route list read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(TWO_ROUTES)}`);
        if (!rest.up.off || !rest.down.off || rest.up.why !== SELECT_TO_MOVE || rest.down.why !== SELECT_TO_MOVE) wrong.push(`with no route chosen the buttons read ${JSON.stringify(rest)}, not both off and described by "${SELECT_TO_MOVE}"`);
        await press(rows.nth(1));
        const last = await moveButtons(page), lastWhy = 'Route 2 is drawn last, so it cannot move down.';
        if (last.up.off || !last.down.off || last.down.why !== lastWhy) wrong.push(`with Route 2 chosen the buttons read ${JSON.stringify(last)}, not up on and down off, described by "${lastWhy}"`);
        // (1) The drag, onto Route 1's upper half. Codex round 4, finding 5 (the round-3 moment, measured here): while
        // the press is held, the dragged row's name and point count at 7:1 and its outline, what alone shows the drag,
        // at 3:1 against the row and the list behind it (INK).
        const from = await centreOf(rows.nth(1)), onto = await rows.nth(0).boundingBox();
        await dragBy(pointer, from, { x: from.x, y: onto.y + onto.height / 4 }, 6);
        const held = rows.nth(1);
        const heldInk = (await held.evaluate((e) => e.classList.contains('rp-list-row--dragged')))
          ? await inkChecks([["the dragged row's name", held.locator('.rp-list-name'), null, 7], ["the dragged row's point count", held.locator('.rp-list-count'), null, 7], ["the dragged row's outline", held, 'outline', 3]])
          : { short: ["Route 2's row, pressed and dragged, did not carry its drag state"], read: [] };
        wrong.push(...heldInk.short);
        // Codex round 5, finding 3: the same while held, and the destination's words, with colours forced.
        const heldForced = await forcedInk(page, [["the dragged, chosen row's name", held.locator('.rp-list-name'), null, 7], ["the dragged, chosen row's point count", held.locator('.rp-list-count'), null, 7], ["the dragged row's outline", held, 'outline', 3], ["the destination's name", rows.nth(0).locator('.rp-list-name'), null, 7], ["the destination's point count", rows.nth(0).locator('.rp-list-count'), null, 7]]);
        wrong.push(...heldForced.short);
        await pointer.up();
        const dragged = await routeRows(page), draggedSaid = await comesToWords(page, MOVED_FIRST);
        if (!same(dragged, chosen(MOVED_ROWS, 0)) || !draggedSaid) wrong.push(`the drag of Route 2 onto Route 1 read ${JSON.stringify(dragged)} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(MOVED_ROWS, 0))} and "${MOVED_FIRST}"`);
        if (!(await undoOnce(page)) || !same(await routeRows(page), chosen(TWO_ROUTES, 1))) wrong.push(`one Undo after the drag read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 1))}`);
        // Codex round 5, finding 3: Route 2's row chosen and focused, and its stop's row chosen, with colours forced.
        await press(page.locator(POINT_OPTION).first());
        await rows.nth(1).focus();
        const chosenForced = await forcedInk(page, [["the chosen, focused route's name", rows.nth(1).locator('.rp-list-name'), null, 7], ["the chosen, focused route's point count", rows.nth(1).locator('.rp-list-count'), null, 7], ["the chosen stop's name", page.locator(`${POINT_OPTION}[aria-selected=true] .rp-list-name`), null, 7]]);
        wrong.push(...chosenForced.short);
        if (!same(await routeRows(page), chosen(TWO_ROUTES, 1)) || !same(await pointRows(page), ['Stop 1 [selected]'])) wrong.push(`Route 2's stop chosen by a press read ${JSON.stringify(await routeRows(page))} and ${JSON.stringify(await pointRows(page))}`);
        // (2) "Move route up" by a press: nothing on the down, nothing by a press moved off, the move on the up.
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty after Undo');
        const up = page.locator(MOVE_UP), at = await centreOf(up), off = await centreOf(page.getByRole('heading', { name: 'Points', level: 2 }));
        const before = chosen(TWO_ROUTES, 1);
        await pointer.down(at.x, at.y);
        await page.waitForTimeout(250);
        if (!same(await routeRows(page), before) || (await said(page)) !== '') cancel.push(`"Move route up" acted on the down-event: ${JSON.stringify(await routeRows(page))}, said ${JSON.stringify(await said(page))}`);
        await pointer.move(off.x, off.y);
        await pointer.up();
        await page.waitForTimeout(400);
        if (!same(await routeRows(page), before) || (await said(page)) !== '') cancel.push(`"Move route up": a press moved off it and released still acted: ${JSON.stringify(await routeRows(page))}, said ${JSON.stringify(await said(page))}`);
        await pointer.down(at.x, at.y);
        await pointer.up();
        const pressed = await routeRows(page), pressedSaid = await comesToWords(page, MOVED_FIRST);
        if (!same(pressed, dragged) || !pressedSaid) wrong.push(`a whole press on "Move route up" read ${JSON.stringify(pressed)} and said ${JSON.stringify(await said(page))}, the drag ${JSON.stringify(dragged)} and "${MOVED_FIRST}"`);
        await page.waitForTimeout(100);
        if (!(await focusOn(page, `${ROUTE_OPTION}[aria-selected=true]`)) || !(await rows.nth(0).evaluate((e) => e === document.activeElement))) wrong.push('after "Move route up" turned itself off, focus was not on the moved route\'s row');
        if (!(await undoOnce(page)) || !same(await routeRows(page), before)) wrong.push(`one Undo after "Move route up" read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(before)}`);
        // (3) A drag released outside the list changes nothing.
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty after Undo');
        await dragBy(pointer, await centreOf(rows.nth(1)), off, 6);
        await pointer.up();
        if (!(await comesToWords(page, NOT_MOVED)) || !same(await routeRows(page), before)) cancel.push(`a drag released outside the list read ${JSON.stringify(await routeRows(page))} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(before)} and "${NOT_MOVED}"`);
        // (4) "Move route down", with Route 1 chosen.
        await press(rows.nth(0));
        await press(page.locator(MOVE_DOWN));
        if (!(await comesToWords(page, MOVED_LAST)) || !same(await routeRows(page), chosen(MOVED_ROWS, 1))) wrong.push(`with Route 1 chosen, "Move route down" read ${JSON.stringify(await routeRows(page))} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(MOVED_ROWS, 1))} and "${MOVED_LAST}"`);
        if (!(await undoOnce(page)) || !same(await routeRows(page), chosen(TWO_ROUTES, 0))) wrong.push(`one Undo after "Move route down" read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}`);
        // (5) Escape during a drag of Route 2, not chosen, then a release outside the list: no move and no selection. The
        // drag takes no Escape of its own (round 5, finding 5): the shell's clears the selection, and the drag stays
        // held until the release outside the list abandons it.
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty after Undo');
        const route1 = await rows.nth(0).boundingBox();
        await dragBy(pointer, await centreOf(rows.nth(1)), { x: from.x, y: route1.y + route1.height / 4 }, 6);
        await page.keyboard.press('Escape');
        await pointer.move(off.x, off.y);
        await pointer.up();
        const escapedSaid = await comesToWords(page, NOT_MOVED);
        await page.waitForTimeout(400);
        const escaped = await routeRows(page);
        if (!same(escaped, TWO_ROUTES) || !escapedSaid) cancel.push(`Escape during a drag of Route 2, released outside the list, read ${JSON.stringify(escaped)} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(TWO_ROUTES)} and "${NOT_MOVED}"`);
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the abandoned drag');
        await press(rows.nth(0));
        if (!same(await routeRows(page), chosen(TWO_ROUTES, 0))) wrong.push(`a press on Route 1's row read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}`);
        // (6) Codex round 3, finding 1: a second finger while the first holds a drag, by Chromium's own touch events.
        let fingers = 'not run: this engine has no synthesised touch here';
        if (page.context().browser()?.browserType().name() === 'chromium') {
          if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the cancelled drag');
          const cdp = await page.context().newCDPSession(page);
          const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
          // Codex round 4, finding 4: the first finger drags Route 1, the chosen route, onto Route 2's lower half, so
          // the third finger's tap falls on Route 2, a route not chosen and not dragged, which a tap would choose.
          const r1 = await centreOf(rows.nth(0)), r2 = await centreOf(rows.nth(1)), box2 = await rows.nth(1).boundingBox();
          const onto = { x: r1.x, y: box2.y + (box2.height * 3) / 4 }, along = (i) => ({ x: r1.x, y: r1.y + ((onto.y - r1.y) * i) / 6 });
          const first = (p) => ({ ...p, id: 0 });
          const unchanged = async (what) => {
            await page.waitForTimeout(300);
            const now = await routeRows(page), words = await said(page);
            if (!same(now, chosen(TWO_ROUTES, 0)) || words !== '') cancel.push(`${what} read ${JSON.stringify(now)} and said ${JSON.stringify(words)}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))} and nothing: a second finger acted on the first's drag`);
          };
          // The first finger presses Route 1's row and drags it onto Route 2's lower half, and holds it there.
          await touch('touchStart', [first(r1)]);
          for (let i = 1; i <= 6; i += 1) await touch('touchMove', [first(along(i))]);
          if (!(await rows.nth(0).evaluate((e) => e.classList.contains('rp-list-row--dragged')))) cancel.push("the first finger's press on Route 1's row did not drag it");
          // A second finger presses the dragged row too, is carried onto Route 2's and lifts there: no move.
          await touch('touchStart', [first(onto), { ...r1, id: 1 }]);
          for (let i = 1; i <= 6; i += 1) await touch('touchMove', [first(onto), { ...along(i), id: 1 }]);
          await touch('touchEnd', [{ ...onto, id: 1 }]);
          await unchanged('a second finger on the dragged row, carried onto Route 2 and lifted');
          // A third taps Route 2's row, not chosen: it neither takes the drag over nor chooses Route 2.
          await touch('touchStart', [first(onto), { ...r2, id: 2 }]);
          await touch('touchEnd', [{ ...r2, id: 2 }]);
          await unchanged("a third finger's tap on Route 2's row, not chosen");
          // Chromium sends no click for a tap by a further finger while one is down, so a pen, a pointer of another
          // kind that does get its click, taps Route 2's row too: the click must choose nothing while the drag is held.
          for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', { type, x: r2.x, y: r2.y, button: 'left', clickCount: 1, pointerType: 'pen' });
          await unchanged("a pen's tap on Route 2's row, not chosen");
          // The first, still holding the drag, carried outside the list and lifted: its drop, refused there.
          await touch('touchMove', [first(off)]);
          await touch('touchEnd', []);
          const keptSaid = await comesToWords(page, NOT_MOVED);
          const kept = await routeRows(page);
          if (!same(kept, chosen(TWO_ROUTES, 0)) || !keptSaid) cancel.push(`the first finger, lifted outside the list after the others, read ${JSON.stringify(kept)} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))} and "${NOT_MOVED}": the drag was not still the first finger's`);
          // (7) Codex round 5, finding 2: a pen pressed on Route 2's row while a finger holds Route 1's press, the finger
          // lifted first and the pen after: the pen's down was ignored, so its click chooses nothing. Once with the
          // finger held still on Route 1's row, once with it dragged out of the list.
          const pen = (type) => cdp.send('Input.dispatchMouseEvent', { type, x: r2.x, y: r2.y, button: 'left', clickCount: 1, pointerType: 'pen' });
          for (const dragged of [false, true]) {
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty before the pen');
            await touch('touchStart', [first(r1)]);
            await pen('mousePressed');
            if (dragged) {
              for (let i = 1; i <= 6; i += 1) await touch('touchMove', [first({ x: r1.x, y: r1.y + ((off.y - r1.y) * i) / 6 })]);
              await touch('touchMove', [first(off)]);
            }
            await touch('touchEnd', []);
            if (dragged && !(await comesToWords(page, NOT_MOVED))) cancel.push(`the finger dragged out of the list and lifted, a pen down on Route 2, said ${JSON.stringify(await said(page))}, not "${NOT_MOVED}"`);
            await page.waitForTimeout(150);
            await pen('mouseReleased');
            await page.waitForTimeout(300);
            const after = await routeRows(page);
            if (!same(after, chosen(TWO_ROUTES, 0))) cancel.push(`a pen pressed on Route 2's row while a finger held Route 1's ${dragged ? 'drag' : 'press'}, and released after the finger lifted, read ${JSON.stringify(after)}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}: the ignored pen chose`);
          }
          // (8) Codex round 6, finding 2: Route 1 chosen and its row focused, a finger drags it onto Route 2's lower half
          // and holds it: both move buttons are off, described by HELD_WHY; a pen's tap on "Move route down" and Alt with
          // ArrowDown on the focused row move nothing (the key says HELD_SAID); the finger, carried outside the list and
          // lifted, says NOT_MOVED and moves nothing; then "Move route down" is on again.
          if (!(await quiet(page))) wrong.push('the status region did not come back to empty before the held drag');
          await rows.nth(0).focus();
          const downAt = await centreOf(page.locator(MOVE_DOWN));
          await touch('touchStart', [first(r1)]);
          for (let i = 1; i <= 6; i += 1) await touch('touchMove', [first(along(i))]);
          const whileHeld = await moveButtons(page);
          if (!whileHeld.up.off || !whileHeld.down.off || whileHeld.up.why !== HELD_WHY || whileHeld.down.why !== HELD_WHY) cancel.push(`while a finger held Route 1's drag the move buttons read ${JSON.stringify(whileHeld)}, not both off and described by "${HELD_WHY}"`);
          for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', { type, x: downAt.x, y: downAt.y, button: 'left', clickCount: 1, pointerType: 'pen' });
          await page.waitForTimeout(300);
          if (!same(await routeRows(page), chosen(TWO_ROUTES, 0))) cancel.push(`a pen's tap on "Move route down" while a finger held Route 1's drag read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}`);
          // The pen's press on the button, off, took focus from the row, so it is given back before the key.
          await rows.nth(0).focus();
          await page.keyboard.press('Alt+ArrowDown');
          const keySaid = await comesToWords(page, HELD_SAID);
          if (!same(await routeRows(page), chosen(TWO_ROUTES, 0)) || !keySaid) cancel.push(`Alt+Down on Route 1's row while a finger held its drag read ${JSON.stringify(await routeRows(page))} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))} and "${HELD_SAID}"`);
          await touch('touchMove', [first(off)]);
          await touch('touchEnd', []);
          const heldOut = await comesToWords(page, NOT_MOVED);
          await page.waitForTimeout(300);
          const afterHeld = await moveButtons(page);
          if (!same(await routeRows(page), chosen(TWO_ROUTES, 0)) || !heldOut || afterHeld.down.off) cancel.push(`the finger that held Route 1's drag, lifted outside the list, read ${JSON.stringify(await routeRows(page))}, said ${JSON.stringify(await said(page))} and left "Move route down" ${afterHeld.down.off ? 'off' : 'on'}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}, "${NOT_MOVED}" and on`);
          await cdp.detach();
          // (9) Codex round 6, finding 1, on a fresh page: a finger drags Route 1 onto Route 2's lower half and holds it;
          // the same project is opened again (a copy: every id the same); the finger, lifted there over the list, moves
          // nothing and says LIST_CHANGED. Then Route 1 chosen and moved down by its button (MOVED_ROWS), a finger drags
          // the first row onto the second and holds it, one Undo puts TWO_ROUTES back, and the finger lifted over the list
          // moves nothing and says LIST_CHANGED.
          // CORE-09 stage 3 (sub-chat 275, group 5): the moves above were steps, so autosave kept this load's session;
          // offered on the next load, it moved the lists 192 px down, and (11)'s rename then scrolled Route 1's row out
          // of the window above, so the finger pressed nothing. The fresh page here has no saved session (noSavedSessions).
          await open('shell');
          await noSavedSessions(page);
          await open('shell');
          let changed = 'not reached';
          if (!(await openTwoRoutes(page))) cancel.push('the journeys\' project was not opened for the held drag across an Open');
          else {
            const cdp2 = await page.context().newCDPSession(page);
            const off2 = await centreOf(page.getByRole('heading', { name: 'Points', level: 2 }));
            const touch2 = (type, points) => cdp2.send('Input.dispatchTouchEvent', { type, touchPoints: points });
            const holdOnto = async () => {
              const a = await centreOf(rows.nth(0)), b = await rows.nth(1).boundingBox();
              const to = { x: a.x, y: b.y + (b.height * 3) / 4 };
              await touch2('touchStart', [{ ...a, id: 0 }]);
              for (let i = 1; i <= 6; i += 1) await touch2('touchMove', [{ x: a.x, y: a.y + ((to.y - a.y) * i) / 6, id: 0 }]);
              return to;
            };
            const lift = async (to, what, rowsNow) => {
              await touch2('touchMove', [{ x: to.x, y: to.y - 2, id: 0 }]);
              await touch2('touchEnd', []);
              const words = await comesToWords(page, LIST_CHANGED);
              await page.waitForTimeout(300);
              const now = await routeRows(page);
              if (!same(now, rowsNow) || !words) cancel.push(`${what}, the finger lifted over the list read ${JSON.stringify(now)} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(rowsNow)} and "${LIST_CHANGED}": the drag outlived the list it began in`);
            };
            const to = await holdOnto();
            if (!(await rows.nth(0).evaluate((e) => e.classList.contains('rp-list-row--dragged')))) cancel.push("the finger's press on Route 1's row did not drag it before the Open");
            if (!(await openTwoRoutes(page))) cancel.push('the same project, opened again with a drag held, did not open');
            else {
              if (await page.locator('.rp-list-row--dragged').count()) cancel.push('a route\'s row still showed as dragged after another project opened');
              await lift(to, 'with a drag held across an Open of the same project', TWO_ROUTES);
            }
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the drag across an Open');
            await press(rows.nth(0));
            await press(page.locator(MOVE_DOWN));
            if (!(await comesToWords(page, MOVED_LAST))) cancel.push(`"Move route down" before the drag held across an Undo said ${JSON.stringify(await said(page))}`);
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty before the drag held across an Undo');
            const to2 = await holdOnto();
            if (!(await undoOnce(page)) || !same(await routeRows(page), chosen(TWO_ROUTES, 0))) cancel.push(`one Undo with a drag held read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}`);
            else await lift(to2, 'with a drag held across an Undo', chosen(TWO_ROUTES, 0));
            // Codex round 6, the drag's own review: a capture lost with no release heard gives the drag up. A finger
            // holds Route 1's drag over Route 2 and the row's capture is let go from the page: the row no longer shows as
            // dragged, "Move route down" is on again, and the finger, lifted over the list, moves nothing.
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the drag across an Undo');
            // The browser lets go of a capture at the pointer's next event, so the finger moves once before the read.
            await page.evaluate(() => document.addEventListener('pointerdown', (e) => { window.__pressed = e.pointerId; }, { capture: true, once: true }));
            const to3 = await holdOnto();
            await page.evaluate(() => { const e = document.querySelector('.rp-list-row--dragged'); if (e?.hasPointerCapture(window.__pressed)) e.releasePointerCapture(window.__pressed); });
            await touch2('touchMove', [{ x: to3.x, y: to3.y - 2, id: 0 }]);
            await page.waitForTimeout(200);
            const lostDragged = await page.locator('.rp-list-row--dragged').count(), lostButtons = await moveButtons(page);
            await touch2('touchEnd', []);
            await page.waitForTimeout(300);
            if (lostDragged || lostButtons.down.off || !same(await routeRows(page), chosen(TWO_ROUTES, 0))) cancel.push(`with Route 1's drag held and its capture lost, a row ${lostDragged ? 'still showed' : 'no longer showed'} as dragged, "Move route down" was ${lostButtons.down.off ? 'off' : 'on'}, and the finger lifted over the list read ${JSON.stringify(await routeRows(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))}`);
            // (10) Codex round 6, finding 3: a press cancelled owes no click. Route 2 chosen; a finger presses Route 1's
            // row and the touch is cancelled; Route 1's row activated as an assistive technology does (element.click(),
            // no pointerId) is chosen; then the same on Route 1 again, and Route 2's row so activated is chosen. A finger
            // drags Route 2 out of the list (NOT_MOVED; its click owed on Route 2's row alone) and at once Route 1's row
            // so activated is chosen; a finger drags Route 2 out again, a key is pressed (Shift), and Route 2's row so
            // activated is chosen: a keydown forgets what was owed.
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the drag across an Undo');
            await press(rows.nth(1));
            const activate = async (i, after, what) => {
              await rows.nth(i).evaluate((e) => e.click());
              await page.waitForTimeout(150);
              const now = await routeRows(page);
              if (!same(now, chosen(TWO_ROUTES, i))) cancel.push(`${what}, Route ${i + 1}'s row activated with no pointer (element.click()) read ${JSON.stringify(now)}, not ${JSON.stringify(chosen(TWO_ROUTES, i))}: ${after}`);
            };
            for (const i of [0, 1]) {
              const c = await centreOf(rows.nth(0));
              await touch2('touchStart', [{ ...c, id: 0 }]);
              await touch2('touchCancel', []);
              await activate(i, 'a cancelled press swallowed it', `after a touch on Route 1's row was cancelled (Route ${2 - i} chosen)`);
            }
            const outOf = async (i) => {
              const c = await centreOf(rows.nth(i));
              await touch2('touchStart', [{ ...c, id: 0 }]);
              for (let k = 1; k <= 6; k += 1) await touch2('touchMove', [{ x: c.x, y: c.y + ((off2.y - c.y) * k) / 6, id: 0 }]);
              await touch2('touchMove', [{ ...off2, id: 0 }]);
              await touch2('touchEnd', []);
            };
            await outOf(1);
            await activate(0, "the drag's owed click was spent on another row", 'just after a touch drag of Route 2 out of the list');
            if (!(await comesToWords(page, NOT_MOVED))) cancel.push(`a touch drag of Route 2 out of the list said ${JSON.stringify(await said(page))}, not "${NOT_MOVED}"`);
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the drag out of the list');
            await outOf(1);
            await page.keyboard.press('Shift');
            await activate(1, 'a keydown did not forget the click owed', 'after a touch drag of Route 2 out of the list and a press of Shift');
            // (11) Codex round 7, finding 1: Route 1 chosen, its first stop renamed (F2, "Gate", Enter: one step); a finger
            // drags Route 1 onto Route 2's lower half and holds it; one Undo takes the label back, the routes' order as it
            // was; the finger, lifted there over the list, moves nothing and says LIST_CHANGED.
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty before the drag held across an Undo of a rename');
            await press(rows.nth(0));
            const stop1 = page.locator(POINT_OPTION).first();
            await stop1.focus();
            await page.keyboard.press('F2');
            await page.locator(RENAME).fill('Gate');
            await page.keyboard.press('Enter');
            if (!(await comesToWords(page, RENAMED)) || !(await stop1.textContent())?.includes('Gate')) cancel.push(`Stop 1 of Route 1, renamed "Gate" before the drag held across an Undo, read ${JSON.stringify(await stop1.textContent())} and said ${JSON.stringify(await said(page))}`);
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the rename before the drag held across its Undo');
            const to4 = await holdOnto();
            if (!(await undoOnce(page)) || !same(await routeRows(page), chosen(TWO_ROUTES, 0)) || (await stop1.textContent())?.includes('Gate')) cancel.push(`one Undo of the rename with a drag held read ${JSON.stringify(await routeRows(page))} and Stop 1 ${JSON.stringify(await stop1.textContent())}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))} and the label gone`);
            else await lift(to4, 'with a drag held across an Undo that kept the routes\' order', chosen(TWO_ROUTES, 0));
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the drag across an Undo of a rename');
            await activate(1, 'a click with no pointer was swallowed on another row', 'after the drag across an Undo of a rename');
            // (12) Codex round 7, finding 2: Route 2 chosen; a finger drags Route 1's row down within it and lifts there
            // (Chromium sends a moved touch no click, so the click it owes stays owed); at once Route 1's row activated
            // as an assistive technology does (element.click(), no pointer) is chosen.
            {
              const r = await rows.nth(0).boundingBox();
              const c = { x: r.x + r.width / 2, y: r.y + 4 };
              await touch2('touchStart', [{ ...c, id: 0 }]);
              for (let k = 1; k <= 4; k += 1) await touch2('touchMove', [{ x: c.x, y: c.y + ((r.height - 10) * k) / 4, id: 0 }]);
              await touch2('touchEnd', []);
              await activate(0, 'its click was swallowed as the one the drag owed', "just after a touch drag of Route 1 lifted on its own row (Route 2 chosen)");
            }
            await cdp2.detach();
            changed = `on a fresh page, a finger's drag of Route 1 held over Route 2 while the same project was opened again, and one held while an Undo put the order back, each lifted over the list, moved nothing and said "${LIST_CHANGED}"; a drag whose capture was lost no longer showed, turned the buttons back on and moved nothing when lifted; a touch on Route 1's row cancelled, then Route 1's and Route 2's rows activated with no pointer, each was chosen; just after a touch drag of Route 2 out of the list, Route 1's row so activated was chosen, and after another and a press of Shift, Route 2's; a drag held across an Undo of a stop's rename, the routes' order kept, lifted over the list moved nothing and said "${LIST_CHANGED}"; just after a touch drag of Route 1 lifted on its own row, Route 1's row activated with no pointer was chosen`;
          }
          fingers = `with one finger holding Route 1's drag (Route 1 chosen) over Route 2, a second finger pressing the dragged row and lifting over Route 2, and a third and then a pen tapping Route 2's row, not chosen, each moved, chose and said nothing; the first, lifted outside the list, said "${NOT_MOVED}"; a pen pressed on Route 2's row while a finger held Route 1's press, still or dragged out of the list, and released after the finger lifted, chose nothing; while a finger held Route 1's drag both move buttons were off, described by "${HELD_WHY}", and a pen's tap on "Move route down" and Alt+Down moved nothing ("${HELD_SAID}" said), the finger lifted outside saying "${NOT_MOVED}"; ${changed}`;
        }
        record('2.5.7', !wrong.length, wrong.length ? wrong.join('; ') : `the route list's drag has a single-pointer way with the same result: with Route 2 chosen of ${JSON.stringify(TWO_ROUTES)}, its row dragged onto Route 1's read ${JSON.stringify(dragged)} and said "${MOVED_FIRST}" (while held, ${heldInk.read.join(', ')}; ${heldForced.read.join('; ')}; chosen and focused, ${chosenForced.read.join('; ')}); one press on "Move route up" read the same and said the same, then focus was on the moved row; "Move route down" with Route 1 chosen read ${JSON.stringify(chosen(MOVED_ROWS, 1))}, saying "${MOVED_LAST}"; each one undo step; a button that is off is described by the visible reason ("${SELECT_TO_MOVE}", "${lastWhy}")`);
        record('2.5.2', !cancel.length && !wrong.length, cancel.length ? cancel.join('; ') : wrong.length ? `not reached cleanly: ${wrong[0]}` : `"Move route up" does nothing on the down-event or on a press moved off before release, and moves the route on the up-event; a route's drag released outside the list says "${NOT_MOVED}" and changes nothing; a drag of Route 2, not chosen, held through the shell's Escape (which cleared the selection) and released outside the list says "${NOT_MOVED}", moves nothing and chooses nothing; ${fingers}`);
      },
    },
    {
      // 2.5.2 (CORE-12 stage 1, Codex round 8, finding 1, and the extra check after it, finding 1): Help opened over a
      // held route press takes its release. In the shell, the journeys' project with a second route opened (TWO_ROUTES),
      // none chosen: (1) Route 2's row pressed and held still, Help opened by its key, and the press released where Help
      // covers that row: nothing is chosen. (2) Route 1 chosen by a press; its row dragged onto Route 2's and held, Help
      // opened by its key, and the press released where Help covers Route 2's row: nothing moves, Route 1 stays chosen,
      // and NOT_MOVED is said. Help is closed by Escape after each. Planted faults (kept outside the code) turn it red
      // alone: a still press's release read by the row's box alone; a drop read by the list's box alone.
      name: 'route-press-under-help',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [];
        const rows = page.locator(ROUTE_OPTION);
        const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
        const chosen = (names, at) => names.map((n, i) => (i === at ? `${n} [selected]` : n));
        await open('shell');
        if (!(await openTwoRoutes(page))) {
          record('2.5.2', false, 'the journeys\' project with a second route was not opened');
          return;
        }
        const helpOver = async () => {
          await page.keyboard.press('?');
          return helpDialog(page).waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false);
        };
        const closeHelp = async () => {
          await page.keyboard.press('Escape');
          await helpDialog(page).waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
        };
        // (1) A still press.
        const two = await centreOf(rows.nth(1));
        await pointer.down(two.x, two.y);
        const open1 = await helpOver();
        await pointer.up();
        await page.waitForTimeout(300);
        const still = await routeRows(page);
        if (!open1 || !same(still, TWO_ROUTES)) wrong.push(`Route 2's row pressed and held still, Help ${open1 ? 'opened' : 'not opened'} by its key, and the press released under the dialog read ${JSON.stringify(still)}, not ${JSON.stringify(TWO_ROUTES)}: a route was chosen behind the dialog`);
        await closeHelp();
        // (2) A drag.
        const one = await centreOf(rows.nth(0));
        await pointer.down(one.x, one.y);
        await pointer.up();
        await page.waitForTimeout(150);
        const box = await rows.nth(1).boundingBox();
        const to = { x: one.x, y: box.y + (box.height * 3) / 4 };
        await pointer.down(one.x, one.y);
        for (let i = 1; i <= 6; i += 1) await pointer.move(one.x, one.y + ((to.y - one.y) * i) / 6);
        const open2 = await helpOver();
        await pointer.move(to.x, to.y - 2);
        await pointer.up();
        const words = await comesToWords(page, NOT_MOVED);
        await page.waitForTimeout(300);
        const now = await routeRows(page);
        if (!open2 || !same(now, chosen(TWO_ROUTES, 0)) || !words) wrong.push(`Route 1's drag held over Route 2, Help ${open2 ? 'opened' : 'not opened'} by its key, and the press released where the dialog covers Route 2's row read ${JSON.stringify(now)} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(TWO_ROUTES, 0))} and "${NOT_MOVED}": a route moved behind the dialog`);
        await closeHelp();
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `Help opened by its key over a held route press takes its release: a still press on Route 2 released under the dialog chose nothing, and Route 1's drag released where the dialog covers Route 2's row moved nothing and said "${NOT_MOVED}"`);
      },
    },
    {
      // 2.1.1 (CORE-12 stage 1, Codex round 1, finding 4): the route list reordered by keys alone. In the shell, the
      // journeys' project with a second route opened (TWO_ROUTES); Route 2's row focused and chosen by Space. Alt+Up
      // reads MOVED_ROWS, the moved route chosen and its row focused, and says MOVED_FIRST; Alt+Up again, at the top,
      // changes and says nothing; one Undo puts TWO_ROUTES back. Then Tab from Route 2's row meets "Move route up" (on)
      // before anything else; Enter on it reads the same rows and words and, the button now off, focus is on the moved
      // row; one Undo; Tab to it again, Space reads the same. Last, Alt+Down on Route 1's row, chosen by Home, reads
      // MOVED_ROWS with Route 2 chosen and says MOVED_LAST. A planted fault (kept outside the code) turns it red alone:
      // Alt with an arrow moving nothing.
      name: 'route-order-by-keys',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const rows = page.locator(ROUTE_OPTION);
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        const chosen = (names, at) => names.map((n, i) => (i === at ? `${n} [selected]` : n));
        const onRow = (i) => rows.nth(i).evaluate((e) => e === document.activeElement);
        await open('shell');
        if (!(await openTwoRoutes(page))) { record('2.1.1', false, 'the journeys\' project with a second route was not opened'); return; }
        await rows.nth(1).focus();
        await page.keyboard.press('Space');
        if (!same(await routeRows(page), chosen(TWO_ROUTES, 1))) wrong.push(`Space on Route 2 read ${JSON.stringify(await routeRows(page))}`);
        await page.keyboard.press('Alt+ArrowUp');
        const moved = await routeRows(page);
        if (!same(moved, chosen(MOVED_ROWS, 0)) || !(await comesToWords(page, MOVED_FIRST))) wrong.push(`Alt+Up on Route 2 read ${JSON.stringify(moved)} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(MOVED_ROWS, 0))} and "${MOVED_FIRST}"`);
        await page.waitForTimeout(100);
        if (!(await onRow(0))) wrong.push('after Alt+Up focus was not on the moved route\'s row');
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty');
        await page.keyboard.press('Alt+ArrowUp');
        await page.waitForTimeout(300);
        if (!same(await routeRows(page), moved) || (await said(page)) !== '') wrong.push(`Alt+Up at the top read ${JSON.stringify(await routeRows(page))} and said ${JSON.stringify(await said(page))}: it should change and say nothing`);
        if (!(await undoOnce(page)) || !same(await routeRows(page), chosen(TWO_ROUTES, 1))) wrong.push(`one Undo after Alt+Up read ${JSON.stringify(await routeRows(page))}`);
        for (const key of ['Enter', 'Space']) {
          await rows.nth(1).focus();
          await page.keyboard.press('Tab');
          if (!(await focusOn(page, MOVE_UP))) { wrong.push(`Tab from Route 2's row did not meet "Move route up" (before ${key})`); break; }
          await page.keyboard.press(key);
          if (!same(await routeRows(page), moved) || !(await comesToWords(page, MOVED_FIRST))) wrong.push(`${key} on "Move route up" read ${JSON.stringify(await routeRows(page))} and said ${JSON.stringify(await said(page))}, not as Alt+Up`);
          await page.waitForTimeout(100);
          if (!(await onRow(0))) wrong.push(`after ${key} on "Move route up" turned it off, focus was not on the moved route's row`);
          if (!(await undoOnce(page)) || !same(await routeRows(page), chosen(TWO_ROUTES, 1))) wrong.push(`one Undo after ${key} on "Move route up" read ${JSON.stringify(await routeRows(page))}`);
        }
        await rows.nth(1).focus();
        await page.keyboard.press('Home');
        await page.keyboard.press('Alt+ArrowDown');
        if (!same(await routeRows(page), chosen(MOVED_ROWS, 1)) || !(await comesToWords(page, MOVED_LAST))) wrong.push(`Alt+Down on Route 1 read ${JSON.stringify(await routeRows(page))} and said ${JSON.stringify(await said(page))}, not ${JSON.stringify(chosen(MOVED_ROWS, 1))} and "${MOVED_LAST}"`);
        await page.waitForTimeout(100);
        if (!(await onRow(1))) wrong.push('after Alt+Down focus was not on the moved route\'s row');
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `the route list is reordered by keys alone: Alt+Up on Route 2 of ${JSON.stringify(TWO_ROUTES)} reads ${JSON.stringify(moved)}, says "${MOVED_FIRST}" and keeps focus on the moved row, and at the top does nothing; Enter and Space on "Move route up", met by Tab from the row, do the same and give focus back to the moved row as the button turns off; Alt+Down on Route 1 says "${MOVED_LAST}"; each one undo step`);
      },
    },
    {
      // 2.4.3 (CORE-12 stage 1, round 9, finding 1): a Move button turned off under focus. In the shell, the journeys'
      // project with a second route opened (TWO_ROUTES); Route 2 chosen by Space on its row; Tab meets "Move route up";
      // Escape there clears the selection (the shell's), which turns the button off. Focus goes to a route's row within
      // two seconds, never to the page. A planted fault (the lists' keeper blind to a button turned off) turns it red.
      name: 'move-button-escape-focus',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const rows = page.locator(ROUTE_OPTION);
        await open('shell');
        if (!(await openTwoRoutes(page))) { record('2.4.3', false, 'the journeys\' project with a second route was not opened'); return; }
        await rows.nth(1).focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Tab');
        if (!(await focusOn(page, MOVE_UP))) wrong.push('Tab from Route 2\'s row, chosen, did not meet "Move route up"');
        else {
          await page.keyboard.press('Escape');
          const off = await page.locator(MOVE_UP).isDisabled();
          const back = await page.waitForFunction((r) => !!document.activeElement?.matches(r), ROUTE_OPTION, { timeout: 2000 }).then(() => true, () => false);
          const at = await page.evaluate(() => (document.activeElement === document.body ? 'the page' : document.activeElement?.textContent ?? 'nothing'));
          if (!off) wrong.push('Escape on "Move route up", Route 2 chosen, did not turn the button off');
          if (!back) wrong.push(`Escape on "Move route up" turned it off and left focus on ${JSON.stringify(at)}, not a route's row`);
        }
        record('2.4.3', !wrong.length, wrong.length ? wrong.join('; ') : 'Escape on "Move route up", Route 2 chosen, clears the selection and turns the button off; focus goes to a route\'s row, never the page');
      },
    },
    {
      // 2.1.1 (CORE-12 stage 1, round 9, finding 3): the lists' keys stand down while an input method composes, as the
      // shell's dispatcher does (STACK-06). On a focused row, Route 1's in the shell and Stop 1's in pen-drawn (Stop 2
      // chosen), a keydown of Enter, Space or ArrowDown carrying isComposing, and one of Enter with key code 229, each
      // dispatched on the row as Playwright has no input method, changes no selection or focus and is not prevented.
      // A planted fault (a row's handler without the guard) turns it red.
      name: 'list-keys-compose',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const keys = [['Enter carrying isComposing', { key: 'Enter', isComposing: true }], ['Space carrying isComposing', { key: ' ', isComposing: true }], ['ArrowDown carrying isComposing', { key: 'ArrowDown', isComposing: true }], ['Enter with key code 229', { key: 'Enter', keyCode: 229 }]];
        const press = (row, init) => row.evaluate((e, i) => !e.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...i })), init);
        const lists = [['shell', ROUTE_OPTION, routeRows], ['pen-drawn', POINT_OPTION, pointRows]];
        for (const [state, option, read] of lists) {
          await open(state);
          if (state === 'shell' && !(await openTwoRoutes(page))) { wrong.push('the journeys\' project with a second route was not opened'); continue; }
          const row = page.locator(option).first();
          await row.focus();
          const before = await read(page);
          for (const [what, init] of keys) {
            const prevented = await press(row, init);
            await page.waitForTimeout(150);
            const after = await read(page);
            const still = await row.evaluate((e) => e === document.activeElement);
            if (prevented || JSON.stringify(after) !== JSON.stringify(before) || !still) wrong.push(`${what} on ${state === 'shell' ? 'Route 1' : 'Stop 1'}'s row acted while composing: ${prevented ? 'prevented, ' : ''}the list read ${JSON.stringify(after)}, not ${JSON.stringify(before)}${still ? '' : ', focus moved'}`);
          }
        }
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : 'on a route\'s row and a stop\'s, Enter, Space and ArrowDown carrying isComposing, and Enter with key code 229, are the input method\'s: no selection or focus changes and none is prevented');
      },
    },
    {
      // 2.4.3 (CORE-12 stage 1, round 2 of the count begun again, finding 3): Tab after a drag of a route not chosen.
      // In the shell, the journeys' project with a second route opened (TWO_ROUTES): Route 1 chosen by a press; Route
      // 2's row dragged above it. Focus is on the moved row, not chosen, and Tab from it leaves the list rather than
      // stopping on the chosen row. A planted fault (the tab stop on the chosen row alone) turns it red.
      name: 'route-tab-after-drag',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [];
        const rows = page.locator(ROUTE_OPTION);
        await open('shell');
        if (!(await openTwoRoutes(page))) { record('2.4.3', false, 'the journeys\' project with a second route was not opened'); return; }
        const one = await centreOf(rows.nth(0));
        await pointer.down(one.x, one.y);
        await pointer.up();
        await page.waitForTimeout(150);
        const two = await centreOf(rows.nth(1));
        const top = await rows.nth(0).boundingBox();
        const to = { x: two.x, y: top.y + top.height / 4 };
        await pointer.down(two.x, two.y);
        for (let i = 1; i <= 6; i += 1) await pointer.move(two.x, two.y + ((to.y - two.y) * i) / 6);
        await pointer.up();
        await page.waitForTimeout(300);
        const order = await routeRows(page);
        // Routes are named by place: the moved route, of one point, is now Route 1, and the chosen one Route 2.
        if (JSON.stringify(order) !== JSON.stringify(['Route 1 (1 point)', 'Route 2 (2 points) [selected]'])) wrong.push(`Route 2 dragged above Route 1, chosen, read ${JSON.stringify(order)}`);
        else {
          const onMoved = await rows.nth(0).evaluate((e) => e === document.activeElement);
          if (!onMoved) wrong.push('after the drag focus was not on the moved row, now Route 1');
          await page.keyboard.press('Tab');
          const at = await page.evaluate((r) => (document.activeElement?.matches(r) ? document.activeElement.textContent : null), ROUTE_OPTION);
          if (at !== null) wrong.push(`Tab from the moved row stopped on ${JSON.stringify(at)}, a row of the route list, not past it`);
        }
        record('2.4.3', !wrong.length, wrong.length ? wrong.join('; ') : 'Route 2, not chosen, dragged above Route 1, chosen: focus is on the moved row, and Tab from it leaves the route list');
      },
    },
    {
      // 2.5.7 (CORE-12 stage 1, round 2 of the count begun again, finding 4): a row dragged while its focus ring shows.
      // In the shell, the journeys' project with a second route opened: Route 1's row focused by ArrowUp from Route 2's
      // (its ring shown, :focus-visible), then pressed and moved down within itself. Its outline turns double (6 px,
      // two lines), in normal colours and forced, so the drag shows; the press then leaves the list and is let go, which
      // moves nothing. A planted fault (the focus ring alone) turns it red.
      name: 'route-drag-ring-on-focus',
      method: 'j-pointer',
      rows: ['2.5.7'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [];
        const rows = page.locator(ROUTE_OPTION);
        for (const forced of [false, true]) {
          await page.emulateMedia({ forcedColors: forced ? 'active' : 'none' });
          await open('shell');
          if (!(await openTwoRoutes(page))) { wrong.push('the journeys\' project with a second route was not opened'); break; }
          await rows.nth(1).focus();
          await page.keyboard.press('ArrowUp');
          await page.waitForTimeout(100);
          const one = await centreOf(rows.nth(0));
          const box = await rows.nth(0).boundingBox();
          await pointer.down(one.x, one.y);
          for (let i = 1; i <= 4; i += 1) await pointer.move(one.x, one.y + (box.height / 3) * (i / 4));
          await page.waitForTimeout(100);
          const look = await rows.nth(0).evaluate((e) => ({ ring: e.matches(':focus-visible'), dragged: e.classList.contains('rp-list-row--dragged'), style: getComputedStyle(e).outlineStyle, width: getComputedStyle(e).outlineWidth }));
          const list = await page.locator(ROUTE_LIST).boundingBox();
          await pointer.move(list.x + list.width + 40, one.y);
          await pointer.up();
          await page.waitForTimeout(200);
          const where = forced ? 'with colours forced' : 'in normal colours';
          if (!look.ring || !look.dragged) wrong.push(`${where}: Route 1's row, focused by ArrowUp and pressed and moved, read ${JSON.stringify(look)}: not a dragged row with its ring shown`);
          else if (look.style !== 'double' || look.width !== '6px') wrong.push(`${where}: Route 1's row dragged with its ring shown had a ${look.width} ${look.style} outline, not 6px double: the drag did not show`);
        }
        await page.emulateMedia({ forcedColors: 'none' });
        record('2.5.7', !wrong.length, wrong.length ? wrong.join('; ') : 'a route row dragged while its focus ring shows turns its ring double (6 px, two lines), in normal and forced colours, so the drag shows; let go outside the list, it moves nothing');
      },
    },
    {
      // 2.1.1 (CORE-12 stage 1, round 2 of the count begun again, finding 2): a label of more than one line. In
      // pen-drawn, Stop 1's row focused: F2 opens "Rename Stop 1", a text area; "North", Shift+Enter, "Gate" and Enter
      // save the label on two lines; F2 again holds "North\nGate"; the caret at its end, "s" and Enter keep the line break
      // ("North\nGates"). A planted fault (a one-line field) turns it red.
      name: 'stop-rename-lines',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const field = page.locator(RENAME);
        const row = page.locator(POINT_OPTION).first();
        await open('pen-drawn');
        await row.focus();
        await page.keyboard.press('F2');
        if (!(await field.isVisible())) { record('2.1.1', false, 'F2 on Stop 1 did not open the rename field'); return; }
        await page.keyboard.type('North');
        await page.keyboard.press('Shift+Enter');
        await page.keyboard.type('Gate');
        const typed = await field.inputValue();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        if (typed !== 'North\nGate' || (await field.count())) wrong.push(`"North", Shift+Enter, "Gate" held ${JSON.stringify(typed)} and Enter ${(await field.count()) ? 'left the field open' : 'closed it'}`);
        await row.focus();
        await page.keyboard.press('F2');
        const opened = (await field.count()) ? await field.inputValue() : null;
        if (opened !== 'North\nGate') wrong.push(`F2 again held ${JSON.stringify(opened)}, not "North\\nGate"`);
        else {
          await field.evaluate((e) => e.setSelectionRange(e.value.length, e.value.length));
          await page.keyboard.type('s');
          await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
          await row.focus();
          await page.keyboard.press('F2');
          const kept = (await field.count()) ? await field.inputValue() : null;
          if (kept !== 'North\nGates') wrong.push(`an "s" added at the end and saved left ${JSON.stringify(kept)}, not "North\\nGates": the edit dropped the line break`);
          await page.keyboard.press('Escape');
        }
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : 'a stop\'s label on two lines by keys alone: Shift+Enter starts a line in the rename field, Enter saves "North\\nGate", and an edit saved later keeps the line break ("North\\nGates")');
      },
    },
    {
      // 2.5.2 (CORE-12 stage 1, round 3 of the count begun again, finding 2): a label's line break by the pointer, as an
      // on-screen keyboard's Return cannot give one. In pen-drawn, Stop 1's row focused: F2 opens its rename field and
      // "North" is typed; "New line" (at least 44 px each way) is pressed and held, which adds nothing, then let go,
      // which puts a line break at the caret and gives focus back to the field just after it; "Gate" typed and Enter
      // save "North\nGate". A planted fault (no New line button) turns it red.
      name: 'stop-rename-new-line',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [];
        const field = page.locator(RENAME);
        const row = page.locator(POINT_OPTION).first();
        await open('pen-drawn');
        await row.focus();
        await page.keyboard.press('F2');
        if (!(await field.isVisible())) { record('2.5.2', false, 'F2 on Stop 1 did not open the rename field'); return; }
        await page.keyboard.type('North');
        const line = page.locator('#stop-rename-line');
        if (!(await line.count())) { record('2.5.2', false, 'the rename field had no "New line" button: a line break needs Shift+Enter, which an on-screen keyboard cannot give'); await page.keyboard.press('Escape'); return; }
        await line.scrollIntoViewIfNeeded();
        const box = await line.boundingBox();
        if (box.width < 44 || box.height < 44) wrong.push(`"New line" was ${Math.round(box.width)} by ${Math.round(box.height)} px, under 44 px`);
        const at = await centreOf(line);
        await pointer.down(at.x, at.y);
        await page.waitForTimeout(150);
        const held = await field.inputValue();
        if (held !== 'North') wrong.push(`a press held on "New line" left ${JSON.stringify(held)}: it acted on the down-event`);
        await pointer.up();
        await page.waitForTimeout(150);
        const after = await field.inputValue();
        const focused = await field.evaluate((e) => e === document.activeElement && e.selectionStart === e.value.length);
        if (after !== 'North\n') wrong.push(`"New line" let go left ${JSON.stringify(after)}, not "North\\n"`);
        if (!focused) wrong.push('after "New line" focus was not in the rename field with the caret after the break');
        await field.focus();
        await field.evaluate((e) => e.setSelectionRange(e.value.length, e.value.length));
        await page.keyboard.type('Gate');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        await row.focus();
        await page.keyboard.press('F2');
        const saved = (await field.count()) ? await field.inputValue() : null;
        if (saved !== 'North\nGate') wrong.push(`"North", New line, "Gate" and Enter saved ${JSON.stringify(saved)}, not "North\\nGate"`);
        // Round 4 of the count begun again, finding 3: a label of 100,001 characters is refused on Enter; all of it
        // chosen and replaced by New line, the field shows no problem, its draft now within the limit.
        if (await field.count()) {
          await field.fill('a'.repeat(100_001));
          await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
          const refused = await field.getAttribute('aria-invalid');
          await field.evaluate((e) => e.setSelectionRange(0, e.value.length));
          await line.scrollIntoViewIfNeeded();
          const again = await centreOf(line);
          await pointer.down(again.x, again.y);
          await pointer.up();
          await page.waitForTimeout(150);
          const cured = { value: await field.inputValue(), invalid: await field.getAttribute('aria-invalid') };
          if (refused !== 'true') wrong.push(`100,001 characters and Enter left aria-invalid ${JSON.stringify(refused)}`);
          else if (cured.value !== '\n' || cured.invalid === 'true') wrong.push(`the refused draft, all chosen and replaced by New line, read ${JSON.stringify(cured)}: the field still showed the old problem for a draft within the limit`);
          await field.focus();
          await page.keyboard.press('Escape');
        }
        // Round 5 of the count begun again, finding 1: New line at the caret in a label opened with its own endings.
        // In the shell, a project whose Stop 1 reads "North\r\nGate" and Stop 2 "A\rB": the field opens with LF
        // endings; New line with the caret after "Gate" and Enter save "North\r\nGate\r\n" (F2 again: "North\nGate\n");
        // on Stop 2, New line with the caret before "B" and Enter save "A\r\rB", a blank line kept (F2: "A\n\nB").
        await open('shell');
        if (!(await openLabelEndings(page))) wrong.push('the project with labels of CRLF and CR endings was not opened');
        else {
          const rows = page.locator(POINT_OPTION);
          // A project opens with no route chosen: Space on Route 1's row chooses it, and its points list shows.
          await page.locator(ROUTE_OPTION).first().focus();
          await page.keyboard.press('Space');
          await page.waitForTimeout(100);
          const cases = [
            [0, (v) => v.length, 'North\nGate', 'North\r\nGate\r\n', 'North\nGate\n', 'after "Gate"'],
            [1, () => 2, 'A\nB', 'A\r\rB', 'A\n\nB', 'before "B"'],
          ];
          for (const [i, caret, shown, saved, again, where] of cases) {
            await rows.nth(i).focus();
            await page.keyboard.press('F2');
            const opened = (await field.count()) ? await field.inputValue() : null;
            if (opened !== shown) { wrong.push(`Stop ${i + 1}'s field opened with ${JSON.stringify(opened)}, not ${JSON.stringify(shown)}`); if (await field.count()) await page.keyboard.press('Escape'); continue; }
            await field.evaluate((e, at) => e.setSelectionRange(at, at), caret(opened));
            await line.scrollIntoViewIfNeeded();
            const c = await centreOf(line);
            await pointer.down(c.x, c.y);
            await pointer.up();
            await page.waitForTimeout(150);
            await field.focus();
            await page.keyboard.press('Enter');
            await page.waitForTimeout(150);
            const label = await rows.nth(i).locator('.rp-list-name').evaluate((e) => e.textContent ?? '');
            const want = `Stop ${i + 1}, ${saved.trim()}`;
            if (label !== want) wrong.push(`New line ${where} in Stop ${i + 1}'s field and Enter left the row's name ${JSON.stringify(label)}, not ${JSON.stringify(want)} (the name shows the label trimmed)`);
            await rows.nth(i).focus();
            await page.keyboard.press('F2');
            const reopened = (await field.count()) ? await field.inputValue() : null;
            if (reopened !== again) wrong.push(`Stop ${i + 1}'s field opened again with ${JSON.stringify(reopened)}, not ${JSON.stringify(again)}`);
            if (await field.count()) await page.keyboard.press('Escape');
            // CORE-12 stage 3: Escape closes the field and gives focus back to its row a frame later; Stop 2's row,
            // focused before that frame, lost focus to Stop 1's, and F2 opened Stop 1's field. The next stop waits for
            // the field gone and focus back on this row.
            const back = await page.waitForFunction(([s, r, n]) => !document.querySelector(r) && document.activeElement === document.querySelectorAll(s)[n], [POINT_OPTION, RENAME, i], { timeout: 2000 }).then(() => true, () => false);
            if (!back) wrong.push(`Escape in Stop ${i + 1}'s field did not close it with focus back on its row`);
          }
        }
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : 'a label\'s line break by the pointer: "New line" (44 px or more) beside the rename field adds nothing while pressed and, let go, puts a break at the caret and focus back in the field; "North", New line, "Gate" and Enter save "North\\nGate"');
      },
    },
    {
      // 2.5.2 (CORE-12 stage 1, Codex round 1, finding 4): the points list's selection by the pointer adapter alone. In
      // pen-drawn (Stop 2 chosen): a press held on Stop 1 chooses nothing, a press moved off to the column's heading and
      // released chooses nothing, and a whole press chooses Stop 1 alone; Shift with a press on Stop 2 chooses both (a
      // run); the platform's command key (Cmd on a Mac, Ctrl elsewhere) with a press on Stop 1 takes it away, and again
      // puts it back; a plain press on Stop 2 chooses it alone. A planted fault (kept outside the code) turns it red
      // alone: Shift not read from a click.
      name: 'points-select-by-pointer',
      method: 'j-pointer',
      rows: ['2.5.2'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [];
        const rows = page.locator(POINT_OPTION);
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        await open('pen-drawn');
        const start = ['Stop 1', 'Stop 2 [selected]'];
        if (!same(await pointRows(page), start)) wrong.push(`pen-drawn's points list read ${JSON.stringify(await pointRows(page))}, not ${JSON.stringify(start)}`);
        const first = await centreOf(rows.nth(0)), off = await centreOf(page.getByRole('heading', { name: 'Points', level: 2 }));
        await pointer.down(first.x, first.y);
        await page.waitForTimeout(250);
        if (!same(await pointRows(page), start)) wrong.push(`a press held on Stop 1 read ${JSON.stringify(await pointRows(page))}: it chose on the down-event`);
        await pointer.move(off.x, off.y);
        await pointer.up();
        await page.waitForTimeout(300);
        if (!same(await pointRows(page), start)) wrong.push(`a press on Stop 1 moved off and released read ${JSON.stringify(await pointRows(page))}`);
        const steps = [
          ['a whole press on Stop 1', 0, null, ['Stop 1 [selected]', 'Stop 2']],
          ['Shift with a press on Stop 2', 1, 'Shift', ['Stop 1 [selected]', 'Stop 2 [selected]']],
          [`${COMMAND} with a press on Stop 1`, 0, COMMAND, ['Stop 1', 'Stop 2 [selected]']],
          [`${COMMAND} with a press on Stop 1 again`, 0, COMMAND, ['Stop 1 [selected]', 'Stop 2 [selected]']],
          ['a plain press on Stop 2', 1, null, ['Stop 1', 'Stop 2 [selected]']],
        ];
        for (const [what, i, key, want] of steps) {
          const c = await centreOf(rows.nth(i));
          if (key) await page.keyboard.down(key);
          await pointer.down(c.x, c.y);
          await pointer.up();
          if (key) await page.keyboard.up(key);
          await page.waitForTimeout(150);
          if (!same(await pointRows(page), want)) wrong.push(`${what} read ${JSON.stringify(await pointRows(page))}, not ${JSON.stringify(want)}`);
        }
        record('2.5.2', !wrong.length, wrong.length ? wrong.join('; ') : `the points list chooses on the up-event: a press held on Stop 1 or moved off it and released chooses nothing; a whole press chooses it alone; Shift with a press extends a run, ${COMMAND} with a press takes one away and puts it back, and a plain press chooses one`);
      },
    },
    {
      // 2.1.1 (CORE-12 stage 1, Codex round 1, finding 4): the points list's selection by keys alone. In pen-drawn (Stop
      // 2 chosen), its row focused: Shift+Up moves focus to Stop 1 and chooses both; Down chooses Stop 2 alone; the
      // platform's command key (Cmd on a Mac, Ctrl elsewhere) with Up moves focus to Stop 1 and chooses nothing new;
      // with Space it adds Stop 1, and again takes it away; Space alone chooses Stop 1 alone; Shift+End chooses the run
      // to the end (Shift+Down after the first Shift+Up shrinks that run to Stop 2, the preview's choice, its anchor:
      // the extra check after round 8, finding 2); Shift+Up then shrinks the run to Stop 1 and Shift+Down grows it again (Codex round 8, finding 2). Codex round 3, finding 4: then Up, Down, Home and End on Route 1's row (the one route, chosen) keep
      // both stops chosen and focus on the row. The list's help names that key as the platform does ("Command" on a Mac,
      // "Ctrl" elsewhere). Planted faults (kept outside the code) turn it red alone: Ctrl or Command with Space choosing
      // one, not adding it; an arrow that lands on the chosen route choosing it again with no points; a run from the
      // point picked last, not the anchor.
      name: 'points-select-by-keys',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const rows = page.locator(POINT_OPTION);
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        await open('pen-drawn');
        await rows.nth(1).focus();
        const steps = [
          ['Shift+ArrowUp', 0, ['Stop 1 [selected]', 'Stop 2 [selected]']],
          // The extra check after round 8, finding 2: Stop 2 was chosen by the preview, not the list, so the run starts
          // there, and Shift back shrinks it to Stop 2.
          ['Shift+ArrowDown', 1, ['Stop 1', 'Stop 2 [selected]']],
          ['ArrowDown', 1, ['Stop 1', 'Stop 2 [selected]']],
          [`${COMMAND}+ArrowUp`, 0, ['Stop 1', 'Stop 2 [selected]']],
          [`${COMMAND}+Space`, 0, ['Stop 1 [selected]', 'Stop 2 [selected]']],
          [`${COMMAND}+Space`, 0, ['Stop 1', 'Stop 2 [selected]']],
          ['Space', 0, ['Stop 1 [selected]', 'Stop 2']],
          ['Shift+End', 1, ['Stop 1 [selected]', 'Stop 2 [selected]']],
          // Codex round 8, finding 2: a run is the anchor's (Stop 1, chosen by Space) to the point now, so Shift the
          // other way shrinks it, and Shift back grows it again.
          ['Shift+ArrowUp', 0, ['Stop 1 [selected]', 'Stop 2']],
          ['Shift+ArrowDown', 1, ['Stop 1 [selected]', 'Stop 2 [selected]']],
        ];
        for (const [key, at, want] of steps) {
          await page.keyboard.press(key);
          await page.waitForTimeout(100);
          if (!same(await pointRows(page), want)) wrong.push(`${key} read ${JSON.stringify(await pointRows(page))}, not ${JSON.stringify(want)}`);
          if (!(await rows.nth(at).evaluate((e) => e === document.activeElement))) wrong.push(`after ${key} focus was not on Stop ${at + 1}'s row`);
        }
        // Round 2 of the count begun again, finding 1: both stops chosen by the list (its anchor Stop 1), then Select all
        // on the preview makes the very same selection; Shift+Up from Stop 2 then runs from Stop 2, the preview's last,
        // and keeps both, where the list's old anchor would leave Stop 1 alone.
        await page.locator(PREVIEW).focus();
        await page.keyboard.press(`${COMMAND}+a`);
        await page.waitForTimeout(100);
        await rows.nth(1).focus();
        await page.keyboard.press('Shift+ArrowUp');
        await page.waitForTimeout(100);
        if (!same(await pointRows(page), ['Stop 1 [selected]', 'Stop 2 [selected]'])) wrong.push(`after Select all on the preview, Shift+Up from Stop 2 read ${JSON.stringify(await pointRows(page))}: the list's old anchor, not the preview's last point, started the run`);
        // Round 3 of the count begun again, finding 1: the same, but focus leaves the list by the rename field. Space on
        // Stop 1 and Shift+Down choose both (the list's anchor Stop 1); F2 on Stop 2 opens its rename field; from the
        // field, Select all on the preview; Shift+Up from Stop 2 keeps both. The field is then closed by Escape.
        await rows.nth(0).focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Shift+ArrowDown');
        await page.keyboard.press('F2');
        await page.waitForTimeout(100);
        const renaming = page.locator(RENAME);
        if (!(await renaming.evaluate((e) => e === document.activeElement).catch(() => false))) wrong.push('F2 on Stop 2 after Shift+Down did not put focus in the rename field');
        await page.locator(PREVIEW).focus();
        await page.keyboard.press(`${COMMAND}+a`);
        await page.waitForTimeout(100);
        await rows.nth(1).focus();
        await page.keyboard.press('Shift+ArrowUp');
        await page.waitForTimeout(100);
        if (!same(await pointRows(page), ['Stop 1 [selected]', 'Stop 2 [selected]'])) wrong.push(`with focus gone from the rename field to the preview, Select all there and Shift+Up from Stop 2 read ${JSON.stringify(await pointRows(page))}: the list's anchor outlived focus leaving the lists by the field`);
        if (await renaming.count()) { await renaming.focus(); await page.keyboard.press('Escape'); await page.waitForTimeout(100); }
        // Round 4 of that count, finding 2: focus that goes to nothing. Space on Stop 1 and Shift+Down choose both; the
        // row is blurred, focus on the page, with no focusin or press; Select all; Shift+Up from Stop 2 keeps both.
        await rows.nth(0).focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Shift+ArrowDown');
        await rows.nth(1).evaluate((e) => e.blur());
        await page.waitForTimeout(50);
        await page.keyboard.press(`${COMMAND}+a`);
        await page.waitForTimeout(100);
        await rows.nth(1).focus();
        await page.keyboard.press('Shift+ArrowUp');
        await page.waitForTimeout(100);
        if (!same(await pointRows(page), ['Stop 1 [selected]', 'Stop 2 [selected]'])) wrong.push(`with focus gone from Stop 2's row to nothing, Select all and Shift+Up from Stop 2 read ${JSON.stringify(await pointRows(page))}: the list's anchor outlived focus leaving the lists`);
        // Codex round 3, finding 4: the one route, already chosen, its row focused: Up (on the first row), Down (on the
        // last), Home and End each land on it, and keep both stops chosen and focus on the row.
        const both = ['Stop 1 [selected]', 'Stop 2 [selected]'], route = page.locator(ROUTE_OPTION).first();
        await route.focus();
        for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End']) {
          await page.keyboard.press(key);
          await page.waitForTimeout(100);
          if (!same(await pointRows(page), both)) wrong.push(`${key} on Route 1's row, the route already chosen, read ${JSON.stringify(await pointRows(page))}, not ${JSON.stringify(both)}: it cleared the chosen points`);
          if (!(await route.evaluate((e) => e === document.activeElement))) wrong.push(`after ${key} on Route 1's row focus was not on it`);
        }
        const word = process.platform === 'darwin' ? 'Command' : 'Ctrl';
        const help = await page.locator(POINTS_LIST).evaluate((e) => document.getElementById(e.getAttribute('aria-describedby') ?? '')?.textContent ?? '');
        if (!help.includes(`${word} with a click or Space`)) wrong.push(`the points list's help reads ${JSON.stringify(help)}, not naming ${word}`);
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `the points list's selection by keys alone, from Stop 2's row: Shift+Up chooses a run, Down one, ${COMMAND}+Up moves focus and chooses nothing new, ${COMMAND}+Space adds a point and takes it away, Space chooses one, Shift+End extends to the end; Up, Down, Home and End on the one route's row, already chosen, keep both stops chosen; the help names ${word}`);
      },
    },
    {
      // 2.1.1 (CORE-12 stage 1, Codex round 1, findings 2 and 4): renaming a stop by keys, its field outside the list.
      // In pen-drawn, Stop 1's row focused: F2 opens the field "Rename Stop 1", focused, under the points list and outside
      // it (the listbox holds options only); "Market" typed. While an input method composes, Enter and Escape are its: a
      // keydown of Enter carrying isComposing, one of Enter with key code 229 (a key the input method took) and one of
      // Escape carrying isComposing (each dispatched on the field, as Playwright has no input method) leave the field
      // open with "Market" in it, the row's name and the status unchanged. Enter then saves: the field closes, the row
      // reads "Stop 1, Market", focus is on it and "Stop renamed" is said. F2 again, " Square" typed; back on the row, F2 again
      // goes to the field, focused, the draft kept (Codex round 8, finding 3), and so does F2 on Stop 2's row, which says how
      // to finish the rename first (the extra check after round 8, finding 3); Escape: the field closes, the name unchanged, focus on the row. F2, " Square" typed, Tab and Enter on "Cancel
      // rename" (48 px) close the field the same way (the extra check after round 8, finding 3). One Undo reads "Stop 1"
      // again. Codex round 3, finding 3: F2, a label
      // of 100,001 characters and Enter leave the field open and focused, aria-invalid, TOO_LONG shown under it as its
      // error message, said, and the row's name unchanged; "Market" filled clears the error; refused again, Escape closes
      // the field and the error with it, the name unchanged and focus on the row; the error's words are at 7:1 and the
      // refused field's outline at 3:1 (INK; Codex round 4, finding 5). A held route drag leaves the field its Escape
      // (Codex round 4, finding 1; the step's own words below). A double-click on Stop 2's row opens
      // "Rename Stop 2", focused; Escape gives focus back to that row. Codex round 5: the error's words and the row are at
      // 7:1 with colours forced, in a light and a dark scheme (finding 3); a draft does not come back in a project opened
      // again (finding 1; the step's own words below). Planted faults (kept outside the code) turn it red alone: the
      // composition check left out; the refusal announced with no error under the field; the error's words in the
      // theme's #da1e28 (5.0:1); the rename kept across an Open.
      name: 'stop-rename',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        let refusedInk = 'not read', heldDrag = 'not run: this engine has no synthesised touch here';
        const rows = page.locator(POINT_OPTION), field = page.locator(RENAME);
        const name0 = async () => (await pointRows(page))[0]?.replace(' [selected]', '');
        const onRow = (i) => rows.nth(i).evaluate((e) => e === document.activeElement);
        // A keydown as an input method sends it while composing, dispatched on the field if it is still open.
        const compose = async (init) => (await field.count()) > 0 && field.evaluate((e, i) => e.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...i })), init);
        await open('pen-drawn');
        await rows.nth(0).focus();
        await page.keyboard.press('F2');
        if (!(await field.isVisible()) || !(await focusOn(page, RENAME))) wrong.push('F2 on Stop 1 did not open the rename field with focus in it');
        else {
          const where = await field.evaluate((e, l) => ({ inList: !!e.closest(l), others: [...document.querySelector(l).children].filter((c) => c.getAttribute('role') !== 'option').length }), POINTS_LIST);
          const fieldName = await named(field);
          if (where.inList || where.others) wrong.push(`the rename field stood inside the points list (${JSON.stringify(where)})`);
          if (fieldName !== 'textbox "Rename Stop 1"') wrong.push(`the rename field is named ${fieldName}, not textbox "Rename Stop 1"`);
          await page.keyboard.type('Market');
          if (!(await quiet(page))) wrong.push('the status region was not quiet before the composition keys');
          for (const [what, init] of [['Enter carrying isComposing', { key: 'Enter', isComposing: true }], ['Enter with key code 229', { key: 'Enter', keyCode: 229 }], ['Escape carrying isComposing', { key: 'Escape', isComposing: true }]]) {
            await compose(init);
            await page.waitForTimeout(150);
            if (!(await field.isVisible()) || (await field.inputValue()) !== 'Market' || (await name0()) !== 'Stop 1' || (await said(page)) !== '') wrong.push(`${what} acted while composing: the field ${(await field.isVisible()) ? `held ${JSON.stringify(await field.inputValue())}` : 'closed'}, the row read ${JSON.stringify(await name0())}, the status ${JSON.stringify(await said(page))}`);
          }
          await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
          if ((await field.count()) || (await name0()) !== 'Stop 1, Market' || !(await onRow(0)) || !(await comesToWords(page, RENAMED))) wrong.push(`Enter did not save: the field ${(await field.count()) ? 'stayed' : 'closed'}, the row read ${JSON.stringify(await name0())}, focus ${(await onRow(0)) ? '' : 'not '}on it, the status ${JSON.stringify(await said(page))}`);
          await page.keyboard.press('F2');
          await page.keyboard.type(' Square');
          // Codex round 8, finding 3: back on Stop 1's row with the draft unsaved, F2 again goes to the field, focused,
          // the draft kept.
          const draft = await field.inputValue();
          await rows.nth(0).focus();
          await page.keyboard.press('F2');
          await page.waitForTimeout(150);
          const back = (await field.count()) ? await field.evaluate((e) => ({ value: e.value, focused: e === document.activeElement })) : null;
          // The extra check after round 8, finding 3: on Stop 2's row, F2 with Stop 1's draft unsaved leaves Stop 1's field
          // open with its draft, focused, and says how to finish it.
          await rows.nth(1).focus();
          await page.keyboard.press('F2');
          await page.waitForTimeout(150);
          const kept = (await field.count()) ? await field.evaluate((e) => ({ value: e.value, focused: e === document.activeElement, label: e.labels?.[0]?.textContent ?? '' })) : null;
          const finish = 'Finish renaming Stop 1 first: Enter saves it; Escape or Cancel rename leaves it as it was.';
          if (kept === null || kept.value !== draft || !kept.focused || kept.label !== 'Rename Stop 1' || !(await comesToWords(page, finish))) wrong.push(`F2 on Stop 2's row with Stop 1's draft ${JSON.stringify(draft)} unsaved left ${kept === null ? 'no field' : `"${kept.label}" holding ${JSON.stringify(kept.value)}, ${kept.focused ? 'focused' : 'not focused'}`}, and said ${JSON.stringify(await said(page))}`);
          if (draft === 'Market' || back === null || back.value !== draft || !back.focused) wrong.push(`F2 again on Stop 1's row, its rename open with ${JSON.stringify(draft)} unsaved, left ${back === null ? 'no field' : `the field holding ${JSON.stringify(back.value)}, ${back.focused ? 'focused' : 'not focused'}`}`);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(150);
          if ((await field.count()) || (await name0()) !== 'Stop 1, Market' || !(await onRow(0))) wrong.push(`Escape did not cancel: the field ${(await field.count()) ? 'stayed' : 'closed'}, the row read ${JSON.stringify(await name0())}, focus ${(await onRow(0)) ? '' : 'not '}on it`);
          // The extra check after round 8, finding 3: a Cancel that needs no Escape. F2, " Square" typed, Tab meets
          // "Cancel rename" (48 px, 2.5.5) under the field, and Enter on it closes the field: the name unchanged, focus on
          // the row.
          if (!(await quiet(page))) wrong.push('the status region did not come back to empty before Cancel rename');
          await page.keyboard.press('F2');
          await page.keyboard.type(' Square');
          await page.keyboard.press('Tab');
          const cancelIt = page.locator('#stop-rename-cancel');
          const cancelBox = (await cancelIt.count()) ? await cancelIt.boundingBox() : null;
          const onCancel = (await cancelIt.count()) ? await cancelIt.evaluate((e) => e === document.activeElement && e.textContent === 'Cancel rename') : false;
          await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
          if (!onCancel || cancelBox === null || cancelBox.height < 44 || cancelBox.width < 44 || (await field.count()) || (await name0()) !== 'Stop 1, Market' || !(await onRow(0))) wrong.push(`Tab from the field ${onCancel ? 'met' : 'did not meet'} "Cancel rename"${cancelBox ? ` (${Math.round(cancelBox.width)} by ${Math.round(cancelBox.height)} px)` : ''}; Enter on it left the field ${(await field.count()) ? 'open' : 'closed'}, the row reading ${JSON.stringify(await name0())}, focus ${(await onRow(0)) ? '' : 'not '}on it`);
          if (!(await undoOnce(page)) || (await name0()) !== 'Stop 1') wrong.push(`one Undo read ${JSON.stringify(await name0())}, not "Stop 1"`);
          // Codex round 3, finding 3: a label of 100,001 characters refused, the error visible under the field and tied
          // to it, cleared by a label short enough again; refused again, cleared as Escape closes the field.
          if (!(await quiet(page))) wrong.push('the status region did not come back to empty after Undo');
          for (const clear of ['a shorter label', 'Escape']) {
            await rows.nth(0).focus();
            await page.keyboard.press('F2');
            await field.fill('x'.repeat(100_001));
            await page.keyboard.press('Enter');
            await page.waitForTimeout(150);
            const refused = (await field.count()) ? await renameError(page) : null;
            if (!refused || !(await focusOn(page, RENAME)) || !refused.invalid || !refused.shown.includes(TOO_LONG) || (await name0()) !== 'Stop 1' || !(await comesToWords(page, TOO_LONG))) wrong.push(`Enter with a label of 100,001 characters (before ${clear}): the field ${refused ? `stayed, aria-invalid ${refused.invalid}, describing it ${JSON.stringify(refused.shown.map((t) => t.slice(0, 80)))}` : 'closed'}, focus ${(await focusOn(page, RENAME)) ? '' : 'not '}in it, the row read ${JSON.stringify(await name0())}, the status ${JSON.stringify((await said(page)).slice(0, 80))}; not open with "${TOO_LONG}" shown under it and the label unchanged`);
            // Codex round 4, finding 5 (the round-3 moment, measured here): the error's words at 7:1 on what they stand on,
            // and the refused field's outline, as drawn while it holds focus, at 3:1 (INK).
            if (refused && clear === 'a shorter label') {
              const errorInk = await inkChecks([['the error under the field', page.locator('.rp-lists .cds--form-requirement').filter({ hasText: TOO_LONG }), null, 7], ["the refused field's outline", field, 'outline', 3]]);
              // Codex round 5, finding 3: the error's words with colours forced too, and the stop's row the field renames.
              const errorForced = await forcedInk(page, [['the error under the field', page.locator('.rp-lists .cds--form-requirement').filter({ hasText: TOO_LONG }), null, 7], ["the renamed stop's row", rows.nth(0).locator('.rp-list-name'), null, 7]]);
              wrong.push(...errorInk.short, ...errorForced.short);
              refusedInk = [...errorInk.read, ...errorForced.read].join(', ');
            }
            if (clear === 'Escape') {
              await page.keyboard.press('Escape');
              await page.waitForTimeout(150);
              const left = await page.evaluate(([w, st]) => [...document.querySelectorAll('body *')].some((n) => n.children.length === 0 && !n.closest(st) && n.textContent?.trim() === w && n.getBoundingClientRect().height > 0), [TOO_LONG, STATUS]);
              if ((await field.count()) || left || (await name0()) !== 'Stop 1' || !(await onRow(0))) wrong.push(`Escape after the refusal: the field ${(await field.count()) ? 'stayed' : 'closed'}, the error ${left ? 'still shown' : 'gone'}, the row read ${JSON.stringify(await name0())}, focus ${(await onRow(0)) ? '' : 'not '}on it`);
            } else {
              await field.fill('Market');
              await page.waitForTimeout(150);
              const after = await renameError(page);
              if (after.invalid || after.shown.includes(TOO_LONG)) wrong.push(`a label short enough again left the field ${JSON.stringify(after)}: the error stayed`);
              await page.keyboard.press('Escape');
              await page.waitForTimeout(150);
            }
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the refusal');
          }
          // Codex round 4, finding 1: a route's drag held by a touch, which moves no focus, while the rename field has
          // focus. In Chromium, by its own touch events (CDP): F2 on Stop 1, "Market" typed; a finger presses Route 1's
          // row and moves 20 px, holding it, the row dragged and focus still in the field. An Escape carrying
          // isComposing (dispatched on the field) is the input method's: the field stays open with "Market", the drag
          // held and nothing said. Then Escape: the field takes it and closes, focus on Stop 1's row, the name unchanged,
          // the drag still held and nothing said. The finger, carried outside the list and lifted, abandons the drag:
          // NOT_MOVED. Since round 5 (finding 5, CORE-12.A5) the drag takes no Escape of its own, so this step keeps
          // what the field owns: its Escape, and its input method's.
          if (page.context().browser()?.browserType().name() === 'chromium') {
            const route = page.locator(ROUTE_OPTION).first(), held = () => route.evaluate((e) => e.classList.contains('rp-list-row--dragged'));
            const cdp = await page.context().newCDPSession(page);
            const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
            const r = await centreOf(route), off = await centreOf(page.getByRole('heading', { name: 'Points', level: 2 }));
            const steps = [];
            await rows.nth(0).focus();
            await page.keyboard.press('F2');
            await page.keyboard.type('Market');
            await touch('touchStart', [{ ...r, id: 0 }]);
            for (let i = 1; i <= 4; i += 1) await touch('touchMove', [{ x: r.x, y: r.y + i * 5, id: 0 }]);
            if (!(await held()) || !(await focusOn(page, RENAME))) steps.push(`a finger's press on Route 1's row moved 20 px left the row ${(await held()) ? 'dragged' : 'not dragged'} and focus ${(await focusOn(page, RENAME)) ? '' : 'not '}in the rename field`);
            else {
              await compose({ key: 'Escape', isComposing: true });
              await page.waitForTimeout(150);
              if (!(await field.isVisible()) || (await field.inputValue()) !== 'Market' || !(await held()) || (await said(page)) !== '') steps.push(`an Escape carrying isComposing, a drag held, left the field ${(await field.count()) ? `holding ${JSON.stringify(await field.inputValue())}` : 'closed'}, the drag ${(await held()) ? 'held' : 'ended'}, the status ${JSON.stringify(await said(page))}: not the input method's`);
              await page.keyboard.press('Escape');
              await page.waitForTimeout(150);
              if ((await field.count()) || !(await onRow(0)) || (await name0()) !== 'Stop 1' || !(await held()) || (await said(page)) !== '') steps.push(`Escape in the rename field, a drag held, left the field ${(await field.count()) ? 'open' : 'closed'}, focus ${(await onRow(0)) ? '' : 'not '}on Stop 1's row, the row reading ${JSON.stringify(await name0())}, the drag ${(await held()) ? 'held' : 'ended'}, the status ${JSON.stringify(await said(page))}: the drag took the field's Escape`);
            }
            await touch('touchMove', [{ ...off, id: 0 }]);
            await touch('touchEnd', []);
            if (!(await comesToWords(page, NOT_MOVED))) steps.push(`the finger, lifted outside the list, said ${JSON.stringify(await said(page))}, not "${NOT_MOVED}": the drag was not still held`);
            await cdp.detach();
            if (await field.count()) { await field.focus(); await page.keyboard.press('Escape'); }
            wrong.push(...steps);
            heldDrag = `with a finger holding Route 1's drag and focus in the rename field, an Escape carrying isComposing was the input method's and Escape closed the field, the drag held through both, and the finger lifted outside the list said "${NOT_MOVED}"`;
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the held drag');
          }
        }
        const second = await centreOf(rows.nth(1));
        await page.mouse.dblclick(second.x, second.y);
        if (!(await field.isVisible()) || !(await focusOn(page, RENAME)) || (await named(field)) !== 'textbox "Rename Stop 2"') wrong.push('a double-click on Stop 2 did not open "Rename Stop 2" with focus in it');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(150);
        if ((await field.count()) || !(await onRow(1))) wrong.push('Escape in the field a double-click opened did not close it and give focus back to Stop 2\'s row');
        // Codex round 5, finding 1: a rename never outlives its project. In the shell, the journeys' project with a second
        // route opened; Route 1's row chosen by Space, F2 on Stop 1's row and "Draft" typed; the same project opened again
        // (a copy: every id the same) with the draft pending; Route 1 chosen again by Space: no rename field, no "Draft"
        // anywhere, Stop 1's row unchanged, and Enter there saves nothing. A planted fault (kept outside the code) turns
        // it red alone: the rename kept across the Open, by its stop's id.
        let carried = 'not reached';
        await open('shell');
        const routeRow = page.locator(ROUTE_OPTION).first();
        const drafted = () => page.evaluate(() => [...document.querySelectorAll('input, textarea')].some((e) => e.value.includes('Draft')));
        if (!(await openTwoRoutes(page))) wrong.push('the journeys\' project with a second route was not opened');
        else {
          await routeRow.focus();
          await page.keyboard.press('Space');
          await rows.nth(0).focus();
          await page.keyboard.press('F2');
          await page.keyboard.type('Draft');
          if (!(await field.isVisible()) || (await field.inputValue()) !== 'Draft') wrong.push('F2 on Stop 1 of the opened project did not open the field with "Draft" typed');
          else if (!(await openTwoRoutes(page))) wrong.push('the same project, opened again with a draft pending, did not open');
          else {
            await routeRow.focus();
            await page.keyboard.press('Space');
            await page.waitForTimeout(150);
            const back = await field.count(), shown = await drafted(), first = await name0();
            await page.keyboard.press('Enter');
            await page.waitForTimeout(150);
            if (back || shown || first !== 'Stop 1' || (await name0()) !== 'Stop 1') wrong.push(`with "Draft" pending, the same project opened again and Route 1 chosen: the field ${back ? 'came back' : 'stayed closed'}, "Draft" ${shown ? 'shown' : 'gone'}, Stop 1's row ${JSON.stringify(first)} and after Enter ${JSON.stringify(await name0())}`);
            else carried = 'with "Draft" pending, the same project opened again (the same ids) and Route 1 chosen showed no field and no draft, and Enter saved nothing';
          }
        }
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `a stop is renamed by keys alone: F2 on its row opens "Rename Stop 1" under the points list, outside it, focused; while composing, Enter (isComposing, or key code 229) and Escape (isComposing) leave it open and change nothing; Enter saves ("Stop 1, Market", "Stop renamed" said, focus back on the row), Escape cancels with focus back on the row, and one Undo takes the label away; a label of 100,001 characters is refused with "${TOO_LONG}" shown under the field, tied to it by aria-errormessage and aria-invalid, the label unchanged, the error gone once the text is short enough or Escape closes the field (${refusedInk}); ${heldDrag}; a double-click opens it too and Escape gives focus back to the row; ${carried}`);
      },
    },
    {
      // 2.4.3 (CORE-12 stage 1, Codex round 1, finding 3): focus after Add point. In the shell, Route 1's row focused and
      // chosen by Space; Tab meets "Add point" (the move buttons are off); Enter on it adds a stop, and focus is on the
      // new stop's row, "Stop 1", chosen, in the points list, never on the page; Tab from there meets the preview, and
      // Shift+Tab comes back to the row. Planted faults (kept outside the code) turn it red alone: focus not moved; the
      // new point a bend, its row named "Bend 1" (Codex round 2, finding 5: the rows were never compared, a negation
      // bound before the comparison).
      name: 'add-point-focus',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        await open('shell');
        await page.locator(ROUTE_OPTION).first().focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Tab');
        const add = page.getByRole('button', { name: 'Add point', exact: true });
        if (!(await add.evaluate((e) => e === document.activeElement).catch(() => false))) wrong.push(`Tab from the chosen route met ${await named(page.locator(':focus')).catch(() => 'nothing')}, not "Add point"`);
        else {
          await page.keyboard.press('Enter');
          const onStop = await page.waitForFunction((s) => document.activeElement?.matches(s) && document.activeElement.getAttribute('aria-selected') === 'true', `${POINT_OPTION}:first-child`, { timeout: 2000 }).then(() => true, () => false);
          const at = await page.evaluate(() => (document.activeElement === document.body ? 'the page' : document.activeElement?.textContent ?? 'nothing'));
          if (!onStop || JSON.stringify(await pointRows(page)) !== JSON.stringify(['Stop 1 [selected]'])) wrong.push(`after Enter on "Add point" focus was on ${JSON.stringify(at)} and the list read ${JSON.stringify(await pointRows(page))}, not on the new stop's row, chosen`);
          else {
            await page.keyboard.press('Tab');
            if (!(await focusOn(page, PREVIEW))) wrong.push('Tab from the new stop\'s row did not meet the preview');
            await page.keyboard.press('Shift+Tab');
            if (!(await focusOn(page, POINT_OPTION))) wrong.push('Shift+Tab from the preview did not come back to the new stop\'s row');
            // The extra check after round 8, finding 4: an Undo, focus on the new stop's row, takes the row away; focus
            // goes to "Add point" again, never to the page.
            else if (!(await page.locator(POINT_OPTION).first().focus().then(() => page.keyboard.press(UNDO)).then(() => comesToWords(page, 'Undo')))) wrong.push('Undo after Add point did nothing');
            else if (!(await add.evaluate((e) => new Promise((done) => { const end = Date.now() + 2000; const look = () => (e === document.activeElement || Date.now() > end ? done(e === document.activeElement) : requestAnimationFrame(look)); look(); })).catch(() => false))) wrong.push(`after Undo of Add point, focus on the new stop's row, focus was on ${await page.evaluate(() => (document.activeElement === document.body ? 'the page' : document.activeElement?.textContent ?? 'nothing'))}, not "Add point"`);
          }
        }
        record('2.4.3', !wrong.length, wrong.length ? wrong.join('; ') : 'Enter on "Add point", met by Tab after the chosen route, adds a stop and moves focus to its row, "Stop 1", chosen, in the points list; Tab then meets the preview and Shift+Tab comes back to the row');
      },
    },
    {
      // 2.4.3 (CORE-12 stage 1, Codex round 4, finding 2): focus after Add route. In the shell, the journeys' project
      // with no route opened (openNoRoutes): the route list's place shows "Add route". Focused and pressed by Enter, it
      // adds a route: the list reads "Route 1 (0 points)", chosen, focus is on that row, never on the page, and the
      // points list's empty state follows with "Add point"; Tab from the row meets "Add point" (the move buttons are
      // off with one route). A planted fault (kept outside the code) turns it red alone: focus not moved.
      name: 'add-route-focus',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        await open('shell');
        const add = page.getByRole('button', { name: 'Add route', exact: true });
        if (!(await openNoRoutes(page)) || !(await add.isVisible())) wrong.push('the journeys\' project with no route did not open to "Add route"');
        else {
          await add.focus();
          await page.keyboard.press('Enter');
          const onRoute = await page.waitForFunction((s) => document.activeElement?.matches(s) && document.activeElement.getAttribute('aria-selected') === 'true', `${ROUTE_OPTION}:first-child`, { timeout: 2000 }).then(() => true, () => false);
          const at = await page.evaluate(() => (document.activeElement === document.body ? 'the page' : document.activeElement?.textContent ?? 'nothing'));
          if (!onRoute || JSON.stringify(await routeRows(page)) !== JSON.stringify(['Route 1 (0 points) [selected]'])) wrong.push(`after Enter on "Add route" focus was on ${JSON.stringify(at)} and the list read ${JSON.stringify(await routeRows(page))}, not on the new route's row, chosen`);
          else {
            await page.keyboard.press('Tab');
            if (!(await page.getByRole('button', { name: 'Add point', exact: true }).evaluate((e) => e === document.activeElement).catch(() => false))) wrong.push(`Tab from the new route's row met ${await named(page.locator(':focus')).catch(() => 'nothing')}, not "Add point"`);
            // The extra check after round 8, finding 4: back on the new route's row, an Undo takes the row away; focus goes
            // to "Add route" again, never to the page.
            await page.locator(ROUTE_OPTION).first().focus();
            await page.keyboard.press(UNDO);
            if (!(await comesToWords(page, 'Undo'))) wrong.push('Undo after Add route did nothing');
            else if (!(await add.evaluate((e) => new Promise((done) => { const end = Date.now() + 2000; const look = () => (e === document.activeElement || Date.now() > end ? done(e === document.activeElement) : requestAnimationFrame(look)); look(); })).catch(() => false))) wrong.push(`after Undo of Add route, focus on the new route's row, focus was on ${await page.evaluate(() => (document.activeElement === document.body ? 'the page' : document.activeElement?.textContent ?? 'nothing'))}, not "Add route"`);
          }
        }
        record('2.4.3', !wrong.length, wrong.length ? wrong.join('; ') : 'Enter on "Add route", in a project with no route, adds Route 1 and moves focus to its row, chosen, in the route list, never to the page; Tab from there meets "Add point"');
      },
    },
    {
      // 3.2.4 (CORE-12 stage 3, hand-over 266's finding 9): one look for every section heading. In the shell the lists'
      // h3s ("Routes", "Points", stage 1's) and the scene panel's ("Background", "Timing", "Video export") are the same
      // kind of heading, so each of the panel's is drawn at the lists' size, weight, line height and top margin. A
      // planted fault (the panel's heading left at Carbon's h3) turns it red alone.
      name: 'panel-headings-look',
      method: 'j-routes',
      rows: ['3.2.4'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const look = (sel) => page.locator(sel).evaluateAll((all) => all.map((h) => { const c = getComputedStyle(h); return { text: h.textContent, look: [c.fontSize, c.fontWeight, c.lineHeight, c.marginTop].join(' ') }; }));
        const lists = await look('h3.rp-list-heading');
        const panel = await look('h3.panel__heading');
        const wrong = [];
        if (!lists.length || panel.length !== 3) wrong.push(`the shell showed ${lists.length} list heading(s) and ${panel.length} panel heading(s), not at least one and three`);
        else for (const h of panel) if (h.look !== lists[0].look) wrong.push(`"${h.text}" is drawn ${h.look} (size, weight, line height, top margin), and "${lists[0].text}" ${lists[0].look}`);
        record('3.2.4', !wrong.length, wrong.length ? wrong.join('; ') : `the scene panel's three section headings are drawn as the lists' headings are (${lists[0].look}: size, weight, line height, top margin)`);
      },
    },
    {
      // 4.1.3 (CORE-12 stage 3, hand-over 266's finding 5): Carbon's counter spans. Each number field (Carbon's
      // `TextInput`) draws an empty `<span role="alert" aria-live="assertive">`; the journeys leave those out of what
      // they call an alert (ALERT), so this journey holds them to that: in the shell there is one in each text field's
      // own wrapper and nowhere else, each empty and with no child; after a refusal (Width cleared, then Enter) the
      // field is marked invalid, its error text is shown and tied to it (Carbon's aria-errormessage), every span is still
      // empty, and no alert shows, so the refusal is said once, by the field. A planted fault (the field's error
      // drawn as an alert) turns it red alone.
      name: 'field-counter-alerts-stay-empty',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        const spans = () => page.locator(COUNTER_ALERT).evaluateAll((all) => all.map((e) => ({ own: !!e.closest('.cds--text-input__field-wrapper')?.querySelector('input.cds--text-input'), text: e.textContent, children: e.childNodes.length })));
        const fields = await page.locator('input.cds--text-input').count();
        const atRest = await spans();
        if (!fields || atRest.length !== fields || atRest.some((s) => !s.own)) wrong.push(`the shell showed ${fields} text field(s) and ${atRest.length} counter span(s), ${atRest.filter((s) => s.own).length} in a field's own wrapper: not one for each field`);
        if (atRest.some((s) => s.text !== '' || s.children)) wrong.push(`at rest the counter spans read ${JSON.stringify(atRest.map((s) => s.text))}, not empty`);
        const width = page.locator('#export-width');
        await width.fill('');
        await page.keyboard.press('Enter');
        const refused = await page.waitForFunction(() => document.getElementById('export-width')?.getAttribute('aria-invalid') === 'true', null, { timeout: 2000 }).then(() => true, () => false);
        const error = await width.evaluate((e) => `${e.getAttribute('aria-errormessage') ?? ''} ${e.getAttribute('aria-describedby') ?? ''}`.split(' ').filter(Boolean).map((id) => document.getElementById(id)).filter((d) => d && d.getBoundingClientRect().height > 0).map((d) => d.textContent.trim()).join(' '));
        if (!refused || !error) wrong.push(`Width cleared and Enter pressed: the field ${refused ? 'was' : 'was not'} marked invalid and its tied, shown error read ${JSON.stringify(error)}`);
        const after = await spans();
        if (after.length !== atRest.length || after.some((s) => s.text !== '' || s.children)) wrong.push(`after the refusal the counter spans read ${JSON.stringify(after.map((s) => s.text))}, not empty`);
        const shown = await alerts(page).count();
        if (shown) wrong.push(`${shown} alert(s) showed after the field's refusal: its error is the field's own, read with it, and is said once`);
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `Carbon's ${atRest.length} counter spans stand one in each text field's own wrapper, empty at rest and empty after a refusal; Width's refusal is its own error text, shown and tied to it by aria-errormessage or aria-describedby (${JSON.stringify(error)}), and no alert shows`);
      },
    },
    {
      // 3.3.2 (CORE-12 stage 3, FINDING-266, option A): the kit's switch has a visible label, shown and tied to it,
      // which reads its name and no more. Where its state word stands (2.5.3) and its ring of keyboard focus (2.4.13)
      // are read too and fail 3.3.2, but claim nothing for 2.5.3 or 2.4.13: the catalogue lists only a snapshot for
      // 2.5.3 and only the focus method for 2.4.13, each of which reads the declared states and no moment a journey
      // makes, and tools/a11y-run.mjs refuses a journey that claims them. In the shell, in normal colours
      // and forced, "Show image": the visible text of its `<label>` is "Show image" and no more, which is its name; it
      // is a switch, on; its state word "On" is shown, hidden from a screen reader, outside the label, 8 px to the
      // right of the track and on the track's line, inside the box that takes the press (the look Carbon's own words
      // had), and Carbon's own are empty. Focused by keyboard, a 2 px solid ring is round the whole switch, the box
      // that has focus. Space turns it off ("Off" shown, aria-checked false) and Space again on. Help's switch,
      // "Single-key shortcuts", is the same part: its label reads its name alone and its "On" stands outside it.
      // Two planted faults (Carbon's words left in the label; no ring round the switch) each turn it red alone.
      // That the label is seen is held by two checks: its innerText, which a label hidden by `visibility` or
      // `display` fails, and seenLabel, which alone fails a label faded to nothing or clipped to a pixel (a third
      // planted fault, the label's words at opacity 0, turns the journey red by that check and no other).
      name: 'switch-state-words-and-ring',
      method: 'j-forms',
      rows: ['3.3.2'],
      run: async ({ page, open, record }) => {
        const words = [];
        const ring = [];
        const read = (sel) => page.locator(sel).evaluate((b) => {
          const around = b.closest('.rp-switch');
          const label = document.getElementById(b.getAttribute('aria-labelledby') ?? '');
          const state = around?.querySelector('.rp-switch__state') ?? null;
          const track = around?.querySelector('.cds--toggle__switch')?.getBoundingClientRect();
          const box = b.getBoundingClientRect();
          const at = state?.getBoundingClientRect();
          const look = around ? getComputedStyle(around) : null;
          const wide = around?.getBoundingClientRect();
          return {
            label: label?.innerText.trim() ?? null, checked: b.getAttribute('aria-checked'), carbons: around?.querySelector('.cds--toggle__text')?.textContent ?? null,
            state: state && { text: state.textContent, hidden: state.getAttribute('aria-hidden'), inLabel: !!label?.contains(state), shown: at.width > 0 && at.height > 0 && getComputedStyle(state).visibility === 'visible', gap: Math.round(at.left - track.right), offLine: Math.abs((at.top + at.bottom) / 2 - (track.top + track.bottom) / 2), inBox: at.left >= box.left - 1 && at.right <= box.right + 1 && at.top >= box.top - 1 && at.bottom <= box.bottom + 1 },
            ring: look && { style: look.outlineStyle, width: look.outlineWidth, sameBox: Math.abs(wide.left - box.left) <= 1 && Math.abs(wide.right - box.right) <= 1 && Math.abs(wide.top - box.top) <= 1 && Math.abs(wide.bottom - box.bottom) <= 1, focus: b.matches(':focus-visible') },
          };
        });
        // The switch's label as seen: the words of each run of its text that is drawn, the element that draws it not
        // hidden (visibility), not faded to nothing (its own opacity and every box's above it), and it and every box
        // up to the label over one pixel each way (Carbon's visually hidden is 1 px by 1 px). The label's innerText,
        // read above, does not see a label faded to nothing or clipped to a pixel.
        const seenLabel = (sel) => page.locator(sel).evaluate((b) => {
          const label = document.getElementById(b.getAttribute('aria-labelledby') ?? '');
          if (!label) return null;
          const seen = [], walk = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            const range = document.createRange();
            range.selectNodeContents(n);
            const r = range.getBoundingClientRect();
            let shown = getComputedStyle(n.parentElement).visibility === 'visible' && r.width > 1 && r.height > 1;
            for (let a = n.parentElement; a && shown; a = a.parentElement) {
              if (Number(getComputedStyle(a).opacity) === 0) shown = false;
              if (label.contains(a)) { const q = a.getBoundingClientRect(); if (q.width <= 1 || q.height <= 1) shown = false; }
            }
            if (shown) seen.push(n.textContent ?? '');
          }
          return seen.join('').replace(/\s+/g, ' ').trim();
        });
        const SHOW = '#background-show-image';
        for (const forced of [false, true]) {
          const where = forced ? 'with colours forced' : 'in normal colours';
          await page.emulateMedia({ forcedColors: forced ? 'active' : 'none' });
          await open('shell');
          const named = await page.getByRole('switch', { name: 'Show image', exact: true }).count();
          const rest = await read(SHOW);
          if (named !== 1 || rest.checked !== 'true') words.push(`${where}: ${named} switch(es) named exactly "Show image", aria-checked ${rest.checked}: not one, on`);
          if (rest.label !== 'Show image') words.push(`${where}: the label's visible text reads ${JSON.stringify(rest.label)}, not the name "Show image" alone`);
          // 3.3.2: the label is seen, with colours forced too (seenLabel, below `read`).
          const seen = await seenLabel(SHOW);
          if (seen !== 'Show image') words.push(`${where}: the switch's label, counting only the words that are seen, reads ${JSON.stringify(seen)}: not "Show image", shown`);
          if (rest.carbons !== '') words.push(`${where}: Carbon's own state words read ${JSON.stringify(rest.carbons)}, not empty`);
          const s = rest.state;
          if (!s || s.text !== 'On' || s.hidden !== 'true' || s.inLabel || !s.shown) words.push(`${where}: the state word read ${JSON.stringify(s)}: not "On", shown, aria-hidden and outside the label`);
          else if (s.gap !== 8 || s.offLine > 1 || !s.inBox) words.push(`${where}: "On" stood ${s.gap} px from the track, ${s.offLine} px off its line, ${s.inBox ? 'inside' : 'outside'} the box that takes the press: not 8 px, on the line, inside (the look Carbon's own words had)`);
          await page.locator(SHOW).focus();
          await page.keyboard.press('Tab');
          await page.keyboard.press('Shift+Tab');
          const focused = await read(SHOW);
          if (!focused.ring?.focus || focused.ring.style !== 'solid' || focused.ring.width !== '2px' || !focused.ring.sameBox) ring.push(`${where}: with keyboard focus on "Show image" the switch's own box read ${JSON.stringify(focused.ring)}: not a 2px solid ring round the box that has focus`);
          await page.keyboard.press('Space');
          const off = await read(SHOW);
          await page.keyboard.press('Space');
          const on = await read(SHOW);
          if (off.checked !== 'false' || off.state?.text !== 'Off' || on.checked !== 'true' || on.state?.text !== 'On') words.push(`${where}: Space, then Space again, read aria-checked ${off.checked} with ${JSON.stringify(off.state?.text)}, then ${on.checked} with ${JSON.stringify(on.state?.text)}: not false with "Off", then true with "On"`);
          if (off.label !== 'Show image') words.push(`${where}: turned off, the label's visible text reads ${JSON.stringify(off.label)}`);
        }
        await page.emulateMedia({ forcedColors: 'none' });
        await open('shell');
        await page.locator(HELP).click();
        const help = await page.locator(SWITCH).waitFor({ timeout: 3000 }).then(() => read(SWITCH), () => null);
        if (!help || help.label !== 'Single-key shortcuts' || help.state?.text !== 'On' || help.state.inLabel || help.carbons !== '') words.push(`Help's switch read ${JSON.stringify(help && { label: help.label, state: help.state, carbons: help.carbons })}: not the label "Single-key shortcuts" alone with "On" outside it`);
        record('3.3.2', !words.length && !ring.length, words.length || ring.length ? [...words, ...ring].join('; ') : ['the kit\'s switch: the visible text of its label is its name alone ("Show image"; in Help, "Single-key shortcuts"); its state word, "On" or "Off", is shown beside the track, 8 px from it and on its line, hidden from a screen reader and outside the label, in normal colours and forced; the switch says its own state (aria-checked), which Space changes', 'with keyboard focus on "Show image" a 2 px solid ring is drawn round the whole switch, the box that has focus and takes the press, in normal colours and forced'].join('; '));
      },
    },
    {
      // 2.1.1 (CORE-12 stage 3, hand-over 266's finding 4): each of the scene panel's nine controls is met by Tab down
      // the page, by its id, and Shift+Tab from the last meets each of the others in turn, by its id, back up to the
      // first (reach by the keyboard; what each key does on a control is keyboard-task's). Where each stands as it
      // takes focus is read too and fails 2.1.1, but claims nothing for 2.4.12: the catalogue lists only the focus
      // method for 2.4.12, which reads the declared states, and tools/a11y-run.mjs refuses a journey that claims it.
      // No panel control is left part under the window's edge by
      // the scroll its own focus makes. In the shell, at the run's own window, Tab from the top of the page to the
      // panel's last control, "Frames a second", then Shift+Tab back to its first: each of the panel's controls, as
      // it takes focus, lies whole inside the window with 4 px to spare at the top and the bottom, the room a ring
      // drawn outside it takes. (The browser scrolls by whole pixels: before the panel's scroll margin the control at
      // the fold kept a third of a pixel under it.) A planted fault (no scroll margin) turns it red alone.
      name: 'panel-focus-clear-of-the-fold',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const wrong = [];
        const met = new Set();
        const look = () => page.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return { id: e.id, top: r.top, bottom: r.bottom, high: innerHeight }; });
        const judge = (at, way) => {
          if (!/^(background|clock|export)-/.test(at.id)) return;
          met.add(at.id);
          if (at.top < 4 || at.bottom > at.high - 4) wrong.push(`${way}, #${at.id} took focus at ${at.top.toFixed(2)} to ${at.bottom.toFixed(2)} px in a window ${at.high} px high: not whole inside it with 4 px to spare`);
        };
        let at = { id: '' };
        for (let i = 0; i < 80 && at.id !== 'export-frame-rate'; i += 1) { await tab(); at = await look(); judge(at, 'by Tab'); }
        if (at.id !== 'export-frame-rate') wrong.push('Tab from the top of the page never met "Frames a second"');
        // 2.1.1: each of the nine met by Tab, by its id, not only how many.
        for (const id of PANEL_AT_REST) if (!met.has(id)) wrong.push(`Tab from the top of the page to "Frames a second" never met #${id}`);
        const back = [];
        for (let i = 0; i < 20 && at.id !== 'background-show-image'; i += 1) { await tab(true); at = await look(); judge(at, 'by Shift+Tab'); back.push(at.id); }
        // 2.1.1: each step back by Shift+Tab, by its id: from "Frames a second" the other eight in turn.
        const steps = [...PANEL_AT_REST].reverse().slice(1);
        if (JSON.stringify(back) !== JSON.stringify(steps)) wrong.push(`Shift+Tab from "Frames a second" met ${JSON.stringify(back)}, not the panel's other controls in turn back to its first, ${JSON.stringify(steps)}`);
        if (met.size < 9) wrong.push(`${met.size} of the panel's controls took focus (${[...met].join(', ')}), not its nine`);
        record('2.1.1', !wrong.length, wrong.length ? wrong.join('; ') : `each of the scene panel's ${met.size} controls is met by Tab down the page, and Shift+Tab from the last meets each of the others in turn back to the first; each, taking focus by Tab down the page and by Shift+Tab back, lies whole inside the window with 4 px to spare at its top and bottom`);
      },
    },
    {
      // 2.4.3 (CORE-12 stage 3, hand-over 266's finding 7): the Fixed length field's hand-over. The field is shown only
      // while the scene's length is fixed, so it can go while it holds focus; then focus goes to "Scene length", the
      // control that says why, never to the page. With focus in the field no key of the editor's undoes the choice
      // (a typing field keeps every chord but Open project, as stage 1's rename field does: CORE-12.A14), so the one
      // way it goes under focus is another project opened under it. A project with a fixed length opened; Tab from
      // "Scene length" puts focus in the field, which reads the project's 1200000; Undo's chord there, with nothing
      // typed, leaves the field, its value, the choice and focus as they were; then Open project's chord and the
      // journeys' project, whose length is from content, chosen: no question is asked (nothing was changed), the field
      // goes, focus is on "Scene length", which reads "From content", and Tab from there meets "Hold at start". A
      // planted fault (no hand-over as the field goes) turns it red alone.
      // The scene panel's ten targets are measured here too (hand-over 266's finding 1; the owner's answer to
      // FINDING-264, 8 Dec 2026, "Kit asks for large size (Recommended)") and fail 2.4.3, but claim nothing for 2.5.5:
      // the catalogue lists only the target-size method for 2.5.5, which reads the declared states (the shell at rest,
      // where the Fixed length field is not shown), and tools/a11y-run.mjs refuses a journey that claims it. This is
      // the journey that opens a project with a fixed length, so all ten are there: the switch "Show image", the
      // sliders "Tint" and "Zoom", the choice "Scene length", the field "Fixed length", the sliders "Hold at start"
      // and "Hold at end", the fields "Width" and "Height" and the slider "Frames a second". With that project
      // open, at the run's own window and at 320 px wide, each brought into view: the panel's sections hold those
      // ten targets and no other, each one's own box is 44 px or more both ways, and a press at its centre lands on
      // it. A planted fault (the kit's field at Carbon's default size, 40 px) turns it red alone.
      name: 'fixed-length-hand-over',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const wrong = [];
        const FIELD = '#clock-fixed-length';
        const LENGTH = '#clock-length';
        const at = () => page.evaluate(([f, l]) => ({ focus: document.activeElement?.id || document.activeElement?.tagName || 'nothing', field: document.querySelector(f)?.value ?? null, length: document.querySelector(l)?.value ?? null }), [FIELD, LENGTH]);
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) wrong.push('the project with a fixed length did not open');
        // 2.5.5, held here with no row of its own (the comment over this journey): the panel's ten targets, the Fixed
        // length field among them, measured before the hand-over is walked.
        const TEN = ['background-show-image', 'background-tint', 'background-zoom', 'clock-length', 'clock-fixed-length', 'clock-hold-at-start', 'clock-hold-at-end', 'export-width', 'export-height', 'export-frame-rate'];
        const TARGET = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=option], [role=slider], [role=spinbutton], [role=combobox], [tabindex]:not([tabindex="-1"])';
        const window0 = page.viewportSize();
        const read = [];
        for (const wide of [window0.width, 320]) {
          await page.setViewportSize({ width: wide, height: window0.height });
          await twoFrames(page);
          const met = await page.evaluate((sel) => [...document.querySelectorAll('.panel__section')].flatMap((s) => [...s.querySelectorAll(sel)]).map((e) => {
            e.scrollIntoView({ block: 'center' });
            const r = e.getBoundingClientRect();
            const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return { id: e.id || e.tagName.toLowerCase(), w: r.width, h: r.height, pressed: hit === e || e.contains(hit) };
          }), TARGET);
          const where = `at ${wide} px wide`;
          if (JSON.stringify(met.map((t) => t.id)) !== JSON.stringify(TEN)) wrong.push(`${where} the panel's sections held the targets ${JSON.stringify(met.map((t) => t.id))}, not the ten this journey knows, in reading order`);
          for (const t of met) {
            if (t.w < 44 || t.h < 44) wrong.push(`${where} #${t.id} is ${t.w.toFixed(2)} by ${t.h.toFixed(2)} px: under 44 px`);
            if (!t.pressed) wrong.push(`${where} a press at the centre of #${t.id} lands on something else`);
          }
          const least = met.reduce((a, b) => (Math.min(b.w, b.h) < Math.min(a.w, a.h) ? b : a), met[0]);
          if (least) read.push(`${where} the smallest #${least.id}, ${Math.round(least.w)} by ${Math.round(least.h)} px`);
        }
        await page.setViewportSize(window0);
        await page.locator(LENGTH).focus();
        await tab();
        const inField = await at();
        if (inField.focus !== 'clock-fixed-length' || inField.field !== String(LONG_MS) || inField.length !== 'fixed') wrong.push(`Tab from "Scene length" read ${JSON.stringify(inField)}: not focus in the Fixed length field, reading ${LONG_MS}, with the length fixed`);
        await page.keyboard.press(UNDO);
        await twoFrames(page);
        const undone = await at();
        if (JSON.stringify(undone) !== JSON.stringify(inField)) wrong.push(`Undo's chord in the field, with nothing typed, read ${JSON.stringify(undone)}: the field keeps every chord but Open project, so nothing should have changed`);
        const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).then((c) => c, () => null);
        await page.keyboard.press(OPEN_KEY);
        const c = await chooser;
        if (!c) wrong.push('Open project\'s chord, pressed in the field, opened no file chooser');
        else {
          await c.setFiles(await projectFile());
          const gone = await page.waitForFunction((f) => !document.querySelector(f), FIELD, { timeout: 6000 }).then(() => true, () => false);
          const asked = await page.getByRole('dialog', { name: 'Replace your route?' }).count();
          if (!gone || asked) wrong.push(`with the journeys' project chosen the Fixed length field ${gone ? 'went' : 'stayed'} and ${asked} question(s) showed: not gone, unasked`);
          const after = await at();
          if (after.focus !== 'clock-length' || after.length !== 'from content') wrong.push(`as the field went, focus was on "${after.focus}" and "Scene length" read ${JSON.stringify(after.length)}: not on "Scene length", reading "from content"`);
          await tab();
          const next = await at();
          if (next.focus !== 'clock-hold-at-start') wrong.push(`Tab from there met "${next.focus}", not "Hold at start"`);
        }
        record('2.4.3', !wrong.length, wrong.length ? wrong.join('; ') : `with focus in the Fixed length field (${LONG_MS}), Undo's chord with nothing typed changes nothing, the field's own as in any typing field; another project, its length from content, opened under it by Open project's chord takes the field away and focus goes to "Scene length", never to the page; Tab from there meets "Hold at start"; the panel's ten targets, the Fixed length field shown, are each 44 px or more both ways and take a press at their centre: ${read.join('; ')}`);
      },
    },
    {
      // 3.3.1 (CORE-12 stage 3, FINDING-270, option A): a refusal in the scene panel's number fields and its choice
      // is marked on its control and described in words shown under it, and those words can be read. Not the whole
      // panel's: the switch "Show image", refused as the choice is here, stays as it was and showed no words at all
      // (FINDING-271, a fault of the kit's switch, since mended): it is panel-switch-refusal-shown's, not covered here.
      // The words' ink is measured too and fails 3.3.1,
      // but claims nothing for 1.4.6: the catalogue lists only axe and the contrast method for it, neither of which
      // meets a refused control (no declared state shows one), and tools/a11y-run.mjs refuses a journey that claims
      // it. A project with a fixed length opened, so the panel's three number fields are shown, "Fixed length
      // (milliseconds)", "Width (pixels)" and "Height (pixels)"; the panel's sections hold those three typing fields
      // and no other. In each, the whole number past its lower end is typed and entered: the field is marked
      // aria-invalid and the element its aria-errormessage names shows the range's words under it. The colour the
      // page computes for those words, over the background colours of the boxes they stand in (INK; here the page's
      // white), is at 7:1 or more, and their glyphs are filled with that colour and no other
      // (-webkit-text-fill-color), in normal colours. With colours forced, in a light and a dark system scheme, the
      // words are still shown, read the same, are at 7:1 on the forced background (forcedInk) and their colour is the
      // system's own text colour, CanvasText as the page reads it in that scheme, not a colour of the page's. Escape
      // then gives the field the value it held, with no error, before the next is tried. Each field is measured
      // itself. The choice "Scene length" can be refused too, by a pick made while another change is held open: the
      // pointer is pressed and held on the slider "Tint" (a slider's drag holds its edit open), Tab twice meets
      // "Scene length", and "From content" is picked by the keyboard (ArrowUp, and where that opens the system's own
      // list, the letter F): the choice still reads "Fixed length", is marked aria-invalid, and the element its
      // aria-describedby names (Carbon's tie for a select) shows GESTURE_OPEN under it; those words are measured as
      // the fields' are, and the pointer let go. Not a reading of the pixels: a picture behind the words or a box
      // drawn over them is not seen, and with colours forced the glyphs' fill is not read (the page computes it from
      // the unforced colour there). Planted faults each turn it red alone: the fields' rule left out (Carbon's
      // #da1e28, 5.00:1, under 7:1 in normal colours); the rule on one field only; the rule keeping its own colour
      // with colours forced (forced-color-adjust: none); the words filled with another colour than the one measured;
      // the choice's rule left out.
      name: 'panel-field-error-ink',
      method: 'j-forms',
      rows: ['3.3.1'],
      run: async ({ page, open, record, tab, pointer }) => {
        await open('shell');
        const wrong = [], read = [];
        const GESTURE_OPEN = 'Another change is in progress. Finish it, then try again.';
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) wrong.push('the project with a fixed length did not open');
        const fields = PANEL.filter((s) => s.kind === 'field');
        const typing = await page.locator('.panel__section input:not([type=range]):not([type=hidden])').evaluateAll((all) => all.map((e) => e.id));
        if (JSON.stringify(typing) !== JSON.stringify(fields.map((s) => s.id))) wrong.push(`the panel's sections held the typing fields ${JSON.stringify(typing)}, not the three this journey measures, ${JSON.stringify(fields.map((s) => s.id))}`);
        // The error's words with colours forced, in a light and then a dark system scheme, the page's media put back
        // after (as forcedInk does): whether they are shown, what they read, their ink, and the system's text colour
        // there, read from a bare span coloured CanvasText, put on the page and taken off again in the one reading.
        const forcedWords = async (what, words, range) => {
          const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
          const short = [], seen = [];
          try {
            for (const scheme of ['light', 'dark']) {
              await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
              const m = (await words.count()) ? await words.first().evaluate((e) => {
                const probe = document.createElement('span');
                probe.style.color = 'CanvasText';
                document.body.append(probe);
                const system = getComputedStyle(probe).color;
                probe.remove();
                const r = e.getBoundingClientRect(), c = getComputedStyle(e);
                return { shown: r.width > 1 && r.height > 1 && c.visibility !== 'hidden', text: (e.textContent ?? '').replace(/\s+/g, ' ').trim(), ink: c.color, system };
              }) : null;
              if (!m || !m.shown || m.text !== range) short.push(`with colours forced (${scheme}), ${what} read ${JSON.stringify(m)}: not shown, reading ${JSON.stringify(range)}`);
              else if (m.ink !== m.system) short.push(`with colours forced (${scheme}), ${what} is drawn in ${m.ink}, not the system's text colour, ${m.system}`);
              else seen.push(`forced ${scheme}: in the system's text colour, ${m.system}`);
            }
          } finally {
            await page.emulateMedia({ forcedColors: 'none', colorScheme: dark ? 'dark' : 'light' });
          }
          return { short, seen };
        };
        // Refusal words, shown and reading `text`, measured: the computed colour at 7:1 (inkChecks), the glyphs
        // filled with that colour and no other, then with colours forced (forcedInk, forcedWords).
        const measure = async (what, words, text) => {
          const ink = await inkChecks([[what, words, null, 7]]);
          const drawn = await words.first().evaluate((e) => { const c = getComputedStyle(e); return { colour: c.color, fill: c.getPropertyValue('-webkit-text-fill-color') }; });
          const fill = drawn.fill === drawn.colour ? [] : [`${what} has its glyphs filled with ${drawn.fill || 'no colour the page gives'} (-webkit-text-fill-color), not with its colour, ${drawn.colour}, the one measured: the words are drawn in another colour`];
          const forced = await forcedInk(page, [[what, words, null, 7]]);
          const system = await forcedWords(what, words, text);
          wrong.push(...ink.short, ...fill, ...forced.short, ...system.short);
          read.push(`${ink.read.join(', ')} in normal colours${fill.length ? '' : `, the glyphs filled with it (${drawn.fill})`}; ${forced.read.join('; ')}; ${system.seen.join('; ')}`);
        };
        for (const s of fields) {
          if (!typing.includes(s.id)) { wrong.push(`the field "${s.label}" is not on the page, so its error's ink was not measured`); continue; }
          const held = (await fieldReads(page, s.id))?.value;
          await typeOver(page, s.id, s.past[0]);
          await page.keyboard.press('Enter');
          const got = await fieldReads(page, s.id);
          if (!got?.invalid || !got.tied || got.error !== s.range || !got.under) { wrong.push(`${JSON.stringify(s.past[0])} entered in "${s.label}" read ${JSON.stringify(got)}: not marked aria-invalid with ${JSON.stringify(s.range)} shown under it by the element its aria-errormessage names, so the words' ink was not measured`); continue; }
          await measure(`the error under "${s.label}"`, page.locator(`[id="${got.tied}"]`), s.range);
          await page.keyboard.press('Escape');
          const back = await fieldReads(page, s.id);
          if (!back || back.value !== held || back.invalid || back.error) wrong.push(`Escape after the refusal in "${s.label}" read ${JSON.stringify(back)}: not the value it held, ${JSON.stringify(held)}, with no error`);
        }
        // The choice, refused by a pick made while a slider's drag is held (the comment over this journey).
        const LENGTH = PANEL.find((s) => s.kind === 'choice');
        const choiceReads = () => page.evaluate(([id, text]) => {
          const e = document.getElementById(id);
          if (!e) return null;
          const box = e.getBoundingClientRect();
          const tied = (e.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).filter((i) => { const x = document.getElementById(i), r = x?.getBoundingClientRect(); return !!x && r.width > 1 && r.height > 1 && getComputedStyle(x).visibility !== 'hidden' && (x.textContent ?? '').replace(/\s+/g, ' ').trim() === text && r.top >= box.bottom - 1; });
          return { value: e.value, invalid: e.getAttribute('aria-invalid') === 'true', describedBy: e.getAttribute('aria-describedby'), tied: tied[0] ?? null, focus: document.activeElement === e };
        }, [LENGTH.id, GESTURE_OPEN]);
        const tint = page.locator('#background-tint');
        await tint.scrollIntoViewIfNeeded();
        const press = await centreOf(tint);
        await pointer.down(press.x, press.y);
        try {
          await tab();
          await tab();
          if (!(await focusOn(page, `#${LENGTH.id}`))) wrong.push(`with the pointer held on "Tint", Tab twice met ${await named(page.locator(':focus')).catch(() => 'nothing')}, not "${LENGTH.label}"`);
          else {
            await page.keyboard.press('ArrowUp');
            if (!(await choiceReads())?.invalid) await page.keyboard.press('f');
            const got = await choiceReads();
            if (!got || got.value !== 'fixed' || !got.invalid || !got.tied || !got.focus) wrong.push(`"From content" picked in "${LENGTH.label}" by the keyboard while the pointer was held on "Tint" read ${JSON.stringify(got)}: not still "fixed", marked aria-invalid, with ${JSON.stringify(GESTURE_OPEN)} shown under it by an element its aria-describedby names, and focus kept, so the words' ink was not measured`);
            else await measure(`the error under "${LENGTH.label}"`, page.locator(`[id="${got.tied}"]`), GESTURE_OPEN);
          }
        } finally {
          await pointer.up();
        }
        record('3.3.1', !wrong.length, wrong.length ? wrong.join('; ') : `a refused value in each of the scene panel's three number fields, and a pick refused in "${LENGTH.label}" while a slider's drag is held, is marked on its control (aria-invalid) and described in words shown under it, which Escape takes away from a field with its held value back; the colour computed for the words is at 7:1 or more on what stands behind them in normal colours, and with colours forced, light and dark, they are still shown, at 7:1, in the system's own text colour (the switch's refusal, FINDING-271, is panel-switch-refusal-shown's, not covered here): ${read.join(' | ')}`);
      },
    },
    {
      // 3.3.1 (CORE-12 stage 3, FINDING-269, option A; the owner's answer, 8 Dec 2026, "Drop it on open
      // (Recommended)"): text typed in one of the scene panel's number fields, and a refusal shown for it, are for the
      // project they were typed for. When another project is opened under the field they are given up, as Escape gives
      // them up: the field shows the opened project's value, leaving it enters nothing, and the open is said as any
      // open is, with focus left where it was. Before, the text stayed, read as the opened project's, and leaving the
      // field entered it into that project.
      // Two projects with a fixed length, so the panel's three number fields are shown under both: the long one
      // (1200000 ms, 1920 by 1080) and the same with each of the three values another (3000 ms, 1280 by 720). Each
      // field is walked itself, twice, with focus in it and Open project's chord pressed there (a typing field keeps
      // every chord but that one: CORE-12.A14). (1) 1500 typed and not entered, a value every one of the fields takes
      // and neither project holds; the project that is open chosen again (a copy: the field's value is the very one
      // held before, so nothing but the opening tells the page to draw it again). (2) "abc" entered, refused: the
      // field is marked aria-invalid and NOT_A_NUMBER is shown under it by the element its aria-errormessage names;
      // then the other project chosen. After each open: no question is asked (nothing was changed); all three fields
      // read the opened project's values, none marked, none with words under it; Tab meets the control after the
      // field, and the three still read the same; then, focus taken off, Undo's chord, and the status region is waited
      // empty: it said "Project opened" and nothing after (an entry undone says "Undo"), and the three fields still
      // read the same. (3) The path with focus elsewhere: in each field the whole number past its upper end typed and
      // Tab pressed, so leaving refuses it with the range's words and keeps the text; with all three so marked, the
      // first project chosen by the button "Open project": no question, all three read its values, unmarked, and
      // Undo's chord again finds nothing.
      // 3.3.1 is what it claims, earned at (2) and (3): each refusal is marked and worded where it is made, and no
      // mark or words of a project that is gone stand on a field of the one opened, which would name as in error an
      // item that is not. Walk (1) has no error in it: what the fields read there, that leaving enters nothing and
      // that Undo finds nothing fail 3.3.1 too, having no row of their own.
      // The status region and focus are read at each open and fail 3.3.1, but claim nothing for 4.1.3: the region,
      // quiet before the open, said "Project opened" and nothing else by the time it was read, and focus was where it
      // was, in the field (or on "Open project" in (3)). The catalogue does list this method for 4.1.3, but no fault
      // of this finding can turn the saying red (a stale entry says nothing until Undo); only the focus has a plant,
      // so as evidence of status messages it is too thin to be credited (fields-and-status holds 4.1.3).
      // Not covered: New project and a recovered project, which the page does not offer yet; a project the page
      // refuses to open, which replaces nothing (walked: the text stays, as it should); and that an edit, an Undo and
      // a Redo elsewhere keep the text (unit tests hold it: ScenePanel.test.ts, controls.test.ts; a fault there, each
      // step taken for an opening, leaves this journey green). Planted faults each turn it red alone: the rule out of
      // the kit's field; the field not drawn again at an opening (red at (1) only, where the value is the same); one
      // field's setting naming no opening (red for that field alone); the field made anew at each opening (the text
      // goes, and focus with it: red on the focus alone).
      name: 'panel-field-text-on-open',
      method: 'j-forms',
      rows: ['3.3.1'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const wrong = [], status = [];
        const fields = PANEL.filter((s) => s.kind === 'field');
        const TYPED = '1500';
        const AFTER = { 'clock-fixed-length': 'clock-hold-at-start', 'export-width': 'export-height', 'export-height': 'export-frame-rate' };
        const long = await projectFile(undefined, false, true);
        // The other project: the long one at 1280 by 720, its fixed length made 3000 in the saved text (one
        // replacement, which throws if the words have moved), zipped again as projectFile zips.
        const zipped = await projectFile(undefined, false, true, { width: 1280, height: 720 });
        const zip = await process.getBuiltinModule('node:module').createRequire(`${process.env.A11Y_ROOT || process.cwd()}/package.json`)('jszip').loadAsync(zipped.buffer);
        const saved = await zip.file('project.json').async('string');
        const was = `"fixedLengthMs":${LONG_MS},`;
        if (saved.split(was).length !== 2) throw new Error(`the long project no longer reads ${was} once`);
        zip.file('project.json', saved.replace(was, '"fixedLengthMs":3000,'));
        const LONG = { name: 'the long project', file: long, values: { 'clock-fixed-length': String(LONG_MS), 'export-width': '1920', 'export-height': '1080' } };
        const OTHER = { name: 'the other project', file: { ...zipped, name: 'other.zip', buffer: await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }) }, values: { 'clock-fixed-length': '3000', 'export-width': '1280', 'export-height': '720' } };
        for (const s of fields) if (LONG.values[s.id] === TYPED || OTHER.values[s.id] === TYPED || LONG.values[s.id] === OTHER.values[s.id]) throw new Error(`"${s.label}" must hold a different value in each project, neither of them ${TYPED}`);
        if (!(await choose(page, LONG.file)) || !(await saysOpened(page))) wrong.push('the project with a fixed length did not open');
        const typing = await page.locator('.panel__section input:not([type=range]):not([type=hidden])').evaluateAll((all) => all.map((e) => e.id));
        if (JSON.stringify(typing) !== JSON.stringify(fields.map((s) => s.id))) wrong.push(`the panel's sections held the typing fields ${JSON.stringify(typing)}, not the three this journey walks, ${JSON.stringify(fields.map((s) => s.id))}`);
        const heard = await hear(page);
        const focused = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName || 'nothing');
        // Each of the three fields as the page draws it, against `project`'s values: its text, no mark, no words.
        const reads = async (project, when) => {
          for (const s of fields) {
            const got = await fieldReads(page, s.id);
            if (!got || got.value !== project.values[s.id] || got.invalid || got.error) wrong.push(`${when}, "${s.label}" read ${JSON.stringify(got && { value: got.value, invalid: got.invalid, error: got.error })}: not ${project.name}'s ${project.values[s.id]}, unmarked, with no words under it`);
          }
        };
        // `press` opens `project` (false if no chooser opened); the status region is quiet before it, so its "Project
        // opened" is written at once and is new. Then the status and focus (no row of their own), and the fields.
        const opens = async (project, press, focusWanted, when) => {
          if (!(await quiet(page))) status.push(`before ${when} the status region did not empty`);
          const from = (await heard()).length;
          if (!(await press(project.file))) { wrong.push(`${when}: no file chooser opened`); return null; }
          const said = await saysOpened(page);
          await twoFrames(page);
          const asked = await page.getByRole('dialog', { name: 'Replace your route?' }).count();
          if (asked) wrong.push(`${when}, "Replace your route?" was asked: something had been changed`);
          const words = (await heard()).slice(from), focus = await focused();
          if (!said || JSON.stringify(words) !== JSON.stringify([OPENED])) status.push(`${when}, the status region said ${JSON.stringify(words)}, not "${OPENED}" alone`);
          if (focus !== focusWanted) status.push(`${when}, focus was on "${focus}", not left on "${focusWanted}"`);
          await reads(project, when);
          return { from, focus };
        };
        // Focus taken off, Undo's chord, the status region waited empty: nothing was said after "Project opened", so
        // no entry was made and none undone; the fields as they were.
        const undoFindsNothing = async (project, from, when) => {
          await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
          await page.keyboard.press(UNDO);
          if (!(await quiet(page))) wrong.push(`${when}, after Undo's chord the status region did not empty`);
          const words = (await heard()).slice(from);
          if (JSON.stringify(words) !== JSON.stringify([OPENED])) wrong.push(`${when}, with the field left and Undo's chord pressed, the status region had said ${JSON.stringify(words)}: more than "${OPENED}", so an entry was made of text typed for the project that is gone`);
          await reads(project, `${when}, after Undo's chord`);
        };
        const byChord = async (file) => {
          const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).then((c) => c, () => null);
          await page.keyboard.press(OPEN_KEY);
          const c = await chooser;
          if (c) await c.setFiles(file);
          return c !== null;
        };
        // After an open under the field: Tab leaves it for the control after it, and nothing is entered.
        const leaves = async (s, project, at, when) => {
          if (!at) return;
          if (at.focus === s.id) {
            await tab();
            const next = await focused();
            if (next !== AFTER[s.id]) wrong.push(`${when}, Tab from "${s.label}" met "${next}", not "${AFTER[s.id]}"`);
          }
          await twoFrames(page);
          await reads(project, `${when}, the field left`);
          await undoFindsNothing(project, at.from, when);
        };
        let now = LONG;
        for (const s of fields) {
          if (!typing.includes(s.id)) { wrong.push(`the field "${s.label}" is not on the page, so it was not walked`); continue; }
          // (1) Text typed and not entered; the project that is open chosen again under it.
          await typeOver(page, s.id, TYPED);
          const typed = await fieldReads(page, s.id);
          if (!typed?.focus || typed.value !== TYPED || typed.invalid) wrong.push(`${TYPED} typed in "${s.label}" read ${JSON.stringify(typed)}: not that text, unmarked, with focus in the field`);
          let when = `with ${TYPED} typed in "${s.label}" and ${now.name} opened again under it by Open project's chord`;
          await leaves(s, now, await opens(now, byChord, s.id, when), when);
          // (2) Text entered and refused; the other project chosen under it.
          await typeOver(page, s.id, 'abc');
          await page.keyboard.press('Enter');
          const refused = await fieldReads(page, s.id);
          if (!refused?.focus || refused.value !== 'abc' || !refused.invalid || !refused.tied || refused.error !== NOT_A_NUMBER || !refused.under) wrong.push(`"abc" entered in "${s.label}" read ${JSON.stringify(refused)}: not kept, marked aria-invalid, with ${JSON.stringify(NOT_A_NUMBER)} shown under it by the element its aria-errormessage names, and focus in the field`);
          now = now === LONG ? OTHER : LONG;
          when = `with "abc" refused in "${s.label}" and ${now.name} opened under it by Open project's chord`;
          await leaves(s, now, await opens(now, byChord, s.id, when), when);
        }
        // (3) Focus elsewhere: each field left with a value past its range, refused and kept; then the button.
        for (const s of fields) {
          if (!typing.includes(s.id)) continue;
          await typeOver(page, s.id, s.past[1]);
          await tab();
          // CORE-12 stage 3 (FINDING-270's second point): each refusal is now said in the status region and held there
          // for the queue's 2 s, so three in a row outlast `opens`'s wait for quiet; each saying is let end here, so
          // the region is quiet before the open, as before (panel-field-error-announced hears the saying itself).
          await quiet(page);
        }
        for (const s of fields) {
          const got = await fieldReads(page, s.id);
          if (!got || got.value !== s.past[1] || !got.invalid || !got.tied || got.error !== s.range || !got.under) wrong.push(`${s.past[1]} typed in "${s.label}" and the field left read ${JSON.stringify(got)}: not kept, marked aria-invalid, with ${JSON.stringify(s.range)} shown under it by the element its aria-errormessage names`);
        }
        const from = now;
        now = now === LONG ? OTHER : LONG;
        const when = `with a value past its range refused in each field of ${from.name} and ${now.name} opened by the button`;
        const at = await opens(now, (file) => choose(page, file), OPEN.slice(1), when);
        if (at) await undoFindsNothing(now, at.from, when);
        wrong.push(...status);
        record('3.3.1', !wrong.length, wrong.length ? wrong.join('; ') : `in each of the scene panel's three number fields, ${TYPED} typed and not entered, and "abc" entered and refused (marked aria-invalid, ${JSON.stringify(NOT_A_NUMBER)} under it), is given up when another project is opened under the field by Open project's chord, the same project again or one with other values: no question is asked, the three fields read the opened project's values, none marked and none with words under it, Tab leaves the field for the control after it and enters nothing, and Undo's chord then finds nothing; so too with focus elsewhere: a value past its range, refused in each field as it was left (the range's words under it), goes from all three when a project is opened by the button; held with no row of its own: at each of the seven opens the status region, quiet before it, said "${OPENED}" and nothing else, and focus was left where it was, in the field for Open project's chord, on "Open project" for the button`);
      },
    },
    {
      // 2.5.2 and 2.5.7 (CORE-12 stage 3): the scene panel's ten controls by the pointer, each by its id, each walked as
      // panelPointer says (the pointer journey of each kind, and what each was found to do, in its comment): the nine
      // at rest on a fresh shell each, then the tenth, Fixed length, with a project whose length is fixed (its open a
      // press on "Open project" with the mouse, as the other journeys' opens). pointer-cancellation meets the nine
      // among the shell's controls and leaves them to this journey. 2.5.2: the switch acts on the up only and one Undo
      // turns it back; the three number fields change nothing by a press; the choice is reached by a press (focus on
      // it) and changed by none, its list and a choice in it being the browser's own and not driven, so no choice by
      // the pointer is claimed; each slider's press held and dragged is abandoned by Escape before the release with no
      // undo step, and a drag of its thumb released off it is one undo step (both remedies keys, as the timeline's).
      // 2.5.7: each of the five sliders, a drag of a thumb along a track, has a single-pointer way with the same
      // result, a whole press on its track at 70 %, no drag, within two pixels' worth of the drag's value there; its
      // keys are keyboard-task's and are not credited here. Planted faults each turn one row red alone: the switch
      // turned on the down (2.5.2), one slider's track press doing nothing (2.5.7, that slider alone), one field
      // committing on the down (2.5.2, that field alone); the reviewer's R30 to R34 (PROBE-271/REVIEW-pointer.md).
      // Run under the mouse only: no tool runs the touch project today.
      name: 'panel-pointer',
      method: 'j-pointer',
      rows: ['2.5.2', '2.5.7'],
      run: async ({ page, open, record, pointer }) => {
        const problems = [], found = [], drags = new Map();
        const walk = async (id, where) => {
          const name = await named(page.locator(`#${id}`));
          const walked = await panelPointer(page, pointer, id, () => open('shell'));
          if (walked.bad.length) problems.push(`${name}: ${walked.bad.join('; ')}`);
          else found.push(`${name}${where} (${walked.done})`);
          if (walked.drag) drags.set(id, { name, ...walked.drag });
        };
        for (const id of PANEL_AT_REST) {
          await open('shell');
          if (!(await page.locator(`#${id}`).isVisible())) { problems.push(`#${id} is not shown in the shell`); continue; }
          await walk(id, '');
        }
        const fixedId = PANEL.find((s) => s.fixed).id;
        await open('shell');
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) problems.push(`the project with a fixed length did not open, so #${fixedId} was not walked`);
        else await walk(fixedId, ', shown with a fixed length');
        const dragWrong = PANEL_SLIDERS.map((id) => (!drags.has(id) ? `#${id}: not walked` : drags.get(id).ok ? '' : `${drags.get(id).name}: ${drags.get(id).text}`)).filter(Boolean);
        record('2.5.7', !dragWrong.length, dragWrong.length ? dragWrong.join('; ') : `the scene panel's five sliders, each a drag of its thumb along its track, each with a single-pointer way with the same result: ${PANEL_SLIDERS.map((id) => `${drags.get(id).name} (${drags.get(id).text})`).join('; ')}`);
        const ok = !problems.length && found.length === PANEL.length;
        record('2.5.2', ok, ok ? `the scene panel's ${found.length} controls, each by its id: ${found.join('; ')}` : problems.join('; ') || `${found.length} of the panel's ${PANEL.length} controls walked`);
      },
    },
    {
      // CORE-12 stage 3 (3.3.1, 4.1.3; FINDING-270's second point, the owner's "Announce it, as stage 1 does
      // (Recommended)"): a scene panel number field's refusal is described and said. A project with a fixed length
      // opened, so the panel's three number fields are shown, and the status region let come back to empty. A watcher
      // on the page writes down every text put into a live region (LIVE: the status region, any alert, anything
      // aria-live), so a doubled saying shows. In each field ("Fixed length (milliseconds)", "Width (pixels)",
      // "Height (pixels)"): the whole number past its lower end typed and entered. The field is marked aria-invalid,
      // the range's words are shown under it, its aria-describedby names the element that shows them and its computed
      // accessible description holds them; the status region says those very words, focus staying in the field. Once
      // the region is empty again, Tab leaves the field with the same text, refused again with the same words still
      // shown: nothing at all is said, in those words or any other (the assumption 272's coordinator wrote for the
      // owner's answer: a refusal is said as it begins, or when its words change). Then a value the field takes,
      // entered: the field is no longer marked, the words are gone from under it and from its description, and nothing
      // is said after it (the status message itself times out with the queue's hold, as stage 1's does, and the
      // region is required empty within 5 s of the refusal). In all, each field's live regions written exactly once:
      // the refusal's words, into the status region; any other text, or the words again, fails 4.1.3 with its words.
      // 3.3.1: the error is identified, in text, to whoever reads the field's description. 4.1.3: it is said in the
      // status region without moving focus. A field not refused or not taking a good value fails both; not described
      // fails 3.3.1; not said, or said twice, fails 4.1.3. Planted faults each turn it red alone (PROBE-272/plants):
      // the description left out (3.3.1); the status message left out (4.1.3); the refusal said again each time the
      // same text is refused (4.1.3); the repeated refusal said in other words (4.1.3; the cold review's R1).
      name: 'panel-field-error-announced',
      method: 'j-forms',
      rows: ['3.3.1', '4.1.3'],
      run: async ({ page, open, record, expect }) => {
        await open('shell');
        const wrong = [], told = [], described = [], said1 = [];
        if (!(await choose(page, await projectFile(undefined, false, true))) || !(await saysOpened(page))) wrong.push('the project with a fixed length did not open');
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the open');
        // Every text put into a live region, in order, with whether that region is the status region.
        await page.evaluate(([live, st]) => {
          window.__heard = [];
          const last = new WeakMap();
          new MutationObserver(() => {
            for (const n of document.querySelectorAll(live)) {
              const text = (n.textContent ?? '').replace(/\s+/g, ' ').trim();
              if (last.get(n) !== text) { last.set(n, text); if (text) window.__heard.push({ status: n.matches(st), text }); }
            }
          }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
        }, [LIVE, STATUS]);
        const heard = () => page.evaluate(() => window.__heard.splice(0));
        // The texts the field's aria-describedby names, joined, as the page shows them.
        const describedBy = (id) => page.evaluate((i) => (document.getElementById(i)?.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map((d) => (document.getElementById(d)?.textContent ?? '').replace(/\s+/g, ' ').trim()).join(' '), id);
        for (const s of PANEL.filter((f) => f.kind === 'field')) {
          const field = page.locator(`#${s.id}`), words = s.range, bad = s.past[0];
          const holds = new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          const problems = [], undescribed = [], unsaid = [];
          await heard();
          await typeOver(page, s.id, bad);
          await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
          const refused = await fieldReads(page, s.id), by = await describedBy(s.id);
          const inDescription = await expect(field).toHaveAccessibleDescription(holds, { timeout: 1000 }).then(() => true, () => false);
          const saidIt = await comesToWords(page, words);
          if (!refused?.invalid || refused.error !== words || !refused.focus) problems.push(`${bad} entered read ${JSON.stringify(refused)}: not marked aria-invalid with ${JSON.stringify(words)} shown under it and focus kept`);
          if (!by.includes(words) || !inDescription) undescribed.push(`refused, its aria-describedby names ${JSON.stringify(by)} and its accessible description ${inDescription ? 'holds' : 'does not hold'} the words shown, ${JSON.stringify(words)}`);
          if (!saidIt) unsaid.push(`refused, the status region read ${JSON.stringify(await said(page))}, never ${JSON.stringify(words)}`);
          if (!(await quiet(page))) unsaid.push('the status region did not come back to empty after the refusal');
          // What the refusal wrote, up to here: its words once, into the status region, and nothing else.
          const first = await heard(), ours = first.filter((h) => h.text === words);
          if (ours.length !== 1 || !ours[0].status) unsaid.push(`the words were written into a live region ${ours.length} times (${JSON.stringify(ours)}), not once into the status region`);
          const besides = first.filter((h) => h.text !== words || !h.status);
          if (besides.length) unsaid.push(`with the refusal, a live region also said ${JSON.stringify(besides)}`);
          await page.keyboard.press('Tab');
          await page.waitForTimeout(600);
          // Refused again with the same words still shown: nothing at all is said, in those words or any other.
          const onLeaving = await heard();
          if (onLeaving.length) unsaid.push(`refused again on leaving, a live region said ${JSON.stringify(onLeaving)}: not nothing`);
          const again = await fieldReads(page, s.id);
          if (!again?.invalid || again.error !== words || again.focus) problems.push(`Tab with ${bad} still in it read ${JSON.stringify(again)}: not left, refused with the same words`);
          await typeOver(page, s.id, s.good);
          await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
          const taken = await fieldReads(page, s.id), byAfter = await describedBy(s.id);
          const cleared = await expect(field).not.toHaveAccessibleDescription(holds, { timeout: 1000 }).then(() => true, () => false);
          if (!taken || taken.invalid || taken.error !== '' || taken.value !== s.good) problems.push(`${s.good} entered read ${JSON.stringify(taken)}: not taken with the error gone`);
          if (byAfter.includes(words) || !cleared) undescribed.push(`taken, its aria-describedby still names ${JSON.stringify(byAfter)} or its accessible description still holds ${JSON.stringify(words)}`);
          await page.waitForTimeout(600);
          // The good value taken: no message of the refusal, and nothing else said, comes after it either.
          const later = await heard();
          if (later.length) unsaid.push(`after ${s.good} was taken, a live region said ${JSON.stringify(later)}: not nothing`);
          // Not shown or not taken fails both rows; not described fails 3.3.1; not said, or said twice, fails 4.1.3.
          if (problems.length || undescribed.length) wrong.push(`"${s.label}": ${[...problems, ...undescribed].join('; ')}`);
          if (problems.length || unsaid.length) told.push(`"${s.label}": ${[...problems, ...unsaid].join('; ')}`);
          if (!problems.length && !undescribed.length) described.push(`"${s.label}": ${bad} refused, ${JSON.stringify(words)} under it and in its description (aria-describedby); ${s.good} taken, the words gone from both`);
          if (!problems.length && !unsaid.length) said1.push(`"${s.label}": ${bad} refused, ${JSON.stringify(words)} said once in the status region, focus kept; refused again on leaving with the same words, nothing at all said; nothing said after ${s.good} was taken`);
          await quiet(page);
        }
        record('3.3.1', !wrong.length, wrong.length ? wrong.join('; ') : `each refusal in the scene panel's three number fields identified in text, under the field and as its description: ${described.join('; ')}`);
        record('4.1.3', !told.length, told.length ? told.join('; ') : `each refusal in the scene panel's three number fields said once in the one status region, focus kept, into no other live region: ${said1.join('; ')}`);
      },
    },
    {
      // 3.3.1 (CORE-12 stage 3, FINDING-271, option A; the owner's "Show the words (Recommended)"): a press the kit's
      // switch refuses is identified in words shown under it. A press is refused while another change is held open:
      // the pointer is pressed and held on the slider "Tint" (a slider's drag holds its edit open), Shift+Tab from it
      // meets the switch "Show image" and Space presses it. The switch must read as it did (aria-checked), focus kept;
      // its aria-describedby must name an element reading exactly GESTURE_OPEN, and that element must be drawn: a box
      // wider and taller than a pixel, not hidden, inside the window, under the switch. Carbon hides a bare
      // .cds--form-requirement, so before the mending (switchLook.css) the words were in the description only. Their
      // ink is measured as panel-field-error-ink measures the fields' (INK, inkChecks): the computed colour at 7:1 or
      // more on what stands behind it, the glyphs filled with it and no other, in normal colours; with colours forced,
      // light and dark (forcedInk), still drawn, still those words, at 7:1 on the forced background and in the system's
      // own text colour (CanvasText as the page reads it there), not a colour of the page's. Then the pointer is let
      // go. By design (SettingSwitch keeps the refusal until the next press) the words stay after the hold ends, still
      // drawn and named, until the switch is next pressed and the press is taken: Space then changes the switch, and
      // the words are gone from the page and from its aria-describedby. Space once more puts the switch back. The words
      // are no live region. CORE-12 stage 4 (the owner's objection to CORE-12.A13, 10 Dec 2026, "Object: speak it
      // (Recommended)"; SettingSwitch.tsx's pressSwitch): the refusal is now also said once in the shell's one status
      // region, which holds the words for its queue's seconds, so "gone from the page" leaves the status region out,
      // and the region is heard to have said the words once and nothing else (4.1.3 is not claimed here). The
      // page's other kit switch, Help's "Single-key shortcuts", cannot be refused: Help passes it no problem and its
      // press sets a value held for the visit, through no store that refuses (Help.tsx), and Help is a modal dialog,
      // so no slider can be held under it; it is not walked here. Not a reading of the pixels, as panel-field-error-ink
      // says of its own. Planted faults each turn it red alone (PROBE-272/plants): the rule that shows the words taken
      // out (05; display: none, 0 by 0); the words in Carbon's #da1e28 (06; 5.00:1, under 7:1).
      // CORE-12 stage 3 (272's cold review 2, must-fix): a box and a colour are not words that can be read, so the
      // words are also read as legible (legible, below), in normal colours and with colours forced, light and dark:
      // at three points across each line of their text (a Range's client rects) the topmost element is the words or
      // within them, so nothing lies over them and nothing clips them there; each line lies inside the words' own box
      // and the window (text-indent cannot push it out); no ancestor whose overflow is not visible cuts their box, and
      // no clip-path is set on them or above them; neither ::before nor ::after draws content of theirs (a layer of
      // their own over the glyphs hit-tests as the words); their font size is at least Carbon's form-requirement size
      // as the page draws it (a bare .cds--form-requirement put on the page and taken off: 12 px). The reviewer's
      // injections each turn it red (PROBE-272/plants/07-result.txt): an ancestor's overflow clipping the words, a
      // clip-path, text-indent, a white ::after over them, the next block pulled over them, transparent ink, opacity
      // 0.2, font-size 1 px.
      name: 'panel-switch-refusal-shown',
      method: 'j-forms',
      rows: ['3.3.1'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        const wrong = [], read = [];
        const GESTURE_OPEN = 'Another change is in progress. Finish it, then try again.';
        const SW = '#background-show-image';
        // The switch's state, focus, and each element its aria-describedby names reading the refusal's words: whether
        // it is drawn (box, visibility, inside the window, under the switch), and how many elements the page holds
        // with those words at all.
        const switchReads = () => page.evaluate(([sel, text]) => {
          const e = document.querySelector(sel);
          if (!e) return null;
          const box = e.closest('.rp-switch')?.getBoundingClientRect() ?? e.getBoundingClientRect();
          const words = (x) => (x.textContent ?? '').replace(/\s+/g, ' ').trim();
          const ties = (e.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map((i) => document.getElementById(i)).filter((x) => !!x && words(x) === text);
          const x = ties[0];
          const r = x?.getBoundingClientRect(), c = x ? getComputedStyle(x) : null;
          return {
            checked: e.getAttribute('aria-checked'), focus: document.activeElement === e, describedBy: e.getAttribute('aria-describedby'),
            named: x ? x.id : null,
            drawn: !!x && r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none',
            inWindow: !!x && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
            under: !!x && r.top >= box.bottom - 1,
            box: x ? `${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}` : null,
            onPage: [...document.querySelectorAll('body *')]
              .filter((n) => n.children.length === 0 && words(n) === text && !n.closest('[role=status]')).length,
          };
        }, [SW, GESTURE_OPEN]);
        // Whether the words named `id` can be read where they are drawn (the comment over this journey): the
        // shortfalls as words, and the font sizes read.
        const legible = (id) => page.evaluate((i) => {
          const e = document.getElementById(i);
          if (!e) return { short: ['not on the page'], size: null, least: null };
          const short = [], box = e.getBoundingClientRect(), c = getComputedStyle(e);
          const bare = document.createElement('p');
          bare.className = 'cds--form-requirement';
          document.body.append(bare);
          const least = parseFloat(getComputedStyle(bare).fontSize);
          bare.remove();
          const size = parseFloat(c.fontSize);
          if (!(size >= least)) short.push(`their font size is ${c.fontSize}, under Carbon's form-requirement size as the page draws it, ${least}px`);
          for (const pseudo of ['::before', '::after']) { const content = getComputedStyle(e, pseudo).content; if (content !== 'none' && content !== 'normal') short.push(`their ${pseudo} draws content (${content})`); }
          for (let n = e; n && n !== document.documentElement; n = n.parentElement) {
            const s = getComputedStyle(n), q = n.getBoundingClientRect();
            const name = n === e ? 'the words' : `their ancestor <${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ''}${n.className && typeof n.className === 'string' ? `.${n.className.trim().split(/\s+/).join('.')}` : ''}>`;
            if (s.clipPath !== 'none') short.push(`${name} has clip-path ${s.clipPath}`);
            if (n !== e && (s.overflowX !== 'visible' || s.overflowY !== 'visible') && (q.left > box.left + 1 || q.top > box.top + 1 || q.right < box.right - 1 || q.bottom < box.bottom - 1)) short.push(`${name}, overflow ${s.overflowX} ${s.overflowY}, cuts their box (${Math.round(q.left)},${Math.round(q.top)} to ${Math.round(q.right)},${Math.round(q.bottom)} round ${Math.round(box.left)},${Math.round(box.top)} to ${Math.round(box.right)},${Math.round(box.bottom)})`);
          }
          const range = document.createRange();
          range.selectNodeContents(e);
          const lines = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
          if (!lines.length) short.push('their text draws no line');
          for (const r of lines) {
            const at = `the line at ${Math.round(r.left)},${Math.round(r.top)} (${Math.round(r.width)}x${Math.round(r.height)})`;
            if (r.left < box.left - 1 || r.top < box.top - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1) short.push(`${at} lies outside their box (${Math.round(box.left)},${Math.round(box.top)} ${Math.round(box.width)}x${Math.round(box.height)})`);
            if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) short.push(`${at} lies outside the window`);
            for (const f of [0.25, 0.5, 0.75]) {
              const x = r.left + r.width * f, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
              if (!hit || (hit !== e && !e.contains(hit))) short.push(`at ${Math.round(x)},${Math.round(y)} in ${at} the topmost element is ${hit ? `<${hit.tagName.toLowerCase()}${hit.id ? `#${hit.id}` : ''}>` : 'nothing'}, not the words`);
            }
          }
          return { short, size, least };
        }, id);
        const tint = page.locator('#background-tint');
        await tint.scrollIntoViewIfNeeded();
        const before = await switchReads();
        if (!before || before.named) wrong.push(`at rest the switch "Show image" read ${JSON.stringify(before)}: not on the page, or already naming ${JSON.stringify(GESTURE_OPEN)}`);
        const press = await centreOf(tint);
        let refused = null;
        const heard = await hear(page);
        await pointer.down(press.x, press.y);
        try {
          await page.keyboard.press('Shift+Tab');
          if (!(await focusOn(page, SW))) wrong.push(`with the pointer held on "Tint", Shift+Tab met ${await named(page.locator(':focus')).catch(() => 'nothing')}, not "Show image"`);
          else {
            await page.keyboard.press('Space');
            await page.waitForTimeout(150);
            refused = await switchReads();
            if (!refused || refused.checked !== before?.checked || !refused.focus || !refused.named) { wrong.push(`Space on "Show image" while the pointer was held on "Tint" read ${JSON.stringify(refused)}: not left as it was (${before?.checked}), focus kept, with ${JSON.stringify(GESTURE_OPEN)} named by its aria-describedby, so the words were not measured`); refused = null; }
            else if (!refused.drawn || !refused.inWindow || !refused.under) wrong.push(`refused, "Show image" names ${JSON.stringify(GESTURE_OPEN)} by its aria-describedby, but the words are not drawn under it inside the window: ${JSON.stringify(refused)}`);
            else {
              const words = page.locator(`[id="${refused.named}"]`);
              const ink = await inkChecks([['the refusal under "Show image"', words, null, 7]]);
              const drawn = await words.evaluate((e) => { const c = getComputedStyle(e); return { colour: c.color, fill: c.getPropertyValue('-webkit-text-fill-color') }; });
              const fill = drawn.fill === drawn.colour ? [] : [`the refusal under "Show image" has its glyphs filled with ${drawn.fill || 'no colour the page gives'} (-webkit-text-fill-color), not with its colour, ${drawn.colour}, the one measured`];
              const forced = await forcedInk(page, [['the refusal under "Show image"', words, null, 7]]);
              const seenNormal = await legible(refused.named);
              const unread = seenNormal.short.map((w) => `refused, the words under "Show image" cannot be read: ${w}`);
              // With colours forced, light and dark: still drawn, still those words, in the system's text colour (read
              // from a bare span coloured CanvasText, put on the page and taken off in the one reading); media put back.
              const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
              const system = [], seen = [];
              try {
                for (const scheme of ['light', 'dark']) {
                  await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
                  const m = await words.evaluate((e) => {
                    const probe = document.createElement('span');
                    probe.style.color = 'CanvasText';
                    document.body.append(probe);
                    const canvasText = getComputedStyle(probe).color;
                    probe.remove();
                    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
                    return { shown: r.width > 1 && r.height > 1 && c.visibility !== 'hidden', text: (e.textContent ?? '').replace(/\s+/g, ' ').trim(), ink: c.color, canvasText };
                  });
                  if (!m.shown || m.text !== GESTURE_OPEN) system.push(`with colours forced (${scheme}), the refusal under "Show image" read ${JSON.stringify(m)}: not shown, reading ${JSON.stringify(GESTURE_OPEN)}`);
                  else if (m.ink !== m.canvasText) system.push(`with colours forced (${scheme}), the refusal under "Show image" is drawn in ${m.ink}, not the system's text colour, ${m.canvasText}`);
                  else seen.push(`forced ${scheme}: in the system's text colour, ${m.canvasText}`);
                  const seenForced = await legible(refused.named);
                  unread.push(...seenForced.short.map((w) => `with colours forced (${scheme}), the words under "Show image" cannot be read: ${w}`));
                }
              } finally {
                await page.emulateMedia({ forcedColors: 'none', colorScheme: dark ? 'dark' : 'light' });
              }
              wrong.push(...ink.short, ...fill, ...forced.short, ...system, ...unread);
              read.push(`refused, the switch left ${refused.checked}, the words drawn ${refused.box}, under it, legible (topmost at three points a line, unclipped, inside their box, ${seenNormal.size}px against Carbon's ${seenNormal.least}px) in normal and forced colours; ${ink.read.join(', ')} in normal colours${fill.length ? '' : `, the glyphs filled with it (${drawn.fill})`}; ${forced.read.join('; ')}; ${seen.join('; ')}`);
            }
          }
        } finally {
          await pointer.up();
        }
        if (refused) {
          // The hold ended: the words stay, drawn and named, until the next press is taken.
          await page.waitForTimeout(150);
          const after = await switchReads();
          if (!after || after.checked !== before?.checked || !after.named || !after.drawn) wrong.push(`with the pointer let go, "Show image" read ${JSON.stringify(after)}: not as it was with its refusal's words still drawn and named, as the page keeps them until the next press`);
          await page.keyboard.press('Space');
          await page.waitForTimeout(150);
          const taken = await switchReads();
          if (!taken || taken.checked === before?.checked || taken.named || taken.onPage || (taken.describedBy ?? '').includes('problem')) wrong.push(`Space on "Show image" with nothing held read ${JSON.stringify(taken)}: not changed with the refusal's words gone from the page and from its aria-describedby`);
          else read.push(`the pointer let go, the words stay until the next press; Space then changed the switch to ${taken.checked} and the words went from the page and its description`);
          await page.keyboard.press('Space');
          // CORE-12 stage 4: said once in the status region, and nothing else said.
          // onPage skips [role=status], so this keeps the rule that the refusal's words leave the whole page once the
          // queue lets go (sub-chat 282's cold review).
          if (!(await quiet(page)))
            wrong.push('the status region still held words 5 s after the refusal: its copy of them did not go');
          else read.push('the status region was empty again');
          const spoken = await heard();
          if (JSON.stringify(spoken) !== JSON.stringify([GESTURE_OPEN])) wrong.push(`the status region said `
            + `${JSON.stringify(spoken)}, not the refusal's words once and nothing else`);
          else read.push('the status region said the refusal\'s words once');
        }
        record('3.3.1', !wrong.length, wrong.length ? wrong.join('; ') : `a press of the switch "Show image" refused while a slider's drag is held leaves it as it was and is identified in words shown under it, the very words its aria-describedby names; their computed colour is at 7:1 or more on what stands behind them in normal colours, and with colours forced, light and dark, they are still shown, at 7:1, in the system's own text colour; they stay until the next press is taken, which takes them away (Help's switch cannot be refused): ${read.join(' | ')}`);
      },
    },
    {
      // CORE-09 stage 3 (hand-over 274, item 9): the recovery offer by the keyboard alone, from recovery-offered, as
      // walked on the page (PROBE-275, probe-offer-2 and 4). As it opens the offer takes no focus: focus is still on
      // the page once its rows show. Escape on a row's button does nothing to the offer (no row goes, no question,
      // nothing said, focus stays). Each answer by its key, and focus after it where the offer's logic names
      // (offerLogic.ts point 9, Offer.tsx point 8): Enter on the top row's "Restore", and focus on the first button of
      // the row that took its place, the kept row's "Keep for later"; Space on that, the last row gone, and focus on
      // "Open project" (the page's own place). Afresh, Enter on the last row's "Keep for later": focus on the row
      // before, its "Restore". Afresh, Enter on the top row's "Discard": the question "Discard this saved session?" with
      // focus on its "Cancel"; Escape closes it and focus is back on that row's "Discard"; asked again, Enter on
      // "Cancel" closes it the same way, both rows kept; asked again, Tab moves on to the question's "Discard" and Enter
      // there takes the row away, focus on the first button of the row in its place. Afresh, a listing the browser
      // refused (the storage faults) shows "Look again", and Enter on it lists the two rows with focus on the top row's
      // "Restore". 2.1.1: each answer done by its key; 2.1.2: Escape leaves the question, and Tab moves on inside it;
      // 2.4.3: focus at each step as above.
      name: 'the-offer-by-keyboard',
      method: 'keyboard',
      rows: ['2.1.1', '2.1.2', '2.4.3'],
      run: async ({ page, open, record }) => {
        const keys = [], trap = [], order = [];
        // Where focus is: its words ("the page" on the body), the name of the offer's row it is in, in the question or not.
        const at = () => page.evaluate((o) => { const a = document.activeElement; const li = a?.closest(`${o} li`); return { words: !a || a === document.body ? 'the page' : (a.textContent ?? '').trim(), row: li?.querySelector('p')?.textContent ?? '', question: !!a?.closest('[role=dialog]') }; }, OFFER);
        const comes = (words, row, question) => page.waitForFunction(([o, w, r, q]) => { const a = document.activeElement; const li = a?.closest(`${o} li`); return !!a && a !== document.body && (a.textContent ?? '').trim() === w && (li?.querySelector('p')?.textContent ?? '') === r && !!a.closest('[role=dialog]') === q; }, [OFFER, words, row, question], { timeout: 3000 }).then(() => true, () => false);
        const focusAt = async (words, row, question, when) => { if (!(await comes(words, row, question))) order.push(`${when}: focus was on ${JSON.stringify(await at())}, not "${words}"${row ? ` in the row "${row}"` : ''}${question ? ' in the question' : ''}`); };
        const rowsAre = async (n, when) => { if (!(await page.waitForFunction(([o, k]) => document.querySelectorAll(`${o} li`).length === k, [OFFER, n], { timeout: 5000 }).then(() => true, () => false))) keys.push(`${when}: the offer showed ${await offerRows(page)} row(s), not ${n}`); };
        const question = page.locator(OFFER_QUESTION);
        const asked = () => question.waitFor({ timeout: 3000 }).then(() => true, () => false);
        // (1) No focus taken as the offer shows; Escape on a row's button does nothing to it.
        await open('recovery-offered');
        const first = await at();
        if (first.words !== 'the page') order.push(`as the offer showed, focus was on ${JSON.stringify(first)}, not left on the page`);
        await page.locator(offerButton(1, OFFER_SAYS.restore)).focus();
        await page.keyboard.press('Escape');
        if (!(await saysNothing(page, 1000))) keys.push(`Escape on "Restore" said "${await said(page)}"`);
        if ((await offerRows(page)) !== 2 || (await question.count())) keys.push(`Escape on "Restore" changed the offer: ${await offerRows(page)} row(s), ${await question.count()} question(s)`);
        await focusAt(OFFER_SAYS.restore, OFFER_ROWS[0], false, 'after Escape on "Restore"');
        // (2) Restore by Enter, then the last row kept for later by Space.
        await page.keyboard.press('Enter');
        await rowsAre(1, 'after Enter on "Restore"');
        await focusAt(OFFER_SAYS.keep, OFFER_ROWS[1], false, 'after Restore');
        await page.keyboard.press('Space');
        await rowsAre(0, 'after Space on the last row\'s "Keep for later"');
        if (!(await page.waitForFunction((s) => !!document.activeElement?.matches(s), OPEN, { timeout: 3000 }).then(() => true, () => false))) order.push(`after the last row was kept for later focus was on ${JSON.stringify(await at())}, not "Open project"`);
        // (3) The last row kept for later: focus on the row before.
        await open('recovery-offered');
        await page.locator(offerButton(2, OFFER_SAYS.keep)).focus();
        await page.keyboard.press('Enter');
        await rowsAre(1, 'after Enter on the last row\'s "Keep for later"');
        await focusAt(OFFER_SAYS.restore, OFFER_ROWS[0], false, 'after the last row was kept for later');
        // (4) Discard's question: closed by Escape, then by "Cancel", then answered "Discard".
        await open('recovery-offered');
        await page.locator(offerButton(1, OFFER_SAYS.discard)).focus();
        for (const [how, close] of [['Escape', () => page.keyboard.press('Escape')], ['Enter on "Cancel"', () => page.keyboard.press('Enter')]]) {
          await page.keyboard.press('Enter');
          if (!(await asked())) { keys.push(`Enter on "Discard" asked no question (before ${how})`); continue; }
          await focusAt(OFFER_SAYS.cancel, '', true, `as the question opened (before ${how})`);
          await close();
          if (!(await question.waitFor({ state: 'detached', timeout: 3000 }).then(() => true, () => false))) (how === 'Escape' ? trap : keys).push(`${how} left the question open`);
          await focusAt(OFFER_SAYS.discard, OFFER_ROWS[0], false, `after ${how} closed the question`);
          await rowsAre(2, `after ${how} closed the question`);
        }
        await page.keyboard.press('Enter');
        if (!(await asked())) keys.push('Enter on "Discard" asked no question (before its "Discard")');
        else {
          await page.keyboard.press('Tab');
          if (!(await comes(OFFER_SAYS.discard, '', true))) trap.push(`Tab from "Cancel" in the question put focus on ${JSON.stringify(await at())}, not the question's "Discard"`);
          await page.keyboard.press('Enter');
          await rowsAre(1, 'after Enter on the question\'s "Discard"');
          await focusAt(OFFER_SAYS.keep, OFFER_ROWS[1], false, 'after the row was discarded');
        }
        // (5) "Look again" after a listing the browser refused.
        await open('recovery-offered');
        await page.evaluate(() => sessionStorage.setItem('a11y-listing-refused', '1'));
        await page.reload();
        const again = page.getByRole('button', { name: OFFER_SAYS.lookAgain, exact: true });
        if (!(await again.waitFor({ timeout: 5000 }).then(() => true, () => false))) keys.push('a listing the browser refused showed no "Look again"');
        else {
          const shown = await at();
          if (shown.words !== 'the page') order.push(`as "Look again" showed, focus was on ${JSON.stringify(shown)}, not left on the page`);
          await again.focus();
          await page.keyboard.press('Enter');
          await rowsAre(2, 'after Enter on "Look again"');
          await focusAt(OFFER_SAYS.restore, OFFER_ROWS[0], false, 'after "Look again" listed the rows');
        }
        record('2.1.1', !keys.length, keys.length ? keys.join('; ') : 'the offer answered by its keys alone: Enter on Restore restored, Space and Enter on "Keep for later" kept, Enter on Discard asked and Enter on the question\'s Discard discarded, Enter on "Look again" listed again; Escape on a row\'s button changed nothing and said nothing');
        record('2.1.2', !trap.length, trap.length ? trap.join('; ') : 'Escape closed Discard\'s question, and Tab moved on inside it from "Cancel" to "Discard"');
        record('2.4.3', !order.length, order.length ? order.join('; ') : 'the offer took no focus as it showed (nor "Look again"); after each answer focus went to the first button of the row in the answered row\'s place, else the row before, else "Open project"; the question opened on "Cancel" and gave focus back to its row\'s "Discard" when closed by Escape or "Cancel"; "Look again" gave it to the top row\'s "Restore"');
      },
    },
    {
      // CORE-09 stage 3 (hand-over 274, item 9; 4.1.3): each answer of the recovery offer heard once, through the page's
      // one status region, and Carbon's busy line (InlineLoading, a polite live region of its own) never saying a
      // status's words as well, as walked on the page (PROBE-275, probe-offer-3). A recorder (an init script) writes
      // down every text of the status region and of every other live region from the page's first moment (Carbon's
      // empty counter spans left out). The storage faults hold each answer in hand (every read 1.5 s late), so its busy
      // line shows. Afresh: "2 saved sessions were found." as the offer shows; Restore, its busy line "Restoring the
      // saved session…", then "Saved session restored"; "Keep for later", then "Saved session kept for later". Afresh:
      // Discard, then "Cancel", "Discard cancelled"; Discard, then "Discard", its busy line "Discarding the saved
      // session…", then "Saved session discarded". Afresh, a listing the browser refused: its words said, then "Look
      // again" and "2 saved sessions were found.". Each time the status region said exactly those, each once, in that
      // order, and no other live region held a status's words; each busy line held its words.
      name: 'the-offer-says-each-answer-once',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        const wrong = [], read = [];
        await page.addInitScript(LIVE_RECORDER);
        const statusWords = [OFFER_SAYS.found, OFFER_SAYS.listFailed, OFFER_SAYS.restored, OFFER_SAYS.kept, OFFER_SAYS.discarded, OFFER_SAYS.discardCancelled];
        const heard = async (words, when) => {
          if (!(await page.waitForFunction((w) => (window.__offerSaid ?? []).includes(w), words, { timeout: 8000 }).then(() => true, () => false))) wrong.push(`${when}: the status region never said "${words}"`);
          await quiet(page);
        };
        const late = (ms) => page.evaluate((m) => { window.__a11yLate = m; }, ms);
        const check = async (want, busy, when) => {
          const got = await page.evaluate(() => window.__offerSaid ?? []);
          const live = await page.evaluate(() => window.__offerLive ?? []);
          if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`${when}: the status region said ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
          const doubled = live.filter((l) => statusWords.some((w) => l.includes(w)));
          if (doubled.length) wrong.push(`${when}: a live region beside the status region said a status's words too: ${JSON.stringify(doubled)}`);
          for (const b of busy) if (!live.some((l) => l.endsWith(b))) wrong.push(`${when}: no busy line held "${b}" (the live regions beside the status region held ${JSON.stringify(live)})`);
          read.push(`${when}: status ${JSON.stringify(got)}, beside it ${JSON.stringify(live)}`);
        };
        // (1) Restore, then Keep for later.
        await open('recovery-offered');
        await late(1500);
        await page.locator(offerButton(1, OFFER_SAYS.restore)).focus();
        await page.keyboard.press('Enter');
        await heard(OFFER_SAYS.restored, 'Restore');
        await late(0);
        await page.locator(offerButton(1, OFFER_SAYS.keep)).click();
        await heard(OFFER_SAYS.kept, 'Keep for later');
        await check([OFFER_SAYS.found, OFFER_SAYS.restored, OFFER_SAYS.kept], [OFFER_SAYS.restoring], 'Restore, then Keep for later');
        // (2) Discard, cancelled; Discard, discarded.
        await open('recovery-offered');
        await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
        await page.locator(OFFER_QUESTION).getByRole('button', { name: OFFER_SAYS.cancel, exact: true }).click();
        await heard(OFFER_SAYS.discardCancelled, 'Discard, then Cancel');
        await late(1500);
        await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
        await page.locator(OFFER_QUESTION).getByRole('button', { name: OFFER_SAYS.discard, exact: true }).click();
        await heard(OFFER_SAYS.discarded, 'Discard, then Discard');
        await late(0);
        await check([OFFER_SAYS.found, OFFER_SAYS.discardCancelled, OFFER_SAYS.discarded], [OFFER_SAYS.discarding], 'Discard cancelled, then Discard');
        // (3) A listing the browser refused, then "Look again".
        await open('recovery-offered');
        await page.evaluate(() => sessionStorage.setItem('a11y-listing-refused', '1'));
        await page.reload();
        await heard(OFFER_SAYS.listFailed, 'a listing the browser refused');
        await page.getByRole('button', { name: OFFER_SAYS.lookAgain, exact: true }).click();
        await heard(OFFER_SAYS.found, 'Look again');
        await check([OFFER_SAYS.listFailed, OFFER_SAYS.found], [], 'a listing refused, then Look again');
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `each of the offer's answers heard once through the status region, in order, and no other live region said a status's words; the busy lines held their own (${read.join(' | ').slice(0, 900)})`);
      },
    },
    {
      // CORE-09 stage 3 (hand-over 274, items 6 and 9; 3.3.4, 3.3.6): what the recovery offer would throw away is
      // confirmed first, as walked on the page (PROBE-275, probe-offer-2 and 3). Discard deletes a saved session from the
      // browser for good, so it asks first: "Discard this saved session?", naming the session and saying it cannot be
      // brought back. "Cancel" keeps it: the row stays, and the page loaded again still offers both. "Discard" deletes
      // it: the row goes, and the page loaded again offers only the other ("1 saved session was found."). Restore puts
      // the session's project in the editor as changed (CORE-09.A7: no file holds it), so an Open over it asks "Replace
      // your route?" naming the file chosen (here long.zip, a twenty-minute clock), and "Keep my route" keeps the restored
      // route: "Open cancelled", the timeline still at the restored project's end, 0:06, and one route of two points;
      // asked again, "Replace" opens the file (the timeline 20:00). The same Open on a page where nothing was restored
      // asks nothing and opens the file: the question came from the Restore.
      // CORE-09 stage 3 (round 3, review S3): the page runs in New York's zone (the browser's own override, CDP's
      // Emulation.setTimezoneOverride, before the first open), so each session is named, and the question names it,
      // by the time the reader's own clock showed (9 December 2026 at 09:30:05, not 14:30:05 UTC).
      // CORE-09 stage 3 (round 3, review S6): Restore over work not yet saved to a file is reversible: a point drawn,
      // then at once Restore (inside autosave's delay, so the point is still waiting to be written): the tab's work is
      // written into its own session first, and once the page is loaded again that session is offered with the others,
      // newest, with Restore, and restoring it brings the drawn point back (Route 1, 1 point). When the browser refuses
      // to keep the tab's work (every write of a session refused), Restore is refused with OFFER_WORDS.unkept's words
      // and the drawn point stays.
      name: 'the-offer-asks-before-it-deletes',
      method: 'j-forms',
      rows: ['3.3.4', '3.3.6'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const zone = 'America/New_York';
        await (await page.context().newCDPSession(page)).send('Emulation.setTimezoneOverride', { timezoneId: zone });
        const rows = SESSIONS.map(({ savedAt }) => `Saved session, ${offerWhen(savedAt, zone)}`);
        const question = page.locator(OFFER_QUESTION);
        const asked = () => question.waitFor({ timeout: 3000 }).then(() => true, () => false);
        const named = await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone).catch(() => '');
        const relisted = async (words, n, when) => {
          await page.reload();
          if (!(await comesToWords(page, words))) wrong.push(`${when}, the page loaded again never said "${words}" (it read "${await said(page)}")`);
          const names = await page.locator(`${OFFER} li > p:first-child`).allTextContents();
          if (names.length !== n || (n === 1 && names[0] !== rows[1])) wrong.push(`${when}, the page loaded again offered ${JSON.stringify(names)}`);
        };
        // (1) Discard asks; "Cancel" keeps the session. The rows named in the reader's zone.
        await open('recovery-offered');
        const zoned = await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
        if (zoned !== zone) wrong.push(`the page ran in the zone ${zoned} (before the open ${named}), not ${zone}`);
        const shown = await page.locator(`${OFFER} li > p:first-child`).allTextContents();
        if (JSON.stringify(shown) !== JSON.stringify(rows)) wrong.push(`in ${zone} the rows were named ${JSON.stringify(shown)}, not ${JSON.stringify(rows)}`);
        await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
        if (!(await asked())) wrong.push('Discard asked no question');
        else {
          const text = (await question.locator('p').allTextContents()).join(' ');
          const want = `${rows[0]}: it will be deleted from this browser and cannot be brought back.`;
          if (text !== want) wrong.push(`the question read "${text}", not "${want}"`);
          const answers = await question.getByRole('button').allTextContents();
          if (!answers.includes(OFFER_SAYS.cancel) || !answers.includes(OFFER_SAYS.discard)) wrong.push(`the question's buttons read ${JSON.stringify(answers)}`);
          await question.getByRole('button', { name: OFFER_SAYS.cancel, exact: true }).click();
          if ((await offerRows(page)) !== 2) wrong.push(`after "Cancel" the offer showed ${await offerRows(page)} row(s), not 2`);
          await relisted(OFFER_SAYS.found, 2, 'after "Cancel"');
        }
        // (2) "Discard" deletes it from the browser.
        await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
        if (!(await asked())) wrong.push('Discard asked no question the second time');
        else {
          await question.getByRole('button', { name: OFFER_SAYS.discard, exact: true }).click();
          if (!(await page.waitForFunction((o) => document.querySelectorAll(`${o} li`).length === 1, OFFER, { timeout: 5000 }).then(() => true, () => false))) wrong.push(`after "Discard" the offer showed ${await offerRows(page)} row(s), not 1`);
          await relisted('1 saved session was found.', 1, 'after "Discard"');
        }
        // (3) Restore, then an Open over it: asked, kept, then replaced.
        await open('recovery-offered');
        await catchChoosers(page);
        const long = await projectFile(undefined, false, true);
        await page.locator(offerButton(1, OFFER_SAYS.restore)).click();
        if (!(await comesToWords(page, OFFER_SAYS.restored))) wrong.push(`Restore never said "${OFFER_SAYS.restored}"`);
        await quiet(page);
        const routes = async () => (await page.locator(ROUTE_OPTION).allTextContents()).map((t) => t.replace(/^\W+/, ''));
        const restored = await routes();
        if (JSON.stringify(restored) !== JSON.stringify(['Route 1(2 points)'])) wrong.push(`after Restore the route list read ${JSON.stringify(restored)}`);
        if (!(await timelineReads(page, 1000, '0:06 of 0:06'))) wrong.push(`after Restore the timeline read ${JSON.stringify(await atNow(page))}, not 1000 "0:06 of 0:06"`);
        const replace = page.getByRole('dialog', { name: 'Replace your route?' });
        if (!(await choose(page, long))) wrong.push('a press on "Open project" after Restore opened no file chooser');
        else if (!(await replace.waitFor({ timeout: 6000 }).then(() => true, () => false))) wrong.push('an Open over the restored project asked no "Replace your route?"');
        else {
          const text = await replace.innerText();
          if (!text.includes('Replace your route with long.zip?')) wrong.push(`the question read "${text.replace(/\s+/g, ' ')}", not naming long.zip`);
          await replace.getByRole('button', { name: 'Keep my route', exact: true }).click();
          if (!(await comesToWords(page, 'Open cancelled'))) wrong.push('"Keep my route" did not say "Open cancelled"');
          await quiet(page);
          if (!(await timelineReads(page, 1000, '0:06 of 0:06'))) wrong.push(`after "Keep my route" the timeline read ${JSON.stringify(await atNow(page))}, not the restored 1000 "0:06 of 0:06"`);
          if (JSON.stringify(await routes()) !== JSON.stringify(restored)) wrong.push(`after "Keep my route" the route list read ${JSON.stringify(await routes())}`);
          if (!(await choose(page, long))) wrong.push('the second press on "Open project" opened no file chooser');
          else if (!(await replace.waitFor({ timeout: 6000 }).then(() => true, () => false))) wrong.push('the second Open over the restored project asked nothing');
          else {
            await replace.getByRole('button', { name: 'Replace', exact: true }).click();
            if (!(await saysOpened(page))) wrong.push(`"Replace" never said "${OPENED}"`);
            await quiet(page);
            if (!(await timelineReads(page, 1000, '20:00 of 20:00'))) wrong.push(`after "Replace" the timeline read ${JSON.stringify(await atNow(page))}, not 1000 "20:00 of 20:00"`);
          }
        }
        // (4) The same Open with nothing restored asks nothing.
        await open('recovery-offered');
        if (!(await choose(page, long))) wrong.push('a press on "Open project" with nothing restored opened no file chooser');
        else {
          if (!(await saysOpened(page))) wrong.push(`with nothing restored the Open never said "${OPENED}"`);
          if (await replace.count()) wrong.push('with nothing restored the Open asked "Replace your route?"');
          await quiet(page);
        }
        // (5) Restore over work not yet kept: the tab's own session written first and offered again.
        await open('recovery-offered');
        await page.locator(PREVIEW).scrollIntoViewIfNeeded();
        const box = await page.locator(PREVIEW).boundingBox();
        await page.mouse.click(box.x + box.width * TAPS[0][0], box.y + box.height * TAPS[0][1]);
        // Restore is pressed as soon as the route list shows the point: inside autosave's delay (1 s), before the
        // point's write is timed to land, so only Restore's own "written first" can keep it.
        const drawnAt = Date.now();
        const drawn = await page.waitForFunction((sel) => [...document.querySelectorAll(sel)].some((o) => /1 point\)/.test(o.textContent ?? '')), ROUTE_OPTION, { timeout: 900, polling: 20 }).then(() => true, () => false);
        if (!drawn) wrong.push('a tap on the preview drew no point within 0.9 s');
        await page.locator(offerButton(1, OFFER_SAYS.restore)).click();
        const pressedAfter = Date.now() - drawnAt;
        if (pressedAfter >= 1000) wrong.push(`Restore was pressed ${pressedAfter} ms after the tap, not inside autosave's 1 s delay`);
        if (!(await comesToWords(page, OFFER_SAYS.restored))) wrong.push(`Restore over a drawn point never said "${OFFER_SAYS.restored}" (it read "${await said(page)}")`);
        await page.reload();
        if (!(await comesToWords(page, '3 saved sessions were found.'))) wrong.push(`after Restore over a drawn point the page loaded again never said "3 saved sessions were found." (it read "${await said(page)}")`);
        const offeredNow = await page.locator(`${OFFER} li > p:first-child`).allTextContents();
        if (offeredNow.length !== 3 || rows.includes(offeredNow[0]) || JSON.stringify(offeredNow.slice(1)) !== JSON.stringify(rows)) wrong.push(`after Restore over a drawn point the page loaded again offered ${JSON.stringify(offeredNow)}, not the tab's own session first, then ${JSON.stringify(rows)}`);
        else {
          await quiet(page);
          await page.locator(offerButton(1, OFFER_SAYS.restore)).click();
          if (!(await comesToWords(page, OFFER_SAYS.restored))) wrong.push('the tab\'s own session, offered again, was not restored');
          const back = await routes();
          if (JSON.stringify(back) !== JSON.stringify(['Route 1(1 point)'])) wrong.push(`the tab's own session restored read ${JSON.stringify(back)}, not the drawn point back (Route 1, 1 point)`);
        }
        // (6) Restore over work the browser refused to keep: refused, with the offer's words, and nothing replaced.
        await open('recovery-offered');
        await page.evaluate(() => { window.__a11yWritesRefused = true; });
        await page.locator(PREVIEW).scrollIntoViewIfNeeded();
        const box2 = await page.locator(PREVIEW).boundingBox();
        await page.mouse.click(box2.x + box2.width * TAPS[0][0], box2.y + box2.height * TAPS[0][1]);
        await page.waitForTimeout(1800);
        await page.locator(offerButton(1, OFFER_SAYS.restore)).click();
        const unkept = 'Not restored: that would replace changes here that the browser has not kept.';
        const refusedWith = await page.getByText(unkept, { exact: false }).first().waitFor({ state: 'attached', timeout: 5000 }).then(() => true, () => false);
        if (!refusedWith) wrong.push(`Restore over a point the browser refused to keep never said "${unkept} …"`);
        const kept = await routes();
        if (JSON.stringify(kept) !== JSON.stringify(['Route 1(1 point)'])) wrong.push(`Restore over a point the browser refused to keep left the routes ${JSON.stringify(kept)}, not the drawn point (Route 1, 1 point)`);
        if ((await page.locator(offerButton(1, OFFER_SAYS.restore)).count()) !== 1) wrong.push('after the refusal the session was no longer offered with Restore');
        await page.evaluate(() => { window.__a11yWritesRefused = false; });
        const ok = 'the rows and the question named each session in the reader\'s zone (America/New_York); Discard asked "Discard this saved session?", naming the session and saying it cannot be brought back; "Cancel" kept it (offered again after a reload) and "Discard" deleted it (not offered after a reload); after Restore an Open asked "Replace your route?", "Keep my route" kept the restored route (0:06, one route of two points) and "Replace" opened the file; with nothing restored the same Open asked nothing; Restore over a point not yet saved to a file wrote it first, and the page loaded again offered that session, whose Restore brought the point back; Restore over a point the browser refused to keep was refused in the offer\'s words, the point left in place';
        record('3.3.4', !wrong.length, wrong.length ? wrong.join('; ') : ok);
        record('3.3.6', !wrong.length, wrong.length ? wrong.join('; ') : ok);
      },
    },
    {
      // CORE-09 stage 3 (group 4; hand-over 274, item 6; 4.1.3): autosave's problem heard once through the page's one status
      // region, as walked on the page (PROBE-275, probe-notice-1). The recorder (LIVE_RECORDER, from the page's first
      // moment) writes down every text of the status region and of every other live region. From the shell, the browser
      // refusing every write of the tab's session: a point drawn, "Point added", and a second later the write refused:
      // the notice shows and the status region says the problem's words; a second point, its write refused the same way:
      // "Point added" only, the problem not said again and the notice still the one; the browser lets writes through, a
      // third point: its write lands and the notice goes, and nothing more is said of it; refused again, a fourth point:
      // the problem is news again, said once more and the notice back. The status region says exactly those, in order;
      // no other live region holds the notice's words, and no live region is in the notice (noticeSays).
      name: 'autosave-notice-heard-once',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        await page.addInitScript(LIVE_RECORDER);
        await open('shell');
        const heard = (n) => page.waitForFunction(([w, k]) => (window.__offerSaid ?? []).filter((t) => t === w).length >= k, [NOTICE_SAYS.refused, n], { timeout: 6000 }).then(() => true, () => false);
        const notice = (when) => noticeSays(page).then(() => true, (e) => { wrong.push(`${when}: ${e.message}`); return false; });
        // (1) Refused: the problem said, the notice shown.
        await writesRefused(page, true);
        await tapPreview(page, TAPS[0]);
        if (!(await heard(1))) wrong.push(`the first refused write: the status region never said "${NOTICE_SAYS.refused}"`);
        await notice('the first refused write');
        await quiet(page);
        // (2) Refused again: not said again; the notice stands.
        await tapPreview(page, TAPS[1]);
        await page.waitForFunction((w) => (window.__offerSaid ?? []).filter((t) => t === w).length >= 2, NOTICE_SAYS.added, { timeout: 4000 }).catch(() => {});
        // autosave's 1 s delay, the write's refusal, and room for a second saying to land in the status region.
        await page.waitForTimeout(3000);
        await quiet(page);
        await notice('the second refused write');
        // (3) A write that lands: the notice goes, nothing said of it.
        await writesRefused(page, false);
        await tapPreview(page, DRAG_TO);
        if (!(await page.locator(NOTICE).waitFor({ state: 'detached', timeout: 5000 }).then(() => true, () => false))) wrong.push('after a write landed the notice still stood');
        await page.waitForTimeout(1000);
        await quiet(page);
        // (4) Refused once more: said again, the notice back.
        await writesRefused(page, true);
        await tapPreview(page, [0.35, 0.3]);
        if (!(await heard(2))) wrong.push('the problem, back after a write had landed, was not said again');
        await notice('the problem back');
        await quiet(page);
        await writesRefused(page, false);
        const got = await page.evaluate(() => window.__offerSaid ?? []);
        const live = await page.evaluate(() => window.__offerLive ?? []);
        const want = [NOTICE_SAYS.added, NOTICE_SAYS.refused, NOTICE_SAYS.added, NOTICE_SAYS.added, NOTICE_SAYS.added, NOTICE_SAYS.refused];
        if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`the status region said ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
        const doubled = live.filter((l) => l.includes(NOTICE_SAYS.refused) || l.includes(NOTICE_SAYS.title));
        if (doubled.length) wrong.push(`a live region beside the status region held the notice's words: ${JSON.stringify(doubled)}`);
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : `autosave's problem heard once through the status region as it appeared, not again at the next refused write, nothing said as the notice went after a write landed, and said again when it came back; the notice no live region and no other live region holding its words (status ${JSON.stringify(got)})`);
      },
    },
    {
      // CORE-09 stage 3 (group 4; criterion 5, hand-over 274 item 6, 265's one journey; 3.3.4, 3.3.6): v3's storage is
      // the user's data too, autosaves and pictures v3 kept on the same origin; v4 deletes only what the user confirms
      // (Discard's question), and none of v3's. Before v4 loads, a tab of v3 beside it (V3_TAB, the same origin) writes
      // every v3 name (V3_KEYS, each value with an accented letter, a NUL and an astral character; the image database
      // `routePlotter_recoveryImages` with two images; v3's locks on them, held shared) and v4's two sessions (as
      // `offered`), and reads all of v3's back (V3_READ). v4 then loads, watched from its first moment
      // (V4_STORAGE_WATCH): "2 saved sessions were found."; Restore on the restorable one, "Saved session restored", and
      // the transport and the drawn route read (TST-05.1 on the page: the timeline at the restored project's end, 1000
      // "0:06 of 0:06", one route of two points, and its line and start drawn on the canvas, routeShown); Discard on the
      // kept one, its question answered "Discard", "Saved session discarded", and it gone from v4's database; a point
      // drawn and autosave's write let land. Then the tab of v3 reads all of v3's again: every key and value, the
      // database's version, stores, keys and records byte for byte, the databases named `routePlotter_`, and v3's locks
      // still held, nothing asked under v3's names; and v4's page called no `clear()` on either storage, touched no key
      // named `routePlotter_`, opened only `route-plotter-v4.recovery`, deleted no database, asked for locks only under
      // `route-plotter-v4.`. The transport and route ride on the same rows (CORE-09.A?): a Restore that broke them would
      // be the user's data put back wrong. Round 2 (review S3): v3's read the same, and v4's calls the same, after v4's
      // page reloads, and v3's once more after it has left for about:blank.
      name: 'v3-storage-kept-through-recovery',
      method: 'j-forms',
      rows: ['3.3.4', '3.3.6'],
      run: async ({ page, record }) => {
        const wrong = [];
        const context = page.context();
        await context.route(V3_TAB, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html lang="en-GB"><title>A tab of v3</title><main><p>A stand-in for a tab of Route Plotter v3.</p></main></html>' }));
        const v3 = await context.newPage();
        try {
          await v3.goto(V3_TAB);
          const root = process.env.A11Y_ROOT || process.cwd();
          const fs = process.getBuiltinModule('node:fs'), crypto = process.getBuiltinModule('node:crypto');
          const golden = fs.readFileSync(`${root}/src/editor/shell/goldens/two-stops.project.json`, 'utf8');
          const pngs = [await plainPng(v3, 200, 100, '#3366cc'), await plainPng(v3, 64, 48, '#d55e00')];
          const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
          const images = pngs.map((b, i) => ({ key: `sha256-${sha(b)}`, width: [200, 64][i], height: [100, 48][i], bytes: [...b] }));
          const sessions = SESSIONS.map(({ id, savedAt, picture }) => (picture
            ? { id, savedAt, text: golden.replace(/"images":\[\]}$/, '"images":[{"id":"golden-5","type":"image/png"}]}'), pictures: [{ hash: sha(pngs[0]), name: 'images/1.png' }] }
            : { id, savedAt, text: golden, pictures: [] }));
          const keys = V3_KEYS.map((k, i) => [k, JSON.stringify({ v3: i, key: k, text: 'é\u0000😀 routePlotter' })]);
          await v3.evaluate(V3_SEED, { keys, images, sessions });
          const before = await v3.evaluate(V3_READ);
          const seeded = before.local.length === keys.length && before.stores.length === 2 && before.held.length === images.length && before.databases.length === 1;
          if (!seeded) throw new Error(`v3's storage was not seeded as written: ${JSON.stringify(before).slice(0, 400)}`);
          // v4 loads, watched.
          await page.addInitScript(V4_STORAGE_WATCH);
          await offline({ page });
          await page.goto('/');
          await page.locator('header h1').waitFor();
          await page.evaluate(async () => { void document.body.getBoundingClientRect(); await document.fonts.ready; });
          if (!(await comesToWords(page, OFFER_SAYS.found))) wrong.push(`v4 never said "${OFFER_SAYS.found}" (it read "${await said(page)}")`);
          await quiet(page);
          // Restore, and TST-05.1 on the page.
          await page.locator(offerButton(1, OFFER_SAYS.restore)).click();
          if (!(await comesToWords(page, OFFER_SAYS.restored))) wrong.push(`Restore never said "${OFFER_SAYS.restored}" (it read "${await said(page)}")`);
          await quiet(page);
          if (!(await timelineReads(page, 1000, '0:06 of 0:06'))) wrong.push(`after Restore the timeline read ${JSON.stringify(await atNow(page))}, not the restored project's end, 1000 "0:06 of 0:06"`);
          const routes = (await page.locator(ROUTE_OPTION).allTextContents()).map((t) => t.replace(/^\W+/, ''));
          if (JSON.stringify(routes) !== JSON.stringify(['Route 1(2 points)'])) wrong.push(`after Restore the route list read ${JSON.stringify(routes)}`);
          await page.locator(PREVIEW).scrollIntoViewIfNeeded();
          await routeShown(page).catch((e) => wrong.push(`after Restore the route was not drawn: ${e.message}`));
          // Discard the kept one, confirmed.
          await page.locator(offerButton(1, OFFER_SAYS.discard)).click();
          const question = page.locator(OFFER_QUESTION);
          if (!(await question.waitFor({ timeout: 3000 }).then(() => true, () => false))) wrong.push('Discard asked no question');
          else {
            await question.getByRole('button', { name: OFFER_SAYS.discard, exact: true }).click();
            if (!(await comesToWords(page, OFFER_SAYS.discarded))) wrong.push(`Discard never said "${OFFER_SAYS.discarded}" (it read "${await said(page)}")`);
            await quiet(page);
          }
          // One edit, and autosave's write let land in v4's own database.
          await tapPreview(page, [0.35, 0.3]);
          await page.waitForTimeout(1800);
          const v4 = await v3.evaluate(() => new Promise((resolve) => {
            const r = indexedDB.open('route-plotter-v4.recovery');
            r.onsuccess = () => { const q = r.result.transaction('sessions').objectStore('sessions').getAllKeys(); q.onsuccess = () => { resolve(q.result); r.result.close(); }; };
            r.onerror = () => resolve(null);
          }));
          if (!v4 || v4.includes(SESSIONS[1].id)) wrong.push(`v4's sessions after Discard read ${JSON.stringify(v4)}, still holding the discarded ${SESSIONS[1].id}`);
          if (!v4?.length) wrong.push('v4 wrote no session of its own into its database');
          // v3's, read again; v4's own calls. CORE-09 stage 3 (round 2, review S3): read with v4's page open, again after
          // it reloads (its next start, watched afresh, so a sweep at a start shows), and again once it has gone to
          // about:blank (its pagehide and unload run; the watch goes with the page, so only v3's own reading is taken).
          const compare = (after, when) => {
            for (const part of ['local', 'databases', 'stores', 'held', 'pending']) if (JSON.stringify(after[part]) !== JSON.stringify(before[part])) wrong.push(`${when}, v3's ${part} changed: ${JSON.stringify(before[part]).slice(0, 300)} became ${JSON.stringify(after[part]).slice(0, 300)}`);
          };
          const watched = (w, when) => {
            const cleared = w.storage.filter((c) => c.endsWith('.clear()'));
            const touched = w.storage.filter((c) => c.includes('routePlotter_'));
            if (cleared.length) wrong.push(`${when}, v4 called ${cleared.join(', ')}`);
            if (touched.length) wrong.push(`${when}, v4 touched v3's keys: ${touched.join(', ')}`);
            if (!w.opened.length || w.opened.some((n) => n !== 'route-plotter-v4.recovery')) wrong.push(`${when}, v4 opened the databases ${JSON.stringify(w.opened)}`);
            if (w.deleted.length) wrong.push(`${when}, v4 deleted the databases ${JSON.stringify(w.deleted)}`);
            if (!w.locks.length || w.locks.some((n) => !n.startsWith('route-plotter-v4.'))) wrong.push(`${when}, v4 asked for the locks ${JSON.stringify(w.locks)}`);
          };
          compare(await v3.evaluate(V3_READ), 'with v4 open');
          const w = await page.evaluate(() => window.__v4Storage);
          watched(w, 'with v4 open');
          await page.reload();
          await page.locator('header h1').waitFor();
          const started = await page.waitForFunction(() => window.__v4Storage?.opened.length > 0 && window.__v4Storage.locks.length > 0, undefined, { timeout: 6000 }).then(() => true, () => false);
          if (!started) wrong.push('after a reload v4 opened no database or asked for no lock within 6 s');
          await page.waitForTimeout(1800);
          compare(await v3.evaluate(V3_READ), 'after v4 reloaded');
          const again = await page.evaluate(() => window.__v4Storage);
          watched(again, 'after v4 reloaded');
          await page.goto('about:blank');
          await v3.waitForTimeout(500);
          compare(await v3.evaluate(V3_READ), 'after v4 left');
          const ok = `v3's ${before.local.length} keys and values, its database ${V3_DATABASE} (${before.stores[0]}; its store's keys and records byte for byte) and its ${before.held.length} held locks were as seeded after v4 offered, restored and discarded, and wrote its own session, again after v4's page reloaded and again after it left; v4 called no clear(), touched no key named routePlotter_ (${w.storage.length} storage calls, then ${again.storage.length} after the reload), opened only ${[...new Set([...w.opened, ...again.opened])].join(', ')}, deleted no database, asked only for locks named route-plotter-v4. (${w.locks.length}, then ${again.locks.length}); after Restore the timeline read 0:06 of 0:06 and the route list one route of two points, drawn`;
          record('3.3.4', !wrong.length, wrong.length ? wrong.join('; ') : ok);
          record('3.3.6', !wrong.length, wrong.length ? wrong.join('; ') : ok);
        } finally {
          await v3.close();
        }
      },
    },
    {
      // CORE-09 stage 3 (round 2 of group 4, review S4; ENTRIES-mount's CORE-09.A?: Open's notice, then autosave's
      // problem, then the offer): the notice place with all three standing (the state recovery-offered, the browser then
      // refusing every write of the tab's session and a point drawn, so the problem shows; then a text file chosen with
      // Open, so its refusal shows). 1.3.2: the place's three children in that order in the document, drawn top to
      // bottom, and read in that order in main's tree (Open's alert, the problem's icon and words, the region "Saved
      // sessions"), all before the region "Points". 2.4.3: from the banner's blank corner Tab meets "Open project",
      // "Help", Open's "Close" (in its alert), then the offer's six buttons in their rows' order, and nothing in the
      // problem's box, which has no control.
      name: 'recovery-notices-in-order',
      method: 'j-order',
      rows: ['1.3.2', '2.4.3'],
      run: async ({ page, open, record }) => {
        await open('recovery-offered');
        await writesRefused(page, true);
        await tapPreview(page, TAPS[0]);
        await page.locator(`.frame__notice > .cds--inline-notification:has(.cds--inline-notification__title:text-is("${NOTICE_SAYS.title}"))`).waitFor({ timeout: 6000 });
        await choose(page, TEXT_FILE);
        await alerts(page).first().waitFor({ timeout: 5000 }).catch(() => undefined);
        const reading = [], focus = [];
        const place = await page.locator('.frame__notice').evaluate((n, title) => [...n.children].map((c) => {
          const r = c.getBoundingClientRect();
          const which = c.getAttribute('role') === 'alert' ? 'Open\'s notice'
            : c.querySelector('.cds--inline-notification__title')?.textContent === title ? 'the problem'
              : c.matches('section') && c.querySelector('h2')?.textContent === 'Saved sessions' ? 'the offer' : `${c.tagName.toLowerCase()} ${c.className}`;
          return { which, top: r.top, bottom: r.bottom };
        }), NOTICE_SAYS.title);
        const want = ["Open's notice", 'the problem', 'the offer'];
        if (JSON.stringify(place.map((p) => p.which)) !== JSON.stringify(want)) reading.push(`the notice place holds ${JSON.stringify(place.map((p) => p.which))}, reviewed ${JSON.stringify(want)}`);
        place.forEach((p, i) => { if (i && p.top < place[i - 1].bottom - 1) reading.push(`${p.which} starts at ${Math.round(p.top)} px, above the end of ${place[i - 1].which} (${Math.round(place[i - 1].bottom)} px)`); });
        const tree = (await page.locator('main').ariaSnapshot()).split('\n');
        const at = (test) => tree.findIndex(test);
        const lines = [
          ["Open's alert", at((l) => l === '  - alert:')],
          ["the problem's icon", at((l) => l === `  - img "${NOTICE_SAYS.icon}"`)],
          ["the problem's words", at((l) => l.startsWith('  - text: ') && l.includes(NOTICE_SAYS.title))],
          ['the region "Saved sessions"', at((l) => l === '  - region "Saved sessions":')],
          ['the region "Points"', at((l) => l === '  - region "Points":')],
        ];
        for (const [what, i] of lines) if (i < 0) reading.push(`main's tree held no line for ${what}`);
        if (lines.every(([, i]) => i >= 0)) lines.forEach(([what, i], k) => { if (k && i <= lines[k - 1][1]) reading.push(`main's tree reads ${what} (line ${i + 1}) before ${lines[k - 1][0]} (line ${lines[k - 1][1] + 1})`); });
        record('1.3.2', !reading.length, reading.length ? reading.join('; ') : `with Open's refusal, autosave's problem and the offer all standing, the notice place holds them in that order, drawn top to bottom, and main's tree reads Open's alert (line ${lines[0][1] + 1}), the problem's icon and words (${lines[1][1] + 1}, ${lines[2][1] + 1}) and the region "Saved sessions" (${lines[3][1] + 1}) before the region "Points" (${lines[4][1] + 1})`);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.mouse.click(1, 1);
        const met = [];
        for (let i = 0; i < 9; i++) {
          await page.keyboard.press('Tab');
          met.push(await page.evaluate((title) => {
            const e = document.activeElement, c = e?.closest('.frame__notice > *');
            const where = !c ? 'outside the notice place' : c.getAttribute('role') === 'alert' ? "in Open's notice" : c.querySelector('.cds--inline-notification__title')?.textContent === title ? 'in the problem' : c.matches('section') ? `in the offer's row ${[...c.querySelectorAll('li')].findIndex((li) => li.contains(e)) + 1}` : 'elsewhere in the notice place';
            return `"${e?.getAttribute('aria-label') ?? e?.textContent?.trim() ?? ''}" ${where}`;
          }, NOTICE_SAYS.title));
        }
        const reviewed = ['"Open project" outside the notice place', '"Help" outside the notice place', `"Close" in Open's notice`, ...[1, 2].flatMap((r) => [...(r === 1 ? ['Restore'] : []), 'Keep for later', 'Discard'].map((b) => `"${b}" in the offer's row ${r}`))];
        // The second row (a kept session) has no Restore, so Tab meets eight in the place and the banner; the ninth press
        // goes on past the offer.
        const first = met.slice(0, reviewed.length);
        if (JSON.stringify(first) !== JSON.stringify(reviewed)) focus.push(`Tab met ${JSON.stringify(first)}, reviewed ${JSON.stringify(reviewed)}`);
        if (met.some((m) => m.endsWith('in the problem'))) focus.push('Tab met a control in the problem\'s box');
        if (met[reviewed.length]?.includes('notice place') && !met[reviewed.length].includes('outside')) focus.push(`after the offer Tab met ${met[reviewed.length]}`);
        record('2.4.3', !focus.length, focus.length ? focus.join('; ') : `from the banner's corner Tab met ${reviewed.join(', ')}, then ${met[reviewed.length]}: Open's notice before the offer, nothing in the problem's box`);
      },
    },
    {
      // 2.1.1 (CORE-12 stage 4, PROBE-279's journey 1): Head colour by its keys, "Line’s colour" among its picks.
      // Route 1 chosen by Enter on its row; Tab from "Head" enters Head colour on its picked swatch, "Near black";
      // ArrowLeft picks "Line’s colour" (its words under the group read "Line’s colour"), ArrowRight "Near black"
      // again and ArrowRight once more "Black"; then Undo's chord, three times from the radio (not a typing place),
      // gives back "Near black", then "Line’s colour", then "Near black", one pick a step, each said "Undo". With
      // "Line’s colour" focused by the keyboard its ring is read too and fails 2.1.1, but claims nothing for 2.4.13
      // (the catalogue lists only the focus method for it, which the route panel's states give it): in normal colours
      // and forced, a 2 px solid outline, 2 px off, round the whole option, its chip and its words inside that box, and
      // none on the chip alone (PROBE-279, the cold review's point 1). A planted fault (the ring back round the chip
      // only, swatchLook.css) turns it red alone.
      name: 'route-panel-follow-pick',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [], rings = [];
        const read = () => page.evaluate(() => {
          const g = document.getElementById('lead-head-colour');
          const name = (i) => (i ? i.getAttribute('aria-label') ?? i.textContent ?? '' : null);
          const f = document.activeElement;
          return {
            picked: name(g?.querySelector('[role=radio][aria-checked=true]')),
            focus: f && g?.contains(f) ? name(f) : (f?.id || 'elsewhere'),
            words: document.getElementById('lead-head-colour-value')?.textContent ?? null
          };
        });
        const ring = () => page.evaluate(() => {
          // PROBE-282: the radio is the whole option, its chip and words inside it; its ring is the radio's own.
          const i = document.activeElement, opt = i?.matches('[role=radio]') ? i : null,
            chip = opt?.querySelector('.rp-swatch__chip');
          if (!opt || !chip) return null;
          const o = getComputedStyle(opt), ob = opt.getBoundingClientRect(), cb = chip.getBoundingClientRect(),
            tb = opt.querySelector('.rp-swatch__text')?.getBoundingClientRect();
          const inside = (b) => !!b && b.left >= ob.left - 0.5 && b.right <= ob.right + 0.5 && b.top >= ob.top - 0.5
            && b.bottom <= ob.bottom + 0.5;
          return {
            visible: i.matches(':focus-visible'), option: `${o.outlineStyle} ${o.outlineWidth} ${o.outlineOffset}`,
            chip: getComputedStyle(chip).outlineStyle, holds: inside(cb) && inside(tb)
          };
        });
        await routeByKey(page, 0);
        await page.locator('#lead-head').focus();
        await page.keyboard.press('Tab');
        const steps = [['Tab from "Head"', null, 'Near black', '"Near black, #111111"'],
          ['ArrowLeft', 'ArrowLeft', LINES_COLOUR, LINES_COLOUR],
          ['ArrowRight', 'ArrowRight', 'Near black', 'Near black, #111111'],
          ['ArrowRight again', 'ArrowRight', 'Black', 'Black, #000000']];
        for (const [what, key, want, words] of steps) {
          if (key) await page.keyboard.press(key);
          await twoFrames(page);
          const at = await read();
          const shown = words.replace(/^"|"$/g, '');
          if (at.picked !== want || at.focus !== want || at.words !== shown) wrong.push(`${what}: Head colour read `
            + `${JSON.stringify(at)}, not "${want}" picked and focused, "${shown}" under it`);
          if (want === LINES_COLOUR) {
            for (const forced of [false, true]) {
              await page.emulateMedia({ forcedColors: forced ? 'active' : 'none' });
              const r = await ring();
              if (!r || !r.visible || r.option !== 'solid 2px 2px' || r.chip !== 'none' || !r.holds)
                rings.push(`${forced ? 'with colours forced' : 'in normal colours'}, "${LINES_COLOUR}" focused by the `
                  + `keyboard read ${JSON.stringify(r)}: not a 2px solid ring 2px off round the whole option, chip and `
                  + `words inside it, none on the chip`);
            }
            await page.emulateMedia({ forcedColors: 'none' });
          }
        }
        for (const want of ['Near black', LINES_COLOUR, 'Near black']) {
          if (!(await quiet(page))) wrong.push('the status region did not come back to empty before an Undo');
          await page.keyboard.press(UNDO);
          const undone = await comesToWords(page, 'Undo');
          await twoFrames(page);
          const at = await read();
          if (!undone || at.picked !== want) wrong.push(`Undo's chord on Head colour `
            + `${undone ? 'said "Undo"' : 'did not say "Undo"'} and Head colour read ${JSON.stringify(at)}: `
            + `not "${want}" picked again, one pick undone`);
        }
        record('2.1.1', !wrong.length && !rings.length, [...wrong, ...rings].join('; ') || `Head colour by its keys: `
          + `Tab from "Head" enters it on its picked swatch, "Near black"; ArrowLeft picks "${LINES_COLOUR}" `
          + `(its words under the group say so), ArrowRight "Near black" and again "Black"; Undo's chord on it three `
          + `times gives back "Near black", "${LINES_COLOUR}" and "Near black", one pick a step, each said "Undo"; `
          + `held with no row of its own: "${LINES_COLOUR}", focused by the keyboard, has a 2px solid ring 2px off `
          + `round the whole option, its chip and words inside it, and none on the chip, in normal colours and forced`);
      },
    },
    {
      // 2.4.3 (CORE-12 stage 4, PROBE-279's journey 2): Trail length's hand-over. Trail length is shown only while the
      // line appears as a trail, so it can go while it holds focus; focus then goes to Appearance, the control that
      // says why (LineSection.tsx, the kit's handFocusOn), never to the page. Appearance is a select, a typing place,
      // so changing it by its keys takes focus there first and proves nothing; the one way Trail length goes under its
      // own focus is an Undo pressed in it (a slider is no typing place: keydown.ts). Route 1 chosen by Enter; "Trail"
      // picked on Appearance by its letter T; Tab meets Trail length (20%); ArrowRight makes it 21; Undo's chord there
      // gives back 20 with focus kept; Undo's chord again gives back "Grows behind the lead", Trail length goes and
      // focus is on Appearance; Tab from there meets "Show lead". A planted fault (no hand-over as Trail length goes)
      // turns it red alone.
      name: 'route-panel-trail-goes',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const wrong = [];
        const at = () => page.evaluate(() => ({
          appearance: document.getElementById('line-appearance')?.value ?? null,
          trail: document.getElementById('line-trail-length')?.value ?? null }));
        await routeByKey(page, 0);
        await page.locator('#line-appearance').focus();
        await page.keyboard.press('t');
        await twoFrames(page);
        await tab();
        const inTrail = await routeFocus(page);
        if (inTrail !== '#line-trail-length'
          || JSON.stringify(await at()) !== JSON.stringify({ appearance: 'trail', trail: '20' }))
          wrong.push(`"Trail" picked by T and Tab pressed: focus on ${inTrail}, the line read `
            + `${JSON.stringify(await at())}: not Trail length, at 20, the line a trail`);
        await page.keyboard.press('ArrowRight');
        await twoFrames(page);
        await page.keyboard.press(UNDO);
        const kept = await routeFocusComes(page, '#line-trail-length');
        if (kept !== '#line-trail-length' || (await at()).trail !== '20') wrong.push(`ArrowRight then Undo's chord in `
          + `Trail length: focus on ${kept}, it read ${JSON.stringify(await at())}: not kept in it, back at 20`);
        await page.keyboard.press(UNDO);
        const handed = await routeFocusComes(page, '#line-appearance');
        const after = await at();
        if (handed !== '#line-appearance' || after.appearance !== 'grows' || after.trail !== null)
          wrong.push(`Undo's chord again: focus on ${handed}, the line read ${JSON.stringify(after)}: not on `
            + `Appearance, back to "Grows behind the lead", Trail length gone`);
        else {
          await tab();
          const next = await routeFocus(page);
          if (next !== '#lead-visible') wrong.push(`Tab from Appearance met ${next}, not "Show lead"`);
        }
        record('2.4.3', !wrong.length, wrong.join('; ') || 'with focus in Trail length (the line a trail), Undo\'s '
          + 'chord takes the trail away and Trail length with it; focus goes to Appearance, the control that took it '
          + 'away, never to the page, and Tab from there meets "Show lead"; an Undo of a step of Trail length\'s own '
          + 'keeps focus in it');
      },
    },
    {
      // 2.4.3 (CORE-12 stage 4, PROBE-279's journey 3): Head and Head colour go with Show lead, while one may hold
      // focus; focus then goes to Show lead, never to the page. Route 1 chosen by Enter; Show lead turned off and on by
      // Space (two steps); Tab from "Head" enters Head colour on "Near black"; Undo's chord there (a radio, no typing
      // place) turns Show lead off again: Head and Head colour go and focus is on Show lead, which reads off; Tab from
      // there meets "Timed by".
      name: 'route-panel-lead-off',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const wrong = [];
        const lead = () => page.evaluate(() => ({
          shows: document.getElementById('lead-visible')?.getAttribute('aria-checked') ?? null,
          head: !!document.getElementById('lead-head'), colour: !!document.getElementById('lead-head-colour') }));
        await routeByKey(page, 0);
        await page.locator('#lead-visible').focus();
        await page.keyboard.press('Space');
        await twoFrames(page);
        const off = await lead();
        await page.keyboard.press('Space');
        await twoFrames(page);
        const on = await lead();
        if (off.shows !== 'false' || off.head || off.colour || on.shows !== 'true' || !on.head || !on.colour)
          wrong.push(`Space on Show lead, then again, read ${JSON.stringify(off)} then ${JSON.stringify(on)}: not off `
            + `with Head and Head colour gone, then on with both back`);
        await page.locator('#lead-head').focus();
        await tab();
        const inColour = await routeFocus(page);
        if (inColour !== 'radio "Near black"')
          wrong.push(`Tab from "Head" met ${inColour}, not Head colour's "Near black"`);
        await page.keyboard.press(UNDO);
        const handed = await routeFocusComes(page, '#lead-visible');
        const after = await lead();
        if (handed !== '#lead-visible' || after.shows !== 'false' || after.head || after.colour)
          wrong.push(`Undo's chord in Head colour: focus on ${handed}, the lead read ${JSON.stringify(after)}: not on `
            + `Show lead, off, Head and Head colour gone`);
        else {
          await tab();
          const next = await routeFocus(page);
          if (next !== '#lead-timing') wrong.push(`Tab from Show lead met ${next}, not "Timed by"`);
        }
        record('2.4.3', !wrong.length, wrong.join('; ') || 'with focus in Head colour, Undo\'s chord turns Show lead '
          + 'off again and takes Head and Head colour away; focus goes to Show lead, never to the page, and Tab from '
          + 'there meets "Timed by"');
      },
    },
    {
      // 2.4.3 (CORE-12 stage 4; the walk could not reach it, WALK-279 W-4): Speed or Total time going while focused.
      // Timed by names which of the two is shown, and as one goes under focus LeadSection.tsx hands focus to Timed by.
      // On the page no key reaches that: Timed by is a select, a typing place, so its keys take focus there first (and
      // Undo's chord there is the browser's, W-3), and in either field Undo's chord is the field's own text undo. What
      // does take either field away under its focus is another project opened under it by Open project's chord (the
      // one chord a typing field keeps, CORE-12.A14): the Open clears the selection (W-5), so the route's whole
      // contents go, and focus then goes to the group "Route settings" (RoutePanel.tsx), never to the page. So: (1)
      // Route 1 chosen by Enter, Timed by changed by its letters, T then S, focus kept on it each time, the field shown
      // as named (Total time 10000, then Speed 0.2) and met by Tab after it; (2) the journeys' project with a second
      // route opened, Route 1 chosen, focus in Speed, Open project's chord and the same project chosen: no question,
      // the group shows its line and holds focus; (3) the same with Route 1 timed by total time and focus in Total
      // time. The hand-over to Timed by itself is held by unit tests only (LeadSection.test.ts, handFocus.test.ts). A
      // planted fault (the panel's container left unfocusable) would turn (2) and (3) red.
      name: 'route-panel-speed-goes',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record, tab }) => {
        await open('shell');
        const wrong = [];
        const field = () => page.evaluate(() => ({
          speed: document.getElementById('lead-speed')?.value ?? null,
          total: document.getElementById('lead-total-time')?.value ?? null }));
        await routeByKey(page, 0);
        // A select's letters search as one word for a second (the browser's); T and S are a second apart.
        for (const [key, want, id] of [['t', { speed: null, total: '10000' }, '#lead-total-time'],
          ['s', { speed: '0.2', total: null }, '#lead-speed']]) {
          await page.locator('#lead-timing').focus();
          await page.waitForTimeout(1100);
          await page.keyboard.press(key);
          await twoFrames(page);
          const kept = await routeFocus(page), now = await field();
          if (kept !== '#lead-timing' || JSON.stringify(now) !== JSON.stringify(want))
            wrong.push(`${key.toUpperCase()} on Timed by: focus on ${kept}, the fields read ${JSON.stringify(now)}: `
              + `not kept on Timed by, reading ${JSON.stringify(want)}`);
          await tab();
          const next = await routeFocus(page);
          if (next !== id) wrong.push(`Tab from Timed by met ${next}, not ${id}`);
        }
        for (const [what, id, mod] of [['Speed', 'lead-speed', null],
          ['Total time', 'lead-total-time', (g) => { g.scene.routes[0].settings.lead.timing = 'total time'; }]]) {
          await open('shell');
          const file = await routesFile(`${id}.zip`, mod);
          if (!(await choose(page, file)) || !(await saysOpened(page)) || !(await quiet(page))) {
            wrong.push(`the project for ${what} did not open`); continue;
          }
          await routeByKey(page, 0);
          await page.locator(`#${id}`).focus();
          if (!(await openByChord(page, file))) {
            wrong.push(`Open project's chord in ${what} opened no file chooser`); continue;
          }
          const said = await saysOpened(page);
          const asked = await page.getByRole('dialog', { name: 'Replace your route?' }).count();
          const gone = await page.waitForFunction((i) => !document.getElementById(i), id, { timeout: 3000 })
            .then(() => true, () => false);
          const at = await routeFocusComes(page, `the group "${ROUTE_SETTINGS}"`);
          const line = await page.locator('.route-panel__none').textContent().catch(() => null);
          if (!said || asked || !gone || at !== `the group "${ROUTE_SETTINGS}"` || line !== ROUTE_NONE)
            wrong.push(`with focus in ${what}, the project opened under it by Open project's chord: `
              + `${said ? 'said' : 'not said'}, ${asked} question(s), the field ${gone ? 'gone' : 'still there'}, the `
              + `panel's line ${JSON.stringify(line)}, focus on ${at}: not opened unasked, the field gone with the `
              + `route's contents, focus on the group "${ROUTE_SETTINGS}", never the page`);
        }
        record('2.4.3', !wrong.length, wrong.join('; ') || `Timed by changed by its letters keeps focus on it and `
          + `shows the field it names (Total time, then Speed), met by Tab after it; with focus in Speed, and in Total `
          + `time for a route timed by total time, another project opened under it by Open project's chord (the one `
          + `way either goes under its own focus on the page) takes the field away with the route's contents (no route `
          + `is selected after an Open), and focus goes to the group "${ROUTE_SETTINGS}", never to the page`);
      },
    },
    {
      // 2.4.3 (CORE-12 stage 4, PROBE-279's journey 4): a change of the route shown under focus. RoutePanel.tsx makes a
      // route's controls afresh for another route (keyed by its id) and puts focus on the control with the same id in
      // the new contents, else on the group "Route settings", never on the page. The journeys' project with a second
      // route opened. (1) Route 2 chosen by Enter on its row, Width moved one step by ArrowRight (4); Route 1 chosen,
      // focus on its Width (3, the element marked); Undo's chord there (a slider, no typing place) undoes Route 2's
      // step, which shows Route 2 again: Route 2's row is selected, Width reads 3 and holds focus, and it is a new
      // element, not Route 1's. (2) "abc" entered in Route 1's Speed and refused (marked); Route 2 chosen by Enter on
      // its row: Route 2's Speed reads its own 0.2, unmarked, with no words, the refusal not carried across. (3) The
      // journeys' project with no route opened, "Add route" pressed by Enter, focus on the new route's Width; Undo's
      // chord takes the route away: the group shows its line and holds focus. A planted fault (the contents not keyed
      // by the route's id) turns it red alone.
      name: 'route-panel-route-change',
      method: 'keyboard',
      rows: ['2.4.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        const chosen = async () => (await routeRows(page)).findIndex((r) => r.endsWith('[selected]'));
        if (!(await openTwoRoutes(page))) wrong.push('the project with a second route did not open');
        else {
          await routeByKey(page, 1);
          await page.locator('#line-width').focus();
          await page.keyboard.press('ArrowRight');
          await twoFrames(page);
          const moved = await page.locator('#line-width').inputValue();
          await routeByKey(page, 0);
          await page.locator('#line-width').evaluate((e) => { e.dataset.a11yRouteOne = ''; e.focus(); });
          const one = await page.locator('#line-width').inputValue();
          if (moved !== '4' || one !== '3')
            wrong.push(`Route 2's Width moved by ArrowRight read ${moved}, Route 1's ${one}: not 4 and 3`);
          await page.keyboard.press(UNDO);
          await comesToWords(page, 'Undo');
          const at = await routeFocusComes(page, '#line-width');
          const fresh = await page.evaluate(() => document.activeElement?.id === 'line-width'
            && !('a11yRouteOne' in document.activeElement.dataset));
          const row = await chosen(), width = await page.locator('#line-width').inputValue().catch(() => null);
          if (row !== 1 || width !== '3' || at !== '#line-width' || !fresh) wrong.push(`Undo's chord in Route 1's `
            + `Width: row ${row + 1} selected, Width ${width}, focus on ${at}`
            + `${fresh ? '' : ', the element Route 1\'s own'}: not Route 2 shown again, its Width back at 3, focus on `
            + `Width made afresh for it`);
          await routeByKey(page, 0);
          await typeOver(page, 'lead-speed', 'abc');
          await page.keyboard.press('Enter');
          const refused = await fieldReads(page, 'lead-speed');
          if (!refused?.invalid || refused.error !== NOT_A_NUMBER) wrong.push(`"abc" entered in Route 1's Speed read `
            + `${JSON.stringify(refused)}: not marked, ${JSON.stringify(NOT_A_NUMBER)} under it`);
          await routeByKey(page, 1);
          const other = await fieldReads(page, 'lead-speed');
          if ((await chosen()) !== 1 || !other || other.value !== '0.2' || other.invalid || other.error)
            wrong.push(`Route 2 chosen after a refusal in Route 1's Speed: row ${(await chosen()) + 1} selected, its `
              + `Speed read ${JSON.stringify(other)}: not Route 2's own 0.2, unmarked, with no words`);
        }
        await open('shell');
        const add = page.getByRole('button', { name: 'Add route', exact: true });
        if (!(await openNoRoutes(page)) || !(await add.isVisible()))
          wrong.push('the journeys\' project with no route did not open to "Add route"');
        else {
          await add.focus();
          await page.keyboard.press('Enter');
          await page.locator('#line-width').waitFor({ timeout: 3000 }).catch(() => undefined);
          await page.locator('#line-width').focus().catch(() => undefined);
          await page.keyboard.press(UNDO);
          const at = await routeFocusComes(page, `the group "${ROUTE_SETTINGS}"`);
          const line = await page.locator('.route-panel__none').textContent().catch(() => null);
          if (at !== `the group "${ROUTE_SETTINGS}"` || line !== ROUTE_NONE) wrong.push(`with focus in the new route's `
            + `Width, Undo's chord took the route away and focus was on ${at}, the panel's line `
            + `${JSON.stringify(line)}: not on the group "${ROUTE_SETTINGS}" with its line`);
        }
        record('2.4.3', !wrong.length, wrong.join('; ') || `with focus on Route 1's Width, an Undo that shows Route 2 `
          + `again puts focus on Route 2's Width, a control made afresh for it; a refusal in Route 1's Speed is not `
          + `carried to Route 2's, which reads its own value; with focus on a route's Width, an Undo that takes the `
          + `route away puts focus on the group "${ROUTE_SETTINGS}", which says to choose a route, never on the page`);
      },
    },
    {
      // 3.3.1 and 4.1.3 (CORE-12 stage 4, PROBE-279's journey 5): a refusal in the route panel's number fields. Route 1
      // chosen by Enter. 5 typed in Speed (past 4) and entered, then -1 in Starts at (below 0): each time the field
      // keeps the text, is marked aria-invalid, and the range's words (the declaration's own) are shown under it, tied
      // by aria-errormessage and in its accessible description (aria-describedby), focus kept; the status region says
      // the words once; Escape gives the held value back with no error. Before them Width was moved one step by
      // ArrowRight (3 to 4), a real step; after them, focus taken off, Undo's chord says "Undo" and gives Width back
      // its 3 while Speed and Starts at still read 0.2 and 0, so the last step was Width's: no refusal set anything or
      // made an undo step. In all the status region said the two refusals' words and "Undo", in order, and nothing
      // else.
      name: 'route-panel-field-refusal',
      method: 'j-forms',
      rows: ['3.3.1', '4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [], status = [];
        await routeByKey(page, 0);
        await page.locator('#line-width').focus();
        await page.keyboard.press('ArrowRight');
        await twoFrames(page);
        if ((await page.locator('#line-width').inputValue()) !== '4')
          wrong.push(`ArrowRight on Width read ${await page.locator('#line-width').inputValue()}, not 4`);
        await quiet(page);
        const heard = await hear(page);
        for (const [id, label, typed, held, words] of [['lead-speed', 'Speed', '5', '0.2', SPEED_RANGE],
          ['lead-starts-at', 'Starts at', '-1', '0', STARTS_RANGE]]) {
          await typeOver(page, id, typed);
          await page.keyboard.press('Enter');
          await twoFrames(page);
          const r = await fieldReads(page, id);
          if (!r || r.value !== typed || !r.invalid || !r.tied || r.error !== words || !r.under || !r.focus
            || !(r.describedBy ?? '').split(' ').includes(r.tied)) wrong.push(`${typed} entered in ${label} read `
            + `${JSON.stringify(r)}: not kept, marked aria-invalid, ${JSON.stringify(words)} shown under it, tied by `
            + `aria-errormessage and aria-describedby, focus kept`);
          if (!(await comesToWords(page, words)))
            status.push(`the status region did not say ${JSON.stringify(words)} for ${label}`);
          await page.keyboard.press('Escape');
          await twoFrames(page);
          const back = await fieldReads(page, id);
          if (!back || back.value !== held || back.invalid || back.error)
            wrong.push(`Escape in ${label} after the refusal read ${JSON.stringify(back)}: not its held ${held}, `
              + `with no error`);
          if (!(await quiet(page)))
            status.push(`the status region did not come back to empty after ${label}'s refusal`);
        }
        await page.evaluate(() => (document.activeElement instanceof HTMLElement
          ? document.activeElement.blur() : undefined));
        await page.keyboard.press(UNDO);
        const undone = await comesToWords(page, 'Undo');
        const values = await page.evaluate(() => [document.getElementById('line-width')?.value,
          document.getElementById('lead-speed')?.value, document.getElementById('lead-starts-at')?.value]);
        if (!undone || JSON.stringify(values) !== JSON.stringify(['3', '0.2', '0'])) wrong.push(`Undo's chord after `
          + `the two refusals ${undone ? 'said "Undo"' : 'did not say "Undo"'} and Width, Speed and Starts at read `
          + `${JSON.stringify(values)}: not Width's step undone (3) with 0.2 and 0 as they were, so a refusal set `
          + `something or made an undo step`);
        await quiet(page);
        const all = await heard();
        if (JSON.stringify(all) !== JSON.stringify([SPEED_RANGE, STARTS_RANGE, 'Undo'])) status.push(`the status `
          + `region said ${JSON.stringify(all)}, not the two refusals' words once each, then "Undo"`);
        record('3.3.1', !wrong.length, wrong.join('; ') || `5 entered in Speed and -1 in Starts at are each refused `
          + `where they are made: the text kept, the field marked aria-invalid, the range's words shown under it `
          + `(${JSON.stringify(SPEED_RANGE)}, ${JSON.stringify(STARTS_RANGE)}), tied by aria-errormessage and `
          + `aria-describedby, focus kept; Escape gives the held value back; nothing was set and no undo step made `
          + `(Undo's chord after them undoes the step before them, Width's)`);
        record('4.1.3', !status.length, status.join('; ') || 'each refusal\'s words were said once in the status '
          + 'region, focus left in the field, and nothing else was said but "Undo" for the Undo after');
      },
    },
    {
      // 3.3.1 (sub-chat 284, Codex round 1 of CORE-12's landing, blocking; wish CORE-12.7): a pick of the route
      // panel's Colour refused while a slider's drag is held open is identified in words shown under the swatches.
      // Route 1 chosen by Enter. The pointer held on Width, Shift+Tab meets Colour on its picked swatch and ArrowRight
      // asks for the next: the pick is refused, the picked swatch stays picked, and the refusal's words are the element
      // the radio group's aria-describedby names, drawn under the swatches inside the window. They can be read where
      // they are drawn (the topmost element at three points across each line of their text is the words or within
      // them, no ancestor's overflow or clip-path cuts them), their computed colour is at 7:1 or more on what stands
      // behind them (inkChecks), and with colours forced, light and dark, they are still shown at 7:1, in the system's
      // own text colour. The pointer let go, they stay until the next pick is taken: ArrowRight then picks, and the
      // words go from the page and from the group's description. A planted fault (the rule in swatchLook.css that shows
      // them taken out, so Carbon's display: none hides them again) turns it red alone (PROBE-284/plant-P11.log).
      name: 'route-panel-colour-refusal',
      method: 'j-forms',
      rows: ['3.3.1'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        const wrong = [], read = [];
        const GESTURE_OPEN = 'Another change is in progress. Finish it, then try again.';
        const GROUP = '#line-colour [role=radiogroup]';
        // The group's picked swatch, focus, and the element its aria-describedby names with the refusal's words:
        // whether it is drawn, inside the window and under the swatches, and how many such words the page holds.
        const colourReads = () => page.evaluate(([sel, text]) => {
          const g = document.querySelector(sel);
          if (!g) return null;
          const words = (x) => (x.textContent ?? '').replace(/\s+/g, ' ').trim();
          const ids = (g.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
          const x = ids.map((i) => document.getElementById(i)).find((e) => !!e && words(e) === text);
          const r = x?.getBoundingClientRect(), c = x ? getComputedStyle(x) : null, row = g.getBoundingClientRect();
          const near = (n) => n.children.length === 0 && words(n) === text && !n.closest('[role=status]');
          return {
            picked: g.querySelector('[role=radio][aria-checked=true]')?.getAttribute('aria-label') ?? null,
            focus: !!document.activeElement?.closest(sel), describedBy: g.getAttribute('aria-describedby'),
            named: x ? x.id : null,
            drawn: !!x && r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none',
            inWindow: !!x && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
            under: !!x && r.top >= row.bottom - 1,
            box: x ? `${Math.round(r.width)}x${Math.round(r.height)}`
              + ` at ${Math.round(r.left)},${Math.round(r.top)}` : null,
            onPage: [...document.querySelectorAll('body *')].filter(near).length,
          };
        }, [GROUP, GESTURE_OPEN]);
        // Whether the words named `id` can be read where they are drawn: the shortfalls as words.
        const legible = (id) => page.evaluate((i) => {
          const e = document.getElementById(i);
          if (!e) return ['not on the page'];
          const short = [], box = e.getBoundingClientRect();
          for (let n = e; n && n !== document.documentElement; n = n.parentElement) {
            const s = getComputedStyle(n), q = n.getBoundingClientRect();
            const name = n === e ? 'the words' : `<${n.tagName}>`;
            if (s.clipPath !== 'none') short.push(`${name} has clip-path ${s.clipPath}`);
            const cuts = q.left > box.left + 1 || q.top > box.top + 1
              || q.right < box.right - 1 || q.bottom < box.bottom - 1;
            const clips = s.overflowX !== 'visible' || s.overflowY !== 'visible';
            if (n !== e && clips && cuts) short.push(`${name}, overflow ${s.overflowX} ${s.overflowY}, cuts them`);
          }
          const range = document.createRange();
          range.selectNodeContents(e);
          const lines = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
          if (!lines.length) short.push('their text draws no line');
          for (const r of lines) {
            for (const f of [0.25, 0.5, 0.75]) {
              const x = r.left + r.width * f, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
              const top = hit ? `<${hit.tagName}>` : 'nothing';
              if (!hit || (hit !== e && !e.contains(hit))) {
                short.push(`at ${Math.round(x)},${Math.round(y)} the topmost element is ${top}, not the words`);
              }
            }
          }
          return short;
        }, id);
        await routeByKey(page, 0);
        const width = page.locator('#line-width');
        await width.scrollIntoViewIfNeeded();
        const before = await colourReads();
        if (!before || !before.picked || before.named) {
          wrong.push(`at rest "Colour" read ${JSON.stringify(before)}: not on the page with a picked swatch,`
            + ' or already naming the refusal');
        }
        const press = await centreOf(width);
        let refused = null;
        await pointer.down(press.x, press.y);
        try {
          await page.keyboard.press('Shift+Tab');
          if (!(await focusOn(page, `${GROUP} [role=radio]`))) {
            const met = await named(page.locator(':focus')).catch(() => 'nothing');
            wrong.push(`with the pointer held on "Width", Shift+Tab met ${met}, not a swatch of "Colour"`);
          } else {
            await page.keyboard.press('ArrowRight');
            await page.waitForTimeout(150);
            refused = await colourReads();
            if (!refused || refused.picked !== before?.picked || !refused.focus || !refused.named) {
              wrong.push(`ArrowRight in "Colour" while the pointer was held on "Width" read ${JSON.stringify(refused)}:`
                + ` not left on ${before?.picked}, focus in the group, with ${JSON.stringify(GESTURE_OPEN)} named by`
                + ' its aria-describedby');
              refused = null;
            } else if (!refused.drawn || !refused.inWindow || !refused.under) {
              wrong.push('refused, "Colour" names the refusal by its aria-describedby, but the words are not drawn'
                + ` under the swatches inside the window: ${JSON.stringify(refused)}`);
            } else {
              const words = page.locator(`[id="${refused.named}"]`);
              const check = [['the refusal under "Colour"', words, null, 7]];
              const ink = await inkChecks(check);
              const forced = await forcedInk(page, check);
              const cannot = (when) => (w) => `${when}, the words under "Colour" cannot be read: ${w}`;
              const unread = (await legible(refused.named)).map(cannot('refused'));
              const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
              const system = [];
              try {
                for (const scheme of ['light', 'dark']) {
                  await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
                  const m = await words.evaluate((e) => {
                    const probe = document.createElement('span');
                    probe.style.color = 'CanvasText';
                    document.body.append(probe);
                    const canvasText = getComputedStyle(probe).color;
                    probe.remove();
                    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
                    const shown = r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none';
                    return { shown, ink: c.color, canvasText };
                  });
                  if (!m.shown || m.ink !== m.canvasText) {
                    system.push(`with colours forced (${scheme}), the refusal under "Colour" read ${JSON.stringify(m)}:`
                      + ' not shown in the system\'s text colour');
                  }
                  unread.push(...(await legible(refused.named)).map(cannot(`with colours forced (${scheme})`)));
                }
              } finally {
                await page.emulateMedia({ forcedColors: 'none', colorScheme: dark ? 'dark' : 'light' });
              }
              wrong.push(...ink.short, ...forced.short, ...system, ...unread);
              read.push(`refused, "Colour" left on ${refused.picked}, the words drawn ${refused.box}, under the`
                + ` swatches, legible in normal and forced colours; ${ink.read.join(', ')}; ${forced.read.join('; ')}`);
            }
          }
        } finally {
          await pointer.up();
        }
        if (refused) {
          await page.waitForTimeout(150);
          const after = await colourReads();
          if (!after || !after.named || !after.drawn) {
            wrong.push(`with the pointer let go, "Colour" read ${JSON.stringify(after)}: its refusal's words not`
              + ' still drawn and named until the next pick');
          }
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(150);
          const taken = await colourReads();
          const gone = !!taken && !taken.named && !taken.onPage && !(taken.describedBy ?? '').includes('problem');
          if (!gone || taken.picked === before?.picked) {
            wrong.push(`ArrowRight in "Colour" with nothing held read ${JSON.stringify(taken)}: not a new pick with`
              + ' the refusal\'s words gone from the page and from its aria-describedby');
          } else {
            read.push('the pointer let go, the words stayed until the next pick; ArrowRight then picked'
              + ` ${taken.picked} and the words went`);
          }
        }
        record('3.3.1', !wrong.length, wrong.length ? wrong.join('; ') : 'a pick of the route panel\'s "Colour"'
          + ' refused while a slider\'s drag is held leaves its swatch picked and is identified in words shown under'
          + ' the swatches, the very words the group\'s aria-describedby names, legible, at 7:1 or more in normal'
          + ' colours and, with colours forced, light and dark, in the system\'s own text colour; they stay until the'
          + ` next pick is taken, which takes them away: ${read.join(' | ')}`);
      },
    },
    {
      // 4.1.3 (sub-chat 286, Codex round 2 of CORE-12's landing, blocking; the owner's "Speak it now, lane chat
      // (Recommended)"; CORE-12.A48): a pick of the route panel's Colour refused while a slider's drag is held open is
      // said in the shell's one status region, once, without moving focus. Route 1 chosen by Enter. The pointer held on
      // Width, the status region heard from then on; Shift+Tab meets Colour on a swatch and ArrowRight asks for the
      // next: the refusal's words are said, and focus stays on a radio of the group. Once the status region is quiet
      // again (its hold over, so the queue would take the same words anew), ArrowRight again, refused with the same
      // words still shown under the swatches: nothing more is said. All that the status region said while the pointer
      // was held is the refusal's words, once. Two planted faults each turn it red alone: `pickColour` in choices.ts
      // without its announcer's call (PROBE-286/plant-P12.log), and without its guard on the words shown, so the
      // same words are said again (PROBE-286/plant-P13.log; the cold review's point 1).
      name: 'route-panel-colour-refusal-said',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        const wrong = [];
        const GESTURE_OPEN = 'Another change is in progress. Finish it, then try again.';
        const RADIO = '#line-colour [role=radiogroup] [role=radio]';
        await routeByKey(page, 0);
        const width = page.locator('#line-width');
        await width.scrollIntoViewIfNeeded();
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty before the press');
        const press = await centreOf(width);
        let texts = [];
        await pointer.down(press.x, press.y);
        try {
          const heard = await hear(page);
          await page.keyboard.press('Shift+Tab');
          if (!(await focusOn(page, RADIO))) {
            const met = await named(page.locator(':focus')).catch(() => 'nothing');
            wrong.push(`with the pointer held on "Width", Shift+Tab met ${met}, not a swatch of "Colour"`);
          } else {
            await page.keyboard.press('ArrowRight');
            if (!(await comesToWords(page, GESTURE_OPEN))) {
              wrong.push(`ArrowRight in "Colour" while the pointer was held on "Width" was not said: the status`
                + ` region read ${JSON.stringify(await said(page))}, not ${JSON.stringify(GESTURE_OPEN)}`);
            }
            if (!(await focusOn(page, RADIO))) wrong.push('the refusal moved focus out of "Colour"');
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the refusal');
            await page.keyboard.press('ArrowRight');
            await page.waitForTimeout(600);
            if (!(await focusOn(page, RADIO))) wrong.push('the second refusal moved focus out of "Colour"');
            texts = await heard();
            if (JSON.stringify(texts) !== JSON.stringify([GESTURE_OPEN])) {
              wrong.push(`while the pointer was held the status region said ${JSON.stringify(texts)}, not the`
                + ` refusal's words once, ${JSON.stringify([GESTURE_OPEN])}`);
            }
          }
        } finally {
          await pointer.up();
        }
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : 'a pick of the route panel\'s "Colour"'
          + ' refused while a slider\'s drag is held is said in the status region, once, focus left on its radio;'
          + ` refused again with the same words shown, nothing more is said: heard ${JSON.stringify(texts)}`);
      },
    },
    {
      // 4.1.3 (sub-chat 287, Codex round 3 of CORE-12's landing, blocking; the owner's "Speak it now, lane chat
      // (Recommended)", which drive 7 read as covering this finding too; CORE-12.A54): a pick of the route panel's
      // Dash, a select (SettingChoice, as are Appearance, Head and Timed by), refused while a slider's drag is held
      // open is said in the shell's one status region, once, without moving focus. Route 1 chosen by Enter. The pointer
      // held on Width, the status region heard from then on; Tab meets Dash and D asks for another dash: the refusal's
      // words
      // are said, shown under the select, the select still reads what is held, and focus stays on it. Once the status
      // region is quiet again, D again, refused with the same words still shown: nothing more is said. All that the
      // status region said while the pointer was held is the refusal's words, once. Two planted faults each turn it red
      // alone: `pickChoice` in choices.ts without its announcer's call (PROBE-287/plant-P14.log), and without its guard
      // on the words shown, so the same words are said again (PROBE-287/plant-P15.log).
      name: 'route-panel-choice-refusal-said',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record, pointer }) => {
        await open('shell');
        const wrong = [];
        const GESTURE_OPEN = 'Another change is in progress. Finish it, then try again.';
        const DASH = '#line-dash';
        const reads = () => page.evaluate((sel) => {
          const el = document.querySelector(sel);
          const ids = (el?.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
          const described = ids.map((id) => document.getElementById(id)?.textContent ?? '');
          return { value: el?.value ?? null, described };
        }, DASH);
        await routeByKey(page, 0);
        const before = (await reads()).value;
        const width = page.locator('#line-width');
        await width.scrollIntoViewIfNeeded();
        if (!(await quiet(page))) wrong.push('the status region did not come back to empty before the press');
        const press = await centreOf(width);
        let texts = [];
        await pointer.down(press.x, press.y);
        try {
          const heard = await hear(page);
          await page.keyboard.press('Tab');
          if (!(await focusOn(page, DASH))) {
            const met = await named(page.locator(':focus')).catch(() => 'nothing');
            wrong.push(`with the pointer held on "Width", Tab met ${met}, not "Dash"`);
          } else {
            await page.keyboard.press('d');
            if (!(await comesToWords(page, GESTURE_OPEN))) {
              wrong.push(`D in "Dash" while the pointer was held on "Width" was not said: the status region read`
                + ` ${JSON.stringify(await said(page))}, not ${JSON.stringify(GESTURE_OPEN)}`);
            }
            if (!(await focusOn(page, DASH))) wrong.push('the refusal moved focus out of "Dash"');
            const after = await reads();
            if (after.value !== before || !after.described.includes(GESTURE_OPEN)) {
              wrong.push(`after the refusal "Dash" read ${JSON.stringify(after)}: not ${JSON.stringify(before)} with`
                + ` the refusal's words among those its aria-describedby names`);
            }
            if (!(await quiet(page))) wrong.push('the status region did not come back to empty after the refusal');
            await page.keyboard.press('d');
            await page.waitForTimeout(600);
            if (!(await focusOn(page, DASH))) wrong.push('the second refusal moved focus out of "Dash"');
            texts = await heard();
            if (JSON.stringify(texts) !== JSON.stringify([GESTURE_OPEN])) {
              wrong.push(`while the pointer was held the status region said ${JSON.stringify(texts)}, not the`
                + ` refusal's words once, ${JSON.stringify([GESTURE_OPEN])}`);
            }
          }
        } finally {
          await pointer.up();
        }
        record('4.1.3', !wrong.length, wrong.length ? wrong.join('; ') : 'a pick of the route panel\'s "Dash"'
          + ' refused while a slider\'s drag is held is said in the status region, once, shown under the select, focus'
          + ' left on it; refused again with the same words shown, nothing more is said: heard'
          + ` ${JSON.stringify(texts)}`);
      },
    },
    {
      // 3.3.1 (CORE-12 stage 4, PROBE-279's journey 6; FINDING-269's rule, which the walk could not reach, WALK-279
      // W-5): text typed in a route's number field, and a refusal shown for it, are for the project they were typed
      // for. Two projects with a second route, alike but for the lead's speed: the first's routes at 0.2, the other's
      // at 0.6 and 0.7. The first opened by the button, Route 1 chosen by Enter. (1) 1.5 typed in Speed and not
      // entered; Open project's chord pressed there and the other project chosen: no question is asked (nothing was
      // changed), "Project opened" is said, and no route is selected (an Open clears it), so the panel says to choose
      // one; Route 1 chosen: its Speed reads 0.6, unmarked, with no words; Route 2's 0.7; focus taken off, Undo's chord
      // finds nothing: the status region, heard from before the open, says "Project opened" and nothing after it within
      // a second, and Route 1's Speed still reads 0.6, so nothing typed was entered into the project opened (an entry
      // undone says "Undo"). (2) "abc" entered in Route 1's Speed
      // and refused (marked, its words under it); the first project opened under it by the chord: Route 1's Speed reads
      // 0.2, unmarked, with no words. Where focus goes at each Open (the group "Route settings") is
      // route-panel-speed-goes's.
      name: 'route-panel-open-underneath',
      method: 'j-forms',
      rows: ['3.3.1'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const wrong = [];
        const first = await routesFile('first.zip');
        const other = await routesFile('other.zip', (g) => {
          g.scene.routes[0].settings.lead.speed = 0.6; g.scene.routes[1].settings.lead.speed = 0.7;
        });
        const speedOf = async (i, want, when) => {
          await routeByKey(page, i);
          const r = await fieldReads(page, 'lead-speed');
          if (!r || r.value !== want || r.invalid || r.error) wrong.push(`${when}, Route ${i + 1}'s Speed read `
            + `${JSON.stringify(r && { value: r.value, invalid: r.invalid, error: r.error })}: not ${want}, unmarked, `
            + `with no words`);
        };
        const opensUnder = async (file, when) => {
          if (!(await quiet(page))) wrong.push(`before ${when} the status region did not empty`);
          if (!(await openByChord(page, file))) { wrong.push(`${when}: no file chooser opened`); return false; }
          const ok = await saysOpened(page);
          await twoFrames(page);
          const asked = await page.getByRole('dialog', { name: 'Replace your route?' }).count();
          const line = await page.locator('.route-panel__none').textContent().catch(() => null);
          if (!ok || asked || line !== ROUTE_NONE)
            wrong.push(`${when}: ${ok ? '"Project opened" said' : 'no "Project opened"'}, ${asked} question(s), the `
              + `panel's line ${JSON.stringify(line)}: not opened unasked, no route selected`);
          return ok && !asked;
        };
        if (!(await choose(page, first)) || !(await saysOpened(page)) || !(await quiet(page)))
          wrong.push('the first project did not open');
        else {
          await routeByKey(page, 0);
          await typeOver(page, 'lead-speed', '1.5');
          const typed = await fieldReads(page, 'lead-speed');
          if (!typed?.focus || typed.value !== '1.5' || typed.invalid) wrong.push(`1.5 typed in Route 1's Speed read `
            + `${JSON.stringify(typed)}: not that text, unmarked, focus in the field`);
          let when = 'with 1.5 typed in Route 1\'s Speed and the other project opened under it by Open project\'s '
            + 'chord';
          await quiet(page);
          const heard = await hear(page);
          if (await opensUnder(other, when)) {
            await speedOf(0, '0.6', when);
            await speedOf(1, '0.7', when);
            await page.evaluate(() => (document.activeElement instanceof HTMLElement
              ? document.activeElement.blur() : undefined));
            if (!(await quiet(page))) wrong.push(`${when}, the status region did not empty`);
            await page.keyboard.press(UNDO);
            await page.waitForTimeout(1000);
            const words = await heard();
            if (JSON.stringify(words) !== JSON.stringify([OPENED])) wrong.push(`${when}, with the field left and `
              + `Undo's chord pressed, the status region had said ${JSON.stringify(words)}: more than "${OPENED}", so `
              + `an entry was made of text typed for the project that is gone`);
            await speedOf(0, '0.6', `${when}, after Undo's chord`);
          }
          await typeOver(page, 'lead-speed', 'abc');
          await page.keyboard.press('Enter');
          const refused = await fieldReads(page, 'lead-speed');
          if (!refused?.focus || refused.value !== 'abc' || !refused.invalid || refused.error !== NOT_A_NUMBER
            || !refused.under) wrong.push(`"abc" entered in Route 1's Speed read ${JSON.stringify(refused)}: not kept, `
            + `marked aria-invalid, ${JSON.stringify(NOT_A_NUMBER)} under it, focus in the field`);
          await quiet(page);
          when = 'with "abc" refused in Route 1\'s Speed and the first project opened under it by Open project\'s '
            + 'chord';
          if (await opensUnder(first, when)) await speedOf(0, '0.2', when);
        }
        record('3.3.1', !wrong.length, wrong.join('; ') || `in a route's Speed, 1.5 typed and not entered, and "abc" `
          + `entered and refused (marked aria-invalid, ${JSON.stringify(NOT_A_NUMBER)} under it), are given up when `
          + `another project is opened under the field by Open project's chord: no question is asked, no route is `
          + `selected after it, and the route chosen again reads the opened project's value (0.6 and 0.7, then 0.2), `
          + `unmarked and with no words under it; Undo's chord then finds nothing (nothing said after "${OPENED}"), so `
          + `nothing typed was entered into the project opened`);
      },
    },
    {
      // 2.1.1 and 2.4.3 (CORE-12 stage 5a, CORE-12.A61 and A62): Reset to route by the keyboard. The state
      // stop-panel-mixed opened (its two stops differing), then Stop 2 alone chosen by a press on its row: its own
      // Flag, Bluish green and Off, each with Reset to route under it. Enter on Marker's Reset, Space on Marker colour's
      // and Enter on Label's: each takes the stop back to the route's value (Dot, Vermillion, Fade in, "As route" under
      // it), its button goes, focus is handed to its control (Marker colour's picked swatch, the route's Vermillion,
      // WALK-291 W-2), never the page, and "<Label> reset to route" is said in the status region; Pause has none.
      name: 'stop-panel-own-reset',
      method: 'keyboard',
      rows: ['2.1.1', '2.4.3'],
      run: async ({ page, open, record }) => {
        await open('stop-panel-mixed');
        await page.locator(POINT_OPTION).nth(1).click();
        await page.locator('#stop-marker-style-reset').waitFor();
        if (!(await quiet(page))) throw new Error('the status region did not come back to empty');
        const keys = [], hands = [];
        const steps = [['stop-marker-style', 'Marker', 'Enter', () => page.locator('#stop-marker-style').inputValue(), 'dot'],
          ['stop-marker-colour', 'Marker colour', 'Space',
            () => page.locator('#stop-marker-colour [role=radio][aria-checked=true]').getAttribute('aria-label'), 'Vermillion'],
          ['stop-label-appearance', 'Label', 'Enter', () => page.locator('#stop-label-appearance').inputValue(), 'fade in']];
        for (const [id, label, key, value, want] of steps) {
          await page.locator(`#${id}-reset`).focus();
          await page.keyboard.press(key);
          const focus = await stopFocusComes(page, id);
          const words = await comesToWords(page, `${label} reset to route`);
          const now = await value(), gone = !(await page.locator(`#${id}-reset`).count());
          const asRoute = await page.locator(`#${id}`).evaluate((e) => {
            const g = e.matches('fieldset') ? e.querySelector('[role=radiogroup]') : e;
            return (g.getAttribute('aria-describedby') ?? '').split(/\s+/)
              .some((d) => /^As route/.test(document.getElementById(d)?.textContent ?? ''));
          });
          if (now !== want || !gone || !asRoute) keys.push(`${key} on ${label}'s Reset to route left it ${JSON.stringify(now)}`
            + `${gone ? '' : ', the button still drawn'}${asRoute ? '' : ', no "As route" under it'}: not the route's ${want}`);
          if (focus !== id || !words) hands.push(`after ${label}'s Reset focus was on ${focus}, not ${id}`
            + `${words ? '' : `, and "${label} reset to route" was not said`}`);
          if (!(await quiet(page))) hands.push('the status region did not come back to empty');
        }
        if (await page.locator('#stop-pause-reset').count()) keys.push('Pause has a Reset to route');
        record('2.1.1', !keys.length, keys.join('; ') || 'Reset to route by its keys (Enter on Marker\'s, Space on Marker '
          + 'colour\'s, Enter on Label\'s) takes Stop 2 back to the route\'s Dot, Vermillion and Fade in, "As route" '
          + 'under each, its button gone; Pause has no Reset');
        record('2.4.3', !hands.length, hands.join('; ') || 'each Reset to route, gone, hands focus to its control '
          + '(Marker, Marker colour\'s picked swatch, Label), never the page; held with no row of its own: "Marker reset '
          + 'to route", "Marker colour reset to route" and "Label reset to route" said in the status region');
      },
    },
    {
      // 3.3.1 and 4.1.3 (CORE-12 stage 5a, CORE-12.A64, A65; Joe's answer 4): a pause refused. The journeys' project
      // made a route of 145 stops, the first 144 pausing 600 s (24 hours together, the route's most) and the last none;
      // Stop 145 chosen. 601 entered in Pause (seconds): refused where made, the field keeping the text, marked
      // aria-invalid, the range's words under it and its description, focus kept, said once in the status region, and
      // Escape gives back 0. Then 600: within a pause's range but past the route's 24 hours together, refused the same
      // way in the model's numbers, hours and minutes, "this would make 24 h 10 min." Nothing is set (the stop still
      // pauses 0 s, read after Escape). A planted fault (the pause's refusal not said) turned 4.1.3 red alone.
      name: 'stop-panel-pause-refused',
      method: 'j-forms',
      rows: ['3.3.1', '4.1.3'],
      run: async ({ page, open, record }) => {
        await open('shell');
        const file = await routesFile('pauses.zip', (golden) => {
          const route = golden.scene.routes[0], [stop] = route.points, [line] = route.lines;
          route.points = Array.from({ length: 145 }, (_, n) => ({ ...stop, id: `golden-p${n + 1}`,
            x: 0.1 + (0.8 * n) / 144, y: 0.5, pauseMs: n < 144 ? 600000 : 0 }));
          route.lines = route.points.slice(1).map((p, n) => ({ ...line, id: `golden-l${n + 1}`,
            from: route.points[n].id, to: p.id }));
          route.leadStart = route.points[0].id;
        });
        if (!((await choose(page, file)) && (await saysOpened(page)) && (await quiet(page))))
          throw new Error('the project of 145 stops did not open');
        await page.locator(ROUTE_OPTION).first().click();
        await page.locator(POINT_OPTION).nth(144).click();
        await page.locator('#stop-pause').waitFor();
        const heard = await hear(page);
        const shown = [], said = [];
        const total = 'Stops’ pauses on a route add up to at most 24 hours; this would make 24 h 10 min.';
        const read = () => page.locator('#stop-pause').evaluate((e) => ({
          value: e.value, invalid: e.getAttribute('aria-invalid'), focused: document.activeElement === e,
          described: (e.getAttribute('aria-describedby') ?? '').split(/\s+/).map((d) => document.getElementById(d)?.textContent ?? '').join(' | '),
          shown: [...e.closest('.cds--form-item').querySelectorAll('.cds--form-requirement')].filter((r) => r.getBoundingClientRect().height > 0).map((r) => r.textContent).join(' | ')
        }));
        for (const [typed, want] of [['601', PAUSE_RANGE], ['600', total]]) {
          await page.locator('#stop-pause').focus();
          await page.keyboard.press(`${COMMAND}+a`); await page.keyboard.type(typed); await page.keyboard.press('Enter');
          await twoFrames(page);
          const at = await read();
          if (at.value !== typed || at.invalid !== 'true' || !at.focused || at.shown !== want || !at.described.includes(want))
            shown.push(`${typed} in Pause read ${JSON.stringify(at)}: not refused with "${want}" shown and described, the text and focus kept`);
          if (!(await comesToWords(page, want))) said.push(`"${want}" was not said`);
          if (!(await quiet(page))) said.push('the status region did not come back to empty');
          await page.keyboard.press('Escape'); await twoFrames(page);
          const back = await read();
          if (back.value !== '0' || back.invalid === 'true') shown.push(`Escape after ${typed} left Pause ${JSON.stringify(back)}, not 0`);
        }
        const all = await heard();
        if (all.join(' / ') !== `${PAUSE_RANGE} / ${total}`) said.push(`the status region said ${JSON.stringify(all)}: not each refusal once`);
        record('3.3.1', !shown.length, shown.join('; ') || `601 in Pause refused with "${PAUSE_RANGE}" and 600 (past the `
          + `route's 24 hours together) with "${total}", each shown under the field, its description, the field marked `
          + 'aria-invalid with the text and focus kept; Escape gives back 0, nothing set');
        record('4.1.3', !said.length, said.join('; ') || `each refusal said once in the status region, in order: `
          + `"${PAUSE_RANGE}", "${total}"`);
      },
    },
    {
      // 3.3.1 and 4.1.3 (CORE-12 stage 5b, DESIGN-289 section 1's Refusals): Label size refused. The state
      // stop-panel-label-more opened (Stop 2 of a new route, More open). 49 entered in Label size (pixels): refused
      // where made, the field keeping the text, marked aria-invalid, "A label is 16 to 48 pixels." under it and its
      // description, focus kept, said once in the status region; Escape gives back 16. Then 20.5: refused the same way
      // with "A label is a whole number of pixels, such as 20." Nothing is set (16 after each Escape, "As route"
      // still).
      name: 'stop-panel-label-size-refused',
      method: 'j-forms',
      rows: ['3.3.1', '4.1.3'],
      run: async ({ page, open, record }) => {
        await open('stop-panel-label-more');
        await page.locator('#stop-label-size').waitFor();
        const heard = await hear(page);
        const shown = [], said = [];
        const whole = 'A label is a whole number of pixels, such as 20.';
        const read = () => page.locator('#stop-label-size').evaluate((e) => ({
          value: e.value, invalid: e.getAttribute('aria-invalid'), focused: document.activeElement === e,
          described: (e.getAttribute('aria-describedby') ?? '').split(/\s+/)
            .map((d) => document.getElementById(d)?.textContent ?? '').join(' | '),
          shown: [...e.closest('.cds--form-item').querySelectorAll('.cds--form-requirement')]
            .filter((r) => r.getBoundingClientRect().height > 0).map((r) => r.textContent).join(' | ')
        }));
        for (const [typed, want] of [['49', LABEL_SIZE_RANGE], ['20.5', whole]]) {
          await page.locator('#stop-label-size').focus();
          await page.keyboard.press(`${COMMAND}+a`); await page.keyboard.type(typed);
          await page.keyboard.press('Enter');
          await twoFrames(page);
          const at = await read();
          if (at.value !== typed || at.invalid !== 'true' || !at.focused || at.shown !== want
            || !at.described.includes(want))
            shown.push(`${typed} in Label size read ${JSON.stringify(at)}: not refused with "${want}" shown and `
              + 'described, the text and focus kept');
          if (!(await comesToWords(page, want))) said.push(`"${want}" was not said`);
          if (!(await quiet(page))) said.push('the status region did not come back to empty');
          await page.keyboard.press('Escape'); await twoFrames(page);
          const back = await read();
          if (back.value !== '16' || back.invalid === 'true' || !back.described.includes(AS_ROUTE))
            shown.push(`Escape after ${typed} left Label size ${JSON.stringify(back)}, not the route's 16 "As route"`);
        }
        const all = await heard();
        if (all.join(' / ') !== `${LABEL_SIZE_RANGE} / ${whole}`)
          said.push(`the status region said ${JSON.stringify(all)}: not each refusal once`);
        record('3.3.1', !shown.length, shown.join('; ') || `49 in Label size refused with "${LABEL_SIZE_RANGE}" `
          + `and 20.5 with "${whole}", each shown under the field, its description, the field marked aria-invalid `
          + 'with the text and focus kept; Escape gives back the route\'s 16, "As route", nothing set');
        record('4.1.3', !said.length, said.join('; ') || `each refusal said once in the status region, in order: `
          + `"${LABEL_SIZE_RANGE}", "${whole}"`);
      },
    },
    {
      // 2.1.1 (CORE-12 stage 6, D324): the points list reordered by keys alone, as route-order-by-keys reorders the
      // route list. In the shell, FORKED opened (openForked), Route 1 chosen. Stop 3, C, chosen by Space on its row:
      // Alt+Up reads A, C, B, the moved point still chosen and its row focused, and says "Stop 3, C moved up: now Stop
      // 2."; one Undo puts FORKED back. Stop 1, A, chosen by Home and Space: Alt+Down reads B, A and says it, focus on
      // the moved row; one Undo; Alt+Up there, A first on its run, changes nothing and says why. Then Tab from Stop 2's
      // row, B chosen by Space, meets "Move point up" before anything else; Enter on it, and after one Undo Space, each
      // read B, A, say "Stop 2, B moved up: now Stop 1." and, the button now off (B first on its run), leave focus on
      // the moved row; one Undo after each. A planted fault (PROBE-294/plants) turns it red alone: Alt with an arrow
      // key moving nothing.
      name: 'point-order-by-keys',
      method: 'keyboard',
      rows: ['2.1.1'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const rows = page.locator(POINT_OPTION);
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        const reads = async (want, words, what) => {
          const got = await pointRows(page);
          if (!same(got, want) || !(await comesToWords(page, words)))
            wrong.push(`${what} read ${JSON.stringify(got)} and said ${JSON.stringify(await said(page))}, not `
              + `${JSON.stringify(want)} and "${words}"`);
        };
        const undone = async (want, what) => {
          if (!(await quiet(page))) wrong.push(`after ${what} the status region did not come back to empty`);
          if (!(await undoOnce(page)) || !same(await pointRows(page), want))
            wrong.push(`one Undo after ${what} read ${JSON.stringify(await pointRows(page))}, not `
              + JSON.stringify(want));
          await quiet(page);
        };
        await open('shell');
        if (!(await openForked(page))) { record('2.1.1', false, 'the forked route was not opened'); return; }
        await rows.nth(2).focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Alt+ArrowUp');
        const up = forkedRows(swapped(FORKED, 1, 2), 1);
        await reads(up, 'Stop 3, C moved up: now Stop 2.', 'Alt+Up on Stop 3, C');
        if (!(await onPointRow(page, 1))) wrong.push('after Alt+Up focus was not on the moved point\'s row');
        await undone(forkedRows(FORKED, 2), 'Alt+Up');
        await rows.nth(2).focus();
        await page.keyboard.press('Home');
        await page.keyboard.press('Space');
        await page.keyboard.press('Alt+ArrowDown');
        const down = forkedRows(swapped(FORKED, 0, 1), 1);
        await reads(down, 'Stop 1, A moved down: now Stop 2.', 'Alt+Down on Stop 1, A');
        if (!(await onPointRow(page, 1))) wrong.push('after Alt+Down focus was not on the moved point\'s row');
        await undone(forkedRows(FORKED, 0), 'Alt+Down');
        await rows.nth(0).focus();
        await page.keyboard.press('Alt+ArrowUp');
        const first = 'Stop 1, A not moved: it is the first point on its run.';
        await reads(forkedRows(FORKED, 0), first, 'Alt+Up on Stop 1, A, first on its run');
        if (!(await quiet(page))) wrong.push('after Alt+Up on Stop 1 the status region did not come back to empty');
        const byButton = forkedRows(swapped(FORKED, 0, 1), 0);
        for (const key of ['Enter', 'Space']) {
          await rows.nth(1).focus();
          await page.keyboard.press('Space');
          await page.keyboard.press('Tab');
          if (!(await focusOn(page, MOVE_POINT_UP))) {
            wrong.push(`Tab from Stop 2's row, B chosen, did not meet "Move point up" (before ${key})`);
            break;
          }
          await page.keyboard.press(key);
          await reads(byButton, 'Stop 2, B moved up: now Stop 1.', `${key} on "Move point up"`);
          if (!(await onPointRow(page, 0)))
            wrong.push(`after ${key} on "Move point up" turned it off, focus was not on the moved point's row`);
          await undone(forkedRows(FORKED, 1), `${key} on "Move point up"`);
        }
        record('2.1.1', !wrong.length, wrong.join('; ') || `the points list is reordered by keys alone: Alt+Up on `
          + `Stop 3, C reads ${JSON.stringify(up)} and Alt+Down on Stop 1, A ${JSON.stringify(down)}, each saying the `
          + `move with focus on the moved row; Alt+Up on Stop 1 says "${first}" and changes nothing; Enter and Space `
          + `on "Move point up", met by Tab from Stop 2's row, read ${JSON.stringify(byButton)}, and focus goes to the `
          + 'moved row as the button turns off; each move one undo step');
      },
    },
    {
      // 4.1.3 (CORE-12 stage 6, D324): a point that cannot move says why in the status region, once, and nothing
      // changes. In the shell, FORKED opened, Route 1 chosen. Stop 4, D, the fork, chosen by Space on its row: Alt+Up
      // and Alt+Down each say "Stop 4, D not moved: it is a fork, where the route splits."; Alt+Down on Stop 3, C, says
      // the point after it is a fork, and Alt+Up on Stop 5, E, the point before it. Each is said once, in that order,
      // the rows read as before with the point chosen and focus kept on its row. A planted fault (PROBE-294/plants)
      // turns it red alone: a refused move said by nothing.
      name: 'point-move-refusal-said',
      method: 'j-forms',
      rows: ['4.1.3'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        const rows = page.locator(POINT_OPTION);
        const fork = 'it is a fork, where the route splits.';
        await open('shell');
        if (!(await openForked(page))) { record('4.1.3', false, 'the forked route was not opened'); return; }
        const heard = await hear(page);
        const steps = [[3, 'Alt+ArrowUp', `Stop 4, D not moved: ${fork}`],
          [3, 'Alt+ArrowDown', `Stop 4, D not moved: ${fork}`],
          [2, 'Alt+ArrowDown', `Stop 3, C not moved: the point after ${fork}`],
          [4, 'Alt+ArrowUp', `Stop 5, E not moved: the point before ${fork}`]];
        for (const [i, key, words] of steps) {
          await rows.nth(i).focus();
          await page.keyboard.press('Space');
          await page.keyboard.press(key);
          const got = await pointRows(page);
          if (!(await comesToWords(page, words)))
            wrong.push(`${key} on Stop ${i + 1} said ${JSON.stringify(await said(page))}, not "${words}"`);
          if (JSON.stringify(got) !== JSON.stringify(forkedRows(FORKED, i)))
            wrong.push(`${key} on Stop ${i + 1} read ${JSON.stringify(got)}: the refusal changed the list`);
          if (!(await rows.nth(i).evaluate((e) => e === document.activeElement)))
            wrong.push(`after ${key} on Stop ${i + 1} focus was not on its row`);
          if (!(await quiet(page)))
            wrong.push(`after ${key} on Stop ${i + 1} the status region did not come back to empty`);
        }
        const all = await heard();
        if (all.join(' / ') !== steps.map(([, , w]) => w).join(' / '))
          wrong.push(`the status region said ${JSON.stringify(all)}: not each refusal once, in order`);
        record('4.1.3', !wrong.length, wrong.join('; ') || 'each refused move is said once in the status region, in '
          + `order, and changes nothing, focus kept on the row: ${steps.map(([, , w]) => `"${w}"`).join(', ')}`);
      },
    },
    {
      // DEF-88 end to end (CORE-12 stage 7, criterion 6's second half): the stop panel shows what is chosen however it
      // was chosen. In pen-drawn (a picture, one route of two stops drawn at TAPS; the canvas hits a point only on a
      // picture, so the two-stops project, which has none, cannot be used), Stop 2 is chosen three ways, each time from
      // Stop 1 chosen by a press on its row: (1) on the canvas, the command key held with a press on Stop 1, which
      // leaves nothing chosen, then on Stop 2: a plain press there is the pen's, which would join the two; (2) by a
      // press on its row in the points list; (3) by the keyboard, Down from Stop 1's row, then Space. Each time the stop
      // panel's heading reads "Stop 2", the points list has Stop 2 alone selected, and the stop panel's tree (its aria
      // snapshot) is the same all three ways and not Stop 1's. A planted fault in the canvas's choice (PROBE-297/plants)
      // turns it red.
      name: 'stop-panel-same-however-chosen',
      method: 'j-routes',
      rows: ['3.2.4'],
      run: async ({ page, open, record }) => {
        const wrong = [];
        await open('pen-drawn');
        const rows = page.locator(POINT_OPTION);
        await rows.nth(1).waitFor();
        const headingIs = (want) => page.waitForFunction(([s, w]) => document.querySelector(s)?.textContent?.trim()
          === w, [STOP_HEADING, want], { timeout: 3000 }).then(() => true, () => false);
        const chosen = async () => (await pointRows(page)).filter((r) => r.endsWith(' [selected]'));
        const panel = async () => { await twoFrames(page); return page.locator(STOP_PANEL).ariaSnapshot(); };
        const fromStop1 = async (way) => {
          await rows.nth(0).click();
          if (!(await headingIs('Stop 1'))) wrong.push(`before ${way}, Stop 1's press did not head the panel "Stop 1"`);
          return panel();
        };
        const box = await page.locator(PREVIEW).boundingBox();
        const ways = [
          ['the command key with a press on Stop 1, then on Stop 2, on the canvas', async () => {
            await page.keyboard.down(COMMAND);
            for (const [fx, fy] of TAPS) await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
            await page.keyboard.up(COMMAND);
            await page.mouse.move(1, 1);
          }],
          ['a press on Stop 2\'s row', async () => { await rows.nth(1).click(); }],
          ['Down from Stop 1\'s row, then Space', async () => {
            await rows.nth(0).focus();
            await page.keyboard.press('ArrowDown');
            await page.keyboard.press('Space');
          }],
        ];
        const read = [];
        for (const [way, act] of ways) {
          const stop1 = await fromStop1(way);
          await act();
          const headed = await headingIs('Stop 2'), picked = await chosen(), tree = await panel();
          if (!headed) wrong.push(`by ${way} the panel was headed ${JSON.stringify(await page.locator(STOP_HEADING)
            .textContent())}, not "Stop 2"`);
          if (JSON.stringify(picked) !== '["Stop 2 [selected]"]') wrong.push(`by ${way} the points list chose ${JSON.stringify(picked)}, `
            + 'not Stop 2 alone');
          if (tree === stop1) wrong.push(`by ${way} the stop panel still read Stop 1's`);
          read.push([way, tree]);
        }
        const [[, canvas]] = read;
        for (const [way, tree] of read.slice(1))
          if (tree !== canvas) wrong.push(`by ${way} the stop panel read ${JSON.stringify(tree)}, not as by `
            + `${read[0][0]}: ${JSON.stringify(canvas)}`);
        record('3.2.4', !wrong.length, wrong.join('; ') || 'the stop panel showed Stop 2 the same way, headed "Stop 2" '
          + 'with Stop 2 alone chosen in the points list and the same tree, whether it was chosen by a press on the '
          + 'canvas, a press on its row, or Down and Space from Stop 1\'s row; each time from Stop 1, whose panel differs '
          + '(DEF-88)');
      },
    },
    {
      // 2.5.7 and 2.5.2 (CORE-12 stage 6, D324): the points list's drag and its single-pointer way, by the pointer
      // adapter alone, as route-order-by-pointer has the route list's. In the shell, FORKED opened, Route 1 chosen, no
      // point: both Move point buttons off, each described by the visible line "Select a point to move it."; Stop 2 and
      // Stop 3 chosen (a press, then Shift with a press): both off, "Select one point to move it: these buttons move
      // one at a time."; Stop 1 alone: up off, "Stop 1, A cannot move up: it is the first point on its run."; Stop 3
      // alone: down off, "Stop 3, C cannot move down: the point after it is a fork, where the route splits."; Stop 2
      // alone: both on, nothing describing them. (1) Stop 2's row dragged by its grip onto Stop 3's reads A, C, B, the
      // moved point chosen, and says "Stop 2, B moved down: now Stop 3."; one Undo puts FORKED back. (2) "Move point
      // down": a press held does nothing, a press moved off to the list's help and released does nothing, a whole press
      // reads the drag's rows and says its words, and focus, the button now off, is on the moved row; one Undo. (3)
      // Stop 2's row dropped on Stop 6's, off its run, changes nothing and says "Stop 2, B not moved: it moves only
      // along its own run, from Stop 1, A to Stop 3, C."; (4) dropped on the Points heading, outside the list, it
      // changes nothing and says so. Planted faults (PROBE-294/plants) turn it red alone: "Move point down" moving
      // nothing; a drop off its run said by nothing; the reason line left out with several points chosen.
      name: 'point-order-by-pointer',
      method: 'j-pointer',
      rows: ['2.5.2', '2.5.7'],
      run: async ({ page, open, record, pointer }) => {
        const wrong = [], cancel = [];
        const rows = page.locator(POINT_OPTION);
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        // Each place pressed is scrolled into view first: eight rows push the list's buttons below the window's fold.
        const at = async (locator) => { await locator.scrollIntoViewIfNeeded(); return centreOf(locator); };
        const press = async (locator) => {
          const c = await at(locator);
          await pointer.down(c.x, c.y);
          await pointer.up();
        };
        // A row's drag starts at its grip, where a finger may drag it too (touch drags a point from its grip alone),
        // from Stop 2's row to `to`; Stop 4's row is first scrolled to the window's middle, so Stop 2's, Stop 3's,
        // Stop 6's and the Points heading all stand in the window whatever was scrolled before.
        const dragRow = async (to) => {
          await rows.nth(3).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await dragBy(pointer, await centreOf(rows.nth(1).locator('.rp-list-grip')), await centreOf(to), 6);
          await pointer.up();
        };
        await open('shell');
        if (!(await openForked(page))) {
          for (const id of ['2.5.2', '2.5.7']) record(id, false, 'the forked route was not opened');
          return;
        }
        const pick = 'Select a point to move it.';
        const one = 'Select one point to move it: these buttons move one at a time.';
        const firstWhy = 'Stop 1, A cannot move up: it is the first point on its run.';
        const forkWhy = 'Stop 3, C cannot move down: the point after it is a fork, where the route splits.';
        const offs = [];
        const buttons = async (what, up, down) => {
          const at = await pointButtons(page);
          if (!same(at, { up, down })) wrong.push(`with ${what} the buttons read ${JSON.stringify(at)}, not `
            + `${JSON.stringify({ up, down })}`);
          else {
            const which = up.off ? `up off${down.off ? ' and down off' : ''}` : down.off ? 'down off' : 'both on';
            offs.push(`${what}, ${which}${up.why || down.why ? ` ("${up.why || down.why}")` : ''}`);
          }
        };
        await buttons('no point chosen', { off: true, why: pick }, { off: true, why: pick });
        await press(rows.nth(1));
        await page.keyboard.down('Shift');
        await press(rows.nth(2));
        await page.keyboard.up('Shift');
        await buttons('Stop 2 and Stop 3 chosen', { off: true, why: one }, { off: true, why: one });
        await press(rows.nth(0));
        await buttons('Stop 1 chosen', { off: true, why: firstWhy }, { off: false, why: '' });
        await press(rows.nth(2));
        await buttons('Stop 3 chosen', { off: false, why: '' }, { off: true, why: forkWhy });
        await press(rows.nth(1));
        await buttons('Stop 2 chosen', { off: false, why: '' }, { off: false, why: '' });
        // (1) The drag, Stop 2's row onto Stop 3's.
        const moved = forkedRows(swapped(FORKED, 1, 2), 2), words = 'Stop 2, B moved down: now Stop 3.';
        await dragRow(rows.nth(2));
        const dragged = await pointRows(page), draggedSaid = await comesToWords(page, words);
        if (!same(dragged, moved) || !draggedSaid)
          wrong.push(`the drag of Stop 2 onto Stop 3 read ${JSON.stringify(dragged)} and said `
            + `${JSON.stringify(await said(page))}, not ${JSON.stringify(moved)} and "${words}"`);
        await quiet(page);
        if (!(await undoOnce(page)) || !same(await pointRows(page), forkedRows(FORKED, 1)))
          wrong.push(`one Undo after the drag read ${JSON.stringify(await pointRows(page))}`);
        await quiet(page);
        // (2) "Move point down" by a press: nothing on the down, nothing by a press moved off (onto the list's help,
        // just above it), the move on the up.
        const button = await at(page.locator(MOVE_POINT_DOWN));
        const help = await centreOf(page.locator('#points-list-help'));
        await pointer.down(button.x, button.y);
        await page.waitForTimeout(250);
        if (!same(await pointRows(page), forkedRows(FORKED, 1)) || (await said(page)) !== '')
          cancel.push(`"Move point down" acted on the down-event: ${JSON.stringify(await pointRows(page))}`);
        await pointer.move(help.x, help.y);
        await pointer.up();
        await page.waitForTimeout(300);
        if (!same(await pointRows(page), forkedRows(FORKED, 1)) || (await said(page)) !== '')
          cancel.push('"Move point down": a press moved off it and released still acted: '
            + JSON.stringify(await pointRows(page)));
        await pointer.down(button.x, button.y);
        await pointer.up();
        const pressed = await pointRows(page), pressedSaid = await comesToWords(page, words);
        if (!same(pressed, dragged) || !pressedSaid)
          wrong.push(`a whole press on "Move point down" read ${JSON.stringify(pressed)} and said `
            + `${JSON.stringify(await said(page))}, the drag ${JSON.stringify(dragged)} and "${words}"`);
        if (!(await onPointRow(page, 2)))
          wrong.push('after "Move point down" turned itself off, focus was not on the moved row');
        await quiet(page);
        if (!(await undoOnce(page)) || !same(await pointRows(page), forkedRows(FORKED, 1)))
          wrong.push(`one Undo after "Move point down" read ${JSON.stringify(await pointRows(page))}`);
        await quiet(page);
        // (3) A drop on a row off its run; (4) a drop outside the list, on the Points heading above it.
        const offRun = 'Stop 2, B not moved: it moves only along its own run, from Stop 1, A to Stop 3, C.';
        const outside = 'Stop 2, B not moved: dropped outside the list.';
        for (const [what, to, want] of [['on Stop 6, off its run', rows.nth(5), offRun],
          ['outside the list', page.locator('#points-list-heading'), outside]]) {
          await dragRow(to);
          const said2 = await comesToWords(page, want);
          if (!same(await pointRows(page), forkedRows(FORKED, 1)) || !said2)
            cancel.push(`Stop 2's row dropped ${what} read ${JSON.stringify(await pointRows(page))} and said `
              + `${JSON.stringify(await said(page))}, not as before and "${want}"`);
          await quiet(page);
        }
        // (5) The cold review of stage 6, finding 1: a press held on Stop 2's row, then Escape, which clears the
        // selection and takes the rows away under it, and the release; with Route 1 and Stop 2 chosen again (Stop 2
        // by Space, so no press of its own gives the old one up), both buttons are on: the press went with its row.
        const row2 = await at(rows.nth(1));
        await pointer.down(row2.x, row2.y);
        await page.keyboard.press('Escape');
        const gone = await page.waitForFunction((s) => document.querySelectorAll(s).length === 0, POINT_OPTION,
          { timeout: 3000 }).then(() => true, () => false);
        await pointer.up();
        await page.locator(ROUTE_OPTION).first().click();
        await rows.nth(1).focus();
        await page.keyboard.press(' ');
        const back = await pointButtons(page), both = { up: { off: false, why: '' }, down: { off: false, why: '' } };
        if (!gone || !same(back, both))
          cancel.push(`a press on Stop 2's row ${gone ? '' : 'not '}taken away by Escape, then Route 1 and Stop 2 `
            + `chosen again, left the buttons reading ${JSON.stringify(back)}, not both on`);
        await quiet(page);
        record('2.5.7', !wrong.length, wrong.join('; ') || 'the points list\'s drag has a single-pointer way with the '
          + `same result: Stop 2's row dragged onto Stop 3's read ${JSON.stringify(dragged)} and said "${words}"; one `
          + 'press on "Move point down" read the same and said the same, then focus was on the moved row; each one '
          + `undo step; a button that is off is described by the visible reason: ${offs.join('; ')}`);
        record('2.5.2', !cancel.length && !wrong.length, cancel.join('; ') || (wrong.length
          ? `not reached cleanly: ${wrong[0]}`
          : '"Move point down" does nothing on the down-event or on a press moved off before release, and moves the '
          + `point on the up-event; Stop 2's row dropped off its run says "${offRun}" and dropped outside the list `
          + `says "${outside}", each changing nothing; a press whose row Escape took away is given up with it, the `
          + 'buttons on again once the point is chosen again'));
      },
    },
  ],
  // Extended depth (stage 4), read by `npm run a11y:extended`: VoiceOver journeys through Guidepup (each a state, the rows
  // it claims among those listing vo, steps of { next }, { previous }, { act }, { interact }, { stopInteracting },
  // { press: key }, { type: text }, { perform: command }, { wait: ms }, and the phrases expected in order); media items
  // (a file for ffprobe, caption files with their language, description files, a transcript route, the state and the
  // player's selector); flashing items (a state, a selector, a start control, seconds and fps) with the design constraint.
  // extended: {
  //   voJourneys: [{ name: 'settings-vo', state: 'home', engines: ['webkit', 'chromium'], rows: ['1.3.1', '2.4.1', '4.1.2'], steps: [{ next }, { next }], expected: ['Home, heading level 1', 'Menu, button'] }],
  //   media: [{ name: 'intro', file: 'public/intro.mp4', captions: [{ file: 'public/intro.en.vtt', lang: 'en' }], descriptions: [{ file: 'public/intro-ad.mp4' }], transcript: '/intro-transcript', state: 'home', player: '#intro' }],
  //   flashing: [{ name: 'alert', state: 'home', selector: '#alert', start: '#trigger', seconds: 3, fps: 20 }], flashingConstraint: 'no content flashes more than three times a second by design; alerts fade once',
  // },
  // The sampling, run by hand through `npm run a11y:sample` (the README's "Sampling the states"): the app's own route
  // list where it keeps one, else a walk from the entry points; never against live data. The cap bounds the renders,
  // states × 7 × engines; a sample over it is refused. Defaults apply when this is absent.
  // sample: { entries: ['/'], depth: 2, maxStates: 40, maxActions: 25, topUp: 0.1, cap: 150, engines: ['chromium'], skip: 'delete|remove|sign out|log out|pay|buy|send|submit|purchase|cancel subscription' },
  // The records the session keeps current, each with the note that grounds it; the report computes the rest.
  // records: { rows: { P09: { state: 'pass', note: 'no shared component or environment changed since the baseline' }, P10: { state: 'pass', note: 'no open finding' } } },
  // Route Plotter's, written by STACK-03 with the first run. The item that changes a shared component or the environment
  // the run uses, or finds a failure, updates them, with the date.
  records: {
    date: '2026-11-22',
    rows: {
      P09: { state: 'pass', note: 'STACK-03 made the first run, against the shell, its baseline; no shared component or environment had changed until 2026-11-21. That day CORE-05 began to change the shell, a shared component: one status region and the editor\'s keys, with their journeys broadened in the same change (fields-and-status, character-key-shortcuts, the keyboard functions skip-to-start-by-home and skip-to-end-by-end). Later the same day CORE-05 added Help, the first dialog and the first setting on the shell (the switch for single-key shortcuts, on to begin with), with the journeys that open it broadened in the same change (reading-and-focus-order, pointer-cancellation, fields-and-status, character-key-shortcuts both ways, keyboard-task) and the keyboard functions open-help-by-button, open-help-by-question-mark, close-help-by-escape, single-keys-off and single-keys-on. Later again that day CORE-05 added the play bar, a group of three buttons after Help with Play disabled and described by the reason line while there is nothing to play, with reading-and-focus-order, pointer-cancellation, fields-and-status and character-key-shortcuts broadened in the same change and the keyboard functions skip-to-start-by-button, skip-to-end-by-button-space-kept, play-refused-by-space, play-refused-by-k and play-refused-by-k-, -j- and -l-on-button. A wider run (the sampling, npm run a11y:sample) is flagged for when the frame\'s controls are on the page On 2026-11-21 too, CORE-05 put the timeline in the play bar, the shell\'s first slider, with its own look over Carbon\'s (a 44 px target round Carbon\'s knob, a track that narrows), and caught Escape before Carbon\'s tooltip in the kit\'s slider, with the journeys broadened in the same change (flag a wider run). On 2026-11-22 CORE-05 drew the shell through its frame: a banner above main (Carbon\'s header, in the page\'s flow, not fixed) holding the page\'s one h1 and Help, which Tab now meets before the progress link, and named slots that draw nothing until later items fill them; and the theme\'s colours from the University\'s tokens (the primary button, links and the focused knob), with the shell\'s snapshot, FOCUS and the waits for the h1 changed in the same change and the contrast and focus rows measuring the new colours (flag a wider run: the frame is the shared component every later screen stands in). CORE-12 stage 1 (2026-12-05) changed the shell again: the Points column beside the preview, with the route list and the points list; READING and FOCUS became sequences read in turn (the banner, the Points column, the Preview column to its right), reviewed by orchestrator 103 (brief 259), and the journeys for the two lists written (1.3.2, 1.3.5, 2.4.3, 2.5.2, 3.2.2, 3.3.2, 3.3.5), each with a plant red alone. After Codex\'s round 1 (2026-12-06) the route list gained two move buttons under its help, the single-pointer way to reorder, and the stop\'s rename field moved out of the points list to stand under it; the snapshots, READING and the journeys that meet them were broadened in the same change, and six journeys written (route-order-by-pointer, route-order-by-keys, points-select-by-pointer, points-select-by-keys, stop-rename, add-point-focus), each with a plant red alone. After Codex\'s round 2 (2026-12-06) a release outside the list abandons a route\'s press (Escape is the shell\'s, CORE-12.A5, since round 5), row names wrap anywhere, only route rows set touch-action none and the empty states\' buttons are 48 px; route-order-by-pointer gained a step and pen-drawn two kept functions (a 600-character label with no space; a touch swipe from a point row), each with a plant red alone.' },
      P10: { state: 'pass', note: 'no open finding: the first run\'s one product failure, a shell with no control for the focus test, was fixed by its progress link and retested in the same run (STACK-03, pull request #178, which shows both runs); a failure stays a failure until fixed' },
    },
  },
};

export default PROJECT;
