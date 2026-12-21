# Build a spec with implement-spec and review in fresh contexts

`dotagents:implement-spec` replaces `factory`. It builds each ticket in its own subagent and worktree, merges the tickets into an integration branch, and opens a draft pull request. A Gate script runs the check and the tests before each merge. One review runs at the end, and one subagent fixes the findings.

`dotagents:code-review` has three axes: Correctness, Standards, and Spec. Each axis runs in a new `dotagents:reviewer` subagent that has no history of the implementation. `dotagents:implement` runs one review and does not review again.

## Considered options

- Keep the review loop of `factory`: rejected. It needed scripts to converge, because `low` findings came back on the lines that a fix changed.
- Review in a fork of the session: rejected, because a fork shares the assumptions of the code that it reviews.

## Consequences

- `dotagents:reviewer` is the only agent of the plugin, and it cannot start another agent.
- `dotagents:implement-spec` works only in Claude Code. A Copilot user runs `dotagents:implement` for each ticket.
- Without the `reviewer` agent, `dotagents:code-review` starts the generic subagent of the coding agent for each axis, with the session model.
