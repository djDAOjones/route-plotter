#!/usr/bin/env node
// pm-skills 5 drive tool (specification 3.31, DRIVE). Zero dependencies.
//   node tools/drive.mjs [--root <dir>] start [--phase "<Phase N>"] [--new]
//   node tools/drive.mjs [--root <dir>] next [--usage <percent>:<hours>[,<percent>:<hours>] | --usage failed]
//   node tools/drive.mjs [--root <dir>] tried <ID>
//   node tools/drive.mjs [--root <dir>] park <ID> --cause question|gate|rounds [--question "<text>"] [--note "<text>"]
//   node tools/drive.mjs [--root <dir>] digest
// A session that drives the backlog (verbs/drive.md) asks this tool what to do next and acts on its last line. The tool
// holds what words cannot: which item is next, every count and every brake, and the steps of a park. It runs inside a
// client's sandbox: it reads the checkout and Git's own directory, may run the profile's gate, and never reads or writes
// a remote. Where the profile's Sandbox line lets the gate out (3.30), the generated settings let `next`, which runs it
// before any work, out with it; `park` stays inside. What is on origin it knows from the remote-tracking refs and from what `tools/land.mjs land` wrote into the
// run's state once it had seen origin itself.
// start records the run: the default branch's head as the remote-tracking ref holds it, and the phase to begin from.
// next names the next item, or says why the run starts none. Before it names anything it holds the checkout to the
// default branch at origin's head, clean, the item in hand shipped there or parked by a landed notice, the checker
// passing and the gate green on that tree (run once a tree; a tree `land check` found green is not run again). It
// refuses a new item where the profile's `- Drive: stop-after-item` line is set and the run has finished one, at five
// assumptions the owner has not reviewed, and at 95% of a usage limit with more than four hours to its reset, the numbers
// being the session's own reading, which the tool only compares. The next item is the first line, in file order, of the
// first open phase under Current that has one marked `[ ]` or `[~]` with no blocker and no `plan: owner` mark, by the
// ledger's one parser. Phases are taken in file order, and one with no line left is closed before a later one is begun:
// it is named for its close where the one PLAN list that stands for it has all shipped or been retired, and is the
// owner's where it has not; a parked line keeps its phase open, and the run looks past it. Once no phase under Current
// holds an open line, the lines under Next that are the run's to open are named, in order, for the session to open as
// the next phase: none until a decision entry carries `**Next reviewed:** <date>`.
// tried counts a red gate the item caused; the third sends the item to park.
// park keeps the item's unfinished work and builds its notice, and writes to no remote: on the item's branch it takes
// out any claim that the item shipped, a struck backlog line or a trajectory line, and commits what is there with the
// gate's true result, bypassing no hook; then, on a branch park/<id> cut from the default branch as last fetched, one
// record-only commit marks the line `[!]` with its blocker, puts the `Owner:` question in the item's Now and a dated
// Note, and carries the item's own new decision entries, its wish lines and any backlog line those entries defer to.
// `tools/land.mjs check <ID> --notice`, then `land <ID> --notice`, land that commit under the notice's own record.
// digest writes, from Git and the record since the run began, what shipped, what was assumed, what waits on the owner
// and why the run ended; a branch that has not landed is never counted as shipped.
// The run's state is one JSON file under pm-skills/drive in Git's common directory, beside the landing's own, never committed.
// Where an item's unfinished work is kept, its branch and its checkpoint, outlives the run that parked it: the next run
// takes the item up from there, never from a fresh branch, until the item ships or is retired. It is read from the
// default branch's own tree: the item's `[!]` line ends by naming the branch and the commit, in full, and the newest
// commit of the default branch that changed those words says where, so every clone reads the same however the notice
// was merged. A checkpoint a park of this clone's made and no landing published stands over that, the record's named
// beside it where neither holds the other. A park whose notice has not landed is finished before any work, since its
// question has not reached the owner; and where a line is marked `[!]` by no landing of this clone's, no run goes on
// until origin, as last fetched, holds the work this clone kept for it. A park's cause and question are written to the
// state before its checkpoint or its notice is committed, with the commit of the default branch it began at and, once
// built, the notice's own commit: a park that Git or a hook refuses still says its question in the next run, a branch
// park/<id> found later is this park's notice only where it holds that commit, and a park whose own notice the default
// branch has held since it began, known by the line and the Now that notice wrote and never by where the work is kept,
// was landed by another hand, answered since or not. A question that never reached the owner stays in the state and is
// said with every word that names the item, and in the digest, until the item is parked again or leaves the backlog.
// Exit 0 go on, as the last line says; 2 refused, in one sentence; 3 the run starts nothing new; 4 the owner's;
// 5 a failure, nothing weaker tried: at 3, 4 and 5 the session runs digest and ends the run.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { active, backlogItem, BRAKE, DATE, decisionBlocks, decisionEntries, field, ID, inspect, KEPT, keptAt, keptLine, sections, standingPlans, validDate, WISH_LINE } from './ledger.mjs';

const USAGE = 'usage: node tools/drive.mjs [--root <dir>] start [--phase "<Phase N>"] [--new] | next [--usage <percent>:<hours>[,…] | --usage failed] | tried <ID> | park <ID> --cause question|gate|rounds [--question "<text>"] [--note "<text>"] | digest';
const TRIES = 3, PAUSE_AT = 95, PAUSE_HOURS = 4;
const CAUSES = { question: 'a question for the owner', gate: `${TRIES} tries at a red gate`, rounds: "the second check's rounds ended without an approval" };
class Stop extends Error { constructor(code, message) { super(message); this.code = code; } }
const stop = (code, message) => { throw new Stop(code, message); };
const say = (m) => console.log(`drive: ${m}`);
const short = (h) => String(h).slice(0, 7);
const lines = (s) => String(s || '').split('\n').map((l) => l.trim()).filter(Boolean);
const first = (s) => lines(s)[0] || 'no message', last = (s) => lines(s).pop() || 'no output';

