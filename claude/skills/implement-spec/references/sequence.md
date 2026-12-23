# Build in sequence

One subagent builds all the tickets in this checkout, with no worktrees. `<integration>` is the root of this checkout, and `<dir>` is `.tmp/implement-spec/<slug>`.

1. Record `<start>` from `git branch --show-current`. When it prints nothing, `<start>` is `--detach <base>`.
2. Run `git switch -c spec/<slug> <base>`.
3. Start one implementation subagent with this prompt:

```text
Work in <absolute path of <integration>>, on the branch spec/<slug>. Do not switch branches.
Build the tickets below in order. For each one, use the dotagents:implement skill. The caller reviews, so skip the review step.
Install the dependencies of the repository when they are missing.
When the checks and the tests of a ticket pass, commit it with a Conventional Commits message, one commit for each ticket. Add no trailer and no attribution line. The caller allows these commits.
When you cannot finish a ticket, run `git stash push --include-untracked -m "implement-spec <NN>"`. Skip each ticket that it blocks.
Reply for each ticket with the commit hash or the reason for the failure, and the report of dotagents:implement.
Tickets: <the full text of each ticket, in the order of the build>
```

4. When `git status --porcelain` prints anything, start one implementation subagent to commit it or to stash it.
5. Run the Gate once for all the committed tickets, as step 4 of the skill describes, with `--ticket build`. On a pass, each committed ticket is `merged`. On a stop, each one is `failed`: keep the log and the branch.

Go on with step 4 of the skill. In step 5, run no `worktrees.mjs` command. In every outcome, run `git switch <start>` before the report of step 6.
