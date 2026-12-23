# Record merged and done as two ticket states

A ticket is `merged` when its change is merged and not yet in production. A ticket is `done` when its change is in production. A merged blocker frees the next ticket, so work does not wait for a release.

`dotagents:close-pr` records both states. After each merge, or with no pull request, it promotes the `merged` tickets that are in production. `dotagents:setup` records how a repository knows that a change is in production. No skill releases or deploys, because the CI or a skill of the repository does that.

## Considered options

- One `done` state set at the merge: rejected, because it claims more than is true when the release is a separate step. The npm package of this repository reaches users only after the release.

## Consequences

- A repository with `Production: merge` promotes a ticket to `done` at the merge, unless the pull request has open items.
- A ticket whose pull request has open items stays `merged`, also in production, until the user confirms those items.
- In local mode, `dotagents:implement` records the branch name in the ticket, so that `dotagents:close-pr` finds it.
