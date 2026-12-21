---
name: close-pr
description: Merge a pull request and clean up its branch and worktree, with safety stops.
argument-hint: "The pull request number, or nothing for the pull request of the current branch"
disable-model-invocation: true
---

# Close a pull request

Merge a pull request, confirm the merge, and remove its branch and worktree. The steps wait for the checks and apply the safety stops first.

## 1. Load the configuration

Read `.dotagents/close-process.md` in the current checkout. In a linked worktree, read it in the main checkout, the first entry of `git worktree list`. When the file is missing or its first line is wrong, stop and offer `dotagents:setup`.

Look for a skill named `close-pr` in the repository, in `.claude/skills/`, `.agents/skills/`, or `.github/skills/`. When one exists, follow its steps for the merge and the cleanup, in place of steps 4 and 5 below. Keep the safety rules of step 3.

Read the branch names of the `Never merge into` line. The text after the first period is a note. The value `none` means no branch.

Done when you have the lines `Merge methods`, `Never merge into`, and `Cleanup`, and you know which skill owns the merge.

## 2. Find the pull request

Take the pull request from the first source that exists:

1. The number or URL that the user passed.
2. In local mode, a ticket file that the user passed. Read its `Branch:` line, and find the pull request of that branch. Local mode is the first line of `.dotagents/issue-tracker.md`.
3. The pull request of the current branch.

Run `gh pr view <pr> --json number,title,state,isDraft,baseRefName,headRefName,headRefOid,isCrossRepository,reviewDecision,mergeable,url`. State its title.

- When `state` is `MERGED`, go to step 3 and then to step 5. Skip step 4.
- When `state` is `CLOSED`, stop. Tell the user that the pull request closed without a merge.

Done when you know the state, the base branch, and the head branch.

## 3. Apply the safety stops

Check these conditions before you change anything. Stop at the first one that holds, and name it. On a merged pull request, check only the last one.

- Forbidden base: `baseRefName` is in the `Never merge into` line. Tell the user to merge it.
- Changes requested: `reviewDecision` is `CHANGES_REQUESTED`.
- Conflicts: `mergeable` is `CONFLICTING`.
- Local work on the head branch: the head worktree has uncommitted files, or the local head branch has commits that the pull request lacks.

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

Done when the items of the `Cleanup` line are gone. End with the pull request URL, the merge commit, and what you removed.
