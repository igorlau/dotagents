# Plan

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
When `.dotagents/domain.md` says `Domain docs: yes`, the agent also builds
the glossary and the ADRs with
[`dotagents:domain-modeling`](../../skills/domain-modeling/SKILL.md).
Stop when the answers no longer change the plan.

## Chart a large idea with dotagents:wayfinder

When the idea is too big for one session, start
[`dotagents:wayfinder`](../../skills/wayfinder/SKILL.md):

```text
/dotagents:wayfinder Move the billing module to the new payment provider.
```

The agent charts a map of decisions in the issue tracker. Each open decision
is a ticket of one of these types:

| Type | Who works it | What it does |
| ---- | ------------ | ------------ |
| `research` | A subagent | Reads documentation and sources, and reports the facts. See [`dotagents:research`](../../skills/research/SKILL.md). |
| `prototype` | You and the agent | Builds a throwaway artifact to react to. See [`dotagents:prototype`](../../skills/prototype/SKILL.md). |
| `grilling` | You and the agent | Resolves the decision in a conversation. |
| `task` | You or the agent | Does manual work that a decision waits on. |

Each session resolves one ticket. Start the skill again with the map to work
the next ticket. The map ends in a spec or a decision.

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
After your approval, the agent adds the spec as a comment on your issue in GitHub
mode. It never creates an issue for a spec, so give it the issue number. In local
mode, it writes `.dotagents/specs/<slug>/spec.md`. A small change needs no spec.

## Split the spec with dotagents:tickets

For a spec with more than a few steps, start
[`dotagents:tickets`](../../skills/tickets/SKILL.md):

```text
/dotagents:tickets
```

The agent splits the spec into tickets. Each ticket is a vertical slice.
It has its goal, its story numbers, its acceptance criteria, its test cases,
its verify command, and its blockers. The agent puts removals and
prefactors first, then a tracer bullet.

Approve the tickets. In GitHub mode, the agent creates sub-issues of the spec
issue with native blocking edges. In local mode, it writes
`.dotagents/specs/<slug>/tickets/NN-<slug>.md`, each with a `Status` line. The
test cases decide the behavior of each ticket before the code exists, so read
them with care.

Next: [Build](05-build.md).
