#!/usr/bin/env node
// pm-skills 5 landing tool (specification 3.30, AUTO-LAND). Zero dependencies.
//   node tools/land.mjs [--root <dir>] check <ID> --staged [--fresh]   (the close's run of the gate, recorded)
//   node tools/land.mjs [--root <dir>] check <ID> [--fresh]
//   node tools/land.mjs [--root <dir>] land <ID> [--wait <seconds>] [--by claude|codex]
//   node tools/land.mjs [--root <dir>] setup [--apply] [--protect]
//   node tools/land.mjs [--root <dir>] check <ID> --notice, then land <ID> --notice   (a drive's notice, 3.31)
// A session runs the gate for its close with check --staged, and lands the closed item with check, then land. Done is land's last line: origin's default branch holds the work,
// the local default branch is updated and the work branch is gone. The route follows what the profile and the repository
// answer, never a choice at the call (the table is in 3.30).
// check needs no network and writes to no remote: a clean tree, no path of it marked for Git not to look at, whose close
// commit is titled `ID: summary`, moved onto a
// work branch, land/<id>, where it was made on the default branch itself; origin's default branch, its name and its tip
// read again where this shell reaches origin and as last known where it does not, merged in where it is not in the branch; no stale
// Session-end line; no credential shape on a line added by any commit the landing would publish; then the profile's gate,
// the checker and the commit check on the landing commit as it will be built, with HEAD and the tree unchanged after
// them. It writes a pass in Git's common directory naming item, close commit, head, tree, base, method and gate: the
// session's own word, as `Verify:` is. It is the only step that runs a command of the project's own, so it stays inside a client's
// sandbox, unless the profile's Sandbox line says the gate runs outside it (one that drives Chromium cannot run inside on macOS).
// The gate runs once a round (ONE-GATE): check --staged, the close's run, records a green run of the gate on the index's
// tree in Git's common directory, keyed by that tree, origin's default branch as last known and the gate command; check
// finds a run on record for the tree, base and command it is to land, the close's or an earlier check's, and does not
// run the gate again, records its own green run otherwise, and says in its last lines and in the landing commit's own
// `Verify:` line which run stands. A run that is red or cut short records nothing and takes the record with it, --fresh
// runs the gate whatever is recorded, and land takes a pass only while the run it stood on is still on record, read
// before its waits and again directly before each arming, outright merge or push to the default branch (LAND-REREAD).
// land reads origin and refuses unless the pass names the head and tree it finds and the base origin has now; a moved
// base sends the session back to check, so no check is carried from one tree to another. Then:
//   * the Push line owner-operated, or a Network line that does not reach origin: nothing is written, the owner lands;
//   * `- Landing: owner-operated` in the profile: the branch is pushed, its pull request opened where origin is GitHub,
//     and the owner lands;
//   * an origin that is not GitHub: the landing commit is built on the checked base and pushed, a fast-forward;
//     a name reached by SSH is first resolved by the SSH client Git would run, asked as Git would reach it, with the
//     URL's user and port, so an alias of GitHub is GitHub;
//   * what a landing waits for is declared, never inferred: by GitHub's own required checks where it holds them, and
//     by the profile's `- Landing checks:` line, `none` or the checks' names in backticks. Where the tool would hold
//     the conditions and the profile has no such line, nothing is pushed and the owner writes it; names on an origin
//     that is not GitHub, where no check can be read, are the owner's too;
//   * GitHub, on every route: the head's checks first. Each name the profile declares must have reported there and
//     passed, read by its name as GitHub reads a required check; whatever else has reported holds the landing while it
//     runs and refuses it unless it ended success, neutral or skipped; what is not declared and has not reported is
//     not waited for;
//   * GitHub with strict required checks on the default branch, a branch up to date before it merges: the merge is armed
//     on the checked head and GitHub merges; required checks the tool cannot read as strict are the owner's. An arming
//     is withdrawn by a later call at each read of a check still running on that head, and by any end of that call
//     that does not arm the merge again, a pending one among them;
//   * GitHub without required checks, a plan that holds no branch rules among them (its refusal of that one read, which
//     names the plan, is read as no rules): the tool holds the same conditions and pushes the commit it built, so neither head
//     nor base can move under the checks; before its push it asks what GitHub's merge would, the pull request still
//     open and the branch on origin still the checked head. A squash built here closes the pull request, once its
//     branch is gone at the head that landed, with a comment naming the commit; a merge commit is marked merged by GitHub.
// The method is a squash unless a `- Merge commit:` line of the rules file matches the item (ledger.mjs).
// The floor: a change to the contract, profile, rules file or brief, the installed tools or verbs, harness settings or
// hooks, CI workflows, a new dependency, or another ecosystem's manifest or lock is pushed, checked and left as an open
// pull request for the owner; a credential shape on an added line stops before anything is written to a remote.
// Where the Harness line names both harnesses, land starts the model that did not do the work, read-only, and needs its
// approval: the client's own model, or the one a `- Second model:` line of the rules file names for that client, Codex's
// at the effort the line names where it names one. Its brief
// names the round, asks for every finding in the one answer, and says what blocks a landing: only what in ordinary use
// could lose work, publish a secret, claim "shipped" falsely or cross the floor, or what a rule the project's record has
// adopted, and that applies to the change, says in so many words blocks; anything else is a named limit, which
// holds nothing, and a report is printed whatever its verdict, for the session to record them. No round is reserved
// for a head whose CI has already failed on GitHub. Only the
// answer's last two lines are read, the verdict and the floor, and a verdict on the record for a head stands: a revise
// is said again, never asked about again, and the record is read again before a verdict is acted on and once more
// before the merge is armed or the commit pushed. The rounds are kept on origin, under
// refs/pm-skills/land/<ID>, as a chain of commits with one JSON line each, so a fresh clone cannot begin the count again:
// the first names the item, its close commit and who did the work; a round is reserved by a pushed commit before the
// reviewer starts and its verdict is a second, appended until origin has it; a client that cannot be started, or fails
// before any verdict, gives the round back, and every other round but a plain approval is spent. Seven such rounds end
// the landing for the owner, said by the call that reads the seventh. The reports stay in Git's common directory. The ref is deleted on landing. The reviewer
// runs as a process of its own, so a call cut short by a client's time limit loses nothing: land waits --wait seconds in
// all, 100 unless told, for the reviewer, CI and GitHub's merge, then says the landing is pending, and the next call
// reads on from where that one stopped.
// What this is not: a security boundary. The statuses it posts are this session's own declaration, as `Verify:` is; the
// firm guards are GitHub's required checks, where the plan allows them, and the checks this tool runs itself.
// setup prints what it would change on GitHub so that GitHub holds the conditions, and changes it only with --apply;
// it protects the default branch only with --protect as well, and only from the profile's own Landing checks line.
// Where the profile has no such line it prints one as what passed on the default branch suggests it. That line is the
// owner's to write: the tool never writes the profile.
// It never forces a push: the one lease it takes guards the deletion of the work branch at the head that landed.
// A notice (3.31) is a record-only commit on a branch park/<id>: one built by tools/drive.mjs parks an item for the
// owner, its line marked `[!]`, and one the session writes carries his answer back. With --notice, check and land hold it to the item's own
// record (its backlog line, its file, its decision entries, its wish lines, a backlog line those entries defer to) and
// land it by a squash under a record of its own, refs/pm-skills/notice/<ID>, with its own pass, a narrower brief, which
// asks only what the owner or a session would act on, and its own rounds, each notice's counted from its own event, so
// the item's landing record and its count are never touched. Before a parking notice's branch is pushed, land withdraws
// any merge armed on a pull request of the item's work branch, reads every commit that branch's push would publish for
// the shape of a credential, and pushes exactly the checkpoint the drive recorded, never forced, reading it back. The
// record stays on origin after the notice lands, so any later session can tell a retry from a second park, and an
// answer needs only a parking notice landed there; a line `Further checks: <n>` in the message of the answer as it
// landed, whatever an earlier draft of it said, grants the item's own landing that many rounds past its seven. It goes
// with the item's landing. What this tool saw is written into the drive's state here: a tree the gate passed on, where
// a run is in progress; and, whether or not one is, a notice landed with the item's work on origin. A notice that
// parks is landed only where that state still holds the park: with none, the tool cannot tell which commit is the
// unfinished work. Where that work is kept rides the item's own line, in the tree, so every clone reads it from the
// default branch whoever merged the notice and whatever the merge's message says: a notice that parks ends the line's
// blocker with the branch and the commit the drive kept, in full, and an answer leaves those words as they are or
// drops them, never changing them. check and land hold a notice to that, and so does the cleanup of a notice another
// hand merged, before any landing of it is recorded. A notice is known on the default branch by its own identity,
// which every attempt at landing it writes to the record first: the head it is landed from, and the change it makes,
// as Git's stable patch id. A commit there is that notice's landing where the tool's own line in it names that head,
// where it is the first to hold that head, or where it is the first of that change; nothing is read from the marks
// of the item's line or from a commit's title, which a hand's commit can make say anything. So a notice the record
// holds begun, no landing of it recorded, that the default branch already holds is settled before another is begun,
// each with an event of its own and no landing or grant written over another's; and a commit of some other change,
// which the owner types himself, is no notice's landing: a `Further checks` line in it grants nothing.
// Exit 0 passed or landed; 2 refused, in one sentence; 3 pending, call again; 4 the owner's; 5 a failure, nothing weaker tried.
import { spawn, spawnSync } from 'node:child_process';
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backlogItem, decisionBlocks, decisionEntries, field, fieldLines, ID, keptAt, keptLine, LANDING_STATUSES, landingChecks, landingRoute, mergeCommitFor, networkChoice, pushRoute, secondModels, sessionEnd, WISH_LINE } from './ledger.mjs';

const USAGE = 'usage: node tools/land.mjs [--root <dir>] check <ID> --staged [--fresh] | check <ID> [--notice] [--fresh] | land <ID> [--notice] [--wait <seconds>] [--by claude|codex] | setup [--apply] [--protect]';
const SEVEN = 7, [STATUS_CHECKED, STATUS_LANDING] = LANDING_STATUSES;
const LIMITS = 'a limit that report names holds nothing and asks for no code: write each into the record as a line, once this has landed';
const CHECKS_LINE = 'the profile\'s Landing checks line must read "- Landing checks: none", or name each check in backticks, "- Landing checks: `<name>`, `<name>`", once';
const POLL_MS = Number(process.env.PM_LAND_POLL_MS) || 15000, REVIEW_MS = (Number(process.env.PM_LAND_REVIEW_SECONDS) || 2700) * 1000;
let ending = null; // what a call that stops must still do before it says why: land sets it while a merge may be armed
class Stop extends Error { constructor(code, message) { super(message); this.code = code; } }
const stop = (code, message) => { throw new Stop(code, message); };
const say = (m) => console.log(`land: ${m}`);
const short = (h) => String(h).slice(0, 7);
const lines = (s) => String(s || '').split('\n').map((l) => l.trim()).filter(Boolean);
const first = (s) => lines(s)[0] || 'no message', last = (s) => lines(s).pop() || 'no output';
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// ---- arguments
const opt = {}, words = [];
{
  const VALUE = new Set(['root', 'wait', 'by']), FLAG = new Set(['apply', 'protect', 'notice', 'fresh', 'staged']), argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], k = a.slice(2);
    if (!a.startsWith('--')) words.push(a);
    else if (FLAG.has(k)) opt[k] = true;
    else if (VALUE.has(k) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) opt[k] = argv[++i];
    else { console.error(USAGE); process.exit(2); }
  }
}
const root = resolve(opt.root || join(dirname(fileURLToPath(import.meta.url)), '..')); // the installation this file is in
// Git's routing variables never reach a child: a hook's GIT_DIR would point every call at another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_(?:DIR|WORK_TREE|INDEX_FILE|OBJECT_DIRECTORY|COMMON_DIR|PREFIX|NAMESPACE)$/.test(k)));
let top = root;
const run = (cmd, args, o = {}) => {
  const r = spawnSync(cmd, args, { cwd: o.cwd || top, encoding: 'utf8', input: o.input, env: { ...env, ...(o.env || {}) }, maxBuffer: 256 << 20, timeout: o.timeout, shell: o.shell || false });
  return { status: r.error ? 127 : r.status ?? 1, out: r.stdout || '', err: r.stderr || '', missing: r.error?.code === 'ENOENT', timedOut: r.error?.code === 'ETIMEDOUT' };
};
const git = (...a) => run('git', a);
const must = (what, ...a) => { const r = git(...a); if (r.status) stop(5, `Git could not ${what}: ${first(r.err)}`); return r.out.replace(/\n+$/, ''); };
const read = (rel) => { try { return readFileSync(join(root, rel), 'utf8'); } catch { return ''; } };
const gateOf = (profile) => field(profile, 'Gate').match(/`([^`]+)`/)?.[1] || '';
const NO_GATE = 'the profile\'s Gate line names no command in backticks, so nothing can be checked';

// ---- the gate's recorded run (3.30): one green run a key, the key the installation's place in the repository, the
// tree, the base and the gate command. A file a key in Git's common directory, which linked worktrees share, written by
// rename and only for a green run; a file that does not parse, or whose fields are not its key's, is no record.
function gateRecord(shared, prefix, T, B, gate) {
  const file = join(shared, 'pm-skills', 'gate', `${createHash('sha256').update(JSON.stringify([prefix, T, B, gate])).digest('hex').slice(0, 32)}.json`);
  return {
    read: () => { try { const r = JSON.parse(readFileSync(file, 'utf8')); return r && r.v === 1 && r.tree === T && r.base === B && r.gate === gate && (r.by === 'staged' || r.by === 'check') && new RegExp(`^${ID}$`).test(r.id) && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(r.at) && (r.secs === undefined || (Number.isInteger(r.secs) && r.secs >= 0)) ? r : null; } catch { return null; } },
    write: (by, id, secs) => { const r = { v: 1, tree: T, base: B, gate, by, id, at: new Date().toISOString(), ...(Number.isInteger(secs) && secs >= 0 ? { secs } : {}) }, tmp = `${file}.${process.pid}.tmp`; mkdirSync(dirname(file), { recursive: true }); writeFileSync(tmp, JSON.stringify(r) + '\n'); renameSync(tmp, file); return r; },
    // No record there is the removal done. Any other refusal stops the call: a record that outlived its removal would stand in for the run that was to replace it.
    drop: () => { try { unlinkSync(file); } catch (e) { if (e.code !== 'ENOENT') stop(5, `the gate's recorded run could not be removed (${file}: ${e.code}), so it would outlive the run that was to replace it: make ${dirname(file)} writable, then call again`); } },
  };
}
const whose = (r) => (r.by === 'staged' ? `the close's recorded run (\`node tools/land.mjs check ${r.id} --staged\`, ${r.at})` : `the landing's own check of ${r.id} (${r.at})`);

