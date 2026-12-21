# Plan the change

Plan before the code. A question costs one message now, and a wrong guess
costs a rewrite later.

## Make the idea clear with dotagents:grilling

Start [`dotagents:grilling`](../../skills/grilling/SKILL.md) with the
idea, in your own words. Give the goal and how you will know that it works:

```text
/dotagents:grilling Export the invoices as CSV. A retry must not write a row twice.
```

The agent asks its questions in rounds. Each round has every question that
your earlier answers make possible, and a recommended answer for each. The
agent finds the facts in the code itself, and asks you only for decisions.
Stop when the answers no longer change the plan.

## Write the spec with dotagents:spec

Start [`dotagents:spec`](../../skills/spec/SKILL.md) in the same
conversation:

```text
/dotagents:spec
```

The agent shows the seams where tests cover the change. Approve the seams.
It then writes the spec: the problem, the solution, the numbered user stories,
and the decisions. The spec puts removal steps first, such as dead code or
checks that the change makes unnecessary. Approve the spec, or ask for changes.
After your approval, the agent publishes the spec as an issue in GitHub mode,
or writes `.dotagents/specs/<slug>/spec.md` in local mode. A small change
needs no spec.

## Split the spec with dotagents:tickets

For a spec with more than a few steps, start
[`dotagents:tickets`](../../skills/tickets/SKILL.md):

```text
/dotagents:tickets
```

The agent splits the spec into tickets. Each ticket has its goal, the numbers
of its stories, its acceptance criteria, its test cases, the command that
verifies it, and its blockers. The agent puts removals and prefactors first,
then a tracer bullet.

Approve the tickets. In GitHub mode, the agent creates sub-issues of the spec
issue with native blocking edges. In local mode, it writes
`.dotagents/specs/<slug>/tickets/NN-<slug>.md`, each with a `Status` line. The
test cases decide the behavior of each ticket before the code exists, so read
them with care.

Next: [Build a task](04-build.md).
