Production: release

Merge methods: squash, merge commit, and rebase are allowed. Use squash, except for the `overhaul` branch, which merges into `main` with a merge commit.
Never merge into: main
Board step: none
Production signal: the merge of the release-please pull request tags a version, and the release workflow publishes it to npm.
Auto-close of issues: on with close-pr reopening the issue
Cleanup: delete the branch