// ---- arguments
const opt = {}, words = [];
{
  const VALUE = new Set(['root', 'phase', 'usage', 'cause', 'question', 'note', 'date']), FLAG = new Set(['new']), argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], k = a.slice(2);
    if (!a.startsWith('--')) words.push(a);
    else if (FLAG.has(k)) opt[k] = true;
    else if (VALUE.has(k) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') && (k === 'usage' || opt[k] === undefined)) { const v = argv[++i]; opt[k] = opt[k] === undefined ? v : `${opt[k]},${v}`; } // each limit's --usage is kept
    else { console.error(USAGE); process.exit(2); }
  }
}
const root = resolve(opt.root || join(dirname(fileURLToPath(import.meta.url)), '..')); // the installation this file is in
const today = opt.date && validDate(opt.date) ? opt.date : new Date().toISOString().slice(0, 10);
// Git's routing variables never reach a child: a hook's GIT_DIR would point every call at another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_(?:DIR|WORK_TREE|INDEX_FILE|OBJECT_DIRECTORY|COMMON_DIR|PREFIX|NAMESPACE)$/.test(k)));
let top = root;
const run = (cmd, args, o = {}) => {
  const r = spawnSync(cmd, args, { cwd: o.cwd || top, encoding: 'utf8', input: o.input, env, maxBuffer: 256 << 20, shell: o.shell || false });
  return { status: r.error ? 127 : r.status ?? 1, out: r.stdout || '', err: r.stderr || '' };
};
const git = (...a) => run('git', a);
const must = (what, ...a) => { const r = git(...a); if (r.status) stop(5, `Git could not ${what}: ${first(r.err)}`); return r.out.replace(/\n+$/, ''); };

// ---- where the run is: the checkout, the default branch as last fetched, and the state file
function where() {
  if (!existsSync(join(root, 'project/profile.md'))) stop(2, `there is no project/profile.md under ${root}: run the installation's own copy of the tool, or name its root with --root`);
  const t = run('git', ['rev-parse', '--show-toplevel'], { cwd: root }); if (t.status) stop(2, `${root} is not in a Git repository`);
  top = t.out.trim();
  const prefix = run('git', ['rev-parse', '--show-prefix'], { cwd: root }).out.trim(), common = must('find Git\'s common directory', 'rev-parse', '--git-common-dir');
  const head = git('symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD').out.trim().replace(/^origin\//, '');
  const known = ['main', 'master'].filter((b) => git('rev-parse', '-q', '--verify', `refs/remotes/origin/${b}`).status === 0);
  const base = head || (known.length === 1 ? known[0] : '');
  if (!base || git('rev-parse', '-q', '--verify', `refs/remotes/origin/${base}`).status) stop(2, 'this checkout does not know origin\'s default branch: one landing, or a fetch outside the sandbox, tells it; then call again');
  const gate = field(read('project/profile.md'), 'Gate').match(/`([^`]+)`/)?.[1];
  if (!gate) stop(2, 'the profile\'s Gate line names no command in backticks, so nothing can be checked');
  return { prefix, base, baseRef: `refs/remotes/origin/${base}`, gate, file: join(isAbsolute(common) ? common : join(top, common), 'pm-skills', 'drive', 'state.json') };
}
function read(rel) { try { return readFileSync(join(root, rel), 'utf8'); } catch { return ''; } }
const load = (w) => { try { const s = JSON.parse(readFileSync(w.file, 'utf8')); s.parked = s.parked || {}; return s; } catch { return null; } };
function save(w, s) {
  try { mkdirSync(dirname(w.file), { recursive: true }); writeFileSync(`${w.file}.tmp`, JSON.stringify(s, null, 1) + '\n'); renameSync(`${w.file}.tmp`, w.file); }
  catch (e) { stop(5, `this shell cannot write to Git's own directory (${e.code || e.message}), where the run keeps its state: run it where Git can commit`); }
}
const need = (w) => {
  const s = load(w);
  if (!s?.began) stop(2, 'no run is begun here: `node tools/drive.mjs start` begins one');
  if (s.digested) stop(2, `the run begun ${s.began} ended with its digest: \`node tools/drive.mjs start\` begins another`);
  return s;
};
// A stop that ends the run is kept for the digest to say.
const end = (w, s, code, message) => { s.why = message; save(w, s); stop(code, message); };
const rev = (r) => must(`read ${r}`, 'rev-parse', '--verify', '-q', r);
const dirty = () => lines(must('read the work tree', 'status', '--porcelain', '--untracked-files=normal'));
const holds = (a, b) => a === b || git('merge-base', '--is-ancestor', b, a).status === 0; // commit a holds commit b
// A question a park kept that never reached the owner is said wherever the item is named, until it is parked again or ships.
const never = (q) => (q ? `; it was parked with a question that never reached the owner ("${q}"), so park it again with that question unless the work has answered it` : '');
// The default branch's own history of an item's line, read alike by `next` and by the digest. Where an item's
// unfinished work is kept is the end of its `[!]` line, in the default branch's own tree: the newest commit there,
// first parents only, that changed those words of the item's line either wrote them, a park, or took them away, an
// answer, and then its parent holds them. Every clone reads that alike, whatever a merge's message says.
const history = (w) => {
  const changed = (id, range, ...n) => lines(git('log', ...n, '--first-parent', '-m', '--format=%H', `-G^- \\[.\\] ${id} — .*${KEPT}`, range, '--', `${w.prefix}project/backlog.md`).out);
  const lineAt = (commit, id) => backlogItem(git('show', `${commit}:${w.prefix}project/backlog.md`).out.split('\n').find((l) => backlogItem(l)?.id === id) || '');
  // A park of this clone's that the default branch has held since it was made: another hand landed its notice, whatever
  // this clone was told, and the owner has been asked. It is known by what the notice itself wrote of the item, never
  // by where the work is kept, which two parks may share: the line, marked `[!]`, which holds the question where the
  // item has no file, and the file's Now, which holds it where it has one. A park whose notice was never built is on
  // no branch, and one whose notice this clone can no longer read is not taken for landed.
  const wrote = (c, id) => { const b = git('show', `${c}:${w.prefix}project/backlog.md`), l = (b.status ? '' : b.out).split('\n').find((x) => backlogItem(x)?.id === id) || '', f = git('show', `${c}:${w.prefix}project/items/${id}.md`); return l && `${l}\n${f.status ? '' : sections(f.out).get('Now') || ''}`; };
  const parkedOn = (id, pk) => {
    if (!pk.built || !pk.base || git('cat-file', '-e', `${pk.built}^{commit}`).status || git('cat-file', '-e', `${pk.base}^{commit}`).status) return '';
    // as it was built, or as it stands on its branch here, where a check had it put right before it landed
    const tip = git('rev-parse', '-q', '--verify', `refs/heads/park/${id.toLowerCase()}`).out.trim(), mine = new Set([pk.built, ...(tip && holds(tip, pk.built) ? [tip] : [])].map((c) => wrote(c, id)).filter(Boolean));
    return changed(id, `${pk.base}..${w.baseRef}`).find((c) => lineAt(c, id)?.mark === '!' && mine.has(wrote(c, id))) || '';
  };
  return { changed, lineAt, parkedOn };
};
const phaseClosed = (name) => / — CLOSED \d{4}-\d{2}-\d{2}$/.test(name);

