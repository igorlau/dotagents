# Build

Build each ticket in four steps: the code, the tests, one review, and the
fixes. The test cases come from the ticket, so the tests check the behavior
that you approved, not the code that the agent wrote.

## Build one ticket with dotagents:implement

Start [`dotagents:implement`](../../skills/implement/SKILL.md) with the ticket
or the request:

```text
/dotagents:implement #42
```

The agent does these steps:

1. It pins the goal, the scope, and the check that proves the work is done.
1. It writes the production code.
1. It starts [`dotagents:testing`](../../skills/testing/SKILL.md), which
   writes each test case of the ticket as a test.
1. It starts [`dotagents:code-review`](../../skills/code-review/SKILL.md)
   once, and fixes each finding or skips it with a reason.
1. It runs the type checker, the linter, and the tests, and shows the output.

The agent does not review a second time, and it does not commit. Read the
report, then run `dotagents:commit`. The
[reference for tests after `dotagents:implement`](../../skills/testing/references/after-implement.md)
gives the details of the test step.

## Build a whole spec with dotagents:implement-spec

`dotagents:implement-spec` works only in Claude Code. Commit or stash your
changes first, because a run starts from a clean tree. Git must ignore
`.tmp/`, or the run stops before it starts. Give it the spec:

```text
/dotagents:implement-spec 10
```

In local mode, give it the slug of the spec. A run does these steps:

1. It loads the spec and its tickets, and shows the order of the build.
1. It creates the integration branch `spec/<slug>`. For 3 small tickets or
   fewer, one subagent builds them in sequence on that branch, in your checkout,
   and the Gate runs once for all of them. The next two steps are for larger
   specs.
1. For each ready ticket, it creates a worktree and starts one subagent that
   uses `dotagents:implement`. Tickets that do not depend on each other build
   in parallel.
1. It merges the tickets into the integration branch, one at a time. Before
   each merge, the Gate script runs the `check` script and the tests. A merge subagent
   starts only when Git reports a conflict.
1. It runs one review of the whole change with `dotagents:code-review`, and
   fixes the findings in one round.
1. It pushes the branch and opens a draft pull request. In GitHub mode, the
   body has one `Closes #<n>` line for each merged ticket. It marks the pull
   request ready only when every ticket is `merged` and the Gate of the review
   passed.

The run ends with a table that lists each ticket as `merged`, `failed`, or
`skipped`. The pull request stays a draft when a ticket failed or the Gate of
the review failed. The run never merges the pull request.

## The Gate

The Gate runs the `check` script and the tests of the repository, writes their
output to a log file, and prints one result line: `gate pass`, `gate fail`, or
`gate stop`. A ticket gets 3 attempts. After the third failure, the Gate
stops, the ticket is `failed`, and the run keeps its log and its branch.

To run the Gate by hand, run the following command at the root of a worktree:

```bash
node PLUGIN_DIR/claude/skills/implement-spec/scripts/gate.mjs --ticket 1.2 --log .tmp/gate-1.2.log
```

Replace `PLUGIN_DIR` with the directory of the dotagents plugin, or with your
clone of the dotagents repository. The command exits with 0 on a pass, 1 on a
failure, 2 on a usage error, and 3 when the Gate stops.

## Build in Copilot

Copilot does not run `dotagents:implement-spec`, and it does not start the
dotagents agents. Run `dot-implement` for each ticket. The review then starts
generic subagents with the session model.

After an agent replies, run the type checker, the linter, and the tests
yourself. The reply is not proof.

Next: [Review and ship](06-review-and-ship.md).
