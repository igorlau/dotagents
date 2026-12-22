---
name: setup
description: Record how this repository works, in `.dotagents/`, so that the other skills follow it. Use when the user asks to set up dotagents, to change the mode, or when a skill reports that `.dotagents/` is missing or invalid.
argument-hint: "github, local, or nothing to see the current values"
---

Read the repository and show a filled draft. Ask only what you could not find. After the user approves, write three files in `.dotagents/`.

## Find the configuration

Look for `.dotagents/` at the root of this checkout. Then look at the root of the main checkout, the first entry of `git worktree list`. A linked worktree uses the main checkout. If the folder exists, show the current values of the three files and change only what the user asks.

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
2. **Branches that `close-pr` must not merge into**. Show the protected branches that you found, and ask for the final list.
3. **Production**: how a change reaches production. `merge` means a merge is production. `release` means a published release. `deploy` means a deploy workflow. `confirm` means the user says so.
4. **Domain docs**: `yes` by default. `no` turns off the glossary and the ADR steps of the other skills.

When Production is not `merge` and the mode is `github`, a merge must not close a ticket. Ask the user how to stop it:

- Turn off auto-close in the host, where the host has the setting. Tell the user where it is, and let the user change it.
- Or leave it on. Then `close-pr` reopens the issue after the merge.

Record the answer in `close-process.md`.

Wait for the approval of the user. Write nothing before it.

## Write the files

Read `references/files.md` for the three files. Each file has one fixed line, which `dotagents doctor` and the session hook check. Keep the line format.

Both modes write the same files. After the approval:

1. Create `.dotagents/` at the root of the checkout where you run. In a linked worktree, create it in the main checkout.
2. Write `issue-tracker.md`, `close-process.md`, and `domain.md`.
3. When `git check-ignore -q .tmp/x` fails, add `.tmp/` to `.gitignore`. In local mode, add it to `.git/info/exclude` instead, so that the team sees no change.
4. Apply the mode, as follows.

**Local mode**:

1. Add `/.dotagents/` to `.git/info/exclude`, unless the line is there. Use `git rev-parse --path-format=absolute --git-path info/exclude` for the path.
2. Run `git init` inside `.dotagents/`, so that the configuration has its own history.
3. Check that `git ls-files --cached --others --exclude-standard -- .dotagents` prints nothing.

**GitHub mode**:

1. Make sure that `.git/info/exclude` and `.gitignore` do not name `.dotagents/`, and that `.dotagents/.git` does not exist.
2. Leave the files visible to Git, and tell the user to commit them with the repository.

Run `dotagents doctor` when the command exists. Show its result. Report any problem, and do not hide it.

## Change the mode

When the mode of an existing configuration changes:

1. List what stays open: the specs, the tickets, and the diagrams of the old mode. Setup does not move them.
2. State the effects. Local to GitHub makes the configuration visible to the team. GitHub to local stops new changes from reaching the team, and the history keeps the committed copy.
3. Wait for the user to confirm. Change nothing before that.
4. Local to GitHub: remove `/.dotagents/` from `.git/info/exclude`, and delete `.dotagents/.git` only after the user confirms that its history is not needed.
5. GitHub to local: add `/.dotagents/` to `.git/info/exclude`, run `git init` inside `.dotagents/`, and run `git rm -r --cached .dotagents` when Git tracks the files. Leave that removal uncommitted for the user.
6. Update the `Mode:` line, and keep every old file.
