# Discover the facts

Run these commands. A command that fails means the fact is unknown: ask.

| Fact | Command |
| ---- | ------- |
| Remote and host | `git remote get-url origin` |
| Default branch | `git symbolic-ref --short refs/remotes/origin/HEAD` |
| Merge methods | `gh repo view --json mergeCommitAllowed,squashMergeAllowed,rebaseMergeAllowed,deleteBranchOnMerge` |
| Protected branches | `gh api --paginate repos/{owner}/{repo}/branches --jq '.[] \| select(.protected) \| .name'` |
| Project board | `gh project list --owner {owner} --format json` |
| Release signals | `ls .github/workflows`, then `git tag --list --sort=-creatordate \| head -5` |
| Rulesets | `gh api repos/{owner}/{repo}/rulesets`. Rulesets protect branches that the list above misses. |

Read the workflow files for the words `release`, `publish`, `deploy`, and `production`. Name the workflow that you found in `close-process.md`.

Without `gh`, or with a host other than GitHub, ask for the facts that the commands cannot give.
