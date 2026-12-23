---
name: implement-spec
description: Build all the tickets of a spec in Claude Code, each in its own worktree, and open a draft pull request. Use when the user asks to implement a whole spec, or to build its tickets in one run.
disable-model-invocation: true
argument-hint: "The spec issue number, or the spec slug in local mode"
---

# Implement spec

Build every ticket of a spec, and end with a draft pull request. Each ticket gets a subagent and a worktree. The tickets merge into one integration branch. The Gate script runs the check and the tests before each merge.

This skill works only in Claude Code. The request to run it allows the commits, the pushes, and the pull request below. The skill commits and pushes only on the ticket branches and the integration branch. It never touches another branch.

`<skill dir>` is the base directory of this skill. Run its scripts from the root of a worktree, as `node <skill dir>/scripts/gate.mjs`.

## Subagents

| Subagent | Model | Effort |
| -------- | ----- | ------ |
| Implementation and fixes | `sonnet` | `high` |
| Merge | `sonnet` | `medium` |

Pass the `model` and the `effort` of the table to each subagent. Start the subagents that do not depend on each other in one message, in the foreground.

## 1. Pin the spec

1. Read `.dotagents/issue-tracker.md`. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`. When the file is missing, stop and offer `dotagents:setup`.
2. Load the spec and its tickets, as `dotagents:tickets` describes for the mode. Take the title, the body, and the blockers of each ticket. Skip the tickets that are `merged` or `done`.
3. Run `git check-ignore -q .tmp/`. When Git does not ignore `.tmp`, stop and tell the user. Do not edit `.gitignore`.
4. Run `git status --porcelain`. When it prints anything, stop, and ask the user to commit or stash the changes first.
5. Pick the `<slug>` of the spec, in 2 to 5 lowercase words joined by hyphens. Record `git rev-parse HEAD` as the base.

State the title of the spec. Show the tickets, their blockers, and the order of the build. Stop when a blocker is outside this spec. Stop also when the blocker rule of `dotagents:tickets` does not satisfy it.

Done when you know the mode, the tickets to build, and the base.

## 2. Create the integration branch

`<dir>` is `.tmp/implement-spec/<slug>`. Create the integration worktree:

```text
git worktree add -b spec/<slug> <dir>/integration <base>
```

`<integration>` is `<dir>/integration`.

Done when `<integration>` exists.

## 3. Build the tickets

Repeat until each ticket is `merged`, `failed`, or `skipped`. A ticket is ready when it is open and each blocker is `merged`. A ticket whose blocker is `failed` or `skipped` becomes `skipped`.

### 3a. Build the ready tickets

For each ready ticket `<NN>`, run `git worktree add -b spec-ticket/<slug>/<NN> <dir>/<NN> spec/<slug>`. Then start one implementation subagent for each ready ticket, all in one message, with this prompt:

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

Take each built ticket in order of the ticket number. For each ticket, start one merge subagent with this prompt:

```text
Work in the worktree <absolute path of <dir>/<NN>>. Run `git merge spec/<slug>`. Fix each conflict so that both changes keep their behavior. Commit the merge. Reply with the conflicts that you fixed.
```

Run the Gate in the worktree `<dir>/<NN>`, from attempt 1. The Gate allows 3 attempts for each ticket:

```text
node <skill dir>/scripts/gate.mjs --ticket <NN> --attempt <n> --log <dir>/gate-<NN>-<n>.log
```

- Exit 0, `gate pass`: go to the merge below.
- Exit 1, `gate fail`: read the log. Start one implementation subagent in the worktree of the ticket, with the log and the instruction to fix the cause and commit. Run the Gate again with the next attempt number.
- Exit 3, `gate stop`: mark the ticket `failed`. Keep its log and its branch.
- Exit 2: the arguments of the Gate are wrong. Fix the arguments. This exit is not a failure of the ticket.

After `gate pass`, run `git merge --no-ff spec-ticket/<slug>/<NN> -m "merge ticket <NN>"` in `<integration>`. Run no other command there during step 3a. The ticket is `merged`. Remove its worktree with `git worktree remove <dir>/<NN>`. Keep its branch.

Go back to the top of this step, because a merge can make more tickets ready.

Done when no ticket is ready.

## 4. Review once

When no ticket merged, skip steps 4 and 5. Go to step 6 and report the failures.

Use the `dotagents:code-review` skill in `<integration>`, on the diff from the base to `spec/<slug>`, with the spec as the spec. Do this even when some tickets failed.

Start one implementation subagent in `<integration>` with the findings. It fixes each finding, or skips it with a reason, and commits. Run the Gate there with `--ticket review`, with the attempt rules of step 3b. Do not review again.

When the Gate stops, run `git revert --no-edit` on the fix commits, and say in the report that the fixes failed.

Done when the Gate passes, or the fixes are reverted.

## 5. Publish

1. Push `spec/<slug>` with `git push -u origin spec/<slug>`.
2. Open a draft pull request with `gh pr create --draft`.
3. Describe the change by its content in the body. In GitHub mode, add one line `Closes #<n>` for each merged ticket.
4. Mark it ready with `gh pr ready` only when every ticket is `merged` and the Gate of the review passed. Otherwise keep it a draft.
5. In local mode, add or replace the line `Branch: spec/<slug>` in each merged ticket file, under its `Status` line.
6. Remove `<integration>` with `git worktree remove`. Keep the branches. Do not delete a branch.

Done when the pull request exists.

## 6. Report

Show a table with one row for each ticket. Give its title, its result (`merged`, `failed`, or `skipped`), and its number of Gate attempts.

For each `failed` ticket, show the last lines of its Gate log and the path of the log. Show the review findings that you fixed or skipped. Show the URL and the state of the pull request.

Do not merge the pull request.
