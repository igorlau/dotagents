# The dotagents guide

dotagents gives Claude Code and Copilot one flow: plan the change, split it
into tasks, build each task in three steps, then review and commit. In Claude
Code, `dotagents:implement-spec` runs the flow for you. This guide teaches the flow in
order. Each page also stands alone.

1. [Install dotagents](01-install.md). The plugin and the CLI, for each
   coding agent.
1. [The flow](02-the-flow.md). `dotagents:implement-spec` with its tracks, its stops, and
   its review, and the same steps by hand.
1. [Plan the change](03-plan.md). `dotagents:grilling`, `dotagents:spec`, and
   `dotagents:tickets`.
1. [Build a task](04-build.md). The build of `dotagents:implement-spec`, the build by hand
   with `dotagents:implement`, `dotagents:testing`, and the Gate script, and the agents
   that run a step.
1. [Review and commit](05-review-and-commit.md). The review of
   `dotagents:implement-spec`, `dotagents:code-review`, the other reviews (`dotagents:security-audit`,
   `dotagents:security-changes`, `dotagents:ux-review`, and `dotagents:ui-review`),
   `dotagents:comments`, and `dotagents:commit`.
1. [Rules and principles](06-rules-and-principles.md). The always-on rules,
   and the principles inside the skills.
1. [Make it yours](07-make-it-yours.md). `dotagents:correct`, the `check` hook,
   and your own skills.

## If you remember one thing

Approve the spec before the code, and read the change before you commit it.
The skills stop and wait for you at each approval point. A wrong entity
schema or a wrong test name costs one message to fix at the approval point,
and costs a rewrite after the code builds on it.

To start in Claude Code, give `dotagents:implement-spec` the problem:

```text
/dotagents:implement-spec Export the invoices as CSV, and do not write a row twice when a retry starts.
```

In Copilot, give the idea to `dotagents:grilling`, and ask for questions:

```text
/grilling Export the invoices as CSV, and do not write a row twice when a retry starts.
```

Next: [Install dotagents](01-install.md).