// ---- start
function start() {
  const w = where(), old = load(w);
  if (old?.began && !old.digested && !opt.new) stop(2, `a run begun ${old.began} has not ended: \`node tools/drive.mjs next\` carries it on, \`digest\` ends it, and \`start --new\` begins another`);
  const open = (inspect(root).milestones.find((m) => m.name === 'Current')?.phases || []).map((p) => p.name).filter((n) => n && !phaseClosed(n));
  let from = '';
  if (opt.phase) {
    const hit = open.filter((n) => n === opt.phase || n.startsWith(`${opt.phase} — `));
    if (hit.length !== 1) stop(2, `--phase names no one open phase under Current (${open.join('; ') || 'there is none'})`);
    from = hit[0];
  }
  const B = rev(w.baseRef);
  save(w, { v: 1, began: new Date().toISOString(), base: w.base, start: B, from, current: '', order: [], items: {}, closed: 0, green: [], usage: 'not read', why: '', digested: false, parked: old?.parked || {} });
  say('this chat stays on the model it was started on: no chat changes its own');
  say(`a run is begun at ${w.base} ${short(B)}${from ? `, from ${from}` : ''}: now \`node tools/drive.mjs next\``);
  return 0;
}

// MODEL-ROUTING: a backlog title that ends ` — step: <the opening words of a Step cell>` names the row of the project's
// model policy its work opens with. The policy's own text is said with the item, whole, and nothing here chooses a row or a
// section of it: no form of it can then lose a row or turn one model into another, and each later step's row is there too.
// After it comes one rule for every step; with no policy, or no tag, nothing is. The tool cannot know its harness or its
// chat's model, nor start a helper, so it judges neither: the rule says who does a step, and the session reads its row.
function stepOf(i) {
  const tag = i.title.match(/^.* — step: (.+)$/)?.[1].trim(), policy = read('project/model-policy.md');
  if (!tag || !policy) return '';
  const text = policy.split(/\r?\n/).filter((l) => /\S/.test(l)).join(' ⏎ '); // each line as it is: a tab can be an empty cell
  return `; its opening step is tagged ${tag}, and project/model-policy.md reads "${text}"; of its steps, this and each later one by the row there that begins with its words, this chat does only those that run as the session and name the model it is on; any other is for a helper or a fresh chat, as its row says, on the row's model for this same harness, since the landing takes this harness for the author and has the other one check, given \`node tools/brief.mjs ${i.id} --helper\`, the step, its model and effort, and a file outside the checkout to write, and is built on from what it returns once that says it was done on that model, since an app can start a chat on another and say nothing; a close or landing for another model, which that brief forbids, is for a fresh chat of this same harness on it that takes this drive over with \`node tools/drive.mjs next\` while this one stops; where nothing can run one so, park the item with that question`;
}

// The item in hand, read afresh each time: its line where the checkout still has it open, else the title last seen, since a
// close strikes the line; and the policy as the checkout has it.
const handStep = (w, s) => {
  const hand = s.items[s.current], line = active(read('project/backlog.md')).split('\n').map((l) => backlogItem(l)).find((m) => m?.id === s.current);
  if (line && line.title !== hand.title) { hand.title = line.title; save(w, s); }
  return stepOf({ id: s.current, title: hand.title || '' });
};

