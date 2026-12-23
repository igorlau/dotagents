# Start fewer subagents to save tokens

An estimate puts a run of `dotagents:implement-spec` on 6 tickets at 3.6 million units. One unit is one input token. An output token counts 5, a cache write 1.25, and a cache read 0.1. The target is about 2 million. The tests and the one review stay.

- `dotagents:code-review` runs Correctness only on request, or when the diff touches a risky area that the skill lists. Correctness runs on `sonnet`.
- A script creates the worktrees, runs the Gate, merges, and removes the worktrees. A merge subagent starts only when Git reports a conflict.
- With 3 small tickets or fewer, one subagent builds them in sequence, with no worktrees.
- Implementation and fix subagents run at `medium` effort. This is a trial on one spec. Restore `high` when the Gate attempts or the review findings get worse.

This changes the review axes and the build of [ADR 0004](0004-implement-spec-and-fresh-context-review.md).

## Consequences

- A defect outside the risky areas can reach the pull request, because no Correctness reviewer reads that change.
- Such a change gets no security check, because the Correctness reviewer runs it. The report says so.
- A build in sequence switches the branch of your checkout for the run.
- A build in sequence runs the Gate once, so a Gate that stops marks all its tickets `failed`.
