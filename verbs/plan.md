# plan — a review into a phase

Runs when the owner asks for a plan, at a phase close, or when the
backlog's Current milestone is empty. Writes the artefact the long
stream found most cited: a phase with an itemised list and a stated
direction.

1. **Read**, in the harness's plan mode where it has one: the rule-1
   set, the whole backlog and the full brief; a whole decision entry
   only where its Decision line does not answer, the code only where
   the brief or the owner points.
2. **Review** against the brief and the adopted standards for what is
   broken, missing or short of a rule that bites; one line per
   finding, with its evidence (file and line, or the standard's rule).
3. **Propose** one phase: a name, a direction sentence (why this
   phase, why now), and its items as backlog lines with IDs, ordered,
   under `### Phase N — name` in `## Current`. Items that do not fit
   go to `## Next` or `## Icebox` with the reason in the line. Anything
   the owner must decide gets the `[!]` mark. Where the project keeps
   a model policy, each title ends, before `— since`, with the opening
   words of the policy row its work opens with, enough to name one:
   `— step: Scoping`, `— step: Routine build`. An item with criteria or
   context worth keeping gets a file under `project/items/`, named by
   its ID, to the schema in `project/items/_schema.md`; a line that came from the wish-list is
   promoted here or retired, never both places: the item takes its
   own name, and the commit body or the PLAN entry traces the wish as
   "ORIGIN.N — promoted to ITEM-ID — reason". A line that exists
   because a decision entry deferred something carries
   "— (from: ID, YYYY-MM-DD)", which is rule 5 satisfied in the
   backlog rather than the wish-list.
4. **Record** the direction as one decision entry (ID `PLAN-N`) whose
   `**Items:**` line lists every phase item ID, comma-separated, and
   whose Rationale names the review findings the phase answers and the ones
   it defers. Deferred findings are lines, per rule 5. A later PLAN-N
   entry that changes the list gives the whole list and supersedes the
   earlier; one without Items changes no membership.
5. **Generate the view** with `node tools/view.mjs`. The owner signs
   off by starting the first item, or by an existing instruction to
   plan and execute. Otherwise stop for that direction. For authorised
   execution, follow "Step 5 — Execute the phase" below. Write the plan
   so another harness could execute from the record alone.

## Step 5 — Execute the phase

When the owner authorises execution, the session drives: it reads
`verbs/drive.md`, then and only then, and runs the backlog in this
chat as that verb says, item after item, each closed as the close
verb says and landed, until only the owner's lines remain. A plan he
asks for is still confirmed by him first, and built when he asks.

A session the runner started does not drive, and lands nothing: it
runs the phase's items in order on the branch it was started on,
closing each as the close verb says, to the phase close or to the
first line that needs the owner. An owner-started runner,
`node tools/run.mjs`, may carry the run across sessions: it starts
each next session only from a close whose one Session-end line is
continue, or once as a retry after a session that ended without a
valid close, and stops at the first line that needs the owner.

The exception is a runner he started with `--drive`, an unattended
drive of the one phase he named. The runner calls the drive tool;
each fresh session does the one line it is given as the drive verb
says, landing the item or parking it by a notice, and the run goes on
past a park. The run's budget of sessions, hours and dollars stands
in for the drive's usage pause, and the landing's floor is unchanged.
