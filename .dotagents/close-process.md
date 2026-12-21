Production: release

Merge methods: squash, merge commit, and rebase are allowed. Use squash.
Never merge into: main. The maintainer merges into `main`, and uses a merge commit for the `overhaul` branch.
Board step: none
Production signal: the merge of the release-please pull request tags a version, and the release workflow stages it on npm. The maintainer approves the staged package on npmjs.com.
Auto-close of issues: on with close-pr reopening the issue
Cleanup: delete the branch
