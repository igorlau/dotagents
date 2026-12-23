---
name: close-pr
description: Merge a pull request, clean up its branch and worktree, and record the ticket as merged or done, with safety stops.
argument-hint: "The pull request number, or nothing for the pull request of the current branch"
disable-model-invocation: true
---

# Close a pull request

Merge a pull request, confirm the merge, and remove its branch and worktree. Then record the ticket as merged or done. The steps wait for the checks and apply the safety stops first.

## 1. Load the configuration

Read `.dotagents/close-process.md` in the current checkout. In a linked worktree, read it in the main checkout, the first entry of `git worktree list`. When the file is missing or its first line is wrong, stop and offer `dotagents:setup`.

Look for a skill named `close-pr` in the repository, in `.claude/skills/`, `.agents/skills/`, or `.github/skills/`. When one exists, follow its steps for the merge and the cleanup, in place of steps 4 and 5 below. Keep the safety stops and rules of step 3.

Read the branch names of the `Never merge into` line. The text after the first period is a note. The value `none` means no branch.

Done when you have the lines `Production`, `Production signal`, `Auto-close of issues`, `Board step`, `Merge methods`, `Never merge into`, and `Cleanup`, and you know which skill owns the merge.

## 2. Find the pull request

Take the pull request from the first source that exists:

1. The number or URL that the user passed.
2. In local mode, a ticket file that the user passed. Read its `Branch:` line, and find the pull request of that branch. Local mode is the first line of `.dotagents/issue-tracker.md`.
3. The pull request of the current branch.

When none of these sources gives a pull request, tell the user. Run step 7 and step 8 only.

Run `gh pr view <pr> --json number,title,state,isDraft,baseRefName,headRefName,headRefOid,isCrossRepository,reviewDecision,mergeable,url,body`. State its title.

An **open item** is an unchecked task box in `body`, with any list marker: `- [ ]`, `* [ ]`, `+ [ ]`, or `1. [ ]`. It is a manual action that is still pending.

- When `state` is `MERGED`, go to step 3 and then to step 5. Skip step 4.
- When `state` is `CLOSED`, stop. Tell the user that the pull request closed without a merge.

Done when you know the state, the base branch, and the head branch.

## 3. Apply the safety stops

Check these conditions before you change anything. Stop at the first one that holds, name it, and list the open items. On a merged pull request, check only local work. List the open items, and continue.

- Forbidden base: `baseRefName` is in the `Never merge into` line. Tell the user to merge it.
- Changes requested: `reviewDecision` is `CHANGES_REQUESTED`.
- Conflicts: `mergeable` is `CONFLICTING`.
- Local work on the head branch: the head worktree has uncommitted files, or the local head branch has commits that the pull request lacks.
- Open items: `body` has an open item. List the items, and ask the user. Continue when `gh pr view` shows them checked, or when the user says to merge with those items open. The call of this skill does not confirm them. Only the user checks a box.

To find the local work:

1. Find the worktree of the head branch with `git worktree list --porcelain`. When it exists, `git status --porcelain` must print nothing.
2. When the local head branch exists, `git rev-list --count <headRefOid>..<head>` must print 0. When the command fails, stop.

These rules hold in every step, also in a repository skill that replaces steps 4 and 5. Never use `--admin`. Never force push. Never merge with a failed check. Delete a branch only after `gh pr view` prints `MERGED`. Never delete the default branch or a branch of the `Never merge into` line.

Done when no stop holds.

## 4. Merge

1. When `isDraft` is true, run `gh pr ready <pr>`.
2. Run `gh pr checks <pr> --watch`. When a check fails, stop and show the failed checks. When the command reports no checks, continue.
3. Run `gh pr merge <pr>` with `--squash`, `--merge`, or `--rebase`. Take the preferred method of the `Merge methods` line. Do not add `--delete-branch`.
4. Run `gh pr view <pr> --json state,mergeCommit`. When `state` is not `MERGED`, stop and report the state, because the merge can wait in a queue.

Done when `state` is `MERGED`.

## 5. Clean up

Run `gh pr view <pr> --json state`. When `state` is not `MERGED`, stop. Then do each item that the `Cleanup` line names. When it says `none`, skip this step.

1. Branch: when the current checkout has the head branch, run `git switch <default branch>` and `git pull --ff-only`. Stop if either command fails.
2. Worktree: run `git worktree remove <path>`. When the command fails, report it. Do not add `--force`.
3. Delete the branch with `git branch -D <head>`. A squash merge leaves the branch unmerged in the view of Git, so `-d` fails. Then run `git push origin --delete <head>`. Skip that command when `isCrossRepository` is true, or when `git ls-remote --exit-code --heads origin <head>` fails.

Done when the items of the `Cleanup` line are gone.

## 6. Record the merge

Find the ticket of the pull request.

- GitHub mode: take the issue that the pull request body cites with `Closes #n` or `Refs #n`.
- Local mode: take the ticket file whose `Branch:` line names the head branch.

When you find no ticket, ask the user. When the user names none, the pull request has no ticket. Go to step 7.

Record the ticket as merged:

- GitHub mode: create the label `merged` when the repository lacks it, and add it to the issue.
- GitHub mode, auto-close: reopen the issue with `gh issue reopen` when the merge closed it, `Auto-close of issues` says `on`, and `Production` is not `merge`.
- GitHub mode, open items: also reopen the issue when the merge closed it and `body` has an open item.
- Local mode: set the line `Status: merged` in the ticket file.

Done when the ticket shows `merged`.

## 7. Promote the tickets in production

Find the `merged` tickets. In GitHub mode, they are the issues with the `merged` label, open or closed. In local mode, they are the files with `Status: merged`.

Decide for each ticket whether its change is in production. Find its pull requests with `gh pr list --state merged --search "#<n>" --json number,mergeCommit,body`. Keep each one whose body cites the ticket with `Closes #<n>` or `Refs #<n>`. In local mode, use `--head <branch>` instead, and keep each result. When you keep none, ask the user for the pull request.

When a kept body has open items, list them. Leave the ticket `merged` until the user confirms those items. Each merge commit of the kept pull requests must be in production.

- `Production: merge`: the merge commit is production.
- `Production: release` or `deploy`: read `Production signal`. Check with `gh release list`, `gh run list`, or `git tag --contains <merge commit>` that the signal exists for the merge commit.
- `Production: confirm`: ask the user for each ticket.

When a check fails or gives no clear answer, leave the ticket `merged` and say why.

Record each ticket in production as done:

- GitHub mode: remove the `merged` label, and close the issue when it is open. Do the `Board step` line.
- Local mode: set the line `Status: done`.

When all the tickets of a spec are `done`, close the spec.

- GitHub mode: the parent issue of the ticket holds the spec. Its sub-issues are closed and have no `merged` label. Close the parent issue.
- Local mode: add the line `Status: done` under the title of `spec.md`.

Done when each ticket in production is `done`, or waits for the user on open items.

## 8. Report

End with the pull request URL, the merge commit, what you removed, the open items, and the state of each ticket you touched.
