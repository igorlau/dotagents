# Build a task

Build each roadmap task in three steps: production code, tests, then a check
of the result.
The test names come from the task, so the tests check the behavior that you
approved, not the code that the agent wrote.

## Build with dotagents:implement-spec

In Claude Code, `dotagents:implement-spec` builds each task of the approved spec, one at a
time, in roadmap order. For each task, the main session does these steps:

1. It writes the production code with
   [`dotagents:implement`](../../skills/implement/SKILL.md).
1. It writes the tests with
   [`dotagents:testing`](../../skills/testing/SKILL.md).
1. It runs the Gate script. The Gate runs the `check` script and the tests
   of the repository, writes their output to a log file, and prints one
   result line. When both pass, the Gate ticks the task in the roadmap.

When the Gate fails, the agent reads the log, fixes the cause, and runs the
Gate again. After the third failure of one task, the run asks you what to do.
See [The flow](02-the-flow.md#run-the-flow-with-dotagentsimplement-spec).

## Build by hand

Commit or put aside your other changes first, because the review reads every
uncommitted change. Run each step yourself, in one conversation:

1. Start [`dotagents:implement`](../../skills/implement/SKILL.md) for
   the task. It writes the production code. It runs the type checker, the
   linter, and the tests, and fixes each regression. It lists the expected
   failures: tests of behavior that the task changes on purpose.
1. `dotagents:implement` then starts
   [`dotagents:testing`](../../skills/testing/SKILL.md) with that list.
   `dotagents:testing` writes each test case of the task as a test, and changes
   the expected failures to the new behavior. The
   [reference for tests after `dotagents:implement`](../../skills/testing/references/after-implement.md)
   gives the details.
1. Start [`dotagents:code-review`](../../skills/code-review/SKILL.md).
   Fix the findings that you accept, then review again.

In Claude Code, you can also run the Gate script of `dotagents:implement-spec` by hand. To
check task 1.2 and tick it on a pass, run the following command at the
repository root:

```bash
node PLUGIN_DIR/claude/skills/implement-spec/scripts/gate.mjs --ticket 1.2 --log .tmp/gate-1.2.log
```

Replace the following placeholders:

- `PLUGIN_DIR`: the directory of the dotagents plugin, or your clone of the
  dotagents repository.
- `SLUG`: the directory of the roadmap.

The command exits with 0 on a pass, 1 on a failure, and 2 on a usage error.

## Run a step in an agent

In Claude Code, the plugin has 1 agent. `dotagents:reviewer` reviews one axis of a
change in a clean context and writes the findings as JSON. It receives the
always-on rules, and has a fixed model, effort, and tool list. It cannot start
another agent. `dotagents:code-review` starts it once for each axis. Copilot
does not start the dotagents agents, so the skill starts the generic subagent
with the session model. Write the production code and the tests in the main session.

After an agent replies, run the type checker, the linter, and the tests
yourself. The reply is not proof.

Next: [Review and commit](05-review-and-commit.md).
