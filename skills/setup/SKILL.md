---
name: setup
description: Record how this repository works, in `.dotagents/`, so that the other skills follow it. Use when the user asks to set up dotagents, to change the mode, or when a skill reports that `.dotagents/` is missing or invalid.
argument-hint: "github, local, or nothing to see the current values"
---

Read the repository, show a filled draft, ask only what you could not find, and write three files in `.dotagents/` after the user approves.

## Find the configuration

Look for `.dotagents/` at the root of this checkout, then at the root of the main checkout (the first entry of `git worktree list`). A linked worktree uses the main checkout. If the folder exists, show the current values of the three files and change only what the user asks.

## Discover the facts

Look up every fact yourself. Read `references/discovery.md` for the commands. Find:

- the remote, the default branch, and the host
- the merge methods that the host allows
- the protected branches
- the project board, if one exists
- the signals that a change is in production: a release workflow, a deploy workflow, tags, or none

## Show the draft

Show one draft with all values filled in. Ask only about what you could not find, and number the questions. Each question gives your recommended answer. Always ask these:

1. **Mode**: `github` or `local`. Recommend `github` when the repository has a GitHub remote and the user owns the process. Recommend `local` when the team must not see the specs, the tickets, or the configuration.
2. **Branches that `close-pr` must not merge into**. Never guess. Show the protected branches that you found, and ask for the final list.
3. **Production**: how a change reaches production. `merge` means a merge is production. `release` means a published release. `deploy` means a deploy workflow. `confirm` means the user says so.
4. **Domain docs**: `yes` by default. `no` turns off the glossary and the ADR steps of the other skills.

When Production is not `merge` and the mode is `github`, ask the user to turn off the auto-close of issues on merge. A merge must not close a ticket that is not in production yet. Tell the user where the host setting is. Do not change it yourself.

Wait for the approval of the user. Write nothing before it.

## Write the files

Read `references/files.md` for the three files. Each file has one fixed line, which `dotagents doctor` and the session hook check. Do not change the line format.

Both modes write the same files. After the approval:

1. Create `.dotagents/` at the root of the checkout where you run. In a linked worktree, create it in the main checkout.
2. Write `issue-tracker.md`, `close-process.md`, and `domain.md`.
3. Add `.tmp/` to `.gitignore` when `git check-ignore -q .tmp/x` fails.
4. Apply the mode, as follows.

**Local mode**:

1. Add `/.dotagents/` to `.git/info/exclude`, unless the line is there. Use `git rev-parse --path-format=absolute --git-path info/exclude` for the path.
2. Run `git init` inside `.dotagents/`, so that the configuration has its own history.
3. Check that `git ls-files --cached --others --exclude-standard -- .dotagents` prints nothing.

**GitHub mode**:

1. Make sure that `.git/info/exclude` and `.gitignore` do not name `.dotagents/`, and that `.dotagents/.git` does not exist.
2. Leave the files visible to Git. Do not commit them. Tell the user to commit them with the repository.

Run `dotagents doctor` when the command exists. Show its result. Report any problem, and do not hide it.

## Change the mode

When the mode of an existing configuration changes:

1. List what stays open: the specs, the tickets, and the diagrams in the old mode. Setup does not move them.
2. State the effects: local to GitHub makes the configuration visible to the team. GitHub to local removes it from the next commit, and the history keeps the committed copy.
3. Act only after the user confirms. Never delete the old files.
