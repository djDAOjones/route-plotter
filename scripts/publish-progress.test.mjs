/**
 * PROG-01: the progress page's data is read from the record correctly, and the
 * page the publishing step builds passes the step's own site check (it loads
 * nothing from another site). Node's own runner, no dependency:
 * `node --test scripts/publish-progress.test.mjs`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import {
  ROOT, PAGE_FILES, branchIds, buildProgress, checkPage, countShipped, criteriaSummary, itemCriteria, parseBacklog, parseCriteria,
  parseTrajectory, phaseNumber, processPatterns, progressLine, readHistory, readRevision, scriptLoads, sectionName, writeProgress
} from './publish-progress.mjs';
import { checkSite } from './publish.mjs';

const BACKLOG = `# Backlog

## Current

### Phase 6 — foundations — the owner's word — CLOSED 2026-11-19

### Phase 7 — the core, end to end — the owner's overnight word

- [ ] CORE-06 — Drawing routes on the canvas — since 2026-11-18 — (from: PLAN-6, 2026-11-18)
- [~] CORE-07 — The scene outline — since 2026-11-18
- [ ] CORE-13 — The settings the drawing already takes — since 2026-11-20

## Next

**The v4 programme's later phases, in order**

**Phase 8, proposed — features as modules**

- [ ] FEAT-01 — The Add feature list — since 2026-11-18

**Phase 9, proposed — presets and v4.0**

- [!] V40-01 — Declare v4.0 — since 2026-11-18 — blocked: the owner's declaration

**Medium term — the owner's word of 2026-10-15**

- [ ] AI-01 — AI-editable saves — since 2026-10-15

## Icebox

- [ ] ICE-01 — Swatch-picker popover · UI polish — since 2026-10-01
`;

const TRAJECTORY = `# Trajectory

## Phase 7 — the core, end to end — the owner's overnight word

- CORE-01 — the project model stands (2026-11-19) — see decisions
- CORE-05 — the editor shell stands, after D121 (2026-11-20) and its review (2026-11-25) — see decisions

## Phase 6 — v4's foundations

- STACK-01 — v3 frozen (2026-11-18) — see decisions
- RECALL — 8/8 (2026-11-19) — scores: 2,2,2,2 — fresh — see decisions

## pm-next v3.1 — the owner's relayed word

## Phase 2 — The owner's after-TST-04 items

- DEF-14 — a defect fixed (2026-10-06) — see decisions

## Ahead of Phase 2's last defects

- DEF-98 — another (2026-10-13) — see decisions
`;

const NAMES = {
  firstV4Phase: 5,
  phases: { 7: 'The core', 8: 'Features' },
  items: { 'CORE-06': 'Drawing routes on the map' },
  sections: { 'Phase 2 —': 'Follow-ups and defects', "Ahead of Phase 2's last defects": 'Follow-ups and defects' }
};

test('a phase number is read only from the start of a heading', () => {
  assert.equal(phaseNumber('Phase 7 — the core'), 7);
  assert.equal(phaseNumber('Phase 8, proposed — features'), 8);
  assert.equal(phaseNumber("Ahead of Phase 2's last defects"), null);
  assert.equal(phaseNumber('Medium term'), null);
});

test('the backlog gives each open item its status, part and phase', () => {
  const items = parseBacklog(BACKLOG);
  assert.deepEqual(items.map(item => [item.id, item.status, item.part, item.phase]), [
    ['CORE-06', 'To do', 'current', 7],
    ['CORE-07', 'In progress', 'current', 7],
    ['CORE-13', 'To do', 'current', 7],
    ['FEAT-01', 'To do', 'next', 8],
    ['V40-01', 'Needs sign-off', 'next', 9],
    ['AI-01', 'To do', 'next', null],
    ['ICE-01', 'To do', 'icebox', null]
  ]);
  assert.equal(items[0].title, 'Drawing routes on the canvas');
  assert.equal(items[0].since, '2026-11-18');
});

test("the trajectory counts items, not the recall verb's scores, and dates each by its last bracketed date", () => {
  const sections = parseTrajectory(TRAJECTORY);
  assert.deepEqual(sections.map(section => [section.phase, section.items.map(item => item.id)]), [
    [7, ['CORE-01', 'CORE-05']], [6, ['STACK-01']], [null, []], [2, ['DEF-14']], [null, ['DEF-98']]
  ]);
  assert.equal(sections[0].items[1].date, '2026-11-25');
  assert.equal(countShipped(TRAJECTORY), 5);
});

test('a branch named for an item marks it in progress; other branch names mark nothing', () => {
  assert.deepEqual([...branchIds(['core-06/drawing-routes', 'pm/5.0.1', 'tidy/2026-11-12', 'prog-01/live-page'])].sort(),
    ['CORE-06', 'PROG-01']);
});

test('the page data groups v4 by phase, done first, and sorts the rest into other work, later and parked', () => {
  const data = buildProgress({
    backlog: BACKLOG, trajectory: TRAJECTORY, names: NAMES, branches: new Set(['CORE-06']),
    titles: { 'CORE-13': 'The settings the drawing takes' }, asOf: '2026-11-25T12:00:00Z', commit: 'abc1234'
  });
  assert.deepEqual(data.phases.map(phase => [phase.number, phase.name]), [
    [6, 'v4\'s foundations'], [7, 'The core'], [8, 'Features'], [9, 'presets and v4.0']
  ]);
  const core = data.phases[1].items;
  assert.deepEqual(core.map(item => [item.id, item.status]), [
    ['CORE-01', 'Done'], ['CORE-05', 'Done'], ['CORE-06', 'In progress'], ['CORE-07', 'In progress'], ['CORE-13', 'To do']
  ]);
  assert.equal(core[2].name, 'Drawing routes on the map', 'a plain name wins');
  assert.equal(core[4].name, 'The settings the drawing takes', "an item file's title comes before the backlog's");
  assert.equal(core[3].name, 'The scene outline', "the backlog's title is the last resort");
  assert.equal(core[1].done, '2026-11-25');
  assert.equal(core[2].since, '2026-11-18');
  assert.deepEqual(data.later.map(item => [item.id, item.group]), [['AI-01', 'After v4.0'], ['ICE-01', 'Parked']]);
  assert.deepEqual(data.otherWork, [{ name: 'Follow-ups and defects', items: 2, started: '2026-10-06', finished: '2026-10-13' }]);
  assert.deepEqual(data.summary, { v4Items: 8, v4Done: 3, v4InProgress: 2, v4SignOff: 1, v4ToDo: 2, shipped: 5, open: 7 });
  assert.equal(data.asOf, '2026-11-25T12:00:00Z');
});

test("a section's plain name falls back to its heading's first part", () => {
  assert.equal(sectionName('The big run — defects outside the waves', {}), 'The big run');
  assert.equal(sectionName('MVP — football crowds', { MVP: 'Football crowds and mobs' }), 'Football crowds and mobs');
});

test("every item the record holds open in a v4 phase reaches the page, and nothing in the record's own words is lost", () => {
  const read = path => readFileSync(join(ROOT, path), 'utf8');
  const names = JSON.parse(read('progress/names.json'));
  const data = buildProgress({ backlog: read('project/backlog.md'), trajectory: read('project/trajectory.md'), names });
  const onPage = new Set([...data.phases.flatMap(phase => phase.items), ...data.later, ...data.otherOpen].map(item => item.id));
  for (const item of parseBacklog(read('project/backlog.md'))) assert.ok(onPage.has(item.id), item.id);
  assert.ok(data.phases.length > 0);
  assert.equal(data.summary.shipped, countShipped(read('project/trajectory.md')));
  for (const phase of data.phases) for (const item of phase.items) assert.ok(item.name && item.status, item.id);
});

test("the built page passes the publishing step's site check: it loads only its own files", () => {
  const site = mkdtempSync(join(tmpdir(), 'progress-site-'));
  try {
    writeFileSync(join(site, 'index.html'), '<!doctype html><title>v4</title>');
    const data = writeProgress({ out: join(site, 'progress') });
    const { files } = checkSite(site);
    for (const file of [...PAGE_FILES, 'progress.json']) assert.ok(files.includes(`progress/${file}`), file);
    assert.deepEqual(JSON.parse(readFileSync(join(site, 'progress', 'progress.json'), 'utf8')), JSON.parse(JSON.stringify(data)));
    const script = readFileSync(join(site, 'progress', 'progress.js'), 'utf8');
    assert.doesNotMatch(script, /(?:https?:)?\/\/(?!www\.w3\.org\/2000\/svg)[a-z0-9-]+\.[a-z]/i, 'the script names no other site');
    assert.deepEqual(scriptLoads(script), { files: ['progress.json'], problems: [] }, 'it loads its data and nothing else');
    assert.doesNotMatch(script, /innerHTML|insertAdjacentHTML|document\.write/, 'the script writes text, never markup');
    assert.match(progressLine(data), /^The progress page: \d+ of \d+ v4 items done/);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});

test('a record that cannot be read gives a page that says so, and the step goes on', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'progress-record-'));
  try {
    mkdirSync(join(cwd, 'progress'));
    for (const file of PAGE_FILES) copyFileSync(join(ROOT, 'progress', file), join(cwd, 'progress', file));
    const data = writeProgress({ cwd, out: join(cwd, 'out') });
    assert.match(data.error, /^The record could not be read: /);
    assert.deepEqual(JSON.parse(readFileSync(join(cwd, 'out', 'progress.json'), 'utf8')), JSON.parse(JSON.stringify(data)));
    assert.match(progressLine(data), /could not be read/);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("a page script that loads anything but a file beside it is refused, and the refusal stops the step's build", () => {
  for (const [script, problem] of [
    ["fetch('//example.test/data.json')", /fetches outside its own folder/],
    ["fetch('https://example.test/data.json')", /fetches outside its own folder/],
    ["fetch('../version.json')", /fetches outside its own folder/],
    ['fetch(address)', /not a literal/],
    ['fetch(`progress.json`)', /not a literal/],
    ["new XMLHttpRequest()", /XMLHttpRequest/],
    ["new WebSocket('wss://example.test')", /WebSocket/],
    ["navigator.sendBeacon('/x')", /beacon/],
    ["import('./x.js')", /import\(\)/],
    ["image.src = 'https://example.test/p.png'", /src or href/],
    ["link.setAttribute('href', address)", /src or href/]
  ]) assert.match(scriptLoads(script).problems.join('; '), problem, script);
  assert.deepEqual(scriptLoads("fetch('progress.json', { cache: 'no-cache' })"), { files: ['progress.json'], problems: [] });
  const dir = mkdtempSync(join(tmpdir(), 'progress-page-'));
  try {
    writeFileSync(join(dir, 'progress.js'), "fetch('data.json')");
    assert.throws(() => checkPage(dir), /fetches a missing file: data\.json/);
    writeFileSync(join(dir, 'data.json'), '{}');
    assert.doesNotThrow(() => checkPage(dir));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("history follows main's own line, so branch work counts on the day it merged; a publish's commit changes nothing", () => {
  const cwd = mkdtempSync(join(tmpdir(), 'progress-git-'));
  const at = day => ({ ...process.env, GIT_AUTHOR_DATE: `${day}T12:00:00Z`, GIT_COMMITTER_DATE: `${day}T12:00:00Z` });
  const run = (args, day) => execFileSync('git', args, { cwd, env: at(day), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  const record = (open, shipped) => {
    mkdirSync(join(cwd, 'project'), { recursive: true });
    writeFileSync(join(cwd, 'project', 'backlog.md'), `## Current\n\n${Array.from({ length: open }, (_, i) => `- [ ] CORE-${i + 1} — Item — since 2026-11-01\n`).join('')}`);
    writeFileSync(join(cwd, 'project', 'trajectory.md'), `## Phase 7 — the core\n\n${Array.from({ length: shipped }, (_, i) => `- DONE-${i + 1} — shipped (2026-11-01) — see decisions\n`).join('')}`);
  };
  try {
    run(['init', '-q', '-b', 'main'], '2026-11-01');
    run(['config', 'user.email', 'test@example.test'], '2026-11-01');
    run(['config', 'user.name', 'Test'], '2026-11-01');
    record(2, 0);
    run(['add', '-A'], '2026-11-01');
    run(['commit', '-q', '-m', 'A'], '2026-11-01');
    run(['checkout', '-q', '-b', 'core-1/work'], '2026-11-02');
    record(1, 1);
    run(['commit', '-q', '-am', 'B, on its branch'], '2026-11-02');
    run(['checkout', '-q', 'main'], '2026-11-03');
    writeFileSync(join(cwd, 'other.txt'), 'x');
    run(['add', '-A'], '2026-11-03');
    run(['commit', '-q', '-m', 'C, elsewhere'], '2026-11-03');
    run(['merge', '-q', '--no-ff', '-m', 'Merge B', 'core-1/work'], '2026-11-05');
    const merged = run(['rev-parse', '--short', 'HEAD'], '2026-11-05');
    assert.deepEqual(readHistory(cwd), [
      { date: '2026-11-01', open: 2, shipped: 0 },
      { date: '2026-11-05', open: 1, shipped: 1 }
    ]);
    mkdirSync(join(cwd, 'docs'));
    writeFileSync(join(cwd, 'docs', 'index.html'), 'site');
    run(['add', '-A'], '2026-11-06');
    run(['commit', '-q', '-m', 'PUB-01: publish'], '2026-11-06');
    assert.deepEqual(readRevision(cwd), { asOf: '2026-11-05T12:00:00Z', commit: merged }, "the publish's own commit is not the record's revision");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

// PROG-02: the item code, the criteria ticked, the bar's count and the drop-down's process lines.
const PROCESS = JSON.parse(readFileSync(join(ROOT, 'progress', 'process-lines.json'), 'utf8')).lines;
const ITEM = (id, criteria) => `# ${id} — An item\n\n## Intent\n\nWhy.\n\n## Acceptance criteria\n\n${criteria}\n\n## Context and sources\n\n- a source\n`;

test('the page has a Code column, and each v4 item carries its code', () => {
  const html = readFileSync(join(ROOT, 'progress', 'index.html'), 'utf8');
  assert.match(html, /<tr><th scope="col">Code<\/th><th scope="col">Phase<\/th><th scope="col">Item<\/th>/);
  const script = readFileSync(join(ROOT, 'progress', 'progress.js'), 'utf8');
  assert.match(script, /cell\(row, item\.id, 'rp-code'\)/, 'the code is the first cell of each row');
  const data = buildProgress({ backlog: BACKLOG, trajectory: TRAJECTORY, names: NAMES });
  for (const phase of data.phases) for (const item of phase.items) assert.match(item.id, /^[A-Z]/);
});

test('criteria are read as the ledger reads them: ticked, unticked and plain bullets, with the lines under them', () => {
  const text = ITEM('CORE-90', '- [x] One met.\n- [ ] One not.\n- A plain one,\n  carried on.\n- [X] Met in capitals.\nNot a criterion.\n');
  assert.deepEqual(parseCriteria(text), [
    { text: 'One met.', met: true }, { text: 'One not.', met: false },
    { text: 'A plain one, carried on.', met: false }, { text: 'Met in capitals.', met: true }
  ]);
  assert.deepEqual(parseCriteria('# X-1 — t\n\n## Intent\n\n- not here\n'), []);
});

test('a bare box is a criterion with no words: a bare [x] is met, a bare [ ] is not', () => {
  const text = ITEM('CORE-90', '- [x]\n- [ ]\n- [x]   \n- [ ]\n  its words on the next line.\n- [x]Not a box.\n');
  assert.deepEqual(parseCriteria(text), [
    { text: '', met: true }, { text: '', met: false }, { text: '', met: true },
    { text: 'its words on the next line.', met: false }, { text: '[x]Not a box.', met: false }
  ]);
  const summary = criteriaSummary(parseCriteria(text), processPatterns(PROCESS));
  assert.deepEqual([summary.met, summary.total], [2, 5]);
});

test('a bare box in capitals is met, and a ticked bare box takes the words on the line under it', () => {
  assert.deepEqual(parseCriteria(ITEM('CORE-90', '- [X]\n- [x]\n  its words on the next line.\n')), [
    { text: '', met: true }, { text: 'its words on the next line.', met: true }
  ]);
});

test('the count is ticked against all criteria, process lines included; a Done item counts all met', () => {
  const criteria = parseCriteria(ITEM('CORE-90', '- [x] Draws the route.\n- [ ] Saves it.\n- Opens it.\n' +
    "- [x] It changes only these paths: src/x/**.\n- [ ] The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures."));
  const patterns = processPatterns(PROCESS);
  const open = criteriaSummary(criteria, patterns, false);
  assert.equal(open.met, 2);
  assert.equal(open.total, 5);
  assert.deepEqual(open.shown.map(c => c.text), ['Draws the route.', 'Saves it.', 'Opens it.']);
  assert.deepEqual(open.process, { met: 1, total: 2 });
  const done = criteriaSummary(criteria, patterns, true);
  assert.equal(done.met, 5);
  assert.ok(done.shown.every(c => c.met));
  assert.deepEqual(done.process, { met: 2, total: 2 });
  assert.equal(criteriaSummary([], patterns), null, 'a row with no criteria has none to count');
  assert.equal(criteriaSummary(undefined, patterns), null);
});

test('the page data gives each v4 row its criteria, Done rows all met, and a row with no item file none', () => {
  const criteria = { 'CORE-01': [{ text: 'Draws.', met: false }], 'CORE-07': [{ text: 'Exports.', met: true }, { text: 'Plays.', met: false }] };
  const data = buildProgress({ backlog: BACKLOG, trajectory: TRAJECTORY, names: NAMES, criteria, processLines: PROCESS });
  const rows = Object.fromEntries(data.phases.flatMap(phase => phase.items).map(item => [item.id, item]));
  assert.equal(rows['CORE-01'].status, 'Done');
  assert.equal(rows['CORE-01'].criteria.met, 1, 'Done counts all met');
  assert.equal(rows['CORE-07'].criteria.met, 1);
  assert.equal(rows['CORE-07'].criteria.total, 2);
  const without = Object.values(rows).filter(item => !criteria[item.id]);
  assert.ok(without.length > 0);
  for (const item of without) assert.equal(item.criteria, null, item.id);
});

// Each pattern against a real criterion it hides and a real one, near it, that it must not (quoted from project/items/).
const REAL = {
  'gate green': ["The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.",
    "The gate's own test that pins the command's words changes in the same pull request."],
  'Codex review': ['Codex reviews the pull request, read-only, before the owner decides the merge.',
    "The route panel's Lead section: the head's colour choice reads the line's colour (`headColourFrom`, D296), shown as such (Codex 206 Q4)."],
  'ledger and v4 checks': ['`node tools/check.mjs` and `--commit HEAD` give 0 failures; `npm run check:v4` exits 0.',
    'A fill that ignores its variable, planted, fails its check in the automated suite.'],
  'What to try, accessibility coverage and the published page': ['Its pull request has a `## What to try` section saying in one line that nothing visible changes.',
    "A scripted run draws a route, plays it, saves and reopens it and exports it, as the build PUB-01 may publish on the owner's call."],
  'only these paths': ['It changes only these paths: src/features/crowd/**.',
    'Wherever a comparison with v3 pins the old figure, it is changed with the reason written beside it.'],
  "held lines in the plan's §16": ["Its held lines in the plan's §16 are passed or weighed, each named in the pull request.",
    `The panels' half of "what the interface can author, a project can open", each control at its limits (the plan's §15, rule 6).`]
};

test('each process-line pattern hides a real criterion and misses a near one', () => {
  const all = itemCriteria(join(ROOT, 'project', 'items'));
  const real = new Set(Object.values(all).flat().map(c => c.text));
  assert.deepEqual(PROCESS.map(line => line.name).sort(), Object.keys(REAL).sort(), 'every pattern has its pair');
  for (const line of PROCESS) {
    const [hit, miss] = REAL[line.name];
    const [pattern] = processPatterns([line]);
    assert.ok(real.has(hit), `a real criterion: ${hit}`);
    assert.ok(real.has(miss), `a real criterion: ${miss}`);
    assert.match(hit, pattern, line.name);
    assert.doesNotMatch(miss, pattern, line.name);
  }
  // GATE-06's check line words the ledger's check its own way (Codex 230, item 1): the ledger pattern still hides it.
  const gate06 = 'Typecheck, lint, vitest (the two property files also 20 times each), `npm run check:v4` and `node scripts/gate.mjs --lane gate` pass on the head, and `node tools/check.mjs` and `--commit` give 0 failures on every commit.';
  assert.ok(real.has(gate06), 'GATE-06: a real criterion');
  assert.match(gate06, processPatterns(PROCESS.filter(line => line.name === 'ledger and v4 checks'))[0]);
});

// Criteria that name the ledger's command but deliver something (Codex 228, item 1): each must be shown, not hidden.
const NAMES_THE_COMMAND = {
  'GATE-01': 'A push that changes only record files runs `node tools/check.mjs` alone.',
  'STACK-05': 'No file outside `project/` changes; `node tools/check.mjs` and `--commit HEAD` give 0 failures, and `node tools/read.mjs` lists',
  'STACK-06': "The preview's drawing lives in a plain TypeScript owner of the canvas,",
  'STACK-07': '`tests/architecture/jsdoc.test.mjs` lints a fixture with v4\'s config:',
  'STACK-08': 'Each of the six rows is claimed only by a journey whose method its catalogue entry lists,'
};

test('a criterion that names the check command but delivers something is shown; the standard check lines are hidden', () => {
  const all = itemCriteria(join(ROOT, 'project', 'items'));
  const patterns = processPatterns(PROCESS);
  for (const [id, start] of Object.entries(NAMES_THE_COMMAND)) {
    const found = all[id].filter(c => c.text.startsWith(start));
    assert.equal(found.length, 1, `${id}: one real criterion starts ${start}`);
    assert.match(found[0].text, /`node tools\/check\.mjs`|`npm run check:v4`/, `${id} names the command`);
    assert.ok(criteriaSummary(found, patterns).shown.length === 1, `${id} is shown`);
  }
  for (const [id, text] of [['CORE-17', '`node tools/check.mjs` and `--commit HEAD` give 0 failures; `npm run check:v4` exits 0.'],
    ['STACK-06', '`node tools/check.mjs` and `--commit HEAD` give 0 failures; no package changed.'],
    ['STACK-09', '`node tools/check.mjs` and `--commit HEAD` give 0 failures.'],
    ['CORE-16', 'No package added, removed or upgraded; `npm run check:v4` exits 0; `node tools/check.mjs` and `--commit HEAD` give 0 failures.'],
    ['GATE-05', "v4's whole gate and CI are green on the head, Codex (gpt-6-astra) approves that head read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures."],
    ['GATE-06', 'Typecheck, lint, vitest (the two property files also 20 times each), `npm run check:v4` and `node scripts/gate.mjs --lane gate` pass on the head, and `node tools/check.mjs` and `--commit` give 0 failures on every commit.']]) {
    assert.ok(all[id].some(c => c.text === text), `${id}: a real criterion`);
    assert.deepEqual(criteriaSummary([{ text, met: false }], patterns).process, { met: 0, total: 1 }, `${id} is hidden`);
  }
});

test("on the record, the open items' standard check lines are hidden and their deliverables shown", () => {
  const data = buildProgress({
    backlog: readFileSync(join(ROOT, 'project/backlog.md'), 'utf8'), trajectory: readFileSync(join(ROOT, 'project/trajectory.md'), 'utf8'),
    names: NAMES, criteria: itemCriteria(join(ROOT, 'project', 'items')), processLines: PROCESS
  });
  const open = data.phases.flatMap(phase => phase.items).filter(item => item.status !== 'Done' && item.criteria);
  assert.ok(open.length > 10);
  for (const item of open) {
    for (const c of item.criteria.shown) assert.doesNotMatch(c.text, /gpt-6-astra|`## What to try`|^It changes only these paths|held lines in the plan's §16/, item.id);
    assert.equal(item.criteria.shown.length + item.criteria.process.total, item.criteria.total, item.id);
  }
  const gate06 = open.find(item => item.id === 'GATE-06');
  if (gate06) assert.ok(gate06.criteria.shown.every(c => !c.text.endsWith('give 0 failures on every commit.')), 'GATE-06: its check line is hidden');
  const gate04 = open.find(item => item.id === 'GATE-04');
  if (gate04) assert.deepEqual([gate04.criteria.shown.length, gate04.criteria.process.total], [4, 3]);
});

test('the drop-down is a button that says whether it is open, its criteria are text, and the bar has its words', () => {
  const script = readFileSync(join(ROOT, 'progress', 'progress.js'), 'utf8');
  assert.match(script, /el\('button', \{ type: 'button', class: 'rp-toggle', 'aria-expanded': 'false', 'aria-controls': id \}\)/);
  assert.match(script, /toggle\.setAttribute\('aria-expanded', open \? 'true' : 'false'\)/);
  assert.match(script, /'rp-meter-bar', 'aria-hidden': 'true'/, 'the bar is drawn; its words are read');
  assert.match(script, /criteria\.met \+ ' of ' \+ criteria\.total \+ ' met'/);
  assert.match(script, /'build check', 'build checks'\) \+ ', ' \+ criteria\.process\.met \+ ' met'/);
  assert.match(script, /item\.status === 'In progress' \|\| item\.status === 'Needs sign-off'/, 'the bar for items in progress or needing sign-off');
});

// The drop-down as it renders: progress.js, unchanged, run against a small stand-in for the page's document.
class FakeNode {
  constructor(tag, text) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.style = {}; this.hidden = false; this.own = text ?? ''; }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  getAttribute(key) { return key in this.attrs ? this.attrs[key] : null; }
  appendChild(child) { this.children.push(child); return child; }
  replaceChildren() { this.children = []; }
  set textContent(value) { this.children = []; this.own = String(value); }
  get textContent() { return this.own + this.children.map(child => child.textContent).join(''); }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  click() { for (const listener of this.listeners.click ?? []) listener({ type: 'click' }); }
  *walk() { yield this; for (const child of this.children) yield* child.walk(); }
  find(test) { for (const node of this.walk()) if (test(node)) return node; return null; }
}

async function renderPage(data) {
  const byId = {};
  const document = {
    getElementById: id => (byId[id] ??= new FakeNode('div')),
    querySelectorAll: () => ({ length: 6 }),
    createElement: tag => new FakeNode(tag),
    createElementNS: (ns, tag) => new FakeNode(tag),
    createTextNode: text => new FakeNode('#text', text)
  };
  const fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
  runInContext(readFileSync(join(ROOT, 'progress', 'progress.js'), 'utf8'), createContext({ document, window: {}, fetch }));
  for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve));
  return byId;
}

test('rendered, a row opens and closes its criteria by its button, and an item in progress shows its bar in words', async () => {
  const criteria = { 'CORE-07': [{ text: 'Exports `a file`.', met: true }, { text: 'Plays.', met: false },
    { text: "The item's gate is green in CI, Codex (gpt-6-astra) has reviewed it read-only, and `node tools/check.mjs` and `--commit HEAD` give 0 failures.", met: false }],
  'CORE-01': [{ text: 'Draws.', met: false }] };
  const data = buildProgress({ backlog: BACKLOG, trajectory: TRAJECTORY, names: NAMES, criteria, processLines: PROCESS });
  const page = await renderPage(data);
  const rows = page.items.children;
  assert.ok(rows.length > 2, 'the table is drawn');
  const row = rows.find(r => r.tag === 'tr' && r.children[0]?.textContent === 'CORE-07');
  assert.ok(row, 'the row has its code first');
  const toggle = row.find(node => node.tag === 'button');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  const more = rows[rows.indexOf(row) + 1];
  assert.equal(more.attrs.id, toggle.getAttribute('aria-controls'), 'the button names the row it opens');
  assert.equal(more.hidden, true, 'closed at first');
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(more.hidden, false, 'a click opens it');
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(more.hidden, true, 'a second click closes it');
  const items = more.find(node => node.tag === 'ul').children;
  assert.deepEqual(items.map(li => li.textContent), ['\u2713Met: Exports a file.', '\u25CBNot met yet: Plays.', 'and 1 build check, 0 met']);
  assert.equal(items[0].find(node => node.tag === 'code').textContent, 'a file');
  const meterText = row.find(node => node.attrs.class === 'rp-meter-text');
  assert.equal(meterText?.textContent, '1 of 3 met', 'the bar has its words');
  assert.equal(row.find(node => node.attrs.class === 'rp-meter-bar')?.getAttribute('aria-hidden'), 'true');
  const done = rows.find(r => r.tag === 'tr' && r.children[0]?.textContent === 'CORE-01');
  assert.ok(done.find(node => node.tag === 'button'), 'a Done row opens too');
  assert.equal(done.find(node => node.attrs.class === 'rp-meter'), null, 'no bar on a Done row');
  const bare = rows.find(r => r.tag === 'tr' && r.children[0]?.textContent && !criteria[r.children[0].textContent] && r.attrs.class !== 'rp-crit-row');
  assert.equal(bare.find(node => node.tag === 'button'), null, 'a row with no criteria has no button');
});