// ---- the remote: host and owner/name of a URL as Git resolves it; a local path has no host. `site` is whose
// repository it is: GitHub under any of its own host names, its other SSH host among them, is one site. A name reached
// by SSH may be an alias of the user's own ssh configuration, so the client Git would run is asked which host the name
// reaches (-G reads its configuration and connects to nothing), and asked as Git would reach it, with the URL's user and
// port, since a configuration may name the host for one user alone; `unsure` where it will not say. A host is read as
// Git reads it: `git+ssh` and `ssh+git` are ssh, a scheme is one only before `://`, a dot that ends a name is no part
// of it, and one letter before a colon is a drive on Windows alone. A URL with no host here is a path, which `place`
// reads, or of a kind the tool does not read: a helper Git would run, a scheme or a form of host not listed here.
const GITHUB = new Set(['github.com', 'ssh.github.com', 'www.github.com']), NOWHERE = { host: '', reaches: '', site: '', slug: '' }, reached = new Map();
const DRIVES = process.platform === 'win32';
function sshHost(name, user, port) {
  const key = `${user}@${name}:${port}`, plain = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
  if (!reached.has(key)) {
    const client = process.env.GIT_SSH_COMMAND || git('config', 'core.sshCommand').out.trim() || (process.env.GIT_SSH ? '"$GIT_SSH"' : 'ssh');
    const r = plain.test(name) && (!user || plain.test(user)) ? run(`${client} -G ${port ? '-p "$PM_LAND_SSH_PORT" ' : ''}"$PM_LAND_SSH_DEST"`, [], { shell: true, timeout: 10000, env: { PM_LAND_SSH_DEST: `${user ? `${user}@` : ''}${name}`, PM_LAND_SSH_PORT: port } }) : { status: 1, out: '' };
    reached.set(key, r.status ? '' : (r.out.match(/^hostname[ \t]+(\S+)/mi)?.[1] || '').toLowerCase().replace(/\.+$/, ''));
  }
  return reached.get(key);
}
function remote(url) {
  if (/^file:/i.test(url) || /^[A-Za-z0-9+.-]+::/.test(url)) return NOWHERE; // `place` reads the one; the other is a helper Git would run
  const full = url.match(/^(?:https?|ssh|git|git\+ssh|ssh\+git):\/\/(?:([^@/]+)@)?([^/:]+)(?::(\d+))?\/(.+?)(?:\.git)?\/?$/i), scp = full ? null : url.match(/^(?:([^@/\s]+)@)?([A-Za-z0-9.-]+):(?!\/\/)(.+?)(?:\.git)?\/?$/);
  const [user = '', name = '', port = '', path = ''] = full ? full.slice(1) : scp ? [scp[1], scp[2], '', scp[3]] : [];
  if (!name || (DRIVES && /^[A-Za-z]$/.test(name))) return NOWHERE;
  const web = url.match(/^(https?|git):\/\//i)?.[1].toLowerCase() || '', host = name.toLowerCase().replace(/\.+$/, ''), real = web ? host : sshHost(name, user, port);
  return { host, reaches: real || host, site: GITHUB.has(real) ? 'github.com' : real || host, slug: path, unsure: !real };
}
const onGitHub = (site) => site === 'github.com' || (!!process.env.GH_HOST && site === process.env.GH_HOST.toLowerCase());
const seg = (name) => name.split('/').map(encodeURIComponent).join('/'); // a branch's name in an address's path
// Every gh call is bound to origin's own host: an inherited GH_HOST would otherwise send an unqualified call elsewhere.
let slug = '', ghHost = '';
const gh = (args, o = {}) => run('gh', args, { ...o, env: { ...(o.env || {}), ...(ghHost ? { GH_HOST: ghHost } : {}) } });
// GitHub's refusal of what the repository's plan does not hold, said by name: a private repository on a plan without
// branch rules answers a read of them so. It is the one failure a caller may ask to read as "none here" (`none`, which
// returns null); a 403 in any other words, a token that may not read them, say, stops as every failure does.
const NOT_ON_PLAN = /^gh: Upgrade to GitHub [A-Za-z]+ or make this repository public to enable this feature\. \(HTTP 403\)$/;
function api(what, path, { method, fields, quiet, none } = {}) { // one GitHub call through gh; any failure stops, and nothing weaker is tried
  const r = gh(['api', ...(method ? ['-X', method] : []), path, ...Object.entries(fields || {}).flatMap(([k, v]) => [typeof v === 'string' ? '-f' : '-F', `${k}=${typeof v === 'string' ? v : JSON.stringify(v)}`])]);
  if (r.missing) stop(5, 'origin is on GitHub and gh is not installed: nothing weaker is tried');
  if (r.status) { if (none && NOT_ON_PLAN.test(first(r.err || r.out))) return null; if (quiet) return { failed: first(r.err || r.out) }; stop(5, `GitHub would not ${what}: ${first(r.err || r.out)}; nothing weaker is tried`); }
  try { return r.out.trim() ? JSON.parse(r.out) : {}; } catch { return stop(5, `GitHub's answer when asked to ${what} is not JSON; nothing weaker is tried`); }
}
// A list GitHub answers in pages is read to its end: a failing check on a later page is still a failing check.
function all(what, path, key, none) { // null, with `none`, where the plan holds no such list
  const rows = [];
  for (let page = 1; page <= 30; page++) {
    const r = api(what, `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`, { none });
    if (r === null) return null;
    const got = key ? r[key] : r;
    if (Array.isArray(got)) rows.push(...got);
    if (!Array.isArray(got) || got.length < 100) return rows;
  }
  return stop(5, `GitHub's answer when asked to ${what} runs past 3000 entries; nothing weaker is tried`);
}
const status = (sha, context, state, description) => api(`post the ${context} status`, `repos/${slug}/statuses/${sha}`, { method: 'POST', fields: { state, context, description: description.slice(0, 140) } });

// A repository on this machine, named by a path or a file: URL: the directory that holds its branches, which a linked
// worktree shares with its main one, with links resolved and in the letter case the disk holds, so that two spellings
// of one repository are one; the path as written where Git finds none there. '' for any other URL. What is a path is
// Git's own rule: no colon, or a slash before the first; and a file: URL names a path whatever host it is given, but
// only with its two slashes: with one, Git reads a host of that name, and the tool reads nothing. A path that begins
// `~` is one from a home directory, as Git opens it: the user's own, from HOME, for `~` and `~/`; another user's the
// tool does not look up, and does not read.
function place(url) {
  const file = url.match(/^file:\/\/[^/]*(\/.*)$/i), colon = url.indexOf(':'), slash = url.indexOf('/');
  let path = file ? file[1] : colon < 0 || (slash >= 0 && slash < colon) || (DRIVES && /^[A-Za-z]:[\\/]/.test(url)) ? url : '';
  if (!path) return '';
  if (file) { try { path = decodeURIComponent(path); } catch { /* as written */ } }
  else if (path[0] === '~') { if (!process.env.HOME || !/^~(?:\/|$)/.test(path)) return ''; path = process.env.HOME + path.slice(1); }
  const abs = resolve(top, path).replace(/\/+$/, '');
  for (const suffix of ['/.git', '', '.git/.git', '.git']) { // the order Git tries them in
    if (!existsSync(abs + suffix)) continue;
    const r = git('rev-parse', '--resolve-git-dir', abs + suffix);
    if (r.status) continue;
    const shared = git('--git-dir', r.out.trim(), 'rev-parse', '--path-format=absolute', '--git-common-dir'), dir = shared.status ? r.out.trim() : shared.out.trim();
    try { return realpathSync.native(dir); } catch { return dir; }
  }
  return abs;
}

// ---- origin as Git resolves it: one repository, read from and written to, and never upstream's; setup asks this too
function originOf(writes) {
  const urls = lines(git('remote', 'get-url', '--push', '--all', 'origin').out);
  if (urls.length !== 1) stop(2, urls.length ? 'origin has more than one push URL: the tool lands on one repository' : 'this checkout has no origin to land on');
  // Two URLs may name one repository, and each question is answered on its safe side. Is this upstream's? Yes wherever
  // it could be: the same host and the same name, whatever the letter case, the port, a slash or `~/` before the name,
  // a doubled slash or an escaped character in it; and for a repository on this machine, the same directory, however it
  // is written. Are origin's two URLs one repository? Only where that is certain: the same URL; on github.com, whose
  // names are one in any letter case on any of its hosts and ports, the same name; on this machine, the same directory.
  // On any other host two spellings are taken for two repositories, whatever a port, a scheme or a suffix would make of
  // them there, and the owner gives origin one URL.
  const o = remote(urls[0]), here = o.host ? '' : place(urls[0]), fetched = lines(git('remote', 'get-url', '--all', 'origin').out), theirs = [...lines(git('remote', 'get-url', '--all', 'upstream').out), ...lines(git('remote', 'get-url', '--push', '--all', 'upstream').out)];
  const bare = (slug) => { let s = slug; try { s = decodeURIComponent(s); } catch { /* as written */ } return s.toLowerCase().replace(/\/+/g, '/').replace(/^\/|\/$/g, '').replace(/^~\//, '').replace(/\.git$/, ''); };
  const named = (u) => { const r = remote(u); return o.host ? r.site === o.site && bare(r.slug) === bare(o.slug) : !r.host && !!here && place(u) === here; };
  // A step that writes to a remote needs every name settled: an alias left unread could be GitHub, or upstream, under
  // another name, and so could a URL of a kind the tool does not read at all.
  const dark = writes && [urls[0], ...fetched, ...theirs].map(remote).find((r) => r.unsure);
  if (dark) stop(5, `the SSH client would not say which host ${dark.host} names, so the tool cannot tell whose repository that is: nothing weaker is tried, and an https URL, or OpenSSH as Git's SSH client, settles it`);
  if (writes && [urls[0], ...fetched, ...theirs].some((u) => !remote(u).host && !place(u))) stop(5, 'a URL of origin or of upstream is of a kind the tool does not read, so it cannot tell whose repository that is: nothing weaker is tried, and an https or ssh URL, or a path, settles it');
  if (!fetched.every((u) => u === urls[0] || (o.host ? o.site === 'github.com' && named(u) : named(u)))) stop(2, 'origin fetches from one repository and pushes to another, so a landing checked against the one would be pushed to the other: give origin one URL');
  if (theirs.some((u) => u === urls[0] || named(u))) stop(2, 'origin\'s push URL is upstream\'s, where the tool never writes');
  return o;
}

// ---- the floor (3.30): by path, both ends of a rename, and by content, credential shapes on added lines
const FLOOR_INSTALL = [[/^(?:AGENTS|CLAUDE)\.md$/, 'the contract'], [/^project\/(?:profile|rules|brief)\.md$/, 'the profile, rules file or brief'], [/^(?:tools|verbs)\//, 'the installed tools or verbs'], [/^harness\//, 'harness settings']];
const FLOOR_REPO = [[/(?:^|\/)\.claude\/settings[^/]*\.json$|(?:^|\/)\.codex\/|(?:^|\/)\.githooks\//, 'harness settings or hooks'], [/^\.github\/workflows\//, 'a CI workflow'],
  [/(?:^|\/)(?:requirements[^/]*\.txt|pyproject\.toml|Pipfile(?:\.lock)?|poetry\.lock|uv\.lock|Cargo\.(?:toml|lock)|go\.(?:mod|sum)|Gemfile(?:\.lock)?|composer\.(?:json|lock)|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|Package\.(?:swift|resolved)|Podfile(?:\.lock)?|build\.gradle(?:\.kts)?|pom\.xml|packages\.lock\.json|[^/]+\.csproj)$/, 'another ecosystem\'s manifest or lock']];
const SECRET_SHAPES = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bAKIA[0-9A-Z]{16}\b/, /\bgh[pousr]_[A-Za-z0-9]{36,}\b/, /\bgithub_pat_[A-Za-z0-9_]{22,}\b/, /\bsk-ant-[A-Za-z0-9_-]{20,}/, /\bsk-[A-Za-z0-9]{32,}\b/, /\bxox[baprs]-[A-Za-z0-9-]{10,}/, /\bAIza[0-9A-Za-z_-]{35}\b/];
function floor(B, H, prefix) {
  const names = must('list the changed paths', 'diff', '--name-status', '-M', '-z', B, H).split('\0').filter((x) => x !== ''), found = new Map();
  const note = (path, why) => { if (!found.has(path)) found.set(path, why); };
  const json = (rev, path) => { const r = git('show', `${rev}:${path}`); if (r.status) return {}; try { return JSON.parse(r.out); } catch { return null; } };
  for (let i = 0; i < names.length; i++) {
    const kind = names[i], paths = /^[RC]/.test(kind) ? [names[++i], names[++i]] : [names[++i]];
    for (const path of paths) {
      const inside = path.startsWith(prefix) ? path.slice(prefix.length) : null;
      for (const [re, why] of FLOOR_INSTALL) if (inside !== null && re.test(inside)) note(path, why);
      for (const [re, why] of FLOOR_REPO) if (re.test(path)) note(path, why);
      if (/(?:^|\/)package\.json$/.test(path)) {
        const a = json(B, path), b = json(H, path), KEYS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];
        if (!a || !b) note(path, 'a dependency manifest that cannot be read'); else if (KEYS.some((k) => Object.keys(b[k] || {}).some((n) => !Object.hasOwn(a[k] || {}, n)))) note(path, 'a new dependency');
      }
      if (/(?:^|\/)(?:package-lock|npm-shrinkwrap)\.json$/.test(path)) {
        const a = json(B, path), b = json(H, path), pkgs = (x) => new Set([...Object.keys(x.packages || {}).map((k) => k.replace(/^.*node_modules\//, '')), ...Object.keys(x.dependencies || {})]);
        if (!a || !b) note(path, 'a dependency lock that cannot be read'); else { const had = pkgs(a); if ([...pkgs(b)].some((n) => n && !had.has(n))) note(path, 'a new package in the lock'); }
      }
    }
  }
  // Every commit a push would publish is read, not the net change alone: a credential added and then removed is still
  // published. A merge's combined diff counts the lines neither parent held. Every file is read as text, since a
  // `-diff` attribute would otherwise show a text file as "Binary files differ", with no line to read.
  let secret = '', at = '', hunk = false, cc = false;
  for (const l of must('read the added lines', 'log', '--no-color', '--no-ext-diff', '--no-textconv', '--text', '-p', '-U0', '--cc', '--format=commit %H', `${B}..${H}`).split('\n')) {
    if (l.startsWith('commit ')) at = l.slice(7);
    else if (l.startsWith('diff --')) { cc = !l.startsWith('diff --git '); hunk = false; }
    else if (l.startsWith('@@')) hunk = true;
    else if (hunk && (cc ? l.startsWith('++') : l[0] === '+') && SECRET_SHAPES.some((re) => re.test(l))) { secret = at; break; }
  }
  return { paths: [...found].map(([path, why]) => `${path} (${why})`), secret };
}
const SECRET = (id, commit) => `a line added by commit ${short(commit)} of ${id} has the shape of a credential, so nothing was written to any remote: the owner reads the change, rotates anything real, and lands it himself`;

// ---- who did the work: the client's own environment marks; both or neither, and the session says with --by
function author() {
  const marks = ['claude', 'codex'].filter((n) => n === 'claude' ? process.env.CLAUDECODE : process.env.CODEX_THREAD_ID || process.env.CODEX_SESSION_ID || process.env.CODEX_SANDBOX);
  if (opt.by && !['claude', 'codex'].includes(opt.by)) stop(2, '--by names claude or codex, the harness that did the work');
  if (marks.length === 1 && opt.by && opt.by !== marks[0]) stop(2, `--by ${opt.by} contradicts this session's own environment, which is ${marks[0]}'s: the model that did the work is never its own second check`);
  if (marks.length !== 1 && !opt.by) stop(2, `the tool cannot tell which harness did the work (${marks.length ? 'both clients\' marks are' : 'no client\'s mark is'} in its environment): say so with --by claude or --by codex`);
  return opt.by || marks[0];
}

// ---- the landing's record on origin: one JSON line per commit under refs/pm-skills/land/<ID>
function record(id, kind = 'land') {
  const ref = `refs/pm-skills/${kind}/${id}`, reset = `git push origin :${ref}`;
  const load = () => {
    const ls = git('ls-remote', 'origin', ref); if (ls.status) stop(5, `Git could not read ${id}'s landing record on origin: ${first(ls.err)}`);
    const tip = ls.out.split('\t')[0].trim(); if (!tip) return { tip: '', events: [] };
    must('fetch the landing record', 'fetch', '-q', 'origin', `+${ref}:${ref}`);
    const events = must('read the landing record', 'log', '--reverse', '--format=%B%x00', tip).split('\0').map((s) => s.trim()).filter(Boolean).map((s) => { try { const e = JSON.parse(s); if (e && e.t) return e; } catch { /* below */ } return stop(5, `${id}'s landing record on origin cannot be read, and a landing never begins its count again on its own: the owner removes it (${reset})`); });
    return { tip, events };
  };
  const append = (tip, event) => { // '' when another clone's push came first: read again
    const tree = run('git', ['mktree'], { input: '' }).out.trim(), msg = JSON.stringify({ ...event, at: new Date().toISOString() });
    const c = run('git', ['commit-tree', tree, ...(tip ? ['-p', tip] : []), '-F', '-'], { input: msg + '\n' });
    if (c.status) stop(5, `Git could not write the landing record: ${first(c.err)}`);
    const p = git('push', '-q', 'origin', `${c.out.trim()}:${ref}`);
    if (p.status && !/rejected|non-fast-forward|fetch first|stale info/i.test(p.err)) stop(5, `origin would not take the landing record: ${first(p.err)}`);
    return p.status ? '' : c.out.trim();
  };
  const add = (event, already = null) => { // a verdict or a release must reach origin: read again and append until it does; `already` says another clone wrote it first
    for (let i = 0; i < 6; i++) { const cur = load(); if (already?.(cur.events)) return cur.tip; const at = append(cur.tip, event); if (at) return at; }
    return stop(5, `${id}'s landing record on origin keeps changing under this landing: land again`);
  };
  const remove = () => { if (git('ls-remote', 'origin', ref).out.trim()) git('push', '-q', 'origin', `:${ref}`); git('update-ref', '-d', ref); };
  return { ref, reset, load, append, add, remove };
}

// ---- the second model, started here, read-only, briefed from the record
function brief(id, x) {
  const item = existsSync(join(root, 'project/items', `${id}.md`)) ? `the item's file, project/items/${id}.md (its acceptance criteria and Notes)` : `the item's line in project/backlog.md, or its entries in project/decisions.md`;
  // A notice is a message to the owner, not the item's work: its check is of the facts he or a session would act on,
  // the authority it rests on among them, not of the whole change against every routed document, and its bar is
  // whether either would be misled.
  const task = x.notice ? `Check these facts against the record in this checkout, and nothing else; the item's work is not under review:
- the notice says nothing of ${id} has shipped that has not;
- its mark, its blocker, its question and what it says comes next say what the record holds now, answers already given
  among it, and the owner can answer what is still asked from the notice alone;
- whatever words or authority of the owner's it rests on, a park as much as an answer, are given as they stand, and it
  allows no more than those words and a standing grant do: who may merge this notice or a later answer, what is
  unmarked, what a session does next, and how many further checks are granted, by a line \`Further checks: <n>\` in the
  message above. Leave for further checks is no approval of the work.
Report every finding you can show, in this one answer. Say what is wrong and where; do not rewrite the notice.

The bar: a finding blocks only where the owner, or a session acting on the notice, would be misled on one of these
facts: say who, and what they would then do that the record does not support. The notice's wording, its style and what
else it might have said are no findings. Anything else that is real is a named limit: it holds no landing and asks for
no change.`
    : `Check the whole change against the item's criteria, the Always rules and each routed document, and finish that reading
before you answer. Then report every finding you can show, in this one answer: there is no limit on their number, so do
not pick a ranked few, stop once you have enough for a revise, or keep one for another round. Say what is wrong and
where; do not rewrite the work.

The bar: a finding blocks only where ordinary use could lose work, publish a secret, claim "shipped" falsely or cross the
floor, or where a rule the project's record has adopted, and that applies to this change, says in so many words that
its breach blocks; an exception the record holds applies too. Where the work has a user interface, use by keyboard
alone, by assistive technology, in forced colours and while composing text is ordinary use. "Shipped" is claimed
falsely where ordinary use would show an acceptance criterion unmet, or where a false claim that something is done,
verified or authorised would mislead the owner or another session on whether this change meets what it must to land:
name what is unmet, and the decision the claim would change. Anything else that is real, a breach of a criterion, a
rule or a standard among it, is a named limit: it holds no landing and asks for no code.`;
  return `# The second model's check before ${id} lands

You are the second model: another model did this work, and it lands on the project's default branch only if you approve.
Read-only: change nothing, in this checkout or anywhere. Work from the record, not from any chat.

This is round ${x.round} of ${x.of}. The count is context, never a reason for a verdict: apply the same bar in every round.
Hold nothing back for a later round, and soften nothing because the rounds are running out: where the last round still
finds something that blocks, say so, and the tool ends the landing. No report of an earlier round is shown to you.

Read, in this checkout${x.prefix ? `, under ${x.prefix}` : ''}:
- ${item};
- ${x.notice ? `what the record says of who may merge this notice or act on it: the owner's standing grants and the rules on it, in
  project/rules.md, project/decisions.md and any document they route, those clauses alone` : 'the Always section of project/rules.md, and its By-task table: read every document the table routes for this change'};
- the change itself: \`git diff ${x.B}..${x.H}\`, and the files it touches where the diff alone does not show enough.

${x.notice ? `This change is a notice, not the item's work: a message to the owner, which parks ${id} for him or records his answer
to an earlier park. The tool has already held it to the item's own record, its backlog line, its file, its decision
entries and its wish lines, and to where the item's unfinished work is kept.

` : ''}The landing commit will carry this message, on tree ${x.T} over base ${x.B}, by a ${x.method === 'merge' ? 'merge commit' : 'squash'}:

${x.message.split('\n').map((l) => `    ${l}`).join('\n')}

${task}

Write the report in two sections:
- Blocking findings: each one that meets the bar, with where it is and ${x.notice ? 'who would be misled, and into what' : 'either the ordinary use that meets it and the harm, or the rule that makes it blocking, quoted'}; or "None".
- Named limits: each other real finding, one line, with where it is and what it does; or "None". The session writes
  these into the record after the landing.

Answer revise only where a blocking finding needs a change; otherwise approve. A change that crosses the floor is the
owner's to land, however good the work: say so on the Floor line, which an approval does not set aside.

End your answer with exactly two lines, and nothing after them:
- the first, \`Verdict: approve\` or \`Verdict: revise\`; anything but a plain approve is read as revise;
- the second, \`Floor: no\` or \`Floor: yes\`: yes if the change touches the contract, the profile, the rules file or the
  brief, the installed tools or verbs, harness settings or hooks, CI, a new dependency, a secret, or destructive Git.
`;
}
// The reviewer is a process of its own, apart from the call that started it: `__review` is that process, and the call
// that reads its result may be a later one.
const round = (dir, n) => ({ brief: join(dir, `round-${n}-brief.md`), report: join(dir, `round-${n}.md`), result: join(dir, `round-${n}.json`), pid: join(dir, `round-${n}.pid`) });
function startReview(reviewer, model, effort, text, dir, n) {
  const f = round(dir, n);
  for (const old of [f.report, f.result, f.pid]) { try { unlinkSync(old); } catch { /* no earlier round of this number */ } }
  writeFileSync(f.brief, text);
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '__review', dir, String(n), reviewer, top, ...(model ? [model, ...(effort ? [effort] : [])] : [])], { detached: true, stdio: 'ignore', env });
  writeFileSync(f.pid, String(child.pid)); child.unref();
}
function runReview(dir, n, reviewer, model, effort) { // the model, and Codex's effort, are the client's own unless the rules file names them; Codex says what it ran
  const f = round(dir, n), text = readFileSync(f.brief, 'utf8'), ask = 'Follow the brief on stdin exactly. Read-only: change nothing.';
  const r = reviewer === 'codex'
    ? run('codex', ['exec', '-s', 'read-only', '--skip-git-repo-check', '--color', 'never', ...(model ? ['-m', model] : []), ...(effort ? ['-c', `model_reasoning_effort="${effort}"`] : []), '-C', top, '-o', f.report, ask], { input: text, timeout: REVIEW_MS })
    : run('claude', ['-p', '--permission-mode', 'plan', ...(model ? ['--model', model] : []), ask], { input: text, timeout: REVIEW_MS });
  if (!r.missing && reviewer !== 'codex') writeFileSync(f.report, r.out);
  const said = (what) => reviewer === 'codex' ? r.err.match(new RegExp(`^${what}:\\s*(\\S+)`, 'm'))?.[1] || '' : '', ran = said('model');
  writeFileSync(`${f.result}.tmp`, JSON.stringify({ missing: r.missing, status: r.status, timedOut: r.timedOut, model: ran, effort: said('reasoning effort'), err: r.err.trim() ? last(r.err) : '' })); renameSync(`${f.result}.tmp`, f.result);
  return 0;
}
// The result is kept until its verdict or release has reached origin (forget), so a push that fails loses no round.
const forget = (dir, n) => { const f = round(dir, n); for (const used of [f.result, f.pid]) { try { unlinkSync(used); } catch { /* gone */ } } };
function readReview(dir, n) { // null while the reviewer runs
  const f = round(dir, n);
  if (!existsSync(f.result)) {
    let alive = false; try { const pid = Number(readFileSync(f.pid, 'utf8')); alive = pid > 0 && (process.kill(pid, 0), true); } catch (e) { alive = e.code === 'EPERM'; }
    if (alive) return null;
    if (!existsSync(f.result)) return { report: f.report, out: '', silent: true, why: 'its process ended without a result' };
  }
  const r = JSON.parse(readFileSync(f.result, 'utf8')), out = existsSync(f.report) ? readFileSync(f.report, 'utf8') : '';
  if (r.missing) return { missing: true };
  // Only the answer's last two lines are read, the verdict then the floor: an approval quoted earlier, or qualified
  // ("approve with fixes"), is no approval, and anything after the pair leaves no verdict at all.
  const tail = lines(out).slice(-2).map((l) => l.replace(/[*_`]/g, '').replace(/[.\s]+$/, '').trim()), value = (l, name) => l?.match(new RegExp(`^${name}:\\s*(.+)$`, 'i'))?.[1].toLowerCase() || '';
  const v = value(tail[0], 'Verdict') && value(tail[1], 'Floor') ? value(tail[0], 'Verdict') : value(tail.at(-1), 'Verdict'), fl = value(tail[0], 'Verdict') ? value(tail[1], 'Floor') : '';
  const said = v === 'approve' ? 'approve' : v ? 'revise' : '', floor = fl === 'no' ? 'no' : fl ? 'yes' : '';
  // A client that failed is not believed when it approves; one that failed before any verdict has checked nothing.
  const failed = !!r.status || r.timedOut;
  return { report: f.report, out, model: r.model || '', effort: r.effort || '', silent: failed && !said, verdict: failed && said === 'approve' ? '' : said, floor, why: `${r.timedOut ? 'it ran out of time' : `exit ${r.status}`}${r.err ? `: ${r.err}` : ''}` };
}

// ---- CI on GitHub (3.30). Nothing is inferred: what a head must show is declared, by the profile's Landing checks line
// and, where GitHub holds them, by its own required checks, which GitHub enforces itself. Each declared name must have
// reported on the head and passed, read as GitHub reads a required check: by its name on the commit, a run that was
// skipped or ended neutral counting as passed. Whatever else has reported there holds the landing while it runs and
// refuses it where it failed. What is not declared and has not reported is not waited for.
function ci(H, declared) { // { failed } | { waiting } | { seen }: seen, the names that have reported on the head
  const PASSED = ['success', 'neutral', 'skipped'], waiting = [], failed = [], seen = new Set(); // any other conclusion, one GitHub has yet to name among them, is a failure
  for (const c of all('list the check runs', `repos/${slug}/commits/${H}/check-runs`, 'check_runs')) {
    seen.add(c.name);
    if (c.status !== 'completed') waiting.push(`${c.name} is ${c.status}`);
    else if (!PASSED.includes(c.conclusion)) failed.push(`${c.name} ended ${c.conclusion}`);
  }
  for (const s of all('read the commit statuses', `repos/${slug}/commits/${H}/status`, 'statuses')) {
    if (LANDING_STATUSES.includes(s.context)) continue; // the tool's own two, and no other
    seen.add(s.context);
    if (s.state === 'pending') waiting.push(`${s.context} is pending`); else if (s.state !== 'success') failed.push(`${s.context} is ${s.state}`);
  }
  for (const name of declared) if (!seen.has(name)) waiting.push(`${name}, which the profile's Landing checks line names, has not reported for this head`);
  return failed.length ? { failed: [...new Set(failed)].join('; ') } : waiting.length ? { waiting: [...new Set(waiting)].join('; ') } : { seen: [...seen] };
}

// ---- a notice (3.31) changes the item's own record and nothing else: '' where it does, else what it should not hold
const NOTICE = (id) => `park/${id.toLowerCase()}`;
function noticeOnly(id, B, H, prefix) {
  const P = (f) => `${prefix}project/${f}`, own = new Set(['backlog.md', 'decisions.md', 'wish-list.md', `items/${id}.md`].map(P));
  const stray = must('list the changed paths', 'diff', '--name-only', '--no-renames', '-z', B, H).split('\0').filter(Boolean).find((p) => !own.has(p));
  if (stray) return `${stray} is no part of ${id}'s record`;
  const at = (r, f) => { const x = git('show', `${r}:${P(f)}`); return x.status ? '' : x.out; };
  const delta = (f) => { // the lines one side holds more often than the other
    const n = new Map(); for (const [r, d] of [[B, -1], [H, 1]]) for (const l of at(r, f).split('\n')) if (l.trim()) n.set(l, (n.get(l) || 0) + d);
    return { gone: [...n].filter(([, c]) => c < 0).map(([l]) => l), came: [...n].filter(([, c]) => c > 0).map(([l]) => l) };
  };
  // Each entry as it is written, a fence or a comment inside it read with the rest: what the tools leave out of an entry is still the record.
  const wasD = decisionBlocks(at(B, 'decisions.md')), nowD = decisionBlocks(at(H, 'decisions.md')), was = wasD.blocks.map((b) => b.trim()), now = nowD.blocks.map((b) => b.trim()), had = new Set(was), kept = new Set(now);
  if (was.some((b) => !kept.has(b)) || wasD.preamble !== nowD.preamble) return 'a decision entry the default branch already holds, or the file\'s heading, is changed or gone';
  // In order, too: what the default branch holds stands where it stood, so a notice re-ranks nothing and moves no line between phases.
  const same = (a, c) => a.length === c.length && a.every((l, i) => l === c[i]), rows = (r, f) => at(r, f).split('\n').filter((l) => l.trim());
  if (!same(was, now.filter((b) => had.has(b)))) return 'the decision entries the default branch holds are not in the order it holds them';
  const added = now.filter((b) => !had.has(b)).map((b) => decisionEntries(b)[0] || { id: '', head: b.split('\n')[0].slice(3), deferred: '' }), foreign = added.find((e) => e.id !== id);
  if (foreign) return `the decision entry "${foreign.head}" is not ${id}'s`;
  const deferred = new Set(added.flatMap((e) => (e.deferred && e.deferred !== 'none' ? e.deferred.split(/,\s*/) : [])));
  const b = delta('backlog.md'), bad = [...b.gone.filter((l) => backlogItem(l)?.id !== id), ...b.came.filter((l) => { const i = backlogItem(l); return !i || (i.id !== id && !deferred.has(i.id)); })][0];
  if (bad) return `the backlog line "${bad.slice(0, 60)}" is neither ${id}'s nor one its new entries defer to`;
  const wasB = rows(B, 'backlog.md'), nowB = rows(H, 'backlog.md'), mine = (l) => backlogItem(l)?.id === id;
  const others = (ls) => ls.filter((l) => { const i = backlogItem(l); return !(i && (i.id === id || (deferred.has(i.id) && !wasB.includes(l)))); }); // all but the item's line and a line its entries defer to
  const place = (ls) => { const k = ls.findIndex(mine); return k < 0 ? -1 : others(ls.slice(0, k)).length; };
  if (!same(others(wasB), others(nowB))) return 'a backlog line or heading that is not its own is moved from where the default branch holds it';
  if (place(wasB) >= 0 && place(nowB) >= 0 && place(wasB) !== place(nowB)) return `${id}'s own backlog line is moved from where the default branch holds it`;
  const w = delta('wish-list.md'), odd = [...w.gone, ...w.came.filter((l) => l.match(WISH_LINE)?.[3] !== id)][0];
  if (odd) return `the wish line "${odd.slice(0, 60)}" is not a new wish of ${id}'s`;
  const wasW = rows(B, 'wish-list.md');
  return same(wasW, rows(H, 'wish-list.md').filter((l) => wasW.includes(l))) ? '' : 'a wish line the default branch holds is moved from where it holds it';
}
// Where the item's unfinished work is kept (3.31) is the end of its own line's blocker, read by every clone from the
// default branch's tree. A notice that finds the line marked `[!]` on the base is an answer: it leaves those words as
// they stand or drops them. Any other parks the item: its line is marked `[!]` and ends with them, and where the caller
// knows what the drive kept, `park`, they say exactly that. '' where the notice keeps to it, else what is wrong.
const lineOf = (id, r, prefix) => { const x = git('show', `${r}:${prefix}project/backlog.md`); return backlogItem((x.status ? '' : x.out).split('\n').find((l) => backlogItem(l)?.id === id) || ''); }; // the item's line at a commit
const sameKept = (a, b) => !!a && !!b && a.work === b.work && a.checkpoint === b.checkpoint;
function noticeKept(id, B, H, prefix, park) {
  const was = lineOf(id, B, prefix), now = lineOf(id, H, prefix), old = keptAt(was), said = keptAt(now), same = sameKept;
  if (was?.mark === '!') return !said || same(said, old) ? '' : `an answer leaves where ${id}'s unfinished work is kept as the default branch's line says it, or drops those words, and this one's line says "${keptLine(said.work, said.checkpoint)}"`;
  if (now?.mark !== '!' || !said) return `a notice that parks ${id} marks its line [!] and ends the line with where its unfinished work is kept, "; ${keptLine('<branch>', '<the commit, in full>')}" or "; ${keptLine()}", as \`node tools/drive.mjs park\` writes it`;
  return !park || same(said, park) ? '' : `${id}'s line ends "${keptLine(said.work, said.checkpoint)}", and the drive kept "${keptLine(park.work, park.checkpoint)}"`;
}
const KEPT_WRONG = (why) => `${why}: put the line right, then check`;
const ONLY = (id, why) => `a notice changes only ${id}'s own record, its backlog line, its file, its decision entries, its wish lines and a backlog line those entries defer to, and ${why}: take that out of the notice, then check`;

// ---- what check and land both read: the profile's own word first, then the checkout; nothing here reads a remote
function begin(id, step) {
  if (!new RegExp(`^${ID}$`).test(id || '')) stop(2, USAGE);
  const profile = read('project/profile.md'), rules = read('project/rules.md');
  if (!profile) stop(2, `there is no project/profile.md under ${root}: run the installation's own copy of the tool, or name its root with --root`);
  const push = pushRoute(field(profile, 'Push'));
  if (push !== 'harness') stop(4, push === 'owner' ? `the Push line is owner-operated, so the owner lands ${id}: nothing was pushed` : `the profile's Push line names no route, so nothing is pushed: the owner lands ${id}, or the line is put right`);
  const landing = landingRoute(fieldLines(profile, 'Landing'));
  if (!landing) stop(2, 'the profile\'s Landing line must read "- Landing: owner-operated", once, or be absent');
  const waits = landingChecks(profile); // null where the profile does not say: land asks before anything is written
  if (waits === false) stop(2, CHECKS_LINE);
  const t = run('git', ['rev-parse', '--show-toplevel'], { cwd: root }); if (t.status) stop(2, `${root} is not in a Git repository`);
  top = t.out.trim();
  const prefix = run('git', ['rev-parse', '--show-prefix'], { cwd: root }).out.trim();
  const common = must('find Git\'s common directory', 'rev-parse', '--git-common-dir'), shared = isAbsolute(common) ? common : join(top, common), dir = join(shared, 'pm-skills', opt.notice ? 'notice' : 'land', id);
  // A drive's run state (3.31), where one is in progress here: what this tool saw is written there for `drive.mjs next`.
  const stateFile = join(shared, 'pm-skills', 'drive', 'state.json'), anyState = () => { try { return JSON.parse(readFileSync(stateFile, 'utf8')); } catch { return null; } }, runState = () => { const s = anyState(); return s?.began && !s.digested ? s : null; };
  const keep = (s) => { try { mkdirSync(dirname(stateFile), { recursive: true }); writeFileSync(`${stateFile}.tmp`, JSON.stringify(s, null, 1) + '\n'); renameSync(`${stateFile}.tmp`, stateFile); } catch { /* the run reads what it finds */ } };
  const noteRun = (fn) => { const s = runState(); if (!s) return; fn(s); keep(s); };
  // The parks a drive keeps outlive its runs: read from whatever state is here, and written whether or not a run is in progress.
  const parkOf = () => anyState()?.parked?.[id] || null, notePark = (fn) => { const s = anyState() || { v: 1 }; s.parked = s.parked || {}; fn(s.parked); keep(s); };
  const shut = (e) => stop(5, `this shell cannot write to Git's own directory (${e.code || e.message}), where the landing keeps its claim and its pass: run it where Git can commit`);
  try { mkdirSync(dir, { recursive: true }); } catch (e) { shut(e); }
  // One chat lands an item: the claim is a file in Git's common directory, which linked worktrees share.
  const claim = join(dir, 'claim');
  for (let tries = 0; ; tries++) {
    try { const fd = openSync(claim, 'wx'); writeFileSync(fd, String(process.pid)); closeSync(fd); break; } catch (e) {
      if (e.code !== 'EEXIST') shut(e);
      let pid = 0, alive = false; try { pid = Number(readFileSync(claim, 'utf8')); } catch { /* gone again: the next try takes it */ }
      try { alive = pid > 0 && (process.kill(pid, 0), true); } catch (e) { alive = e.code === 'EPERM'; }
      if (alive || tries) stop(2, `another chat holds the claim on ${id}'s landing in this repository (process ${pid || 'unknown'}): one chat lands an item`);
      try { unlinkSync(claim); } catch { /* raced: the next try reads the new holder */ }
    }
  }
  process.on('exit', () => { try { unlinkSync(claim); } catch { /* already gone */ } });
  if (step === 'check') { try { unlinkSync(join(dir, 'pass.json')); } catch { /* none */ } } // an earlier pass never outlives a check that fails
  const branch = git('symbolic-ref', '--short', '-q', 'HEAD').out.trim();
  if (!branch) stop(2, `HEAD is detached: check out the branch that holds the close commit, then ${step}`);
  if (opt.notice && branch !== NOTICE(id)) stop(2, `a notice is checked and landed from its own branch, ${NOTICE(id)}, which \`node tools/drive.mjs park ${id}\` builds, and this checkout is on ${branch}`);
  // The notice's branch holds no work of the item's: landed as the item, its cleanup would take the item's own record of
  // the second check, and the notice's, with it, and the item's seven rounds would begin again.
  if (!opt.notice && branch === NOTICE(id)) stop(2, `this checkout is on ${branch}, the branch of ${id}'s notice, which is never landed as the item: \`node tools/land.mjs ${step} ${id} --notice\``);
  // Clean as Git reports it when asked for untracked files and submodules whatever its configuration hides, and with no
  // path Git is told not to look at: a file marked assume-unchanged or skip-worktree
  // can differ from the commit and still read as clean, and the gate would then pass on a tree that is not the one landed.
  const clean = (when) => {
    const d = lines(must('read the work tree', 'status', '--porcelain', '--untracked-files=normal', '--ignore-submodules=none')); if (d.length) stop(2, `the tree is dirty ${when} (${d.length} path${d.length === 1 ? '' : 's'}, the first ${d[0].replace(/^\S+\s+/, '')}): commit or remove ${d.length === 1 ? 'it' : 'them'}, then ${step}`);
    const unseen = must('read the index', 'ls-files', '-v', '-z').split('\0').filter((l) => /^[a-zS] /.test(l));
    if (unseen.length) stop(2, `Git is told not to look at ${unseen.length} tracked path${unseen.length === 1 ? '' : 's'} here (the first ${unseen[0].slice(2)}, marked assume-unchanged or skip-worktree), so the files the gate reads may not be the tree that lands: clear the mark with git update-index, then ${step}`);
  };
  clean(`before the ${step === 'check' ? 'check' : 'landing'}`);
  const o = originOf(step !== 'check'); // check writes to no remote, so a name its shell cannot resolve stands as written
  const net = networkChoice(field(profile, 'Network'));
  const unreachable = !o.host ? '' : !net ? 'the Network line names no one choice' : net.kind === 'closed' ? 'the Network line is closed' : net.kind === 'listed' && ![o.host, o.reaches].some((n) => net.hosts.some((h) => h === n || (h.startsWith('*.') && n.endsWith(h.slice(1))))) ? `the Network line does not list ${o.host}` : ''; // the name as origin writes it, or the host it reaches
  if (unreachable) stop(4, `${unreachable}, so a session does not push ${id}: the owner lands it, or the line names the host`);
  const gate = gateOf(profile);
  if (!gate) stop(2, NO_GATE);
  const models = secondModels(fieldLines(rules, 'Second model'));
  if (!models) stop(2, 'a Second model line of the rules file must read "- Second model: claude <model>" or "- Second model: codex <model>", one line a client, Codex\'s with or without an effort word after the model');
  const x = { id, prefix, dir, shared, branch, clean, landing, waits, gate, models, runState, noteRun, parkOf, notePark, notice: !!opt.notice, github: onGitHub(o.site), host: o.site, slug: o.slug, method: !opt.notice && mergeCommitFor(rules, id) ? 'merge' : 'squash', both: /claude/i.test(field(profile, 'Harness')) && /codex/i.test(field(profile, 'Harness')) };
  // The close commit: the newest on the branch that is not a merge of the base; and the landing message built from its own.
  x.close = (B) => {
    const rows = lines(must('read the branch', 'log', '--first-parent', '--format=%H%x1f%P%x1f%s', `${B}..HEAD`)).map((l) => l.split('\x1f'));
    if (!rows.length) return null;
    const c = rows.find(([, parents]) => { const p = parents.split(' '); return !(p.length === 2 && git('merge-base', '--is-ancestor', p[1], B).status === 0); });
    if (!c || !c[2].startsWith(`${id}: `)) stop(2, `the close commit on ${x.branch} is titled "${c ? c[2] : rows[0][2]}", not "${id}: …": ${step} from the item's own close commit`);
    const C = c[0], title = c[2], text = must('read the close commit', 'show', '-s', '--format=%B', C).replace(/\s+$/, ''), [, ...rest] = text.split('\n');
    const paras = rest.join('\n').trim() ? rest.join('\n').trim().split(/\n{2,}/) : [], trailers = paras.length && paras.at(-1).split('\n').every((l) => /^(?:Co-authored-by|Signed-off-by): /i.test(l)) ? paras.pop() : '';
    const [an, ae, ad] = must('read the close commit\'s author', 'show', '-s', '--format=%an%x1f%ae%x1f%aI', C).split('\x1f');
    return { C, title, text, body: [...paras, ...(trailers ? [trailers] : [])].join('\n\n'), message: (...own) => [title, ...paras, own.join('\n'), ...(trailers ? [trailers] : [])].join('\n\n') + '\n', costed: (cost, ...own) => [title, ...paras, own.join('\n'), cost, ...(trailers ? [trailers] : [])].join('\n\n') + '\n', who: { GIT_AUTHOR_NAME: an, GIT_AUTHOR_EMAIL: ae, GIT_AUTHOR_DATE: ad } };
  };
  // Landed already, by an earlier call that stopped before its cleanup, or by GitHub while this session was away?
  x.landed = (B, c, T) => lines(must('read the base', 'log', '--first-parent', '-n', '100', '--format=%H%x1f%T%x1f%s', B)).map((l) => l.split('\x1f')).find(([h, tree, s]) => tree === T && s === c.title && git('merge-base', '--is-ancestor', h, 'HEAD').status !== 0)?.[0] || '';
  // Landed by a merge commit while this session was away: the base holds the head as the second parent of the item's commit.
  x.merged = (B, H) => lines(must('read the base', 'log', '--first-parent', '-n', '100', '--format=%H%x1f%P%x1f%s', B)).map((l) => l.split('\x1f')).find(([, parents, s]) => parents.split(' ')[1] === H && s.startsWith(`${id}: `))?.[0] || '';
  // The landing's own line says which run of the gate it stands on: this check's own, as it always read, or one on
  // record, the close's or an earlier check's, named as not run again. It holds no time. The second check's verdict is
  // keyed on the line as it reads for the tool's own run, whichever run stands, so one head has one verdict.
  x.verify = (H, T, B, base, run = null) => {
    const cite = run?.reused && new RegExp(`^${ID}$`).test(run.id || '') ? (run.by === 'staged' ? `the close's recorded run on this tree and base (tools/land.mjs check ${run.id} --staged)` : `an earlier check's recorded run on this tree and base, made by tools/land.mjs for ${run.id}`) : '';
    return `Verify: tools/land.mjs — the gate (${x.gate})${cite ? ` green by ${cite}, not run again; the checker and the commit check` : ', the checker and the commit check'} green on head ${H}, tree ${short(T)} over ${base} at ${short(B)}`;
  };
  // ITEM-COST (3.30): what the change is and what it cost, read where the tool lands it. Lines changed are the tree's
  // difference from the base it was checked on, binary files counting none and a file moved unchanged counting none, whatever
  // the clone's rename setting; an optional profile line `- Size warning: <n> lines` draws a warning, never a refusal, before
  // the second check's first round. A figure the tool cannot read is said to be unmeasured: the line never stops a landing.
  x.size = (B, T) => { const r = git('diff', '--numstat', '-M', B, T); if (r.status) return null; let n = 0, f = 0; for (const l of lines(r.out)) { const [a, d] = l.split('\t'); f += 1; n += (Number(a) || 0) + (Number(d) || 0); } return { lines: n, files: f }; };
  x.sizeWarn = (B, T) => {
    const limit = Number(field(read('project/profile.md'), 'Size warning').match(/^(\d+) lines?(?:\s|$)/)?.[1]); if (!(limit > 0)) return;
    const size = x.size(B, T); if (!size) return say(`warning: ${id}'s size could not be measured, so the profile's Size warning line of ${limit} lines could not be read against it: Git could not read the difference from the base`);
    const { lines: n, files } = size; if (n > limit) say(`warning: ${id} changes ${n} lines in ${files} file${files === 1 ? '' : 's'}, over the ${limit} lines the profile's Size warning line names; a change this size has taken many rounds of the second check: split it if it can be`);
  };
  x.cost = (B, T, { round = 0, name = '', run = null } = {}) => {
    const v = (() => { try { return readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'VERSION'), 'utf8').trim(); } catch { return ''; } })(), size = x.size(B, T);
    const parks = (() => { // the park notices on the item's record, read without the record's own stops: a count that cannot be read is said so
      const ref = record(id, 'notice').ref, ls = git('ls-remote', 'origin', ref); if (ls.status) return null;
      const tip = ls.out.split('\t')[0].trim(); if (!tip) return 0;
      if (git('fetch', '-q', 'origin', `+${ref}:${ref}`).status) return null;
      const log = git('log', '--reverse', '--format=%B%x00', tip); if (log.status) return null;
      try { return new Set(log.out.split('\0').map((e) => e.trim()).filter(Boolean).map((e) => JSON.parse(e)).filter((e) => e.t === 'notice' && e.kind === 'park').map((e) => e.n)).size; } catch { return null; }
    })();
    const gateWords = run?.secs === undefined ? 'gate time not recorded' : `gate ${run.secs} s${run.reused ? ` (the ${run.by === 'staged' ? "close's" : "earlier check's"} recorded run)` : ''}`;
    return `Cost: product ${/^\d+\.\d+\.\d+$/.test(v) ? v : 'unknown'}; second model ${name || 'none'}; rounds ${round}; ${gateWords}; ${size ? `changed ${size.lines} line${size.lines === 1 ? '' : 's'} in ${size.files} file${size.files === 1 ? '' : 's'}` : 'size not measured'}; ${parks === null ? 'parks not measured' : `parks ${parks}`}`;
  };
  // RECORD-UNION (3.30): two closes meet in the record's two append files. Git is asked for the merge before any is made.
  // Where those files, or one of them, are its only conflicts, their union (tools/lanes.mjs) goes into the tree Git merged
  // and the commit is built from that: no merge is left half made, so there is none to abort, and the caller moves the
  // branch forward onto it. Any other conflict, or a refusal by the union, returns the sentence that stops the check. []
  // where Git reports no conflict, is too old to be asked, or would run a hook on the commit: the merge is made as before.
  x.join = (B, base, branch, says) => {
    if (['pre-merge-commit', 'prepare-commit-msg', 'commit-msg'].some((h) => existsSync(resolve(top, git('rev-parse', '--git-path', `hooks/${h}`).out.trim())))) return [];
    const H = must('read HEAD', 'rev-parse', 'HEAD'), ahead = git('merge-tree', '--write-tree', '-z', H, B); if (ahead.status !== 1) return [];
    const [tree, ...rest] = ahead.out.split('\0'), end = rest.indexOf(''), rows = rest.slice(0, end), files = [...new Set(rows.map((r) => r.slice(r.indexOf('\t') + 1)))];
    const by = (why) => ['', '', `origin's ${base} moved and does not merge cleanly into ${branch} (${files.slice(0, 3).join(', ') || 'a conflict Git names no file for'}${why}): merge it by hand, close again, then check`];
    const ours = ['project/decisions.md', 'project/trajectory.md'].filter((f) => files.includes(`${x.prefix}${f}`));
    if (!files.length || ours.length < files.length || rows.some((r) => !r.startsWith('100644 ')) || rest.slice(end + 1).some((n) => /^CONFLICT \((?!contents?\))/.test(n))) return by('');
    const index = { env: { GIT_INDEX_FILE: join(x.dir, 'union.index') } }, made = (what, r) => { if (r.status) stop(5, `Git could not ${what}: ${first(r.err)}`); return r.out.trim(); };
    made('read the merged tree', run('git', ['read-tree', tree], index));
    for (const f of ours) {
      const u = run(process.execPath, [join(root, 'tools/lanes.mjs'), '--root', root, 'union', f, '--with', B]); if (u.status) return by(`; ${first(u.err)}`);
      made('place the union', run('git', ['update-index', '--cacheinfo', `100644,${made('keep the union', run('git', ['hash-object', '-w', '--stdin'], { input: u.out }))},${x.prefix}${f}`], index));
    }
    return [made('build the merge', git('commit-tree', made('write the joined tree', run('git', ['write-tree'], index)), '-p', H, '-p', B, ...says)), ours.join(' and ')];
  };
  // The head a landing commit says it was built from, in the tool's own line, the last of that shape; '' where the
  // owner merged by hand and GitHub wrote the message.
  x.headOf = (L) => [...must('read the landed commit', 'show', '-s', '--format=%B', L).matchAll(/^Verify: tools\/land\.mjs — .* green on head ([0-9a-f]{40,64}), tree /gm)].at(-1)?.[1] || '';
  x.build = (c, msg, T, B, H) => { const r = run('git', ['commit-tree', T, '-p', B, ...(x.method === 'merge' ? ['-p', H] : []), '-F', '-'], { input: msg, env: c.who }); if (r.status) stop(5, `Git could not build the landing commit: ${first(r.err)}`); return r.out.trim(); };
  x.checker = (args, what) => { const r = run(process.execPath, [join(root, 'tools/check.mjs'), '--root', root, ...args]); if (r.status) stop(2, `${what}: ${lines(r.out + r.err).filter((l) => /^FAIL|^check:/.test(l))[0] || last(r.out + r.err)}`); };
  return x;
}

// ---- check --staged: the project's own gate on the tree staged for the close commit, run once and recorded; no network,
// no remote. A form of check, so that settings which let check run the gate outside a sandbox let this run it too.
// The tree is the index's, the one the close commit will hold; the base, origin's default branch as this checkout last
// knew it, with no fetch: a base that has moved is merged in by check, which changes the tree, so the gate runs again.
function gateStep(id) {
  if (!new RegExp(`^${ID}$`).test(id || '') || opt.notice) stop(2, USAGE);
  const profile = read('project/profile.md');
  if (!profile) stop(2, `there is no project/profile.md under ${root}: run the installation's own copy of the tool, or name its root with --root`);
  const gate = gateOf(profile); if (!gate) stop(2, NO_GATE);
  const t = run('git', ['rev-parse', '--show-toplevel'], { cwd: root }); if (t.status) stop(2, `${root} is not in a Git repository`);
  top = t.out.trim();
  const prefix = run('git', ['rev-parse', '--show-prefix'], { cwd: root }).out.trim();
  const common = must('find Git\'s common directory', 'rev-parse', '--git-common-dir'), shared = isAbsolute(common) ? common : join(top, common);
  // What the gate reads must be what the close commit will hold: nothing in the work tree that the index does not have,
  // and no path Git is told not to look at. Read before the run and again after it, with HEAD and the index's tree.
  const seen = (when) => {
    const rows = must('read the work tree', 'status', '--porcelain', '-z', '--untracked-files=normal', '--ignore-submodules=none').split('\0'), loose = [];
    for (let i = 0; i < rows.length; i++) { const r = rows[i]; if (!r) continue; if (r[1] !== ' ') loose.push(r.slice(3)); if (/[RC]/.test(r.slice(0, 2))) i++; } // a rename's other path follows it
    if (loose.length) stop(2, `the work tree holds what the index does not ${when} (${loose.length} path${loose.length === 1 ? '' : 's'}, the first ${loose[0]}): the gate is recorded for the tree the close commit will hold, so stage or remove ${loose.length === 1 ? 'it' : 'them'}, then check --staged again`);
    const unseen = must('read the index', 'ls-files', '-v', '-z').split('\0').filter((l) => /^[a-zS] /.test(l));
    if (unseen.length) stop(2, `Git is told not to look at ${unseen.length} tracked path${unseen.length === 1 ? '' : 's'} here (the first ${unseen[0].slice(2)}, marked assume-unchanged or skip-worktree), so the files the gate reads may not be the tree that is committed: clear the mark with git update-index, then check --staged again`);
    return `${must('write the index\'s tree', 'write-tree')} ${git('rev-parse', '-q', '--verify', 'HEAD').out.trim()}`;
  };
  const before = seen('before the gate'), T = before.split(' ')[0];
  const head = git('symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD').out.trim().replace(/^origin\//, '');
  const known = ['main', 'master'].filter((b) => git('rev-parse', '-q', '--verify', `refs/remotes/origin/${b}`).status === 0);
  const base = head || (known.length === 1 ? known[0] : ''), B = base ? git('rev-parse', '-q', '--verify', `refs/remotes/origin/${base}^{commit}`).out.trim() : '';
  const kept = B ? gateRecord(shared, prefix, T, B, gate) : null; if (opt.fresh) kept?.drop(); // a run asked for afresh stands on nothing earlier, however it ends
  const had = kept && !opt.fresh ? kept.read() : null, on = `tree ${short(T)}${B ? ` over ${base} at ${short(B)}` : ''}`;
  if (had) { say(`the gate (\`${gate}\`) is not run again for ${id}: it is green on ${on} by ${whose(had)}`); return 0; }
  const log = join(shared, 'pm-skills', 'gate', `${id}.log`);
  const t0 = Date.now(), g = run(gate, [], { cwd: root, shell: true }), secs = Math.round((Date.now() - t0) / 1000);
  try { mkdirSync(dirname(log), { recursive: true }); writeFileSync(log, g.out + g.err); } catch (e) { stop(5, `this shell cannot write to Git's own directory (${e.code || e.message}), where the gate's run is recorded: run it where Git can commit`); }
  if (g.status) kept?.drop(); // a run that is red, or cut short, takes the pass on its key with it
  if (g.status) stop(2, `the gate is red on the staged tree (\`${gate}\`, exit ${g.status}): ${last(g.err || g.out)}; its output is in ${log}`);
  if (seen('after the gate ran') !== before) stop(2, `the index or the head changed while the gate ran, so its run is of no one tree and nothing is recorded: stage what the close commit will hold, then check --staged again`);
  if (!kept) { say(`the gate (\`${gate}\`) is green on ${on}, run now for ${id}; this checkout knows no default branch of origin's, so the run is not recorded, and the landing's check will run the gate itself`); return 0; }
  let r; try { r = kept.write('staged', id, secs); } catch (e) { stop(5, `this shell cannot write to Git's own directory (${e.code || e.message}), where the gate's run is recorded: run it where Git can commit`); }
  say(`the gate (\`${gate}\`) is green on ${on}, run now for ${id} and recorded at ${r.at}: commit this tree, and the landing's check will not run the gate on it again`);
  return 0;
}

// ---- check: the project's own gate and the checker on the tree to land; it needs no network and writes to no remote
function check(id) {
  const x = begin(id, 'check');
  // Origin's default branch is read afresh where this shell reaches origin, since the owner may have changed it on
  // GitHub since this checkout last learned it; where origin is out of reach, the checkout's last knowledge stands.
  const asked = run('git', ['ls-remote', '--symref', 'origin', 'HEAD'], { timeout: 30000, env: { GIT_TERMINAL_PROMPT: '0' } });
  const told = asked.status ? '' : asked.out.match(/^ref: refs\/heads\/(\S+)\tHEAD$/m)?.[1] || '';
  const head = git('symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD').out.trim().replace(/^origin\//, '');
  const known = ['main', 'master'].filter((b) => git('rev-parse', '-q', '--verify', `refs/remotes/origin/${b}`).status === 0);
  const base = told || head || (known.length === 1 ? known[0] : '');
  if (!base || (!told && git('rev-parse', '-q', '--verify', `refs/remotes/origin/${base}`).status)) stop(2, `this checkout does not know origin's default branch: run \`node tools/land.mjs land ${id}${x.notice ? ' --notice' : ''}\` once, which reads it from origin, then check`);
  const baseRef = `refs/remotes/origin/${base}`;
  // Read again where this shell reaches origin; where it does not, the last fetch stands, and land says if the base moved.
  const fresh = run('git', ['fetch', '-q', 'origin', `+refs/heads/${base}:${baseRef}`], { timeout: 30000, env: { GIT_TERMINAL_PROMPT: '0' } }).status === 0, seen = fresh ? '' : ' as last fetched, origin being out of reach from this shell';
  if (told && told !== head && fresh) git('remote', 'set-head', 'origin', told); // once its branch is fetched, so Git takes it
  const B = must('read the base', 'rev-parse', baseRef);
  let c = x.close(B);
  if (!c) { const L = x.branch === base ? '' : x.merged(B, must('read HEAD', 'rev-parse', 'HEAD')); say(L ? `${id} is already on origin's ${base}, as ${short(L)}: \`node tools/land.mjs land ${id}${x.notice ? ' --notice' : ''}\` finishes its cleanup` : `nothing to check: HEAD is already on origin's ${base}${seen}`); return 0; }
  // A landing goes from a work branch, so that it is one commit built on the checked base, by pull request where origin is
  // GitHub: a close made on the default branch itself is moved onto one, and the local default branch put back at origin's.
  if (x.branch === base) {
    const work = `land/${id.toLowerCase()}`, was = must('read HEAD', 'rev-parse', 'HEAD');
    if (git('rev-parse', '-q', '--verify', `refs/heads/${work}`).status === 0) stop(2, `the close commit is on ${base} itself and a branch ${work} is already there: carry on from that branch, or remove it, then check`);
    must(`move the close onto ${work}`, 'checkout', '-q', '-b', work);
    must(`put the local ${base} back at origin's`, 'update-ref', '-m', `land: ${id}'s close moved onto ${work}`, `refs/heads/${base}`, B, was);
    say(`the close was made on ${base} itself: it is now on ${work}, and the local ${base} is back at origin's, since a landing goes from a work branch`);
    x.branch = work; c = x.close(B); // read again: a hook of the checkout may have committed
  }
  const { branch } = x, there = x.landed(B, c, must('read the tree', 'rev-parse', 'HEAD^{tree}'));
  if (there) { say(`${id} is already on origin's ${base}, as ${short(there)}: \`node tools/land.mjs land ${id}${x.notice ? ' --notice' : ''}\` finishes its cleanup`); return 0; }
  // A Session-end line that names an item the base already works on would be shown as current by the start notice.
  const end = sessionEnd(c.text).end;
  if (end && end.next !== 'none' && lines(must('read the base', 'log', '--format=%s', `${c.C}..${B}`)).some((s) => s.startsWith(`${end.next}: `))) stop(2, `origin's ${base} already holds work titled ${end.next}, which ${id}'s Session-end line names as next: close again with a current line, then check`);
  if (git('merge-base', '--is-ancestor', B, 'HEAD').status !== 0) {
    const says = ['-m', `${id}: origin's ${base} merged in before landing`, '-m', 'Verify: none of its own — an integration merge by tools/land.mjs; the landing\'s checks run on its tree'], [joined, what, refused] = x.join(B, base, branch, says);
    // Git overwrites an ignored file with one a merge brings, and its switch against that holds only for a fast-forward:
    // a file origin's branch now tracks, here as local data Git does not track, stops the merge instead.
    // What a path the base adds would replace here: a file Git does not track at the path itself, or standing where one
    // of its folders must go; or a folder at the path that holds a file Git does not track, ignored ones among them.
    const blocks = (f) => {
      const parts = f.split('/');
      for (let i = 1; i <= parts.length; i++) {
        const at = parts.slice(0, i).join('/'); let st; try { st = lstatSync(join(top, at)); } catch { return ''; }
        if (st.isDirectory() && i < parts.length) continue;
        if (st.isDirectory()) return must('list what Git does not track', 'ls-files', '--others', '-z', '--', `:(literal)${at}`) ? at : '';
        return must('ask what Git tracks', 'ls-files', '-z', '--', `:(literal)${at}`) ? '' : at;
      }
      return '';
    };
    const inWay = [...new Set(must('list what the base adds', 'diff', '--no-renames', '--name-only', '--diff-filter=A', '-z', 'HEAD', B).split('\0').filter(Boolean).map(blocks).filter(Boolean))], one = inWay.length === 1;
    if (inWay.length) stop(2, `origin's ${base} now tracks a file at or under ${inWay.slice(0, 3).join(', ')}${inWay.length > 3 ? ` and ${inWay.length - 3} more` : ''}, which ${one ? 'is' : 'are'} here as local data Git does not track, and a merge would overwrite ${one ? 'it' : 'them'}: move ${one ? 'it' : 'them'} aside, then check`);
    if (refused) stop(2, refused); // after that check: a merge by hand would overwrite the same file
    const m = joined ? git('merge', '-q', '--ff-only', '--no-overwrite-ignore', joined) : git('merge', '-q', '--no-ff', ...says, B);
    if (m.status) { const files = lines(git('diff', '--name-only', '--diff-filter=U').out); git('merge', '--abort'); stop(2, `origin's ${base} moved and does not merge cleanly into ${branch} (${files.slice(0, 3).join(', ') || first(m.err + m.out)}): merge it by hand, close again, then check`); }
    say(`origin's ${base} had moved: merged in${joined ? `, ${what} joined by the union,` : ','} and every check runs on the new tree`);
    c = x.close(B);
  }
  const H = must('read HEAD', 'rev-parse', 'HEAD'), T = must('read the tree', 'rev-parse', 'HEAD^{tree}');
  say(`${id} — close commit ${short(c.C)} on ${branch}, head ${short(H)}, tree ${short(T)}, base ${base} at ${short(B)}${seen}, by ${x.method === 'merge' ? 'merge commit' : 'squash'}`);
  const crossing = floor(B, H, x.prefix);
  if (crossing.secret) stop(4, SECRET(id, crossing.secret));
  if (x.notice) {
    const why = noticeOnly(id, B, H, x.prefix); if (why) stop(2, ONLY(id, why));
    const it = x.parkOf(), lost = noticeKept(id, B, H, x.prefix, it?.cause ? { work: it.work || '', checkpoint: it.checkpoint || '' } : null); if (lost) stop(2, KEPT_WRONG(lost));
  }
  // The gate runs once a tree, base and command (3.30). The Gate line is read again here, a merge of the base having
  // perhaps changed it: the key holds the command of the tree checked. A run on record for the key stands, the
  // close's own or an earlier check's, and the gate is not run again; `--fresh` runs it whatever is recorded.
  x.gate = gateOf(read('project/profile.md')); if (!x.gate) stop(2, NO_GATE);
  x.sizeWarn(B, T);
  const kept = gateRecord(x.shared, x.prefix, T, B, x.gate); if (opt.fresh) kept.drop(); // a run asked for afresh stands on nothing earlier, however it ends
  const had = opt.fresh ? null : kept.read();
  let secs; // the seconds of the gate run made here, written on the record and on the landing's Cost line (ITEM-COST)
  if (had) say(`the gate (\`${x.gate}\`) is not run again: it is green on tree ${short(T)} over ${base} at ${short(B)} by ${whose(had)}`);
  else {
    const t0 = Date.now(), g = run(x.gate, [], { cwd: root, shell: true }); secs = Math.round((Date.now() - t0) / 1000);
    writeFileSync(join(x.dir, 'gate.log'), g.out + g.err);
    if (g.status) kept.drop(); // a run that is red, or cut short, takes the pass on its key with it
    if (g.status) stop(2, `the gate is red on the tree to land (\`${x.gate}\`, exit ${g.status}): ${last(g.err || g.out)}`);
  }
  x.checker([], 'the checker fails on the tree to land');
  // The commit check reads the ledger from these files, so the checkout must be the tree the landing commit holds.
  x.checker(['--commit', x.build(c, c.message(x.verify(H, T, B, base, had && { ...had, reused: true })), T, B, H)], 'the commit check fails on the landing commit');
  x.clean('after its checks'); if (must('read HEAD', 'rev-parse', 'HEAD') !== H) stop(2, 'the head moved while its checks ran: check again');
  const ran = had || kept.write('check', id, secs); // recorded only now, the tree and the head seen unchanged after the run
  writeFileSync(join(x.dir, 'pass.json'), JSON.stringify({ v: 1, id, c: c.C, b: B, h: H, tree: T, method: x.method, gate: x.gate, at: new Date().toISOString(), run: { by: ran.by, id: ran.id, at: ran.at, reused: !!had, ...(ran.secs !== undefined ? { secs: ran.secs } : {}) } }) + '\n');
  x.noteRun((s) => { if (!s.green.includes(T)) s.green.push(T); }); // the tree that lands is this one: a drive does not run the gate on it again
  say(`the gate, the checker and the commit check are green on tree ${short(T)}${crossing.paths.length ? `; it changes ${crossing.paths[0]}${crossing.paths.length > 1 ? ` and ${crossing.paths.length - 1} more` : ''}, which only the owner lands` : ''}: now \`node tools/land.mjs land ${id}${x.notice ? ' --notice' : ''}\``);
  return 0;
}

// ---- land: everything that reads or writes a remote; it runs no command of the project's own
function land(id) {
  const x = begin(id, 'land'), { branch, both, method, github, notice } = x, what = notice ? `${id}'s notice` : id, flag = notice ? ' --notice' : '', wait = opt.wait === undefined ? 100 : Number(opt.wait);
  if (!Number.isFinite(wait) || wait < 0) stop(2, '--wait takes a number of seconds');
  const deadline = Date.now() + wait * 1000, pause = () => sleep(Math.min(POLL_MS, Math.max(1, deadline - Date.now())));
  slug = github ? x.slug : ''; ghHost = github ? x.host : '';
  const head = git('ls-remote', '--symref', 'origin', 'HEAD'); if (head.status) stop(5, `origin cannot be read: ${first(head.err)}; nothing weaker is tried`);
  const base = head.out.match(/^ref: refs\/heads\/(\S+)\tHEAD$/m)?.[1]; if (!base) stop(5, 'origin names no default branch to land on');
  const baseRef = `refs/remotes/origin/${base}`, rec = record(id, notice ? 'notice' : 'land');
  // A notice's record: its last notice event, and whether that one has landed.
  const noticeOf = (events) => { const open = events.filter((e) => e.t === 'notice').pop() || null; return { open, done: !!open && events.some((e) => e.t === 'landed' && e.of === open.n) }; };
  const fetchBase = () => { must(`fetch origin's ${base}`, 'fetch', '-q', 'origin', `+refs/heads/${base}:${baseRef}`); return must('read the base', 'rev-parse', baseRef); };
  // The head and tree this call lands, read once: every later step names them, never whatever HEAD has become.
  const H = must('read HEAD', 'rev-parse', 'HEAD'), T = must('read the tree', 'rev-parse', 'HEAD^{tree}');
  // The pull requests from this branch, into whatever branch, every page, newest first. The name is encoded, since a
  // `#` or `&` in it would cut the question short and GitHub would answer with other branches' pull requests; and each
  // answer is held to the name and to origin's own repository, since GitHub answers an owner and a branch with a fork's
  // pull request as well. This landing's goes into the base, and is the open one, of which GitHub allows one for a
  // branch and a base, before any closed one: a newer pull request, closed since, must not hide an older one the owner
  // reopened, armed as it may be. One that goes into another branch is never this landing's, but its arming is read.
  const prsOf = () => all('list the pull requests', `repos/${slug}/pulls?head=${encodeURIComponent(`${slug.split('/')[0]}:${branch}`)}&state=all`).filter((p) => p.head?.ref === branch && !!p.head.repo && p.head.repo.id === p.base?.repo?.id).sort((a, b) => b.number - a.number);
  const findPr = () => { const l = prsOf().filter((p) => p.base?.ref === base); return l.find((p) => p.state === 'open') || l[0] || null; };
  // The merges GitHub holds armed on this branch's pull requests, as this call finds them. GitHub merges whatever head
  // an armed pull request has once its required checks pass, so an arming is withdrawn, and seen to be gone: one made
  // for another head, before the branch on origin can change; and one on this call's own head, at each read of a check
  // still running there and by any end of the call that does not arm the merge again, a pending end among them, since
  // whatever held or ended that call is a reason not to land this head yet. The pull requests are read again at that
  // end, whatever ended the call: another clone may have armed this head since the call began, or pushed and armed a
  // newer one, which is not this call's to withdraw.
  // They are read whatever branch they go into: one the owner retargeted, in this call or between two, no longer goes
  // into the base, and its arming would merge there whatever this branch is given next. `armed` is the one in hand.
  let armed = null, live = [];
  const readArmed = () => { live = github ? prsOf().filter((p) => p.state === 'open' && p.auto_merge) : []; };
  const disarm = (ended, since = 'this call did not end in a landing') => {
    const a = armed; if (!a || (a.head?.sha === H) !== !!ended) return false;
    // Another head's arming is this call's to withdraw only where its push would move that head on to its own. A head
    // this checkout does not hold, or one not behind its own, is another writer's newer work: it is left, and said (true).
    if (!ended && git('merge-base', '--is-ancestor', a.head?.sha || '-', H).status !== 0) return true;
    armed = null;
    const d = gh(['pr', 'merge', String(a.number), '--disable-auto', '-R', slug]), why = d.status ? ` (${first(d.err || d.out)})` : '';
    if (d.status || api('read the pull request', `repos/${slug}/pulls/${a.number}`).auto_merge) stop(5, ended ? `GitHub would not withdraw the merge armed on ${a.html_url}${why}, and merges it once its required checks pass: the owner withdraws it` : `GitHub would not withdraw the merge armed for an earlier head of ${a.html_url}${why}, so nothing was pushed: land again, or the owner withdraws it`);
    if (ended) say(`the merge armed on ${a.html_url} is withdrawn: ${since}`);
    return false;
  };
  // Every arming read, in turn: one branch's open pull requests share its head, so what holds for one holds for each.
  const disarmAll = (ended, since) => { let left = false; for (const a of [...live]) { armed = a; left = disarm(ended, since) || left; } return left; };
  // Any end of the call from here on withdraws an arming on its head, so this is set before the first read of GitHub,
  // one of which may be the read that fails. Never on the default branch itself: nothing lands from it, and a pull
  // request that goes from it into another branch is no landing's. A failure the withdrawal meets is said as well,
  // unless it is the call's own failure met again at the read: `gh` absent, say, is said once.
  const atEnd = (e) => {
    let reading = true;
    try { readArmed(); reading = false; disarmAll(true); } catch (w) { if (!(w instanceof Stop)) throw w; if (!reading || w.message !== e.message) e.message += `; and ${w.message}`; e.code = 5; }
  };
  if (branch !== base) ending = atEnd;
  // What GitHub holds on the default branch, read before any write; an answer that cannot be read stops the landing.
  // Required checks count as GitHub's to hold only where they are strict, the branch up to date before it merges:
  // without that GitHub would merge the checked head onto a base that moved, a tree no check ran on. A rule that names
  // no check requires none, and GitHub gives its strictness no effect: it is read as no required checks at all.
  let required = false, strict = false, pr = null;
  if (github) {
    const b = api(`read ${base}'s protection`, `repos/${slug}/branches/${seg(base)}`), rsc = b.protection?.required_status_checks;
    const classic = !!b.protected && !!rsc && rsc.enforcement_level !== 'off' && ((rsc.contexts || []).length > 0 || (rsc.checks || []).length > 0);
    // A plan that holds no branch rules has none that could require a check: read as none, and said.
    const held = all(`read the rules on ${base}`, `repos/${slug}/rules/branches/${seg(base)}`, undefined, true);
    if (held === null) say(`GitHub holds no branch rules on this repository's plan, so none is read on ${base}`);
    const rules = (held || []).filter((r) => r.type === 'required_status_checks' && (r.parameters?.required_status_checks || []).length > 0);
    required = classic || rules.length > 0;
    strict = required && (rules.some((r) => r.parameters?.strict_required_status_checks_policy === true) || (classic && api(`read ${base}'s required checks`, `repos/${slug}/branches/${seg(base)}/protection/required_status_checks`, { quiet: true }).strict === true));
  }
  const unchecked = (L) => `${id} landed as ${short(L)}, but GitHub merged a tree the checks did not run on, origin's ${base} having moved under a protection that did not hold it: run the gate on ${base} now`;
  // A notice is known by its own identity, never by the marks of the item's line or by a commit's title, which a
  // hand's commit can make say anything. Every attempt at landing one writes to its record, before anything of it
  // reaches origin, the head it is landed from, the change that head makes to the default branch it is built on, and
  // that base: on the notice's own event the first time, on a `try` event of that notice each later time the head or
  // the change is another. The change is Git's stable patch id of the lines added and removed, no line of context
  // with them, so that it is the same wherever in its files another hand's commit has since moved it. `triesOf`
  // reads a notice's attempts, oldest first.
  const patchOf = (a, b) => run('git', ['patch-id', '--stable'], { input: git('diff-tree', '-p', '-U0', '--no-renames', '--no-ext-diff', '--no-textconv', a, b).out }).out.split(/\s/)[0] || '';
  const triesOf = (events, n) => events.filter((e) => ((e.t === 'notice' && e.n === n) || (e.t === 'try' && e.of === n)) && e.h);
  const holds = (c, h) => git('merge-base', '--is-ancestor', h, c).status === 0;
  // Which of a notice's attempts commit `c` of the default branch carries, as their places in `tries`: one whose head
  // the tool's own line in its message names; one whose head `c` holds, a merge or a fast-forward of the notice's
  // branch by another hand; one whose change is `c`'s own, the tool's squash, GitHub's, or a copy by another hand.
  // A commit that carries none is no landing of that notice, whatever it does to the item's line.
  const carries = (c, tries) => { const named = x.headOf(c); let patch = null; return tries.map((t, i) => (t.h === named || holds(c, t.h) || (!!t.p && t.p === (patch ??= patchOf(`${c}^`, c))) ? i : -1)).filter((i) => i >= 0); };
  // Where the record's open notice, no landing of it recorded, is on the default branch already, by another hand or
  // from a clone that never finished its cleanup; '' where it is not. It is looked for since the base that notice was
  // first begun on, first parents only, whatever the item's line was marked or unmarked as since, and never in a
  // commit the record holds as a landing: a commit that carries the latest of its attempts to be there, and the
  // oldest such, which is the first to hold that head, or the first of that change: a later commit of the same
  // change, the line held and let go again by hand, is not the notice.
  const landedAs = (B, open) => {
    const all = rec.load().events, tries = triesOf(all, open.n), from = tries[0]?.b || '', taken = new Set(all.filter((e) => e.t === 'landed').map((e) => e.l));
    if (!from || !holds(B, from)) return '';
    const there = lines(git('rev-list', '--first-parent', '--reverse', `${from}..${B}`).out).filter((c) => !taken.has(c)).map((c) => [c, Math.max(-1, ...carries(c, tries))]), latest = Math.max(-1, ...there.map(([, i]) => i));
    return latest < 0 ? '' : there.find(([, i]) => i === latest)[0];
  };
  // Which notice the head `head`, found landed, is: the latest with no landing on record that was attempted from that
  // head, which this clone may not hold, or from a head it is built on: a notice changed on its branch since the tool
  // last saw it, pushed and merged by another hand, is still that notice, and held to its park's words. None where
  // the record holds no such notice, and that landing is then left for the next notice to find.
  const noticeFor = (head) => { const { events } = rec.load(); return events.filter((e) => e.t === 'notice' && !events.some((f) => f.t === 'landed' && f.of === e.n)).reverse().find((e) => triesOf(events, e.n).some((t) => t.h === head || holds(head, t.h))) || null; };
  // A notice's landing, found on the default branch as L, is written to its record once, an answer's with the grant
  // read from L's own message, and told to the drive where it is the park this clone's own state built. Which notice
  // it is, is the one the record already says landed as L; else `found`, which the caller knows by that notice's own
  // head or change. The record's latest is never taken for it: another clone may have begun a later one since, or
  // another hand have merged an earlier. No landing is recorded until the item's line, in L or for the open notice on
  // the default branch since, says where the work is kept as that park has it; an answer may also say nothing, or
  // what its parent said. `head`, where the caller knows it, is the head that landed as L.
  const settle = (L, found, head = '') => {
    const { events: all } = rec.load(), notices = all.filter((e) => e.t === 'notice'), open = notices.at(-1); if (!open) return;
    const said = (r) => keptAt(lineOf(id, r, x.prefix)), keptBy = (e) => ({ work: e.work || '', checkpoint: e.head || '' }), landings = all.filter((e) => e.t === 'landed'), landedOf = (n) => landings.some((e) => e.of === n);
    const ev = notices.find((e) => landings.some((f) => f.of === e.n && f.l === L)) || (found && notices.find((e) => e.n === found.n)) || null;
    const lost = (e, want) => stop(5, `${what} is on origin's ${base} as ${short(L)}, and ${id}'s line there ${e.kind === 'park' ? `does not end with where its unfinished work is kept, as the notice's record has it ("; ${keptLine(want.work, want.checkpoint)}")` : 'says its unfinished work is kept elsewhere than the park before it did'}: no landing of it is recorded, since no clone could tell from ${base} where that work is; the owner puts the line right on ${base}, then land again`);
    if (ev && !landedOf(ev.n)) {
      const park = notices.filter((e) => e.kind === 'park' && e.n <= ev.n).pop(), want = park ? keptBy(park) : null;
      const right = (r) => { const k = said(r); return ev.kind === 'park' ? sameKept(k, want) : !k || sameKept(k, want) || sameKept(k, said(`${L}^`)); };
      if (!right(L) && !(ev === open && right(baseRef))) lost(ev, want || {});
      // The grant is the landed answer's own line, not what the notice said when it was first opened: a check may have had it changed.
      const grant = ev.kind === 'answer' ? Number(git('show', '-s', '--format=%B', L).out.match(/^Further checks: ([1-9]\d?)$/m)?.[1] || 0) : 0;
      rec.add({ t: 'landed', of: ev.n, kind: ev.kind, l: L, ...(grant ? { grant } : {}) }, (evs) => evs.some((e) => e.t === 'landed' && e.of === ev.n)); // once, whichever clone finishes it
    }
    // The drive is told only of the park its own state built: the notice commit it made is the head that landed, or
    // under it where a check had the notice put right. So another clone's park says nothing of this one's, though
    // both keep the same work or none and both are attempts of one notice on the record: its own notice may never
    // have been built, or never have landed, and its question has then not reached the owner. Nor does a park of an
    // item the drive has since taken up again, whose state names no park.
    const after = rec.load().events, at = ev?.kind === 'park' ? after.find((e) => e.t === 'landed' && e.of === ev.n)?.l : '';
    if (at) { const tries = triesOf(after, ev.n), hs = head ? [head] : carries(at, tries).map((i) => tries[i].h); x.notePark((p) => { const k = p[id]; if (k?.cause && k.built && hs.some((h) => h === k.built || holds(h, k.built))) k.notice = { landed: at, work: ev.work || '', head: ev.head || '', at: new Date().toISOString() }; }); }
  };
  // Local default branch updated, the work branch gone here and on origin; only then is the landing done. `head` is the
  // head that landed: this call's own, or, for a landing found already there, the one its commit names or GitHub merged.
  let shut = null; // closes this call's pull request: run once origin's branch is gone at the head that landed, never before
  const cleanup = (L, how, head = H) => {
    ending = null;
    const undone = (pending) => stop(5, `${id} landed as ${short(L)} on origin's ${base}, but the cleanup is not done: ${pending.join('; ')}; land again once that is settled`);
    const seen = () => { const r = git('ls-remote', 'origin', `refs/heads/${branch}`); return r.status ? null : r.out.split('\t')[0].trim(); }; // null: origin did not answer
    const pending = [], there = seen();
    if (there === null) pending.push(`origin's ${branch} could not be read, so it was left`);
    else if (there && there !== head) pending.push(`origin's ${branch} moved after the head that landed and was left${shut ? `, and ${pr.html_url} left open with it` : ''}`);
    else if (there) { const d = git('push', '-q', `--force-with-lease=refs/heads/${branch}:${head}`, 'origin', `:refs/heads/${branch}`); if (d.status && seen() !== '') pending.push(`origin would not delete ${branch}: ${first(d.err)}`); }
    // Origin's side first, and this checkout stays on the work branch until it is done: the call that finishes the
    // cleanup must start from the branch it is to remove, since from the default branch there is nothing to land.
    if (pending.length) undone(pending);
    if (shut) shut();
    fetchBase();
    // A notice's record stays on origin, the landing written to it while this checkout is still on the notice's branch,
    // so a call that fails here is made again; and a drive running here is told the item's work is on origin.
    if (notice) settle(L, noticeFor(head), head);
    // One checkout, from the landed tree straight to origin's default branch: never through the local one's older tree,
    // and over no ignored file, so a file the item stopped tracking and the owner kept as local data is not rewritten.
    let detached = false;
    const mine = git('rev-parse', '-q', '--verify', `refs/heads/${base}`).out.trim();
    if (mine && git('merge-base', '--is-ancestor', mine, baseRef).status !== 0) pending.push(`the local ${base} could not be fast-forwarded to origin's: it holds commits origin's does not`);
    else {
      // --no-track leaves the upstream the branch has and writes none: Git's configuration may be closed to a sandboxed session.
      const co = git('checkout', '-q', '--no-overwrite-ignore', '--no-track', '-B', base, baseRef);
      if (co.status && /checked out at|used by worktree/i.test(co.err)) { const d = git('checkout', '-q', '--no-overwrite-ignore', '--detach', baseRef); if (d.status) pending.push(`this checkout could not leave ${branch}: ${first(d.err)}`); else detached = true; }
      else if (co.status) pending.push(`this checkout could not switch to ${base}: ${first(co.err)}`);
    }
    // The local branch goes only while it is still the head that landed: Git deletes it against that value or not at all.
    if (!pending.length) { if (git('update-ref', '-d', `refs/heads/${branch}`, head).status) pending.push(`the local ${branch} moved after the head that landed and was left`); else git('config', '--remove-section', `branch.${branch}`); }
    if (!notice) { if (both) rec.remove(); record(id, 'notice').remove(); } // an item's landing takes its own record, and any notice's, with it
    if (pending.length) undone(pending);
    try { unlinkSync(join(x.dir, 'pass.json')); } catch { /* none was written here */ }
    say(`${what} landed as ${short(L)} on ${base}${how ? `, ${how}` : ''}; ${detached ? `the local ${base} is checked out in another worktree and was left to it, this one is at origin's ${base}, detached` : `the local ${base} is updated`}, ${branch} is gone`);
    return 0;
  };

  const B = fetchBase(), c = x.close(B);
  git('remote', 'set-head', 'origin', base); // so that check, which may not reach origin, knows the default branch
  if (!c) {
    const L = branch === base ? '' : x.merged(B, H);
    if (L && must('read the landed tree', 'rev-parse', `${L}^{tree}`) !== T) stop(5, unchecked(L));
    if (L) return cleanup(L, 'found already there');
    // Nothing lands from here, so a merge armed on this head is withdrawn as at any other end: a pull request of this
    // branch that the owner retargeted to another branch would otherwise merge it there.
    if (branch !== base) { readArmed(); ending = null; disarmAll(true, `there is nothing to land: this head is already on origin's ${base}`); }
    say(`nothing to land: HEAD is already on origin's ${base}`); return 0;
  }
  const again = `run \`node tools/land.mjs check ${id}${flag}\` again, then land`;
  if (branch === base) stop(2, `the close commit is on ${base} itself, and a landing goes from a work branch: run \`node tools/land.mjs check ${id}\`, which moves it onto one, then land`);
  const there = x.landed(B, c, T);
  if (there) {
    // The head that landed is the one the landing commit names in the tool's own line; or, for a pull request the owner
    // merged on GitHub himself, whose message is GitHub's, the head GitHub merged as that commit. Where neither says,
    // this checkout's head is not taken for it: a commit that changes no file may have been added since, and a branch
    // goes only at the head that landed. It is left, here and on origin, for the owner.
    const head = x.headOf(there) || (github ? prsOf().find((p) => p.merged_at && p.merge_commit_sha === there)?.head?.sha : '') || '';
    if (!head) stop(4, `${id} landed as ${short(there)} on origin's ${base}, by a commit that does not name the head it was built from${github ? ', and no pull request of this branch was merged as it' : ''}: the tool cannot tell that ${branch} holds nothing later, and leaves it here and on origin; the owner deletes it, or says to`);
    return cleanup(there, 'found already there', head);
  }
  readArmed();
  if (git('merge-base', '--is-ancestor', B, 'HEAD').status !== 0) {
    disarmAll();
    stop(3, `origin's ${base} moved, to ${short(B)}, and is not in ${branch}: ${again}; check merges it in and checks the new tree`);
  }
  let pass = null; try { pass = JSON.parse(readFileSync(join(x.dir, 'pass.json'), 'utf8')); } catch { /* none */ }
  if (!pass || pass.id !== id || pass.c !== c.C || pass.h !== H || pass.tree !== T || pass.b !== B || pass.method !== method || pass.gate !== x.gate) stop(2, `there is no pass for this head, tree and base: run \`node tools/land.mjs check ${id}${flag}\` first, then land`);
  say(`${id} — close commit ${short(c.C)} on ${branch}, head ${short(H)}, tree ${short(T)}, base ${base} at ${short(B)}, by ${method === 'merge' ? 'merge commit' : 'squash'}; checked ${pass.at}`);
  // What a landing waits for is declared, never inferred: by GitHub where it holds required checks, else by the
  // profile's line, and the tool does not guess where neither says. Names can be read only where origin is GitHub.
  const waits = x.waits || [];
  if (x.landing !== 'owner' && !required && x.waits === null) stop(4, `the profile does not say what a landing waits for, and ${github ? `GitHub holds no required checks on ${base}` : 'origin is not on GitHub'}, so the tool will not guess and nothing was pushed: the owner adds "- Landing checks: none" to the profile${github ? ', or the names `node tools/land.mjs setup` shows' : ''}, then check and land`);
  if (x.landing !== 'owner' && !github && waits.length) stop(4, `the profile's Landing checks line names ${waits.map((n) => `\`${n}\``).join(', ')}, which can be read only where origin is GitHub, and origin is ${x.host || 'a local path'}, so nothing was pushed: the owner lands ${id}, or the line says none`);
  const crossing = floor(B, H, x.prefix);
  if (crossing.secret) stop(4, SECRET(id, crossing.secret));
  // A pass stands on the run of the gate it names, and only while that run is on record: a later run of that tree, base
  // and command that went red, or was asked for afresh, took the record, and the pass goes with it, whatever run came after.
  // The record is read here, before the waits, and again after them (LAND-REREAD), as near as a read can be to each
  // request that would publish: the arming of a merge, the merge asked for outright where GitHub answers that nothing is
  // left to wait for, and the push. The close's form of the check takes no claim, so a linked worktree that holds the
  // same tree may run the gate again while this landing waits on the second check or on CI: asked for afresh, which
  // removes the record before the gate runs, or begun before the record was written and ending red.
  const kept = gateRecord(x.shared, x.prefix, T, B, x.gate), onRecord = kept.read(), gone = `the gate's run that ${id}'s pass stood on is no longer on record, a later run of the same tree having failed, been cut short, been asked for afresh or replaced it: run \`node tools/land.mjs check ${id}${flag}\` again, then land`;
  if (onRecord?.at !== pass.run?.at || !pass.run?.at) stop(2, gone);
  const stillGreen = () => { if (kept.read()?.at !== pass.run.at) stop(2, gone); };
  const verify = x.verify(H, T, B, base, pass.run); const unchanged = (when) => { x.clean(when); if (must('read HEAD', 'rev-parse', 'HEAD') !== H) stop(2, `the head moved ${when}: ${again}`); };

  // A notice (3.31). The record says what this one is: a notice begun and not yet landed is carried on, its rounds
  // kept; otherwise one that finds the line marked `[!]` on the base is the owner's answer, which needs a parking notice
  // landed on record, and any other parks the item. A parking notice first puts the item's unfinished work on origin:
  // an arming on a pull request of that branch withdrawn and seen gone, every commit the push would publish read for
  // the shape of a credential, then exactly the checkpoint the drive recorded, never forced, and read back.
  if (notice) {
    const why = noticeOnly(id, B, H, x.prefix); if (why) stop(2, ONLY(id, why));
    // One that finds the line marked `[!]` on the base is an answer; any other parks the item. A notice the record holds
    // begun, with no landing recorded, may have landed all the same: by another hand, or from a clone that never
    // finished its cleanup. Where the default branch holds it, known by its own head or change, its landing is recorded
    // first, as that cleanup would have, with its grant, and this is then a notice of its own, with an event of its own,
    // its work put on origin where it parks: no later notice's landing, nor its grant, is written over an earlier one's.
    const it = x.parkOf(), marked = lineOf(id, B, x.prefix)?.mark === '!', kind = marked ? 'answer' : 'park';
    { const o = noticeOf(rec.load().events), L0 = o.open && !o.done ? landedAs(B, o.open) : ''; if (L0) settle(L0, o.open); }
    const { events } = rec.load(), { open, done } = noticeOf(events);
    // What the drive kept: by this clone's state where it parked the item, else by the record of a park begun elsewhere.
    // A notice begun on record and never landed is carried on only while it is the same notice: of this one's kind, and,
    // a park, of the same work; where the drive has since kept other work for the item, this is a new park, and its
    // work goes to origin like any other's.
    const kept = it?.cause ? { work: it.work || '', checkpoint: it.checkpoint || '' } : null, begun = open?.kind === 'park' ? { work: open.work || '', checkpoint: open.head || '' } : null;
    const carried = !!open && !done && open.kind === kind && !(begun && kept && !sameKept(kept, begun)), P = patchOf(B, H);
    const lost = noticeKept(id, B, H, x.prefix, kept || (carried ? begun : null)); if (lost) stop(2, KEPT_WRONG(lost));
    if (!carried) {
      if (marked && !events.some((e) => e.t === 'landed' && e.kind === 'park')) stop(2, `${id} is marked [!] on origin's ${base} and no parking notice of it ${open?.kind === 'park' ? `has landed on record there, the one begun not being on ${base} as it was built` : 'is on record there'}, so this is neither a new park nor an answer to one: nothing was pushed`);
      // A park is landed only where the drive's state still says which commit is the item's unfinished work, a run in
      // progress or not: with no such word the notice would land saying the work is kept, and nothing would have put it on origin.
      if (!marked && !it?.cause) stop(2, `this clone's drive state holds no park of ${id}, so the tool cannot tell which commit is its unfinished work, and nothing was pushed: a notice that parks an item is built by \`node tools/drive.mjs park ${id}\` in a run, and landed from the clone that built it`);
      const event = { ...(marked ? { t: 'notice', n: (open?.n || 0) + 1, kind: 'answer', by: both ? author() : '' } : { t: 'notice', n: (open?.n || 0) + 1, kind: 'park', by: both ? author() : '', cause: it.cause, work: it.work || '', head: it.checkpoint || '' }), h: H, p: P, b: B };
      if (event.kind === 'park' && event.work) {
        const W = event.head, local = git('rev-parse', '-q', '--verify', `refs/heads/${event.work}`).out.trim(); // a local branch that is there must stand at the checkpoint
        if (git('rev-parse', '-q', '--verify', `${W}^{commit}`).status || (local && local !== W)) stop(2, `${event.work} is not at the checkpoint the drive recorded for ${id} (${short(W)}), so nothing was pushed: park it again`);
        const hidden = floor(B, W, x.prefix).secret; if (hidden) stop(4, SECRET(id, hidden));
        if (github) for (const a of all('list the pull requests', `repos/${slug}/pulls?head=${encodeURIComponent(`${slug.split('/')[0]}:${event.work}`)}&state=open`).filter((p) => p.head?.ref === event.work && !!p.head.repo && p.head.repo.id === p.base?.repo?.id && p.state === 'open' && p.auto_merge)) {
          if (git('merge-base', '--is-ancestor', a.head?.sha || '-', W).status !== 0) stop(5, `${a.html_url} is armed to merge a head of ${event.work} that ${id}'s checkpoint is not built on, another writer's: parking cannot be had, and nothing was changed`);
          const d = gh(['pr', 'merge', String(a.number), '--disable-auto', '-R', slug]);
          if (d.status || api('read the pull request', `repos/${slug}/pulls/${a.number}`).auto_merge) stop(5, `GitHub would not withdraw the merge armed on ${a.html_url}, and merges ${id}'s unfinished work once its required checks pass: parking cannot be had; the owner withdraws it`);
          say(`the merge armed on ${a.html_url} is withdrawn: ${id} is parked`);
        }
        const p = git('push', '-q', 'origin', `${W}:refs/heads/${event.work}`);
        if (p.status) stop(5, `origin would not take ${event.work}, where ${id}'s unfinished work is kept (${first(p.err)}): parking cannot be had, and the tool never forces a push`);
        const back = git('ls-remote', 'origin', `refs/heads/${event.work}`);
        if (back.status || back.out.split('\t')[0].trim() !== W) stop(5, `origin's ${event.work} is not at ${id}'s checkpoint ${short(W)} after the push: parking cannot be had`);
        say(`${id}'s unfinished work is on origin's ${event.work} at ${short(W)}`);
      }
      rec.add(event, (ev) => { const o = noticeOf(ev); return !!o.open && !o.done && o.open.kind === event.kind && (o.open.work || '') === (event.work || '') && (o.open.head || '') === (event.head || ''); }); // another clone landing the same notice opened it first
    }
    // This attempt's own head and change are on the record, under the notice it carries on or the one just begun,
    // before anything of it reaches origin: whoever lands it, and whether or not its cleanup is ever finished, the
    // commit it lands as is known for this notice's.
    { const cur = rec.load().events, now = noticeOf(cur).open, named = (evs) => triesOf(evs, now.n).some((t) => t.h === H && (t.p || '') === P); if (!named(cur)) rec.add({ t: 'try', of: now.n, h: H, p: P, b: B }, named); }
  }

  // From here the remote is written: the branch, its pull request, the statuses, the record of the second check. The
  // arming is read once more, as near the push as a read can be, and a head on origin that this one is not built on
  // refuses before anything changes: the tool never forces a push, and never takes another writer's arming with it.
  const ahead = `origin's ${branch} holds commits this checkout's does not, and the tool never forces a push, so nothing was changed: fetch it, then check and land from a head that holds them`;
  // And a pull request of this branch that is armed to merge into another branch, as one the owner retargeted between
  // two calls would be, is not fed a head: its arming is withdrawn like any other, and the owner is told.
  readArmed();
  const stray = live.find((p) => p.base?.ref !== base);
  if (disarmAll()) stop(2, ahead);
  if (stray) { disarmAll(true, `it goes into ${stray.base?.ref}, not ${base}`); stop(4, `pull request ${stray.html_url} goes into ${stray.base?.ref}, not ${base}, and was armed to merge there: the arming is withdrawn and nothing was pushed; the owner puts it back, or lands it himself`); }
  unchanged('before its branch was pushed');
  {
    const p = git('push', '-q', 'origin', `${H}:refs/heads/${branch}`);
    if (p.status && /\((?:non-fast-forward|fetch first)\)/i.test(p.err)) stop(2, ahead); // Git's word for a push from behind; a hook's refusal is a failure
    if (p.status) stop(5, `origin would not take ${branch}: ${first(p.err)}`);
  }
  if (github) {
    pr = findPr();
    if (pr && pr.state !== 'open' && pr.head?.sha !== H) pr = null; // an older, closed pull request of the same branch name
    if (pr?.merged_at) stop(5, `pull request ${pr.html_url} is merged, but origin's ${base} does not hold tree ${short(T)} under this title: GitHub merged a tree the checks did not run on; run the gate on ${base} now`);
    if (pr && pr.state !== 'open') stop(4, `pull request ${pr.html_url} was closed without landing: the owner reopens it, or says to land again`);
    if (!pr) pr = api('open the pull request', `repos/${slug}/pulls`, { method: 'POST', fields: { title: c.title, head: branch, base, body: c.body } });
    say(`pull request ${pr.html_url} is open`);
  }
  if (x.landing === 'owner') stop(4, `the Landing line is owner-operated: ${id} is checked and pushed${pr ? `, and ${pr.html_url} is open,` : ''} for the owner to land`);
  if (github) status(H, STATUS_LANDING, crossing.paths.length ? 'failure' : 'success', crossing.paths.length ? 'the floor is crossed: the owner lands this' : `gate, checker and commit check green on tree ${short(T)}; no floor crossing`);

  let approval = null, name = '', stillApproved = () => {};
  if (both) {
    const by = author(), reviewer = by === 'claude' ? 'codex' : 'claude', want = x.models[reviewer] || '', effort = reviewer === 'codex' ? x.models.effort || '' : '';
    const called = (model) => `${reviewer === 'codex' ? 'Codex' : 'Claude'}${model ? ` ${model}` : ''}${effort ? ` at ${effort} effort` : ''}`, posted = (ok, text) => { if (github) status(H, STATUS_CHECKED, ok ? 'success' : 'failure', text); };
    const floored = (report, answered) => stop(4, `the second check by ${name} approves ${id} but ${answered ? 'says it crosses the floor' : 'did not answer whether it crosses the floor'} (${report}): the owner lands it${pr ? ` from ${pr.html_url}` : ''}`);
    // A round is spent unless it was given back or ended in a plain approval; with the last of them spent, a call says
    // at once that the item is parked, and asks for no further fix that no round is left to check.
    // An answer notice on record may grant the item's own landing further rounds (3.31): its seven and those.
    const ROUNDS = SEVEN + (notice ? 0 : [...new Map(record(id, 'notice').load().events.filter((e) => e.t === 'landed' && e.kind === 'answer').map((e) => [e.of, e.grant || 0])).values()].reduce((n, g) => n + g, 0)); // each answer's grant once, however often its landing was written
    const parks = notice ? `${ROUNDS} rounds of the second check have ended without an approval of ${what}: the run ends, and the owner reads the reports and lands the notice himself${pr ? `, from ${pr.html_url}` : ''}; put right after this, it is still his to land, its rounds spent`
      : `${ROUNDS} rounds of the second check have ended without an approval of ${id}: park it with a [!] line and its question for the owner, who grants further checks in his answer, by a line "Further checks: <n>", from 1 to 99, in the message of the notice that records it, or lands ${id} himself`;
    const spentIn = (events) => (r) => { const d = events.find((e) => (e.t === 'verdict' || e.t === 'release') && e.n === r.n); return !d || (d.t === 'verdict' && !(d.verdict === 'approve' && d.floor === 'no')); };
    // The rounds that count. A notice's are its own, those reserved since its own event on the record: a park that
    // spent its seven leaves the owner's answer seven of its own, and a notice carried on keeps the ones it has spent.
    const counted = (events) => events.slice(notice ? Math.max(0, events.lastIndexOf(noticeOf(events).open)) : 0).filter((e) => e.t === 'reserve');
    const asks = (nth, where, over) => { const said = `the second check by ${name} asks for changes to ${id} (round ${nth} of ${ROUNDS}; its report is ${where})`; return over ? stop(4, `${said}, and ${parks}`) : stop(2, `${said}: ${notice ? 'put the notice right on its branch, then check and land it with --notice' : 'fix, close again, then check and land'}`); };
    name = called(want);
    const key = createHash('sha256').update(JSON.stringify([id, B, H, T, method, c.message(x.verify(H, T, B, base))])).digest('hex').slice(0, 16);
    // The verdict that stands on origin's record for this very head, tree, base and message, whichever clone asked for it;
    // it is not asked for again. A revise comes first, then an approval that flagged the floor, then a plain approval,
    // whatever their order: two clones that raced cannot land on the kinder of two answers. What the verdict's own call
    // may have failed to deliver is delivered again: the status, and the report where it is here, a refusal's findings
    // and, once in a call that reuses it, an approval's, whose limits are the session's to record. `fresh` is the round
    // this call has just recorded, whose findings it has already printed; `hold` leaves a plain approval unread while a
    // round of this checkout's own is still to be read, and never a refusal.
    const standing = (events, { fresh = 0, again = false, hold = false } = {}) => {
      const sameKey = events.filter((e) => e.t === 'verdict' && e.key === key), approved = sameKey.filter((e) => e.verdict === 'approve');
      const asked = sameKey.filter((e) => e.verdict === 'revise').pop(), flagged = approved.filter((e) => e.floor !== 'no').pop(), said = asked || flagged || approved.pop();
      if (!said || (hold && said !== asked && said !== flagged)) return null;
      name = said.name || name; const at = said.round || said.n, report = round(x.dir, said.n).report, mine = said.n === fresh, here = existsSync(report) ? readFileSync(report, 'utf8').trim() : '';
      if (said === asked) {
        if (here && !mine) console.log(here);
        posted(false, `${name}: revise, round ${at} of ${ROUNDS}`); asks(at, here ? `above and in ${report}` : 'in the clone that ran it', counted(events).filter(spentIn(events)).length >= ROUNDS);
      }
      if (here && !mine && !again) { console.log(here); say(LIMITS); }
      if (said === flagged) { posted(false, `${name}: approve, round ${at} of ${ROUNDS}; floor flagged or not answered`); floored(report, !!said.floor); }
      if (!again) { posted(true, `${name}: approve, round ${at} of ${ROUNDS}`); say(mine ? `the second check by ${name}: approve, round ${at} of ${ROUNDS}` : `the second check by ${name} already approved this head and tree, round ${at}`); }
      return { round: at, of: ROUNDS };
    };
    stillApproved = () => { if (!standing(rec.load().events, { again: true })) stop(5, `${id}'s landing record on origin no longer holds the approval this landing read: land again`); };
    for (let tries = 0, fresh = 0; !approval; tries++) {
      if (tries > 5) stop(5, `${id}'s landing record on origin keeps changing under this landing: land again`);
      let { tip, events } = rec.load();
      const open = notice ? noticeOf(events).open : events.find((e) => e.t === 'open'); // a notice's own event names who made it
      if (!open) { rec.append(tip, { t: 'open', v: 1, id, c: c.C, by }); continue; }
      if (open.by !== by) stop(2, `${id}'s landing was begun by ${open.by}, and ${by} cannot carry it on: the model that did the work is never its own second check; the owner removes the record (${rec.reset}) to begin again`);
      const done = (n) => events.find((e) => (e.t === 'verdict' || e.t === 'release') && e.n === n), reserves = events.filter((e) => e.t === 'reserve'), own = counted(events), isSpent = spentIn(events), spent = own.filter(isSpent).length;
      // A round this checkout started for this very head, and has not recorded, is read: a call cut short lost nothing.
      // It is read before an approval on the record is reused: its answer may be the revise another clone's approval lacks.
      // A refusal on the record waits for nothing.
      const mine = reserves.find((r) => !done(r.n) && r.key === key && existsSync(round(x.dir, r.n).pid));
      if ((approval = standing(events, { fresh, hold: !!mine }))) break;
      // Every round but a plain approval is spent: a revise, no verdict, a floor flagged, and one begun and never reported.
      if (!mine && spent >= ROUNDS) stop(4, parks);
      const n = mine ? mine.n : Math.max(0, ...reserves.map((r) => r.n)) + 1, nth = mine ? own.filter((r) => r.n <= n && isSpent(r)).length : spent + 1;
      if (!mine) {
        // CI that has already failed on this head refuses it before a round is reserved: no answer of the reviewer's
        // could land the head, so none is asked for. A check still running holds no reviewer back and is waited for below;
        // a merge armed on the head is withdrawn at this read as at any that finds one running, before the reviewer starts.
        if (github) {
          const s = ci(H, waits); if (s.failed) stop(2, `CI failed on the head of ${id}: ${s.failed}`);
          if (s.waiting) { readArmed(); ending = null; disarmAll(true, `CI has not passed on this head (${s.waiting})`); ending = atEnd; }
        }
        tip = rec.append(tip, { t: 'reserve', n, key, b: B, h: H, tree: T }); if (!tip) continue;
        if (nth === 1) x.sizeWarn(B, T);
        startReview(reviewer, want, effort, brief(id, { B, H, T, method, prefix: x.prefix, notice, message: c.message(verify), round: nth, of: ROUNDS }), x.dir, n);
        say(`the second check by ${name}, round ${nth} of ${ROUNDS}, has started`);
      }
      let r; while (!(r = readReview(x.dir, n))) { if (Date.now() >= deadline) stop(3, `the second check by ${name}, round ${nth} of ${ROUNDS}, is still running: land again to read its verdict`); pause(); }
      // The model the rules file names is the one that must have answered, at the effort it names if it names one. Codex
      // says what it ran, and saying nothing is no answer; Claude Code does not say, so there the name asked for is all there is.
      if (!r.missing && !r.silent && want && reviewer === 'codex' && r.model !== want) r = { silent: true, why: r.model ? `it ran ${r.model}, not ${want} as the rules file's Second model line asks` : `it did not say which model it ran, and the rules file's Second model line asks for ${want}` };
      else if (!r.missing && !r.silent && effort && r.effort !== effort) r = { silent: true, why: r.effort ? `it reasoned at ${r.effort} effort, not ${effort} as the rules file's Second model line asks` : `it did not say what effort it reasoned at, and the rules file's Second model line asks for ${effort}` };
      if (r.missing || r.silent) { rec.add({ t: 'release', n }); forget(x.dir, n); stop(5, r.missing ? `the second model's client, ${reviewer}, is not on this machine's PATH, so ${id} cannot be checked: nothing weaker is tried` : `the second model's client, ${reviewer}, failed before any verdict (${r.why}), so ${id} is not checked and no round was spent: nothing weaker is tried`); }
      name = called(r.model || want);
      rec.add({ t: 'verdict', n, round: nth, key, verdict: r.verdict || 'none', floor: r.floor, name }); forget(x.dir, n);
      if (r.out.trim()) console.log(r.out.trim()); // the report first, an approval's too, which may name limits: no failure after this loses the findings
      if (r.verdict === 'approve') say(LIMITS); // said for an approval that flags the floor too, which the owner lands
      if (!r.verdict) { posted(false, `${name}: no verdict, round ${nth} of ${ROUNDS}`); const said = `the second check by ${name} gave no usable verdict (round ${nth} of ${ROUNDS}, spent; ${r.report})`; if (nth >= ROUNDS) stop(4, `${said}, and ${parks}`); stop(5, `${said}: land again`); }
      // The record is read again before this verdict is acted on: another clone's, recorded for the same head while this
      // reviewer ran, takes its place in the order above.
      fresh = n; tries = 0;
    }
    unchanged('while the second check ran');
  }
  if (crossing.paths.length) stop(4, `${id} changes ${crossing.paths.slice(0, 4).join(', ')}${crossing.paths.length > 4 ? ` and ${crossing.paths.length - 4} more` : ''}, which only the owner lands: it is checked${pr ? ` and ${pr.html_url} is open for him` : ' and waits on its branch'}`);
  const M = c.costed(x.cost(B, T, { round: approval?.round || 0, name: both ? name : '', run: onRecord.secs !== undefined ? { ...pass.run, secs: onRecord.secs } : pass.run }), verify, ...(both ? [`Checked: ${name} — approve — round ${approval.round} of ${approval.of}, started by tools/land.mjs, on head ${short(H)}, tree ${short(T)}`] : []));

  // CI on the head, on every GitHub route: what the profile declares, and whatever else has reported there, a check
  // GitHub does not require among it, which still holds the landing while red or running.
  if (github) {
    let s;
    for (;;) {
      s = ci(H, waits);
      if (s.failed) stop(2, `CI failed on the head of ${id}: ${s.failed}`);
      if (!s.waiting) break;
      // A merge armed on this head would have GitHub land it once its own required checks passed, whatever else is
      // still running: it is read for and withdrawn at every such read, before any wait, since another clone may arm
      // the head between two of them, and armed again below only once nothing that has reported is left running. A
      // withdrawal GitHub refuses ends the call there.
      readArmed(); ending = null; disarmAll(true, `CI has not passed on this head (${s.waiting})`); ending = atEnd;
      if (Date.now() >= deadline) stop(3, `CI has not passed on the head of ${id} (${s.waiting}): land again to carry on`);
      pause();
    }
    // A declaration of none, where checks did report: said, since the next landing would not wait for one that had not yet.
    say(!s.seen.length ? `no check is declared for the tool to wait for and none has reported on this head: ${pass.run?.reused ? 'the recorded run of the gate that check stood on' : 'the gate that check ran'} is the gate`
      : waits.length || required ? 'CI passed on the head'
        : `CI passed on the head; the profile declares none of what reported there (${s.seen.map((n) => `\`${n}\``).join(', ')}), so no landing waits for it: the owner names in the Landing checks line any check every landing must pass`);
  }
  stillApproved(); // the record once more, after the wait: a revise another clone recorded meanwhile still refuses the head
  // The pull request once more too, after the waits and before anything is armed or pushed: still open, and still this
  // branch into this base. One the owner closed is not landed; one he retargeted would have GitHub merge the head into
  // a branch no check of this landing ran for, under a protection the tool never read.
  const elsewhere = (p) => `pull request ${pr.html_url} now goes into ${p.base?.ref}, not ${base}`, owners = 'so nothing landed: the owner puts it back, or lands it himself';
  const still = () => {
    const p = api('read the pull request', `repos/${slug}/pulls/${pr.number}`);
    if (p.state !== 'open' && !p.merged) stop(4, `pull request ${pr.html_url} was closed while ${id} waited, so nothing landed: the owner reopens it, or says to land again`);
    if (!p.merged && p.base?.ref !== base) stop(4, `${elsewhere(p)}, ${owners}`);
    return p;
  };
  // GitHub holds strict required checks: the tool arms the merge and GitHub merges, on this head and with this message.
  if (github && required) {
    if (!strict) stop(4, `origin's ${base} requires checks, but not, as far as the tool can read, that a branch be up to date before it merges, so GitHub could merge a tree no check ran on: ${id} is checked and ${pr.html_url} is open; the owner makes the protection strict (node tools/land.mjs setup shows it) or lands it himself`);
    const [, ...mb] = M.replace(/\n+$/, '').split('\n'), args = ['pr', 'merge', String(pr.number), method === 'merge' ? '--merge' : '--squash', '--match-head-commit', H, '--subject', c.title, '--body', mb.join('\n').trim(), '-R', slug];
    if (!still().merged) { // one GitHub merged meanwhile, on another clone's arming, is read below as any other merge
      stillGreen(); // this call's last read of the record where it arms: one removed after it, while the request is made included, does not by itself withdraw the merge
      let a = gh([...args, '--auto']);
      if (a.status && /clean status/i.test(a.err + a.out)) { stillGreen(); a = gh(args); } // every requirement already met: GitHub merges now, and nothing is yet armed, so the record is read once more
      if (a.status) stop(5, `GitHub would not arm the merge of ${pr.html_url}: ${first(a.err || a.out)}; nothing weaker is tried`);
    }
    ending = null; // armed by this call, on this head, with every condition met: what follows only watches it
    for (;;) {
      const p = api('read the pull request', `repos/${slug}/pulls/${pr.number}`);
      // Retargeted while armed: GitHub would merge the head into the other branch, or has. Its arming is withdrawn; a
      // merge already made there is on a branch no check of this landing ran for, and nothing is cleaned up.
      if (p.base?.ref !== base) {
        if (p.merged) stop(5, `GitHub merged ${pr.html_url} into ${p.base?.ref}, where it was retargeted while armed, and not into ${base}: ${id} is on a branch its checks did not run for, and nothing was cleaned up; the owner puts that right`);
        if (p.auto_merge) { armed = p; disarm(true, `it now goes into ${p.base?.ref}, not ${base}`); }
        stop(4, `${elsewhere(p)}, ${owners}`);
      }
      if (p.merged) {
        const L = p.merge_commit_sha; fetchBase();
        if (must('read the landed tree', 'rev-parse', `${L}^{tree}`) !== T) stop(5, unchecked(L));
        return cleanup(L, 'merged by GitHub once its required checks passed');
      }
      if (p.state !== 'open') stop(5, `pull request ${pr.html_url} was closed before GitHub merged it`);
      if (Date.now() >= deadline) stop(3, `the merge of ${pr.html_url} is armed and GitHub merges it when its required checks pass: land again to finish`);
      pause();
    }
  }
  // Otherwise the tool holds the conditions, and makes one push of what was checked. What GitHub's own merge asks at
  // that moment, the tool asks: the pull request still open, and the branch on origin still the head that was checked.
  unchanged('before the push');
  if (github && still().merged) stop(3, `GitHub merged ${pr.html_url} while ${id} waited: land again, which finds it and finishes`);
  { const r = git('ls-remote', 'origin', `refs/heads/${branch}`), at = r.status ? null : r.out.split('\t')[0].trim();
    if (at === null) stop(5, `origin's ${branch} cannot be read: ${first(r.err)}; nothing weaker is tried`);
    if (at !== H) stop(2, `origin's ${branch} is no longer the head that was checked (${at ? `it is at ${short(at)}` : 'it is gone'}), so nothing landed: fetch it, then check and land from the head it holds, or land again to push this one`); }
  const L = x.build(c, M, T, B, H);
  x.checker(['--commit', L], 'the commit check fails on the landing commit');
  stillGreen();
  const p = git('push', '-q', 'origin', `${L}:refs/heads/${base}`);
  if (p.status && /rejected|non-fast-forward|fetch first/i.test(p.err) && fetchBase() !== B) stop(3, `origin's ${base} moved before the push, which Git refused: ${again}`);
  if (p.status) stop(5, `origin would not take the landing on ${base}: ${first(p.err)}${github ? `; if ${base} is protected without required checks, the owner lands, or runs the tool's setup` : ''}`);
  if (github && method === 'squash') {
    // Closed by no merge, and only after the branch's deletion, which Git makes at the head that landed or not at all:
    // a head another writer pushed meanwhile keeps its branch and its pull request, open.
    api('comment on the pull request', `repos/${slug}/issues/${pr.number}/comments`, { method: 'POST', fields: { body: `Landed on \`${base}\` as ${L} by squash of head ${H} (tools/land.mjs). The landing commit was built on the base the checks ran on and pushed as it was checked, so no merge shows here: the tool closes this pull request once its branch, still at that head, is gone.` } });
    // GitHub may have closed it itself once its branch was gone, and then refuses to: its state is read after a
    // refusal, and only one read as closed lets the cleanup go on. Any other answer stops here and names the refusal.
    shut = () => {
      const at = `repos/${slug}/pulls/${pr.number}`, fields = { state: 'closed' };
      const refusal = api('close the pull request', at, { method: 'PATCH', fields, quiet: true })?.failed;
      if (!refusal) return;
      const now = api(`read the pull request it would not close (${refusal})`, at, { quiet: true });
      if (now?.state !== 'closed') {
        stop(5, `GitHub would not close the pull request: ${refusal}; nothing weaker is tried`);
      }
      say(`pull request ${pr.html_url} is closed already`);
    };
  }
  return cleanup(L, `by ${method === 'merge' ? 'merge commit' : 'squash'}, built on the base it was checked on${github ? `; GitHub holds no required checks on ${base}, so the tool held them (node tools/land.mjs setup shows what GitHub would take)` : ''}`);
}

// ---- setup: what GitHub would hold, printed; applied only when told
function setup() {
  top = must('find the repository', 'rev-parse', '--show-toplevel');
  const o = originOf(true);
  if (!onGitHub(o.site)) stop(2, 'origin is not on GitHub: there is nothing to set up there and no check the tool could read, so the profile\'s line is "- Landing checks: none", the owner\'s to write');
  slug = o.slug; ghHost = o.site;
  // The one line, still holding the template's placeholder, is one intake has yet to write: setup, which lands nothing
  // and is where intake learns the names, reads it as not yet said; check and land refuse it as any other malformed
  // line, and setup refuses a placeholder left beside a second line, which says two things.
  const profile = read('project/profile.md'), both = /claude/i.test(field(profile, 'Harness')) && /codex/i.test(field(profile, 'Harness')), said = landingChecks(profile);
  const waits = said === false && fieldLines(profile, 'Landing checks').length === 1 && /^\{[^{}]*\}$/.test(field(profile, 'Landing checks')) ? null : said;
  if (waits === false) stop(2, CHECKS_LINE);
  const repo = api('read the repository', `repos/${slug}`), base = repo.default_branch, did = opt.apply ? 'set' : 'would set';
  const want = { allow_auto_merge: true, allow_squash_merge: true, allow_rebase_merge: false, squash_merge_commit_title: 'PR_TITLE', squash_merge_commit_message: 'PR_BODY', delete_branch_on_merge: true };
  const change = Object.entries(want).filter(([k, v]) => repo[k] !== v);
  for (const [k, v] of change) say(`${did} ${k}: ${JSON.stringify(repo[k] ?? null)} → ${JSON.stringify(v)}`);
  if (!change.length) say('the repository\'s merge settings are already as the landing wants them');
  if (opt.apply && change.length) { const r = api('change the repository\'s settings', `repos/${slug}`, { method: 'PATCH', fields: Object.fromEntries(change), quiet: true }); if (r.failed) say(`GitHub refuses the merge settings: ${r.failed}`); }
  // What a landing waits for is the profile's to say. Where it says nothing yet, what passed on the default branch's
  // head is shown as the line the owner might write: a suggestion for him, never read by a landing and never asked of
  // GitHub, since a check that reports on no pull request (a deployment's, say) would hold every one for ever. GitHub is
  // asked to require the profile's own names alone, so the profile and the protection say one thing; and protection is
  // asked for only with --protect, since a workflow or a script it runs may push to the default branch, which protection
  // would refuse, and the tool reads only a workflow file's own text.
  const passed = () => [...new Set([...all('list the check runs', `repos/${slug}/commits/${seg(base)}/check-runs`, 'check_runs').filter((c) => c.conclusion === 'success').map((c) => c.name),
    ...all('read the commit statuses', `repos/${slug}/commits/${seg(base)}/status`, 'statuses').filter((s) => s.state === 'success' && !LANDING_STATUSES.includes(s.context)).map((s) => s.context)])];
  const names = waits || passed(), tick = (n) => `\`${n}\``, line = `- Landing checks: ${names.map(tick).join(', ') || 'none'}`;
  say(waits ? `the profile says what a landing waits for: ${line}` : `the profile does not say what a landing waits for, which it must wherever GitHub holds no required checks on ${base}. What passed on ${base}'s head suggests this line, the owner's to write and to change where it is not so, since a check that never reports on a pull request's head would hold every landing: ${line}`);
  const pushers = git('ls-tree', '-r', '-z', '--name-only', `origin/${base}`, '--', '.github/workflows/').out.split('\0').filter(Boolean).filter((f) => /\bgit\s+push\b/.test(git('show', `origin/${base}:${f}`).out));
  if (pushers.length) say(`${pushers.join(', ')} pushes from a workflow: protection on ${base} would refuse that push${opt.protect ? '' : '; change the workflow first'}`);
  if (!waits) {
    say('protection is left out: GitHub is asked to require only the checks the profile\'s line names, and the profile names none yet');
    if (!opt.apply) say('nothing was changed: run it again with --apply, on the owner\'s word for this repository');
    return 0;
  }
  const contexts = [...waits, ...(both ? [STATUS_CHECKED] : [])], asking = opt.apply && opt.protect;
  say(`${base}'s required checks ${asking ? 'asked for' : 'would be'}: ${contexts.map(tick).join(', ') || 'none'} (the profile's line${both ? ', and the second model\'s status' : ''}); strict, administrators included, no force push, no deletion, no review required`);
  if (!contexts.length) say(`there is no check to require, so protection would hold nothing: ${base} is left unprotected and the tool holds the conditions itself`);
  else if (!opt.protect) say(`protection is left out unless --protect is given, on the owner's word once no workflow, and no script one runs, pushes to ${base}: the tool reads a workflow file's own text for \`git push\`, never a script it calls`);
  else if (opt.apply) {
    const input = JSON.stringify({ required_status_checks: { strict: true, contexts }, enforce_admins: true, required_pull_request_reviews: null, restrictions: null, allow_force_pushes: false, allow_deletions: false });
    const r = gh(['api', '-X', 'PUT', `repos/${slug}/branches/${seg(base)}/protection`, '--input', '-'], { input });
    if (r.status) say(/upgrade|403/i.test(r.err + r.out) ? `GitHub refuses branch protection on this repository's plan (${first(r.err || r.out)}): nothing changes there, and the tool holds the conditions itself` : `GitHub refuses the protection: ${first(r.err || r.out)}`);
    else say(`${base} is protected: GitHub now holds the conditions and merges an armed pull request itself`);
  }
  if (!opt.apply) say('nothing was changed: run it again with --apply, on the owner\'s word for this repository');
  return 0;
}

try {
  const [command, id] = words, two = words.length === 2;
  if ((opt.fresh || opt.staged) && command !== 'check') stop(2, USAGE); // the two flags are check's alone: a landing asked for with either would publish on the stored pass
  if (command === '__review' && words.length >= 5) { top = words[4]; process.exit(runReview(words[1], Number(words[2]), words[3], words[5] || '', words[6] || '')); }
  process.exitCode = command === 'check' && two ? (opt.staged ? gateStep(id) : check(id)) : command === 'land' && two ? land(id) : command === 'setup' && words.length === 1 ? setup() : stop(2, USAGE);
} catch (e) {
  if (!(e instanceof Stop)) throw e;
  if (ending) ending(e);
  console.error(e.message === USAGE ? USAGE : `land: ${e.message}`);
  process.exitCode = e.code;
}
