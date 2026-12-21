# The dotagents guide

dotagents gives Claude Code and Copilot one flow: plan the change, split it
into tickets, build each ticket, then review and ship. In Claude Code,
`dotagents:implement-spec` builds a whole spec for you. This guide teaches the
flow in order. Each page also stands alone.

1. [Install dotagents](01-install.md). The plugin and the CLI, for each
   coding agent.
1. [Set up a repository](02-set-up-a-repository.md). `dotagents:setup`, and
   the GitHub mode and the local mode.
1. [The flow](03-the-flow.md). The steps from an idea to a merged change, and
   where each one stops for you.
1. [Plan](04-plan.md). `dotagents:grilling`, `dotagents:wayfinder`,
   `dotagents:research`, `dotagents:prototype`, `dotagents:spec`, and
   `dotagents:tickets`.
1. [Build](05-build.md). `dotagents:implement` and `dotagents:implement-spec`.
1. [Review and ship](06-review-and-ship.md). The reviews, `dotagents:commit`,
   `dotagents:pr`, and `dotagents:close-pr`.
1. [Rules and principles](07-rules-and-principles.md). The always-on rules,
   and the principles inside the skills.
1. [Make it yours](08-make-it-yours.md). `dotagents:retro`,
   `dotagents:writing-for-agents`, and the `check` hook.

## If you remember one thing

Approve the spec before the code, and read the change before you commit it.
The skills stop and wait for you at each approval point. A wrong entity
schema or a wrong test name costs one message to fix at the approval point,
and costs a rewrite after the code builds on it.

To start in Claude Code, give `dotagents:grilling` the idea:

```text
/dotagents:grilling Export the invoices as CSV, and do not write a row twice when a retry starts.
```

In Copilot, the skills have the `dot-` prefix:

```text
/dot-grilling Export the invoices as CSV, and do not write a row twice when a retry starts.
```

Next: [Install dotagents](01-install.md).
