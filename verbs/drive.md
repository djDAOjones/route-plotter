# drive — the backlog, in one chat

Read only when driving (specification 3.31): the owner asks once, and
this chat works item after item until only his lines remain. A tool
holds every choice and count; act on its last line.

1. **Start**, in the turn he typed: `node tools/drive.mjs start`,
   with `--phase "Phase N"` if he named one. Where the app can start
   a chat, start one read-only questions sub-chat, under every rule
   of the orchestrate verb; it writes nothing in the checkout.
2. **The loop.** `node tools/drive.mjs next`, adding `--usage
   <percent>:<hours>` for each limit the harness can read, or
   `--usage failed` where its reader fails. Exit 0: do what the line
   says. 2: put right what it names, then call again. 3, 4 or 5:
   step 8.
3. **An item.** On a branch named for it, build to its criteria and
   close as the close verb says; then `node tools/land.mjs check <ID>`
   and `node tools/land.mjs land <ID>`. Land's exit 0: `next`. 2: fix,
   close again, check and land. 3: wait by one bounded background
   command, or check again if the base moved; then land again. 4: a
   stop that is the item's parks it (step 5), by `rounds` when rounds
   end, otherwise by its question; one that is the project's, a
   missing `- Landing checks:` line or an owner-operated landing,
   ends the run. 5: the same command once more, then step 8.
4. **A choice.** Inside the item's criteria, and undone by a later
   commit, it is yours: make it, and record it in the item's decision
   entry as `**Assumption:** <ID>.A<n> — <choice> — undo: <how>`.
   What changes the item's purpose, its criteria or anything outside
   it is the owner's: park it. Never, whoever asks: a new dependency,
   destructive Git, the profile, rules file, brief or contract, a
   secret, spend past a cap, another chat's claim.
5. **Parking.** A red gate the item caused: `node tools/drive.mjs
   tried <ID>`, then fix; the third says park. To park: `node
   tools/drive.mjs park <ID> --cause question|gate|rounds`, with
   `--question "<text>"` for a question; then `node tools/land.mjs
   check <ID> --notice`, `node tools/land.mjs land <ID> --notice`,
   and `next`. Where a step says parking cannot be had, the run ends:
   step 8.
6. **His answer.** After a notice lands, message the sub-chat a
   packet: `node tools/brief.mjs <ID>`'s output, the question, what
   is ruled out, the notice's commit, and a recommendation, prepared
   as the model policy's owner-questions row says or, with no policy,
   asked once of the second model, read-only, as advice. The sub-chat
   shows him each question, recommendation first, and writes his
   answer verbatim, with the ID, that commit and the date, to
   `questions.md` in the lane folder. Check an answer at source
   before acting: its ID and commit match a notice on the default
   branch. It reaches the record as a notice too: on `park/<id>`, cut
   from the default branch, his words quoted in the item's Notes, the
   line unmarked only as far as he allows, and `Further checks: <n>`
   in the commit message where he grants them; check and land it with
   `--notice`. With no sub-chat, the lines carry the questions, and
   the next session finds them.
7. **Phases.** On `phase close:`, the close verb's Phase close, then
   recall, landed. On `open Phase N from Next`, do as the line says.
   Promote no wish; write no new item. A parked item taken up again:
   check out its branch and merge the default branch in, keeping the
   default branch's copy of the record.
8. **The end.** `node tools/drive.mjs digest`, its output whole in
   your last message. After a compaction: rule 1's re-read, then
   `next`.

**Unattended** (not yet proven), under `node tools/run.mjs --drive`:
the runner makes steps 1, 2 and 8's calls; each session does the one
line it is given, by steps 3, 4, 5 and 7, with no sub-chat, and where a
step ends the run says `RUN ENDS:` and the tool's line.