// ---- next
function next() {
  const w = where(), s = need(w), B = rev(w.baseRef), H = rev('HEAD'), branch = git('symbolic-ref', '--short', '-q', 'HEAD').out.trim();
  const home = H === B && (!branch || branch === w.base), d = dirty(), hand = s.current ? s.items[s.current] : null;
  // An item in hand, and the checkout away from the default branch or holding work: the session is in the middle of it.
  if (hand && !hand.failed && (!home || d.length)) { say(`carry on with ${s.current}: it is this run's item${hand.tries ? `, ${hand.tries} of ${TRIES} tries at a red gate spent` : ''}${branch && branch !== w.base ? `, on ${branch}` : ''}${never(s.parked[s.current]?.unasked)}${handStep(w, s)}`); return 0; }
  if (hand?.failed) end(w, s, 5, `${s.current} could not be parked (${hand.failed}), so the run ends: nothing of it is claimed shipped`);
  if (!home) stop(2, `the checkout is ${branch ? `on ${branch}` : 'detached'} at ${short(H)}, not on ${w.base} at origin's head as last fetched (${short(B)}): finish what is there, or switch to ${w.base}, then call again`);
  if (d.length) stop(2, `the tree is dirty on ${w.base} (${d.length} path${d.length === 1 ? '' : 's'}, the first ${d[0].replace(/^\S+\s+/, '')}): commit or remove ${d.length === 1 ? 'it' : 'them'}, then call again`);
  // The checkout is now the default branch's own tree, so the record read here is the one origin holds.
  const r = inspect(root);
  for (const id of Object.keys(s.parked)) if (r.shipped.has(id) || r.retired.has(id)) delete s.parked[id]; // its work landed or was let go
  const { changed, lineAt, parkedOn } = history(w); // where its work is kept, and whether a park's own notice is there
  const onRecord = (id) => { const [c] = changed(id, w.baseRef, '-1'); return c ? keptAt(lineAt(c, id)) || keptAt(lineAt(`${c}^`, id)) : null; };
  // Every park this clone keeps and no landing recorded is settled before any work, in whatever run. A line marked `[!]`
  // was put there by another hand: the work a park of this clone's kept must then be on origin, as last fetched, and
  // the line must name its branch, or no run goes on, since no other clone could find that work. A park whose notice
  // has not landed is finished first, its question not having reached the owner; and where the notice it built is gone
  // the park is void, and the item is told its question when it is taken up.
  for (const [id, pk] of Object.entries(s.parked)) {
    const line = r.open.get(id), notice = `park/${id.toLowerCase()}`;
    if (!line || pk.notice?.landed) continue;
    if (line.mark === '!') {
      if (!pk.made || !pk.work) continue; // no checkpoint of this clone's making: its question is settled once the line is answered, below
      const other = `${id} is marked [!] on ${w.base} by no landing of this clone's, and`, until = `no run goes on until it does, and nothing of ${id} is claimed shipped`;
      if (git('merge-base', '--is-ancestor', pk.checkpoint, `refs/remotes/origin/${pk.work}`).status !== 0) end(w, s, 5, `${other} its unfinished work, ${pk.work} at ${short(pk.checkpoint)}, is not on origin as last fetched: no run goes on until it is, and nothing of ${id} is claimed shipped — outside the sandbox, fetch origin, merge origin's ${pk.work} into that branch where origin has one, never resetting it, push the branch, never forced, and fetch; then begin a run`);
      if (keptAt(line)?.work !== pk.work) end(w, s, 5, `${other} its line there does not say that its unfinished work is kept on ${pk.work}, where origin holds it at ${short(pk.checkpoint)}, so no other clone could find it: ${until} — the owner ends the line's blocker on ${w.base} with "; ${keptLine(pk.work, pk.checkpoint)}"; then fetch, and begin a run`);
      // The work is where the line says. Whether this park's own question reached the owner is another matter: where
      // the line is not its notice's, another park's stands there, and the question is kept for the item's next taking up.
      if (pk.cause && !parkedOn(id, pk)) Object.assign(pk, { unasked: pk.question, cause: '', question: '' });
      pk.notice = { landed: B, work: pk.work, head: pk.checkpoint, at: new Date().toISOString(), by: 'another hand' }; continue;
    }
    if (!pk.cause) continue;
    // Landed by another hand and answered since, the line no longer marked: the question reached the owner, and the
    // item is taken up from its work, which must be on origin first as for a line still marked.
    const there = parkedOn(id, pk);
    if (there) {
      if (pk.made && pk.work && git('merge-base', '--is-ancestor', pk.checkpoint, `refs/remotes/origin/${pk.work}`).status !== 0) end(w, s, 5, `${id} was parked on ${w.base} by no landing of this clone's (${short(there)}), and its unfinished work, ${pk.work} at ${short(pk.checkpoint)}, is not on origin as last fetched: no run goes on until it is, and nothing of ${id} is claimed shipped — outside the sandbox, fetch origin, merge origin's ${pk.work} into that branch where origin has one, never resetting it, push the branch, never forced, and fetch; then begin a run`);
      pk.notice = { landed: there, work: pk.work || '', head: pk.checkpoint || '', at: new Date().toISOString(), by: 'another hand' }; continue;
    }
    if (Number(git('rev-list', '--count', `${w.baseRef}..refs/heads/${notice}`).out.trim()) > 0) { save(w, s); say(`${id} was parked (${CAUSES[pk.cause]}) and its notice has not landed, so the owner has not been asked: \`git switch ${notice}\`, then \`node tools/land.mjs check ${id} --notice\`, \`node tools/land.mjs land ${id} --notice\`, then \`node tools/drive.mjs next\``); return 0; }
    Object.assign(pk, { unasked: pk.question, cause: '', question: '' });
  }
  if (hand) {
    const id = s.current, line = r.open.get(id), pk = s.parked[id];
    if (r.shipped.has(id)) hand.state = 'shipped';
    else if (line?.mark === '!' || (line && pk?.notice?.landed)) hand.state = 'parked'; // its work is on origin, by the loop above; or parked by this run and answered since, and taken up again below
    else if (!line && !r.retired.has(id)) end(w, s, 5, `${id}, this run's item, is neither open, shipped nor retired on ${w.base}: the run ends`);
    else if (line) { say(`carry on with ${id}: it is this run's item, its line on ${w.base} is still open and not marked as parked${pk?.work ? `; its unfinished work is kept on ${pk.work} at ${short(pk.checkpoint)}` : ''}${never(pk?.unasked)}${handStep(w, s)}`); return 0; } // said again in full: the session that was told at its taking up may have ended
    s.current = ''; s.closed += 1;
  }
  if (r.fails.length) end(w, s, 5, `the checker fails on ${w.base} (${r.fails[0]}): the run ends, since no item of it caused that`);
  const T = rev('HEAD^{tree}');
  if (!s.green.includes(T)) {
    const g = run(w.gate, [], { cwd: root, shell: true });
    if (g.status) end(w, s, 5, `the gate is red on ${w.base} before any work (\`${w.gate}\`, exit ${g.status}: ${last(g.err || g.out)}): the run ends, since no item of it caused that`);
    const left = dirty(); if (left.length) end(w, s, 5, `the gate left ${left.length} path${left.length === 1 ? '' : 's'} changed on ${w.base} (the first ${left[0].replace(/^\S+\s+/, '')}): the run ends`);
    s.green.push(T);
  }
  save(w, s);
  // The brakes: each ends the run's starts, never the item in hand.
  if (r.drive.stops && s.closed >= 1) end(w, s, 3, `the profile's Drive line stops a run after each item, and this one has finished ${s.closed}: the run starts nothing new`);
  if (r.unreviewed.length >= BRAKE) end(w, s, 3, `${r.unreviewed.length} assumptions wait for the owner's review (${r.unreviewed.map((a) => a.id).join(', ')}): the run starts nothing new until a later entry names them on a Reviewed field`);
  if (opt.usage !== undefined) {
    const given = opt.usage.split(',');
    if (given.includes('failed')) end(w, s, 3, 'the usage reader failed, and a reader that fails pauses the run: it starts nothing new');
    const pairs = given.map((p) => p.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/));
    if (pairs.some((p) => !p)) stop(2, '--usage takes each limit as <percent used>:<hours to its reset>, comma-separated, or the word failed');
    s.usage = 'read';
    const over = pairs.map((p) => [Number(p[1]), Number(p[2])]).find(([pct, hours]) => pct >= PAUSE_AT && hours > PAUSE_HOURS);
    if (over) end(w, s, 3, `usage is at ${over[0]}% of a limit that resets in ${over[1]} hours: the run starts no new item at ${PAUSE_AT}% or more with over ${PAUSE_HOURS} hours to the reset`);
  }
  const eligible = (i) => (i.mark === ' ' || i.mark === '~') && !i.blocked && !i.plan;
  const take = (i) => {
    const it = s.items[i.id] || (s.items[i.id] = { tries: 0 }), pk = s.parked[i.id], rec = onRecord(i.id), unasked = pk?.unasked || '';
    // A checkpoint a park of this clone's made, and no landing published, is newer than anything the default branch can
    // say: it stands, unless the record's commit already holds it, and a park on record that it does not hold is named beside it.
    const mine = pk?.made && pk.work && !pk.notice?.landed && !(rec?.work && holds(rec.checkpoint, pk.checkpoint)) ? pk : null;
    const kept = mine || (rec ? (rec.work ? rec : null) : pk?.work ? pk : null), beside = mine && rec?.work && !holds(mine.checkpoint, rec.checkpoint) ? rec : null;
    it.title = i.title;
    if (pk || rec) { it.tries = 0; it.state = ''; } // taken up again: the kept work stands, and no park of it does, until it lands or is parked anew
    // A question that never reached the owner stays in the state, whatever else of the park goes: a session that ends
    // before it acts on these words is told them again, in this run or a later one.
    if (kept || unasked) s.parked[i.id] = { ...(kept ? { work: kept.work, checkpoint: kept.checkpoint, cause: '', question: '', notice: null, ...(mine ? { made: true } : {}) } : {}), ...(unasked ? { unasked } : {}) }; else delete s.parked[i.id];
    s.current = i.id; if (!s.order.includes(i.id)) s.order.push(i.id); s.why = ''; save(w, s);
    // Another clone may have parked it, or parked it again since, and a branch here may be past the commit: by what
    // each holds, and never by a reset, which would lose what the branch has and the commit lacks.
    const tip = kept ? git('rev-parse', '-q', '--verify', `refs/heads/${kept.work}`).out.trim() : '';
    const how = !tip ? 'which this clone has no branch for, so fetch origin and check that branch out, or cut it at that commit where origin has none' : holds(tip, kept?.checkpoint) ? 'so check that branch out' : 'which this clone\'s branch of that name does not hold, so fetch origin, check that branch out and merge that commit in, never resetting the branch';
    say(`next is ${i.id} — ${i.title}${i.phase ? ` (${i.phase})` : ''}: ${kept ? `its unfinished work is kept on ${kept.work} at ${short(kept.checkpoint)}, ${how}${beside ? `; a later park on ${w.base}'s record kept ${beside.work} at ${short(beside.checkpoint)}, which that work does not hold, so fetch origin and merge that commit in too, losing neither` : ''}, merge ${w.base} in and carry on` : `work it on a branch named for it, cut from ${w.base}`}${never(unasked)}; close it as the close verb says, then land it${r.items.has(i.id) ? '' : '; it has no item file, so unless its line holds its criteria, park it with its question'}${r.drive.ask ? '; the profile\'s Assumptions line asks, so a choice you would assume is parked as a question' : ''}${stepOf(i)}`);
    return 0;
  };
  let phases = (r.milestones.find((m) => m.name === 'Current')?.phases || []).filter((p) => !phaseClosed(p.name));
  if (s.from && phases.some((p) => p.name === s.from)) phases = phases.slice(phases.findIndex((p) => p.name === s.from));
  // In file order: a phase's first line that is the run's to work; a phase with no open line left is closed before any
  // later phase is begun, by the PLAN list that stands for it, as the checker reads one; a parked or blocked line keeps
  // its phase open, and the run looks past it.
  const entries = [...r.decisions, ...r.archives.flatMap((a) => a.entries)];
  for (const p of phases) {
    const i = p.items.find(eligible); if (i) return take(i);
    const n = p.name.match(/^Phase (\d+) — /)?.[1];
    if (!n || p.items.length) continue;
    const standing = standingPlans(entries, n), lists = new Set(standing.map((e) => [...new Set(e.items.split(/,\s*/))].sort().join(', ')));
    const left = standing.length ? standing[0].items.split(/,\s*/).filter((id) => !r.shipped.has(id) && !r.retired.has(id)) : [];
    if (lists.size !== 1 || left.length) end(w, s, 4, `${p.name} holds no open line and cannot be closed: ${!standing.length ? `no PLAN-${n} entry lists its items` : lists.size > 1 ? `${standing.length} PLAN-${n} lists stand, naming different items` : `its plan lists ${left.join(', ')}, neither shipped nor retired`}; which items a phase holds is the owner's direction, put right by a PLAN-${n} entry that supersedes, so the run starts nothing new`);
    say(`phase close: ${p.name} has no open line and every item of its plan shipped or was retired: follow the close verb's Phase close, then recall, land that commit, then \`node tools/drive.mjs next\``); return 0;
  }
  const held = phases.flatMap((p) => p.items);
  if (held.length) end(w, s, 3, `only the owner's lines remain under Current (${held.map((i) => i.id).join(', ')}), and a parked or blocked line keeps its phase open: the run starts nothing new`);
  const queued = (r.milestones.find((m) => m.name === 'Next')?.phases || []).flatMap((p) => p.items), mine = queued.filter(eligible);
  if (!mine.length) end(w, s, 3, `nothing under Next is the run's to open${queued.length ? ` (${queued.length} line${queued.length === 1 ? ' waits' : 's wait'} for the owner)` : ''}: only the owner's lines remain`);
  if (!r.nextReviewed) end(w, s, 4, `the owner has not reviewed the lines under Next, so the run opens no phase from them: he is shown each (${queued.map((i) => i.id).join(', ')}) and says which wait for his plan, those lines take "— plan: owner", and a decision entry records it on a "**Next reviewed:** <date>" field, quoting him`);
  const numbers = [...read('project/backlog.md').matchAll(/^### Phase (\d+)\b/gm), ...read('project/trajectory.md').matchAll(/^## Phase (\d+)\b/gm)].map((m) => Number(m[1])).concat([...r.decisions, ...r.archives.flatMap((a) => a.entries)].map((e) => Number(e.id.match(/^PLAN-(\d+)$/)?.[1] || 0)));
  const n = Math.max(0, ...numbers) + 1, bare = mine.filter((i) => !r.items.has(i.id)).map((i) => i.id);
  say(`open Phase ${n} from Next: move ${mine.map((i) => i.id).join(', ')}, in that order, under a new "### Phase ${n} — <name>" in Current, by a PLAN-${n} entry with its whole Items list that quotes the owner's standing word and supersedes none${bare.length ? `; ${bare.join(', ')} ${bare.length === 1 ? 'has' : 'have'} no item file, and a line that does not hold its criteria is parked in its turn, not built` : ''}; promote no wish and write no new item; land that commit, then \`node tools/drive.mjs next\``);
  return 0;
}

// ---- tried: a red gate the item caused
function tried(id) {
  const w = where(), s = need(w);
  if (!id || s.current !== id) stop(2, `${id || 'no item'} is not this run's item (${s.current || 'none is in hand'}): \`node tools/drive.mjs next\` names it`);
  const it = s.items[id]; it.tries += 1; save(w, s);
  if (it.tries >= TRIES) stop(4, `${id} has met a red gate ${it.tries} times: it is parked, not tried again — \`node tools/drive.mjs park ${id} --cause gate\``);
  say(`${id}: try ${it.tries} of ${TRIES} at a red gate; fix it and check again`);
  return 0;
}

// ---- park: the checkpoint on the item's branch, then the notice on park/<id>; nothing is written to a remote
const wrap = (text, indent = '') => { // near 72 columns, as the record is written
  const out = []; let l = '';
  for (const word of text.split(/\s+/).filter(Boolean)) { if (l && (out.length ? indent.length : 0) + l.length + 1 + word.length > 72) { out.push(l); l = word; } else l = l ? `${l} ${word}` : word; }
  if (l) out.push(l);
  return out.map((x, i) => (i ? indent : '') + x).join('\n');
};
function park(id) {
  const cause = opt.cause, w = where(), s = need(w);
  if (!CAUSES[cause] || !new RegExp(`^${ID}$`).test(id || '')) stop(2, USAGE);
  if (s.current !== id) stop(2, `${id} is not this run's item (${s.current || 'none is in hand'}): a run parks the item it is working`);
  if (cause === 'question' && !opt.question) stop(2, 'a question park needs its question for the owner: --question "<text>"');
  const it = s.items[id], pk = s.parked[id] || (s.parked[id] = {}), notice = `park/${id.toLowerCase()}`, B = rev(w.baseRef), P = (f) => `${w.prefix}project/${f}`;
  const cannot = (stage, why) => { it.failed = `${stage}: ${why}`; end(w, s, 5, `parking cannot be had for ${id} — ${stage}: ${why}; the run ends, everything is kept as it is, and nothing of ${id} is claimed shipped`); };
  const nextStep = `now \`node tools/land.mjs check ${id} --notice\`, then \`node tools/land.mjs land ${id} --notice\`, then \`node tools/drive.mjs next\``;
  let branch = git('symbolic-ref', '--short', '-q', 'HEAD').out.trim();
  if (git('rev-parse', '-q', '--verify', `refs/heads/${notice}`).status === 0) {
    const tip = rev(`refs/heads/${notice}`), over = Number(git('rev-list', '--count', `${w.baseRef}..refs/heads/${notice}`).out.trim()) > 0;
    // This park's own notice, built by an earlier call: go on from it. Any other branch of that name is an earlier
    // park's: with nothing the default branch lacks it goes, and nothing goes with it; else a hand settles it.
    if (over && pk.cause && pk.built && !pk.notice?.landed && holds(tip, pk.built)) {
      if (branch !== notice) { const co = git('checkout', '-q', '--no-overwrite-ignore', notice); if (co.status) stop(2, `the notice for ${id} is already built on ${notice}, and this checkout could not switch to it (${first(co.err)}): settle that, then park again`); }
      say(`the notice for ${id} is already built on ${notice}: ${nextStep}`); return 0;
    }
    if (over) stop(2, `${notice} is here and holds a notice that is not this park's, an earlier one's that the default branch does not hold as it stands: where that notice has landed, \`git switch ${notice}\` and \`node tools/land.mjs land ${id} --notice\` finish its cleanup; else settle what it holds and remove the branch; then park again`);
    if (branch === notice || git('update-ref', '-d', `refs/heads/${notice}`, tip).status) stop(2, `${notice} is here with no notice on it, left by a park whose commit was refused: settle what it holds and remove the branch, then park again`);
  }
  if (!branch) stop(2, 'HEAD is detached: check out the item\'s branch, then park');
  // The cause and the question are kept before a commit is tried, once no rule of the tool's own can still turn the
  // call away: a park that Git or a hook refuses, at its checkpoint or at its notice, ends the run, and a later run
  // still says the question that never reached the owner.
  // A park for a red gate or for the rounds asks the tool's own question, and with it one an earlier park kept that
  // never reached the owner: the session wrote neither. A question park is the session's, which was told the old one.
  const question = opt.question || `${cause === 'gate' ? `The gate stayed red after ${TRIES} tries. Fix it by hand, change the item, or drop it?` : "The second check's rounds ended without an approval. Grant further checks, change the item, or drop it?"}${pk.unasked ? ` An earlier park asked, and its notice never landed: ${pk.unasked}` : ''}`;
  const keep = () => { Object.assign(pk, { cause, question, notice: null, base: B, built: '' }); save(w, s); };
  // Stage one, on the item's own branch: what is there is kept, with no claim that it shipped and the gate's true result.
  if (branch === w.base) {
    if (dirty().length) stop(2, `${id}'s work is on ${w.base} itself, uncommitted: move it to a branch named for the item (git switch -c ${id.toLowerCase()}), then park`);
    if (rev('HEAD') !== B) stop(2, `${w.base} here holds commits origin's does not, as last fetched: move them to a branch named for the item, then park`);
    keep();
    // nothing new is on a branch: work an earlier park kept, taken up and parked again before any change, is still kept
    Object.assign(pk, { work: pk.work || '', checkpoint: pk.work ? pk.checkpoint : '' });
  } else {
    const was = git('show', `${B}:${P('backlog.md')}`).out.split('\n'), mine = was.findIndex((l) => backlogItem(l)?.id === id);
    let backlog = read('project/backlog.md').split('\n');
    if (mine >= 0 && !backlog.some((l) => backlogItem(l)?.id === id)) { // struck by a close: put back after the nearest line above it that is still there
      let at = -1; for (let k = mine - 1; k >= 0 && at < 0; k--) if (was[k].trim()) at = backlog.indexOf(was[k]);
      if (at < 0) stop(2, `${id}'s backlog line is struck on ${branch} and the tool cannot tell where it stood: put the line back, then park`);
      let to = at + 1; while (to < backlog.length && !backlog[to].trim()) to++; // past a heading's blank line, to the lines it holds
      if (backlogItem(backlog[at]) || backlogItem(backlog[to] || '')) backlog.splice(backlogItem(backlog[at]) ? at + 1 : to, 0, was[mine]); else backlog.splice(at + 1, 0, '', was[mine]);
      writeFileSync(join(root, 'project/backlog.md'), backlog.join('\n'));
    }
    const shippedLine = new RegExp(`^- ${id} — .+ — see decisions$`), traj = read('project/trajectory.md').split('\n');
    if (traj.some((l) => shippedLine.test(l))) writeFileSync(join(root, 'project/trajectory.md'), traj.filter((l) => !shippedLine.test(l)).join('\n'));
    keep();
    if (dirty().length) {
      const g = run(w.gate, [], { cwd: root, shell: true });
      must('stage the checkpoint', 'add', '-A');
      const c = git('commit', '-q', '-m', `${id}: parked — ${CAUSES[cause]}`, '-m', wrap(`Unfinished work, kept on ${branch}; nothing of ${id} has shipped.`), '-m', `Verify: tools/drive.mjs — the gate (${w.gate}) ${g.status ? `red, exit ${g.status}` : 'green'} on this checkpoint`);
      if (c.status) cannot('the checkpoint', `Git or one of its hooks refused the commit on ${branch} (${last(c.err || c.out)}), and no hook is bypassed`);
    }
    Object.assign(pk, { work: branch, checkpoint: rev('HEAD'), made: true }); // made here: no record can say it until a landing publishes it
  }
  save(w, s);
  // Stage two, on park/<id>, cut from the default branch as last fetched: one record-only commit.
  const W = pk.checkpoint || B, at = (r, f) => { const x = git('show', `${r}:${P(f)}`); return x.status ? '' : x.out; };
  const hasFile = !!(at(W, `items/${id}.md`) || at(B, `items/${id}.md`)), whereWork = pk.work ? `its work is on ${pk.work} at ${short(pk.checkpoint)}` : 'no work was begun';
  // the backlog: the item's line, and any line the item's new entries defer to
  const base = { backlog: at(B, 'backlog.md'), decisions: at(B, 'decisions.md'), wish: at(B, 'wish-list.md') }, work = { backlog: at(W, 'backlog.md'), decisions: at(W, 'decisions.md'), wish: at(W, 'wish-list.md') };
  const bl = base.backlog.split('\n'), k = bl.findIndex((l) => backlogItem(l)?.id === id), cur = k < 0 ? null : backlogItem(bl[k]);
  if (!cur) cannot('the notice', `${id} has no line in ${w.base}'s backlog`);
  const blocker = cause === 'question' ? (hasFile ? `the owner's answer to the question in its item file, parked ${today}` : question) : `${CAUSES[cause]}, parked ${today}`;
  // the line's last words are where the work is kept, the commit in full: what every clone reads, and the landing holds the notice to
  bl[k] = `- [!] ${id} — ${cur.title} — since ${cur.since}${cur.from ? ` — (from: ${cur.from})` : ''}${cur.plan ? ' — plan: owner' : ''} — blocked: ${cur.blocked ? `${cur.blocked}; ` : ''}${blocker}; ${keptLine(pk.work, pk.checkpoint)}`;
  const heads = new Set(decisionEntries(base.decisions).map((e) => e.head)), fresh = decisionEntries(work.decisions).filter((e) => e.id === id && !heads.has(e.head));
  const wl = work.backlog.split('\n');
  for (const target of new Set(fresh.flatMap((e) => (e.deferred && e.deferred !== 'none' ? e.deferred.split(/,\s*/) : [])))) {
    const from = wl.findIndex((l) => backlogItem(l)?.id === target);
    if (from < 0 || bl.some((l) => backlogItem(l)?.id === target)) continue;
    let home = ''; for (let j = from; j >= 0 && !home; j--) if (/^#{2,3} /.test(wl[j])) home = wl[j];
    let j = bl.indexOf(home); if (j < 0) j = bl.indexOf('## Next');
    if (j < 0) cannot('the notice', `${target}, which ${id}'s entry defers to, has no place in ${w.base}'s backlog`);
    let endAt = j + 1; while (endAt < bl.length && !/^#{1,3} /.test(bl[endAt])) endAt++;
    while (endAt > j + 1 && !bl[endAt - 1].trim()) endAt--;
    bl.splice(endAt, 0, ...(endAt === j + 1 ? [''] : []), wl[from]);
  }
  const files = { 'backlog.md': bl.join('\n') };
  if (fresh.length) { // newest first: an entry of the item goes above the first entry no newer than it
    const { preamble, blocks } = decisionBlocks(base.decisions), out = [preamble]; let n = 0; // each entry as it is written, its fences and comments whole
    const tidy = (b) => b.replace(/\s*$/, '\n\n');
    for (const b of blocks) { const date = b.match(new RegExp(`^## (${DATE}) — `))?.[1] || ''; while (n < fresh.length && fresh[n].date >= date) out.push(tidy(fresh[n++].span)); out.push(tidy(b)); }
    while (n < fresh.length) out.push(tidy(fresh[n++].span));
    files['decisions.md'] = out.join('').replace(/\s*$/, '\n');
  }
  const wishes = work.wish.split('\n').filter((l) => l.match(WISH_LINE)?.[3] === id && !base.wish.split('\n').includes(l));
  if (wishes.length) { const ws = base.wish.replace(/\s*$/, '').split('\n'); let j = ws.length; while (j > 0 && !/^- /.test(ws[j - 1]) && !/^## /.test(ws[j - 1])) j--; ws.splice(j, 0, ...(j && /^## /.test(ws[j - 1]) ? [''] : []), ...wishes); files['wish-list.md'] = ws.join('\n') + '\n'; }
  if (hasFile) { // the item's file as the work left it, its Now the owner's question, and a dated Note
    let text = (at(W, `items/${id}.md`) || at(B, `items/${id}.md`)).replace(/\s*$/, '\n');
    const now = `## Now\n\nUpdated: ${today}\n\n${wrap('Next step: None until the owner answers.')}\n\n${wrap(`Open question: Owner: ${question}`)}\n\n`;
    if (/^## Now$/m.test(text)) text = text.replace(/^## Now$[\s\S]*?(?=^## |$(?![\s\S]))/m, now); else if (/^## Context and sources$/m.test(text)) text = text.replace(/^## Context and sources$/m, `${now}## Context and sources`); else text += `\n${now}`;
    const note = wrap(`- ${today} — Parked by a drive: ${CAUSES[cause]}; ${whereWork}, and nothing of it has shipped.${opt.note ? ` ${opt.note}` : ''}`, '  ');
    text = /^## Notes$/m.test(text) ? text.replace(/\s*$/, `\n${note}\n`) : `${text.replace(/\s*$/, '\n')}\n## Notes\n\n${note}\n`;
    files[`items/${id}.md`] = text.replace(/\n{3,}/g, '\n\n');
  }
  // Over no ignored file: one the item stopped tracking and the owner kept as local data is never rewritten by the switch.
  // And no upstream for the branch: Git would write it into .git/config, which a client's sandbox may refuse.
  const co = git('checkout', '-q', '--no-overwrite-ignore', '--no-track', '-b', notice, w.baseRef);
  if (co.status) cannot('the notice', `this checkout could not cut ${notice} from ${w.base} (${first(co.err)})`);
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(root, 'project', f)), { recursive: true }); writeFileSync(join(root, 'project', f), text); }
  must('stage the notice', 'add', '--', ...Object.keys(files).map((f) => join(root, 'project', f)));
  const c = git('commit', '-q', '-m', `${id}: parked — ${CAUSES[cause]}`, '-m', wrap(`${id} waits for the owner: ${question} Of the item, ${whereWork}; nothing of it has shipped.`), '-m', 'Verify: none of its own — a record-only notice by tools/drive.mjs; the landing\'s checks run on its tree');
  if (c.status) {
    // Nothing a hook left is thrown away. Where the tree holds exactly what this call wrote and no more, that is taken
    // back, file by file, and the checkout returns to where the park began, so no half-made notice is left; where a hook
    // changed or staged anything else, everything stays as it is, on the notice's branch, for a hand to settle.
    const why = last(c.err || c.out), wrote = new Set(Object.keys(files).map(P));
    const changed = git('status', '--porcelain', '-z', '--untracked-files=all').out.split('\0').filter(Boolean).map((l) => l.slice(3));
    let back = changed.every((p) => wrote.has(p)) && git('diff', '--quiet').status === 0 && Object.entries(files).every(([f, text]) => read(`project/${f}`) === text); // nothing else changed, staged or not
    if (back) {
      for (const f of Object.keys(files)) {
        if (git('cat-file', '-e', `${B}:${P(f)}`).status === 0) git('checkout', '-q', B, '--', join(root, 'project', f));
        else { git('rm', '-q', '--cached', '--', join(root, 'project', f)); rmSync(join(root, 'project', f), { force: true }); }
      }
      back = !dirty().length && git('checkout', '-q', '--no-overwrite-ignore', branch).status === 0 && git('update-ref', '-d', `refs/heads/${notice}`, B).status === 0;
    }
    cannot('the notice', `Git or one of its hooks refused the notice's commit on ${notice} (${why}), and no hook is bypassed${back ? '' : `; what the hook left is on ${notice}, where the checkout stays`}`);
  }
  // Which notice is this park's: a branch of that name found later is held to it. And a park that failed once and is
  // built now, the same command made once more as the verb has it at exit 5, is no longer one that cannot be had.
  // And an earlier park's unasked question gives way to this notice's only now that it is built: the same command made again still reads it.
  pk.built = rev('HEAD'); delete pk.unasked; delete it.failed; save(w, s);
  say(`${id} is parked${pk.work ? `, its work kept on ${pk.work} at ${short(pk.checkpoint)}` : ''}, and its notice is built on ${notice}: ${nextStep}`);
  return 0;
}

// ---- digest: from Git and the record since the run began
function digest() {
  const w = where(), s = load(w);
  if (!s?.began) stop(2, 'no run is begun here: there is nothing to digest');
  const tip = rev(w.baseRef), at = (r, f) => { const x = git('show', `${r}:${w.prefix}project/${f}`); return x.status ? '' : x.out; };
  const shippedAt = (r) => new Map(active(at(r, 'trajectory.md')).split('\n').map((l) => l.match(new RegExp(`^- (${ID}) — (.+ \\(${DATE}\\)) — see decisions$`))).filter(Boolean).map((m) => [m[1], m[2]]));
  const had = shippedAt(s.start), shipped = [...shippedAt(tip)].filter(([id]) => !had.has(id));
  // every entry, live or archived, at each commit: an assumption an archive step moved in the run is still counted
  const entriesAt = (r) => lines(git('ls-tree', '--name-only', r, `${w.prefix}project/`).out).map((f) => f.slice(`${w.prefix}project/`.length)).filter((f) => /^decisions(?:-[^/]*)?\.md$/.test(f)).flatMap((f) => decisionEntries(at(r, f)));
  const entries = entriesAt(tip), old = new Set(entriesAt(s.start).map((e) => e.head));
  const assumed = entries.filter((e) => !old.has(e.head)).flatMap((e) => e.assumptions), reviewed = new Set(entries.flatMap((e) => e.reviewed)), unreviewed = entries.flatMap((e) => e.assumptions).filter((a) => !reviewed.has(a.id));
  const waiting = active(at(tip, 'backlog.md')).split('\n').map(backlogItem).filter((i) => i?.mark === '!').map((i) => {
    const now = sections(at(tip, `items/${i.id}.md`)).get('Now') || '', q = now.replace(/\s*\n\s*/g, ' ').match(/Owner: (.+)$/)?.[1].trim();
    const pk = s.parked[i.id];
    return `- ${i.id} — ${q || i.blocked || i.title}${pk?.notice?.landed ? ` — parked by ${s.order.includes(i.id) ? 'this run' : 'an earlier run'}${pk.work ? `, its work on ${pk.work} at ${short(pk.checkpoint)}` : ''}` : ''}`;
  });
  const loose = s.order.filter((id) => !shippedAt(tip).has(id) && !s.parked[id]?.notice?.landed && (s.current === id || s.items[id]?.state !== 'parked')).map((id) => `- ${id} — ${s.items[id]?.failed ? `could not be parked (${s.items[id].failed})` : `in hand, neither landed nor parked${s.parked[id]?.work ? `, its work on ${s.parked[id].work}` : ''}`}; nothing of it is claimed shipped`);
  // A question a park kept that has not reached the owner: one a void park left, or a standing park's whose own notice
  // no hand has landed, refused, gone or still on its branch, read from the default branch's history as `next` reads
  // it, so a line another park's notice marked hides nothing. The digest is where he reads it, if no later call lands
  // it or asks it again; an item that has left the backlog, shipped or let go, asks nothing more.
  const { parkedOn } = history(w), open = new Set(active(at(tip, 'backlog.md')).split('\n').map((l) => backlogItem(l)?.id).filter(Boolean));
  const unasked = Object.entries(s.parked).map(([id, pk]) => [id, pk.cause ? (pk.notice?.landed || parkedOn(id, pk) ? '' : pk.question) : pk.unasked || '']).filter(([id, q]) => q && open.has(id)).map(([id, q]) => `- ${id} — "${q}"`);
  const list = (title, rows) => [`${title} (${rows.length}):`, ...(rows.length ? rows : ['- none'])];
  const text = [`drive: digest of the run begun ${s.began} at ${w.base} ${short(s.start)}, read at ${short(tip)}`,
    ...list('Shipped', shipped.map(([id, outcome]) => `- ${id} — ${outcome}`)),
    ...list(`Assumed in this run, for the owner's review; ${unreviewed.length} in all not yet reviewed`, assumed.map((a) => `- ${a.id} — ${a.choice} — undo: ${a.undo}`)),
    ...list('Waiting on the owner', waiting),
    ...(loose.length ? list('Not finished', loose) : []),
    ...(unasked.length ? list('Parked with a question that has not reached the owner', unasked) : []),
    `Ended: ${s.why || 'the session ended the run; no stop of the tool\'s is recorded'}`,
    `Usage: ${s.usage === 'read' ? 'read by the session and passed to the tool' : 'not read, so no pause could apply'}`].join('\n');
  s.digested = true; save(w, s);
  try { writeFileSync(join(dirname(w.file), 'digest.md'), text + '\n'); } catch { /* the print below is the digest */ }
  console.log(text);
  return 0;
}

try {
  const [command, id] = words;
  process.exitCode = command === 'start' && words.length === 1 ? start() : command === 'next' && words.length === 1 ? next() : command === 'tried' && words.length === 2 ? tried(id)
    : command === 'park' && words.length === 2 ? park(id) : command === 'digest' && words.length === 1 ? digest() : stop(2, USAGE);
} catch (e) {
  if (!(e instanceof Stop)) throw e;
  console.error(e.message === USAGE ? USAGE : `drive: ${e.message}`);
  process.exitCode = e.code;
}
