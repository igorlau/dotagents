---
name: implement-spec
description: Build all the tickets of a spec in Claude Code, and open a draft pull request. Use when the user asks to implement a whole spec, or to build its tickets in one run.
disable-model-invocation: true
argument-hint: "The spec issue number, or the spec slug in local mode"
---

# Implement spec

Build every ticket of a spec, and end with a draft pull request. Each ticket gets a subagent and a worktree. The tickets merge into one integration branch. The Gate script runs the check and the tests before each merge. A spec with few small tickets builds in sequence instead.

This skill works only in Claude Code. The request to run it allows the commits, the pushes, and the pull request below. The skill commits and pushes only on the ticket branches and the integration branch. It never touches another branch.

`<skill dir>` is the base directory of this skill. Run `worktrees.mjs` from the root of the checkout where the run started.

## Subagents

Pass `model: sonnet` and `effort: medium` to each implementation, fix, and merge subagent. Start the subagents that do not depend on each other in one message, in the foreground.

## 1. Pin the spec

1. Read `.dotagents/issue-tracker.md`. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`. When the file is missing, stop and offer `dotagents:setup`.
2. Load the spec and its tickets, as `dotagents:tickets` describes for the mode. Take the title, the body, and the blockers of each ticket. Skip the tickets that are `merged` or `done`.
3. Run `git check-ignore -q .tmp/`. When Git does not ignore `.tmp`, stop and tell the user. Do not edit `.gitignore`.
4. Run `git status --porcelain`. When it prints anything, stop, and ask the user to commit or stash the changes first.
5. Pick the `<slug>` of the spec, in 2 to 5 lowercase words joined by hyphens. Record `git rev-parse HEAD` as the base.

State the title of the spec. Show the tickets, their blockers, and the order of the build. Stop when a blocker is outside this spec. Stop also when the blocker rule of `dotagents:tickets` does not satisfy it.

With 3 tickets or fewer to build, each small enough to change about 100 lines or fewer, read [`references/sequence.md`](references/sequence.md). It replaces steps 2 and 3.

Done when you know the mode, the tickets to build, the base, and whether they build in sequence.

## 2. Create the integration branch

`<dir>` is `.tmp/implement-spec/<slug>`. Create the integration worktree:

```text
node <skill dir>/scripts/worktrees.mjs start --slug <slug> --base <base>
```

`<integration>` is `<dir>/integration`.

Done when `<integration>` exists.

## 3. Build the tickets

Repeat until each ticket is `merged`, `failed`, or `skipped`. A ticket is ready when it is open and each blocker is `merged`. A ticket whose blocker is `failed` or `skipped` becomes `skipped`.

### 3a. Build the ready tickets

Create one worktree, `<dir>/<NN>`, for each ready ticket `<NN>`. Name all of them in one command:

```text
node <skill dir>/scripts/worktrees.mjs add --slug <slug> <NN> <NN>
```

Then start one implementation subagent for each ready ticket, all in one message, with this prompt:

```text
Work in the worktree <absolute path of <dir>/<NN>>. Change no file outside it.
Use the dotagents:implement skill on this ticket. The caller reviews, so skip the review step.
Install the dependencies of the repository when they are missing.
When the checks and the tests pass, commit the change in this worktree with a Conventional Commits message. Add no trailer and no attribution line. The caller allows this commit.
Reply with the commit hash and the report of dotagents:implement.
Ticket: <the full text of the ticket>
```

A subagent that reports a blocker or an unexpected failure that it cannot fix makes its ticket `failed`.

### 3b. Merge the tickets, one at a time

Take each built ticket in order of the ticket number. Run this command, from attempt 1. It merges the integration branch into the ticket, runs the Gate, merges the ticket, and removes its worktree. The Gate allows 3 attempts for each ticket:

```text
node <skill dir>/scripts/worktrees.mjs merge --slug <slug> --ticket <NN> --attempt <n>
```

- `merged ticket=<NN>`: the ticket is `merged`, even when an error follows the line.
- Exit 1, `gate fail`: read the log. Start one implementation subagent in the worktree of the ticket, with the log and the instruction to fix the cause and commit. Run the command again with the next attempt number.
- Exit 3, `gate stop`: mark the ticket `failed`. Keep its log and its branch.
- Exit 4, `merge conflict`: start one merge subagent with the prompt below. Then run the command again with the same attempt number.
- Exit 2: an argument or a Git command is wrong, or the worktree has uncommitted files. Fix the cause. This exit is not a failure of the ticket.

```text
Work in the worktree <absolute path of <dir>/<NN>>. A merge of spec/<slug> stopped on conflicts there. Fix each conflict so that both changes keep their behavior. Commit the merge. Reply with the conflicts that you fixed.
```

Go back to the top of this step, because a merge can make more tickets ready.

Done when no ticket is ready.

## 4. Review once

When no ticket merged, skip steps 4 and 5. Go to step 6 and report the failures.

Use the `dotagents:code-review` skill in `<integration>`, on the diff from the base to `spec/<slug>`, with the spec as the spec. Do this even when some tickets failed.

Start one implementation subagent in `<integration>` with the findings. It fixes each finding, or skips it with a reason, and commits. Then run the Gate as below, with `--ticket review`. Do not review again.

Run the Gate in `<integration>`, from attempt 1. It allows 3 attempts:

```text
node <skill dir>/scripts/gate.mjs --ticket <id> --attempt <n> --log <absolute path of <dir>>/gate-<id>-<n>.log
```

- Exit 0, `gate pass`: go on.
- Exit 1, `gate fail`: start one implementation subagent with the log and the instruction to fix the cause and commit. Run the Gate again with the next attempt number.
- Exit 3, `gate stop`: the Gate allows no more attempts.
- Exit 2: fix the arguments.

When the Gate stops after the review fixes, run `git revert --no-edit` on the fix commits, and say in the report that the fixes failed.

Done when the Gate passes, or the fixes are reverted.

## 5. Publish

1. Push `spec/<slug>` with `git push -u origin spec/<slug>`.
2. Open a draft pull request with `gh pr create --draft`.
3. Describe the change by its content in the body. In GitHub mode, add one line `Closes #<n>` for each merged ticket.
4. Mark it ready with `gh pr ready` only when every ticket is `merged` and the Gate of the review passed. Otherwise keep it a draft.
5. In local mode, add or replace the line `Branch: spec/<slug>` in each merged ticket file, under its `Status` line.
6. Remove the integration worktree with `node <skill dir>/scripts/worktrees.mjs remove --slug <slug>`. Keep the branches. Do not delete a branch.

Done when the pull request exists.

## 6. Report

Show a table with one row for each ticket. Give its title, its result (`merged`, `failed`, or `skipped`), and its number of Gate attempts.

For each `failed` ticket, show the last lines of its Gate log and the path of the log. Show the review findings that you fixed or skipped. Show the URL and the state of the pull request.

Do not merge the pull request.
